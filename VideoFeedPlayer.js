import React, { useEffect, useRef, useState } from 'react';
import { AppState, Pressable, View } from 'react-native';
import { VideoView, useVideoPlayer } from 'expo-video';
import KonectaIcon from './NativeIcon';

const BLUE = '#1877F2';

export default function VideoFeedPlayer({
  uri,
  fullscreen = false,
  audioPlayer,
  musicTrack,
  musicStatus,
  originalAudioVolume = 0.8,
  musicVolume = 0.5,
  videoStartMs = 0,
  videoEndMs = 0,
  musicStartMs = 0,
  musicEndMs = 0,
}) {
  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const lastMusicSeekAt = useRef(0);
  const hasMusic = Boolean((musicTrack?.audio_url || musicTrack?.music_url) && audioPlayer);
  const musicUri = musicTrack?.audio_url || musicTrack?.music_url;

  const player = useVideoPlayer(uri || null, instance => {
    instance.loop = false;
    instance.muted = false;
    instance.volume = Math.max(0, Math.min(1, Number(originalAudioVolume)));
    instance.timeUpdateEventInterval = 0.25;
    if (videoStartMs > 0) instance.seekTo(videoStartMs / 1000);
    instance.play();
  });

  useEffect(() => {
    if (!uri) return undefined;
    let alive = true;
    player.muted = muted;
    player.volume = Math.max(0, Math.min(1, Number(originalAudioVolume)));
    if (hasMusic && audioPlayer) {
      audioPlayer.loop = false;
      audioPlayer.volume = Math.max(0, Math.min(1, Number(musicVolume)));
      try {
        audioPlayer.replace({ uri: musicUri, name: musicTrack?.title || 'KONECTA Music' });
        Promise.resolve(audioPlayer.seekTo(musicStartMs / 1000)).then(() => {
          if (alive && player.status === 'readyToPlay') audioPlayer.play();
        }).catch(error => console.warn('[KONECTA VideoFeedPlayer] music load:', error?.message || error));
      } catch (error) {
        console.warn('[KONECTA VideoFeedPlayer] music init:', error?.message || error);
      }
    }
    return () => {
      alive = false;
      try { player.pause(); } catch {}
      try { audioPlayer?.pause(); } catch {}
    };
  }, [uri, player, audioPlayer, hasMusic, musicUri]);

  useEffect(() => {
    const timeSub = player.addListener('timeUpdate', event => {
      const current = Math.max(0, Number(event.currentTime || 0));
      const duration = Math.max(0, Number(player.duration || 0));
      setProgress(duration > 0 ? Math.min(1, current / duration) : 0);
      if (videoEndMs > videoStartMs && current * 1000 >= videoEndMs) {
        Promise.resolve(player.seekTo(videoStartMs / 1000)).then(() => {
          if (hasMusic && audioPlayer) return Promise.resolve(audioPlayer.seekTo(musicStartMs / 1000)).then(() => audioPlayer.play());
        }).catch(error => console.warn('[KONECTA VideoFeedPlayer] loop:', error?.message || error));
        return;
      }
      if (!hasMusic || !audioPlayer || !playing || player.status !== 'readyToPlay' || musicStatus?.isBuffering) {
        if (musicStatus?.playing) audioPlayer?.pause();
        return;
      }
      const expected = musicStartMs / 1000 + Math.max(0, current - videoStartMs / 1000);
      if (musicEndMs > musicStartMs && expected * 1000 >= musicEndMs) {
        Promise.resolve(audioPlayer.seekTo(musicStartMs / 1000)).then(() => audioPlayer.play()).catch(() => {});
        lastMusicSeekAt.current = Date.now();
      } else if (Math.abs(Number(musicStatus?.currentTime || 0) - expected) > 0.35 && Date.now() - lastMusicSeekAt.current > 900) {
        lastMusicSeekAt.current = Date.now();
        Promise.resolve(audioPlayer.seekTo(expected)).catch(error => console.warn('[KONECTA VideoFeedPlayer] sync:', error?.message || error));
      } else if (!musicStatus?.playing) {
        Promise.resolve(audioPlayer.play()).catch(error => console.warn('[KONECTA VideoFeedPlayer] resume:', error?.message || error));
      }
    });
    const playingSub = player.addListener('playingChange', event => {
      const next = Boolean(event.isPlaying);
      setPlaying(next);
      if (!hasMusic || !audioPlayer) return;
      if (next && player.status === 'readyToPlay' && !musicStatus?.isBuffering) {
        const expected = musicStartMs / 1000 + Math.max(0, (player.currentTime || 0) - videoStartMs / 1000);
        Promise.resolve(audioPlayer.seekTo(expected)).then(() => audioPlayer.play()).catch(error => console.warn('[KONECTA VideoFeedPlayer] playback:', error?.message || error));
      } else {
        audioPlayer.pause();
      }
    });
    return () => { timeSub.remove(); playingSub.remove(); };
  }, [player, audioPlayer, hasMusic, playing, musicStatus?.playing, musicStatus?.isBuffering, videoStartMs, videoEndMs, musicStartMs, musicEndMs]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', state => {
      if (state !== 'active') {
        player.pause();
        if (hasMusic) audioPlayer?.pause();
      }
    });
    return () => sub.remove();
  }, [player, audioPlayer, hasMusic]);

  const togglePlayback = () => {
    if (playing) {
      player.pause();
      if (hasMusic) audioPlayer?.pause();
    } else {
      if (videoEndMs > videoStartMs && (player.currentTime * 1000 < videoStartMs || player.currentTime * 1000 >= videoEndMs)) {
        player.seekTo(videoStartMs / 1000);
      }
      player.play();
      if (hasMusic && audioPlayer) {
        const expected = musicStartMs / 1000 + Math.max(0, (player.currentTime || 0) - videoStartMs / 1000);
        Promise.resolve(audioPlayer.seekTo(expected)).then(() => audioPlayer.play()).catch(error => console.warn('[KONECTA VideoFeedPlayer] play:', error?.message || error));
      }
    }
  };
  const toggleMuted = () => {
    const next = !muted;
    player.muted = next;
    setMuted(next);
  };

  return (
    <View style={{ flex: fullscreen ? 1 : undefined, width: '100%', backgroundColor: '#05070B', justifyContent: 'center' }}>
      <Pressable onPress={togglePlayback} style={fullscreen ? { flex: 1, width: '100%', backgroundColor: '#05070B' } : { width: '100%', aspectRatio: 16 / 9, backgroundColor: '#05070B' }}>
        <VideoView player={player} style={{ width: '100%', height: '100%' }} contentFit="contain" nativeControls={false} surfaceType="textureView" />
        {!playing ? <View pointerEvents="none" style={{ position: 'absolute', alignSelf: 'center', top: '45%', width: 58, height: 58, borderRadius: 29, backgroundColor: 'rgba(0,0,0,0.55)', alignItems: 'center', justifyContent: 'center' }}><KonectaIcon name="play" size={28} color="#FFFFFF" /></View> : null}
        <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 3, backgroundColor: 'rgba(255,255,255,0.32)' }}>
          <View style={{ width: (progress * 100) + '%', height: 3, backgroundColor: BLUE }} />
        </View>
      </Pressable>
      <View style={fullscreen ? { position: 'absolute', left: 0, right: 0, bottom: 16, height: 42, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 18, backgroundColor: 'rgba(0,0,0,0.28)' } : { height: 42, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 14 }}>
        <Pressable onPress={togglePlayback} hitSlop={10}><KonectaIcon name={playing ? 'pause' : 'play'} size={20} color="#FFFFFF" /></Pressable>
        <Pressable onPress={toggleMuted} hitSlop={10} style={{paddingHorizontal:8}}><KonectaIcon name="volume" size={20} color="#FFFFFF" /></Pressable>
      </View>
    </View>
  );
}
