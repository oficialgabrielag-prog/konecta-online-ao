/**
 * Resolve URLs from the legacy R2 public endpoint and the current KONECTA media Worker.
 * Native playback must never use an R2 origin URL directly: the Worker validates
 * publication visibility and supports byte-range requests required by expo-video.
 */
// Android Reels compatibility: deliver legacy Cloudinary uploads as MP4/H.264/AAC.
const KONECTA_R2_MEDIA_BASE = 'https://konecta-r2-media.oficialgabrielag.workers.dev/media/';

function decodePath(value) {
  try { return decodeURIComponent(String(value || '')); } catch { return String(value || ''); }
}

function extractR2Key(video) {
  const storedKey = String(video?.storage_key || '').trim();
  if (storedKey) return decodePath(storedKey).replace(/^\/+/, '');

  const rawUrl = String(video?.video_url || '').trim();
  if (!rawUrl) return '';
  try {
    const parsed = new URL(rawUrl);
    const pathname = decodePath(parsed.pathname);
    if (pathname.startsWith('/media/')) return pathname.slice('/media/'.length).replace(/^\/+/, '');
    if (pathname.startsWith('/konecta/')) return pathname.slice(1).replace(/^\/+/, '');
    if (parsed.hostname.endsWith('.r2.dev') || parsed.hostname.endsWith('.r2.cloudflarestorage.com')) {
      return pathname.replace(/^\/+/, '');
    }
  } catch {
    const marker = '/konecta/';
    const index = rawUrl.indexOf(marker);
    if (index >= 0) return decodePath(rawUrl.slice(index + 1).split(/[?#]/, 1)[0]).replace(/^\/+/, '');
  }
  return '';
}

function isSafeR2VideoKey(key) {
  return Boolean(key)
    && key.length <= 512
    && !key.includes('..')
    && !key.includes('\\')
    && /^konecta\/(?:videos|reels\/videos|posts\/images)\/[a-z0-9_-]{1,80}\/[a-z0-9_.-]{1,180}\.(?:mp4|mov|webm|m4v|3gp)$/i.test(key);
}

/**
 * Normaliza o URL de reprodução dos vídeos guardados no Cloudflare R2.
 * Reconhece também registos antigos sem storage_provider/storage_key preenchidos.
 */
export function resolveNativeVideoPlaybackUrl(video) {
  const rawUrl = String(video?.video_url || '').trim();
  const provider = String(video?.storage_provider || '').toLowerCase();
  let r2Origin = provider === 'r2';

  if (rawUrl) {
    try {
      const host = new URL(rawUrl).hostname.toLowerCase();
      r2Origin = r2Origin || host.endsWith('.r2.dev') || host.endsWith('.r2.cloudflarestorage.com')
        || host === 'konecta-r2-media.oficialgabrielag.workers.dev';
    } catch {}
  }

  if (r2Origin) {
    const key = extractR2Key(video);
    if (isSafeR2VideoKey(key)) {
      return KONECTA_R2_MEDIA_BASE + key.split('/').map(part => encodeURIComponent(part)).join('/');
    }
  }

  if (/^https?:\/\/res\.cloudinary\.com\//i.test(rawUrl)) {
    // Older uploads include MOV files and MP4s encoded with device-specific
    // codecs. Force a broadly supported Android stream (MP4/H.264/AAC) at
    // Cloudinary's delivery edge without changing the stored original asset.
    const secureUrl = rawUrl.replace(/^http:\/\//i, 'https://');
    const uploadMarker = '/video/upload/';
    const markerIndex = secureUrl.indexOf(uploadMarker);
    if (markerIndex >= 0) {
      const afterUpload = markerIndex + uploadMarker.length;
      const hasCompatibleTransform = /(?:^|\/)(?:f_mp4|vc_h264|ac_aac)(?:,|\/)/i.test(secureUrl.slice(afterUpload));
      const transformed = hasCompatibleTransform
        ? secureUrl
        : secureUrl.slice(0, afterUpload) + 'f_mp4,vc_h264,ac_aac/' + secureUrl.slice(afterUpload);
      return transformed.replace(/\.(?:mov|m4v|webm|3gp)(?=([?#]|$))/i, '.mp4');
    }
    return secureUrl;
  }
  return rawUrl;
}

/**
 * Carrega uma página de vídeos publicados e os dados relacionados usados pelo
 * ecrã nativo. A gestão de estado e de alertas permanece no App.js.
 */
export async function fetchNativeVideosPage(supabase, userId, offset = 0) {
  if (!supabase || !userId) throw new Error('Sessão necessária para carregar vídeos.');

  const PAGE_SIZE = 20;
  const now = new Date().toISOString();
  // Promoções activas de vídeos entram no feed sem duplicar conteúdos.
  const pinsResult = await supabase.from('platform_pins')
    .select('id,post_id,content_id,video_id,content_type,category,is_active,starts_at,expires_at,promotion_priority,priority')
    .eq('is_active', true)
    .or('starts_at.is.null,starts_at.lte.' + now)
    .or('expires_at.is.null,expires_at.gt.' + now)
    .order('promotion_priority', { ascending: false })
    .order('priority', { ascending: false })
    .limit(100);
  if (pinsResult.error) console.warn('[KONECTA NeuralFeed] promoções indisponíveis:', pinsResult.error.message);
  const promotedVideoIds = new Set((pinsResult.data || [])
    .filter(pin => String(pin.content_type || pin.category || '').toLowerCase().includes('reel') || !!pin.video_id)
    .map(pin => String(pin.video_id || pin.content_id || pin.post_id || '')).filter(Boolean));

  const TARGET_VISIBLE = 5;
  const followedResult = await supabase.from('follows')
    .select('following_id').eq('follower_id', userId);
  if (followedResult.error) throw followedResult.error;
  const followedIds = (followedResult.data || []).map(row => row.following_id).filter(Boolean);
  const followedSet = new Set(followedIds.map(String));

  let nextOffset = Math.max(0, Number(offset) || 0);
  let hasMore = true;
  const visibleRows = [];
  const postMap = {};

  // Search through more than one database page when moderated/removed/private
  // posts are skipped, so they cannot hide public videos belonging to others.
  while (visibleRows.length < TARGET_VISIBLE && hasMore) {
    const { data, error } = await supabase.from('videos')
      .select('id, post_id, author_id, video_url, thumbnail_url, storage_provider, storage_key, music_track_id, music_url, music_title, view_count, video_start_ms, video_end_ms, video_volume, original_audio_volume, music_start_ms, music_end_ms, music_volume, created_at, status')
      .eq('status', 'published')
      .order('created_at', { ascending: false })
      .order('id', { ascending: false })
      .range(nextOffset, nextOffset + PAGE_SIZE - 1);
    if (error) throw error;

    const batch = data || [];
    nextOffset += batch.length;
    hasMore = batch.length === PAGE_SIZE;
    if (!batch.length) break;

    const postIds = [...new Set(batch.map(video => video.post_id).filter(Boolean))];
    const postsResult = postIds.length
      ? await supabase.from('posts')
        .select('id, body, music_track_id, music_start_ms, music_end_ms, music_volume, visibility, status')
        .in('id', postIds)
      : { data: [], error: null };
    if (postsResult.error) throw postsResult.error;
    (postsResult.data || []).forEach(post => { postMap[post.id] = post; });

    batch.forEach(video => {
      if (visibleRows.some(item => String(item.id) === String(video.id))) return;
      // The creator can still see their own video; everyone else only sees
      // published/approved posts with public or followed-only visibility.
      if (String(video.author_id) !== String(userId)) {
        const post = postMap[video.post_id];
        if (!post || !['published', 'approved'].includes(String(post.status || '').toLowerCase())) return;
        const visibility = String(post.visibility || 'public').toLowerCase();
        if (visibility === 'private') return;
        if (['followers', 'friends'].includes(visibility) && !followedSet.has(String(video.author_id))) return;
      }
      visibleRows.push(video);
    });
  }

  const authorIds = [...new Set(visibleRows.map(video => video.author_id).filter(Boolean))];
  const authorsResult = authorIds.length
    ? await supabase.from('profiles').select('user_id, display_name, username, avatar_url, is_verified').in('user_id', authorIds)
    : { data: [], error: null };
  if (authorsResult.error) throw authorsResult.error;
  const authors = {};
  (authorsResult.data || []).forEach(author => { authors[author.user_id] = author; });

  const trackIds = [...new Set([
    ...visibleRows.map(video => video.music_track_id),
    ...visibleRows.map(video => postMap[video.post_id]?.music_track_id)
  ].filter(Boolean))];
  const trackResult = trackIds.length
    ? await supabase.from('music_tracks').select('id,title,artist,audio_url,cover_url').in('id', trackIds)
    : { data: [], error: null };
  if (trackResult.error) throw trackResult.error;
  const trackMap = {};
  (trackResult.data || []).forEach(track => { trackMap[track.id] = track; });

  const videos = visibleRows.map(video => {
    const post = postMap[video.post_id] || {};
    return {
      ...video,
      is_featured: promotedVideoIds.has(String(video.id)) || promotedVideoIds.has(String(video.post_id)),
      video_url: resolveNativeVideoPlaybackUrl(video),
      author: authors[video.author_id] || {},
      caption: post.body || '',
      music_volume: video.music_volume ?? post.music_volume ?? 0.8,
      music_start_ms: video.music_start_ms ?? post.music_start_ms ?? 0,
      music_end_ms: video.music_end_ms ?? post.music_end_ms ?? null,
      original_audio_volume: video.video_volume ?? video.original_audio_volume ?? 0.8,
      music_track: trackMap[video.music_track_id]
        || trackMap[post.music_track_id]
        || (video.music_url ? { audio_url: video.music_url, title: video.music_title || 'Música do vídeo' } : null)
    };
  });

  const metricPostIds = [...new Set(videos.map(video => video.post_id).filter(Boolean))];
  const metrics = {};
  if (metricPostIds.length) {
    const [reactionResult, commentResult] = await Promise.all([
      supabase.from('post_reactions').select('post_id,user_id').in('post_id', metricPostIds),
      supabase.from('post_comments').select('post_id').in('post_id', metricPostIds).eq('status', 'published')
    ]);
    if (reactionResult.error) throw reactionResult.error;
    if (commentResult.error) throw commentResult.error;
    videos.forEach(video => { if (video.post_id) metrics[video.post_id] = { likes: 0, comments: 0, liked: false }; });
    (reactionResult.data || []).forEach(reaction => {
      if (metrics[reaction.post_id]) {
        metrics[reaction.post_id].likes++;
        if (String(reaction.user_id) === String(userId)) metrics[reaction.post_id].liked = true;
      }
    });
    (commentResult.data || []).forEach(comment => {
      if (metrics[comment.post_id]) metrics[comment.post_id].comments++;
    });
  }

  // Ranking Para ti: relevância, afinidade, consumo e novidade.
  // A promoção tem peso limitado para manter diversidade orgânica.
  const score = video => {
    const metric = metrics[video.post_id] || {};
    const ageHours = Math.max(0, (Date.now() - new Date(video.created_at || 0).getTime()) / 3600000);
    const freshness = Math.max(0, 36 - ageHours) / 36;
    const engagement = Math.log1p(Number(metric.likes || 0) * 2 + Number(metric.comments || 0) * 2);
    const views = Math.log1p(Number(video.view_count || 0));
    const affinity = followedSet.has(String(video.author_id)) ? 1.8 : 0;
    return (video.is_featured ? 3.2 : 0) + affinity + engagement * 1.15 + views * 0.18 + freshness * 1.4;
  };
  videos.sort((a, b) => score(b) - score(a));
  return {
    videos,
    metrics,
    postIds: metricPostIds,
    followedIds,
    hasMore,
    nextOffset
  };
}
