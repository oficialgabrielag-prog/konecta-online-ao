import * as ImagePicker from 'expo-image-picker';

export function createProfileController({ supabase, Alert, state, uploadToStorage }) {
  const { session, tab, setPublicProfileReturnTab, setPublicProfileId, setTab, setMyProfile, setProfileNameDraft, setProfileUsernameDraft, setProfileStats, setProfilePosts, followingIds, setFollowingIds, setAvatarSaving, profileNameDraft, profileUsernameDraft, setProfileSaving } = state;
  const loadMyProfile = async () => {
    if (!session?.user?.id) return;
    const { data, error } = await supabase.from('profiles')
      .select('user_id, display_name, username, avatar_url, province, municipality')
      .eq('user_id', session.user.id).maybeSingle();
    if (!error) { setMyProfile(data || null); setProfileNameDraft(data?.display_name || ''); setProfileUsernameDraft(data?.username || ''); }
  };

  const openPublicProfile = (userId) => { if (!userId) return; if (tab !== 'Perfil Público') setPublicProfileReturnTab(tab); setPublicProfileId(userId); setTab('Perfil Público'); };

  const loadProfileOverview = async () => {
    if (!session?.user?.id) return;
    const userId = session.user.id;
    const [postCount, followerCount, followingCount, ownPosts, ownVideos] = await Promise.all([
      supabase.from('posts').select('id', {count:'exact', head:true}).eq('author_id', userId),
      supabase.from('follows').select('follower_id', {count:'exact', head:true}).eq('following_id', userId),
      supabase.from('follows').select('following_id', {count:'exact', head:true}).eq('follower_id', userId),
      supabase.from('posts').select('id, body, created_at, status').eq('author_id', userId).eq('status','published').order('created_at',{ascending:false}).limit(35),
      supabase.from('videos').select('id, post_id, video_url, thumbnail_url, caption, created_at, status').eq('author_id', userId).eq('status','published').limit(60)
    ]);
    setProfileStats({posts:postCount.count || 0,followers:followerCount.count || 0,following:followingCount.count || 0});
    const rows=ownPosts.data || [];
    const ids=rows.map(p=>p.id);
    const media=ids.length ? await supabase.from('post_media').select('post_id,media_url,media_type,position').in('post_id',ids).order('position',{ascending:true}) : {data:[]};
    const imageMap={};
    (media.data || []).forEach(m=>{ if(!imageMap[m.post_id] && m.media_type==='image') imageMap[m.post_id]=m.media_url; });
    const videoMap={};
    (ownVideos.data || []).forEach(v=>{ if(v.post_id) videoMap[v.post_id]=v; });
    const postRows=rows.map(p=>({...p,image_url:imageMap[p.id] || null,video:videoMap[p.id] || null}));
    const attachedVideoPosts=new Set(postRows.filter(p=>p.video).map(p=>String(p.id)));
    const standaloneVideos=(ownVideos.data || []).filter(video=>video.video_url && (!video.post_id || !attachedVideoPosts.has(String(video.post_id)))).map(video=>({
      id:video.post_id || 'video:'+String(video.id),
      body:video.caption || '',
      created_at:video.created_at,
      status:'published',
      image_url:video.thumbnail_url || null,
      video
    }));
    setProfilePosts([...postRows,...standaloneVideos].sort((a,b)=>new Date(b.created_at||0)-new Date(a.created_at||0)));
  };

  const toggleFollow = async (targetId) => {
    const already = followingIds.includes(targetId);
    const result = already
      ? await supabase.from('follows').delete().match({ follower_id: session.user.id, following_id: targetId })
      : await supabase.from('follows').insert({ follower_id: session.user.id, following_id: targetId });
    if (result.error && result.error.code !== '23505') return Alert.alert('Seguir', result.error.message);
    setFollowingIds(current => already ? current.filter(id => id !== targetId) : [...current, targetId]);
  };

  const changeAvatar = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) return Alert.alert('Permissão necessária', 'Autoriza o acesso à galeria.');
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1,1], quality: 0.65 });
      if (result.canceled || !result.assets?.[0]) return;
      const asset = result.assets[0];
      if (asset.fileSize && asset.fileSize > 10 * 1024 * 1024) return Alert.alert('Imagem demasiado grande', 'O limite é 10 MB.');
      setAvatarSaving(true);
      const uploadedAvatar = await uploadToStorage({ ...asset, kind: 'image' }, 'avatars');
      const { error } = await supabase.from('profiles').update({ avatar_url: uploadedAvatar.url }).eq('user_id', session.user.id);
      if (error) throw error;
      await loadMyProfile();
      Alert.alert('Perfil', 'Fotografia atualizada.');
    } catch (error) { Alert.alert('Fotografia de perfil', error?.message || 'Não foi possível atualizar.'); }
    finally { setAvatarSaving(false); }
  };

  const saveProfile = async () => {
    const display_name = profileNameDraft.trim();
    const username = profileUsernameDraft.trim().replace(/^@/, '').toLowerCase();
    if (!display_name) return Alert.alert('Perfil', 'Indica o teu nome.');
    if (username && !/^[a-z0-9._]{3,30}$/.test(username)) return Alert.alert('Perfil', 'O nome de utilizador deve ter 3 a 30 caracteres: letras, números, ponto ou underscore.');
    setProfileSaving(true);
    const { error } = await supabase.from('profiles').update({ display_name, username: username || null }).eq('user_id', session.user.id);
    setProfileSaving(false);
    if (error) return Alert.alert('Perfil', error.message);
    await loadMyProfile();
    Alert.alert('Perfil', 'Perfil atualizado.');
  };

  return { loadMyProfile, openPublicProfile, loadProfileOverview, toggleFollow, changeAvatar, saveProfile };
}
