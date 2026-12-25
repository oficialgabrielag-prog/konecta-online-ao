import React, { useEffect, useRef, useState } from 'react';
import { FlatList, Pressable, Share, StyleSheet, View } from 'react-native';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useAudioPlayer, setAudioModeAsync } from 'expo-audio';
import { useEventListener } from 'expo';
import { Play } from 'lucide-react-native';
import { StatusBar } from 'expo-status-bar';
import { C, VideoScreen, VideoTop, BottomBar } from '../components/native/KonectaUI';

export type VideoItemData = { id:string; video:string; music?:string|null; videoVolume?:number; musicVolume?:number; author:string; avatar?:string|null; handle?:string; verified?:boolean; caption?:string; link?:string; track?:string; likes?:number; comments?:number; [key:string]:any };
type Props = { videos?:VideoItemData[]; isFocused?:boolean; showBottomBar?:boolean; onOpenProfile?:(v:VideoItemData)=>void; onFollow?:(v:VideoItemData)=>void; onLike?:(v:VideoItemData)=>void; onComment?:(v:VideoItemData)=>void; onShare?:(v:VideoItemData)=>void; onSearch?:()=>void; onNotifications?:()=>void; onNavigate?:(tab:string)=>void; onCreate?:()=>void };

function Item({ v, active, height, props }: { v:VideoItemData; active:boolean; height:number; props:Props }) {
  const [liked, setLiked] = useState(false), [following, setFollowing] = useState(false), [paused, setPaused] = useState(false), [progress, setProgress] = useState(0);
  const player = useVideoPlayer(v.video, p => {
    p.loop = true;
    p.volume = v.videoVolume ?? 1;
    p.audioMixingMode = 'mixWithOthers';
    p.timeUpdateEventInterval = 0.25;
  });
  const music = useAudioPlayer(v.music || null);
  const last = useRef(0);

  useEventListener(player, 'timeUpdate', ({ currentTime }) => {
    if (player.duration > 0) setProgress(currentTime / player.duration);
    if (v.music && currentTime + 1 < last.current) music.seekTo(0);
    last.current = currentTime;
  });

  useEffect(() => {
    if (!active) setPaused(false);
  }, [active]);

  useEffect(() => {
    if (active && !paused) {
      player.play();
      if (v.music) {
        music.loop = true;
        music.volume = v.musicVolume ?? 0.6;
        music.play();
      }
    } else {
      player.pause();
      if (v.music) music.pause();
    }
    return () => {
      player.pause();
      if (v.music) music.pause();
    };
  }, [active, paused, player, music, v.music, v.musicVolume]);

  const video = {
    ...v,
    avatar: v.avatar,
    username: (v.handle || v.author || '').replace(/^@/, ''),
    text: [v.caption, v.link].filter(Boolean).join('\n'),
    music: v.track || 'Áudio original KONECTA',
    liked,
    following,
    likes: Number(v.likes || 0) + (liked ? 1 : 0)
  };

  return (
    <View style={{ height }}>
      <VideoScreen video={video} progress={progress} showBar={false}
        onProfile={() => props.onOpenProfile?.(v)}
        onFollow={() => { setFollowing(value => !value); props.onFollow?.(v); }}
        onLike={() => { setLiked(value => !value); props.onLike?.(v); }}
        onComment={() => props.onComment?.(v)}
        onShare={() => { if (props.onShare) props.onShare(v); else if (v.link) Share.share({ message: v.link }); }}>
        <VideoView player={player} style={StyleSheet.absoluteFill} contentFit="cover" nativeControls={false}/>
        <Pressable style={[StyleSheet.absoluteFill, { alignItems:'center', justifyContent:'center' }]} onPress={() => setPaused(value => !value)}>
          {paused ? <Play size={72} color="rgba(255,255,255,0.9)" fill="rgba(255,255,255,0.15)"/> : null}
        </Pressable>
      </VideoScreen>
    </View>
  );
}

export default function VideosScreen(props: Props) {
  const { videos = [], isFocused = true, showBottomBar = true } = props;
  const [height, setHeight] = useState(0), [index, setIndex] = useState(0), [tab, setTab] = useState('Para ti');
  useEffect(() => {
    setAudioModeAsync({ playsInSilentMode: true, interruptionMode: 'mixWithOthers' }).catch(() => {});
  }, []);
  const onView = useRef(({ viewableItems }: any) => {
    if (viewableItems[0]) setIndex(viewableItems[0].index ?? 0);
  }).current;

  return (
    <View style={{ flex: 1, backgroundColor: C.night }}>
      <StatusBar style="light"/>
      <View style={{ flex: 1 }} onLayout={e => setHeight(e.nativeEvent.layout.height)}>
        {height > 0 ? (
          <FlatList
            data={videos}
            keyExtractor={v => String(v.id)}
            pagingEnabled
            showsVerticalScrollIndicator={false}
            windowSize={3}
            initialNumToRender={1}
            maxToRenderPerBatch={2}
            extraData={`${index}-${isFocused}`}
            getItemLayout={(_, i) => ({ length: height, offset: height * i, index: i })}
            onViewableItemsChanged={onView}
            viewabilityConfig={{ itemVisiblePercentThreshold: 80 }}
            renderItem={({ item, index: i }) => <Item v={item} height={height} active={isFocused && i === index} props={props}/>}
          />
        ) : null}
        <VideoTop tab={tab} onTab={setTab} onSearch={props.onSearch} onBell={props.onNotifications}/>
      </View>
      {showBottomBar ? (
        <BottomBar dark active="videos"
          onPress={(id: string) => id === 'create'
            ? props.onCreate?.()
            : props.onNavigate?.(({ home:'Início', videos:'Vídeos', highlights:'Destaques', profile:'Perfil' } as Record<string,string>)[id])}/>
      ) : null}
    </View>
  );
}
