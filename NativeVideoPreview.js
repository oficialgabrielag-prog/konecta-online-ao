import React, { useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { VideoView, useVideoPlayer } from 'expo-video';
import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import KonectaIcon from './NativeIcon';

const BLUE = '#1877F2';

export function NativeMediaSlider({ value = 0, min = 0, max = 1, onChange, disabled = false }) {
  const [width, setWidth] = useState(1);
  const safeMax = Math.max(min + 0.001, max);
  const pct = Math.max(0, Math.min(1, (value - min) / (safeMax - min)));
  const update = event => {
    if (disabled) return;
    const x = Math.max(0, Math.min(width, event.nativeEvent.locationX || 0));
    onChange?.(min + (x / Math.max(1, width)) * (safeMax - min));
  };
  return (
    <View
      onLayout={event => setWidth(Math.max(1, event.nativeEvent.layout.width))}
      onStartShouldSetResponder={() => !disabled}
      onMoveShouldSetResponder={() => !disabled}
      onResponderGrant={update}
      onResponderMove={update}
      style={[sliderStyles.track, disabled && { opacity: 0.4 }]}
      accessibilityRole="adjustable"
      accessibilityValue={{ min, max, now: value }}
    >
      <View style={[sliderStyles.fill, { width: (pct * 100) + '%' }]} />
      <View style={[sliderStyles.thumb, { left: (pct * 100) + '%' }]} />
    </View>
  );
}

const sliderStyles = StyleSheet.create({
  track: { height: 28, justifyContent: 'center', marginVertical: 2 },
  fill: { height: 5, borderRadius: 4, backgroundColor: BLUE },
  thumb: { position: 'absolute', width: 16, height: 16, borderRadius: 8, marginLeft: -8, backgroundColor: BLUE, borderWidth: 2, borderColor: '#FFFFFF', elevation: 2 },
});

function formatTime(ms) {
  const total = Math.max(0, Math.floor(ms / 1000));
  return Math.floor(total / 60) + ':' + String(total % 60).padStart(2, '0');
}

export default function NativeVideoPreview({
  visible,
  videoUri,
  videoDurationMs = 0,
  musicTrack,
  initialVideoStartMs = 0,
  initialVideoEndMs = 0,
  initialMusicStartMs = 0,
  initialMusicEndMs = 0,
  initialVideoVolume = 0.8,
  initialMusicVolume = 0.8,
  onCancel,
  onConfirm,
}) {
  const duration = Math.max(1000, Number(videoDurationMs || 30000));
  const musicDuration = Math.max(1000, Number(musicTrack?.duration_ms || 180000));
  const [videoStart, setVideoStart] = useState(Math.max(0, initialVideoStartMs));
  const [videoEnd, setVideoEnd] = useState(Math.min(duration, initialVideoEndMs > 0 ? initialVideoEndMs : duration));
  const [musicStart, setMusicStart] = useState(Math.max(0, initialMusicStartMs));
  const [musicEnd, setMusicEnd] = useState(Math.min(musicDuration, initialMusicEndMs > 0 ? initialMusicEndMs : musicDuration));
  const [videoVolume, setVideoVolume] = useState(initialVideoVolume);
  const [musicVolume, setMusicVolume] = useState(initialMusicVolume);
  const [playing, setPlaying] = useState(false);
  const player = useVideoPlayer(videoUri || null, instance => {
    instance.loop = false;
    instance.muted = false;
    instance.volume = initialVideoVolume;
  });
  const audioPlayer = useAudioPlayer(null, { updateInterval: 250 });
  const audioStatus = useAudioPlayerStatus(audioPlayer);

  useEffect(() => {
    if (!visible || !videoUri) {
      try { player.pause(); audioPlayer.pause(); } catch {}
      setPlaying(false);
      return;
    }
    const start = Math.max(0, videoStart / 1000);
    try {
      player.muted = false;
      player.volume = videoVolume;
      player.loop = false;
      player.seekTo(start);
      if (musicTrack?.audio_url) {
        audioPlayer.replace({ uri: musicTrack.audio_url, name: musicTrack.title || 'KONECTA Music' });
        audioPlayer.volume = musicVolume;
        Promise.resolve(audioPlayer.seekTo(musicStart / 1000)).then(() => {
          if (visible) audioPlayer.play();
        }).catch(() => {});
      } else {
        audioPlayer.pause();
      }
      player.play();
      setPlaying(true);
    } catch {}
    return () => { try { player.pause(); audioPlayer.pause(); } catch {} };
  }, [visible, videoUri, musicTrack?.audio_url]);

  useEffect(() => { try { player.muted = false; player.volume = videoVolume; } catch {} }, [player, videoVolume]);
  useEffect(() => { try { audioPlayer.volume = musicVolume; } catch {} }, [audioPlayer, musicVolume]);

  useEffect(() => {
    const sub = player.addListener('timeUpdate', event => {
      const currentMs = Math.max(0, Number(event.currentTime || 0) * 1000);
      if (videoEnd > videoStart && currentMs >= videoEnd) {
        player.pause();
        audioPlayer.pause();
        player.seekTo(videoStart / 1000);
        if (musicTrack?.audio_url) Promise.resolve(audioPlayer.seekTo(musicStart / 1000)).then(() => audioPlayer.play()).catch(() => {});
        setPlaying(false);
      }
    });
    return () => sub.remove();
  }, [player, audioPlayer, videoStart, videoEnd, musicStart, musicTrack?.audio_url]);

  useEffect(() => {
    if (!visible || !playing || !musicTrack?.audio_url || !audioStatus.playing) return;
    const expected = musicStart / 1000 + Math.max(0, player.currentTime - videoStart / 1000);
    if (Math.abs((audioStatus.currentTime || 0) - expected) > 0.45) {
      Promise.resolve(audioPlayer.seekTo(Math.min(musicEnd / 1000, expected))).catch(() => {});
    }
    if (musicEnd > musicStart && audioStatus.currentTime * 1000 >= musicEnd) {
      Promise.resolve(audioPlayer.seekTo(musicStart / 1000)).then(() => audioPlayer.play()).catch(() => {});
    }
  }, [audioStatus.currentTime, audioStatus.playing, visible, playing, musicTrack?.audio_url, musicStart, musicEnd, videoStart]);

  const togglePlayback = () => {
    const invoke = (target, method, ...args) => {
      const fn = target && target[method];
      if (typeof fn !== 'function') return false;
      try { fn.apply(target, args); return true; } catch (error) { console.warn('[KONECTA preview] '+method+':', error?.message || error); return false; }
    };
    if (playing) {
      invoke(player, 'pause');
      invoke(audioPlayer, 'pause');
      setPlaying(false);
      return;
    }
    const current = Number(player?.currentTime || 0) * 1000;
    if (current < videoStart || current >= videoEnd) invoke(player, 'seekTo', videoStart / 1000);
    const started = invoke(player, 'play');
    if (musicTrack?.audio_url && typeof audioPlayer?.seekTo === 'function' && typeof audioPlayer?.play === 'function') {
      Promise.resolve(audioPlayer.seekTo(musicStart / 1000)).then(() => audioPlayer.play()).catch(error => console.warn('[KONECTA preview] áudio:', error?.message || error));
    }
    setPlaying(started);
  };

  const confirm = () => {
    player.pause();
    audioPlayer.pause();
    onConfirm?.({
      videoStartMs: Math.round(videoStart),
      videoEndMs: Math.round(videoEnd),
      musicStartMs: Math.round(musicStart),
      musicEndMs: Math.round(musicEnd),
      originalVolume: videoVolume,
      musicVolume,
    });
  };

  return (
    <Modal visible={!!visible} animationType="slide" presentationStyle="fullScreen" onRequestClose={onCancel}>
      <View style={styles.screen}>
        <View style={styles.top}>
          <Pressable onPress={onCancel} style={styles.iconButton}><KonectaIcon name="close" size={22} color="#FFFFFF" /></Pressable>
          <Text style={styles.title}>Pré-visualização do vídeo</Text>
          <View style={{ width: 42 }} />
        </View>
        <View style={styles.playerWrap}>
          {videoUri ? <VideoView player={player} style={styles.video} contentFit="contain" nativeControls={false} /> : null}
          <Pressable onPress={togglePlayback} style={styles.playButton}>
            <KonectaIcon name={playing ? 'pause' : 'play'} size={27} color="#FFFFFF" />
          </Pressable>
        </View>
        <ScrollView style={styles.controls} contentContainerStyle={{ paddingBottom: 22 }}>
          <Text style={styles.section}>Áudio original do vídeo · {Math.round(videoVolume * 100)}%</Text>
          <NativeMediaSlider value={videoVolume} onChange={setVideoVolume} />
          {musicTrack?.audio_url ? <>
            <Text style={styles.section}>Música: {musicTrack.title || 'Faixa selecionada'} · {Math.round(musicVolume * 100)}%</Text>
            <NativeMediaSlider value={musicVolume} onChange={setMusicVolume} />
          </> : <Text style={styles.hint}>Sem música selecionada. O som original do vídeo será mantido.</Text>}
          <Text style={styles.section}>Corte do vídeo · {formatTime(videoStart)} – {formatTime(videoEnd)}</Text>
          <Text style={styles.caption}>Início do vídeo</Text>
          <NativeMediaSlider value={videoStart} min={0} max={Math.max(1000, videoEnd - 1000)} onChange={value => setVideoStart(Math.min(value, videoEnd - 1000))} />
          <Text style={styles.caption}>Fim do vídeo</Text>
          <NativeMediaSlider value={videoEnd} min={Math.min(duration, videoStart + 1000)} max={duration} onChange={value => setVideoEnd(Math.max(value, videoStart + 1000))} />
          {musicTrack?.audio_url ? <>
            <Text style={styles.section}>Corte da música · {formatTime(musicStart)} – {formatTime(musicEnd)}</Text>
            <Text style={styles.caption}>Início da música</Text>
            <NativeMediaSlider value={musicStart} min={0} max={Math.max(1000, musicEnd - 1000)} onChange={value => setMusicStart(Math.min(value, musicEnd - 1000))} />
            <Text style={styles.caption}>Fim da música</Text>
            <NativeMediaSlider value={musicEnd} min={Math.min(musicDuration, musicStart + 1000)} max={musicDuration} onChange={value => setMusicEnd(Math.max(value, musicStart + 1000))} />
          </> : null}
          <Text style={styles.hint}>Confirma a pré-visualização para enviar o vídeo para publicação. Os dois volumes são independentes.</Text>
        </ScrollView>
        <View style={styles.footer}>
          <Pressable onPress={onCancel} style={styles.cancel}><Text style={styles.cancelText}>Voltar a editar</Text></Pressable>
          <Pressable onPress={confirm} style={styles.publish}><Text style={styles.publishText}>Publicar</Text></Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F4F7FC' },
  top: { height: 58, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: BLUE },
  iconButton: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center' },
  title: { color: '#FFFFFF', fontSize: 16, fontWeight: '900' },
  playerWrap: { height: 250, backgroundColor: '#05070B', alignItems: 'center', justifyContent: 'center' },
  video: { width: '100%', height: '100%' },
  playButton: { position: 'absolute', width: 58, height: 58, borderRadius: 29, backgroundColor: 'rgba(0,0,0,0.55)', alignItems: 'center', justifyContent: 'center' },
  controls: { flex: 1, paddingHorizontal: 18, paddingTop: 16 },
  section: { color: '#123B83', fontSize: 13, fontWeight: '900', marginTop: 12, marginBottom: 5 },
  caption: { color: '#52647E', fontSize: 11, fontWeight: '700', marginTop: 4 },
  hint: { color: '#66758B', fontSize: 11, lineHeight: 16, marginTop: 13 },
  footer: { flexDirection: 'row', gap: 10, paddingHorizontal: 16, paddingTop: 10, paddingBottom: 18, backgroundColor: '#FFFFFF', borderTopWidth: 1, borderTopColor: '#E3EAF4' },
  cancel: { flex: 1, minHeight: 46, borderRadius: 24, borderWidth: 1, borderColor: '#1877F2', alignItems: 'center', justifyContent: 'center' },
  cancelText: { color: BLUE, fontWeight: '800' },
  publish: { flex: 1, minHeight: 46, borderRadius: 24, backgroundColor: BLUE, alignItems: 'center', justifyContent: 'center' },
  publishText: { color: '#FFFFFF', fontWeight: '900' },
});
