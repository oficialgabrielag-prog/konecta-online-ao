import { Animated } from 'react-native';

export function createFeedScrollController({ state }) {
  const { tab, setHeaderScrolled, headerTranslateY, previousMainScrollY, posts, homePostLayoutsRef, feedAutoMusicPostRef, setActiveMusicTrack, musicPlayer } = state;
  const handleMainScroll = (event) => {
    const y = Math.max(0, event.nativeEvent.contentOffset.y || 0);
    const previous = previousMainScrollY.current;
    setHeaderScrolled(y > 10);
    // headerTranslateY drives animated height, which requires the JS driver.
    // Keep both directions on the same driver to avoid native/JS driver conflicts.
    if (y < 12 || y < previous - 3) {
      Animated.spring(headerTranslateY, { toValue: 0, useNativeDriver: false, speed: 22, bounciness: 0 }).start();
    } else if (y > previous + 3 && y > 40) {
      Animated.timing(headerTranslateY, { toValue: -58, duration: 170, useNativeDriver: false }).start();
    }
    previousMainScrollY.current = y;

    // Só a publicação que ocupa o centro da área visível pode reproduzir música.
    if (tab === 'Início') {
      const viewportHeight = Number(event.nativeEvent.layoutMeasurement?.height || 680);
      const focusY = y + viewportHeight * 0.52;
      const visible = Object.entries(homePostLayoutsRef.current)
        .map(([id, box]) => ({ id, ...box, distance: Math.abs((box.y + box.height / 2) - focusY) }))
        .filter(box => box.y < y + viewportHeight && box.y + box.height > y)
        .sort((a, b) => a.distance - b.distance)[0];
      const nextPost = visible ? posts.find(post => String(post.id) === String(visible.id)) : null;
      const nextTrack = nextPost?.music_track;
      if (nextTrack?.audio_url && feedAutoMusicPostRef.current !== nextPost.id) {
        feedAutoMusicPostRef.current = nextPost.id;
        try {
          musicPlayer.pause();
          musicPlayer.loop = false;
          musicPlayer.volume = Math.max(0, Math.min(1, Number(nextPost.music_volume ?? 0.8)));
          musicPlayer.replace({ uri: nextTrack.audio_url, name: [nextTrack.title, nextTrack.artist].filter(Boolean).join(' — ') || 'KONECTA Music' });
          Promise.resolve(musicPlayer.seekTo(Math.max(0, Number(nextPost.music_start_ms || 0)) / 1000))
            .then(() => { if (tab === 'Início' && feedAutoMusicPostRef.current === nextPost.id) musicPlayer.play(); })
            .catch(error => console.warn('[KONECTA Feed Music] playback:', error?.message || error));
          setActiveMusicTrack(nextTrack);
        } catch (error) { console.warn('[KONECTA Feed Music] init:', error?.message || error); }
      } else if (!nextTrack?.audio_url && feedAutoMusicPostRef.current !== null) {
        feedAutoMusicPostRef.current = null;
        try { musicPlayer.pause(); } catch {}
        setActiveMusicTrack(null);
      }
    }
  };

  return { handleMainScroll };
}
