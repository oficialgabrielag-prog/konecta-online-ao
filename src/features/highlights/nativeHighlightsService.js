/**
 * KONECTA Highlights data service.
 * Keeps Supabase queries and content hydration outside the presentation layer.
 * Existing tables, columns, ordering, and visibility rules are preserved.
 */
export async function fetchNativeHighlights(supabase, userId) {
  if (!supabase) throw new Error('Cliente Supabase indisponível.');

  const now = new Date().toISOString();
  const [pinsResult, levelsResult] = await Promise.all([
    supabase.from('platform_pins')
      .select('*')
      .eq('is_active', true)
      .or('starts_at.is.null,starts_at.lte.' + now)
      .or('expires_at.is.null,expires_at.gt.' + now)
      .order('promotion_priority', { ascending: false })
      .order('priority', { ascending: false })
      .order('created_at', { ascending: false })
      .limit(60),
    supabase.from('promotion_levels')
      .select('id,slug,name,description,duration_hours,price_amount,currency,priority,badge_label,sort_order')
      .eq('is_active', true)
      .order('sort_order', { ascending: true })
  ]);

  if (pinsResult.error) throw pinsResult.error;
  const pinRows = pinsResult.data || [];
  // Promotion prices are managed centrally. If that optional catalog is
  // unavailable, highlights still render and the ticker stays hidden.
  if (levelsResult.error) {
    console.warn('[KONECTA Destaques] planos indisponíveis:', levelsResult.error.message);
  }
  const promotionLevels = levelsResult.error ? [] : (levelsResult.data || []);

  const pins = (pinRows || []).filter(pin =>
    String(pin.content_type || '').toLowerCase() !== 'reel' &&
    !String(pin.route || pin.link_url || '').startsWith('/r/')
  );
  const postIds = [...new Set(pins.map(pin => pin.post_id || pin.content_id).filter(Boolean).map(String))];
  const videoIds = [...new Set(pins.map(pin => pin.video_id).filter(Boolean).map(String))];

  const [postsRes, mediaRes, videosRes, showcaseVideosRes, reactionsRes, commentsRes, pinMediaRes] = await Promise.all([
    postIds.length
      ? supabase.from('posts').select('id,body,author_id,created_at,music_track_id,community_id').in('id', postIds)
      : Promise.resolve({ data: [] }),
    postIds.length
      ? supabase.from('post_media').select('post_id,media_url,media_type,position').in('post_id', postIds).order('position', { ascending: true })
      : Promise.resolve({ data: [] }),
    postIds.length || videoIds.length
      ? supabase.from('videos')
          .select('id,post_id,author_id,video_url,thumbnail_url,music_track_id,created_at,status')
          .or([
            postIds.length ? 'post_id.in.(' + postIds.join(',') + ')' : null,
            videoIds.length ? 'id.in.(' + videoIds.join(',') + ')' : null
          ].filter(Boolean).join(','))
      : Promise.resolve({ data: [] }),
    supabase.from('videos')
      .select('id,post_id,author_id,video_url,thumbnail_url,music_track_id,created_at,status')
      .not('video_url', 'is', null)
      .order('created_at', { ascending: false })
      .limit(40),
    postIds.length
      ? supabase.from('post_reactions').select('post_id,user_id').in('post_id', postIds)
      : Promise.resolve({ data: [] }),
    postIds.length
      ? supabase.from('post_comments').select('post_id').in('post_id', postIds).eq('status', 'published')
      : Promise.resolve({ data: [] }),
    pins.length
      ? supabase.from('app_announcements')
          .select('announcement_key,body,action_url')
          .in('announcement_key', pins.map(pin => 'pin_media:' + pin.id))
      : Promise.resolve({ data: [] })
  ]);

  const postsById = {};
  (postsRes.data || []).forEach(post => { postsById[String(post.id)] = post; });

  const mediaByPost = {};
  (mediaRes.data || []).forEach(media => {
    if (!mediaByPost[media.post_id]) mediaByPost[media.post_id] = [];
    mediaByPost[media.post_id].push(media);
  });

  const videosByPost = {};
  const videosById = {};
  (videosRes.data || []).forEach(video => {
    if (video.post_id) videosByPost[String(video.post_id)] = video;
    videosById[String(video.id)] = video;
  });

  const pinMedia = {};
  (pinMediaRes.data || []).forEach(row => {
    const id = String(row.announcement_key || '').replace(/^pin_media:/, '');
    let parsed = {};
    try { parsed = typeof row.body === 'string' ? JSON.parse(row.body) : {}; } catch {}
    pinMedia[id] = parsed.image_url || row.action_url || null;
  });

  const authorIds = [...new Set([
    ...(postsRes.data || []).map(post => post.author_id),
    ...(videosRes.data || []).map(video => video.author_id),
    ...(showcaseVideosRes.data || []).map(video => video.author_id)
  ].filter(Boolean))];
  const trackIds = [...new Set([
    ...(postsRes.data || []).map(post => post.music_track_id),
    ...(videosRes.data || []).map(video => video.music_track_id),
    ...(showcaseVideosRes.data || []).map(video => video.music_track_id)
  ].filter(Boolean))];

  const [profilesRes, tracksRes] = await Promise.all([
    authorIds.length
      ? supabase.from('profiles').select('user_id,display_name,username,avatar_url').in('user_id', authorIds)
      : Promise.resolve({ data: [] }),
    trackIds.length
      ? supabase.from('music_tracks').select('id,title,artist,audio_url,cover_url').in('id', trackIds)
      : Promise.resolve({ data: [] })
  ]);

  const profiles = {};
  (profilesRes.data || []).forEach(profile => { profiles[profile.user_id] = profile; });
  const tracks = {};
  (tracksRes.data || []).forEach(track => { tracks[track.id] = track; });

  const metrics = {};
  postIds.forEach(id => { metrics[id] = { likes: 0, comments: 0, liked: false }; });
  (reactionsRes.data || []).forEach(reaction => {
    if (!metrics[reaction.post_id]) return;
    metrics[reaction.post_id].likes += 1;
    if (reaction.user_id === userId) metrics[reaction.post_id].liked = true;
  });
  (commentsRes.data || []).forEach(comment => {
    if (metrics[comment.post_id]) metrics[comment.post_id].comments += 1;
  });

  const items = pins.map(pin => {
    const postId = String(pin.post_id || pin.content_id || '');
    const post = postsById[postId] || null;
    const video = (pin.video_id && videosById[String(pin.video_id)]) || videosByPost[postId] || null;
    const media = mediaByPost[postId] || [];
    const image = pin.image_url || pin.thumbnail_url || pin.media_url || pin.cover_url ||
      pin.photo_url || pin.image || media.find(item => item.media_type === 'image')?.media_url ||
      video?.thumbnail_url || pinMedia[String(pin.id)] || null;
    const videoUrl = pin.video_url || video?.video_url || null;
    const track = tracks[post?.music_track_id || video?.music_track_id] || pin.music_track || null;
    const author = profiles[post?.author_id || video?.author_id] || {};
    const raw = String(pin.content_type || pin.category || '').toLowerCase();

    let categoryResolved = 'Todos';
    if (video || videoUrl || raw.includes('video') || raw.includes('vídeo')) categoryResolved = 'Vídeos';
    else if (track || pin.audio_url || raw.includes('music') || raw.includes('música')) categoryResolved = 'Música';
    else if (raw.includes('event')) categoryResolved = 'Eventos';
    else if (raw.includes('communit') || raw.includes('comun')) categoryResolved = 'Comunidades';
    else if (image) categoryResolved = 'Fotos';

    return {
      ...pin,
      post_id: postId || null,
      author_id: post?.author_id || video?.author_id || pin.author_id || null,
      video_id: video?.id || pin.video_id || null,
      video_url: videoUrl,
      display_image_url: image,
      author_name: author.display_name || author.username || pin.author_name || 'KONECTA',
      author_avatar: author.avatar_url || null,
      body: post?.body || pin.summary || pin.description || '',
      created_at: post?.created_at || video?.created_at || pin.created_at || pin.updated_at,
      music_track: track,
      category_resolved: categoryResolved,
      content_type: raw,
      _post: post,
      _video: video
    };
  });

  const showcaseVideos = (showcaseVideosRes.data || [])
    .filter(video => video.video_url)
    .map(video => ({
      id: 'showcase-video:' + video.id,
      video_id: video.id,
      post_id: video.post_id || null,
      author_id: video.author_id || null,
      video_url: video.video_url,
      display_image_url: video.thumbnail_url || null,
      category_resolved: 'Vídeos',
      author_name: profiles[video.author_id]?.display_name || profiles[video.author_id]?.username || 'KONECTA',
      author_avatar: profiles[video.author_id]?.avatar_url || null,
      body: '',
      title: null,
      created_at: video.created_at,
      _video: video,
      music_track: tracks[video.music_track_id] || null
    }));

  return { items, showcaseVideos, metrics, promotionLevels };
}
