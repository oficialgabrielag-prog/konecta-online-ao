import * as ImagePicker from 'expo-image-picker';
import { AudioModule, setAudioModeAsync } from 'expo-audio';
import { fetchNativeConversations, fetchNativeConversationMessages, findOrCreateNativeConversation, markNativeConversationRead } from './nativeMessagesService';

export function createMessagesController({ supabase, Alert, ImagePicker, AudioModule, setAudioModeAsync, uploadToStorage, state }) {
  const { session, setTab, people, conversations, setConversations, setUnreadMessagesCount, activeConversation, setActiveConversation, messages, setMessages, messageDraft, setMessageDraft, messageMedia, setMessageMedia, messageSending, setMessageSending, setMessagesLoading, typingChannelRef, typingTimeoutRef, messageAudioRecorder, messageRecorderState, messageAudioPlayer, messageAudioStatus, messageAudioPlayingId, setMessageAudioPlayingId, videos } = state;
  const loadConversations = async () => {
    if (!session?.user?.id) return;
    try {
      const result = await fetchNativeConversations(supabase, session.user.id);
      setConversations(result.conversations);
      if (result.unreadCount !== null) setUnreadMessagesCount(result.unreadCount);
    } catch (error) {
      Alert.alert('Mensagens', error?.message || 'Não foi possível carregar as conversas.');
    }
  };

  const loadMessages = async (conv) => {
    setActiveConversation(conv);
    setMessagesLoading(true);
    const { data, error } = await fetchNativeConversationMessages(supabase, conv);
    if (error) Alert.alert('Mensagens', error.message);
    setMessages(data || []);
    setMessagesLoading(false);
    await markNativeConversationRead(supabase, conv.id, session.user.id);
    await loadConversations();
  };

  const openConversationWith = async (targetId) => {
    const result = await findOrCreateNativeConversation(supabase, session.user.id, targetId, people);
    if (result.blocked) return Alert.alert('Mensagens', 'Não é possível iniciar esta conversa devido a restrições de privacidade.');
    if (!result.conversation) return Alert.alert('Mensagens', 'Não foi possível iniciar a conversa. Verifica as permissões de mensagens.');
    setTab('Mensagens');
    await loadMessages(result.conversation);
  };

  const chooseMessageMedia = async (kind) => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) return Alert.alert('Permissão necessária', 'Autoriza o acesso à galeria.');
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: kind === 'video' ? ['videos'] : ['images'], allowsEditing: kind === 'image', quality: 0.85, videoMaxDuration: 600 });
      if (!result.canceled && result.assets?.[0]) {
        const asset = result.assets[0];
        const limit = kind === 'video' ? 100 * 1024 * 1024 : 10 * 1024 * 1024;
        if (asset.fileSize && asset.fileSize > limit) return Alert.alert('Anexo demasiado grande', 'O limite é ' + (kind === 'video' ? '100 MB' : '10 MB') + '.');
        setMessageMedia({ ...asset, kind });
      }
    } catch (error) { Alert.alert('Anexos', error?.message || 'Não foi possível abrir a galeria.'); }
  };

  const toggleMessageRecording = async () => {
    try {
      if (messageRecorderState.isRecording) {
        await messageAudioRecorder.stop();
        const uri = messageAudioRecorder.uri;
        await setAudioModeAsync({ playsInSilentMode: true, allowsRecording: false, interruptionMode: 'duckOthers' });
        if (!uri) throw new Error('Não foi possível guardar a gravação.');
        setMessageMedia({ uri, kind: 'audio', fileName: 'konecta-audio.m4a', mimeType: 'audio/mp4', durationMillis: messageRecorderState.durationMillis || 0 });
        return;
      }
      if (messageMedia) setMessageMedia(null);
      const permission = await AudioModule.requestRecordingPermissionsAsync();
      if (!permission.granted) throw new Error('Autoriza o acesso ao microfone para gravar mensagens de voz.');
      await setAudioModeAsync({ playsInSilentMode: true, allowsRecording: true });
      await messageAudioRecorder.prepareToRecordAsync();
      messageAudioRecorder.record();
    } catch (error) {
      Alert.alert('Mensagem de voz', error?.message || 'Não foi possível gravar áudio.');
      try { await setAudioModeAsync({ playsInSilentMode: true, allowsRecording: false, interruptionMode: 'duckOthers' }); } catch {}
    }
  };

  const playMessageAudio = async (message) => {
    if (!message?.attachment_url) return;
    try {
      if (messageAudioPlayingId === message.id && messageAudioStatus.playing) {
        messageAudioPlayer.pause();
        setMessageAudioPlayingId(null);
      } else {
        setMessageAudioPlayingId(message.id);
        messageAudioPlayer.replace({ uri: message.attachment_url, name: 'Mensagem de voz KONECTA' });
        messageAudioPlayer.play();
      }
    } catch (error) { Alert.alert('Áudio', error?.message || 'Não foi possível reproduzir a mensagem.'); }
  };

  const handleMessageDraftChange = value => {
    setMessageDraft(value);
    if (!activeConversation?.id || !session?.user?.id || !typingChannelRef.current) return;
    typingChannelRef.current.send({type:'broadcast',event:'typing',payload:{user_id:session.user.id,is_typing:Boolean(value.trim())}});
    clearTimeout(typingTimeoutRef.current);
    if (value.trim()) typingTimeoutRef.current = setTimeout(() => typingChannelRef.current?.send({type:'broadcast',event:'typing',payload:{user_id:session.user.id,is_typing:false}}), 1400);
  };

  const sendNativeMessage = async () => {
    const body = messageDraft.trim();
    if ((!body && !messageMedia) || !activeConversation || !session?.user?.id || messageSending) return;
    setMessageSending(true);
    try {
      const uploadedAttachment = messageMedia ? await uploadToStorage(messageMedia, 'chat') : null;
      const attachmentUrl = uploadedAttachment?.url || null;
      const messageType = messageMedia ? messageMedia.kind : 'text';
      const { data, error } = await supabase.from('messages').insert({
        conversation_id: activeConversation.id, sender_id: session.user.id,
        body, attachment_url: attachmentUrl, message_type: messageType, expires_at: null,
        media_metadata: uploadedAttachment ? { storage_provider: uploadedAttachment.storageProvider, storage_key: uploadedAttachment.storageKey, duration_ms: messageMedia?.durationMillis || null } : {}
      }).select('id, conversation_id, sender_id, body, attachment_url, message_type, media_metadata, created_at').single();
      if (error) throw error;
      setMessages(current => [...current, data]);
      setMessageDraft(''); setMessageMedia(null);
      await supabase.from('conversations').update({ updated_at: new Date().toISOString() }).eq('id', activeConversation.id);
      loadConversations();
    } catch (error) { Alert.alert('Enviar mensagem', error?.message || 'Não foi possível enviar.'); }
    finally { setMessageSending(false); }
  };

  return { loadConversations, loadMessages, openConversationWith, chooseMessageMedia, toggleMessageRecording, playMessageAudio, handleMessageDraftChange, sendNativeMessage };
}
