import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Dimensions, FlatList, ListRenderItemInfo, View, ViewToken } from 'react-native';
import VideoFeedPlayer from '../../../VideoFeedPlayer';

export type KonectaVideoItem = {
  id: string;
  post_id?: string | null;
  author_id: string;
  video_url: string;
  music_track?: { audio_url?: string | null; music_url?: string | null; title?: string; artist?: string } | null;
  original_audio_volume?: number | null;
  music_volume?: number | null;
  video_start_ms?: number | null;
  video_end_ms?: number | null;
  music_start_ms?: number | null;
  music_end_ms?: number | null;
  [key: string]: unknown;
};

type Props = {
  videos: KonectaVideoItem[];
  selectedVideoId?: string | null;
  audioPlayer: any;
  onActiveVideoChange: (video: KonectaVideoItem, index: number) => void;
  onEndReached: () => void;
  loadingMore?: boolean;
  hasMore?: boolean;
  autoPlay?: boolean;
};

const PAGE_HEIGHT = Dimensions.get('window').height;

export default function VideoFeedList({
  videos,
  selectedVideoId,
  audioPlayer,
  onActiveVideoChange,
  onEndReached,
  loadingMore = false,
  hasMore = true,
  autoPlay = true,
}: Props) {
  const listRef = useRef<FlatList<KonectaVideoItem>>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [pageHeight, setPageHeight] = useState(PAGE_HEIGHT);
  const callbackRef = useRef(onActiveVideoChange);
  callbackRef.current = onActiveVideoChange;

  const viewabilityConfig = useRef({ itemVisiblePercentThreshold: 80, minimumViewTime: 80 }).current;
  const onViewableItemsChanged = useRef(({ viewableItems }: { viewableItems: ViewToken<KonectaVideoItem>[] }) => {
    const visible = viewableItems.find(token => token.isViewable && token.item);
    if (!visible?.item) return;
    const index = Number(visible.index ?? 0);
    setActiveIndex(index);
    callbackRef.current(visible.item, index);
  }).current;

  useEffect(() => {
    if (!selectedVideoId || !videos.length) return;
    const index = videos.findIndex(video => String(video.id) === String(selectedVideoId));
    if (index < 0 || index === activeIndex) return;
    setActiveIndex(index);
    requestAnimationFrame(() => {
      listRef.current?.scrollToIndex({ index, animated: false, viewPosition: 0 });
    });
  }, [selectedVideoId, videos, activeIndex]);

  const renderItem = useCallback(({ item, index }: ListRenderItemInfo<KonectaVideoItem>) => {
    const isActive = index === activeIndex;
    const isNext = index === activeIndex + 1;
    return (
      <View style={{ width: '100%', height: pageHeight, backgroundColor: '#000000' }}>
        {isActive || isNext ? (
          <VideoFeedPlayer
            key={String(item.id) + ':' + String(item.video_url || '')}
            uri={item.video_url}
            fullscreen
            hideControls
            active={isActive && autoPlay}
            audioPlayer={isActive ? audioPlayer : null}
            musicTrack={isActive ? item.music_track : null}
            originalAudioVolume={item.original_audio_volume ?? 0.8}
            musicVolume={item.music_volume ?? 0.8}
            videoStartMs={item.video_start_ms || 0}
            videoEndMs={item.video_end_ms || 0}
            musicStartMs={item.music_start_ms || 0}
            musicEndMs={item.music_end_ms || 0}
          />
        ) : null}
      </View>
    );
  }, [activeIndex, audioPlayer, autoPlay]);

  const keyExtractor = useCallback((item: KonectaVideoItem) => String(item.id), []);
  const getItemLayout = useCallback((_: ArrayLike<KonectaVideoItem> | null | undefined, index: number) => ({
    length: pageHeight,
    offset: pageHeight * index,
    index,
  }), [pageHeight]);

  return (
    <View onLayout={event => setPageHeight(event.nativeEvent.layout.height || PAGE_HEIGHT)} style={{ flex: 1, backgroundColor: '#000000' }}>
      <FlatList
        ref={listRef}
        data={videos}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        pagingEnabled
        snapToAlignment="start"
        decelerationRate="fast"
        disableIntervalMomentum
        showsVerticalScrollIndicator={false}
        bounces={false}
        initialNumToRender={2}
        maxToRenderPerBatch={2}
        windowSize={3}
        updateCellsBatchingPeriod={40}
        removeClippedSubviews
        getItemLayout={getItemLayout}
        viewabilityConfig={viewabilityConfig}
        onViewableItemsChanged={onViewableItemsChanged}
        onEndReached={() => { if (hasMore && !loadingMore) onEndReached(); }}
        onEndReachedThreshold={0.65}
        onScrollToIndexFailed={({ index }) => {
          setTimeout(() => listRef.current?.scrollToIndex({ index, animated: false }), 80);
        }}
      />
      {loadingMore ? (
        <View pointerEvents="none" style={{ position: 'absolute', bottom: 24, alignSelf: 'center', padding: 10, borderRadius: 20, backgroundColor: 'rgba(0,0,0,0.58)' }}>
          <ActivityIndicator color="#FFFFFF" />
        </View>
      ) : null}
    </View>
  );
}
