/**
 * Consulta e enriquece uma página do feed nativo da KONECTA.
 * Cache, estado React, alertas e paginação visual permanecem no App.js.
 * As tabelas, colunas, filtros e integrações atuais são mantidos.
 */
export async function fetchNativeFeedPage(
  supabase,
  {
    userId,
    cursor = null,
    limit = 15,
    includeMedlink = false,
    medlinkFeedUrl = null
  } = {}
) {
  if (!supabase) throw new Error('Cliente Supabase indisponível.');

  let query = supabase.from('posts')
    .select('id, body, author_id, community_id, created_at, status, music_track_id, music_start_ms, music_end_ms, music_volume, is_product, product_price, product_currency, product_phone')
    .eq('status', 'published');

  if (cursor?.created_at && cursor?.id) {
    query = query.or(`created_at.lt.${cursor.created_at},and(created_at.eq.${cursor.created_at},id.lt.${cursor.id})`);
  }

  const { data, error } = await query
    .order('created_at', { ascending: false })
    .order('id', { ascending: false })
    .limit(limit);
  if (error) throw error;

  const rows = data || [];
  const tail = rows[rows.length - 1];
  const nextCursor = tail?.created_at && tail?.id
    ? { created_at: tail.created_at, id: tail.id }
    : null;

  if (cursor && !rows.length) {
    return {
      posts: [],
      profiles: {},
      reactions: {},
      cursor: null,
      hasMore: false,
      empty: true
    };
  }

  const ids = rows.map(post => post.id).filter(Boolean);
  const trackIds = [...new Set(rows.map(post => post.music_track_id).filter(Boolean))];
  const [mediaResult, videoResult, musicResult, commentsResult] = await Promise.all([
    ids.length
      ? supabase.from('post_media').select('post_id, media_url, media_type, position').in('post_id', ids).eq('media_type', 'image').order('position', { ascending: true })
      : Promise.resolve({ data: [] }),
    ids.length
      ? supabase.from('videos').select('post_id, video_url, status').in('post_id', ids).eq('status', 'published')
      : Promise.resolve({ data: [] }),
    trackIds.length
      ? supabase.from('music_tracks').select('id, title, artist, audio_url, cover_url').in('id', trackIds)
      : Promise.resolve({ data: [] }),
    ids.length
      ? supabase.from('post_comments').select('post_id').in('post_id', ids).eq('status', 'published')
      : Promise.resolve({ data: [] })
  ]);

  const images = {};
  (mediaResult.data || []).forEach(media => {
    if (!images[media.post_id]) images[media.post_id] = media.media_url;
  });
  const videoMap = {};
  (videoResult.data || []).forEach(video => { videoMap[video.post_id] = video.video_url; });
  const musicMap = {};
  (musicResult.data || []).forEach(track => { musicMap[track.id] = track; });
  const commentCounts = {};
  (commentsResult.data || []).forEach(comment => {
    commentCounts[comment.post_id] = (commentCounts[comment.post_id] || 0) + 1;
  });

  const mapped = rows
    .filter(post => !videoMap[post.id])
    .map(post => ({
      ...post,
      image_url: images[post.id] || null,
      video_url: null,
      music_track: musicMap[post.music_track_id] || null,
      comments_count: commentCounts[post.id] || 0
    }));

  let medlinkMapped = [];
  const medlinkProfiles = {};
  if (includeMedlink && medlinkFeedUrl) {
    try {
      const medlinkResponse = await fetch(medlinkFeedUrl, {
        headers: { Accept: 'application/json' }
      });
      if (medlinkResponse.ok) {
        const medlinkPayload = await medlinkResponse.json();
        medlinkMapped = (Array.isArray(medlinkPayload?.posts) ? medlinkPayload.posts : []).map(post => {
          const authorKey = 'medlink:' + String(post.author_id);
          medlinkProfiles[authorKey] = {
            user_id: authorKey,
            display_name: post.author_name || 'Membro MEDLINK',
            avatar_url: post.avatar_url || null,
            is_verified: false,
            origin: 'medlink'
          };
          return {
            id: 'medlink:' + String(post.id),
            origin: 'medlink',
            source_post_id: post.id,
            author_id: authorKey,
            body: post.content || '',
            created_at: post.created_at,
            status: 'published',
            image_url: null,
            video_url: null,
            music_track: null,
            comments_count: Number(post.comments_count || 0)
          };
        });
      }
    } catch (medlinkError) {
      console.warn('[KONECTA] MEDLINK feed indisponível:', medlinkError?.message || medlinkError);
    }
  }

  const posts = [...mapped, ...medlinkMapped].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );

  const reactions = {};
  if (ids.length) {
    const { data: reactionRows } = await supabase
      .from('post_reactions')
      .select('post_id, user_id')
      .in('post_id', ids);
    (reactionRows || []).forEach(reaction => {
      if (!reactions[reaction.post_id]) reactions[reaction.post_id] = { count: 0, liked: false };
      reactions[reaction.post_id].count += 1;
      if (reaction.user_id === userId) reactions[reaction.post_id].liked = true;
    });
  }

  const authorIds = [...new Set(rows.map(post => post.author_id).filter(Boolean))];
  const profiles = { ...medlinkProfiles };
  if (authorIds.length) {
    const result = await supabase
      .from('profiles')
      .select('user_id, display_name, username, avatar_url, is_verified')
      .in('user_id', authorIds);
    (result.data || []).forEach(profile => { profiles[profile.user_id] = profile; });
  }

  return {
    posts,
    profiles,
    reactions,
    cursor: nextCursor,
    hasMore: rows.length === limit,
    empty: false
  };
}
