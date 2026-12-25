import * as ImagePicker from 'expo-image-picker';

export function createStoriesController({ supabase, Alert, ImagePicker, uploadToStorage, openConversationWith, state }) {
  const { stories, profiles, setStories, setStoriesLoading, session, messageAudioPlayer, musicPlayer, setStoryReactionMap, setStoryViewCounts, setSelectedStory, storyReactionMap, setMessageDraft, setStoryMedia, storyCaption, setStoryCaption, storyMedia, storyMusicTrack, setStoryMusicTrack, setStoryMusicPickerOpen, setStoryBusy } = state;
  const resolveStoryPhotoUrl = async (story) => {
    const raw = String(story?.photo_url || '').trim();
    if (!raw) return null;
    const signObject = async (bucket, path) => {
      if (!bucket || !path) return null;
      try { const { data } = await supabase.storage.from(bucket).createSignedUrl(path, 3600); return data?.signedUrl || null; } catch { return null; }
    };
    const storageMarker = '/storage/v1/object/';
    const markerIndex = raw.indexOf(storageMarker);
    if (markerIndex >= 0) {
      const segments = raw.slice(markerIndex + storageMarker.length).split('/');
      const accessType = segments.shift();
      const bucket = decodeURIComponent(segments.shift() || '');
      const objectPath = decodeURIComponent(segments.join('/').split('?')[0] || '');
      if (['public', 'sign'].includes(accessType) && bucket && objectPath) {
        return (await signObject(bucket, objectPath)) || raw;
      }
    }
    if (raw.startsWith('https://') || raw.startsWith('http://')) return raw;
    const path = story?.storage_key || raw.replace(/^\/+/, '');
    return (await signObject('stories', path)) || (await signObject('konecta-media', path)) || raw;
  };


  const loadStories = async () => {
    setStoriesLoading(true);
    const now = new Date().toISOString();
    const cutoff = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const { data, error } = await supabase.from('stories').select('id, author_id, caption, photo_url, storage_provider, storage_key, music_track_id, music_url, music_title, music_start_ms, music_end_ms, music_volume, created_at, expires_at')
      .gte('created_at', cutoff).or('expires_at.is.null,expires_at.gt.' + now)
      .order('created_at', { ascending: false }).limit(15);
    if (error) { console.warn('[KONECTA Stories] Falha ao carregar:', error.message); setStories([]); }
    else {
      const rows = data || [];
      const ids = [...new Set(rows.map(x => x.author_id).filter(Boolean))];
      const { data: authors } = ids.length ? await supabase.from('profiles').select('user_id, display_name, username, avatar_url, is_verified').in('user_id', ids) : { data: [] };
      const map = {}; (authors || []).forEach(p => { map[p.user_id] = p; });
      const trackIds = [...new Set(rows.map(x => x.music_track_id).filter(Boolean))];
      const trackResult = trackIds.length ? await supabase.from('music_tracks').select('id,title,artist,audio_url,cover_url,duration_ms').in('id', trackIds) : {data:[]};
      const tracks = {}; (trackResult.data || []).forEach(track => { tracks[track.id] = track; });
      const hydrated = await Promise.all(rows.map(async x => ({...x, photo_url: await resolveStoryPhotoUrl(x), author: map[x.author_id] || {}, music_track: tracks[x.music_track_id] || null})));
      setStories(hydrated);
    }
    setStoriesLoading(false);
  };


  const openStory = async (story) => {
    try { musicPlayer.pause(); musicPlayer.loop = false; } catch {}
    try { messageAudioPlayer.pause(); } catch {}
    setSelectedStory(story);
    if(session?.user?.id) {
      const viewResult = await supabase.from('story_views').upsert({story_id:story.id,viewer_id:session.user.id,viewed_at:new Date().toISOString()},{onConflict:'story_id,viewer_id'});
      if(viewResult.error) console.warn('[KONECTA Stories] Não foi possível registar visualização:',viewResult.error.message);
      if(story.author_id===session.user.id) {
        const {count,error:viewCountError}=await supabase.from('story_views').select('story_id',{count:'exact',head:true}).eq('story_id',story.id);
        if(viewCountError) console.warn('[KONECTA Stories] Não foi possível contar visualizações:',viewCountError.message);
        else setStoryViewCounts(map=>({...map,[story.id]:count||0}));
      }
    }
    const {data,error}=await supabase.from('story_reactions').select('user_id').eq('story_id',story.id);
    if(error) console.warn('[KONECTA Stories] Não foi possível carregar gostos:',error.message);
    else {const rows=data||[];setStoryReactionMap(map=>({...map,[story.id]:{count:rows.length,reacted:rows.some(row=>row.user_id===session?.user?.id)}}));}
  };


  const toggleStoryReaction=async(story)=>{
    if(!session?.user?.id)return;
    const current=storyReactionMap[story.id]||{count:0,reacted:false};
    const next={count:Math.max(0,current.count+(current.reacted?-1:1)),reacted:!current.reacted};
    setStoryReactionMap(map=>({...map,[story.id]:next}));
    try {
      const result=current.reacted
        ? await supabase.from('story_reactions').delete().match({story_id:story.id,user_id:session.user.id})
        : await supabase.from('story_reactions').upsert({story_id:story.id,user_id:session.user.id,reaction_type:'adoro'},{onConflict:'story_id,user_id'});
      if(result.error) console.warn('[KONECTA] reação local mantida:',result.error.message);
    } catch(error) { console.warn('[KONECTA] reação local mantida:',error?.message||error); }
  };


  const replyToStoryByMessage=async(story)=>{await openConversationWith(story.author_id);setMessageDraft('A responder ao teu story: '+(story.caption||'Gostei do teu story.'));setSelectedStory(null);};


  const chooseStoryPhoto = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) return Alert.alert('Permissão necessária', 'Autoriza o acesso à galeria.');
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, quality: 0.65 });
      if (!result.canceled && result.assets?.[0]) {
        const asset = result.assets[0];
        if (asset.fileSize && asset.fileSize > 10 * 1024 * 1024) return Alert.alert('Imagem demasiado grande', 'O limite é 10 MB.');
        setStoryMedia({ ...asset, kind: 'image' });
      }
    } catch (error) { console.warn('[KONECTA Stories] Seleção de imagem:', error?.message || error); }
  };


  const publishStory = async () => {
    if (!storyMedia) { console.warn('[KONECTA Stories] Nenhuma fotografia selecionada.'); return; }
    setStoryBusy(true);
    try {
      const uploadedStory = await uploadToStorage(storyMedia, 'stories');
      const photoUrl = uploadedStory.url;
      const now = new Date();
      const { error } = await supabase.from('stories').insert({
        author_id: session.user.id, caption: storyCaption.trim(), photo_url: photoUrl,
        storage_provider: uploadedStory.storageProvider || null, storage_key: uploadedStory.storageKey || null,
        music_track_id: storyMusicTrack?.id || null, music_url: storyMusicTrack?.audio_url || null, music_title: storyMusicTrack?.title || null, music_start_ms: 0,
        music_end_ms: storyMusicTrack?.duration_ms || null, ...(storyMusicTrack ? { music_volume: 0.75 } : {}),
        visibility: 'public', created_at: now.toISOString(),
        expires_at: new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString()
      });
      if (error) throw error;
      setStoryCaption(''); setStoryMedia(null); setStoryMusicTrack(null); setStoryMusicPickerOpen(false);
      await loadStories();
      console.info('[KONECTA Stories] Story publicado com sucesso.');
    } catch (error) { console.warn('[KONECTA Stories] Falha ao publicar:', error?.message || error); Alert.alert('Publicação do Story', error?.message || 'Não foi possível publicar. Verifica a ligação e tenta novamente.'); }
    finally { setStoryBusy(false); }
  };


  return { loadStories, openStory, toggleStoryReaction, replyToStoryByMessage, chooseStoryPhoto, publishStory };
}
