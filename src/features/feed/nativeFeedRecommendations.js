/**
 * Ranking/placement adapter for KONECTA home-feed video recommendations.
 *
 * If the recommendation service supplies ai_recommendation.score or
 * agent_recommendation.score, that score is preferred. Until then, the
 * client uses engagement, recency and follow affinity as a deterministic
 * fallback. The feed only consumes structured recommendation metadata;
 * agents never manipulate React components or the UI tree directly.
 */
export function rankNativeHomeVideos(videos, metrics = {}, options = {}) {
  const following = new Set((options.followingIds || []).map(String));
  const currentUserId = options.currentUserId ? String(options.currentUserId) : '';
  const now = Date.now();
  const unique = new Map();

  (Array.isArray(videos) ? videos : []).forEach(video => {
    if (!video || !video.id || !video.video_url) return;
    const id = String(video.id);
    if (unique.has(id)) return;
    // A user's own uploads are not treated as recommendations to that same user.
    if (currentUserId && String(video.author_id || '') === currentUserId) return;
    unique.set(id, video);
  });

  return Array.from(unique.values()).map(video => {
    const stats = metrics[video.post_id] || {};
    const likes = Math.max(0, Number(stats.likes) || 0);
    const comments = Math.max(0, Number(stats.comments) || 0);
    const engagement = likes + comments * 2;
    const createdAt = new Date(video.created_at || 0).getTime();
    const ageHours = Number.isFinite(createdAt) && createdAt > 0
      ? Math.max(0, (now - createdAt) / 3600000)
      : 24 * 30;
    const recency = Math.max(0, 24 - Math.min(24, ageHours)) / 24;
    const followed = following.has(String(video.author_id || ''));
    const rawAgentScore = video.ai_recommendation?.score ?? video.agent_recommendation?.score ?? video.recommendation_score;
    const numericAgentScore = Number(rawAgentScore);
    const hasAgentScore = rawAgentScore !== null && rawAgentScore !== undefined && rawAgentScore !== '' && Number.isFinite(numericAgentScore);
    const agentScore = hasAgentScore
      ? (numericAgentScore >= 0 && numericAgentScore <= 1 ? numericAgentScore * 100 : numericAgentScore)
      : null;
    const score = hasAgentScore
      ? agentScore * 100 + engagement * 0.02 + recency
      : engagement + recency + (followed ? 0.5 : 0);
    return { video, score };
  }).sort((a, b) => b.score - a.score).map(item => item.video);
}

/**
 * Mixes one vertical-video recommendation after every N normal publications.
 * A video appears only once per feed sequence; normal publication order is kept.
 */
export function buildNativeHomeFeedItems(posts, recommendedVideos, insertEvery = 3) {
  const interval = Math.max(1, Math.floor(Number(insertEvery) || 3));
  const feedItems = [];
  let videoIndex = 0;
  (Array.isArray(posts) ? posts : []).forEach((post, postIndex) => {
    feedItems.push({
      type: 'post',
      id: 'post:' + String(post?.id ?? postIndex),
      post,
      postIndex
    });
    if ((postIndex + 1) % interval === 0 && videoIndex < (recommendedVideos || []).length) {
      const video = recommendedVideos[videoIndex++];
      feedItems.push({
        type: 'video',
        id: 'recommended-video:' + String(video.id),
        video,
        postIndex
      });
    }
  });
  return feedItems;
}
