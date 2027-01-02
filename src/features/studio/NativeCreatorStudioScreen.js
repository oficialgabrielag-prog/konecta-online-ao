import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Alert, DeviceEventEmitter, Image as NativeImage, Pressable, RefreshControl, ScrollView, StatusBar, StyleSheet, TextInput, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { CameraView, useCameraPermissions, useMicrophonePermissions } from 'expo-camera';
import { buildCloudinaryVideoDeliveryUrl } from '../../domains/videoStudio/videoExporter';
import { VideoView, useVideoPlayer } from 'expo-video';
import {
  ArrowLeft, BarChart3, Camera, Check, ChevronRight, Clapperboard, FlipHorizontal,
  Image as ImageIcon, ListVideo, Music2, Play, RefreshCw, Search, Upload, Video, X,
  Volume1, Volume2, VolumeX, Settings, Scan, Sparkles, Timer, Zap
} from 'lucide-react-native';
import { Text } from '../../components/native/NativeTypography';
import { theme } from '../../theme/theme';

const VIDEO_CLOUD = process.env.EXPO_PUBLIC_CLOUDINARY_VIDEO_CLOUD_NAME || 'r1m5euoh';
const VIDEO_PRESET = process.env.EXPO_PUBLIC_CLOUDINARY_VIDEO_UPLOAD_PRESET || 'konecta_videos';
const IMAGE_CLOUD = process.env.EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME || 'r1m5euoh';
const IMAGE_PRESET = process.env.EXPO_PUBLIC_CLOUDINARY_IMAGE_UPLOAD_PRESET || 'konecta_imagens';
const MAX_VIDEO_BYTES = 20 * 1024 * 1024;
const MAX_COVER_BYTES = 10 * 1024 * 1024;

function Preview({ uri, volume, startSeconds = 0, endSeconds = 0 }) {
  const player = useVideoPlayer(uri, p => {
    p.loop = false;
    p.volume = volume;
    p.timeUpdateEventInterval = 0.25;
    p.play();
  });
  useEffect(() => {
    try {
      player.volume = volume;
      player.timeUpdateEventInterval = 0.25;
    } catch {}
    let looping = false;
    const statusSub = player.addListener('statusChange', event => {
      if (event.status === 'readyToPlay') {
        Promise.resolve(player.seekTo(Math.max(0, startSeconds))).then(() => player.play()).catch(() => {});
      }
    });
    const timeSub = player.addListener('timeUpdate', event => {
      const boundary = endSeconds > startSeconds ? endSeconds : Number(player.duration || 0);
      if (!looping && boundary > 0 && Number(event.currentTime || 0) >= boundary - 0.2) {
        looping = true;
        Promise.resolve(player.seekTo(Math.max(0, startSeconds)))
          .then(() => player.play())
          .catch(() => {})
          .finally(() => { setTimeout(() => { looping = false; }, 250); });
      }
    });
    return () => { statusSub.remove(); timeSub.remove(); };
  }, [player, volume, startSeconds, endSeconds]);
  return <VideoView player={player} style={styles.previewVideo} contentFit="contain" nativeControls />;
}

function Tab({ active, icon: Icon, label, onPress }) {
  return (
    <Pressable onPress={onPress} style={[styles.tab, active && styles.tabActive]}>
      <Icon size={15} color={active ? '#fff' : theme.colors.muted} />
      <Text style={[styles.tabText, active && styles.tabTextActive]}>{label}</Text>
    </Pressable>
  );
}

function Tool({ icon: Icon, title, detail, onPress }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.toolRow, pressed && styles.pressed]}>
      <View style={styles.toolIcon}><Icon size={20} color={theme.colors.primary} /></View>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={styles.toolTitle}>{title}</Text>
        <Text style={styles.toolDetail}>{detail}</Text>
      </View>
      <ChevronRight size={18} color="#9AA7B7" />
    </Pressable>
  );
}

function Stepper({ label, value, suffix = 's', onMinus, onPlus, disabled }) {
  return (
    <View style={styles.stepperRow}>
      <Text style={styles.stepperLabel}>{label}</Text>
      <View style={styles.stepperControls}>
        <Pressable disabled={disabled} onPress={onMinus} style={[styles.stepButton, disabled && styles.disabled]}><Text style={styles.stepButtonText}>−</Text></Pressable>
        <Text style={styles.stepValue}>{value}{suffix}</Text>
        <Pressable disabled={disabled} onPress={onPlus} style={[styles.stepButton, disabled && styles.disabled]}><Text style={styles.stepButtonText}>+</Text></Pressable>
      </View>
    </View>
  );
}

function VolumeControl({ label, value, onChange, icon: Icon = Volume2 }) {
  const percentage = Math.round(Math.max(0, Math.min(1, Number(value) || 0)) * 100);
  return (
    <View style={styles.volumeBlock}>
      <View style={styles.volumeHead}>
        <View style={styles.volumeLabel}><Icon size={16} color={theme.colors.primary} /><Text style={styles.volumeTitle}>{label}</Text></View>
        <Text style={styles.volumePercent}>{percentage}%</Text>
      </View>
      <View style={styles.volumeControls}>
        <Pressable onPress={() => onChange(-0.1)} style={styles.volumeButton}><Text style={styles.volumeButtonText}>−</Text></Pressable>
        <View style={styles.volumeTrack}><View style={[styles.volumeFill, { width: percentage + '%' }]} /></View>
        <Pressable onPress={() => onChange(0.1)} style={styles.volumeButton}><Text style={styles.volumeButtonText}>+</Text></Pressable>
      </View>
    </View>
  );
}

