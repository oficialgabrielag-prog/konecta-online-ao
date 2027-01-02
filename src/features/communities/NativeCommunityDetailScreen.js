import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator, Alert, Image, Pressable, ScrollView, TextInput, View
} from 'react-native';
import {
  ArrowLeft, Camera, Check, ChevronRight, EyeOff, Globe, ImagePlus, Info,
  Lock, MessageCircle, Plus, Settings, ShieldCheck, Smile, Users, Vote, X, Send
} from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import { Text } from '../../components/native/NativeTypography';

const KONECTA_MARK_URI = 'https://res.cloudinary.com/r1m5euoh/image/upload/v1798910959/file_00000000aa5c91f482f475819cbd9f20.png';
import { theme } from '../../theme/theme';

const FEELINGS = [
  ['😊', 'Feliz'], ['❤️', 'Grato'], ['🔥', 'Motivado'], ['🤔', 'Pensativo'],
  ['😔', 'Triste'], ['🎉', 'A celebrar'], ['💪', 'Determinado'], ['🙏', 'Esperançoso']
];

function timeLabel(value) {
  if (!value) return '';
  try { return new Date(value).toLocaleDateString('pt-AO', { day: '2-digit', month: 'short' }); }
  catch { return ''; }
}

export default function NativeCommunityDetailScreen({ supabase, communityId, userId, onBack, onOpenProfile, onOpenCommunityViva }) {
  const [community, setCommunity] = useState(null);
  const [members, setMembers] = useState([]);
  const [posts, setPosts] = useState([]);
  const [profiles, setProfiles] = useState({});
  const [pollResults, setPollResults] = useState({});
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [activeTab, setActiveTab] = useState('Feed');
  const [isMember, setIsMember] = useState(false);
  const [body, setBody] = useState('');
  const [feeling, setFeeling] = useState(null);
  const [anonymous, setAnonymous] = useState(false);
  const [pollEnabled, setPollEnabled] = useState(false);
  const [pollQuestion, setPollQuestion] = useState('');
  const [pollOptions, setPollOptions] = useState(['', '']);
  const [photo, setPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState('');
  const [showFeelings, setShowFeelings] = useState(false);
  const [editName, setEditName] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editVisibility, setEditVisibility] = useState('public');
  const [savingSettings, setSavingSettings] = useState(false);

  const isOwner = community?.owner_id === userId;

  const loadPollResults = useCallback(async (rows) => {
    const polls = (rows || []).flatMap(post => post.post_polls || []);
    if (!polls.length) { setPollResults({}); return; }
    const pairs = await Promise.all(polls.map(async poll => {
      const { data, error } = await supabase.rpc('get_community_poll_results', { p_poll_id: poll.id });
      if (error) {
        console.warn('[KONECTA Enquete] resultados:', error.message);
        return [poll.id, []];
      }
      return [poll.id, data || []];
    }));
    setPollResults(Object.fromEntries(pairs));
  }, [supabase]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [communityResult, memberResult, postResult] = await Promise.all([
        supabase.from('communities').select('*').eq('id', communityId).maybeSingle(),
        supabase.from('community_members').select('user_id,membership_role,joined_at').eq('community_id', communityId).order('joined_at', { ascending: false }).limit(120),
        supabase.from('posts').select('id,author_id,community_id,body,status,visibility,is_anonymous,created_at,post_media(*),post_polls(id,question,closes_at,allow_multiple,poll_options!poll_options_poll_id_fkey(id,option_text,position))').eq('community_id', communityId).order('created_at', { ascending: false }).limit(50)
      ]);
      if (communityResult.error) throw communityResult.error;
      if (memberResult.error) console.warn('[KONECTA Comunidade] membros:', memberResult.error.message);
      if (postResult.error) throw postResult.error;
      const communityData = communityResult.data;
      setCommunity(communityData || null);
      setEditName(communityData?.name || '');
      setEditDescription(communityData?.description || '');
      setEditVisibility(communityData?.visibility || 'public');
      const memberRows = memberResult.error ? [] : (memberResult.data || []);
      setMembers(memberRows);
      setIsMember(Boolean(userId) && (communityData?.owner_id === userId || memberRows.some(row => row.user_id === userId)));
      const postRows = postResult.data || [];
      setPosts(postRows);
      const ids = [...new Set([...memberRows.map(row => row.user_id), ...postRows.map(row => row.author_id)].filter(Boolean))];
      if (ids.length) {
        const { data: profileRows, error: profileError } = await supabase.from('profiles').select('user_id,display_name,username,avatar_url').in('user_id', ids);
        if (profileError) console.warn('[KONECTA Comunidade] perfis:', profileError.message);
        const map = {};
        (profileRows || []).forEach(profile => { map[profile.user_id] = profile; });
        setProfiles(map);
      } else setProfiles({});
      await loadPollResults(postRows);
    } catch (error) {
      Alert.alert('Comunidade', error?.message || 'Não foi possível carregar esta comunidade.');
    } finally {
      setLoading(false);
    }
  }, [supabase, communityId, userId, loadPollResults]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    const channel = supabase.channel('community-detail:' + communityId)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'posts', filter: 'community_id=eq.' + communityId }, load)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'community_members', filter: 'community_id=eq.' + communityId }, load)
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [supabase, communityId, load]);

  const resolveImageMime = asset => {
    const raw = String(asset?.mimeType || '').split(';')[0].trim().toLowerCase();
    const name = String(asset?.fileName || asset?.uri || '').toLowerCase();
    const ext = name.match(/\.([a-z0-9]{2,8})(?:[?#].*)?$/)?.[1] || '';
    const byExt = { jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',webp:'image/webp',gif:'image/gif',heic:'image/heic',heif:'image/heif',avif:'image/avif' };
    return raw.startsWith('image/') ? raw : (byExt[ext] || 'image/jpeg');
  };

  const uploadImage = async (asset, target) => {
    const rawMime = String(asset?.mimeType || '').split(';')[0].trim().toLowerCase();
    const filename = String(asset?.fileName || asset?.uri?.split('/').pop() || (target === 'covers' ? 'community-cover.jpg' : 'community-post.jpg'));
    const extension = filename.toLowerCase().match(/\\.([a-z0-9]{2,8})(?:[?#].*)?$/)?.[1] || '';
    const mimeByExtension = { jpg:'image/jpeg', jpeg:'image/jpeg', png:'image/png', webp:'image/webp', gif:'image/gif', heic:'image/heic', heif:'image/heif', avif:'image/avif' };
    const mimeType = rawMime.startsWith('image/') ? rawMime : (mimeByExtension[extension] || 'image/jpeg');
    const sourceUri = String(asset?.uri || '');
    if (!sourceUri) throw new Error('A imagem selecionada não tem um caminho local válido.');
    const fileSize = Number(asset?.fileSize || 0);
    if (fileSize > 10 * 1024 * 1024) throw new Error('A imagem ultrapassa o limite de 10 MB.');
    const cloudName = process.env.EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME || 'qe3ptsoj';
    const uploadPreset = process.env.EXPO_PUBLIC_CLOUDINARY_IMAGE_UPLOAD_PRESET || 'konecta_imagens';
    const endpoint = 'https://api.cloudinary.com/v1_1/' + cloudName + '/image/upload';
    const form = new FormData();
    form.append('file', { uri: sourceUri, name: filename, type: mimeType });
    form.append('upload_preset', uploadPreset);
    form.append('folder', target === 'covers' ? 'konecta/covers' : 'konecta/posts');
    form.append('tags', ['konecta', target === 'covers' ? 'community_cover' : 'community_post', 'user_' + userId].join(','));
    const payload = await new Promise((resolve, reject) => {
      const request = new XMLHttpRequest();
      request.open('POST', endpoint);
      request.timeout = 120000;
      request.onload = () => {
        let data = {};
        try { data = JSON.parse(request.responseText || '{}'); } catch {}
        if (request.status >= 200 && request.status < 300 && data.secure_url && data.public_id) resolve(data);
        else reject(new Error(data?.error?.message || 'O Cloudinary recusou a imagem (HTTP ' + request.status + ').'));
      };
      request.onerror = () => reject(new Error('Falha de rede ao enviar a imagem. Verifica a ligação e tenta novamente.'));
      request.ontimeout = () => reject(new Error('O envio da imagem demorou demasiado tempo. Tenta novamente.'));
      request.send(form);
    });
    return { url: payload.secure_url, publicId: payload.public_id };
  };

  const chooseImage = async (target) => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) return Alert.alert('Permissão', 'Autoriza o acesso à galeria para escolher uma imagem.');
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'], allowsEditing: true,
        aspect: target === 'covers' ? [16, 9] : [4, 3], quality: 0.78
      });
      if (result.canceled || !result.assets?.[0]) return;
      const asset = result.assets[0];
      if (asset.fileSize && asset.fileSize > 10 * 1024 * 1024) return Alert.alert('Imagem demasiado grande', 'O limite é 10 MB.');
      if (target === 'covers') {
        if (!isOwner) return;
        setBusy(true);
        const uploaded = await uploadImage(asset, 'covers');
        const url = uploaded.url;
        const { error } = await supabase.from('communities').update({ cover_url: url, updated_at: new Date().toISOString() }).eq('id', communityId).eq('owner_id', userId);
        if (error) throw error;
        setCommunity(current => ({ ...current, cover_url: url }));
        Alert.alert('Capa atualizada', 'A nova imagem já está visível na comunidade.');
      } else {
        setPhoto(asset);
        setPhotoPreview(asset.uri);
      }
    } catch (error) {
      Alert.alert('Imagem', error?.message || 'Não foi possível carregar a imagem.');
    } finally { setBusy(false); }
  };

  const joinOrLeave = async () => {
    if (!userId) return Alert.alert('Sessão necessária', 'Inicia sessão para participar.');
    if (isOwner) return;
    setBusy(true);
    try {
      const result = isMember
        ? await supabase.from('community_members').delete().match({ community_id: communityId, user_id: userId })
        : await supabase.from('community_members').insert({ community_id: communityId, user_id: userId, membership_role: 'member' });
      if (result.error) throw result.error;
      await load();
    } catch (error) { Alert.alert('Participação', error?.message || 'Não foi possível atualizar a tua participação.'); }
    finally { setBusy(false); }
  };

  const publishPost = async () => {
    if (!userId || busy) return Alert.alert('Sessão necessária', 'Inicia sessão para publicar.');
    const cleanBody = body.trim();
    const choices = pollOptions.map(value => value.trim()).filter(Boolean);
    if (!cleanBody && !photo && !pollEnabled) return;
    if (pollEnabled && (pollQuestion.trim().length < 2 || choices.length < 2)) {
      return Alert.alert('Enquete incompleta', 'Escreve uma pergunta e pelo menos duas opções.');
    }
    if (!isMember) return Alert.alert('Participação', 'Entra nesta comunidade antes de publicar.');
    setBusy(true);
    let postId = null;
    try {
      const uploadedUrl = photo ? await uploadImage(photo, 'posts') : null;
      const feelingText = feeling ? FEELINGS.find(item => item[1] === feeling)?.[0] + ' ' + feeling + (cleanBody ? ' · ' : '') : '';
      const { data: post, error: postError } = await supabase.from('posts').insert({
        author_id: userId, community_id: communityId, body: feelingText + cleanBody,
        status: 'review', visibility: 'public', is_anonymous: anonymous
      }).select('id').single();
      if (postError) throw postError;
      postId = post.id;
      if (uploadedUrl) {
        const { error } = await supabase.from('post_media').insert({ post_id: postId, media_url: uploadedUrl.url, media_type: 'image', position: 0, storage_provider: 'cloudinary', storage_key: uploadedUrl.publicId });
        if (error) throw error;
      }
      if (pollEnabled) {
        const { data: poll, error: pollError } = await supabase.from('post_polls').insert({
          post_id: postId, question: pollQuestion.trim(), allow_multiple: false
        }).select('id').single();
        if (pollError) throw pollError;
        const options = await supabase.from('poll_options').insert(choices.slice(0, 6).map((option_text, position) => ({
          poll_id: poll.id, option_text, position
        })));
        if (options.error) throw options.error;
      }
      setBody(''); setFeeling(null); setAnonymous(false); setPollEnabled(false);
      setPollQuestion(''); setPollOptions(['', '']); setPhoto(null); setPhotoPreview('');
      await load();
      Alert.alert('Publicação enviada', 'A publicação foi enviada para revisão antes de aparecer no feed da comunidade.');
    } catch (error) {
      if (postId) await supabase.from('posts').delete().eq('id', postId).eq('author_id', userId);
      Alert.alert('Publicação', error?.message || 'Não foi possível publicar. O conteúdo continua protegido.');
    } finally { setBusy(false); }
  };

  const vote = async (pollId, optionId) => {
    if (!userId) return Alert.alert('Sessão necessária', 'Inicia sessão para votar.');
    try {
      const { error } = await supabase.rpc('vote_community_poll', { p_poll_id: pollId, p_option_id: optionId });
      if (error) throw error;
      const { data, error: resultsError } = await supabase.rpc('get_community_poll_results', { p_poll_id: pollId });
      if (resultsError) throw resultsError;
      setPollResults(current => ({ ...current, [pollId]: data || [] }));
    } catch (error) { Alert.alert('Votação', error?.message || 'Não foi possível registar o teu voto.'); }
  };

  const saveSettings = async () => {
    if (!isOwner || savingSettings) return;
    const name = editName.trim();
    if (name.length < 2) return Alert.alert('Nome', 'O nome deve ter pelo menos dois caracteres.');
    setSavingSettings(true);
    try {
      const { error } = await supabase.from('communities').update({
        name, description: editDescription.trim(), visibility: editVisibility,
        updated_at: new Date().toISOString()
      }).eq('id', communityId).eq('owner_id', userId);
      if (error) throw error;
      setCommunity(current => ({ ...current, name, description: editDescription.trim(), visibility: editVisibility }));
      Alert.alert('Gestão guardada', 'As definições da comunidade foram atualizadas.');
    } catch (error) { Alert.alert('Definições', error?.message || 'Não foi possível guardar as alterações.'); }
    finally { setSavingSettings(false); }
  };

  const countMembers = members.length + (isOwner && !members.some(row => row.user_id === userId) ? 1 : 0);
  const tabs = useMemo(() => [
    { key: 'Feed', icon: MessageCircle, label: 'Feed' },
    { key: 'Membros', icon: Users, label: 'Membros' },
    { key: 'Sobre', icon: Info, label: 'Sobre' },
    ...(isOwner ? [{ key: 'Gestão', icon: Settings, label: 'Gestão' }] : [])
  ], [isOwner]);

  const renderPoll = (poll) => {
    const results = pollResults[poll.id] || [];
    const voted = results.some(row => row.my_vote);
    const total = Number(results[0]?.total_votes || 0);
    const options = [...(poll.poll_options || [])].sort((a, b) => a.position - b.position);
    return <View style={{ marginTop: 13, padding: 14, borderRadius: 16, backgroundColor: theme.colors.surfaceSoft, borderWidth: 1, borderColor: theme.colors.border, gap: 10 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
        <Vote size={18} color={theme.colors.primary} />
        <Text style={{ color: theme.colors.text, fontSize: 14, fontWeight: '900', flex: 1 }}>{poll.question}</Text>
      </View>
      {options.map(option => {
        const result = results.find(row => row.option_id === option.id);
        const votes = Number(result?.vote_count || 0);
        const percent = total > 0 ? Math.round(votes * 100 / total) : 0;
        return <Pressable key={option.id} onPress={() => !voted && vote(poll.id, option.id)} disabled={voted || Boolean(poll.closes_at && new Date(poll.closes_at).getTime() <= Date.now())} style={{ minHeight: 43, borderRadius: 11, borderWidth: 1, borderColor: result?.my_vote ? theme.colors.primary : '#DCE5F0', backgroundColor: theme.colors.surface, overflow: 'hidden', justifyContent: 'center' }}>
          {voted ? <View style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: percent + '%', backgroundColor: '#E7F0FF' }} /> : null}
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12 }}>
            <Text style={{ color: theme.colors.text, fontSize: 13, fontWeight: result?.my_vote ? '900' : '700' }}>{option.option_text}</Text>
            {voted ? <Text style={{ color: theme.colors.primary, fontSize: 12, fontWeight: '900' }}>{percent}%</Text> : null}
          </View>
        </Pressable>;
      })}
      <Text style={{ color: theme.colors.muted, fontSize: 10 }}>{voted ? total + ' votos · já participaste' : 'Escolhe uma opção para votar'}{poll.closes_at ? ' · termina ' + timeLabel(poll.closes_at) : ''}</Text>
    </View>;
  };

  const field = (value, onChangeText, placeholder, options = {}) => <TextInput
    value={value} onChangeText={onChangeText} placeholder={placeholder} placeholderTextColor="#98A2B3"
    multiline={Boolean(options.multiline)} keyboardType={options.numeric ? 'numeric' : 'default'}
    style={{ minHeight: options.multiline ? 84 : 46, borderWidth: 1, borderColor: theme.colors.border, borderRadius: 12, paddingHorizontal: 13, paddingVertical: 11, backgroundColor: theme.colors.surface, color: theme.colors.text, textAlignVertical: options.multiline ? 'top' : 'center', fontSize: 14 }}
  />;

  if (loading && !community) return <View style={{ flex: 1, backgroundColor: theme.colors.surface, alignItems: 'center', justifyContent: 'center' }}><ActivityIndicator color={theme.colors.primary} size="large" /></View>;
  if (!community) return <View style={{ flex: 1, padding: 24, justifyContent: 'center', alignItems: 'center' }}><Text style={{ color: theme.colors.text, fontWeight: '800' }}>Comunidade indisponível.</Text><Pressable onPress={onBack} style={{ padding: 14 }}><Text style={{ color: theme.colors.primary, fontWeight: '900' }}>Voltar</Text></Pressable></View>;

  return <View style={{ flex: 1, backgroundColor: theme.colors.surface }}>
    <View style={{ height: 62, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: theme.colors.border, gap: 10 }}>
      <Pressable onPress={onBack} accessibilityRole="button" accessibilityLabel="Voltar" style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: theme.colors.surfaceSoft, alignItems: 'center', justifyContent: 'center' }}><ArrowLeft size={20} color={theme.colors.text} /></Pressable>
      <Image source={{ uri: KONECTA_MARK_URI }} resizeMode="contain" style={{ width: 62, height: 42 }} accessibilityLabel="Símbolo K oficial da KONECTA" />
      <View style={{ flex: 1, minWidth: 0 }}><Text numberOfLines={1} style={{ color: theme.colors.text, fontWeight: '900', fontSize: 16 }}>{community.name}</Text><Text style={{ color: theme.colors.muted, fontSize: 10 }}>{countMembers} membros</Text></View>
      <Pressable onPress={onOpenCommunityViva} accessibilityRole="button" accessibilityLabel="Comunidade Viva" style={{ width: 38, height: 38, borderRadius: 12, backgroundColor: '#EAF2FF', alignItems: 'center', justifyContent: 'center' }}><ShieldCheck size={19} color={theme.colors.primary} /></Pressable>
    </View>
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 34 }}>
      <View style={{ height: 174, backgroundColor: '#DDE8F5' }}>
        {community.cover_url ? <Image source={{ uri: community.cover_url }} resizeMode="cover" style={{ width: '100%', height: '100%' }} /> : <View style={{ flex: 1, backgroundColor: '#EAF2FF', alignItems: 'center', justifyContent: 'center' }}><Users size={44} color={theme.colors.primary} /></View>}
        {isOwner ? <Pressable onPress={() => chooseImage('covers')} disabled={busy} style={{ position: 'absolute', right: 12, bottom: 12, paddingHorizontal: 13, paddingVertical: 9, borderRadius: 12, backgroundColor: 'rgba(17,24,39,.78)', flexDirection: 'row', alignItems: 'center', gap: 6 }}><Camera size={15} color="#FFFFFF" /><Text style={{ color: '#FFFFFF', fontSize: 11, fontWeight: '900' }}>Alterar capa</Text></Pressable> : null}
      </View>
      <View style={{ paddingHorizontal: 16, paddingTop: 15, paddingBottom: 12, gap: 9 }}>
        <Text style={{ color: theme.colors.text, fontSize: 23, fontWeight: '900', letterSpacing: -0.5 }}>{community.name}</Text>
        <Text style={{ color: theme.colors.muted, fontSize: 12, lineHeight: 18 }}>{community.description || 'Uma comunidade KONECTA.'}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            {community.visibility === 'private' ? <Lock size={14} color={theme.colors.muted} /> : <Globe size={14} color={theme.colors.muted} />}
            <Text style={{ color: theme.colors.muted, fontSize: 11 }}>{community.visibility === 'private' ? 'Privada' : 'Pública'} · {countMembers} membros</Text>
          </View>
          {!isOwner ? <Pressable onPress={joinOrLeave} disabled={busy} style={{ paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12, backgroundColor: isMember ? '#EEF2F7' : theme.colors.primary }}><Text style={{ color: isMember ? theme.colors.text : '#FFFFFF', fontSize: 12, fontWeight: '900' }}>{busy ? '…' : isMember ? 'A sair' : 'Participar'}</Text></Pressable> : <Text style={{ color: theme.colors.primary, fontWeight: '900', fontSize: 11 }}>A tua comunidade</Text>}
        </View>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 14, gap: 7, paddingVertical: 9, borderTopWidth: 1, borderBottomWidth: 1, borderColor: theme.colors.border }}>
        {tabs.map(tab => { const Icon = tab.icon; const active = activeTab === tab.key; return <Pressable key={tab.key} onPress={() => setActiveTab(tab.key)} accessibilityRole="tab" accessibilityState={{ selected: active }} style={{ minWidth: 72, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 10, borderRadius: 12, backgroundColor: active ? '#EAF2FF' : '#FFFFFF' }}><Icon size={16} color={active ? theme.colors.primary : theme.colors.muted} /><Text style={{ color: active ? theme.colors.primary : theme.colors.muted, fontSize: 11, fontWeight: '900' }}>{tab.label}</Text></Pressable>; })}
      </ScrollView>

      {activeTab === 'Feed' ? <View style={{ paddingHorizontal: 14, paddingTop: 14 }}>
        {isMember ? <View style={{ padding: 14, borderRadius: 17, borderWidth: 1, borderColor: theme.colors.border, backgroundColor: theme.colors.surface, gap: 12 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <View style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: '#EAF2FF', alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: theme.colors.primary, fontWeight: '900', fontSize: 17 }}>K</Text></View>
            <TextInput value={body} onChangeText={setBody} placeholder="Partilha algo com a comunidade…" placeholderTextColor="#8A96A8" multiline style={{ flex: 1, minHeight: 42, maxHeight: 116, paddingHorizontal: 12, paddingVertical: 10, borderRadius: 13, backgroundColor: theme.colors.surfaceSoft, color: theme.colors.text, fontSize: 13, textAlignVertical: 'top' }} />
          </View>
          {photoPreview ? <View style={{ height: 178, borderRadius: 12, overflow: 'hidden' }}><Image source={{ uri: photoPreview }} resizeMode="cover" style={{ width: '100%', height: '100%' }} /><Pressable onPress={() => { setPhoto(null); setPhotoPreview(''); }} style={{ position: 'absolute', top: 8, right: 8, width: 30, height: 30, borderRadius: 15, backgroundColor: 'rgba(0,0,0,.65)', alignItems: 'center', justifyContent: 'center' }}><X size={16} color="#FFFFFF" /></Pressable></View> : null}
          {feeling ? <View style={{ alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 16, backgroundColor: '#EEF5FF' }}><Text style={{ color: theme.colors.primary, fontWeight: '800', fontSize: 11 }}>{FEELINGS.find(item => item[1] === feeling)?.[0]} {feeling}</Text></View> : null}
          {pollEnabled ? <View style={{ padding: 12, borderRadius: 13, backgroundColor: theme.colors.surfaceSoft, borderWidth: 1, borderColor: theme.colors.border, gap: 8 }}>
            <Text style={{ color: theme.colors.text, fontSize: 13, fontWeight: '900' }}>Enquete</Text>
            {field(pollQuestion, setPollQuestion, 'Escreve a pergunta')}
            {pollOptions.map((value, index) => <View key={index} style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>{field(value, next => setPollOptions(current => current.map((item, position) => position === index ? next : item)), 'Opção ' + (index + 1))}{pollOptions.length > 2 ? <Pressable onPress={() => setPollOptions(current => current.filter((_, position) => position !== index))} style={{ width: 34, height: 38, alignItems: 'center', justifyContent: 'center' }}><X size={16} color={theme.colors.muted} /></Pressable> : null}</View>)}
            {pollOptions.length < 6 ? <Pressable onPress={() => setPollOptions(current => [...current, ''])} style={{ alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 5, paddingVertical: 5 }}><Plus size={15} color={theme.colors.primary} /><Text style={{ color: theme.colors.primary, fontWeight: '900', fontSize: 11 }}>Adicionar opção</Text></Pressable> : null}
          </View> : null}
          {showFeelings ? <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 5 }}>{FEELINGS.map(item => <Pressable key={item[1]} onPress={() => { setFeeling(item[1]); setShowFeelings(false); }} style={{ paddingHorizontal: 11, paddingVertical: 8, borderRadius: 12, backgroundColor: theme.colors.surfaceSoft }}><Text style={{ fontSize: 17 }}>{item[0]}</Text></Pressable>)}</View> : null}
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderTopWidth: 1, borderColor: '#EEF1F5', paddingTop: 8 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
              <Pressable onPress={() => chooseImage('posts')} accessibilityRole="button" accessibilityLabel="Adicionar fotografia" style={{ width: 39, height: 38, alignItems: 'center', justifyContent: 'center' }}><ImagePlus size={19} color={theme.colors.primary} /></Pressable>
              <Pressable onPress={() => setPollEnabled(value => !value)} accessibilityRole="button" accessibilityLabel="Criar enquete" style={{ width: 39, height: 38, alignItems: 'center', justifyContent: 'center', backgroundColor: pollEnabled ? '#EEF5FF' : 'transparent', borderRadius: 11 }}><Vote size={19} color={pollEnabled ? theme.colors.primary : theme.colors.muted} /></Pressable>
              <Pressable onPress={() => setShowFeelings(value => !value)} accessibilityRole="button" accessibilityLabel="Adicionar sentimento" style={{ width: 39, height: 38, alignItems: 'center', justifyContent: 'center' }}><Smile size={19} color={theme.colors.muted} /></Pressable>
              <Pressable onPress={() => setAnonymous(value => !value)} accessibilityRole="button" accessibilityLabel="Modo anónimo" style={{ width: 39, height: 38, alignItems: 'center', justifyContent: 'center', backgroundColor: anonymous ? '#EEF5FF' : 'transparent', borderRadius: 11 }}><EyeOff size={18} color={anonymous ? theme.colors.primary : theme.colors.muted} /></Pressable>
            </View>
            <Pressable onPress={publishPost} disabled={busy || (!body.trim() && !photo && !pollEnabled)} style={{ minHeight: 39, paddingHorizontal: 16, borderRadius: 12, backgroundColor: theme.colors.primary, flexDirection: 'row', alignItems: 'center', gap: 7, opacity: busy ? 0.6 : 1 }}><Text style={{ color: '#FFFFFF', fontSize: 12, fontWeight: '900' }}>{busy ? 'A enviar…' : 'Publicar'}</Text><Send size={14} color="#FFFFFF" /></Pressable>
          </View>
          {anonymous ? <Text style={{ color: theme.colors.muted, fontSize: 10 }}>Modo anónimo activo. A identidade continua protegida para moderação.</Text> : null}
        </View> : <View style={{ padding: 16, borderRadius: 15, backgroundColor: theme.colors.surfaceSoft }}><Text style={{ color: theme.colors.text, fontWeight: '800', fontSize: 13 }}>Participa para publicar.</Text></View>}

        <View style={{ paddingTop: 16 }}>
          {posts.length ? posts.map(post => {
            const author = profiles[post.author_id] || {};
            const media = post.post_media || [];
            const poll = post.post_polls?.[0];
            return <View key={post.id} style={{ paddingVertical: 17, borderBottomWidth: 1, borderBottomColor: theme.colors.border, gap: 10 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 9 }}>
                <View style={{ width: 38, height: 38, borderRadius: 19, overflow: 'hidden', backgroundColor: '#EAF2FF', alignItems: 'center', justifyContent: 'center' }}>
                  {post.is_anonymous ? <EyeOff size={17} color={theme.colors.primary} /> : author.avatar_url ? <Image source={{ uri: author.avatar_url }} style={{ width: '100%', height: '100%' }} /> : <Text style={{ color: theme.colors.primary, fontWeight: '900' }}>{String(author.display_name || author.username || 'K').slice(0, 1).toUpperCase()}</Text>}
                </View>
                <View style={{ flex: 1 }}><Text style={{ color: theme.colors.text, fontWeight: '900', fontSize: 12 }}>{post.is_anonymous ? 'Membro anónimo' : author.display_name || author.username || 'Membro KONECTA'}</Text><Text style={{ color: theme.colors.muted, fontSize: 10 }}>{timeLabel(post.created_at)}{post.status === 'review' && post.author_id === userId ? ' · Em revisão' : ''}</Text></View>
                {post.status === 'review' && post.author_id === userId ? <ShieldCheck size={15} color={theme.colors.primary} /> : null}
              </View>
              {post.body ? <Text style={{ color: theme.colors.text, fontSize: 14, lineHeight: 21 }}>{post.body}</Text> : null}
              {media.map(item => <Image key={item.id} source={{ uri: item.media_url }} resizeMode="cover" style={{ width: '100%', height: 224, borderRadius: 13, backgroundColor: theme.colors.surfaceSoft }} />)}
              {poll ? renderPoll(poll) : null}
            </View>;
          }) : <View style={{ padding: 28, alignItems: 'center', gap: 8 }}><MessageCircle size={26} color="#9AA8BA" /><Text style={{ color: theme.colors.muted, fontSize: 12 }}>Ainda não há publicações nesta comunidade.</Text></View>}
        </View>
      </View> : null}

      {activeTab === 'Membros' ? <View style={{ padding: 15, gap: 6 }}>
        {members.map(member => { const profile = profiles[member.user_id] || {}; return <Pressable key={member.user_id} onPress={() => onOpenProfile?.(member.user_id)} style={{ minHeight: 62, flexDirection: 'row', alignItems: 'center', gap: 10, borderBottomWidth: 1, borderBottomColor: theme.colors.border }}>
          <View style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: '#EAF2FF', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>{profile.avatar_url ? <Image source={{ uri: profile.avatar_url }} style={{ width: '100%', height: '100%' }} /> : <Text style={{ color: theme.colors.primary, fontWeight: '900' }}>{String(profile.display_name || profile.username || 'K').slice(0, 1).toUpperCase()}</Text>}</View>
          <View style={{ flex: 1 }}><Text style={{ color: theme.colors.text, fontSize: 13, fontWeight: '900' }}>{profile.display_name || profile.username || 'Membro KONECTA'}</Text><Text style={{ color: theme.colors.muted, fontSize: 10 }}>{member.membership_role === 'admin' ? 'Administrador' : member.membership_role === 'moderator' ? 'Moderador' : 'Membro'}</Text></View><ChevronRight size={16} color={theme.colors.muted} />
        </Pressable>; })}
        {!members.length ? <Text style={{ color: theme.colors.muted, textAlign: 'center', padding: 20 }}>Ainda sem membros registados.</Text> : null}
      </View> : null}

      {activeTab === 'Sobre' ? <View style={{ padding: 17, gap: 10 }}>
        <Text style={{ color: theme.colors.text, fontSize: 15, fontWeight: '900' }}>Sobre esta comunidade</Text>
        <Text style={{ color: theme.colors.muted, fontSize: 13, lineHeight: 20 }}>{community.description || 'Sem descrição.'}</Text>
        <Text style={{ color: theme.colors.muted, fontSize: 11 }}>{community.visibility === 'private' ? 'Acesso privado' : 'Acesso público'} · Criada em {timeLabel(community.created_at)}</Text>
        <Pressable onPress={onOpenCommunityViva} style={{ minHeight: 52, paddingHorizontal: 14, borderRadius: 14, backgroundColor: '#EAF2FF', flexDirection: 'row', alignItems: 'center', gap: 10 }}><ShieldCheck size={20} color={theme.colors.primary} /><Text style={{ flex: 1, color: theme.colors.primary, fontWeight: '900', fontSize: 12 }}>Abrir Comunidade Viva</Text><ChevronRight size={16} color={theme.colors.primary} /></Pressable>
      </View> : null}

      {activeTab === 'Gestão' && isOwner ? <View style={{ padding: 16, gap: 11 }}>
        <Text style={{ color: theme.colors.text, fontSize: 17, fontWeight: '900' }}>Gestão da comunidade</Text>
        <Text style={{ color: theme.colors.muted, fontSize: 11 }}>Controla a apresentação e o acesso da comunidade.</Text>
        {field(editName, setEditName, 'Nome da comunidade')}
        {field(editDescription, setEditDescription, 'Descrição da comunidade', { multiline: true })}
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {['public', 'private'].map(value => <Pressable key={value} onPress={() => setEditVisibility(value)} style={{ flex: 1, minHeight: 43, borderRadius: 12, borderWidth: 1, borderColor: editVisibility === value ? theme.colors.primary : theme.colors.border, backgroundColor: editVisibility === value ? '#EEF5FF' : '#FFFFFF', alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 6 }}>{value === 'public' ? <Globe size={15} color={theme.colors.primary} /> : <Lock size={15} color={theme.colors.primary} />}<Text style={{ color: theme.colors.text, fontSize: 12, fontWeight: '800' }}>{value === 'public' ? 'Pública' : 'Privada'}</Text></Pressable>)}
        </View>
        <Pressable onPress={() => chooseImage('covers')} disabled={busy} style={{ minHeight: 48, borderRadius: 12, borderWidth: 1, borderColor: theme.colors.border, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}><Camera size={17} color={theme.colors.primary} /><Text style={{ color: theme.colors.primary, fontWeight: '900', fontSize: 12 }}>Atualizar fotografia de capa</Text></Pressable>
        <Pressable onPress={saveSettings} disabled={savingSettings} style={{ minHeight: 48, borderRadius: 12, backgroundColor: theme.colors.primary, alignItems: 'center', justifyContent: 'center', opacity: savingSettings ? 0.6 : 1 }}><Text style={{ color: '#FFFFFF', fontWeight: '900', fontSize: 13 }}>{savingSettings ? 'A guardar…' : 'Guardar definições'}</Text></Pressable>
      </View> : null}
    </ScrollView>
  </View>;
}
