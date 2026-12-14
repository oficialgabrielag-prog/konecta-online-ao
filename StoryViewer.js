import React, { useEffect } from 'react';
import { Image, Modal, Platform, Pressable, StatusBar, Text, View } from 'react-native';
import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import KonectaIcon from './NativeIcon';

export default function StoryViewer({
  story,
  stories = [],
  reaction = { count: 0, reacted: false },
  views = 0,
  userId,
  panHandlers,
  onClose,
  onOpenAuthor,
  onPrevious,
  onNext,
  onLike,
  onReply,
  onShare,
  backgroundAudioPlayer,
}) {
  const audioPlayer = useAudioPlayer(null, { updateInterval: 250 });
  const audioStatus = useAudioPlayerStatus(audioPlayer);
  const music = story?.music_track;
  const musicUri = music?.audio_url || story?.music_url || null;

  useEffect(() => {
    let active = true;
    // A Story takes audio focus so global music cannot overlap and echo.
    try { backgroundAudioPlayer?.pause(); } catch {}
    if (!story || !musicUri) {
      try { audioPlayer.pause(); } catch {}
      return () => { active = false; };
    }
    try {
      audioPlayer.replace({ uri: musicUri, name: music?.title || story?.music_title || 'KONECTA Music' });
      audioPlayer.volume = Math.max(0, Math.min(1, Number(story?.music_volume ?? 0.5)));
      Promise.resolve(audioPlayer.seekTo(Math.max(0, Number(story?.music_start_ms || 0)) / 1000))
        .then(() => { if (active) audioPlayer.play(); })
        .catch(error => console.warn('[KONECTA StoryViewer] music:', error?.message || error));
    } catch (error) {
      console.warn('[KONECTA StoryViewer] music init:', error?.message || error);
    }
    return () => {
      active = false;
      try { audioPlayer.pause(); } catch {}
    };
  }, [story?.id, musicUri, audioPlayer, backgroundAudioPlayer]);

  useEffect(() => {
    if (!story || !musicUri || !audioStatus.playing) return;
    const end = Number(story?.music_end_ms || 0);
    const start = Number(story?.music_start_ms || 0);
    if (end > start && Number(audioStatus.currentTime || 0) * 1000 >= end) {
      Promise.resolve(audioPlayer.seekTo(start / 1000)).then(() => audioPlayer.play())
        .catch(error => console.warn('[KONECTA StoryViewer] music loop:', error?.message || error));
    }
  }, [story?.id, musicUri, audioStatus.currentTime, audioStatus.playing, audioPlayer]);

  if (!story) return null;
  const currentIndex = stories.findIndex(item => item.id === story.id);
  const musicTitle = music?.title || story?.music_title || 'Música do story';

  return (
    <Modal visible={!!story} animationType="fade" presentationStyle="fullScreen" statusBarTranslucent onRequestClose={onClose}>
      <StatusBar hidden />
      <View style={{ flex: 1, backgroundColor: '#050814' }} {...(panHandlers || {})}>
        {story.photo_url || story.signed_photo_url ? (
          <Image
            source={{ uri: story.photo_url || story.signed_photo_url }}
            style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, width: '100%', height: '100%' }}
            resizeMode="cover"
            onError={event => console.warn('[KONECTA StoryViewer] photo:', event?.nativeEvent?.error || 'imagem indisponível')}
          />
        ) : (
          <View style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, alignItems: 'center', justifyContent: 'center' }}>
            <KonectaIcon name="image" size={48} color="#FFFFFF" />
            <Text style={{ color: '#FFFFFF', marginTop: 10 }}>Fotografia indisponível</Text>
          </View>
        )}
        <View pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 230, backgroundColor: 'rgba(4,10,28,0.42)' }} />
        <View pointerEvents="none" style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 330, backgroundColor: 'rgba(4,10,28,0.72)' }} />

        <View style={{ position: 'absolute', top: Platform.OS === 'android' ? (StatusBar.currentHeight || 24) + 8 : 52, left: 14, right: 14, zIndex: 5 }}>
          <View style={{ flexDirection: 'row', gap: 4, marginBottom: 15 }}>
            {stories.map((item, index) => <View key={item.id} style={{ flex: 1, height: 3, borderRadius: 4, backgroundColor: index <= currentIndex ? '#FFFFFF' : 'rgba(255,255,255,0.38)' }} />)}
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            {story.author?.avatar_url
              ? <Image source={{ uri: story.author.avatar_url }} style={{ width: 42, height: 42, borderRadius: 21, borderWidth: 2, borderColor: '#FFFFFF' }} />
              : <View style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: '#1877F2', alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#FFFFFF' }}><Text style={{ color: '#FFFFFF', fontWeight: '900', fontSize: 17 }}>{(story.author?.display_name || story.author?.username || 'K').slice(0, 1).toUpperCase()}</Text></View>}
            <Pressable onPress={() => onOpenAuthor?.(story.author_id)} style={{ flex: 1 }}>
              <Text numberOfLines={1} style={{ color: '#FFFFFF', fontSize: 14, fontWeight: '900' }}>{story.author?.display_name || story.author?.username || 'Membro KONECTA'}</Text>
              <Text style={{ color: 'rgba(255,255,255,0.78)', fontSize: 11, marginTop: 2 }}>Angola · Story · 24 horas</Text>
            </Pressable>
            <Pressable onPress={onClose} hitSlop={12} style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: 'rgba(0,0,0,0.38)', alignItems: 'center', justifyContent: 'center' }}>
              <KonectaIcon name="close" size={22} color="#FFFFFF" />
            </Pressable>
          </View>
        </View>

        <View style={{ position: 'absolute', left: 14, right: 14, bottom: Platform.OS === 'android' ? 26 : 34, zIndex: 5 }}>
          {!!story.caption && <Text style={{ color: '#FFFFFF', fontSize: 17, fontWeight: '700', lineHeight: 24, marginBottom: 14, textShadowColor: 'rgba(0,0,0,0.35)', textShadowRadius: 8 }}>{story.caption}</Text>}
          {userId === story.author_id ? <View style={{ alignSelf: 'flex-start', paddingHorizontal: 11, paddingVertical: 7, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.16)', marginBottom: 12 }}><Text style={{ color: '#FFFFFF', fontSize: 12, fontWeight: '800' }}>◉ {views || 0} visualizações</Text></View> : null}
          {musicUri ? (
            <Pressable onPress={() => audioStatus.playing ? audioPlayer.pause() : audioPlayer.play()} style={{ flexDirection: 'row', alignItems: 'center', gap: 9, paddingHorizontal: 12, paddingVertical: 9, borderRadius: 18, backgroundColor: 'rgba(0,0,0,0.38)', marginBottom: 12 }}>
              <KonectaIcon name={audioStatus.playing ? 'pause' : 'music'} size={17} color="#FFFFFF" />
              <Text numberOfLines={1} style={{ color: '#FFFFFF', fontSize: 12, fontWeight: '800', flex: 1 }}>{musicTitle}</Text>
              <Text style={{ color: '#FFFFFF', fontSize: 11 }}>{audioStatus.playing ? 'Pausar' : 'Ouvir'}</Text>
            </Pressable>
          ) : null}
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
            <Pressable onPress={onPrevious} disabled={currentIndex <= 0} style={{ paddingVertical: 8, paddingHorizontal: 4, opacity: currentIndex <= 0 ? 0.35 : 1 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}><KonectaIcon name="back" size={17} color="#FFFFFF" /><Text style={{ color: '#FFFFFF', fontWeight: '800' }}>Anterior</Text></View>
            </Pressable>
            <Pressable onPress={onNext} disabled={currentIndex < 0 || currentIndex >= stories.length - 1} style={{ paddingVertical: 8, paddingHorizontal: 4, opacity: currentIndex < 0 || currentIndex >= stories.length - 1 ? 0.35 : 1 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}><Text style={{ color: '#FFFFFF', fontWeight: '800' }}>Próximo</Text><KonectaIcon name="forward" size={17} color="#FFFFFF" /></View>
            </Pressable>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Pressable onPress={onLike} style={{ flex: 1, minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, paddingHorizontal: 10, borderRadius: 25, backgroundColor: 'rgba(255,255,255,0.16)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.28)' }}>
              <KonectaIcon name="heart" size={19} color={reaction.reacted ? '#FF4568' : '#FFFFFF'} fill={reaction.reacted ? '#FF4568' : 'transparent'} />
              <Text style={{ color: '#FFFFFF', fontSize: 13, fontWeight: '900' }}>{reaction.count || 0}</Text>
            </Pressable>
            <Pressable onPress={onReply} style={{ flex: 1, minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, paddingHorizontal: 10, borderRadius: 25, backgroundColor: 'rgba(255,255,255,0.16)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.28)' }}>
              <KonectaIcon name="messages" size={18} color="#FFFFFF" /><Text style={{ color: '#FFFFFF', fontSize: 13, fontWeight: '800' }}>Responder</Text>
            </Pressable>
            <Pressable onPress={onShare} style={{ width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.16)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.28)' }}>
              <KonectaIcon name="share" size={19} color="#FFFFFF" />
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}
