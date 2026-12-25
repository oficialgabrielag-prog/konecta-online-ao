import { useRef, useState } from 'react';
import { Animated } from 'react-native';

export function useVideosState() {
  const [videoCommentsVisible, setVideoCommentsVisible] = useState(false);
  const [videos, setVideos] = useState([]);
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [videoOptionsOpen, setVideoOptionsOpen] = useState(false);
  const [videosLoading, setVideosLoading] = useState(false);
  const [videoLoadingMore, setVideoLoadingMore] = useState(false);
  const [videoHasMore, setVideoHasMore] = useState(true);
  const videoPageLoadingRef = useRef(false);
  const videoFetchedCountRef = useRef(0);
  const videoMusicDiscRotation = useRef(new Animated.Value(0)).current;
  const [videoFilter, setVideoFilter] = useState('Para ti');
  const [videoSearch, setVideoSearch] = useState('');
  const [videoMetrics, setVideoMetrics] = useState({});
  const [videoHeartBurst, setVideoHeartBurst] = useState(0);
  const [videoInlineComments, setVideoInlineComments] = useState([]);
  const [videoSearchVisible, setVideoSearchVisible] = useState(false);
  const videoPreviousScrollY = useRef(0);
  const videoSwipeStartY = useRef(null);
  const filteredVideosRef = useRef([]);
  const selectedVideoRef = useRef(null);
  const videoTouchStartRef = useRef(null);
  return {
    videoCommentsVisible,
    setVideoCommentsVisible,
    videos,
    setVideos,
    selectedVideo,
    setSelectedVideo,
    videoOptionsOpen,
    setVideoOptionsOpen,
    videosLoading,
    setVideosLoading,
    videoLoadingMore,
    setVideoLoadingMore,
    videoHasMore,
    setVideoHasMore,
    videoPageLoadingRef,
    videoFetchedCountRef,
    videoMusicDiscRotation,
    videoFilter,
    setVideoFilter,
    videoSearch,
    setVideoSearch,
    videoMetrics,
    setVideoMetrics,
    videoHeartBurst,
    setVideoHeartBurst,
    videoInlineComments,
    setVideoInlineComments,
    videoSearchVisible,
    setVideoSearchVisible,
    videoPreviousScrollY,
    videoSwipeStartY,
    filteredVideosRef,
    selectedVideoRef,
    videoTouchStartRef
  };
}
