import { fetchNativeFeedPage } from './nativeFeedService';

/**
 * Restore only a real Supabase cursor from cache.
 * MEDLINK posts use synthetic IDs (medlink:...) and must never be sent
 * to the Supabase posts.id keyset filter.
 */
function getCachedFeedCursor(cached) {
  const saved = cached?.cursor;
  if (saved?.created_at && saved?.id && !String(saved.id).startsWith('medlink:')) {
    return { created_at: saved.created_at, id: saved.id };
  }

  const nativePosts = (Array.isArray(cached?.posts) ? cached.posts : [])
    .filter(post =>
      post &&
      post.origin !== 'medlink' &&
      !String(post.id || '').startsWith('medlink:') &&
      post.created_at &&
      post.id
    );

  if (!nativePosts.length) return null;

  // Backward-compatible fallback for caches written before cursor persistence.
  const oldest = nativePosts.reduce((candidate, post) => {
    const a = Date.parse(candidate.created_at);
    const b = Date.parse(post.created_at);
    if (b < a) return post;
    if (b === a && String(post.id) < String(candidate.id)) return post;
    return candidate;
  });
  return { created_at: oldest.created_at, id: oldest.id };
}

export function createFeedDataController({ supabase, Alert, AsyncStorage, MEDLINK_PUBLIC_FEED_URL, state, requestGenerationRef }) {
  const { session, setLoading, posts, setPosts, setFeedHasMore, feedCursorRef, profiles, setProfiles, postReactions = {}, setPostReactions, feedHasMore, feedLoadingMoreRef, setFeedLoadingMore } = state;
  // Invalidate in-flight pagination whenever a fresh feed load starts.
  // This prevents an older page response from overwriting a newer refresh.
  // The controller is recreated during React renders, so this counter must live in a stable ref.
  const generationRef = requestGenerationRef || { current: 0 };
  const loadFeed = async (force = false) => {
    const requestGeneration = ++generationRef.current;
    const isCurrentRequest = () => requestGeneration === generationRef.current;
    const cacheKey = session?.user?.id ? 'konecta_feed_v3_' + session.user.id : null;
    let cached = null;
    if (cacheKey) {
      try {
        const raw = await AsyncStorage.getItem(cacheKey);
        cached = raw ? JSON.parse(raw) : null;
        if (!isCurrentRequest()) return;
        if (cached?.posts) {
          setPosts(cached.posts.filter(post => !post.video_url));
          feedCursorRef.current = getCachedFeedCursor(cached);
          setFeedHasMore(Boolean(feedCursorRef.current) && (cached.posts || []).length >= 15);
          setProfiles(cached.profiles || {});
          setPostReactions(cached.reactions || {});
        }
        if (!force && cached?.savedAt && Date.now() - cached.savedAt < 120000 &&
            (cached.posts || []).some(post => post?.origin === 'medlink')) {
          if (isCurrentRequest()) setLoading(false);
          return;
        }
      } catch (_) {
        cached = null;
      }
    }

    if (!isCurrentRequest()) return;
    if (force) {
      feedCursorRef.current = null;
      feedLoadingMoreRef.current = false;
      setFeedLoadingMore(false);
      setFeedHasMore(true);
    }
    setLoading(true);
    try {
      const page = await fetchNativeFeedPage(supabase, {
        userId: session?.user?.id,
        limit: 15,
        includeMedlink: true,
        medlinkFeedUrl: MEDLINK_PUBLIC_FEED_URL
      });
      if (!isCurrentRequest()) return;
      feedCursorRef.current = page.cursor;
      setFeedHasMore(page.hasMore);
      setPosts(page.posts);
      setPostReactions(page.reactions);
      setProfiles(page.profiles);
      if (cacheKey) {
        AsyncStorage.setItem(cacheKey, JSON.stringify({
          savedAt: Date.now(),
          posts: page.posts,
          profiles: page.profiles,
          reactions: page.reactions,
          cursor: page.cursor
        })).catch(() => {});
      }
    } catch (error) {
      if (!isCurrentRequest()) return;
      if (!cached?.posts) setPosts([]);
      Alert.alert(
        'Feed',
        cached?.posts?.length
          ? 'Sem ligação. A mostrar as publicações guardadas.'
          : error?.message || 'Não foi possível carregar as publicações.'
      );
    } finally {
      if (isCurrentRequest()) setLoading(false);
    }
  };


  const loadNextFeed = async () => {
    if (!session?.user?.id || !feedHasMore || feedLoadingMoreRef.current || !feedCursorRef.current) return;
    feedLoadingMoreRef.current = true;
    setFeedLoadingMore(true);
    const cursor = feedCursorRef.current;
    const requestGeneration = generationRef.current
    const isCurrentRequest = () => requestGeneration === generationRef.current;
    try {
      const page = await fetchNativeFeedPage(supabase, {
        userId: session.user.id,
        cursor,
        limit: 15
      });
      if (!isCurrentRequest()) return;
      if (page.empty) {
        setFeedHasMore(false);
        return;
      }

      feedCursorRef.current = page.cursor;
      setFeedHasMore(page.hasMore);
      setProfiles(current => ({ ...current, ...page.profiles }));
      setPostReactions(current => ({ ...current, ...page.reactions }));
      setPosts(current => {
        const seen = new Set(current.map(post => String(post.id)));
        const merged = [...current, ...page.posts.filter(post => !seen.has(String(post.id)))];
        AsyncStorage.setItem(
          'konecta_feed_v3_' + session.user.id,
          JSON.stringify({
            savedAt: Date.now(),
            posts: merged,
            profiles: { ...profiles, ...page.profiles },
            reactions: { ...postReactions, ...page.reactions },
            cursor: feedCursorRef.current
          })
        ).catch(() => {});
        return merged;
      });
    } catch (error) {
      if (isCurrentRequest()) console.warn('[KONECTA Feed] Próxima página:', error?.message || error);
    } finally {
      // An obsolete request must not clear the loading state of a newer page.
      if (isCurrentRequest()) {
        feedLoadingMoreRef.current = false;
        setFeedLoadingMore(false);
      }
    }
  };


  return { loadFeed, loadNextFeed };
}
