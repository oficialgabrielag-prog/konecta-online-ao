import React, { useEffect, useRef, useState } from 'react';
import { DeviceEventEmitter } from 'react-native';

// Keep LiveKit/WebRTC out of the cold-start path. Load it only when a call
// is explicitly requested, then replay that request after its listener mounts.
export default function NativeCallManagerLoader(props) {
  const [enabled, setEnabled] = useState(false);
  const pendingEvent = useRef(null);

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
