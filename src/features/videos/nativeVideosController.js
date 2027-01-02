
export function createVideosController({ supabase, Alert, fetchNativeVideosPage, state }) {
  const { session, setFollowingIds, videos, setVideos, setVideosLoading, setVideoLoadingMore, setVideoHasMore, videoPageLoadingRef, videoFetchedCountRef, setVideoMetrics, videoTouchStartRef, setSelectedVideo, filteredVideosRef, selectedVideoRef, followingIds, setVideoFilter, videoSearch, videoMetrics, setTab, setVideoCommentsVisible } = state;
  const loadVideos = async (append = false) => {
    if (videoPageLoadingRef.current) return;
    videoPageLoadingRef.current = true;
    if (!append) videoFetchedCountRef.current = 0;
    const offset = append ? videoFetchedCountRef.current : 0;
    if (append) setVideoLoadingMore(true);
    else setVideosLoading(true);
    try {
      const result = await fetchNativeVideosPage(supabase, session.user.id, offset);
      videoFetchedCountRef.current = result.nextOffset;
      setFollowingIds(result.followedIds);
      setVideos(current => append ? [...current.filter(item => !result.videos.some(next => String(next.id) === String(item.id))), ...result.videos] : result.videos);
      setVideoHasMore(result.hasMore);
      if (result.postIds.length) {
        setVideoMetrics(current => append ? { ...current, ...result.metrics } : result.metrics);
      } else if (!append) setVideoMetrics({});
    } catch (loadError) {
      Alert.alert('Vídeos', loadError?.message || 'Não foi possível carregar os vídeos.');
    } finally {
      videoPageLoadingRef.current = false;
      setVideosLoading(false);
      setVideoLoadingMore(false);
    }
  };


  const handleVideoTouchStart = event => {
    const native = event?.nativeEvent || {};
    const touch = native.touches?.[0] || native.changedTouches?.[0] || native;
    videoTouchStartRef.current = {
      x: Number(touch.pageX ?? touch.locationX ?? 0),
      y: Number(touch.pageY ?? touch.locationY ?? 0),
    };
  };


  const handleVideoTouchEnd = event => {
    const start = videoTouchStartRef.current;
    videoTouchStartRef.current = null;
    if (!start) return;

    const native = event?.nativeEvent || {};
    const touch = native.changedTouches?.[0] || native;
    const endX = Number(touch.pageX ?? touch.locationX ?? start.x);
    const endY = Number(touch.pageY ?? touch.locationY ?? start.y);
    const dx = endX - start.x;
    const dy = endY - start.y;

    // Ignora toques simples e movimentos predominantemente horizontais.
    if (Math.abs(dy) < 52 || Math.abs(dy) < Math.abs(dx) * 1.15) return;

    const list = filteredVideosRef.current || [];
    if (!list.length) return;
    const current = selectedVideoRef.current;
    const index = list.findIndex(video => String(video.id) === String(current?.id));
    const nextIndex = dy < 0 ? (index < 0 ? 0 : index + 1) : index - 1;
    const next = list[nextIndex];
    if (next) setSelectedVideo(next);
  };


  const selectVideoFilter = filter => {
    const query = videoSearch.trim().toLowerCase();
    const next = videos.filter(video => {
      const matches = !query || String(video.caption || '').toLowerCase().includes(query)
        || String(video.author?.display_name || '').toLowerCase().includes(query)
        || String(video.author?.username || '').toLowerCase().includes(query);
      return matches && (filter !== 'Seguindo' || followingIds.includes(video.author_id));
    }).sort((a, b) => filter === 'Tendências'
      ? ((videoMetrics[b.post_id]?.likes || 0) + (videoMetrics[b.post_id]?.comments || 0)) - ((videoMetrics[a.post_id]?.likes || 0) + (videoMetrics[a.post_id]?.comments || 0))
      : filter === 'Seguindo'
        ? new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime()
        : 0); // "Para ti" conserva a ordem personalizada calculada pelo serviço.
    setVideoFilter(filter);
    setSelectedVideo(next[0] || null);
  };


  const closeVideoExperience = () => {
    setSelectedVideo(null);
    setVideoCommentsVisible(false);
    setTab('Início');
  };


  return { loadVideos, handleVideoTouchStart, handleVideoTouchEnd, selectVideoFilter, closeVideoExperience };
}
