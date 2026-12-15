import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator, Alert, DeviceEventEmitter, Image, ImageBackground, Pressable, StatusBar,
  StyleSheet, Text, View
} from 'react-native';
import { AudioSession, LiveKitRoom, VideoTrack, isTrackReference, useTracks, registerGlobals } from '@livekit/react-native';
import { Room, RoomEvent, Track } from 'livekit-client';
import { supabase } from './nativeSupabase';
import { useAudioPlayer } from 'expo-audio';
import { theme } from './src/theme/theme';
import KonectaIcon from './NativeIcon';

const COLORS = { ...theme.colors, navy:theme.colors.navy, gold:theme.colors.primaryDark, white:theme.colors.white, muted:theme.colors.callMuted, red:theme.colors.danger };
const TERMINAL = ['ended', 'rejected', 'missed', 'cancelled'];
let liveKitGlobalsRegistered = false;
const KONECTA_RINGTONE = { uri: 'data:audio/wav;base64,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' };

function RoomMedia({ callType }) {
  const tracks = useTracks([Track.Source.Camera]);
  if (callType !== 'video') return null;
  const valid = tracks.filter(isTrackReference);
  const remote = valid.find(track => !track.participant?.isLocal);
  const local = valid.find(track => track.participant?.isLocal);
  return (
    <View style={styles.videoStage}>
      {remote
        ? <VideoTrack key={remote.publication?.trackSid || remote.participant?.identity || 'remote'} trackRef={remote} style={styles.remoteVideo} />
        : <View style={styles.videoPlaceholder}><Text style={styles.videoWaiting}>A aguardar a outra pessoa…</Text></View>}
      {local ? <View style={styles.localVideoFrame}><VideoTrack key={local.publication?.trackSid || 'local'} trackRef={local} style={styles.localVideo} /></View> : null}
    </View>
  );
}

