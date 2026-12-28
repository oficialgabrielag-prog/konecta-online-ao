/**
 * Normaliza o URL de reprodução dos vídeos guardados no Cloudflare R2.
 * O Worker é a origem pública estável e suporta pedidos HTTP Range do player.
 */
export function resolveNativeVideoPlaybackUrl(video) {
  const provider = String(video?.storage_provider || '').toLowerCase();
  let key = String(video?.storage_key || '').replace(/^\\/+/, '');
  if (provider === 'r2' && !key) {
    const rawUrl = String(video?.video_url || '');
    const marker = '.r2.dev/';
    const markerIndex = rawUrl.indexOf(marker);
    if (markerIndex >= 0) key = rawUrl.slice(markerIndex + marker.length).split(/[?#]/, 1)[0];
  }
  if (provider === 'r2' && key && !key.includes('..') && !key.startsWith('/')) {
    const encodedKey = key.split('/').map(part => encodeURIComponent(part)).join('/');
    return 'https://konecta-r2-media.oficialgabrielag.workers.dev/media/' + encodedKey;
  }
  return String(video?.video_url || '');
}

/**
 * Carrega uma página de vídeos publicados e os dados relacionados usados pelo
 * ecrã nativo. A gestão de estado e de alertas permanece no App.js.
 */
export async function fetchNativeVideosPage(supabase, userId, offset = 0) {
  if (!supabase || !userId) throw new Error('Sessão necessária para carregar vídeos.');

  const { data, error } = await supabase.from('videos')
    .select('id, post_id, author_id, video_url, thumbnail_url, storage_provider, storage_key, music_track_id, music_url, music_title, video_start_ms, video_end_ms, video_volume, original_audio_volume, music_start_ms, music_end_ms, music_volume, created_at, status')
    .eq('status', 'published')
    .order('created_at', { ascending: false })
    .order('id', { ascending: false })
    .range(offset, offset + 4);
  if (error) throw error;

  const rows = data || [];
  const postIds = [...new Set(rows.map(video => video.post_id).filter(Boolean))];
  const [postsResult, followsResult] = await Promise.all([
    postIds.length
      ? supabase.from('posts').select('id, body, music_track_id, music_start_ms, music_end_ms, music_volume, visibility, status').in('id', postIds)
      : Promise.resolve({ data: [] }),
    supabase.from('follows').select('following_id').eq('follower_id', userId)
  ]);
  if (postsResult.error) throw postsResult.error;
  if (followsResult.error) throw followsResult.error;

  const postMap = {};
  (postsResult.data || []).forEach(post => { postMap[post.id] = post; });
  const followedIds = (followsResult.data || []).map(follow => follow.following_id).filter(Boolean);
  const visibleRows = rows.filter(video => {
    if (video.author_id === userId) return true;
    const post = postMap[video.post_id];
    if (post?.status && !['published', 'approved'].includes(String(post.status).toLowerCase())) return false;
    const visibility = post?.visibility || 'public';
    if (visibility === 'private') return false;
    if (visibility === 'followers' || visibility === 'friends') return followedIds.includes(video.author_id);
    return true;
  });

  const authorIds = [...new Set(visibleRows.map(video => video.author_id).filter(Boolean))];
  const authorsResult = authorIds.length
    ? await supabase.from('profiles').select('user_id, display_name, username, avatar_url, is_verified').in('user_id', authorIds)
    : { data: [] };
  if (authorsResult.error) throw authorsResult.error;
  const authors = {};
  (authorsResult.data || []).forEach(author => { authors[author.user_id] = author; });
  const captions = {};
  (postsResult.data || []).forEach(post => { captions[post.id] = post.body || ''; });

  const trackIds = [...new Set([
    ...visibleRows.map(video => video.music_track_id),
    ...(postsResult.data || []).map(post => post.music_track_id)
  ].filter(Boolean))];
  const trackResult = trackIds.length
    ? await supabase.from('music_tracks').select('id,title,artist,audio_url,cover_url').in('id', trackIds)
    : { data: [] };
  if (trackResult.error) throw trackResult.error;
  const trackMap = {};
  (trackResult.data || []).forEach(track => { trackMap[track.id] = track; });

  const videos = visibleRows.map(video => {
    // Os objetos R2 devem ser reproduzidos pela rota pública do Worker.
    // Algumas versões antigas guardaram no registo um URL de origem que exige
    // autorização; reconstruir a rota pública a partir da chave evita esse 401.
    const publicVideoUrl = resolveNativeVideoPlaybackUrl(video);
    return ({
    ...video,
    video_url: publicVideoUrl,
    author: authors[video.author_id] || {},
    caption: captions[video.post_id] || '',
    music_volume: video.music_volume ?? postMap[video.post_id]?.music_volume ?? 0.8,
    music_start_ms: video.music_start_ms ?? postMap[video.post_id]?.music_start_ms ?? 0,
    music_end_ms: video.music_end_ms ?? postMap[video.post_id]?.music_end_ms ?? null,
    original_audio_volume: video.video_volume ?? video.original_audio_volume ?? 0.8,
    music_track: trackMap[video.music_track_id]
      || trackMap[postMap[video.post_id]?.music_track_id]
      || (video.music_url ? { audio_url: video.music_url, title: video.music_title || 'Música do vídeo' } : null)
  });
  });

  const metricPostIds = [...new Set(videos.map(video => video.post_id).filter(Boolean))];
  let metrics = {};
  if (metricPostIds.length) {
    const [reactionResult, commentResult] = await Promise.all([
      supabase.from('post_reactions').select('post_id,user_id').in('post_id', metricPostIds),
      supabase.from('post_comments').select('post_id').in('post_id', metricPostIds).eq('status', 'published')
    ]);
    if (reactionResult.error) throw reactionResult.error;
    if (commentResult.error) throw commentResult.error;
    videos.forEach(video => {
      if (video.post_id) metrics[video.post_id] = { likes: 0, comments: 0, liked: false };
    });
    (reactionResult.data || []).forEach(reaction => {
      if (metrics[reaction.post_id]) {
        metrics[reaction.post_id].likes++;
        if (reaction.user_id === userId) metrics[reaction.post_id].liked = true;
      }
    });
    (commentResult.data || []).forEach(comment => {
      if (metrics[comment.post_id]) metrics[comment.post_id].comments++;
    });
  }

  return {
    videos,
    metrics,
    postIds: metricPostIds,
    followedIds,
    hasMore: rows.length === 5,
    nextOffset: offset + rows.length
  };
}