export default function NativeCreatorStudioScreen({
  supabase, userId, setTab, setPickedMedia, musicPlayer, initialAsset,
  pickedMusicTrack, setPickedMusicTrack,
  musicTrimStartMs, setMusicTrimStartMs,
  musicTrimEndMs, setMusicTrimEndMs,
  musicVolume, setMusicVolume
}) {
  const [themeMode, setThemeMode] = useState('light');
  useEffect(() => { const sub = DeviceEventEmitter.addListener('konecta:theme-change', event => setThemeMode(event?.mode === 'dark' ? 'dark' : 'light')); return () => sub.remove(); }, []);
  const styles = useMemo(() => createStudioStyles(), [themeMode]);
  const [section, setSection] = useState('camera');
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const [microphonePermission, requestMicrophonePermission] = useMicrophonePermissions();
  const cameraRef = useRef(null);
  const recordingStartedAtRef = useRef(0);
  const countdownActiveRef = useRef(false);
  const countdownCancelledRef = useRef(false);
  const [cameraReady, setCameraReady] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [captureMode, setCaptureMode] = useState('video');
  const [cameraTimerSeconds, setCameraTimerSeconds] = useState(0);
  const [countdownSeconds, setCountdownSeconds] = useState(null);
  const [torchEnabled, setTorchEnabled] = useState(false);
  const [cameraZoom, setCameraZoom] = useState(0);
  const [videoFilter, setVideoFilter] = useState('original');
  const [imageFilter, setImageFilter] = useState('original');
  const [imageAutoEnhance, setImageAutoEnhance] = useState(false);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [asset, setAsset] = useState(null);
  const [coverAsset, setCoverAsset] = useState(null);
  const [caption, setCaption] = useState('');
  const [trimStart, setTrimStart] = useState(0);
  const [trimEnd, setTrimEnd] = useState(0);
  const [originalVolume, setOriginalVolume] = useState(0.8);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [facing, setFacing] = useState('back');
  const [tracks, setTracks] = useState([]);
  const [tracksLoading, setTracksLoading] = useState(false);
  const [musicSearch, setMusicSearch] = useState('');
  const [trackError, setTrackError] = useState('');
  const musicReturnSectionRef = useRef('edit');

  useEffect(() => {
    if (!initialAsset?.uri) return;
    const selected = { ...initialAsset, kind: initialAsset.kind === 'video' ? 'video' : 'image' };
    setAsset(selected);
    setVideoFilter('original');
    if (selected.kind === 'image') { setImageFilter('original'); setImageAutoEnhance(false); }
    setCoverAsset(null);
    setCaption('');
    setTrimStart(0);
    setTrimEnd(selected.kind === 'video' ? Math.max(0, Math.round(Number(selected.duration || 0) / 1000)) : 0);
    setSection('edit');
  }, [initialAsset?.uri, initialAsset?.kind]);

  const load = useCallback(async (quiet = false) => {
    if (!userId) { setItems([]); setLoading(false); return; }
    if (!quiet) setLoading(true);
    setError('');
    try {
      const { data, error: queryError } = await supabase.from('videos')
        .select('id,post_id,author_id,video_url,thumbnail_url,created_at,status')
        .eq('author_id', userId)
        .order('created_at', { ascending: false })
        .limit(100);
      if (queryError) throw queryError;
      const videos = Array.isArray(data) ? data : [];
      const postIds = [...new Set(videos.map(video => video.post_id).filter(Boolean))];
      let postBodies = {};
      if (postIds.length) {
        const postResult = await supabase.from('posts').select('id,body').in('id', postIds);
        if (postResult.error) throw postResult.error;
        postBodies = Object.fromEntries((postResult.data || []).map(post => [String(post.id), post.body || '']));
      }
      setItems(videos.map(video => ({ ...video, caption: postBodies[String(video.post_id)] || '' })));
    } catch (e) {
      setError(e?.message || 'Não foi possível carregar os teus vídeos.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [supabase, userId]);

  useEffect(() => { void load(); }, [load]);

  const loadMusic = useCallback(async () => {
    setTracksLoading(true);
    setTrackError('');
    try {
      const { data, error: queryError } = await supabase.from('music_tracks')
        .select('id,title,artist,album,audio_url,cover_url,duration_ms,duration,status,rights_confirmed')
        .eq('status', 'published')
        .eq('rights_confirmed', true)
        .order('title', { ascending: true })
        .limit(40);
      if (queryError) throw queryError;
      setTracks(Array.isArray(data) ? data : []);
    } catch (e) {
      setTracks([]);
      setTrackError(e?.message || 'Não foi possível carregar a biblioteca musical.');
    } finally { setTracksLoading(false); }
  }, [supabase]);

  const stats = useMemo(() => ({
    total: items.length,
    published: items.filter(item => ['published', 'approved'].includes(String(item.status || '').toLowerCase())).length,
    pending: items.filter(item => ['review', 'pending'].includes(String(item.status || '').toLowerCase())).length
  }), [items]);

  useEffect(() => {
    if (!isRecording) { setRecordingSeconds(0); return; }
    const started = Date.now();
    const id = setInterval(() => setRecordingSeconds(Math.floor((Date.now() - started) / 1000)), 250);
    return () => clearInterval(id);
  }, [isRecording]);

  const runCameraCountdown = async () => {
    if (cameraTimerSeconds <= 0) return true;
    if (countdownActiveRef.current) return false;
    countdownActiveRef.current = true;
    countdownCancelledRef.current = false;
    try {
      for (let remaining = cameraTimerSeconds; remaining > 0; remaining -= 1) {
        if (countdownCancelledRef.current) return false;
        setCountdownSeconds(remaining);
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
      return !countdownCancelledRef.current;
    } finally {
      countdownActiveRef.current = false;
      setCountdownSeconds(null);
    }
  };

  const cancelCameraCountdown = () => {
    if (!countdownActiveRef.current) return;
    countdownCancelledRef.current = true;
    setCountdownSeconds(null);
  };

  const cycleCameraTimer = () => {
    if (isRecording || countdownActiveRef.current) return;
    setCameraTimerSeconds(current => current === 0 ? 3 : current === 3 ? 10 : 0);
  };

  const openEmbeddedCamera = async () => {
    try {
      const cameraResult = cameraPermission?.granted ? cameraPermission : await requestCameraPermission();
      if (!cameraResult?.granted) {
        Alert.alert('Permissão necessária', 'Autoriza a câmara para gravares diretamente no KONECTA Studio.');
        return;
      }
      setCameraReady(false);
      setTorchEnabled(false);
      setCameraZoom(0);
      setCaptureMode('video');
      setSection('camera-live');
    } catch (e) {
      Alert.alert('Câmara', e?.message || 'Não foi possível abrir a câmara dentro do Studio.');
    }
  };

  const startEmbeddedRecording = async () => {
    if (!cameraRef.current || !cameraReady || isRecording || countdownActiveRef.current) return;
    const microphoneResult = microphonePermission?.granted ? microphonePermission : await requestMicrophonePermission();
    if (!microphoneResult?.granted) {
      Alert.alert('Permissão necessária', 'Autoriza o microfone para gravar vídeos com som.');
      return;
    }
    const countdownFinished = await runCameraCountdown();
    if (!countdownFinished || !cameraRef.current || !cameraReady || isRecording) return;
    recordingStartedAtRef.current = Date.now();
    if (pickedMusicTrack?.audio_url && musicPlayer) {
      try {
        musicPlayer.pause?.();
        musicPlayer.replace?.({ uri: pickedMusicTrack.audio_url, name: [pickedMusicTrack.title, pickedMusicTrack.artist].filter(Boolean).join(' — ') || 'KONECTA Music' });
        musicPlayer.volume = Number(musicVolume ?? 0.8);
        const musicStart = Math.max(0, Number(musicTrimStartMs || 0));
        if (musicStart > 0) void musicPlayer.seekTo(musicStart / 1000);
        musicPlayer.play?.();
      } catch (musicError) { console.warn('KONECTA Studio music start:', musicError?.message || musicError); }
    }
    setIsRecording(true);
    try {
      cameraRef.current.recordAsync({ maxDuration: 600, maxFileSize: MAX_VIDEO_BYTES })
        .then(result => {
          if (!result?.uri) return;
          const duration = Math.max(1000, Date.now() - recordingStartedAtRef.current);
          const selected = {
            uri: result.uri,
            kind: 'video',
            fileName: 'konecta-studio-video.mp4',
            mimeType: 'video/mp4',
            duration,
            fileSize: null
          };
          setAsset(selected);
          setCoverAsset(null);
          setTrimStart(0);
          setTrimEnd(Math.max(1, Math.round(duration / 1000)));
          setCaption('');
          setSection('edit');
        })
        .catch(e => Alert.alert('Gravação', e?.message || 'Não foi possível concluir a gravação.'))
        .finally(() => { setIsRecording(false); try { musicPlayer?.pause?.(); } catch {} });
    } catch (e) {
      setIsRecording(false);
      try { musicPlayer?.pause?.(); } catch {}
      Alert.alert('Gravação', e?.message || 'Não foi possível iniciar a gravação.');
    }
  };

  const takeEmbeddedPhoto = async () => {
    if (!cameraRef.current || !cameraReady || isRecording || countdownActiveRef.current) return;
    const countdownFinished = await runCameraCountdown();
    if (!countdownFinished || !cameraRef.current || !cameraReady || isRecording) return;
    try {
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.92, skipProcessing: false });
      if (!photo?.uri) return;
      setAsset({ ...photo, kind: 'image', fileName: 'konecta-studio-photo.jpg', mimeType: 'image/jpeg' });
      setImageFilter('original'); setImageAutoEnhance(false);
      setCoverAsset(null); setCaption(''); setSection('edit');
    } catch (e) { Alert.alert('Fotografia', e?.message || 'Não foi possível captar a fotografia.'); }
  };

  const stopEmbeddedRecording = () => {
    if (!isRecording) return;
    try { cameraRef.current?.stopRecording(); }
    catch (e) { Alert.alert('Gravação', e?.message || 'Não foi possível parar a gravação.'); }
    finally { try { musicPlayer?.pause?.(); } catch {} }
  };

  const chooseVideo = async (fromCamera) => {
    if (fromCamera) { await openEmbeddedCamera(); return; }
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('Permissão necessária', fromCamera ? 'Autoriza a câmara para gravares um vídeo.' : 'Autoriza a galeria para escolheres um vídeo.');
        return;
      }
      const options = { mediaTypes: ['videos'], allowsEditing: false, quality: 0.65, videoMaxDuration: 600 };
      const result = await ImagePicker.launchImageLibraryAsync(options);
      if (result.canceled || !result.assets?.[0]) return;
      const selected = result.assets[0];
      if (selected.fileSize && selected.fileSize > MAX_VIDEO_BYTES) {
        Alert.alert('Vídeo demasiado grande', 'O limite de envio é 20 MB. Escolhe um vídeo mais leve.');
        return;
      }
      const durationSeconds = Math.max(0, Math.round(Number(selected.duration || 0) / 1000));
      setAsset({ ...selected, kind: 'video' });
      setCoverAsset(null);
      setTrimStart(0);
      setTrimEnd(durationSeconds);
      setCaption('');
      setVideoFilter('original');
      setSection('edit');
    } catch (e) {
      Alert.alert('Galeria', e?.message || 'Não foi possível abrir a galeria.');
    }
  };

  const chooseCameraMedia = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('Permissão necessária', 'Autoriza o acesso à galeria para escolheres uma fotografia ou vídeo.');
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images', 'videos'],
        allowsEditing: false,
        quality: 0.85,
        videoMaxDuration: 600
      });
      if (result.canceled || !result.assets?.[0]) return;
      const selected = result.assets[0];
      const isVideo = selected.type === 'video' || String(selected.mimeType || '').startsWith('video/');
      const limit = isVideo ? MAX_VIDEO_BYTES : MAX_COVER_BYTES;
      if (selected.fileSize && selected.fileSize > limit) {
        Alert.alert(isVideo ? 'Vídeo demasiado grande' : 'Imagem demasiado grande',
          isVideo ? 'O limite de envio é 20 MB. Escolhe um vídeo mais leve.' : 'O limite de envio é 10 MB.');
        return;
      }
      setAsset({ ...selected, kind: isVideo ? 'video' : 'image' });
      setCoverAsset(null);
      setCaption('');
      setTrimStart(0);
      setTrimEnd(isVideo ? Math.max(0, Math.round(Number(selected.duration || 0) / 1000)) : 0);
      setVideoFilter('original');
      setImageFilter('original');
      setImageAutoEnhance(false);
      setSection('edit');
    } catch (e) {
      Alert.alert('Galeria', e?.message || 'Não foi possível abrir a galeria.');
    }
  };

  const chooseImage = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('Permissão necessária', 'Autoriza o acesso à galeria para escolheres uma imagem.');
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: false, quality: 0.85 });
      if (result.canceled || !result.assets?.[0]) return;
      const selected = result.assets[0];
      if (selected.fileSize && selected.fileSize > MAX_COVER_BYTES) {
        Alert.alert('Imagem demasiado grande', 'O limite de envio é 10 MB.');
        return;
      }
      setAsset({ ...selected, kind: 'image' });
      setImageFilter('original'); setImageAutoEnhance(false);
      setCoverAsset(null);
      setCaption('');
      setSection('edit');
    } catch (e) {
      Alert.alert('Galeria', e?.message || 'Não foi possível abrir a galeria.');
    }
  };

  const chooseCover = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('Permissão necessária', 'Autoriza o acesso à galeria para escolheres uma capa.');
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [9, 16], quality: 0.85 });
      if (result.canceled || !result.assets?.[0]) return;
      const selected = result.assets[0];
      if (selected.fileSize && selected.fileSize > MAX_COVER_BYTES) {
        Alert.alert('Imagem demasiado grande', 'A capa deve ter no máximo 10 MB.');
        return;
      }
      setCoverAsset(selected);
    } catch (e) {
      Alert.alert('Capa', e?.message || 'Não foi possível escolher a capa.');
    }
  };

  const uploadToCloudinary = (file, kind) => new Promise((resolve, reject) => {
    const isVideo = kind === 'video';
    const cloud = isVideo ? VIDEO_CLOUD : IMAGE_CLOUD;
    const preset = isVideo ? VIDEO_PRESET : IMAGE_PRESET;
    const resource = isVideo ? 'video' : 'image';
    const endpoint = 'https://api.cloudinary.com/v1_1/' + cloud + '/' + resource + '/upload';
    const uri = String(file?.uri || '');
    if (!uri) { reject(new Error('O ficheiro selecionado não tem um caminho válido.')); return; }
    const form = new FormData();
    const fallbackName = isVideo ? 'konecta-video.mp4' : 'konecta-capa.jpg';
    const filename = file.fileName || fallbackName;
    const mimeType = file.mimeType || (isVideo ? 'video/mp4' : 'image/jpeg');
    form.append('file', { uri, name: filename, type: mimeType });
    form.append('upload_preset', preset);
    form.append('folder', isVideo ? 'konecta/videos' : 'konecta/video-covers');
    form.append('tags', 'konecta,' + (isVideo ? 'video' : 'video-cover') + ',user_' + userId);
    const xhr = new XMLHttpRequest();
    xhr.open('POST', endpoint);
    xhr.timeout = isVideo ? 180000 : 120000;
    xhr.upload.onprogress = event => {
      if (event.lengthComputable) {
        const base = isVideo ? 4 : 88;
        const span = isVideo ? 82 : 8;
        setProgress(Math.min(isVideo ? 88 : 97, base + Math.round((event.loaded / event.total) * span)));
      }
    };
    xhr.onload = () => {
      let payload = {};
      try { payload = JSON.parse(xhr.responseText || '{}'); } catch {}
      if (xhr.status >= 200 && xhr.status < 300 && payload.secure_url && payload.public_id) {
        resolve({ url: payload.secure_url, publicId: payload.public_id });
      } else reject(new Error(payload?.error?.message || 'O Cloudinary recusou o ficheiro (HTTP ' + xhr.status + ').'));
    };
    xhr.onerror = () => reject(new Error('Falha de rede durante o envio.'));
    xhr.ontimeout = () => reject(new Error('O envio demorou demasiado. Tenta novamente.'));
    xhr.onabort = () => reject(new Error('O envio foi cancelado.'));
    xhr.send(form);
  });

  const selectMusic = async (track) => {
    if (!track?.id || !track?.audio_url) {
      Alert.alert('Música', 'Esta faixa não está disponível para reprodução.');
      return;
    }
    const duration = Math.max(1000, Number(track.duration_ms || (track.duration ? track.duration * 1000 : 180000)));
    setPickedMusicTrack?.(track);
    setMusicTrimStartMs?.(0);
    setMusicTrimEndMs?.(duration);
    setMusicVolume?.(0.8);
    try {
      musicPlayer?.pause?.();
      musicPlayer?.replace?.({ uri: track.audio_url, name: [track.title, track.artist].filter(Boolean).join(' — ') || 'KONECTA Music' });
      musicPlayer.volume = 0.8;
      musicPlayer.play?.();
    } catch {}
    setSection(musicReturnSectionRef.current === 'camera-live' ? 'camera-live' : 'edit');
  };

  const previewMusic = async () => {
    if (!pickedMusicTrack?.audio_url || !musicPlayer) return;
    try {
      musicPlayer.pause?.();
      musicPlayer.replace({ uri: pickedMusicTrack.audio_url, name: pickedMusicTrack.title || 'KONECTA Music' });
      musicPlayer.volume = Number(musicVolume ?? 0.8);
      const start = Math.max(0, Number(musicTrimStartMs || 0));
      if (start > 0) await musicPlayer.seekTo(start / 1000);
      musicPlayer.play();
    } catch (e) { Alert.alert('Pré-visualização', e?.message || 'Não foi possível reproduzir a música.'); }
  };

  const adjustMusicVolume = (delta) => {
    setMusicVolume?.(current => {
      const next = Math.max(0, Math.min(1, Number(((Number(current) || 0) + delta).toFixed(2))));
      try { if (musicPlayer) musicPlayer.volume = next; } catch {}
      return next;
    });
  };

  const adjustOriginalVolume = (delta) => setOriginalVolume(current => Math.max(0, Math.min(1, Number((current + delta).toFixed(2)))));
  const adjustTrim = (edge, delta) => {
    const duration = Math.max(0, Math.round(Number(asset?.duration || 0) / 1000));
    if (edge === 'start') setTrimStart(current => Math.max(0, Math.min(Math.max(0, trimEnd - 1), current + delta)));
    else setTrimEnd(current => Math.max(trimStart + 1, Math.min(duration || current + delta, current + delta)));
  };

  const uploadVideo = async () => {
    if (!asset?.uri || !userId || uploading) return;
    if (asset.fileSize && asset.fileSize > MAX_VIDEO_BYTES) {
      Alert.alert('Vídeo demasiado grande', 'O limite é 20 MB.');
      return;
    }
    if (!caption.trim()) {
      Alert.alert('Descrição do vídeo', 'Escreve uma legenda antes de publicar.');
      return;
    }
    setUploading(true);
    setProgress(2);
    let postId = null;
    let createdPost = false;
    try {
      const videoUpload = await uploadToCloudinary(asset, 'video');
      const deliveredVideoUrl = buildCloudinaryVideoDeliveryUrl(videoUpload.url, {
        startMs: trimStart * 1000,
        endMs: trimEnd > 0 ? trimEnd * 1000 : 0,
        filter: videoFilter
      });
      const trimmedDuration = trimEnd > trimStart ? (trimEnd - trimStart) * 1000 : Number(asset.duration || 0);
      setProgress(90);
      let coverUrl = null;
      if (coverAsset?.uri) {
        try {
          const coverUpload = await uploadToCloudinary(coverAsset, 'image');
          coverUrl = coverUpload.url;
        } catch (coverError) {
          console.warn('KONECTA Studio cover upload:', coverError?.message || coverError);
          Alert.alert('Capa', 'O vídeo será publicado com a miniatura automática. A capa escolhida não foi enviada.');
        }
      }
      postId = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
        const r = Math.random() * 16 | 0;
        return (c === 'x' ? r : (r & 3 | 8)).toString(16);
      });
      const now = new Date().toISOString();
      const musicStart = Math.max(0, Number(musicTrimStartMs || 0));
      const musicEnd = pickedMusicTrack ? Math.max(musicStart + 1000, Number(musicTrimEndMs || 0)) : null;
      const selectedMusicVolume = Math.max(0, Math.min(1, Number(musicVolume ?? 0.8)));
      const postPayload = {
        id: postId,
        body: caption.trim(),
        author_id: userId,
        status: 'review',
        visibility: 'public',
        created_at: now,
        updated_at: now,
        music_track_id: pickedMusicTrack?.id || null,
        music_start_ms: pickedMusicTrack ? musicStart : 0,
        music_end_ms: pickedMusicTrack ? musicEnd : null,
        music_volume: pickedMusicTrack ? selectedMusicVolume : 1.0
      };
      const { error: postError } = await supabase.from('posts').insert(postPayload);
      if (postError) throw postError;
      createdPost = true;
      const { error: videoError } = await supabase.from('videos').insert({
        post_id: postId,
        author_id: userId,
        video_url: deliveredVideoUrl,
        thumbnail_url: coverUrl || videoUpload.url.replace('/video/upload/', '/video/upload/so_0/').replace(/\.(mp4|mov|webm|m4v|mkv)(\?.*)?$/i, '.jpg'),
        original_file_name: asset.fileName || null,
        mime_type: asset.mimeType || 'video/mp4',
        file_size_bytes: asset.fileSize || null,
        duration_ms: trimmedDuration ? Math.round(trimmedDuration) : null,
        width: asset.width || null,
        height: asset.height || null,
        status: 'review',
        storage_provider: 'cloudinary',
        storage_key: videoUpload.publicId,
        video_start_ms: 0,
        video_end_ms: null,
        original_audio_volume: originalVolume,
        video_volume: originalVolume,
        music_track_id: pickedMusicTrack?.id || null,
        music_url: pickedMusicTrack?.audio_url || null,
        music_title: pickedMusicTrack?.title || null,
        music_start_ms: pickedMusicTrack ? musicStart : 0,
        music_end_ms: pickedMusicTrack ? musicEnd : null,
        music_volume: pickedMusicTrack ? selectedMusicVolume : 0.5
      });
      if (videoError) throw videoError;
      setProgress(100);
      try { musicPlayer?.pause?.(); } catch {}
      setPickedMusicTrack?.(null);
      setAsset(null);
      setCoverAsset(null);
      setCaption('');
      setTrimStart(0);
      setTrimEnd(0);
      setSection('camera');
      await load(true);
      Alert.alert('Vídeo enviado', 'O teu vídeo foi enviado para análise. Será publicado depois da aprovação.');
    } catch (e) {
      if (createdPost && postId) {
        try { await supabase.from('posts').delete().eq('id', postId); } catch {}
      }
      Alert.alert('Não foi possível publicar', e?.message || 'Tenta novamente.');
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  const discardAndExit = () => {
    if (uploading) return;
    Alert.alert('Sair do editor?', 'O vídeo selecionado não será guardado. Não será criado nenhum rascunho.', [
      { text: 'Continuar a editar', style: 'cancel' },
      { text: 'Sair sem guardar', style: 'destructive', onPress: () => {
        setAsset(null);
        setCoverAsset(null);
        setCaption('');
        setPickedMusicTrack?.(null);
        try { musicPlayer?.pause?.(); } catch {}
        setSection('camera');
      }}
    ]);
  };

  const filteredTracks = useMemo(() => {
    const q = musicSearch.trim().toLowerCase();
    return tracks.filter(track => !q || [track.title, track.artist, track.album].some(value => String(value || '').toLowerCase().includes(q)));
  }, [tracks, musicSearch]);

  const openMusic = () => {
    musicReturnSectionRef.current = section;
    setSection('music');
    if (!tracks.length && !tracksLoading) void loadMusic();
  };

  if (section === 'camera-live') {
    const timerLabel = String(Math.floor(recordingSeconds / 60)).padStart(2, '0') + ':' + String(recordingSeconds % 60).padStart(2, '0');
    const filters = [
      { id: 'original', label: 'Original' },
      { id: 'vibrant', label: 'Vibrante' },
      { id: 'soft', label: 'Suave' },
      { id: 'cinema', label: 'Cinema' },
      { id: 'mono', label: 'P&B' },
      { id: 'noir', label: 'Noir' }
    ];
    const timerText = cameraTimerSeconds === 0 ? 'OFF' : cameraTimerSeconds + 's';

    return (
      <View style={styles.cameraScreen}>
        <StatusBar barStyle="light-content" backgroundColor="#05070D" />
        <CameraView
          ref={cameraRef}
          style={styles.cameraPreviewSurface}
          facing={facing}
          mode={captureMode === 'video' ? 'video' : 'picture'}
          videoQuality="1080p"
          videoStabilizationMode="auto"
          enableTorch={torchEnabled && facing === 'back'}
          zoom={cameraZoom}
          onCameraReady={() => setCameraReady(true)}
          onMountError={event => {
            setCameraReady(false);
            setSection('camera');
            Alert.alert('Câmara', event?.message || 'A câmara não ficou disponível.');
          }}
        />

        <View style={styles.studioCameraOverlay}>
          <View style={styles.studioCameraTop}>
            <Pressable
              onPress={() => {
                cancelCameraCountdown();
                setSection('camera');
              }}
              disabled={isRecording}
              style={styles.studioCameraIconButton}
              accessibilityRole="button"
              accessibilityLabel="Fechar câmara"
            >
              <X size={21} color="#FFFFFF" />
            </Pressable>

            <View style={styles.studioCameraQuality}>
              <View style={[styles.studioCameraReadyDot, isRecording && styles.studioCameraReadyDotLive]} />
              <Text style={styles.studioCameraQualityText}>{isRecording ? timerLabel : '1080P'}</Text>
            </View>

            <View style={styles.studioCameraTopActions}>
              <Pressable
                onPress={() => setTorchEnabled(value => !value)}
                disabled={facing !== 'back' || isRecording || countdownSeconds !== null}
                style={[styles.studioCameraIconButton, torchEnabled && styles.studioCameraIconButtonActive, facing !== 'back' && styles.studioCameraControlDisabled]}
                accessibilityRole="button"
                accessibilityLabel={torchEnabled ? 'Desligar luz' : 'Ligar luz'}
              >
                <Zap size={19} color="#FFFFFF" />
              </Pressable>
              <Pressable
                onPress={openMusic}
                disabled={isRecording || countdownSeconds !== null}
                style={styles.studioCameraIconButton}
                accessibilityRole="button"
                accessibilityLabel="Abrir biblioteca musical"
              >
                <Music2 size={19} color="#FFFFFF" />
              </Pressable>
            </View>
          </View>

          <View style={styles.studioCameraMiddle}>
            <View style={styles.studioCameraRail}>
              <Pressable
                onPress={cycleCameraTimer}
                disabled={isRecording || countdownSeconds !== null}
                style={[styles.studioCameraRailButton, countdownSeconds !== null && styles.studioCameraControlDisabled]}
                accessibilityRole="button"
                accessibilityLabel={'Temporizador ' + timerText}
              >
                <Timer size={19} color="#FFFFFF" />
                <Text style={styles.studioCameraRailValue}>{timerText}</Text>
              </Pressable>

              <View style={styles.studioCameraZoom}>
                <Pressable
                  onPress={() => setCameraZoom(value => Math.max(0, Number((value - 0.05).toFixed(2))))}
                  disabled={cameraZoom <= 0 || isRecording || countdownSeconds !== null}
                  style={styles.studioCameraZoomButton}
                  accessibilityLabel="Diminuir zoom"
                >
                  <Text style={styles.studioCameraZoomGlyph}>−</Text>
                </Pressable>
                <View style={styles.studioCameraZoomReadout}>
                  <Text style={styles.studioCameraZoomLabel}>ZOOM</Text>
                  <Text style={styles.studioCameraZoomValue}>{Math.round(cameraZoom * 100)}%</Text>
                </View>
                <Pressable
                  onPress={() => setCameraZoom(value => Math.min(1, Number((value + 0.05).toFixed(2))))}
                  disabled={cameraZoom >= 1 || isRecording || countdownSeconds !== null}
                  style={styles.studioCameraZoomButton}
                  accessibilityLabel="Aumentar zoom"
                >
                  <Text style={styles.studioCameraZoomGlyph}>+</Text>
                </Pressable>
              </View>

              <Text style={styles.studioCameraRailCaption}>CÂMARA</Text>
            </View>
          </View>

          {countdownSeconds !== null ? (
            <View style={styles.studioCameraCountdown}>
              <Text style={styles.studioCameraCountdownNumber}>{countdownSeconds}</Text>
              <Text style={styles.studioCameraCountdownLabel}>PREPARA-TE</Text>
              <Pressable onPress={cancelCameraCountdown} style={styles.studioCameraCancelTimer}>
                <Text style={styles.studioCameraCancelTimerText}>Cancelar</Text>
              </Pressable>
            </View>
          ) : null}

          <View style={styles.studioCameraBottomPanel}>
            {pickedMusicTrack ? (
              <View style={styles.studioCameraMusicBadge}>
                <Music2 size={13} color="#FFFFFF" />
                <Text style={styles.studioCameraMusicText} numberOfLines={1}>{pickedMusicTrack.title}</Text>
                <Pressable
                  onPress={() => {
                    setPickedMusicTrack?.(null);
                    try { musicPlayer?.pause?.(); } catch {}
                  }}
                  disabled={isRecording}
                  accessibilityLabel="Remover música selecionada"
                >
                  <X size={14} color="#FFFFFF" />
                </Pressable>
              </View>
            ) : null}

            <View style={styles.studioCameraLookHeader}>
              <View>
                <Text style={styles.studioCameraLookTitle}>Acabamento</Text>
                <Text style={styles.studioCameraLookHint}>Acabamento para a publicação</Text>
              </View>
              <Sparkles size={17} color="#DCE8FF" />
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.studioCameraFilterRow}>
              {filters.map(item => (
                <Pressable
                  key={item.id}
                  onPress={() => setVideoFilter(item.id)}
                  disabled={isRecording || countdownSeconds !== null}
                  style={[styles.studioCameraFilterChip, videoFilter === item.id && styles.studioCameraFilterChipActive]}
                  accessibilityRole="button"
                  accessibilityState={{ selected: videoFilter === item.id, disabled: isRecording || countdownSeconds !== null }}
                  accessibilityLabel={'Acabamento ' + item.label}
                >
                  <Text style={[styles.studioCameraFilterText, videoFilter === item.id && styles.studioCameraFilterTextActive]}>{item.label}</Text>
                </Pressable>
              ))}
            </ScrollView>

            <View style={styles.studioCameraCaptureRow}>
              <Pressable
                onPress={chooseCameraMedia}
                disabled={isRecording || countdownSeconds !== null}
                style={styles.studioCameraCaptureAction}
                accessibilityRole="button"
                accessibilityLabel="Escolher fotografia ou vídeo da galeria"
              >
                <View style={styles.studioCameraGalleryButton}>
                  <ImageIcon size={22} color="#FFFFFF" />
                </View>
                <Text style={styles.studioCameraActionLabel}>Galeria</Text>
              </Pressable>

              <View style={styles.studioCameraRecordColumn}>
                <Text style={styles.studioCameraRecordHint}>
                  {countdownSeconds !== null ? 'TOCA PARA CANCELAR' : isRecording ? 'A GRAVAR' : captureMode === 'video' ? 'GRAVAR VÍDEO' : 'TIRAR FOTO'}
                </Text>
                <Pressable
                  onPress={
                    countdownSeconds !== null
                      ? cancelCameraCountdown
                      : captureMode === 'video'
                        ? (isRecording ? stopEmbeddedRecording : startEmbeddedRecording)
                        : takeEmbeddedPhoto
                  }
                  disabled={!cameraReady}
                  style={[styles.studioCameraRecordButton, isRecording && styles.studioCameraRecordButtonActive, !cameraReady && styles.studioCameraControlDisabled]}
                  accessibilityRole="button"
                  accessibilityLabel={countdownSeconds !== null ? 'Cancelar temporizador' : isRecording ? 'Parar gravação' : captureMode === 'video' ? 'Começar gravação' : 'Tirar fotografia'}
                >
                  <View style={[
                    styles.studioCameraRecordInner,
                    captureMode === 'photo' && !isRecording && styles.studioCameraRecordPhoto,
                    isRecording && styles.studioCameraRecordInnerActive
                  ]} />
                </Pressable>
              </View>

              <Pressable
                onPress={() => {
                  if (isRecording || countdownSeconds !== null) return;
                  setTorchEnabled(false);
                  setFacing(value => value === 'back' ? 'front' : 'back');
                }}
                disabled={isRecording || countdownSeconds !== null}
                style={styles.studioCameraCaptureAction}
                accessibilityRole="button"
                accessibilityLabel="Trocar câmara frontal e traseira"
              >
                <View style={styles.studioCameraFlipButton}>
                  <FlipHorizontal size={22} color="#FFFFFF" />
                </View>
                <Text style={styles.studioCameraActionLabel}>Virar</Text>
              </Pressable>
            </View>

            <View style={styles.studioCameraModes}>
              <Pressable
                onPress={() => { if (!isRecording && countdownSeconds === null) setCaptureMode('video'); }}
                disabled={isRecording || countdownSeconds !== null}
                style={[styles.studioCameraModeButton, captureMode === 'video' && styles.studioCameraModeButtonActive]}
              >
                <Text style={[styles.studioCameraModeText, captureMode === 'video' && styles.studioCameraModeTextActive]}>VÍDEO</Text>
              </Pressable>
              <Pressable
                onPress={() => { if (!isRecording && countdownSeconds === null) setCaptureMode('photo'); }}
                disabled={isRecording || countdownSeconds !== null}
                style={[styles.studioCameraModeButton, captureMode === 'photo' && styles.studioCameraModeButtonActive]}
              >
                <Text style={[styles.studioCameraModeText, captureMode === 'photo' && styles.studioCameraModeTextActive]}>FOTO</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </View>
    );
  }
  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); void load(true); }} tintColor={theme.colors.primary} />}>
      <View style={styles.header}>
        <View style={styles.brand}><Text style={styles.brandK}>K</Text></View>
        <View style={{ flex: 1 }}><Text style={styles.headerTitle}>Studio</Text><Text style={styles.headerSub}>O teu espaço de vídeo</Text></View>
        <Pressable onPress={() => load(true)} style={styles.refresh} accessibilityLabel="Atualizar vídeos"><RefreshCw size={18} color={theme.colors.primary} /></Pressable>
      </View>

      {section === 'camera' ? <>
        <View style={styles.tabs}>
          <Tab active icon={Camera} label="Criar vídeo" onPress={() => setSection('camera')} />
          <Tab icon={ListVideo} label="Conteúdos" onPress={() => setSection('content')} />
          <Tab icon={BarChart3} label="Resumo" onPress={() => setSection('analytics')} />
        </View>
        <View style={styles.captureIntro}>
          <Text style={styles.eyebrow}>KONECTA STUDIO</Text>
          <Text style={styles.captureTitle}>Dá vida à tua ideia.</Text>
          <Text style={styles.captureCopy}>Grava diretamente nesta câmara ou escolhe um vídeo da galeria. Depois, prepara o corte, o visual, o som e a capa.</Text>
          <View style={styles.captureActions}>
            <Pressable onPress={openEmbeddedCamera} style={({ pressed }) => [styles.recordAction, pressed && styles.pressed]}>
              <View style={styles.recordIcon}><Camera size={21} color="#fff" /></View>
              <View style={{ flex: 1 }}><Text style={styles.recordTitle}>Gravar vídeo</Text><Text style={styles.recordDetail}>Câmara integrada no Studio</Text></View>
              <ChevronRight size={19} color="#fff" />
            </Pressable>
            <Pressable onPress={chooseImage} style={({ pressed }) => [styles.galleryAction, pressed && styles.pressed]}><ImageIcon size={19} color={theme.colors.primary} /><Text style={styles.galleryActionText}>Escolher imagem</Text><ChevronRight size={18} color={theme.colors.primary} /></Pressable>
            <Pressable onPress={() => chooseVideo(false)} style={({ pressed }) => [styles.galleryAction, pressed && styles.pressed]}>
              <ImageIcon size={19} color={theme.colors.primary} /><Text style={styles.galleryActionText}>Escolher da galeria</Text><ChevronRight size={18} color={theme.colors.primary} />
            </Pressable>
          </View>
          <View style={styles.captureFoot}><View style={styles.statusDot} /><Text style={styles.captureFootText}>Vídeos até 20 MB · Envio seguro para Cloudinary</Text></View>
        </View>
        <View style={styles.toolsList}>
          <Tool icon={Music2} title="Biblioteca musical" detail={pickedMusicTrack?.title || 'Escolhe uma faixa autorizada para o teu vídeo'} onPress={openMusic} />
          <Tool icon={FlipHorizontal} title="Câmara" detail="Frontal e traseira durante a gravação" onPress={openEmbeddedCamera} />
        </View>
        <View style={styles.summaryHead}><Text style={styles.summaryTitle}>A tua atividade</Text><Text style={styles.summaryHint}>Dados reais dos teus vídeos</Text></View>
        <View style={styles.metrics}>
          <Metric value={loading ? '—' : stats.total} label="Vídeos" />
          <Metric value={loading ? '—' : stats.published} label="Publicados" />
          <Metric value={loading ? '—' : stats.pending} label="Em análise" />
        </View>
        <Pressable onPress={() => setTab?.('Vídeos')} style={styles.feedLink}><Play size={17} color={theme.colors.primary} /><Text style={styles.feedLinkText}>Ver vídeos na KONECTA</Text><ChevronRight size={18} color={theme.colors.muted} /></Pressable>
        {error ? <Text style={styles.error}>{error}</Text> : null}
      </> : null}

      {section === 'edit' ? <>
        <View style={styles.subHeader}>
          <Pressable onPress={discardAndExit} style={styles.back}><ArrowLeft size={19} color={theme.colors.text} /></Pressable>
          <View style={{ flex: 1 }}><Text style={styles.subTitle}>{asset?.kind === 'image' ? 'Editar fotografia' : 'Editar vídeo'}</Text><Text style={styles.subCopy}>{asset?.kind === 'image' ? 'Confirma a imagem e continua a publicação.' : 'Prepara o conteúdo antes de o enviares.'}</Text></View>
          <Pressable onPress={discardAndExit} style={styles.close}><X size={19} color={theme.colors.muted} /></Pressable>
        </View>
        {asset?.uri && asset.kind === 'image' ? <View style={[styles.previewWrap, { backgroundColor: theme.colors.surfaceSoft, minHeight: 300, alignItems: 'center', justifyContent: 'center' }]}><NativeImage source={{ uri: asset.uri }} resizeMode="contain" style={{ width: '100%', height: 360 }} /></View> : null}
        {asset?.uri && asset.kind === 'image' ? <>
          <View style={styles.editorHeader}><Text style={styles.editorTitle}>Filtros da fotografia</Text><Text style={styles.editorHint}>Escolhe um acabamento. A imagem original continua preservada.</Text></View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.photoLookRow}>
            {[{ id: 'original', label: 'Original' }, { id: 'vibrant', label: 'Vibrante' }, { id: 'warm', label: 'Quente' }, { id: 'cool', label: 'Frio' }, { id: 'mono', label: 'P&B' }, { id: 'noir', label: 'Noir' }].map(option => (
              <Pressable key={option.id} onPress={() => setImageFilter(option.id)} style={[styles.photoLookChip, imageFilter === option.id && styles.photoLookChipActive]}>
                <Text style={[styles.photoLookText, imageFilter === option.id && styles.photoLookTextActive]}>{option.label}</Text>
              </Pressable>
            ))}
          </ScrollView>
          <Pressable onPress={() => setImageAutoEnhance(value => !value)} style={[styles.smartEnhance, imageAutoEnhance && styles.smartEnhanceActive]}>
            <Sparkles size={18} color={imageAutoEnhance ? theme.colors.primary : theme.colors.muted} />
            <View style={{ flex: 1 }}>
              <Text style={styles.smartEnhanceTitle}>Melhoria inteligente da imagem</Text>
              <Text style={styles.smartEnhanceHint}>Ajuste automático de exposição, cor e detalhes pelo Cloudinary.</Text>
            </View>
            <View style={[styles.toggleTrack, imageAutoEnhance && styles.toggleTrackActive]}><View style={[styles.toggleKnob, imageAutoEnhance && styles.toggleKnobActive]} /></View>
          </Pressable>
          <Text style={styles.reviewNote}>O look e a melhoria são aplicados à versão entregue após a publicação. A pré-visualização desta etapa mantém o ficheiro original.</Text>
          <Pressable onPress={() => { setPickedMedia?.({ ...asset, kind: 'image', imageFilter, imageAutoEnhance }); setTab?.('Criar'); }} style={styles.publishButton}><ChevronRight size={18} color="#fff" /><Text style={styles.publishText}>Continuar para a publicação</Text></Pressable>
          <Text style={styles.reviewNote}>A legenda e a publicação continuam no formulário normal. Nenhum rascunho é criado.</Text>
        </> : null}
        {asset?.uri && asset.kind === 'video' ? <View style={styles.previewWrap}><Preview uri={asset.uri} volume={originalVolume} startSeconds={trimStart} endSeconds={trimEnd} /></View> : null}
        {asset?.kind === 'video' ? <><View style={styles.editorHeader}><Text style={styles.editorTitle}>Corte do vídeo</Text><Text style={styles.editorHint}>Define o intervalo que acompanhará a publicação.</Text></View>
        <View style={styles.editPanel}>
          <Stepper label="Início" value={trimStart} onMinus={() => adjustTrim('start', -1)} onPlus={() => adjustTrim('start', 1)} />
          <Stepper label="Fim" value={trimEnd} onMinus={() => adjustTrim('end', -1)} onPlus={() => adjustTrim('end', 1)} />
          <Text style={styles.panelHint}>Duração original: {Math.round(Number(asset?.duration || 0) / 1000)} s · Trecho selecionado: {Math.max(0, trimEnd - trimStart)} s. O feed respeita este intervalo ao reproduzir o vídeo.</Text>
        </View>
        <View style={styles.editorHeader}><Text style={styles.editorTitle}>Visual do vídeo</Text><Text style={styles.editorHint}>O look é processado pelo Cloudinary na versão entregue; a prévia local permanece original.</Text></View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.photoLookRow}>
          {[{ id: 'original', label: 'Original' }, { id: 'vibrant', label: 'Vibrante' }, { id: 'soft', label: 'Suave' }, { id: 'cinema', label: 'Cinema' }, { id: 'mono', label: 'P&B' }, { id: 'noir', label: 'Noir' }].map(option => (
            <Pressable key={option.id} onPress={() => setVideoFilter(option.id)} style={[styles.photoLookChip, videoFilter === option.id && styles.photoLookChipActive]}>
              <Text style={[styles.photoLookText, videoFilter === option.id && styles.photoLookTextActive]}>{option.label}</Text>
            </Pressable>
          ))}
        </ScrollView>
        <View style={styles.editorHeader}><Text style={styles.editorTitle}>Som</Text><Text style={styles.editorHint}>Equilibra o áudio original e a música escolhida.</Text></View>
        <View style={styles.editPanel}>
          <VolumeControl label="Som original" value={originalVolume} onChange={adjustOriginalVolume} icon={originalVolume === 0 ? VolumeX : Volume1} />
          {pickedMusicTrack ? <VolumeControl label="Música" value={Number(musicVolume ?? 0.8)} onChange={adjustMusicVolume} icon={Volume2} /> : null}
          {pickedMusicTrack ? <View style={styles.selectedMusic}><View style={styles.musicDisc}><Music2 size={17} color={theme.colors.primary} /></View><View style={{ flex: 1 }}><Text style={styles.selectedMusicTitle}>{pickedMusicTrack.title}</Text><Text style={styles.selectedMusicArtist}>{pickedMusicTrack.artist || 'Artista KONECTA'}</Text></View><Pressable onPress={previewMusic} style={styles.previewMusicButton}><Play size={15} color="#fff" /></Pressable><Pressable onPress={() => { setPickedMusicTrack?.(null); try { musicPlayer?.pause?.(); } catch {} }} style={styles.removeMusic}><X size={16} color={theme.colors.muted} /></Pressable></View> : null}
          <Pressable onPress={openMusic} style={styles.addMusicButton}><Music2 size={16} color={theme.colors.primary} /><Text style={styles.addMusicText}>{pickedMusicTrack ? 'Trocar música' : 'Adicionar música da biblioteca'}</Text><ChevronRight size={16} color={theme.colors.primary} /></Pressable>
        </View>
        <View style={styles.editorHeader}><Text style={styles.editorTitle}>Capa do vídeo</Text><Text style={styles.editorHint}>Escolhe uma imagem da galeria ou utiliza a miniatura automática.</Text></View>
        <Pressable onPress={chooseCover} style={styles.coverPicker}>
          {coverAsset?.uri ? <NativeImage source={{ uri: coverAsset.uri }} style={styles.coverPreview} /> : <View style={styles.coverPlaceholder}><ImageIcon size={23} color={theme.colors.primary} /></View>}
          <View style={{ flex: 1 }}><Text style={styles.coverTitle}>{coverAsset ? (coverAsset.fileName || 'Capa selecionada') : 'Escolher capa'}</Text><Text style={styles.coverDetail}>{coverAsset ? 'A imagem será enviada juntamente com o vídeo.' : 'Formato vertical recomendado · até 10 MB'}</Text></View>
          <ChevronRight size={18} color={theme.colors.muted} />
        </Pressable>
        <View style={styles.captionHead}><Text style={styles.editorTitle}>Legenda</Text><Text style={styles.charCount}>{caption.length}/2200</Text></View>
        <TextInput value={caption} onChangeText={setCaption} placeholder="Escreve uma legenda para o teu vídeo…" placeholderTextColor="#98A4B3" multiline maxLength={2200} style={styles.captionInput} />
        {uploading ? <View style={styles.progressTrack}><View style={[styles.progressFill, { width: progress + '%' }]} /><Text style={styles.progressText}>A enviar · {progress}%</Text></View> : null}
        <Pressable disabled={uploading} onPress={uploadVideo} style={[styles.publishButton, uploading && styles.disabled]}>
          {uploading ? <ActivityIndicator color="#fff" /> : <><Upload size={18} color="#fff" /><Text style={styles.publishText}>Publicar vídeo</Text></>}
        </Pressable>
        <Text style={styles.reviewNote}>O vídeo será enviado para análise antes de aparecer no feed. Nada é guardado como rascunho.</Text></> : null}
      </> : null}

      {section === 'music' ? <>
        <View style={styles.subHeader}>
          <Pressable onPress={() => setSection(musicReturnSectionRef.current || 'edit')} style={styles.back}><ArrowLeft size={19} color={theme.colors.text} /></Pressable>
          <View style={{ flex: 1 }}><Text style={styles.subTitle}>Biblioteca musical</Text><Text style={styles.subCopy}>Faixas publicadas e autorizadas para utilização.</Text></View>
          <Pressable onPress={loadMusic} style={styles.refresh}><RefreshCw size={17} color={theme.colors.primary} /></Pressable>
        </View>
        <View style={styles.searchBox}><Search size={17} color={theme.colors.muted} /><TextInput value={musicSearch} onChangeText={setMusicSearch} placeholder="Pesquisar faixa ou artista" placeholderTextColor="#98A4B3" style={styles.searchInput} /></View>
        {tracksLoading ? <ActivityIndicator color={theme.colors.primary} style={{ marginTop: 30 }} /> : trackError ? <Text style={styles.error}>{trackError}</Text> : filteredTracks.length ? filteredTracks.map(track => (
          <View key={String(track.id)} style={styles.trackRow}>
            {track.cover_url ? <NativeImage source={{ uri: track.cover_url }} style={styles.trackCover} /> : <View style={styles.trackCoverPlaceholder}><Music2 size={20} color={theme.colors.primary} /></View>}
            <View style={{ flex: 1, minWidth: 0 }}><Text numberOfLines={1} style={styles.trackTitle}>{track.title}</Text><Text numberOfLines={1} style={styles.trackArtist}>{track.artist || 'Artista KONECTA'}</Text></View>
            <Pressable onPress={() => {
              try {
                musicPlayer?.pause?.();
                musicPlayer?.replace?.({ uri: track.audio_url, name: track.title || 'KONECTA Music' });
                musicPlayer.volume = 1;
                musicPlayer.play?.();
              } catch {}
            }} style={styles.trackPlay}><Play size={15} color={theme.colors.primary} /></Pressable>
            <Pressable onPress={() => selectMusic(track)} style={styles.trackUse}><Text style={styles.trackUseText}>Usar</Text></Pressable>
          </View>
        )) : <Text style={styles.empty}>Não encontrámos faixas disponíveis.</Text>}
      </> : null}

      {section === 'content' ? <>
        <View style={styles.tabs}>
          <Tab icon={Camera} label="Criar vídeo" onPress={() => setSection('camera')} />
          <Tab active icon={ListVideo} label="Conteúdos" onPress={() => setSection('content')} />
          <Tab icon={BarChart3} label="Resumo" onPress={() => setSection('analytics')} />
        </View>
        <Text style={styles.summaryTitle}>Os teus vídeos</Text><Text style={styles.summaryHint}>Estado real das publicações associadas à tua conta.</Text>
        {loading ? <ActivityIndicator color={theme.colors.primary} style={{ marginTop: 28 }} /> : items.length ? items.map(item => (
          <View key={String(item.id)} style={styles.contentRow}>
            <View style={styles.contentThumb}>{item.thumbnail_url ? <NativeImage source={{ uri: item.thumbnail_url }} style={styles.contentImage} /> : <Video size={19} color={theme.colors.primary} />}</View>
            <View style={{ flex: 1, minWidth: 0 }}><Text numberOfLines={2} style={styles.contentName}>{item.caption || 'Vídeo sem legenda'}</Text><Text style={styles.contentDate}>{item.created_at ? new Date(item.created_at).toLocaleDateString('pt-AO') : 'Data indisponível'}</Text></View>
            <Text style={[styles.contentStatus, { color: ['published', 'approved'].includes(String(item.status || '').toLowerCase()) ? '#16834A' : String(item.status).toLowerCase() === 'rejected' ? '#C83E4D' : theme.colors.primary }]}>{['published', 'approved'].includes(String(item.status || '').toLowerCase()) ? 'Publicado' : String(item.status).toLowerCase() === 'rejected' ? 'Não aprovado' : 'Em análise'}</Text>
          </View>
        )) : <Text style={styles.empty}>Ainda não publicaste vídeos.</Text>}
        {error ? <Text style={styles.error}>{error}</Text> : null}
      </> : null}

      {section === 'analytics' ? <>
        <View style={styles.tabs}>
          <Tab icon={Camera} label="Criar vídeo" onPress={() => setSection('camera')} />
          <Tab icon={ListVideo} label="Conteúdos" onPress={() => setSection('content')} />
          <Tab active icon={BarChart3} label="Resumo" onPress={() => setSection('analytics')} />
        </View>
        <Text style={styles.summaryTitle}>O teu percurso</Text><Text style={styles.summaryHint}>Indicadores calculados a partir dos teus vídeos.</Text>
        <View style={styles.metrics}>
          <Metric value={loading ? '—' : stats.total} label="Vídeos" />
          <Metric value={loading ? '—' : stats.published} label="Publicados" />
          <Metric value={loading ? '—' : stats.pending} label="Em análise" />
        </View>
        <Text style={styles.disclaimer}>Visualizações, alcance e retenção não são apresentados porque estes indicadores ainda não estão ligados ao Studio.</Text>
      </> : null}
    </ScrollView>
  );
}

