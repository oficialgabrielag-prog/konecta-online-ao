import * as ImagePicker from 'expo-image-picker';

export function createAIController({ supabase, Alert, ImagePicker, SUPABASE_URL, SUPABASE_ANON_KEY, fetchImpl, state , state }) {
  const { session, setAiConversations, setAiHistoryLoading, setAiError, setAiPaused, setAiHistoryOpen, setAiConversationId, setAiMessages, setAiAttachment, aiConversationId, aiDraft, setAiDraft, aiAttachment, aiBusy, setAiBusy, aiPaused } = state;
  const fetch = fetchImpl;
const loadAIConversations = async () => {
    if (!session?.user?.id) return;
    setAiHistoryLoading(true);
    try {
      const { data, error } = await supabase.from('konecta_ai_chat_conversations')
        .select('id, title, last_message_at').eq('user_id', session.user.id)
        .order('last_message_at', { ascending: false }).limit(30);
      if (error) setAiError('Não foi possível carregar o histórico: ' + error.message);
      else setAiConversations(data || []);
    } finally { setAiHistoryLoading(false); }
  };


  const loadAIStatus = async () => {
    const { data, error } = await supabase.functions.invoke('konecta-ai-chat', { body: { action: 'get_ai_status' } });
    if (!error && data?.ok) setAiPaused(data.control?.status === 'paused');
  };


  const openAIConversation = async (id) => {
    const { data, error } = await supabase.from('konecta_ai_chat_messages')
      .select('id, role, content, created_at').eq('conversation_id', id)
      .eq('user_id', session.user.id).order('created_at', { ascending: true }).limit(100);
    if (error) return setAiError(error.message);
    setAiConversationId(id); setAiMessages(data || []); setAiError(''); setAiHistoryOpen(false);
  };


  const pickAIImage = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) return Alert.alert('Anexo', 'Autoriza o acesso à galeria para anexar uma imagem.');
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: false, quality: 0.82 });
      if (result.canceled || !result.assets?.[0]) return;
      const asset = result.assets[0];
      if (asset.fileSize && asset.fileSize > 4.5 * 1024 * 1024) return Alert.alert('Anexo', 'A imagem deve ter no máximo 4,5 MB.');
      setAiAttachment({ uri: asset.uri, name: asset.fileName || 'imagem-konecta.jpg', mime: asset.mimeType || 'image/jpeg' });
      setAiError('');
    } catch (error) {
      Alert.alert('Anexo', error?.message || 'Não foi possível seleccionar a imagem.');
    }
  };


  const sendAIMessage = async () => {
    const prompt = aiDraft.trim();
    if ((!prompt && !aiAttachment) || aiBusy || aiPaused) return;
    setAiDraft(''); setAiBusy(true); setAiError('');
    const outgoingImage = aiAttachment;
    setAiAttachment(null);
    const localUser = { id: 'local-u-' + Date.now(), role: 'user', content: prompt || (outgoingImage ? 'Analisa a imagem anexada.' : ''), attachmentName: outgoingImage?.name };
    const localAssistant = { id: 'local-a-' + Date.now(), role: 'assistant', content: '' };
    setAiMessages(current => [...current, localUser, localAssistant]);
    try {
      const { data: authData } = await supabase.auth.getSession();
      const token = authData.session?.access_token;
      if (!token) throw new Error('A sessão expirou. Inicia sessão novamente.');
      const response = await fetch(SUPABASE_URL + '/functions/v1/konecta-ai-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token, 'apikey': SUPABASE_ANON_KEY },
        body: JSON.stringify({
          message: prompt || 'Analisa a imagem anexada e descreve o que observas.',
          conversation_id: aiConversationId,
          agent_key: 'core',
          image: null,
          attachment: outgoingImage ? await (async () => {
            const binary = await fetch(outgoingImage.uri).then(r => r.arrayBuffer());
            const safeName = outgoingImage.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(-100);
            const path = session.user.id + '/' + (aiConversationId || 'new') + '/' + Date.now() + '-' + safeName;
            const { error: uploadError } = await supabase.storage.from('konecta-ai-attachments').upload(path, binary, { contentType: outgoingImage.mime, upsert: false });
            if (uploadError) throw new Error('Não foi possível guardar a imagem anexada.');
            return { name: outgoingImage.name, mime: outgoingImage.mime, path };
          })() : null
        })
      });
      if (!response.ok) {
        const rawError = await response.text();
        let err = {};
        try { err = JSON.parse(rawError); } catch {}
        if (err.paused) setAiPaused(true);
        throw new Error(err.error || 'Não foi possível contactar a KONECTA AI.');
      }
      let conversationId = aiConversationId;
      let answer = '';
      let streamError = null;
      const applySseBlock = (block) => {
        const lines = block.split(/\r?\n/);
        let event = 'message';
        const dataParts = [];
        for (const line of lines) {
          if (line.startsWith('event:')) event = line.slice(6).trim();
          else if (line.startsWith('data:')) dataParts.push(line.slice(5).trimStart());
        }
        if (!dataParts.length) return;
        const payload = dataParts.join('\n');
        if (payload === '[DONE]') return;
        let item;
        try { item = JSON.parse(payload); } catch { return; }
        if (event === 'start' && item.conversation_id) conversationId = item.conversation_id;
        if (event === 'delta' && typeof item.text === 'string' && item.text.length) {
          answer += item.text;
          setAiMessages(current => current.map(m => m.id === localAssistant.id ? { ...m, content: answer } : m));
        }
        if (event === 'error') streamError = new Error(item.error || 'A resposta foi interrompida.');
      };
      if (response.body && typeof response.body.getReader === 'function') {
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          buffer = buffer.replace(/\r\n/g, '\n');
          let boundary;
          while ((boundary = buffer.indexOf('\n\n')) !== -1) {
            const block = buffer.slice(0, boundary);
            buffer = buffer.slice(boundary + 2);
            applySseBlock(block);
            if (streamError) throw streamError;
          }
        }
        buffer += decoder.decode();
        if (buffer.trim()) applySseBlock(buffer);
      } else {
        const raw = await response.text();
        raw.split(/\r?\n\r?\n/).forEach(applySseBlock);
      }
      if (streamError) throw streamError;
      if (!answer) throw new Error('A KONECTA AI não devolveu uma resposta. Tenta novamente.');
      setAiConversationId(conversationId);
      setAiMessages(current => current.map(m => m.id === localAssistant.id ? { ...m, content: answer } : m));
      await loadAIConversations();
    } catch (e) {
      setAiError(e.message || 'Ocorreu um erro.');
      setAiMessages(current => current.map(m => m.id === localAssistant.id ? { ...m, content: 'Não foi possível concluir esta resposta.' } : m));
    } finally { setAiBusy(false); }
  };


  return { loadAIConversations, loadAIStatus, openAIConversation, pickAIImage, sendAIMessage };
}
