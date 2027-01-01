import React, { useEffect } from 'react';
import { VideoView, useVideoPlayer } from 'expo-video';

export default function NativeVideoPlayerActive({ uri, autoPlay = false, previewSeconds = 0, height = 220, borderRadius = 14, nativeControls = true, contentFit = 'contain', backgroundColor = '#0B1F3A' }) {
  const player = useVideoPlayer(uri, instance => {
    instance.loop = true;
    instance.muted = true;
    instance.timeUpdateEventInterval = 0.25;
    if (autoPlay) instance.play();
  });
  useEffect(() => {
    if (autoPlay) { try { player.currentTime = 0; player.play(); } catch {} }
    else player.pause();
    let subscription;
    if (autoPlay && previewSeconds > 0) {
      subscription = player.addListener('timeUpdate', event => {
        if (Number(event?.currentTime || 0) >= previewSeconds) player.pause();
      });
    }
    return () => { subscription?.remove?.(); try { player.pause(); } catch {} };
  }, [player, autoPlay, previewSeconds]);
  return <VideoView player={player} style={{width:'100%',height,borderRadius,backgroundColor}} nativeControls={nativeControls} contentFit={contentFit}/>;
}