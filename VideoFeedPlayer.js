import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, AppState, PanResponder, Pressable, Text, View } from 'react-native';
import { VideoView, useVideoPlayer } from 'expo-video';
import KonectaIcon from './NativeIcon';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const BLUE = '#0B6BF0';
// KONECTA Reels: draggable timeline, synchronized music seek and conditional track badge.
// Reels playback fix: keep timeline clear of creator overlay and replay video/music together.
// Reels overlay order: description, music icon, then seekable progress timeline.
// Final layout contract: description, optional music glyph, seekable progress bar.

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
  hideControls = false,
  active = true,
}) {
  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [scrubProgress, setScrubProgress] = useState(null);
  const [progressWidth, setProgressWidth] = useState(0);
  const [progressLeft, setProgressLeft] = useState(0);
  const progressBarRef = useRef(null);
  const [playerStatus, setPlayerStatus] = useState('loading');
  const [playbackError, setPlaybackError] = useState('');
  const safeInsets = useSafeAreaInsets();
  const audioPrepared = useRef(false);
  const lastMusicLoopAt = useRef(0);
  const videoLoopInProgress = useRef(false);
  const musicUri = musicTrack?.audio_url || musicTrack?.music_url || musicTrack?.url || null;
  const hasMusic = Boolean(musicUri && audioPlayer && Number(musicVolume) > 0);
  const musicLabel = String(musicTrack?.title || musicTrack?.name || 'Música do vídeo').trim();
  const musicArtist = String(musicTrack?.artist || musicTrack?.artist_name || '').trim();

  const player = useVideoPlayer(uri || null, instance => {
    // O ciclo é sincronizado manualmente para reiniciar também a música no início do vídeo.
    instance.loop = false;
    instance.muted = !active;
    instance.volume = Math.max(0, Math.min(1, Number(originalAudioVolume)));
    instance.timeUpdateEventInterval = 0.25;
    if (videoStartMs > 0) instance.seekTo(videoStartMs / 1000);
    if (active) instance.play();
    else instance.pause();
  });
  // useVideoPlayer mantém a instância entre mudanças de props. É necessário substituir
  // explicitamente a origem quando o utilizador avança para outro vídeo.
  const sourceUriRef = useRef(uri);
  const sourceStartMsRef = useRef(videoStartMs);

  useEffect(() => {
    if (!uri) {
      setPlaybackError('Este vídeo não tem um endereço de reprodução válido.');
      setPlayerStatus('error');
      return undefined;
    }

    let alive = true;
    setPlayerStatus(player.status || 'loading');
    // O timeout só cobre estados de carregamento. Se o servidor já devolveu um
    // erro (por exemplo 401/403), preservamos a mensagem real em vez de a ocultar.
    let loadingTimeout = setTimeout(() => {
      const currentStatus = player.status;
      if (alive && currentStatus !== 'readyToPlay' && currentStatus !== 'error') {
        setPlaybackError('O vídeo demorou demasiado a responder. Verifica o acesso ao ficheiro e tenta novamente.');
        setPlayerStatus('error');
      }
    }, 18000);
    const clearLoadingTimeout = () => {
      if (loadingTimeout) {
        clearTimeout(loadingTimeout);
        loadingTimeout = null;
      }
    };
    const statusSub = player.addListener('statusChange', event => {
      const status = event?.status || 'loading';
      setPlayerStatus(status);
      if (status === 'readyToPlay') {
        clearLoadingTimeout();
        setPlaybackError('');
      }
      if (status === 'error') {
        clearLoadingTimeout();
        setPlaybackError(event?.error?.message || 'Não foi possível abrir este vídeo. Verifica a ligação e tenta novamente.');
      }
    });

    const syncVideoSource = async () => {
      const sourceChanged = sourceUriRef.current !== uri;
      const startChanged = sourceStartMsRef.current !== videoStartMs;
      if (!sourceChanged && !startChanged) return;

      setPlaybackError('');
      setPlayerStatus('loading');
      audioPrepared.current = false;
      try {
        player.pause();
        audioPlayer?.pause?.();
        if (sourceChanged) {
          await player.replaceAsync(uri);
          if (!alive) return;
          sourceUriRef.current = uri;
        }
        await player.seekTo(Math.max(0, Number(videoStartMs || 0) / 1000));
        if (!alive) return;
        sourceStartMsRef.current = videoStartMs;
        if (active) player.play();
        else player.pause();
      } catch (error) {
        if (!alive) return;
        setPlaybackError(error?.message || 'Não foi possível carregar o próximo vídeo. Verifica a ligação e tenta novamente.');
        setPlayerStatus('error');
      }
    };

    void syncVideoSource();
    return () => {
      alive = false;
      clearLoadingTimeout();
      statusSub.remove();
    };
  }, [player, uri, videoStartMs, audioPlayer, active]);

  const retryVideo = async () => {
    if (!uri) return;
    setPlaybackError('');
    setPlayerStatus('loading');
    try {
      await player.replaceAsync(uri);
      await player.seekTo(Math.max(0, Number(videoStartMs || 0) / 1000));
      player.play();
    } catch (error) {
      setPlaybackError(error?.message || 'Não foi possível carregar o vídeo novamente.');
      setPlayerStatus('error');
    }
  };

  useEffect(() => {
    if (active) {
      try { player.muted = muted; player.play(); } catch {}
    } else {
      try { player.pause(); } catch {}
      try { audioPlayer?.pause?.(); } catch {}
    }
  }, [active, player, audioPlayer, muted]);

  useEffect(() => {
    if (!uri) return undefined;
    if (!active) {
      try { player.pause(); } catch {}
      try { audioPlayer?.pause?.(); } catch {}
      setPlaying(false);
      return undefined;
    }
    let alive = true;
    audioPrepared.current = false;
    player.muted = muted;
    player.volume = Math.max(0, Math.min(1, Number(originalAudioVolume)));

    const startPreparedMusic = async () => {
      if (!alive || !audioPrepared.current || !player.playing || player.status !== 'readyToPlay') return;
      try {
        await audioPlayer.play();
      } catch (error) {
        console.warn('[KONECTA VideoFeedPlayer] music resume:', error?.message || error);
      }
    };

    const statusSub = player.addListener('statusChange', event => {
      if (event.status === 'readyToPlay') void startPreparedMusic();
    });
    const playingSub = player.addListener('playingChange', event => {
      const next = Boolean(event.isPlaying);
      setPlaying(next);
      if (!hasMusic || !audioPlayer || !audioPrepared.current) return;
      if (!next) {
        audioPlayer.pause();
        return;
      }
      // Só reposiciona ao retomar manualmente; não faz seeks periódicos durante a reprodução.
      const expected = musicStartMs / 1000 + Math.max(0, (player.currentTime || 0) - videoStartMs / 1000);
      Promise.resolve(audioPlayer.seekTo(expected)).then(startPreparedMusic).catch(error => {
        console.warn('[KONECTA VideoFeedPlayer] music playback:', error?.message || error);
      });
    });

    if (hasMusic && audioPlayer) {
      const prepareAndStartMusic = async () => {
        try {
          audioPlayer.pause();
          audioPlayer.loop = false;
          audioPlayer.volume = Math.max(0, Math.min(1, Number(musicVolume)));
          await Promise.resolve(audioPlayer.replace({ uri: musicUri, name: musicTrack?.title || 'KONECTA Music' }));
          if (!alive) return;
          await audioPlayer.seekTo(Math.max(0, Number(musicStartMs || 0) / 1000));
          if (!alive) return;
          audioPrepared.current = true;
          // Reels com faixa adicionada devem iniciar a faixa assim que o vídeo estiver pronto.
          if (player.status === 'readyToPlay' && player.playing && active) {
            await audioPlayer.play();
          } else {
            void startPreparedMusic();
          }
        } catch (error) {
          console.warn('[KONECTA VideoFeedPlayer] music load/play:', error?.message || error);
        }
      };
      void prepareAndStartMusic();
    }

    return () => {
      alive = false;
      audioPrepared.current = false;
      statusSub.remove();
      playingSub.remove();
      try { player.pause(); } catch {}
      try { audioPlayer?.pause(); } catch {}
    };
  }, [uri, player, audioPlayer, hasMusic, musicUri, musicTrack?.title, musicStartMs, videoStartMs, originalAudioVolume, musicVolume, active]);

  useEffect(() => {
    if (!active) return undefined;
    const restartVideoAndMusic = async () => {
      if (videoLoopInProgress.current) return;
      videoLoopInProgress.current = true;
      try {
        if (hasMusic && audioPlayer) audioPlayer.pause();
        await player.seekTo(Math.max(0, Number(videoStartMs || 0) / 1000));
        if (hasMusic && audioPlayer) await audioPlayer.seekTo(Math.max(0, Number(musicStartMs || 0) / 1000));
        if (active) {
          player.play();
          if (hasMusic && audioPlayer && audioPrepared.current) await audioPlayer.play();
        }
        setProgress(0);
      } catch (error) {
        console.warn('[KONECTA VideoFeedPlayer] replay:', error?.message || error);
      } finally {
        setTimeout(() => { videoLoopInProgress.current = false; }, 500);
      }
    };
    const endSub = player.addListener('playToEnd', () => { void restartVideoAndMusic(); });
    const timeSub = player.addListener('timeUpdate', event => {
      const current = Math.max(0, Number(event.currentTime || 0));
      const duration = Math.max(0, Number(player.duration || 0));
      const start = Math.max(0, Number(videoStartMs || 0) / 1000);
      const end = videoEndMs > start * 1000 ? videoEndMs / 1000 : duration;
      const playableDuration = Math.max(0, end - start);
      setProgress(playableDuration > 0 ? Math.max(0, Math.min(1, (current - start) / playableDuration)) : 0);

      const loopBoundary = videoEndMs > videoStartMs
        ? videoEndMs / 1000
        : duration;
      // Ao terminar o vídeo (incluindo vídeos sem corte), reinicia o vídeo e a faixa
      // juntos. Isto impede a música de continuar sozinha depois do fim do vídeo.
      if (loopBoundary > 0 && current >= loopBoundary - 0.22 && !videoLoopInProgress.current) {
        videoLoopInProgress.current = true;
        lastMusicLoopAt.current = Date.now();
        Promise.resolve(audioPlayer?.pause?.())
          .then(() => player.seekTo(Math.max(0, videoStartMs / 1000)))
          .then(() => hasMusic && audioPlayer ? audioPlayer.seekTo(Math.max(0, musicStartMs / 1000)) : undefined)
          .then(() => {
            player.play();
            if (hasMusic && audioPlayer) return audioPlayer.play();
          })
          .catch(error => console.warn('[KONECTA VideoFeedPlayer] synchronized loop:', error?.message || error))
          .finally(() => {
            // Pequena proteção contra múltiplos eventos timeUpdate na mesma fronteira.
            setTimeout(() => { videoLoopInProgress.current = false; }, 350);
          });
        return;
      }

      if (hasMusic && audioPlayer && musicEndMs > musicStartMs) {
        const expected = musicStartMs / 1000 + Math.max(0, current - videoStartMs / 1000);
        if (expected * 1000 >= musicEndMs && Date.now() - lastMusicLoopAt.current > 1200) {
          lastMusicLoopAt.current = Date.now();
          Promise.resolve(audioPlayer.seekTo(musicStartMs / 1000))
            .then(() => { if (player.playing) return audioPlayer.play(); })
            .catch(error => console.warn('[KONECTA VideoFeedPlayer] music loop:', error?.message || error));
        }
      }
    });
    return () => { timeSub.remove(); endSub.remove(); };
  }, [player, audioPlayer, hasMusic, videoStartMs, videoEndMs, musicStartMs, musicEndMs, active]);

  useEffect(() => {
    if (!active) return undefined;
    const sub = AppState.addEventListener('change', state => {
      if (state !== 'active') {
        player.pause();
        if (hasMusic) audioPlayer?.pause();
      }
    });
    return () => sub.remove();
  }, [player, audioPlayer, hasMusic, active]);

  const seekToFraction = useCallback(async fraction => {
    try {
      const minimum = Math.max(0, Number(videoStartMs || 0) / 1000);
      const maximum = videoEndMs > videoStartMs
        ? videoEndMs / 1000
        : Math.max(minimum, Number(player.duration || 0));
      const next = minimum + Math.max(0, Math.min(1, Number(fraction) || 0)) * Math.max(0, maximum - minimum);
      await player.seekTo(next);
      if (hasMusic && audioPlayer && audioPrepared.current) {
        await audioPlayer.seekTo(Math.max(musicStartMs / 1000, musicStartMs / 1000 + (next - minimum)));
        if (player.playing) await audioPlayer.play();
      }
    } catch (error) {
      console.warn('[KONECTA VideoFeedPlayer] progress seek:', error?.message || error);
    }
  }, [videoStartMs, videoEndMs, player, hasMusic, audioPlayer, audioPrepared, musicStartMs]);

  const fractionFromGesture = useCallback((event, gestureState) => {
    if (progressWidth <= 0) return null;
    const pageX = Number(gestureState?.moveX || event?.nativeEvent?.pageX || 0);
    const fraction = (pageX - progressLeft) / progressWidth;
    return Math.max(0, Math.min(1, fraction));
  }, [progressWidth, progressLeft]);

  const progressPan = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => fullscreen,
    onMoveShouldSetPanResponder: () => fullscreen,
    onPanResponderGrant: (event, gestureState) => {
      const fraction = fractionFromGesture(event, gestureState);
      if (fraction === null) return;
      setScrubProgress(fraction);
    },
    onPanResponderMove: (event, gestureState) => {
      const fraction = fractionFromGesture(event, gestureState);
      if (fraction !== null) setScrubProgress(fraction);
    },
    onPanResponderRelease: (event, gestureState) => {
      const fraction = fractionFromGesture(event, gestureState);
      if (fraction !== null) void seekToFraction(fraction);
      setScrubProgress(null);
    },
    onPanResponderTerminate: () => setScrubProgress(null),
    onPanResponderTerminationRequest: () => false,
  }), [fullscreen, fractionFromGesture, seekToFraction]);

  const togglePlayback = () => {
    const invoke = (target, method, ...args) => {
      const fn = target && target[method];
      if (typeof fn !== 'function') return false;
      try { fn.apply(target, args); return true; } catch (error) { console.warn('[KONECTA VideoFeedPlayer] '+method+':', error?.message || error); return false; }
    };
    if (playing) {
      invoke(player, 'pause');
      if (hasMusic) invoke(audioPlayer, 'pause');
      return;
    }
    const currentTime = Number(player?.currentTime || 0);
    if (videoEndMs > videoStartMs && (currentTime * 1000 < videoStartMs || currentTime * 1000 >= videoEndMs)) invoke(player, 'seekTo', videoStartMs / 1000);
    invoke(player, 'play');
    if (hasMusic && audioPrepared.current && typeof audioPlayer?.seekTo === 'function' && typeof audioPlayer?.play === 'function') {
      const expected = musicStartMs / 1000 + Math.max(0, currentTime - videoStartMs / 1000);
      Promise.resolve(audioPlayer.seekTo(expected)).then(() => audioPlayer.play()).catch(error => {
        console.warn('[KONECTA VideoFeedPlayer] manual resume:', error?.message || error);
      });
    }
  };

  const toggleMuted = () => {
    const next = !muted;
    player.muted = next;
    setMuted(next);
  };

  const seekBy = async (seconds) => {
    try {
      const minimum = Math.max(0, Number(videoStartMs || 0) / 1000);
      const maximum = videoEndMs > videoStartMs ? videoEndMs / 1000 : Math.max(minimum, Number(player.duration || 0));
      const next = Math.max(minimum, Math.min(maximum || Number(player.duration || 0), Number(player.currentTime || 0) + seconds));
      await player.seekTo(next);
      if (hasMusic && audioPlayer && audioPrepared.current) {
        const musicTime = Math.max(musicStartMs / 1000, musicStartMs / 1000 + (next - minimum));
        await audioPlayer.seekTo(musicTime);
        if (player.playing) await audioPlayer.play();
      }
    } catch (error) {
      console.warn('[KONECTA VideoFeedPlayer] seek:', error?.message || error);
    }
  };

  return (
    <View style={{ flex: fullscreen ? 1 : undefined, width: '100%', backgroundColor: '#05070B', justifyContent: 'center' }}>
      <Pressable onPress={togglePlayback} style={fullscreen ? { flex: 1, width: '100%', backgroundColor: '#05070B' } : { width: '100%', aspectRatio: 16 / 9, backgroundColor: '#05070B' }}>
        <VideoView player={player} pointerEvents="none" style={{ width: '100%', height: '100%' }} contentFit={fullscreen ? 'cover' : 'contain'} nativeControls={false} surfaceType="textureView" />
        {hasMusic ? (
          <View pointerEvents="none" accessibilityLabel="Este vídeo contém música" style={{ position: 'absolute', left: 16, bottom: fullscreen ? Math.max(safeInsets.bottom, 8) + 116 : 12, width: 34, height: 30, alignItems: 'center', justifyContent: 'center', borderRadius: 15, backgroundColor: 'rgba(0,0,0,0.62)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)' }}>
            <Text style={{ color: '#FFFFFF', fontSize: 17 }}>🎵</Text>
          </View>
        ) : null}
        {playerStatus !== 'readyToPlay' && !playbackError ? (
          <View pointerEvents="none" style={{ position: 'absolute', alignSelf: 'center', top: '44%', alignItems: 'center', gap: 9 }}>
            <ActivityIndicator color="#FFFFFF" size="large" />
            <Text style={{ color: 'rgba(255,255,255,0.82)', fontSize: 12, fontWeight: '700' }}>A preparar o vídeo…</Text>
          </View>
        ) : null}
        {!!playbackError ? (
          <View style={{ position: 'absolute', left: 24, right: 24, top: '35%', alignItems: 'center', padding: 18, borderRadius: 16, backgroundColor: 'rgba(8,15,28,0.88)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.16)' }}>
            <KonectaIcon name="refresh" size={25} color="#FFFFFF" />
            <Text style={{ color: '#FFFFFF', fontSize: 13, fontWeight: '700', textAlign: 'center', marginTop: 10 }}>{playbackError}</Text>
            <Pressable onPress={retryVideo} accessibilityRole="button" style={{ marginTop: 14, paddingHorizontal: 18, paddingVertical: 10, borderRadius: 20, backgroundColor: BLUE }}>
              <Text style={{ color: '#FFFFFF', fontSize: 12, fontWeight: '900' }}>Tentar novamente</Text>
            </Pressable>
          </View>
        ) : null}
        {!playing ? <View pointerEvents="none" style={{ position: 'absolute', alignSelf: 'center', top: '45%', width: 58, height: 58, borderRadius: 29, backgroundColor: 'rgba(0,0,0,0.55)', alignItems: 'center', justifyContent: 'center' }}><KonectaIcon name="play" size={28} color="#FFFFFF" /></View> : null}
        {fullscreen ? (
          <View
            ref={progressBarRef}
            onLayout={event => {
              const width = event.nativeEvent.layout.width;
              setProgressWidth(width);
              progressBarRef.current?.measureInWindow?.((x) => setProgressLeft(x));
            }}
            {...progressPan.panHandlers}
            style={{ position: 'absolute', left: 18, right: 18, bottom: Math.max(safeInsets.bottom, 8) + 72, height: 22, justifyContent: 'center', zIndex: 9 }}
            accessibilityRole="adjustable"
            accessibilityLabel="Progresso do vídeo"
          >
            <View style={{ height: 3, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.38)', overflow: 'hidden' }}>
              <View style={{ width: ((scrubProgress ?? progress) * 100) + '%', height: 3, backgroundColor: '#0A66F0', borderRadius: 3 }} />
            </View>
            <View pointerEvents="none" style={{ position: 'absolute', left: ((scrubProgress ?? progress) * 100) + '%', marginLeft: -5, width: 10, height: 10, borderRadius: 5, backgroundColor: '#0A66F0', borderWidth: 1, borderColor: '#FFFFFF' }} />
          </View>
        ) : null}
        {fullscreen ? (
          <Pressable onPress={toggleMuted} accessibilityRole="button" accessibilityLabel={muted ? 'Ativar som original' : 'Silenciar som original'} hitSlop={12} style={{ position: 'absolute', right: 18, top: Math.max(safeInsets.top, 12) + 68, width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.48)', zIndex: 10 }}>
            <KonectaIcon name="volume" size={18} color="#FFFFFF" />
            {muted ? <View style={{ position: 'absolute', width: 22, height: 2, backgroundColor: '#FFFFFF', transform: [{ rotate: '-45deg' }] }} /> : null}
          </Pressable>
        ) : null}
        {fullscreen && hasMusic ? (
          <View pointerEvents="none" style={{ position: 'absolute', left: 58, right: 70, bottom: Math.max(safeInsets.bottom, 8) + 112, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 14, backgroundColor: 'rgba(0,0,0,0.46)' }}>
            <Text numberOfLines={1} style={{ color: '#FFFFFF', fontSize: 11, fontWeight: '800' }}>♫ {musicLabel}{musicArtist ? ' · ' + musicArtist : ''}</Text>
          </View>
        ) : null}
      </Pressable>
      {!hideControls ? (
      <View style={fullscreen ? { position: 'absolute', left: 0, right: 0, bottom: 16, height: 46, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 18, backgroundColor: 'rgba(0,0,0,0.48)', borderRadius: 24, marginHorizontal: 14 } : { height: 46, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 14, backgroundColor: '#101828' }}>
        <Pressable onPress={togglePlayback} hitSlop={10} accessibilityRole="button" accessibilityLabel={playing ? 'Pausar vídeo' : 'Reproduzir vídeo'}><KonectaIcon name={playing ? 'pause' : 'play'} size={20} color="#FFFFFF" /></Pressable>
        <Pressable onPress={() => seekBy(-10)} hitSlop={10} accessibilityRole="button" accessibilityLabel="Recuar 10 segundos" style={{paddingHorizontal:12,paddingVertical:7,borderRadius:16,backgroundColor:'rgba(255,255,255,0.14)'}}><Text style={{color:'#FFFFFF',fontSize:12,fontWeight:'900'}}>↶ 10s</Text></Pressable>
        <Pressable onPress={() => seekBy(10)} hitSlop={10} accessibilityRole="button" accessibilityLabel="Avançar 10 segundos" style={{paddingHorizontal:12,paddingVertical:7,borderRadius:16,backgroundColor:'rgba(255,255,255,0.14)'}}><Text style={{color:'#FFFFFF',fontSize:12,fontWeight:'900'}}>10s ↷</Text></Pressable>
        <Pressable onPress={toggleMuted} hitSlop={10} style={{paddingHorizontal:8}} accessibilityRole="button" accessibilityLabel={muted ? 'Ativar áudio original' : 'Silenciar áudio original'}><KonectaIcon name="volume" size={20} color="#FFFFFF" /></Pressable>
      </View>
      ) : null}
    </View>
  );
}

// KONECTA Reels: seekable progress, sound toggle and track attribution.