export default function NativeCallManager({ userId }) {
  const [incoming, setIncoming] = useState(null);
  const [active, setActive] = useState(null);
  const [room, setRoom] = useState(null);
  const [credentials, setCredentials] = useState(null);
  const [connecting, setConnecting] = useState(false);
  const [connected, setConnected] = useState(false);
  const [remoteJoined, setRemoteJoined] = useState(false);
  const [startedAt, setStartedAt] = useState(null);
  const [elapsed, setElapsed] = useState(0);
  const [muted, setMuted] = useState(false);
  const [cameraOn, setCameraOn] = useState(true);
  const [error, setError] = useState('');
  const ringtonePlayer = useAudioPlayer(KONECTA_RINGTONE);
  const activeRef = useRef(null);
  const incomingRef = useRef(null);
  const busyRef = useRef(false);
  const joinedRef = useRef(false);
  const roomRef = useRef(null);
  const audioSessionRef = useRef(false);

  useEffect(() => { activeRef.current = active; }, [active]);
  useEffect(() => { incomingRef.current = incoming; }, [incoming]);
  useEffect(() => {
    if (incoming && !active) {
      try { ringtonePlayer.loop = true; ringtonePlayer.volume = 0.72; ringtonePlayer.seekTo(0); ringtonePlayer.play(); }
      catch (error) { console.warn('[KONECTA ringtone]', error?.message || error); }
    } else {
      try { ringtonePlayer.pause(); ringtonePlayer.seekTo(0); } catch {}
    }
    return () => { try { ringtonePlayer.pause(); } catch {} };
  }, [incoming?.call?.id, !!active, ringtonePlayer]);

  const callApi = useCallback(async (payload) => {
    const { data, error: invokeError } = await supabase.functions.invoke('konecta-calls', { body: payload });
    if (invokeError) {
      let message = invokeError.message || 'Não foi possível contactar o serviço de chamadas.';
      try {
        const responseBody = await invokeError.context?.json?.();
        if (responseBody?.error) message = responseBody.error;
      } catch {}
      throw new Error(message);
    }
    if (data?.error) throw new Error(data.error);
    return data || {};
  }, []);

  const finishLocalCall = useCallback(async () => {
    const currentRoom = roomRef.current;
    roomRef.current = null;
    setRoom(null);
    setCredentials(null);
    if (currentRoom) {
      try { await currentRoom.disconnect(); } catch {}
    }
    if (audioSessionRef.current) {
      try { await AudioSession.stopAudioSession(); } catch {}
      audioSessionRef.current = false;
    }
    setActive(null);
    setIncoming(null);
    setConnected(false);
    setRemoteJoined(false);
    setStartedAt(null);
    setElapsed(0);
    setConnecting(false);
    setMuted(false);
    setCameraOn(true);
    joinedRef.current = false;
  }, []);

  const loadIncoming = useCallback(async () => {
    if (!userId || activeRef.current || incomingRef.current) return;
    const { data: rows, error: queryError } = await supabase
      .from('konecta_call_participants')
      .select('call_id')
      .eq('user_id', userId)
      .eq('role', 'participant')
      .eq('status', 'ringing')
      .limit(1);
    if (queryError || !rows?.length) return;
    const { data: call } = await supabase.from('konecta_calls').select('*').eq('id', rows[0].call_id).maybeSingle();
    if (!call || call.status !== 'ringing') return;
    if (call.ringing_expires_at && new Date(call.ringing_expires_at).getTime() <= Date.now()) {
      try { await callApi({ action: 'expire', callId: call.id }); } catch {}
      return;
    }
    const { data: profile } = await supabase.from('profiles')
      .select('user_id, display_name, username, avatar_url')
      .eq('user_id', call.caller_id).maybeSingle();
    setIncoming({ call, peer: { id: call.caller_id, ...(profile || {}) } });
  }, [userId, callApi]);

  const connectRoom = useCallback(async (call) => {
    setConnecting(true);
    setError('');
    setConnected(false);
    setRemoteJoined(false);
    setElapsed(0);
    joinedRef.current = false;
    try {
      if (!liveKitGlobalsRegistered) {
        registerGlobals();
        liveKitGlobalsRegistered = true;
      }
      const tokenData = await callApi({ action: 'token', callId: call.id });
      if (!tokenData.token || !tokenData.serverUrl) throw new Error('O servidor não devolveu as credenciais LiveKit.');
      await AudioSession.startAudioSession();
      audioSessionRef.current = true;
      const nextRoom = new Room({ adaptiveStream: true, dynacast: true });
      roomRef.current = nextRoom;
      nextRoom.on(RoomEvent.ParticipantConnected, () => setRemoteJoined(true));
      nextRoom.on(RoomEvent.ParticipantDisconnected, () => {
        setRemoteJoined(nextRoom.remoteParticipants.size > 0);
      });
      nextRoom.on(RoomEvent.Disconnected, () => setConnected(false));
      setRoom(nextRoom);
      setCredentials({ token: tokenData.token, serverUrl: tokenData.serverUrl, callId: call.id });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Falha ao ligar à chamada.');
    } finally {
      setConnecting(false);
    }
  }, [callApi]);

  const startCall = useCallback(async ({ targetUserId, targetUser, conversationId, callType }) => {
    if (!userId || !targetUserId || busyRef.current || activeRef.current) return;
    if (targetUserId === userId) return;
    busyRef.current = true;
    setError('');
    try {
      const data = await callApi({ action: 'create', targetUserId, callType, conversationId: conversationId || null });
      const call = data.call;
      if (!call?.id) throw new Error('O servidor não devolveu a chamada criada.');
      const peer = { id: targetUserId, ...(targetUser || {}) };
      setActive({ call, peer, direction: 'outgoing' });
      setIncoming(null);
      await connectRoom(call);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Não foi possível iniciar a chamada.');
      Alert.alert('KONECTA · Chamadas', e instanceof Error ? e.message : 'Não foi possível iniciar a chamada.');
    } finally {
      busyRef.current = false;
    }
  }, [userId, callApi, connectRoom]);

  useEffect(() => {
    const voice = DeviceEventEmitter.addListener('konecta:start-voice-call', payload => {
      void startCall({ ...payload, callType: 'voice' });
    });
    const video = DeviceEventEmitter.addListener('konecta:start-video-call', payload => {
      void startCall({ ...payload, callType: 'video' });
    });
    return () => { voice.remove(); video.remove(); };
  }, [startCall]);

  const acceptCall = async () => {
    if (!incoming || busyRef.current) return;
    busyRef.current = true;
    const pending = incoming;
    setError('');
    try {
      await callApi({ action: 'accept', callId: pending.call.id });
      setActive({ ...pending, call: { ...pending.call, status: 'ongoing' }, direction: 'incoming' });
      setIncoming(null);
      await connectRoom(pending.call);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Não foi possível atender.');
    } finally {
      busyRef.current = false;
    }
  };

  const rejectCall = async () => {
    if (!incoming) return;
    try { await callApi({ action: 'reject', callId: incoming.call.id }); }
    catch (e) { setError(e instanceof Error ? e.message : 'Não foi possível recusar.'); }
    setIncoming(null);
  };

  const endCall = async () => {
    const current = activeRef.current;
    if (current) {
      const shouldCancel = current.direction === 'outgoing' && current.call.status === 'ringing' && !remoteJoined;
      try { await callApi({ action: shouldCancel ? 'cancel' : 'end', callId: current.call.id }); }
      catch (e) { setError(e instanceof Error ? e.message : 'Falha ao terminar a chamada.'); }
    }
    await finishLocalCall();
  };

  const markJoined = useCallback(async () => {
    const current = activeRef.current;
    if (!current || joinedRef.current) return;
    joinedRef.current = true;
    try {
      const result = await callApi({ action: 'joined', callId: current.call.id });
      if (result.startedAt) setStartedAt(result.startedAt);
    } catch (e) {
      joinedRef.current = false;
      setError(e instanceof Error ? e.message : 'Não foi possível registar a entrada na chamada.');
    }
  }, [callApi]);

  useEffect(() => {
    if (!userId) return;
    void loadIncoming();
    const timer = setInterval(() => {
      void loadIncoming();
      const current = activeRef.current;
      if (current?.call?.id) {
        supabase.from('konecta_calls').select('status, started_at, ringing_expires_at').eq('id', current.call.id).maybeSingle()
          .then(async ({ data }) => {
            if (!data) return;
            if (data.started_at) setStartedAt(data.started_at);
            if (TERMINAL.includes(data.status)) { void finishLocalCall(); return; }
            if (current.direction === 'outgoing' && data.status === 'ringing' && data.ringing_expires_at && new Date(data.ringing_expires_at).getTime() <= Date.now()) {
              try { await callApi({ action: 'expire', callId: current.call.id }); } catch {}
              Alert.alert('Chamada não atendida', 'A chamada expirou porque não foi atendida a tempo.');
              void finishLocalCall();
            }
          });
      }
    }, 4000);
    const channel = supabase.channel('native-calls-' + userId)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'konecta_call_participants', filter: 'user_id=eq.' + userId }, payload => {
        if (payload.new?.status === 'ringing' && payload.new?.role === 'participant') void loadIncoming();
        if (payload.new?.status === 'left' && payload.new?.user_id === userId && activeRef.current?.call?.id === payload.new?.call_id) {
          setError('A tua participação nesta chamada terminou.');
          void finishLocalCall();
        }
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'konecta_calls' }, payload => {
        const call = payload.new;
        if (call?.caller_id === userId && call.status === 'ongoing') {
          setActive(current => current?.call?.id === call.id ? { ...current, call } : current);
        }
        if (call?.id === activeRef.current?.call?.id) {
          if (call.started_at) setStartedAt(call.started_at);
          if (TERMINAL.includes(call.status)) void finishLocalCall();
        }
      })
      .subscribe();
    return () => { clearInterval(timer); void supabase.removeChannel(channel); };
  }, [userId, loadIncoming, finishLocalCall]);

  useEffect(() => {
    if (!startedAt) { setElapsed(0); return; }
    const tick = () => setElapsed(Math.max(0, Math.floor((Date.now() - new Date(startedAt).getTime()) / 1000)));
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [startedAt]);

  const toggleMute = async () => {
    if (!roomRef.current) return;
    try {
      await roomRef.current.localParticipant.setMicrophoneEnabled(muted);
      setMuted(!muted);
    } catch (e) { setError(e instanceof Error ? e.message : 'Não foi possível alterar o microfone.'); }
  };

  const toggleCamera = async () => {
    if (!roomRef.current) return;
    try {
      await roomRef.current.localParticipant.setCameraEnabled(!cameraOn);
      setCameraOn(!cameraOn);
    } catch (e) { setError(e instanceof Error ? e.message : 'Não foi possível alterar a câmara.'); }
  };

  const duration = useMemo(() => {
    const mm = Math.floor(elapsed / 60).toString().padStart(2, '0');
    const ss = (elapsed % 60).toString().padStart(2, '0');
    return mm + ':' + ss;
  }, [elapsed]);

  if (!userId) return null;
  const displayName = active?.peer?.display_name || active?.peer?.username || incoming?.peer?.display_name || incoming?.peer?.username || 'Membro KONECTA';
  const avatar = active?.peer?.avatar_url || incoming?.peer?.avatar_url;
  const callType = active?.call?.call_type || incoming?.call?.call_type || 'voice';

  return (
    <>
      <StatusBar hidden={(!!active || !!incoming) && callType === 'video'} />
      {incoming && !active ? (
        <View style={[styles.overlay, incoming.call.call_type === 'video' && styles.videoOverlay]}>
          <View style={[styles.callCard, incoming.call.call_type === 'video' && styles.videoCallCard]}>
            <Text style={styles.eyebrow}>KONECTA · CHAMADA RECEBIDA</Text>
            {avatar ? <Image source={{ uri: avatar }} style={styles.avatar} /> : <View style={styles.avatar}><Text style={styles.avatarText}>{displayName.slice(0, 1).toUpperCase()}</Text></View>}
            <Text style={styles.name}>{displayName}</Text>
            <Text style={styles.muted}>{incoming.call.call_type === 'video' ? 'Videochamada recebida' : 'Chamada de voz recebida'}</Text>
            {error ? <Text style={styles.error}>{error}</Text> : null}
            <View style={styles.actions}>
              <Pressable style={[styles.action, styles.reject]} onPress={rejectCall}><Text style={[styles.actionText,{color:'#FFFFFF'}]}>Recusar</Text></Pressable>
              <Pressable style={[styles.action, styles.accept]} onPress={acceptCall}><Text style={[styles.actionText,{color:'#FFFFFF'}]}>Atender</Text></Pressable>
            </View>
          </View>
        </View>
      ) : null}

      {active ? (
        <View style={styles.fullscreenCall}>
          <View style={StyleSheet.absoluteFill}>
            {callType === 'video' && credentials && room ? (
              <LiveKitRoom
                room={room}
                serverUrl={credentials.serverUrl}
                token={credentials.token}
                connect={true}
                audio={true}
                video={true}
                onConnected={() => { setConnected(true); void markJoined(); }}
                onDisconnected={() => setConnected(false)}
                onError={(e) => setError(e?.message || 'Erro na ligação LiveKit.')}
                onMediaDeviceFailure={(e) => setError(e?.message || 'Permissão de câmara ou microfone indisponível.')}
              >
                <RoomMedia callType="video" />
              </LiveKitRoom>
            ) : callType === 'voice' ? (
              <ImageBackground source={avatar ? { uri: avatar } : undefined} resizeMode="cover" style={styles.voiceBackdrop}>
                {!avatar ? <View style={styles.voiceFallback}><Text style={styles.voiceInitial}>{displayName.slice(0,1).toUpperCase()}</Text></View> : null}
                <View style={styles.voiceScrim} />
              </ImageBackground>
            ) : (
              <View style={styles.videoWaiting}><ActivityIndicator color="#FFFFFF" size="large"/><Text style={styles.videoWaiting}>A preparar a videochamada…</Text></View>
            )}
          </View>
          {callType === 'video' && credentials && room ? null : null}
          <View style={styles.callTopOverlay}>
            <Text style={styles.eyebrow}>KONECTA · {callType === 'video' ? 'VIDEOCHAMADA' : 'CHAMADA DE VOZ'}</Text>
            {callType === 'video' && !connected ? <Text style={styles.muted}>A ligar à câmara…</Text> : null}
          </View>
          <View style={styles.callBottomOverlay}>
            <Text style={styles.name}>{displayName}</Text>
            <Text style={styles.muted}>{error || (connecting ? 'A ligar…' : !connected ? 'A estabelecer ligação segura…' : remoteJoined ? 'Ligado · chamada em curso' : 'Ligado · à espera da outra pessoa…')}</Text>
            <Text style={styles.duration}>{startedAt ? duration : '— — : — —'}</Text>
            <View style={styles.roundActions}>
              <Pressable style={[styles.roundAction, muted && styles.roundActionSelected]} onPress={toggleMute} disabled={!connected} accessibilityLabel={muted ? 'Ativar microfone' : 'Silenciar microfone'}>
                <KonectaIcon name="mic" size={23} color="#FFFFFF" />
                <Text style={styles.roundActionLabel}>{muted ? 'Ativar microfone' : 'Microfone'}</Text>
              </Pressable>
              {callType === 'video' ? <Pressable style={[styles.roundAction, !cameraOn && styles.roundActionSelected]} onPress={toggleCamera} disabled={!connected} accessibilityLabel={cameraOn ? 'Desligar câmara' : 'Ligar câmara'}>
                <KonectaIcon name="camera" size={23} color="#FFFFFF" />
                <Text style={styles.roundActionLabel}>{cameraOn ? 'Câmara' : 'Ligar câmara'}</Text>
              </Pressable> : null}
              <Pressable style={[styles.roundAction, styles.endRoundAction]} onPress={endCall} accessibilityLabel="Terminar chamada">
                <KonectaIcon name="phone" size={24} color="#FFFFFF" style={{ transform: [{ rotate: '135deg' }] }} />
                <Text style={styles.roundActionLabel}>Terminar</Text>
              </Pressable>
            </View>
          </View>
        </View>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  overlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 999, elevation: 30, backgroundColor: 'rgba(2,8,23,0.96)', alignItems: 'center', justifyContent: 'center', padding: 18 },
  callCard: { width: '100%', maxWidth: 520, backgroundColor: '#0D5BD7', borderRadius: 28, padding: 24, alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.22)', shadowColor: '#001B4D', shadowOpacity: 0.28, shadowRadius: 24, shadowOffset: { width: 0, height: 12 }, elevation: 14 },
  eyebrow: { color: 'rgba(255,255,255,0.82)', fontSize: 10, fontWeight: '900', letterSpacing: 1.5, marginBottom: 20 },
  avatar: { width: 92, height: 92, borderRadius: 46, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.primaryDark, marginBottom: 14 },
  avatarText: { color: COLORS.white, fontSize: 34, fontWeight: '900' },
  name: { color: COLORS.white, fontSize: 21, fontWeight: '900', marginTop: 10 },
  muted: { color: 'rgba(255,255,255,0.82)', fontSize: 13, marginTop: 8, textAlign: 'center' },
  error: { color: COLORS.dangerSoft, marginTop: 10, textAlign: 'center' },
  connecting: { minHeight: 170, alignItems: 'center', justifyContent: 'center', gap: 14 },
  fullscreenCall: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 1000, elevation: 40, backgroundColor: '#050914', justifyContent: 'space-between' },
  voiceBackdrop: { flex: 1, width: '100%', height: '100%', backgroundColor: '#0B1B46', justifyContent: 'center', alignItems: 'center' },
  voiceFallback: { width: 190, height: 190, borderRadius: 95, backgroundColor: 'rgba(255,255,255,0.16)', alignItems: 'center', justifyContent: 'center' },
  voiceInitial: { color: '#FFFFFF', fontSize: 82, fontWeight: '900' },
  voiceScrim: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(2,8,23,0.42)' },
  callTopOverlay: { position: 'absolute', top: 46, left: 20, right: 20, alignItems: 'center', zIndex: 5 },
  callBottomOverlay: { position: 'absolute', bottom: 22, left: 14, right: 14, alignItems: 'center', zIndex: 6, paddingTop: 26, paddingBottom: 20, borderRadius: 26, backgroundColor: 'rgba(2,8,23,0.64)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)' },
  roundActions: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 22, marginTop: 24 },
  roundAction: { width: 70, height: 70, paddingHorizontal: 8, borderRadius: 35, backgroundColor: 'rgba(255,255,255,0.16)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.24)', alignItems: 'center', justifyContent: 'center', gap: 5 },
  roundActionSelected: { backgroundColor: 'rgba(24,119,242,0.82)', borderColor: 'rgba(255,255,255,0.42)' },
  roundActionLabel: { color: '#FFFFFF', fontSize: 10, fontWeight: '800', letterSpacing: 0.1 },
  endRoundAction: { width: 70, height: 70, borderRadius: 35, backgroundColor: '#E53945', borderColor: 'rgba(255,255,255,0.28)' },
  videoOverlay: { padding: 0, justifyContent: 'stretch' },
  videoCallCard: { width: '100%', maxWidth: '100%', height: '100%', flex: 1, borderRadius: 0, paddingTop: 42, paddingHorizontal: 18, paddingBottom: 28, justifyContent: 'flex-start', backgroundColor: '#050914', borderWidth: 0 },
  videoStage: { flex: 1, width: '100%', height: '100%', minHeight: '100%', position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, overflow: 'hidden', backgroundColor: '#050914' },
  remoteVideo: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, width: '100%', height: '100%', backgroundColor: '#050914' },
  localVideoFrame: { position: 'absolute', top: 14, right: 14, width: 108, height: 158, borderRadius: 15, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255,255,255,0.5)', backgroundColor: '#172033', elevation: 8 },
  localVideo: { width: '100%', height: '100%' },
  videoPlaceholder: { flex: 1, width: '100%', alignItems: 'center', justifyContent: 'center', backgroundColor: '#101827' },
  videoWaiting: { color: '#fff', fontSize: 14, fontWeight: '700' },
  duration: { color: '#FFFFFF', fontSize: 22, fontWeight: '900', marginTop: 10, fontVariant: ['tabular-nums'] },
  actions: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10, marginTop: 20 },
  action: { paddingVertical: 14, paddingHorizontal: 18, borderRadius: 22, minWidth: 108, alignItems: 'center', backgroundColor: '#FFFFFF', shadowColor: '#001B4D', shadowOpacity: 0.12, shadowRadius: 8, elevation: 3 },
  actionText: { color: '#0D5BD7', fontWeight: '900', fontSize: 13 },
  reject: { backgroundColor: COLORS.red },
  accept: { backgroundColor: COLORS.success },
  selected: { backgroundColor: '#073F96' },
});
