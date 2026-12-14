import React, { useEffect, useRef, useState } from 'react';
import { DeviceEventEmitter } from 'react-native';
import { supabase } from './nativeSupabase';

// Keep LiveKit/WebRTC out of the idle startup path. A lightweight Supabase
// watcher still detects incoming foreground calls; the call UI is loaded only
// when a call is actually pending or the user starts one.
export default function NativeCallManagerLoader(props) {
  const [enabled, setEnabled] = useState(false);
  const pendingEvent = useRef(null);
  const userId = props.userId;

  useEffect(() => {
    const onVoice = DeviceEventEmitter.addListener('konecta:start-voice-call', payload => {
      pendingEvent.current = { name: 'konecta:start-voice-call', payload };
      setEnabled(true);
    });
    const onVideo = DeviceEventEmitter.addListener('konecta:start-video-call', payload => {
      pendingEvent.current = { name: 'konecta:start-video-call', payload };
      setEnabled(true);
    });
    return () => { onVoice.remove(); onVideo.remove(); };
  }, []);

  useEffect(() => {
    if (!userId || enabled) return undefined;
    let active = true;

    const checkIncoming = async () => {
      try {
        const { data, error } = await supabase
          .from('konecta_call_participants')
          .select('call_id')
          .eq('user_id', userId)
          .eq('role', 'participant')
          .eq('status', 'ringing')
          .limit(1);
        if (active && !error && data?.length) setEnabled(true);
      } catch (error) {
        console.warn('[KONECTA Calls] Não foi possível verificar chamadas recebidas:', error?.message || error);
      }
    };

    void checkIncoming();
    const timer = setInterval(() => { void checkIncoming(); }, 4000);
    const channel = supabase.channel('native-call-watcher-' + userId)
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'konecta_call_participants',
        filter: 'user_id=eq.' + userId
      }, payload => {
        if (payload.new?.role === 'participant' && payload.new?.status === 'ringing') {
          setEnabled(true);
        }
      })
      .subscribe();

    return () => {
      active = false;
      clearInterval(timer);
      void supabase.removeChannel(channel);
    };
  }, [userId, enabled]);

  useEffect(() => {
    if (!enabled) return undefined;
    const timer = setTimeout(() => {
      const pending = pendingEvent.current;
      pendingEvent.current = null;
      if (pending) DeviceEventEmitter.emit(pending.name, pending.payload);
    }, 0);
    return () => clearTimeout(timer);
  }, [enabled]);

  if (!enabled) return null;
  try {
    const NativeCallManager = require('./NativeCallManager').default;
    return <NativeCallManager {...props} />;
  } catch (error) {
    console.error('[KONECTA] Calls module could not be loaded.', error);
    return null;
  }
}
