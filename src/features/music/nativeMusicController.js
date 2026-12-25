import AsyncStorage from '@react-native-async-storage/async-storage';

export function createMusicController({ supabase, Alert, AsyncStorage, state }) {
  const { setMusicTracks, setMusicLoading, setMusicCategories, setTab, pickedMedia, setVideoPreviewVisible, setPickedMusicTrack, setMusicTrimStartMs, setMusicTrimEndMs, setMusicVolume, pickedMusicTrack, musicTrimStartMs, musicTrimEndMs, musicPlayer, setActiveMusicTrack, setMusicFavorites } = state;
  const loadMusicLibrary = async () => {
    setMusicLoading(true);
    const [tracksResult, categoriesResult] = await Promise.all([
      supabase.from('music_tracks')
        .select('id, title, artist, album, category_id, audio_url, cover_url, duration_ms, duration, status, rights_confirmed, published_at, created_at')
        .eq('status', 'published')
        .eq('rights_confirmed', true)
        .order('title', { ascending: true })
        .limit(40),
      supabase.from('music_categories')
        .select('id, name, slug, is_active, sort_order')
        .eq('is_active', true)
        .order('sort_order', { ascending: true })
    ]);
    if (tracksResult.error) {
      Alert.alert('Biblioteca musical', tracksResult.error.message);
      setMusicTracks([]);
    } else {
      setMusicTracks(tracksResult.data || []);
    }
    if (categoriesResult.error) {
      setMusicCategories([]);
    } else {
      setMusicCategories(categoriesResult.data || []);
    }
    setMusicLoading(false);
  };


  const chooseMusicForPost = (track) => {
    if (!track?.id || !track?.audio_url) return Alert.alert('Música', 'Esta faixa ainda não está disponível para utilização.');
    const duration = Math.max(1000, Number(track.duration_ms || (track.duration ? track.duration * 1000 : 180000)));
    setPickedMusicTrack(track);
    setMusicTrimStartMs(0);
    setMusicTrimEndMs(duration);
    setMusicVolume(0.8);
    setTab('Criar');
    // Ao associar uma faixa a um vídeo, abre imediatamente o Studio para pré-visualização e mistura.
    if (pickedMedia?.kind === 'video') setVideoPreviewVisible(true);
  };


  const adjustMusicTrim = (edge, delta) => {
    const duration = Math.max(1000, Number(pickedMusicTrack?.duration_ms || (pickedMusicTrack?.duration ? pickedMusicTrack.duration * 1000 : 180000)));
    if (edge === 'start') setMusicTrimStartMs(current => Math.max(0, Math.min(musicTrimEndMs - 1000, current + delta)));
    else setMusicTrimEndMs(current => Math.max(musicTrimStartMs + 1000, Math.min(duration, current + delta)));
  };


  const changeMusicVolume = (delta) => setMusicVolume(current => { const next = Math.max(0, Math.min(1, Number((current + delta).toFixed(2)))); try { musicPlayer.volume = next; } catch {} return next; });


  const openMusicTrack = async (track, clip = null) => {
    if (!track?.audio_url) return Alert.alert('Música', 'Este ficheiro ainda não tem um endereço de reprodução.');
    try {
      setActiveMusicTrack({ ...track, _clipStartMs: clip?.startMs ?? null, _clipEndMs: clip?.endMs ?? null });
      musicPlayer.loop = false;
      musicPlayer.volume = clip?.volume ?? 1;
      musicPlayer.replace({ uri: track.audio_url, name: [track.title, track.artist].filter(Boolean).join(' — ') || 'KONECTA Music' });
      if (clip?.startMs > 0) await musicPlayer.seekTo(clip.startMs / 1000);
      musicPlayer.play();
    } catch (error) {
      Alert.alert('Música', error?.message || 'Não foi possível reproduzir esta faixa.');
    }
  };


  const toggleMusicFavorite = (trackId) => setMusicFavorites(current => { const next = current.includes(trackId) ? current.filter(id => id !== trackId) : [...current, trackId]; AsyncStorage.setItem('konecta_music_favorites', JSON.stringify(next)).catch(() => {}); return next; });


  return { loadMusicLibrary, chooseMusicForPost, adjustMusicTrim, changeMusicVolume, openMusicTrack, toggleMusicFavorite };
}
