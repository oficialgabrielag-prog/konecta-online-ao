import React, { useEffect } from 'react';
import { VideoView, useVideoPlayer } from 'expo-video';

export default function NativeVideoPlayerActive({ uri, autoPlay = false, backgroundColor = '#0B1F3A' }) {
  const player = useVideoPlayer(uri, instance => {
    instance.loop = true;
    instance.muted = true;
    if (autoPlay) instance.play();
  });
  useEffect(() => {
    if (autoPlay) player.play();
    else player.pause();
    return () => { try { player.pause(); } catch {} };
  }, [player, autoPlay]);
  return <VideoView player={player} style={{width:'100%',height:220,borderRadius:14,backgroundColor}} nativeControls contentFit="contain"/>;
}
function NativeVideoPlayer({ uri, autoPlay = false }) {
  if (!uri) return <View style={styles.inlineVideo}><Text style={styles.inlineVideoText}>Vídeo indisponível</Text></View>;
  return <NativeVideoPlayerActive uri={uri} autoPlay={autoPlay}/>;
}