function Metric({ value, label }) {
  return <View style={styles.metric}><Text style={styles.metricValue}>{value}</Text><Text style={styles.metricLabel}>{label}</Text></View>;
}

const createStudioStyles = () => StyleSheet.create({
  page: { flex: 1, backgroundColor: theme.colors.surface },
  content: { paddingHorizontal: 17, paddingTop: 10, paddingBottom: 44 },
  pressed: { opacity: 0.76 },
  disabled: { opacity: 0.45 },
  header: { height: 58, flexDirection: 'row', alignItems: 'center', gap: 11, marginBottom: 15 },
  brand: { width: 39, height: 39, borderRadius: 13, backgroundColor: theme.colors.primary, alignItems: 'center', justifyContent: 'center' },
  brandK: { fontSize: 25, fontWeight: '900', color: '#FFFFFF', lineHeight: 29 },
  headerTitle: { fontSize: 18, fontWeight: '900', color: theme.colors.text, letterSpacing: -0.4 },
  headerSub: { fontSize: 10, color: theme.colors.muted, marginTop: 2 },
  refresh: { width: 37, height: 37, borderRadius: 12, backgroundColor: theme.colors.surfaceSoft, alignItems: 'center', justifyContent: 'center' },
  tabs: { flexDirection: 'row', gap: 7, marginBottom: 17 },
  tab: { flex: 1, height: 39, borderRadius: 12, backgroundColor: theme.colors.surfaceSoft, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5 },
  tabActive: { backgroundColor: theme.colors.primary },
  tabText: { fontSize: 9, fontWeight: '800', color: theme.colors.muted },
  tabTextActive: { color: '#FFFFFF' },
  captureIntro: { borderRadius: 23, padding: 20, backgroundColor: theme.colors.surfaceBlue, borderWidth: 1, borderColor: theme.colors.border },
  eyebrow: { fontSize: 9, fontWeight: '900', letterSpacing: 1.4, color: theme.colors.primary, marginBottom: 10 },
  captureTitle: { fontSize: 27, lineHeight: 32, fontWeight: '900', color: theme.colors.text, letterSpacing: -0.9 },
  captureCopy: { fontSize: 11, lineHeight: 18, color: '#596A80', marginTop: 8 },
  captureActions: { gap: 9, marginTop: 21 },
  recordAction: { height: 68, borderRadius: 17, backgroundColor: theme.colors.primary, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 13, gap: 11 },
  recordIcon: { width: 42, height: 42, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.17)', alignItems: 'center', justifyContent: 'center' },
  recordTitle: { fontSize: 13, fontWeight: '900', color: '#FFFFFF' },
  recordDetail: { fontSize: 9, color: '#E1ECFF', marginTop: 3 },
  galleryAction: { height: 49, borderRadius: 15, backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.border, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, gap: 9 },
  galleryActionText: { flex: 1, fontSize: 11, fontWeight: '900', color: theme.colors.primary },
  captureFoot: { flexDirection: 'row', alignItems: 'center', gap: 7, marginTop: 17 },
  statusDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#20B879' },
  captureFootText: { fontSize: 9, color: theme.colors.muted },
  toolsList: { marginTop: 15, borderTopWidth: 1, borderBottomWidth: 1, borderColor: theme.colors.border },
  toolRow: { minHeight: 67, flexDirection: 'row', alignItems: 'center', gap: 11, borderBottomWidth: 1, borderBottomColor: '#F0F3F7' },
  toolIcon: { width: 41, height: 41, borderRadius: 14, backgroundColor: '#EEF4FF', alignItems: 'center', justifyContent: 'center' },
  toolTitle: { fontSize: 11, fontWeight: '900', color: theme.colors.text },
  toolDetail: { fontSize: 9, color: theme.colors.muted, marginTop: 3 },
  summaryHead: { marginTop: 23, marginBottom: 11 },
  summaryTitle: { fontSize: 16, fontWeight: '900', color: theme.colors.text, letterSpacing: -0.3 },
  summaryHint: { fontSize: 10, color: theme.colors.muted, marginTop: 4, marginBottom: 10 },
  metrics: { flexDirection: 'row', borderWidth: 1, borderColor: theme.colors.border, borderRadius: 16, paddingVertical: 14, marginBottom: 17 },
  metric: { flex: 1, alignItems: 'center', borderRightWidth: 1, borderRightColor: theme.colors.border },
  metricValue: { fontSize: 22, fontWeight: '900', color: theme.colors.text },
  metricLabel: { fontSize: 9, color: theme.colors.muted, marginTop: 4 },
  feedLink: { height: 51, flexDirection: 'row', alignItems: 'center', gap: 10, borderTopWidth: 1, borderBottomWidth: 1, borderColor: theme.colors.border },
  feedLinkText: { flex: 1, fontSize: 12, fontWeight: '800', color: theme.colors.text },
  error: { fontSize: 10, color: '#B4233A', marginTop: 12 },
  subHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 14 },
  back: { width: 37, height: 37, borderRadius: 12, backgroundColor: theme.colors.surfaceSoft, alignItems: 'center', justifyContent: 'center' },
  subTitle: { fontSize: 17, fontWeight: '900', color: theme.colors.text },
  subCopy: { fontSize: 10, color: theme.colors.muted, marginTop: 2 },
  close: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  cameraScreen: { flex: 1, minHeight: 0, backgroundColor: '#000000', overflow: 'hidden' },
  cameraOverlay: { ...StyleSheet.absoluteFillObject, justifyContent: 'space-between', paddingTop: 28, paddingBottom: 16, paddingHorizontal: 20 },
  cameraTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  cameraGlassButton: { width: 46, height: 46, borderRadius: 25, backgroundColor: 'rgba(24,35,46,0.34)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.35)', alignItems: 'center', justifyContent: 'center' },
  cameraFlashButton: { width: 94, height: 62, borderRadius: 34 },
  cameraGlassActive: { backgroundColor: 'rgba(8,102,255,0.72)' },
  cameraTopRight: { flexDirection: 'row', alignItems: 'center', gap: 6, padding: 4, borderRadius: 28, backgroundColor: 'rgba(24,35,46,0.24)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.24)' },
  cameraStatusPill: { flex: 1, maxWidth: 190, minHeight: 42, borderRadius: 24, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: 'rgba(12,20,30,0.72)' },
  cameraStatusText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700', letterSpacing: 0.2 },
  cameraMiddle: { flex: 1, justifyContent: 'center', alignItems: 'flex-end' },
  cameraSideTools: { position: 'absolute', right: 0, top: '42%', gap: 14, alignItems: 'center' },
  cameraRoundAction: { width: 46, height: 46, borderRadius: 24, backgroundColor: 'rgba(0,0,0,0.32)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.32)', alignItems: 'center', justifyContent: 'center' },
  exposureControl: { position: 'absolute', left: '39%', top: '49%', width: 150, height: 150, alignItems: 'center', justifyContent: 'center', flexDirection: 'row' },
  exposureStem: { width: 1, height: 48, backgroundColor: 'rgba(255,255,255,0.5)' },
  exposureDial: { width: 104, height: 104, borderRadius: 55, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.55)', alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 10 },
  exposureSun: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center' },
  exposureSunCore: { width: 15, height: 15, borderRadius: 9, backgroundColor: theme.colors.surface },
  exposureMinus: { width: 23, height: 2, backgroundColor: theme.colors.surface },
  cameraTimerHint: { position: 'absolute', right: 65, top: '46%', padding: 10, borderRadius: 12, backgroundColor: 'rgba(0,0,0,0.65)' },
  cameraTimerHintText: { color: '#FFFFFF', fontSize: 11, fontWeight: '700' },
  cameraBottomArea: { gap: 14, paddingBottom: 4 },
  cameraFilters: { alignItems: 'flex-end', gap: 14, paddingHorizontal: 8, paddingBottom: 2 },
  cameraFilterItem: { alignItems: 'center', width: 62, gap: 5 },
  cameraFilterThumb: { width: 58, height: 58, borderRadius: 14, padding: 2, borderWidth: 2, borderColor: 'transparent', backgroundColor: 'rgba(255,255,255,0.16)' },
  cameraFilterThumbActive: { borderColor: '#FFFFFF' },
  cameraFilterSample: { flex: 1, borderRadius: 9, backgroundColor: 'rgba(255,255,255,0.10)' },
  cameraFilterMono: { backgroundColor: '#9299A0' },
  cameraFilterWarm: { backgroundColor: '#D7A36F' },
  cameraFilterSoft: { backgroundColor: '#A9C9D9' },
  cameraFilterCool: { backgroundColor: '#719EBB' },
  cameraFilterVivid: { backgroundColor: '#4D9D83' },
  cameraFilterLabel: { color: '#FFFFFF', fontSize: 12, fontWeight: '600' },
  cameraFilterLabelActive: { fontWeight: '900' },
  cameraControls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 22, paddingTop: 2 },
  cameraGalleryThumb: { width: 76, height: 76, borderRadius: 40, backgroundColor: 'rgba(20,30,42,0.55)', borderWidth: 3, borderColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  cameraEffectsButton: { width: 68, alignItems: 'center', justifyContent: 'center', gap: 5 },
  cameraEffectsCircle: { width: 64, height: 64, borderRadius: 33, backgroundColor: 'rgba(20,30,42,0.58)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.28)', alignItems: 'center', justifyContent: 'center' },
  cameraEffectsLabel: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  cameraRecordColumn: { alignItems: 'center', justifyContent: 'center' },
  cameraRecordOuter: { width: 94, height: 94, borderRadius: 48, borderWidth: 7, borderColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.14)' },
  cameraRecordOuterActive: { borderColor: '#F04452' },
  cameraRecordInner: { width: 70, height: 70, borderRadius: 38, backgroundColor: '#F32638' },
  cameraRecordInnerActive: { width: 32, height: 32, borderRadius: 8 },
  cameraPhotoInner: { backgroundColor: theme.colors.surface, borderRadius: 19 },
  cameraSwitchButton: { width: 76, height: 76, borderRadius: 40, backgroundColor: 'rgba(20,30,42,0.58)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)', alignItems: 'center', justifyContent: 'center' },
  cameraSwitchScan: { position: 'absolute', right: 15, bottom: 14 },
  cameraModes: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', paddingHorizontal: 28, paddingTop: 6 },
  cameraModeText: { color: 'rgba(255,255,255,0.58)', fontSize: 15, fontWeight: '700', letterSpacing: 1.2 },
  cameraModeInactive: { color: 'rgba(255,255,255,0.42)', fontSize: 14, fontWeight: '600', letterSpacing: 1.1 },
  cameraModeSelected: { color: '#FFFFFF', fontWeight: '900' },
  cameraModeUnderline: { width: 28, height: 4, borderRadius: 3, backgroundColor: theme.colors.surface, alignSelf: 'center', marginTop: 5 },
  cameraOverlay: { ...StyleSheet.absoluteFillObject, justifyContent: 'space-between', paddingTop: 28, paddingBottom: 24, paddingHorizontal: 18 },
  cameraTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  cameraGlassButton: { width: 46, height: 46, borderRadius: 24, backgroundColor: 'rgba(20,30,42,0.38)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.35)', alignItems: 'center', justifyContent: 'center' },
  cameraGlassActive: { backgroundColor: 'rgba(8,102,255,0.72)' },
  cameraTopRight: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  cameraStatusPill: { flex: 1, maxWidth: 190, minHeight: 40, borderRadius: 22, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: 'rgba(20,30,42,0.68)' },
  cameraStatusText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700', letterSpacing: 0.2 },
  cameraMiddle: { flex: 1, justifyContent: 'center', alignItems: 'flex-end' },
  cameraSideTools: { gap: 13, alignItems: 'center' },
  cameraRoundAction: { width: 52, height: 52, borderRadius: 26, backgroundColor: 'rgba(20,30,42,0.36)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.32)', alignItems: 'center', justifyContent: 'center' },
  cameraTimerHint: { position: 'absolute', right: 62, top: '46%', padding: 10, borderRadius: 12, backgroundColor: 'rgba(0,0,0,0.65)' },
  cameraTimerHintText: { color: '#FFFFFF', fontSize: 11, fontWeight: '700' },
  cameraBottomArea: { gap: 12, paddingBottom: 6 },
  cameraMusicBadge: { alignSelf: 'center', maxWidth: 220, minHeight: 28, borderRadius: 15, paddingHorizontal: 11, flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(8,102,255,0.78)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.35)' },
  cameraMusicBadgeText: { color: '#FFFFFF', fontSize: 10, fontWeight: '800', maxWidth: 180 },
  cameraFilters: { alignItems: 'flex-end', gap: 14, paddingHorizontal: 8, paddingBottom: 2 },
  cameraFilterItem: { alignItems: 'center', width: 62, gap: 5 },
  cameraFilterThumb: { width: 54, height: 54, borderRadius: 13, padding: 2, borderWidth: 2, borderColor: 'transparent', backgroundColor: 'rgba(255,255,255,0.16)' },
  cameraFilterThumbActive: { borderColor: '#FFFFFF' },
  cameraFilterSample: { flex: 1, borderRadius: 9, backgroundColor: 'rgba(182,210,230,0.75)' },
  cameraFilterMono: { backgroundColor: '#9299A0' },
  cameraFilterWarm: { backgroundColor: '#D7A36F' },
  cameraFilterCool: { backgroundColor: '#719EBB' },
  cameraFilterVivid: { backgroundColor: '#4D9D83' },
  cameraFilterLabel: { color: '#FFFFFF', fontSize: 11, fontWeight: '600' },
  cameraFilterLabelActive: { fontWeight: '900' },
  cameraZoomRow: { flexDirection: 'row', justifyContent: 'center', gap: 13, paddingVertical: 3 },
  cameraZoomButton: { minWidth: 38, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(15,25,35,0.42)' },
  cameraZoomActive: { backgroundColor: 'rgba(255,255,255,0.88)' },
  cameraZoomText: { color: '#FFFFFF', fontSize: 11, fontWeight: '800' },
  cameraZoomTextActive: { color: '#17202A' },
  cameraControls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 28, paddingTop: 3 },
  cameraGalleryThumb: { width: 58, height: 58, borderRadius: 15, backgroundColor: 'rgba(20,30,42,0.55)', borderWidth: 2, borderColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  cameraRecordColumn: { alignItems: 'center', gap: 8 },
  cameraRecordOuter: { width: 88, height: 88, borderRadius: 44, borderWidth: 6, borderColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.15)' },
  cameraRecordOuterActive: { borderColor: '#F04452' },
  cameraRecordInner: { width: 66, height: 66, borderRadius: 33, backgroundColor: '#F32638' },
  cameraRecordInnerActive: { width: 30, height: 30, borderRadius: 7 },
  cameraPhotoInner: { backgroundColor: theme.colors.surface, borderRadius: 18 },
  cameraModes: { flexDirection: 'row', alignItems: 'center', gap: 22 },
  cameraModeText: { color: 'rgba(255,255,255,0.62)', fontSize: 12, fontWeight: '700' },
  cameraModeSelected: { color: '#FFFFFF', fontWeight: '900' },
  cameraEffectsButton: { width: 60, alignItems: 'center', justifyContent: 'center', gap: 5 },
  cameraEffectsLabel: { color: '#FFFFFF', fontSize: 11, fontWeight: '700' },
  cameraOverlay: { ...StyleSheet.absoluteFillObject, justifyContent: 'space-between', paddingTop: 18, paddingBottom: 18, paddingHorizontal: 16 },
  cameraTop: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  cameraIconButton: { width: 44, height: 44, borderRadius: 15, backgroundColor: 'rgba(8,11,18,0.66)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.22)', alignItems: 'center', justifyContent: 'center' },
  cameraIconButtonActive: { backgroundColor: theme.colors.primary, borderColor: theme.colors.primary },
  cameraIconText: { color: '#FFFFFF', fontSize: 19 },
  cameraTitleBlock: { flex: 1, paddingLeft: 3 },
  cameraTitle: { color: '#FFFFFF', fontSize: 15, fontWeight: '900', letterSpacing: -0.25 },
  cameraSubtitle: { color: '#E0E8F5', fontSize: 10, marginTop: 3 },
  cameraCenterRail: { flex: 1, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', paddingTop: 18 },
  cameraReadyPill: { flexDirection: 'row', alignItems: 'center', gap: 7, paddingHorizontal: 11, paddingVertical: 8, borderRadius: 18, backgroundColor: 'rgba(8,11,18,0.58)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.14)' },
  cameraReadyDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#2ED18A' },
  cameraReadyDotLive: { backgroundColor: '#F04452' },
  cameraReadyText: { color: '#FFFFFF', fontSize: 8, fontWeight: '900', letterSpacing: 0.8 },
  cameraSideTools: { alignItems: 'center', gap: 7, padding: 7, borderRadius: 20, backgroundColor: 'rgba(8,11,18,0.55)' },
  cameraSideButton: { width: 34, height: 34, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.17)', alignItems: 'center', justifyContent: 'center' },
  cameraSideGlyph: { color: '#FFFFFF', fontSize: 21, fontWeight: '700', lineHeight: 24 },
  cameraSideValue: { color: '#FFFFFF', fontSize: 9, fontWeight: '900', minWidth: 32, textAlign: 'center' },
  cameraBottomPanel: { paddingHorizontal: 12, paddingTop: 13, paddingBottom: 10, borderRadius: 24, backgroundColor: 'rgba(8,11,18,0.76)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.13)' },
  cameraBottomActions: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  cameraQuickAction: { width: 62, alignItems: 'center', justifyContent: 'center', gap: 7, paddingVertical: 9 },
  cameraQuickLabel: { color: '#E7EDF7', fontSize: 9, fontWeight: '800' },
  cameraRecordColumn: { alignItems: 'center', gap: 7 },
  recordTimer: { color: '#FFFFFF', fontSize: 9, fontWeight: '900', letterSpacing: 1 },
  recordButton: { width: 78, height: 78, borderRadius: 39, borderWidth: 5, borderColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.12)' },
  recordButtonActive: { borderColor: '#FFB7BE' },
  recordButtonInner: { width: 56, height: 56, borderRadius: 28, backgroundColor: '#F04452' },
  recordButtonInnerActive: { width: 28, height: 28, borderRadius: 7, backgroundColor: '#F04452' },
  recordHint: { color: '#E6EDF7', fontSize: 9, textAlign: 'center' },
  cameraBottomMeta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 13, paddingTop: 10, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.12)' },
  cameraMetaText: { color: '#AEBBCD', fontSize: 7, fontWeight: '900', letterSpacing: 0.55 },
  cameraMetaDivider: { width: 3, height: 3, borderRadius: 2, backgroundColor: '#64748B' },
  filterRow: { flexDirection: 'row', gap: 8, marginTop: 3, marginBottom: 8 },
  photoLookRow: { flexDirection: 'row', gap: 8, paddingVertical: 2, paddingBottom: 8 },
  photoLookChip: { minWidth: 78, height: 40, paddingHorizontal: 12, borderRadius: 12, borderWidth: 1, borderColor: theme.colors.border, backgroundColor: theme.colors.surfaceSoft, alignItems: 'center', justifyContent: 'center' },
  photoLookChipActive: { borderColor: theme.colors.primary, backgroundColor: '#EAF2FF' },
  photoLookText: { color: theme.colors.muted, fontSize: 10, fontWeight: '800' },
  photoLookTextActive: { color: theme.colors.primary },
  smartEnhance: { minHeight: 64, flexDirection: 'row', alignItems: 'center', gap: 11, paddingHorizontal: 12, paddingVertical: 10, borderRadius: 15, borderWidth: 1, borderColor: theme.colors.border, backgroundColor: theme.colors.surface, marginTop: 8 },
  smartEnhanceActive: { borderColor: '#B7D1FF', backgroundColor: theme.colors.surfaceBlue },
  smartEnhanceTitle: { fontSize: 11, fontWeight: '900', color: theme.colors.text },
  smartEnhanceHint: { fontSize: 9, lineHeight: 14, color: theme.colors.muted, marginTop: 3 },
  toggleTrack: { width: 38, height: 22, borderRadius: 12, padding: 3, backgroundColor: '#CBD5E1', justifyContent: 'center' },
  toggleTrackActive: { backgroundColor: theme.colors.primary, alignItems: 'flex-end' },
  toggleKnob: { width: 16, height: 16, borderRadius: 9, backgroundColor: theme.colors.surface },
  toggleKnobActive: { backgroundColor: theme.colors.surface },
  filterOption: { flex: 1, minHeight: 42, borderRadius: 12, backgroundColor: theme.colors.surfaceSoft, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 7, borderWidth: 1, borderColor: theme.colors.border },
  filterOptionActive: { backgroundColor: '#EAF2FF', borderColor: theme.colors.primary },
  filterOptionText: { color: theme.colors.muted, fontSize: 9, fontWeight: '800' },
  filterOptionTextActive: { color: theme.colors.primary },
  previewWrap: { height: 355, backgroundColor: '#0D1522', borderRadius: 19, overflow: 'hidden' },
  previewVideo: { width: '100%', height: '100%' },
  editorHeader: { marginTop: 18, marginBottom: 9 },
  editorTitle: { fontSize: 13, fontWeight: '900', color: theme.colors.text },
  editorHint: { fontSize: 10, color: theme.colors.muted, marginTop: 4 },
  editPanel: { borderWidth: 1, borderColor: theme.colors.border, borderRadius: 16, paddingHorizontal: 13, paddingVertical: 7, marginBottom: 4 },
  stepperRow: { height: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: '#F0F3F7' },
  stepperLabel: { fontSize: 11, fontWeight: '800', color: theme.colors.text },
  stepperControls: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  stepButton: { width: 28, height: 28, borderRadius: 9, backgroundColor: '#EEF4FF', alignItems: 'center', justifyContent: 'center' },
  stepButtonText: { fontSize: 18, fontWeight: '700', color: theme.colors.primary },
  stepValue: { minWidth: 34, textAlign: 'center', fontSize: 11, fontWeight: '900', color: theme.colors.text },
  panelHint: { fontSize: 9, lineHeight: 15, color: theme.colors.muted, paddingTop: 9, paddingBottom: 6 },
  volumeBlock: { paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#F0F3F7' },
  volumeHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  volumeLabel: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  volumeTitle: { fontSize: 10, fontWeight: '800', color: theme.colors.text },
  volumePercent: { fontSize: 10, fontWeight: '900', color: theme.colors.primary },
  volumeControls: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 8 },
  volumeButton: { width: 27, height: 27, borderRadius: 9, backgroundColor: '#EEF4FF', alignItems: 'center', justifyContent: 'center' },
  volumeButtonText: { fontSize: 16, fontWeight: '700', color: theme.colors.primary },
  volumeTrack: { flex: 1, height: 5, borderRadius: 3, backgroundColor: '#EAF0F7', overflow: 'hidden' },
  volumeFill: { height: 5, borderRadius: 3, backgroundColor: theme.colors.primary },
  selectedMusic: { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 9, borderBottomWidth: 1, borderBottomColor: '#F0F3F7' },
  musicDisc: { width: 35, height: 35, borderRadius: 12, backgroundColor: '#EEF4FF', alignItems: 'center', justifyContent: 'center' },
  selectedMusicTitle: { fontSize: 10, fontWeight: '900', color: theme.colors.text },
  selectedMusicArtist: { fontSize: 9, color: theme.colors.muted, marginTop: 3 },
  previewMusicButton: { width: 30, height: 30, borderRadius: 10, backgroundColor: theme.colors.primary, alignItems: 'center', justifyContent: 'center' },
  removeMusic: { width: 28, height: 28, alignItems: 'center', justifyContent: 'center' },
  addMusicButton: { minHeight: 42, flexDirection: 'row', alignItems: 'center', gap: 8 },
  addMusicText: { flex: 1, fontSize: 10, fontWeight: '800', color: theme.colors.primary },
  coverPicker: { minHeight: 76, flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1, borderColor: theme.colors.border, borderRadius: 15, padding: 10 },
  coverPreview: { width: 43, height: 56, borderRadius: 8 },
  coverPlaceholder: { width: 43, height: 56, borderRadius: 8, backgroundColor: '#EEF4FF', alignItems: 'center', justifyContent: 'center' },
  coverTitle: { fontSize: 11, fontWeight: '900', color: theme.colors.text },
  coverDetail: { fontSize: 9, color: theme.colors.muted, marginTop: 4 },
  captionHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 18, marginBottom: 8 },
  captionInput: { minHeight: 96, maxHeight: 150, borderWidth: 1, borderColor: theme.colors.border, borderRadius: 15, padding: 13, fontSize: 12, color: theme.colors.text, textAlignVertical: 'top' },
  charCount: { fontSize: 9, color: theme.colors.muted },
  progressTrack: { height: 32, backgroundColor: '#EDF3FC', borderRadius: 10, marginTop: 14, overflow: 'hidden', justifyContent: 'center' },
  progressFill: { position: 'absolute', left: 0, top: 0, bottom: 0, backgroundColor: '#D6E5FF' },
  progressText: { fontSize: 10, fontWeight: '800', color: theme.colors.primary, textAlign: 'center' },
  publishButton: { height: 52, backgroundColor: theme.colors.primary, borderRadius: 15, marginTop: 15, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 9 },
  publishText: { fontSize: 13, fontWeight: '900', color: '#FFFFFF' },
  reviewNote: { fontSize: 9, color: theme.colors.muted, textAlign: 'center', lineHeight: 15, marginTop: 9 },
  searchBox: { height: 43, borderRadius: 13, backgroundColor: theme.colors.surfaceSoft, flexDirection: 'row', alignItems: 'center', gap: 9, paddingHorizontal: 12, marginBottom: 8 },
  searchInput: { flex: 1, fontSize: 11, color: theme.colors.text },
  trackRow: { minHeight: 65, flexDirection: 'row', alignItems: 'center', gap: 9, borderBottomWidth: 1, borderBottomColor: theme.colors.border },
  trackCover: { width: 42, height: 42, borderRadius: 10 },
  trackCoverPlaceholder: { width: 42, height: 42, borderRadius: 10, backgroundColor: '#EEF4FF', alignItems: 'center', justifyContent: 'center' },
  trackTitle: { fontSize: 10, fontWeight: '900', color: theme.colors.text },
  trackArtist: { fontSize: 9, color: theme.colors.muted, marginTop: 3 },
  trackPlay: { width: 31, height: 31, borderRadius: 11, backgroundColor: '#EEF4FF', alignItems: 'center', justifyContent: 'center' },
  trackUse: { height: 31, paddingHorizontal: 11, borderRadius: 10, backgroundColor: theme.colors.primary, alignItems: 'center', justifyContent: 'center' },
  trackUseText: { fontSize: 9, fontWeight: '900', color: '#FFFFFF' },
  empty: { fontSize: 11, color: theme.colors.muted, textAlign: 'center', marginTop: 25 },
  contentRow: { minHeight: 72, flexDirection: 'row', alignItems: 'center', gap: 10, borderBottomWidth: 1, borderBottomColor: theme.colors.border },
  contentThumb: { width: 43, height: 56, borderRadius: 9, backgroundColor: '#EEF4FF', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  contentImage: { width: '100%', height: '100%' },
  contentName: { fontSize: 10, fontWeight: '800', color: theme.colors.text },
  contentDate: { fontSize: 9, color: theme.colors.muted, marginTop: 4 },
  contentStatus: { fontSize: 9, fontWeight: '900', marginLeft: 4 },
  disclaimer: { fontSize: 10, lineHeight: 17, color: theme.colors.muted, marginTop: 12 },

  // Final camera composition: full-bleed preview, compact controls, real capture actions.
  studioCameraOverlay: { ...StyleSheet.absoluteFillObject, zIndex: 2, width: '100%', height: '100%', justifyContent: 'space-between', paddingTop: 12, paddingBottom: 10, paddingHorizontal: 12 },
  studioCameraTop: { width: '100%', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  studioCameraIconButton: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(8,13,23,0.58)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.23)' },
  studioCameraIconButtonActive: { backgroundColor: 'rgba(8,102,255,0.86)', borderColor: 'rgba(255,255,255,0.55)' },
  studioCameraControlDisabled: { opacity: 0.38 },
  studioCameraTopActions: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  studioCameraQuality: { flex: 1, minWidth: 0, maxWidth: 112, height: 36, borderRadius: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, backgroundColor: 'rgba(8,13,23,0.58)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.20)' },
  studioCameraReadyDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#35D39A' },
  studioCameraReadyDotLive: { backgroundColor: '#FF4058' },
  studioCameraQualityText: { color: '#FFFFFF', fontSize: 10, fontWeight: '900', letterSpacing: 0.6, fontVariant: ['tabular-nums'] },
  studioCameraMiddle: { flex: 1, width: '100%', justifyContent: 'center', alignItems: 'flex-end' },
  studioCameraRail: { alignItems: 'center', gap: 10, padding: 7, borderRadius: 23, backgroundColor: 'rgba(8,13,23,0.48)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.17)' },
  studioCameraRailButton: { width: 47, minHeight: 48, alignItems: 'center', justifyContent: 'center', gap: 3 },
  studioCameraRailValue: { color: '#FFFFFF', fontSize: 9, fontWeight: '900' },
  studioCameraRailCaption: { color: 'rgba(255,255,255,0.66)', fontSize: 7, fontWeight: '900', letterSpacing: 0.6 },
  studioCameraZoom: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  studioCameraZoomButton: { width: 25, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.14)' },
  studioCameraZoomGlyph: { color: '#FFFFFF', fontSize: 18, fontWeight: '700' },
  studioCameraZoomReadout: { minWidth: 33, alignItems: 'center', gap: 2 },
  studioCameraZoomLabel: { color: 'rgba(255,255,255,0.65)', fontSize: 6, fontWeight: '900', letterSpacing: 0.5 },
  studioCameraZoomValue: { color: '#FFFFFF', fontSize: 9, fontWeight: '900', fontVariant: ['tabular-nums'] },
  studioCameraCountdown: { position: 'absolute', zIndex: 5, top: '35%', left: 0, right: 0, alignItems: 'center', justifyContent: 'center' },
  studioCameraCountdownNumber: { color: '#FFFFFF', fontSize: 96, lineHeight: 108, fontWeight: '900', textShadowColor: 'rgba(0,0,0,0.5)', textShadowRadius: 16, textShadowOffset: { width: 0, height: 3 } },
  studioCameraCountdownLabel: { color: '#FFFFFF', fontSize: 10, fontWeight: '900', letterSpacing: 2, marginTop: 2 },
  studioCameraCancelTimer: { marginTop: 12, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 18, backgroundColor: 'rgba(8,13,23,0.65)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.25)' },
  studioCameraCancelTimerText: { color: '#FFFFFF', fontSize: 10, fontWeight: '800' },
  studioCameraBottomPanel: { width: '100%', gap: 8, paddingHorizontal: 11, paddingTop: 10, paddingBottom: 9, borderRadius: 22, backgroundColor: 'rgba(7,12,22,0.82)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.20)' },
  studioCameraMusicBadge: { alignSelf: 'center', maxWidth: 235, minHeight: 28, flexDirection: 'row', alignItems: 'center', gap: 7, paddingHorizontal: 10, borderRadius: 16, backgroundColor: 'rgba(8,102,255,0.88)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.32)' },
  studioCameraMusicText: { maxWidth: 175, color: '#FFFFFF', fontSize: 10, fontWeight: '800' },
  studioCameraLookHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  studioCameraLookTitle: { color: '#FFFFFF', fontSize: 11, fontWeight: '900' },
  studioCameraLookHint: { color: 'rgba(255,255,255,0.59)', fontSize: 8, marginTop: 2 },
  studioCameraFilterRow: { flexDirection: 'row', alignItems: 'center', gap: 7, paddingRight: 4 },
  studioCameraFilterChip: { minHeight: 32, paddingHorizontal: 11, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.10)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)' },
  studioCameraFilterChipActive: { backgroundColor: 'rgba(255,255,255,0.96)', borderColor: '#FFFFFF' },
  studioCameraFilterText: { color: 'rgba(255,255,255,0.84)', fontSize: 9, fontWeight: '800' },
  studioCameraFilterTextActive: { color: '#111827', fontWeight: '900' },
  studioCameraCaptureRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 6, paddingTop: 1 },
  studioCameraCaptureAction: { width: 62, alignItems: 'center', justifyContent: 'center', gap: 5 },
  studioCameraGalleryButton: { width: 46, height: 46, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.11)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.38)' },
  studioCameraFlipButton: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.11)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.38)' },
  studioCameraActionLabel: { color: 'rgba(255,255,255,0.85)', fontSize: 8, fontWeight: '800' },
  studioCameraRecordColumn: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 5 },
  studioCameraRecordHint: { color: 'rgba(255,255,255,0.76)', fontSize: 8, fontWeight: '900', letterSpacing: 0.8 },
  studioCameraRecordButton: { width: 76, height: 76, borderRadius: 38, borderWidth: 5, borderColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.15)' },
  studioCameraRecordButtonActive: { borderColor: '#FFB6C3' },
  studioCameraRecordInner: { width: 56, height: 56, borderRadius: 28, backgroundColor: '#FE2C55' },
  studioCameraRecordInnerActive: { width: 27, height: 27, borderRadius: 7, backgroundColor: '#FE2C55' },
  studioCameraRecordPhoto: { backgroundColor: theme.colors.surface },
  studioCameraModes: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8, paddingTop: 2 },
  studioCameraModeButton: { minWidth: 82, minHeight: 30, paddingHorizontal: 16, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.08)' },
  studioCameraModeButtonActive: { backgroundColor: 'rgba(255,255,255,0.20)' },
  studioCameraModeText: { color: 'rgba(255,255,255,0.58)', fontSize: 9, fontWeight: '800', letterSpacing: 1 },
  studioCameraModeTextActive: { color: '#FFFFFF', fontWeight: '900' },

  // KONECTA Studio 2027: restrained glass controls over the real CameraView.
  cameraScreen: { flex: 1, width: '100%', height: '100%', minHeight: 0, alignSelf: 'stretch', position: 'relative', backgroundColor: '#05070D', overflow: 'hidden' },
  cameraPreviewSurface: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, width: '100%', height: '100%', zIndex: 0 },
  cameraOverlay: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, zIndex: 2, justifyContent: 'space-between', paddingTop: 18, paddingBottom: 18, paddingHorizontal: 14 },
  cameraTop: { width: '100%', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 7 },
  cameraFlashButton: { width: 40, height: 40, borderRadius: 20, flexShrink: 0 },
  cameraTopRight: { flexDirection: 'row', alignItems: 'center', gap: 5, flexShrink: 0, padding: 4, borderRadius: 24, backgroundColor: 'rgba(10,16,28,0.30)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)' },
  cameraGlassButton: { width: 35, height: 35, borderRadius: 18, backgroundColor: 'rgba(10,16,28,0.34)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.24)', alignItems: 'center', justifyContent: 'center' },
  cameraGlassActive: { backgroundColor: 'rgba(8,102,255,0.88)', borderColor: 'rgba(255,255,255,0.55)' },
  cameraStatusPill: { flex: 1, minWidth: 0, maxWidth: 148, height: 36, minHeight: 36, borderRadius: 20, paddingHorizontal: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: 'rgba(10,16,28,0.48)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.20)' },
  cameraStatusText: { color: '#FFFFFF', fontSize: 10, fontWeight: '800', letterSpacing: 0, flexShrink: 1 },
  cameraMiddle: { flex: 1, width: '100%', justifyContent: 'center', alignItems: 'flex-end' },
  cameraSideTools: { position: 'absolute', right: 0, top: '42%', gap: 10, alignItems: 'center' },
  cameraRoundAction: { width: 43, height: 43, borderRadius: 22, backgroundColor: 'rgba(10,16,28,0.38)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.24)', alignItems: 'center', justifyContent: 'center' },
  cameraBottomArea: { width: '100%', gap: 10, paddingHorizontal: 13, paddingTop: 13, paddingBottom: 12, borderRadius: 25, backgroundColor: 'rgba(7,12,22,0.66)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.17)' },
  cameraMusicBadge: { alignSelf: 'center', maxWidth: 230, minHeight: 27, borderRadius: 15, paddingHorizontal: 11, flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(8,102,255,0.88)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.35)' },
  cameraMusicBadgeText: { color: '#FFFFFF', fontSize: 10, fontWeight: '800', maxWidth: 190 },
  cameraFilterHint: { color: 'rgba(255,255,255,0.66)', fontSize: 8, fontWeight: '800', letterSpacing: 1.1, paddingLeft: 2 },
  cameraFilters: { alignItems: 'center', gap: 12, paddingHorizontal: 1, paddingBottom: 1 },
  cameraFilterItem: { alignItems: 'center', width: 50, gap: 5 },
  cameraFilterThumb: { width: 42, height: 42, borderRadius: 21, padding: 2, borderWidth: 2, borderColor: 'transparent', backgroundColor: 'rgba(255,255,255,0.16)', overflow: 'hidden' },
  cameraFilterThumbActive: { borderColor: '#FFFFFF' },
  cameraFilterSample: { flex: 1, borderRadius: 18, backgroundColor: 'rgba(182,210,230,0.82)' },
  cameraFilterLabel: { color: 'rgba(255,255,255,0.72)', fontSize: 9, fontWeight: '700' },
  cameraFilterLabelActive: { color: '#FFFFFF', fontWeight: '900' },
  cameraControls: { width: '100%', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 1, paddingTop: 3 },
  cameraGalleryThumb: { width: 48, height: 48, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.10)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.45)', alignItems: 'center', justifyContent: 'center' },
  cameraEffectsButton: { width: 54, alignItems: 'center', justifyContent: 'center', gap: 4 },
  cameraEffectsCircle: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.10)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.30)', alignItems: 'center', justifyContent: 'center' },
  cameraEffectsLabel: { color: 'rgba(255,255,255,0.86)', fontSize: 9, fontWeight: '800' },
  cameraRecordColumn: { alignItems: 'center', gap: 5 },
  cameraRecordOuter: { width: 76, height: 76, borderRadius: 38, borderWidth: 4, borderColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.10)' },
  cameraRecordOuterActive: { borderColor: '#FFB6C3' },
  cameraRecordInner: { width: 58, height: 58, borderRadius: 29, backgroundColor: theme.colors.surface },
  cameraRecordInnerActive: { width: 27, height: 27, borderRadius: 7, backgroundColor: '#FE2C55' },
  cameraPhotoInner: { backgroundColor: theme.colors.surface, borderRadius: 18 },
  cameraSwitchButton: { width: 48, height: 48, borderRadius: 24, backgroundColor: 'rgba(255,255,255,0.10)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.34)', alignItems: 'center', justifyContent: 'center' },
  cameraSwitchScan: { position: 'absolute', right: 8, bottom: 7 },
  cameraModes: { width: '100%', flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 28, paddingTop: 2 },
  cameraModeText: { color: 'rgba(255,255,255,0.62)', fontSize: 11, fontWeight: '800', letterSpacing: 1 },
  cameraModeInactive: { color: 'rgba(255,255,255,0.48)', fontSize: 10, fontWeight: '700', letterSpacing: 1 },
  cameraModeSelected: { color: '#FFFFFF', fontWeight: '900' },
  cameraModeUnderline: { width: 22, height: 3, borderRadius: 2, backgroundColor: theme.colors.surface, alignSelf: 'center', marginTop: 4 },

});
