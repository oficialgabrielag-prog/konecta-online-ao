import React, { useEffect, useMemo, useRef, useState } from 'react';
import { LinkifiedText, NativeVideoPlayer, ExpandablePostText, NativeMessageMediaPreview, Brand, Action, DonationTicker } from '../components/native/NativeAppPrimitives';
import { ChevronLeft, MEDLINK_PUBLIC_FEED_URL, MEDLINK_APK_URL, VIDEO_BOTTOM_GRADIENT, ImageIcon, RefreshCw, Heart, MessageCircle, Share2, Globe, BadgeCheck, MoreHorizontal, Play, Pause, Volume2, VolumeX, Timer, Music2, Search, Phone, Video, Menu, UserRound, Trash2, Bell, Sparkles, Mic, Send, Plus, ChevronRight, Check, Circle, ShieldCheck, CheckSquare, Square, Paperclip, X, BookOpen } from './nativeAppConstants';
import useNativeAppState from './state/useNativeAppState';
import { createAdminController } from '../features/admin/nativeAdminController';
import { createAIController } from '../features/ai/nativeAIController';
import { createAuthController } from '../features/auth/nativeAuthController';
import { createNotificationsController } from '../features/notifications/nativeNotificationsController';
import { createFeedInteractionsController } from '../features/feed/nativeFeedInteractionsController';
import { createComposerController } from '../features/composer/nativeComposerController';
import { createSharingController } from '../features/sharing/nativeSharingController';
import { createMusicController } from '../features/music/nativeMusicController';
import { createVideosController } from '../features/videos/nativeVideosController';
import { createStoriesController } from '../features/stories/nativeStoriesController';
import { createExploreController } from '../features/explore/nativeExploreController';
import { createMessagesController } from '../features/messages/nativeMessagesController';
import { createCallsController } from '../features/calls/nativeCallsController';
import { createBooksController } from '../features/books/nativeBooksController';
import { createProfileController } from '../features/profile/nativeProfileController';
import { createEventsController } from '../features/events/nativeEventsController';
import { createProjectsController } from '../features/projects/nativeProjectsController';
import { createOrganizationsController } from '../features/organizations/nativeOrganizationsController';
import { createCommunitiesController } from '../features/communities/nativeCommunitiesController';
import { formatRelativeTime, _formatMusicTime, normalizeRegistrationBirthDate } from '../utils/nativeFormatters';
import NativePostOptionsModal from '../components/native/NativePostOptionsModal';
import { VerifiedBadge, FeedRecommendations, HomeFeedSkeleton, HomePostEntrance, PostMusicControl, FloatingVideoHeart, FloatingVideoComment } from '../components/native/NativeFeedComponents';
import { Text, TextInput } from '../components/native/NativeTypography';
import { Image } from '../components/native/NativeImage';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  ActivityIndicator, Alert, Animated, AppState, BackHandler, FlatList, Keyboard, KeyboardAvoidingView, Platform, ScrollView,
  Pressable, RefreshControl, StatusBar, StyleSheet, Modal, PanResponder,
  Text as NativeText, TextInput as NativeTextInput, View, Linking, Image as NativeImage, DeviceEventEmitter, Share
} from 'react-native';
import { supabase, SUPABASE_URL, SUPABASE_ANON_KEY } from '../../nativeSupabase';
import * as ImagePicker from 'expo-image-picker';
import { VideoView, useVideoPlayer } from 'expo-video';
import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';
import NativeCallManagerLoader from '../../NativeCallManagerLoader';
import { AudioModule, RecordingPresets, useAudioRecorder, useAudioRecorderState, useAudioPlayer, useAudioPlayerStatus, setAudioModeAsync } from 'expo-audio';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SvgXml } from 'react-native-svg';
import { Search as LucideSearch, MessageCircle as LucideMessageCircle, Menu as LucideMenu, Heart as LucideHeart, Share2 as LucideShare2, Plus as LucidePlus } from 'lucide-react-native';
import { WebView } from 'react-native-webview';
import { useFonts, PlusJakartaSans_400Regular, PlusJakartaSans_500Medium, PlusJakartaSans_600SemiBold, PlusJakartaSans_700Bold, PlusJakartaSans_800ExtraBold } from '@expo-google-fonts/plus-jakarta-sans';
import { Lora_400Regular, Lora_400Regular_Italic, Lora_700Bold } from '@expo-google-fonts/lora';
import { fonts, theme } from '../theme/theme';
import { createNativeStyles } from '../theme/nativeStyles';
import NativeHeader from '../../NativeHeader';
import CriarPostPreview from '../../CriarPostPreview';
import VideoFeedPlayer from '../../VideoFeedPlayer';
import VideoFeedList from '../features/videos/VideoFeedList';
import NativeVideosScreen from '../features/videos/NativeVideosScreen';
import { fetchNativeCallHistory } from '../features/calls/nativeCallHistoryService';
import { fetchNativeVideosPage } from '../features/videos/nativeVideosService';
import { fetchNativeFeedPage } from '../features/feed/nativeFeedService';
import { authenticateNativeUser, registerNativeAccount } from '../features/auth/nativeAuthService';
import { fetchNativeConversations, fetchNativeConversationMessages, markNativeConversationRead, findOrCreateNativeConversation } from '../features/messages/nativeMessagesService';
import NativeProfileScreen from '../features/profile/NativeProfileScreen';
import NativeMessagesScreen from '../features/messages/NativeMessagesScreen';
import NativeExploreScreen from '../features/explore/NativeExploreScreen';
import NativeFeedScreen from '../features/feed/NativeFeedScreen';
import NativeVideoPlayerActive from '../features/videos/NativeVideoPlayerActive';
import StoryViewer from '../../StoryViewer';
import mobileAds, { BannerAd, BannerAdSize } from 'react-native-google-mobile-ads';
import NativeBottomNav from '../../NativeBottomNav';
import DestaqueScreen from '../../DestaqueScreen';
import NativeMenuScreen from '../../NativeMenuScreen';
import NativeStickerStore from '../../NativeStickerStore';
import NativeVerificationAdminScreen from '../../NativeVerificationAdminScreen';
import NativeStickerStudio from '../../NativeStickerStudio';
import NativeCreateSheet from '../../NativeCreateSheet';
import NativePdfReader from '../../NativePdfReader';
import NativeIdeaComposer from '../../NativeIdeaComposer';
import NativeBookComposer from '../../NativeBookComposer';
import NativeBookReviews from '../../NativeBookReviews';
// Publicação nativa reutiliza author_books e o Storage já existente; não cria tabelas novas.
import { ChipRow } from '../components/ChipRow';
import { PostActions } from '../components/PostActions';
import { CallHistoryItem } from '../features/calls/CallHistoryItem';
import KonectaIcon from '../../NativeIcon';
import { NATIVE_TAB_BY_ROUTE, resolveKonectaDeepLink } from '../navigation/deepLinks';
import { NativeSettingsScreen, NativeNotificationsScreen, NativeVerificationScreen, NativeSupportScreen, NativeChallengesScreen, NativeEntityDetailScreen, NativePolicyCenterScreen, NativePlansScreen, NativePublicProfileScreen } from '../../NativeExtraScreens';










































// O handler de notificações é registado após o primeiro render, dentro de AppContent.


const COLORS = { ...theme.colors, navy: theme.colors.navy, gold: theme.colors.primaryDark, bg: theme.colors.background, ink: theme.colors.text, line: theme.colors.border };

function AppContent() {
  const [fontsLoaded, fontsError] = useFonts({
    PlusJakartaSans_400Regular, PlusJakartaSans_500Medium, PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold, PlusJakartaSans_800ExtraBold,
    Lora_400Regular, Lora_400Regular_Italic, Lora_700Bold,
  });
  const appState = useNativeAppState();
  const {
    session,
    setSession,
    booting,
    setBooting,
    tab,
    setTab,
    createMenuOpen,
    setCreateMenuOpen,
    feedFilter,
    setFeedFilter,
    selectedEntity,
    setSelectedEntity,
    publicProfileId,
    setPublicProfileId,
    publicProfileReturnTab,
    setPublicProfileReturnTab,
    internalBrowserUrl,
    setInternalBrowserUrl,
    canBrowserGoBack,
    setCanBrowserGoBack,
    internalBrowserRef,
    shareItem,
    setShareItem,
    shareSending,
    setShareSending,
    loading,
    setLoading,
    headerScrolled,
    setHeaderScrolled,
    headerTranslateY,
    previousMainScrollY,
    keyboardVisible,
    setKeyboardVisible,
    email,
    setEmail,
    password,
    setPassword,
    authMode,
    setAuthMode,
    registerStep,
    setRegisterStep,
    registerData,
    setRegisterData,
    registerBusy,
    setRegisterBusy,
    posts,
    setPosts,
    feedHasMore,
    setFeedHasMore,
    feedLoadingMore,
    setFeedLoadingMore,
    feedCursorRef,
    feedLoadingMoreRef,
    postOptionsPost,
    setPostOptionsPost,
    profiles,
    setProfiles,
    postReactions,
    setPostReactions,
    postImageRatios,
    setPostImageRatios,
    expandedPostId,
    setExpandedPostId,
    postCommentsReturnTab,
    setPostCommentsReturnTab,
    expandedPostSnapshot,
    setExpandedPostSnapshot,
    selectedPostImage,
    setSelectedPostImage,
    postComments,
    setPostComments,
    commentReplyTo,
    setCommentReplyTo,
    expandedCommentThreads,
    setExpandedCommentThreads,
    selectedCommentThread,
    setSelectedCommentThread,
    commentDraft,
    setCommentDraft,
    commentStickerPickerOpen,
    setCommentStickerPickerOpen,
    commentStickers,
    setCommentStickers,
    commentStickersLoading,
    setCommentStickersLoading,
    selectedCommentSticker,
    setSelectedCommentSticker,
    homePostLayoutsRef,
    feedAutoMusicPostRef,
    exploreLastY,
    exploreTabsVisible,
    setExploreTabsVisible,
    exploreQuery,
    setExploreQuery,
    exploreCategory,
    setExploreCategory,
    exploreItems,
    setExploreItems,
    exploreHasMore,
    setExploreHasMore,
    exploreLoadingMore,
    setExploreLoadingMore,
    exploreCursorRef,
    exploreLoadingMoreRef,
    people,
    setPeople,
    peopleLoading,
    setPeopleLoading,
    peopleNearbyOnly,
    setPeopleNearbyOnly,
    followingIds,
    setFollowingIds,
    draft,
    setDraft,
    pickedMedia,
    setPickedMedia,
    shareToMedlink,
    setShareToMedlink,
    isProductPost,
    setIsProductPost,
    productPrice,
    setProductPrice,
    productPhone,
    setProductPhone,
    productUrl,
    setProductUrl,
    videoPreviewVisible,
    setVideoPreviewVisible,
    videoTrimStartMs,
    setVideoTrimStartMs,
    videoTrimEndMs,
    setVideoTrimEndMs,
    originalAudioVolume,
    setOriginalAudioVolume,
    pickedMusicTrack,
    setPickedMusicTrack,
    musicTrimStartMs,
    setMusicTrimStartMs,
    musicTrimEndMs,
    setMusicTrimEndMs,
    musicVolume,
    setMusicVolume,
    publishing,
    setPublishing,
    uploadProgress,
    setUploadProgress,
    notifications,
    setNotifications,
    notificationsLoading,
    setNotificationsLoading,
    pushBusy,
    setPushBusy,
    pushDeviceToken,
    setPushDeviceToken,
    pushStatus,
    setPushStatus,
    isAdmin,
    setIsAdmin,
    moderationItems,
    setModerationItems,
    moderationLoading,
    setModerationLoading,
    moderationBusy,
    setModerationBusy,
    moderationReason,
    setModerationReason,
    adminSection,
    setAdminSection,
    adminSubscriptionRequests,
    setAdminSubscriptionRequests,
    adminSubscriptionsLoading,
    setAdminSubscriptionsLoading,
    subscriptionDecisionBusy,
    setSubscriptionDecisionBusy,
    myProfile,
    setMyProfile,
    profileNameDraft,
    setProfileNameDraft,
    profileUsernameDraft,
    setProfileUsernameDraft,
    profileSaving,
    setProfileSaving,
    profileTab,
    setProfileTab,
    profilePosts,
    setProfilePosts,
    profileStats,
    setProfileStats,
    avatarSaving,
    setAvatarSaving,
    conversations,
    setConversations,
    unreadMessagesCount,
    setUnreadMessagesCount,
    conversationSearch,
    setConversationSearch,
    activeConversation,
    setActiveConversation,
    messages,
    setMessages,
    messageImageViewer,
    setMessageImageViewer,
    messageDraft,
    setMessageDraft,
    messageMedia,
    setMessageMedia,
    messageSending,
    setMessageSending,
    messagesLoading,
    setMessagesLoading,
    peerTyping,
    setPeerTyping,
    typingChannelRef,
    typingTimeoutRef,
    conversationMenuOpen,
    setConversationMenuOpen,
    messageAudioRecorder,
    messageRecorderState,
    messageAudioPlayer,
    messageAudioStatus,
    messageAudioPlayingId,
    setMessageAudioPlayingId,
    callHistory,
    setCallHistory,
    callHistoryLoading,
    setCallHistoryLoading,
    callHistoryFilter,
    setCallHistoryFilter,
    musicLibraryTab,
    setMusicLibraryTab,
    musicFavorites,
    setMusicFavorites,
    musicTracks,
    setMusicTracks,
    musicLoading,
    setMusicLoading,
    musicSearch,
    setMusicSearch,
    musicCategories,
    setMusicCategories,
    selectedMusicCategory,
    setSelectedMusicCategory,
    activeMusicTrack,
    setActiveMusicTrack,
    musicPlayer,
    musicStatus,
    books,
    setBooks,
    booksLoading,
    setBooksLoading,
    bookSearch,
    setBookSearch,
    selectedBook,
    setSelectedBook,
    selectedChapter,
    setSelectedChapter,
    pdfReaderBook,
    setPdfReaderBook,
    pdfReaderPage,
    setPdfReaderPage,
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
    videoTouchStartRef,
    aiConversations,
    setAiConversations,
    aiHistoryOpen,
    setAiHistoryOpen,
    aiHistoryLoading,
    setAiHistoryLoading,
    aiTickerTranslate,
    aiConversationId,
    setAiConversationId,
    aiMessages,
    setAiMessages,
    aiListRef,
    aiDraft,
    setAiDraft,
    aiAttachment,
    setAiAttachment,
    aiBusy,
    setAiBusy,
    aiPaused,
    setAiPaused,
    aiError,
    setAiError,
    communities,
    setCommunities,
    communitiesLoading,
    setCommunitiesLoading,
    communitySearch,
    setCommunitySearch,
    communityFilter,
    setCommunityFilter,
    communityName,
    setCommunityName,
    communityDescription,
    setCommunityDescription,
    communityBusy,
    setCommunityBusy,
    showCreateCommunity,
    setShowCreateCommunity,
    storyReactionMap,
    setStoryReactionMap,
    storyViewCounts,
    setStoryViewCounts,
    stories,
    setStories,
    storiesLoading,
    setStoriesLoading,
    storyCaption,
    setStoryCaption,
    storyMedia,
    setStoryMedia,
    storyMusicTrack,
    setStoryMusicTrack,
    storyMusicPickerOpen,
    setStoryMusicPickerOpen,
    storyBusy,
    setStoryBusy,
    selectedStory,
    setSelectedStory,
    events,
    setEvents,
    eventsLoading,
    setEventsLoading,
    eventTitle,
    setEventTitle,
    eventDescription,
    setEventDescription,
    eventStartsAt,
    setEventStartsAt,
    eventVenue,
    setEventVenue,
    eventCoverUrl,
    setEventCoverUrl,
    eventSearch,
    setEventSearch,
    eventScope,
    setEventScope,
    eventBusy,
    setEventBusy,
    showCreateEvent,
    setShowCreateEvent,
    projects,
    setProjects,
    projectsLoading,
    setProjectsLoading,
    projectTitle,
    setProjectTitle,
    projectDescription,
    setProjectDescription,
    projectCategory,
    setProjectCategory,
    projectSubcategory,
    setProjectSubcategory,
    projectCoverUrl,
    setProjectCoverUrl,
    projectApplicationMessage,
    setProjectApplicationMessage,
    projectBusy,
    setProjectBusy,
    organizations,
    setOrganizations,
    organizationsLoading,
    setOrganizationsLoading,
    organizationName,
    setOrganizationName,
    organizationCategory,
    setOrganizationCategory,
    organizationSubcategory,
    setOrganizationSubcategory,
    organizationDescription,
    setOrganizationDescription,
    organizationMission,
    setOrganizationMission,
    organizationWebsite,
    setOrganizationWebsite,
    organizationEmail,
    setOrganizationEmail,
    organizationPhone,
    setOrganizationPhone,
    organizationAddress,
    setOrganizationAddress,
    organizationMunicipality,
    setOrganizationMunicipality,
    organizationLogoUrl,
    setOrganizationLogoUrl,
    organizationCoverUrl,
    setOrganizationCoverUrl,
    organizationMediaBusy,
    setOrganizationMediaBusy,
    organizationProvince,
    setOrganizationProvince,
    organizationBusy,
    setOrganizationBusy,
    organizationCategoryFilter,
    setOrganizationCategoryFilter,
    organizationProvinceFilter,
    setOrganizationProvinceFilter,
    organizationSearch,
    setOrganizationSearch,
    organizationMineOnly,
    setOrganizationMineOnly,
    organizationVerifiedOnly,
    setOrganizationVerifiedOnly
  } = appState;


  const { chooseMedia, uploadToStorage, chooseEntityCover, chooseOrganizationAsset, publishPost } =
    createComposerController({ supabase, Alert, ImagePicker, fetchImpl: fetch, FormDataImpl: FormData, loadFeed: (...args) => loadFeed(...args), state: appState });
  const { loadConversations, loadMessages, openConversationWith, chooseMessageMedia, toggleMessageRecording, playMessageAudio, handleMessageDraftChange, sendNativeMessage } =
    createMessagesController({ supabase, Alert, ImagePicker, AudioModule, setAudioModeAsync, uploadToStorage: (...args) => uploadToStorage(...args), state: appState });
  const { loadMyProfile, openPublicProfile, loadProfileOverview, toggleFollow, changeAvatar, saveProfile } =
    createProfileController({ supabase, Alert, state: appState, uploadToStorage: (...args) => uploadToStorage(...args) });
  const { resolveStoryPhotoUrl, loadStories, openStory, toggleStoryReaction, replyToStoryByMessage, chooseStoryPhoto, publishStory } =
    createStoriesController({ supabase, Alert, ImagePicker, uploadToStorage: (...args) => uploadToStorage(...args), openConversationWith, state: appState });
  const { loadPostComments, togglePostLike, openCommentStickerPicker, publishComment } =
    createFeedInteractionsController({ supabase, Alert, state: appState });
  const { loadNotifications, markNotificationRead, markAllNotificationsRead, activateNativePush, deactivateNativePush, openNotification } =
    createNotificationsController({ supabase, Alert, Notifications, Constants, Platform, Linking, loadPostComments, openPublicProfile, resolveStoryPhotoUrl, openStory, state: appState });
  const { sendInternalShare } =
    createSharingController({ supabase, Alert, loadMessages, loadConversations, state: appState });
  const { loadAdminAccess, loadModerationInbox, decideModeration, loadAdminSubscriptionRequests, reviewAdminSubscription } =
    createAdminController({ supabase, Alert, state: appState });
  const { loadAIConversations, loadAIStatus, openAIConversation, pickAIImage, sendAIMessage } =
    createAIController({ supabase, Alert, ImagePicker, SUPABASE_URL, SUPABASE_ANON_KEY, fetchImpl: fetch, state: appState });
  const { updateRegisterField, nextRegisterStep, signIn } =
    createAuthController({ supabase, Alert, state: appState });
  const { loadEvents, createEvent, respondToEvent } =
    createEventsController({ supabase, Alert, state: appState });
  const { loadProjects, createProject, applyToProject } =
    createProjectsController({ supabase, Alert, state: appState });
  const { loadOrganizations, createOrganization, toggleOrganizationFollow } =
    createOrganizationsController({ supabase, Alert, state: appState });
  const { loadCommunities, createCommunity, toggleCommunityMembership } =
    createCommunitiesController({ supabase, Alert, state: appState });
  const { loadCallHistory } = createCallsController({ supabase, Alert, state: appState });
  const { loadBooks, openBook } = createBooksController({ supabase, Alert, state: appState });
  const { loadMusicLibrary, chooseMusicForPost, adjustMusicTrim, changeMusicVolume, openMusicTrack, toggleMusicFavorite } =
    createMusicController({ supabase, Alert, AsyncStorage, state: appState });
  const { loadVideos, handleVideoTouchStart, handleVideoTouchEnd, selectVideoFilter, closeVideoExperience } =
    createVideosController({ supabase, Alert, fetchNativeVideosPage, state: appState });
  const { loadPeople, loadExploreCategory, loadMoreExplorePublications } =
    createExploreController({ supabase, Alert, state: appState });
  const { loadConversations, loadMessages, openConversationWith, chooseMessageMedia, toggleMessageRecording, playMessageAudio, handleMessageDraftChange, sendNativeMessage } =
    createMessagesController({ supabase, Alert, ImagePicker, AudioModule, setAudioModeAsync, uploadToStorage: (...args) => uploadToStorage(...args), state: appState });
  const { loadCallHistory } = createCallsController({ supabase, Alert, state: appState });
  const { loadBooks, openBook } = createBooksController({ supabase, Alert, state: appState });
  const { loadMusicLibrary, chooseMusicForPost, adjustMusicTrim, changeMusicVolume, openMusicTrack, toggleMusicFavorite } =
    createMusicController({ supabase, Alert, AsyncStorage, state: appState });
  const { loadVideos, handleVideoTouchStart, handleVideoTouchEnd, selectVideoFilter, closeVideoExperience } =
    createVideosController({ supabase, Alert, fetchNativeVideosPage, state: appState });
  const { resolveStoryPhotoUrl, loadStories, openStory, toggleStoryReaction, replyToStoryByMessage, chooseStoryPhoto, publishStory } =
    createStoriesController({ supabase, Alert, ImagePicker, uploadToStorage: (...args) => uploadToStorage(...args), openConversationWith, state: appState });

  const { chooseMedia, uploadToStorage, chooseEntityCover, chooseOrganizationAsset, publishPost } =
    createComposerController({ supabase, Alert, ImagePicker, fetchImpl: fetch, FormDataImpl: FormData, loadFeed: (...args) => loadFeed(...args), state: appState });
  const { loadConversations, loadMessages, openConversationWith, chooseMessageMedia, toggleMessageRecording, playMessageAudio, handleMessageDraftChange, sendNativeMessage } =
    createMessagesController({ supabase, Alert, ImagePicker, AudioModule, setAudioModeAsync, uploadToStorage: (...args) => uploadToStorage(...args), state: appState });
  const { loadMyProfile, openPublicProfile, loadProfileOverview, toggleFollow, changeAvatar, saveProfile } =
    createProfileController({ supabase, Alert, state: appState, uploadToStorage: (...args) => uploadToStorage(...args) });
  const { resolveStoryPhotoUrl, loadStories, openStory, toggleStoryReaction, replyToStoryByMessage, chooseStoryPhoto, publishStory } =
    createStoriesController({ supabase, Alert, ImagePicker, uploadToStorage: (...args) => uploadToStorage(...args), openConversationWith, state: appState });
  const { loadPostComments, togglePostLike, openCommentStickerPicker, publishComment } =
    createFeedInteractionsController({ supabase, Alert, state: appState });
  const { loadNotifications, markNotificationRead, markAllNotificationsRead, activateNativePush, deactivateNativePush, openNotification } =
    createNotificationsController({ supabase, Alert, Notifications, Constants, Platform, Linking, loadPostComments, openPublicProfile, resolveStoryPhotoUrl, openStory, state: appState });
  const { sendInternalShare } =
    createSharingController({ supabase, Alert, loadMessages, loadConversations, state: appState });
  const { loadAdminAccess, loadModerationInbox, decideModeration, loadAdminSubscriptionRequests, reviewAdminSubscription } =
    createAdminController({ supabase, Alert, state: appState });
  const { loadAIConversations, loadAIStatus, openAIConversation, pickAIImage, sendAIMessage } =
    createAIController({ supabase, Alert, ImagePicker, SUPABASE_URL, SUPABASE_ANON_KEY, fetchImpl: fetch, state: appState });
  const { updateRegisterField, nextRegisterStep, signIn } =
    createAuthController({ supabase, Alert, state: appState });
  const { loadEvents, createEvent, respondToEvent } =
    createEventsController({ supabase, Alert, state: appState });
  const { loadProjects, createProject, applyToProject } =
    createProjectsController({ supabase, Alert, state: appState });
  const { loadOrganizations, createOrganization, toggleOrganizationFollow } =
    createOrganizationsController({ supabase, Alert, state: appState });
  const { loadCommunities, createCommunity, toggleCommunityMembership } =
    createCommunitiesController({ supabase, Alert, state: appState });
  const { loadCallHistory } = createCallsController({ supabase, Alert, state: appState });
  const { loadBooks, openBook } = createBooksController({ supabase, Alert, state: appState });
  const { loadMusicLibrary, chooseMusicForPost, adjustMusicTrim, changeMusicVolume, openMusicTrack, toggleMusicFavorite } =
    createMusicController({ supabase, Alert, AsyncStorage, state: appState });
  const { loadVideos, handleVideoTouchStart, handleVideoTouchEnd, selectVideoFilter, closeVideoExperience } =
    createVideosController({ supabase, Alert, fetchNativeVideosPage, state: appState });
  const { loadPeople, loadExploreCategory, loadMoreExplorePublications } =
    createExploreController({ supabase, Alert, state: appState });


























  // Estado explícito do fluxo de registo nativo. Evita referências a setters inexistentes
  // e mantém os dados entre passos até a conta ser criada.






















































































































  useEffect(() => {
    const show = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow', () => setKeyboardVisible(true));
    const hide = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide', () => setKeyboardVisible(false));
    return () => { show.remove(); hide.remove(); };
  }, []);
  const handleMainScroll = (event) => {
    const y = Math.max(0, event.nativeEvent.contentOffset.y || 0);
    const previous = previousMainScrollY.current;
    setHeaderScrolled(y > 10);
    if (y < 12 || y < previous - 3) {
      Animated.spring(headerTranslateY, { toValue: 0, useNativeDriver: true, speed: 22, bounciness: 0 }).start();
    } else if (y > previous + 3 && y > 40) {
      Animated.timing(headerTranslateY, { toValue: -58, duration: 170, useNativeDriver: true }).start();
    }
    previousMainScrollY.current = y;

    // Só a publicação que ocupa o centro da área visível pode reproduzir música.
    if (tab === 'Início') {
      const viewportHeight = Number(event.nativeEvent.layoutMeasurement?.height || 680);
      const focusY = y + viewportHeight * 0.52;
      const visible = Object.entries(homePostLayoutsRef.current)
        .map(([id, box]) => ({ id, ...box, distance: Math.abs((box.y + box.height / 2) - focusY) }))
        .filter(box => box.y < y + viewportHeight && box.y + box.height > y)
        .sort((a, b) => a.distance - b.distance)[0];
      const nextPost = visible ? posts.find(post => String(post.id) === String(visible.id)) : null;
      const nextTrack = nextPost?.music_track;
      if (nextTrack?.audio_url && feedAutoMusicPostRef.current !== nextPost.id) {
        feedAutoMusicPostRef.current = nextPost.id;
        try {
          musicPlayer.pause();
          musicPlayer.loop = false;
          musicPlayer.volume = Math.max(0, Math.min(1, Number(nextPost.music_volume ?? 0.8)));
          musicPlayer.replace({ uri: nextTrack.audio_url, name: [nextTrack.title, nextTrack.artist].filter(Boolean).join(' — ') || 'KONECTA Music' });
          Promise.resolve(musicPlayer.seekTo(Math.max(0, Number(nextPost.music_start_ms || 0)) / 1000))
            .then(() => { if (tab === 'Início' && feedAutoMusicPostRef.current === nextPost.id) musicPlayer.play(); })
            .catch(error => console.warn('[KONECTA Feed Music] playback:', error?.message || error));
          setActiveMusicTrack(nextTrack);
        } catch (error) { console.warn('[KONECTA Feed Music] init:', error?.message || error); }
      } else if (!nextTrack?.audio_url && feedAutoMusicPostRef.current !== null) {
        feedAutoMusicPostRef.current = null;
        try { musicPlayer.pause(); } catch {}
        setActiveMusicTrack(null);
      }
    }
  };
  useEffect(() => {
    previousMainScrollY.current = 0;
    headerTranslateY.setValue(0);
    setHeaderScrolled(false);
    if (tab === 'Vídeos') { videoPreviousScrollY.current = 0; }
    if (tab !== 'Início' && !(tab === 'Vídeos' && selectedVideo) && feedAutoMusicPostRef.current !== null) {
      feedAutoMusicPostRef.current = null;
      try { musicPlayer.pause(); } catch {}
    }
  }, [tab, headerTranslateY, selectedVideo]);
  useEffect(() => { if (tab === 'Vídeos') setVideoSearchVisible(false); }, [tab]);


















  useEffect(() => {
    videoMusicDiscRotation.stopAnimation();
    videoMusicDiscRotation.setValue(0);
    if (!selectedVideo?.music_track || !musicStatus?.playing) return undefined;
    const spin = Animated.loop(Animated.timing(videoMusicDiscRotation, {
      toValue: 1, duration: 4200, useNativeDriver: true
    }));
    spin.start();
    return () => spin.stop();
  }, [selectedVideo?.id, selectedVideo?.music_track?.id, musicStatus?.playing, videoMusicDiscRotation]);
  const videoMusicDiscRotate = videoMusicDiscRotation.interpolate({
    inputRange: [0, 1], outputRange: ['0deg', '360deg']
  });


  const filteredVideos = useMemo(() => {
    const query = videoSearch.trim().toLowerCase();
    const filtered = videos.filter(video => {
      const matches = !query || String(video.caption || '').toLowerCase().includes(query)
        || String(video.author?.display_name || '').toLowerCase().includes(query)
        || String(video.author?.username || '').toLowerCase().includes(query);
      return matches && (videoFilter !== 'Seguindo' || followingIds.includes(video.author_id));
    });
    return filtered.sort((a, b) => videoFilter === 'Tendências'
      ? ((videoMetrics[b.post_id]?.likes || 0) + (videoMetrics[b.post_id]?.comments || 0)) - ((videoMetrics[a.post_id]?.likes || 0) + (videoMetrics[a.post_id]?.comments || 0))
      : new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime());
  }, [videos, videoSearch, videoFilter, followingIds, videoMetrics]);

  // O leitor está dentro de uma Modal com controlos Pressable e VideoView.
  // Registamos os pontos de toque na própria View para que o swipe vertical
  // não dependa da disputa de responder entre o vídeo nativo e os botões.



  filteredVideosRef.current = filteredVideos;
  selectedVideoRef.current = selectedVideo;

  
  
  // A pesquisa apresenta o primeiro resultado diretamente no feed vertical, sem uma lista separada.
  useEffect(() => {
    if (!videoSearch.trim()) return;
    const firstResult = filteredVideos[0];
    if (firstResult && String(firstResult.id) !== String(selectedVideo?.id)) setSelectedVideo(firstResult);
  }, [videoSearch, filteredVideos, selectedVideo?.id]);

  
  



































































  useEffect(() => {
    let active = true;
    const openNativeLink = async (url) => {
      const route = resolveKonectaDeepLink(url);
      if (!route) return;
      const target = NATIVE_TAB_BY_ROUTE[route.type];
      if (!target) return;
      setTab(target);
      if (target === 'Mensagens') {
        setActiveConversation(null);
        setConversationMenuOpen(false);
      }
      if (route.type === 'public-profile' && route.params?.username) {
        const {data} = await supabase.from('profiles').select('user_id').eq('username',route.params.username).maybeSingle();
        if (active && data?.user_id) openPublicProfile(data.user_id);
      }
      if (['community','organization','project'].includes(route.type)) {
        const kind = route.type;
        const table = kind === 'community' ? 'communities' : kind === 'organization' ? 'organizations' : 'projects';
        const key = kind === 'project' ? 'id' : 'slug';
        const value = route.params?.[key] || route.params?.slug || route.params?.id;
        if (value) {
          const {data} = await supabase.from(table).select('id').eq(key,value).maybeSingle();
          if (active && data?.id) { setSelectedEntity({kind,id:data.id,returnTab:target}); setTab('Detalhes'); }
        }
      }
      if (route.type === 'video' && route.params?.id) {
        const {data} = await supabase.from('videos').select('id,post_id,author_id,video_url,thumbnail_url,created_at,status').eq('id',route.params.id).maybeSingle();
        if (active && data) { setSelectedVideo(data); setTab('Vídeos'); }
      }
      if (route.type === 'story' && route.params?.id) {
        const {data} = await supabase.from('stories').select('id,author_id,caption,photo_url,created_at,expires_at').eq('id',route.params.id).maybeSingle();
        if (active && data) {
          const {data:author} = await supabase.from('profiles').select('user_id,display_name,username,avatar_url, is_verified').eq('user_id',data.author_id).maybeSingle();
          const story={...data,author:author||{}};
          setStories(current=>[story,...current.filter(item=>item.id!==story.id)]);
          setSelectedStory(story);
          setTab('Histórias');
        }
      }
    };
    Linking.getInitialURL().then(url => { if (active && url) openNativeLink(url); }).catch(() => {});
    const subscription = Linking.addEventListener('url', ({ url }) => openNativeLink(url));
    return () => { active = false; subscription.remove(); };
  }, []);

  useEffect(() => {
    try {
      Promise.resolve(setAudioModeAsync({ playsInSilentMode: true, interruptionMode: 'duckOthers' }))
        .catch(error => console.warn('[KONECTA Audio] Não foi possível configurar o áudio:', error?.message || error));
    } catch (error) {
      console.warn('[KONECTA Audio] Módulo de áudio indisponível:', error?.message || error);
    }
  }, []);
  useEffect(() => {
    // Notificações são configuradas após o primeiro render; falhas não bloqueiam o arranque.
    const timer = setTimeout(() => {
      try {
        Notifications.setNotificationHandler({
          handleNotification: async () => ({
            shouldPlaySound: true,
            shouldSetBadge: true,
            shouldShowBanner: true,
            shouldShowList: true
          })
        });
      } catch (error) {
        console.warn('[KONECTA Notifications] Handler indisponível:', error?.message || error);
      }
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const subscription = DeviceEventEmitter.addListener('konecta:open-internal-link', url => {
      if (typeof url === 'string' && /^https:\/\//i.test(url)) {
        setInternalBrowserUrl(url);
        setCanBrowserGoBack(false);
      }
    });
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    let active = true;
    supabase.auth.getSession()
      .then(({data}) => { if (active) setSession(data.session); })
      .catch(error => { console.warn('KONECTA sessão inicial:', error?.message || error); })
      .finally(() => { if (active) setBooting(false); });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (active) setSession(nextSession);
    });
    return () => { active = false; listener.subscription.unsubscribe(); };
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      try { Promise.resolve(mobileAds().initialize()).catch(error => console.warn('[KONECTA Ads] Inicialização:', error?.message || error)); }
      catch (error) { console.warn('[KONECTA Ads] Módulo indisponível:', error?.message || error); }
    }, 1500);
    return () => clearTimeout(timer);
  }, []);

  const openMedlinkApp = () => {
    Linking.openURL('medlink://').catch(() => Linking.openURL(MEDLINK_APK_URL).catch(() => Alert.alert('MEDLINK', 'Não foi possível abrir o aplicativo nem iniciar o download.')));
  };

  const loadFeed = async (force = false) => {
    const cacheKey = session?.user?.id ? 'konecta_feed_v3_' + session.user.id : null;
    let cached = null;
    if (cacheKey) {
      try {
        const raw = await AsyncStorage.getItem(cacheKey);
        cached = raw ? JSON.parse(raw) : null;
        if (cached?.posts) {
          setPosts(cached.posts.filter(post => !post.video_url));
          const cachedTail = cached.posts[cached.posts.length - 1];
          feedCursorRef.current = cachedTail?.created_at && cachedTail?.id
            ? { created_at: cachedTail.created_at, id: cachedTail.id }
            : null;
          setFeedHasMore((cached.posts || []).length >= 15);
          setProfiles(cached.profiles || {});
          setPostReactions(cached.reactions || {});
        }
        if (!force && cached?.savedAt && Date.now() - cached.savedAt < 120000 &&
            (cached.posts || []).some(post => post?.origin === 'medlink')) {
          setLoading(false);
          return;
        }
      } catch (_) {
        cached = null;
      }
    }

    if (force) {
      feedCursorRef.current = null;
      setFeedHasMore(true);
    }
    setLoading(true);
    try {
      const page = await fetchNativeFeedPage(supabase, {
        userId: session?.user?.id,
        limit: 15,
        includeMedlink: true,
        medlinkFeedUrl: MEDLINK_PUBLIC_FEED_URL
      });
      feedCursorRef.current = page.cursor;
      setFeedHasMore(page.hasMore);
      setPosts(page.posts);
      setPostReactions(page.reactions);
      setProfiles(page.profiles);
      if (cacheKey) {
        AsyncStorage.setItem(cacheKey, JSON.stringify({
          savedAt: Date.now(),
          posts: page.posts,
          profiles: page.profiles,
          reactions: page.reactions
        })).catch(() => {});
      }
    } catch (error) {
      if (!cached?.posts) setPosts([]);
      Alert.alert(
        'Feed',
        cached?.posts?.length
          ? 'Sem ligação. A mostrar as publicações guardadas.'
          : error?.message || 'Não foi possível carregar as publicações.'
      );
    } finally {
      setLoading(false);
    }
  };

  const loadNextFeed = async () => {
    if (!session?.user?.id || !feedHasMore || feedLoadingMoreRef.current || !feedCursorRef.current) return;
    feedLoadingMoreRef.current = true;
    setFeedLoadingMore(true);
    const cursor = feedCursorRef.current;
    try {
      const page = await fetchNativeFeedPage(supabase, {
        userId: session.user.id,
        cursor,
        limit: 15
      });
      if (page.empty) {
        setFeedHasMore(false);
        return;
      }

      feedCursorRef.current = page.cursor;
      setFeedHasMore(page.hasMore);
      setProfiles(current => ({ ...current, ...page.profiles }));
      setPostReactions(current => ({ ...current, ...page.reactions }));
      setPosts(current => {
        const seen = new Set(current.map(post => String(post.id)));
        const merged = [...current, ...page.posts.filter(post => !seen.has(String(post.id)))];
        AsyncStorage.setItem(
          'konecta_feed_v3_' + session.user.id,
          JSON.stringify({
            savedAt: Date.now(),
            posts: merged,
            profiles: { ...profiles, ...page.profiles },
            reactions: { ...postReactions, ...page.reactions }
          })
        ).catch(() => {});
        return merged;
      });
    } catch (error) {
      console.warn('[KONECTA Feed] Próxima página:', error?.message || error);
    } finally {
      feedLoadingMoreRef.current = false;
      setFeedLoadingMore(false);
    }
  };

  useEffect(() => { if (session) { loadFeed(); loadMyProfile(); } }, [session]);

  

  

  useEffect(() => {
    const hashtagListener = DeviceEventEmitter.addListener('konecta:open-hashtag', rawTag => {
      const tag = String(rawTag || '').trim().replace(/^#/, '');
      if (!tag) return;
      setExploreQuery(tag);
      setExploreCategory('Publicações');
      setExploreTabsVisible(true);
      setTab('Explorar');
      void loadExploreCategory('Publicações', tag, false);
    });
    const mentionListener = DeviceEventEmitter.addListener('konecta:open-mention', async rawUsername => {
      const username = String(rawUsername || '').trim().replace(/^@/, '').toLowerCase();
      if (!username) return;
      const { data, error } = await supabase.from('profiles').select('user_id').eq('username', username).maybeSingle();
      if (error) return Alert.alert('Perfil', error.message);
      if (data?.user_id) openPublicProfile(data.user_id);
      else Alert.alert('Perfil', 'Não foi encontrado um utilizador com esse nome.');
    });
    return () => { hashtagListener.remove(); mentionListener.remove(); };
  }, [session?.user?.id]);

  

  

  

  

  

  

  

  useEffect(() => { if (session && tab === 'Explorar') loadExploreCategory(exploreCategory,''); }, [session, tab]);
  useEffect(() => { if (session && tab === 'Perfil') loadProfileOverview(); }, [session, tab]);

  

  

  

  

  

  

  useEffect(() => {
    if (messageAudioPlayingId && !messageAudioStatus.playing && messageAudioStatus.currentTime > 0 && messageAudioStatus.duration > 0 && messageAudioStatus.currentTime >= messageAudioStatus.duration) setMessageAudioPlayingId(null);
  }, [messageAudioPlayingId, messageAudioStatus.playing, messageAudioStatus.currentTime, messageAudioStatus.duration]);

  

  

  useEffect(() => {
    if (session && tab === 'Mensagens') loadConversations();
  }, [session, tab]);

  

  useEffect(() => {
    if (session && tab === 'Histórico de chamadas') loadCallHistory();
  }, [session, tab]);


  
      
  
  useEffect(() => {
    if (selectedStory || tab !== 'Início' || !feedAutoMusicPostRef.current) return;
    const post = posts.find(item => String(item.id) === String(feedAutoMusicPostRef.current));
    const track = post?.music_track;
    if (!track?.audio_url) return;
    try {
      musicPlayer.pause();
      musicPlayer.loop = false;
      musicPlayer.volume = Math.max(0, Math.min(1, Number(post.music_volume ?? 0.8)));
      musicPlayer.replace({ uri: track.audio_url, name: [track.title, track.artist].filter(Boolean).join(' — ') || 'KONECTA Music' });
      Promise.resolve(musicPlayer.seekTo(Math.max(0, Number(post.music_start_ms || 0)) / 1000))
        .then(() => { if (!selectedStory && tab === 'Início') musicPlayer.play(); })
        .catch(error => console.warn('[KONECTA Feed Music] resume after Story:', error?.message || error));
      setActiveMusicTrack(track);
    } catch (error) { console.warn('[KONECTA Feed Music] resume after Story:', error?.message || error); }
  }, [selectedStory]);

  useEffect(() => { if (session && tab === 'Música') loadMusicLibrary(); }, [session, tab]);
  useEffect(() => { AsyncStorage.getItem('konecta_music_favorites').then(raw => { if (raw) setMusicFavorites(JSON.parse(raw)); }).catch(() => {}); }, []);
    useEffect(() => {
    if (musicStatus.playing && activeMusicTrack?._clipEndMs && musicStatus.currentTime * 1000 >= activeMusicTrack._clipEndMs) musicPlayer.pause();
  }, [musicStatus.currentTime, musicStatus.playing, activeMusicTrack?._clipEndMs]);
  useEffect(() => {
    // O VideoFeedPlayer é o único responsável pelo áudio do vídeo aberto.
    // Evita que a página e o player façam replace/seek/play simultaneamente no mesmo AudioPlayer.
    if (!selectedVideo || tab !== 'Vídeos') {
      try { musicPlayer.pause(); musicPlayer.loop = false; } catch {}
      setActiveMusicTrack(null);
    }
  }, [selectedVideo?.id, tab]);

  

  

  useEffect(() => { if (session && tab === 'Biblioteca') loadBooks(''); }, [session, tab]);

  
  useEffect(() => { if (session && tab === 'Vídeos') loadVideos(); }, [session, tab]);

  useEffect(() => {
    if (tab !== 'Vídeos' || selectedVideo || videosLoading || !videos.length) return;
    const first = filteredVideos[0];
    if (first) setSelectedVideo(first);
  }, [tab, selectedVideo, videos, videosLoading, filteredVideos]);

  useEffect(() => {
    let active = true;
    const postId = selectedVideo?.post_id;
    if (!postId) { setVideoInlineComments([]); return () => { active = false; }; }
    (async () => {
      const { data, error } = await supabase.from('post_comments')
        .select('id, body, author_id, created_at')
        .eq('post_id', postId).eq('status', 'published')
        .order('created_at', { ascending: false }).limit(3);
      if (error) { if (active) setVideoInlineComments([]); return; }
      const rows = data || [];
      const authorIds = [...new Set(rows.map(row => row.author_id).filter(Boolean))];
      const { data: profilesData } = authorIds.length
        ? await supabase.from('profiles').select('user_id, display_name, username, is_verified').in('user_id', authorIds)
        : { data: [] };
      const profileMap = {};
      (profilesData || []).forEach(profile => { profileMap[profile.user_id] = profile; });
      if (active) setVideoInlineComments(rows.map(row => ({ ...row, author: profileMap[row.author_id] || {} })).reverse());
    })();
    return () => { active = false; };
  }, [selectedVideo?.id, selectedVideo?.post_id]);



  
  
      
  
  
  useEffect(() => { if (session && (tab === 'Histórias' || (tab === 'Início' && stories.length === 0))) loadStories(); }, [session, tab, stories.length]);
  
  
  
  useEffect(() => { if (session) loadAdminAccess(); else setIsAdmin(false); }, [session]);
  
  
  useEffect(() => {
    if (session && isAdmin && tab === 'Admin') {
      loadModerationInbox();
      loadAdminSubscriptionRequests();
    }
  }, [session, isAdmin, tab]);

  

  

  

  

  

  

  

  

  

  useEffect(() => { if (session && tab === 'Eventos') loadEvents(); }, [session, tab]);
  useEffect(() => { if (session && tab === 'Projetos') loadProjects(); }, [session, tab]);
  useEffect(() => { if (session && tab === 'Organizações') loadOrganizations(); }, [session, tab]);

  

  

  

  useEffect(() => { if (session && tab === 'Comunidades') loadCommunities(); }, [session, tab]);

  
  
  useEffect(() => {
    const animation = Animated.loop(Animated.sequence([
      Animated.timing(aiTickerTranslate, { toValue: -180, duration: 5200, useNativeDriver: true }),
      Animated.timing(aiTickerTranslate, { toValue: 0, duration: 0, useNativeDriver: true })
    ]));
    animation.start();
    return () => animation.stop();
  }, [aiTickerTranslate]);

  
  
  
  useEffect(() => { if (session && tab === 'KONECTA AI') { loadAIStatus(); loadAIConversations(); } }, [session, tab]);

  useEffect(() => {
    if (!activeConversation?.id) return;
    const channel = supabase.channel('native-messages-' + activeConversation.id)
      .on('broadcast', { event: 'typing' }, payload => {
        if (payload?.payload?.user_id === session?.user?.id) return;
        setPeerTyping(Boolean(payload?.payload?.is_typing));
        if (payload?.payload?.is_typing) {
          clearTimeout(typingTimeoutRef.current);
          typingTimeoutRef.current = setTimeout(() => setPeerTyping(false), 2200);
        }
      })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: 'conversation_id=eq.' + activeConversation.id }, payload => {
        if (payload.new.sender_id !== session?.user?.id) {
          setMessages(current => current.some(m => m.id === payload.new.id) ? current : [...current, payload.new]);
          const readAt = payload.new.created_at || new Date().toISOString();
          supabase.from('conversation_members').update({ last_read_at: readAt })
            .eq('conversation_id', activeConversation.id).eq('user_id', session?.user?.id)
            .then(() => { void loadConversations(); });
        }
      }).subscribe(status => { if (status === 'SUBSCRIBED') typingChannelRef.current = channel; });
    return () => { typingChannelRef.current = null; clearTimeout(typingTimeoutRef.current); setPeerTyping(false); supabase.removeChannel(channel); };
  }, [activeConversation?.id, session?.user?.id]);

  // Keep the inbox preview and unread badge fresh even when another conversation receives a message.
  // Realtime only delivers rows visible to this authenticated user's existing Supabase policies.
  useEffect(() => {
    const userId = session?.user?.id;
    if (!userId) return;
    const channel = supabase.channel('native-inbox-' + userId)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, payload => {
        if (!payload.new || payload.new.sender_id === userId) return;
        if (payload.new.conversation_id === activeConversation?.id) return;
        void loadConversations();
      }).subscribe();
    return () => { void supabase.removeChannel(channel); };
  }, [session?.user?.id, activeConversation?.id]);

  
  
  useEffect(() => {
    if (!session?.user?.id) return;
    // Regista o token deste dispositivo no login; o pedido de permissão do Android é apresentado pelo sistema.
    void activateNativePush(true);
  }, [session?.user?.id]);

  useEffect(() => {
    if (!session?.user?.id) return;
    const subscription = AppState.addEventListener('change', async state => {
      if (state !== 'active') return;
      try {
        const permission = await Notifications.getPermissionsAsync();
        if (permission.status === 'granted') {
          void activateNativePush(true);
        } else {
          setPushStatus(permission.canAskAgain === false
            ? 'Notificações bloqueadas nas definições do dispositivo.'
            : 'Permissão de notificações ainda não concedida.');
        }
      } catch (error) {
        console.warn('[KONECTA Notifications] Não foi possível atualizar a permissão:',error?.message||error);
      }
    });
    return () => subscription.remove();
  }, [session?.user?.id]);

  useEffect(() => {
    if (!session) return;
    const receivedListener = Notifications.addNotificationReceivedListener(() => {
      void loadNotifications();
    });
    const responseListener = Notifications.addNotificationResponseReceivedListener(response => {
      const data = response.notification.request.content.data || {};
      const destination = data.action_url || data.url || data.deep_link || '';
      if (destination || data.target_type || data.type) {
        void openNotification({...data,action_url:destination},{markRead:false});
      } else {
        setTab('Notificações');
        void loadNotifications();
      }
    });
    return () => { receivedListener.remove(); responseListener.remove(); };
  }, [session?.user?.id]);

  
  useEffect(() => {
    const userId = session?.user?.id;
    if (!userId) return;
    const channel = supabase.channel('native-notifications-' + userId)
      .on('postgres_changes',{event:'INSERT',schema:'public',table:'notifications',filter:'user_id=eq.'+userId},()=>{void loadNotifications();})
      .on('postgres_changes',{event:'INSERT',schema:'public',table:'admin_message_recipients',filter:'recipient_id=eq.'+userId},()=>{void loadNotifications();})
      .subscribe();
    return () => { void supabase.removeChannel(channel); };
  },[session?.user?.id]);

    
    

  useEffect(() => { if (session) loadNotifications(); }, [session]);
  useEffect(() => { if (session && tab === 'Notificações') loadNotifications(); }, [session, tab]);

      
  const openInternalShare = (payload) => { setShareItem(payload); if (!conversations.length) loadConversations(); };
  
  
  
  
  
  
  
  
  
  


  const swipeBackResponder = PanResponder.create({
    onMoveShouldSetPanResponder: (_event, gesture) => {
      const horizontal = Math.abs(gesture.dx) > Math.abs(gesture.dy) * 1.45;
      if (!horizontal) return false;
      if (activeConversation) return gesture.dx < -55;
      if (tab === 'Destaques') return gesture.dx > 55;
      return gesture.x0 < 26 && gesture.dx > 55;
    },
    onPanResponderRelease: (_event, gesture) => {
      if (activeConversation && gesture.dx < -90) {
        setActiveConversation(null);
        setConversationMenuOpen(false);
        return;
      }
      if (tab === 'Destaques' && gesture.dx > 90) {
        setTab('Início');
        return;
      }
      if (gesture.dx < 105 || gesture.x0 >= 26) return;
      if (selectedStory) { setSelectedStory(null); return; }
      if (tab === 'Criar') { setTab('Início'); return; }
      if (tab === 'Respostas') { setTab('Comentários'); setSelectedCommentThread(null); return; }
      if (tab === 'Comentários') { setTab(postCommentsReturnTab || 'Início'); setExpandedPostId(null); setCommentReplyTo(null); return; }
      if (selectedVideo) { setSelectedVideo(null); return; }
      if (tab === 'Perfil Público') { setTab(publicProfileReturnTab || 'Início'); return; }
      if (tab === 'Detalhes' && selectedEntity) { setTab(selectedEntity.returnTab || 'Mais'); setSelectedEntity(null); return; }
      if (tab === 'Início') {
        if (Platform.OS === 'android') BackHandler.exitApp();
        return;
      }
      setTab('Início');
    }
  });
  const storySwipeResponder = PanResponder.create({
    onMoveShouldSetPanResponder:(_event,g)=>!!selectedStory&&Math.abs(g.dx)>35&&Math.abs(g.dx)>Math.abs(g.dy)*1.35,
    onPanResponderRelease:(_event,g)=>{
      if(!selectedStory||Math.abs(g.dx)<65)return;
      const index=stories.findIndex(item=>item.id===selectedStory.id);
      if(g.dx<0&&index>=0&&index<stories.length-1)openStory(stories[index+1]);
      else if(g.dx>0&&index>0)openStory(stories[index-1]);
    }
  });

  const visibleFeedPosts = useMemo(() => posts.filter(item => !item.video_url), [posts]);

  if (!fontsLoaded && !fontsError) {
    return (
      <View style={{ flex: 1, backgroundColor: theme.colors.background, alignItems: 'center', justifyContent: 'center' }}>
        <NativeText style={{ fontFamily: fonts.extrabold, fontSize: 26, color: theme.colors.primary }}>KONECTA</NativeText>
        <ActivityIndicator color={theme.colors.primary} size="large" style={{ marginTop: 18 }} />
      </View>
    );
  }

  if (booting) return <View style={{flex:1,backgroundColor:COLORS.primaryDark,alignItems:'center',justifyContent:'center'}}><Text style={{fontSize:132,fontWeight:'900',color:COLORS.white}}>K</Text><Text style={{fontSize:40,fontWeight:'900',letterSpacing:3,color:COLORS.white,marginTop:8}}>KONECTA</Text><Text style={{fontSize:16,color:COLORS.white,marginTop:20}}>Conecte-se. Compartilhe. Faça parte desta rede.</Text><ActivityIndicator color={COLORS.white} size="large" style={{marginTop:50}}/></View>;

  if (!session || (authMode==='register' && registerStep>=6)) return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <StatusBar barStyle="dark-content"/>
      <KeyboardAvoidingView behavior={Platform.OS==='ios'?'padding':undefined} style={styles.authScreen}>
        <View style={styles.authHeader}>
          <View style={styles.authBrandMark}><Text style={styles.authBrandMarkText}>K</Text></View>
          <View style={{flex:1}}><Text style={styles.authBrandTitle}>KONECTA</Text><Text style={styles.authBrandSub}>A tua rede de conexão e oportunidades.</Text></View>
          {authMode==='register'?<Pressable onPress={()=>{if(registerStep>1)setRegisterStep(value=>value-1);else{setAuthMode('login');setRegisterStep(0);}}} style={[styles.backButton,{flexDirection:'row',alignItems:'center'}]}><ChevronLeft size={16} color={COLORS.muted}/><Text style={styles.backButtonText}>Voltar</Text></Pressable>:null}
        </View>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.authContent}>
          {authMode==='login'?<>
            <View style={styles.authIntro}><Text style={styles.authEyebrow}>Bem-vindo de volta</Text><Text style={styles.authTitle}>Entra na tua conta</Text><Text style={styles.authDescription}>Liga-te a pessoas, ideias e oportunidades em Angola.</Text></View>
            <View style={styles.authForm}>
              <Text style={styles.fieldLabel}>E-mail</Text><TextInput style={styles.authInput} value={email} onChangeText={setEmail} placeholder="O teu endereço de e-mail" placeholderTextColor={COLORS.muted} autoCapitalize="none" autoCorrect={false} keyboardType="email-address" textContentType="emailAddress"/>
              <Text style={styles.fieldLabel}>Palavra-passe</Text><TextInput style={styles.authInput} value={password} onChangeText={setPassword} placeholder="A tua palavra-passe" placeholderTextColor={COLORS.muted} secureTextEntry textContentType="password"/>
              <Action title="Entrar na KONECTA" onPress={signIn}/>
              <Pressable onPress={()=>{setAuthMode('register');setRegisterStep(1);}}><Text style={styles.switchText}>Cadastrar agora</Text></Pressable>
            </View>
          </>:registerStep===1?<>
            <Text style={styles.authEyebrow}>Passo 1 de 5</Text><Text style={styles.authTitle}>Escolhe o teu nome de utilizador</Text><Text style={styles.authDescription}>É assim que as pessoas te vão encontrar na KONECTA.</Text>
            <Text style={styles.fieldLabel}>Nome de utilizador</Text><TextInput style={styles.authInput} value={registerData.username} onChangeText={v=>updateRegisterField('username',v)} placeholder="ex.: antonio_ndala" autoCapitalize="none" autoCorrect={false}/>
            <Action title="Continuar" onPress={nextRegisterStep}/>
          </>:registerStep===2?<>
            <Text style={styles.authEyebrow}>Passo 2 de 5</Text><Text style={styles.authTitle}>Os teus dados pessoais</Text>
            <Text style={styles.fieldLabel}>Nome completo</Text><TextInput style={styles.authInput} value={registerData.fullName} onChangeText={v=>updateRegisterField('fullName',v)} placeholder="Nome e apelido" autoCapitalize="words"/>
            <Text style={styles.fieldLabel}>Data de nascimento</Text><TextInput style={styles.authInput} value={registerData.birthDate} onChangeText={v=>updateRegisterField('birthDate',v)} placeholder="DD/MM/AAAA, MM-DD-AAAA ou AAAA-MM-DD" keyboardType="numbers-and-punctuation"/>
            <Action title="Continuar" onPress={nextRegisterStep}/>
          </>:registerStep===3?<>
            <Text style={styles.authEyebrow}>Passo 3 de 5</Text><Text style={styles.authTitle}>Cria o acesso à tua conta</Text>
            <Text style={styles.fieldLabel}>E-mail</Text><TextInput style={styles.authInput} value={registerData.email} onChangeText={v=>updateRegisterField('email',v)} placeholder="nome@email.com" autoCapitalize="none" keyboardType="email-address"/>
            <Text style={styles.fieldLabel}>Palavra-passe</Text><TextInput style={styles.authInput} value={registerData.password} onChangeText={v=>updateRegisterField('password',v)} placeholder="Pelo menos 6 caracteres" secureTextEntry/>
            <Action title="Continuar" onPress={nextRegisterStep}/>
          </>:registerStep===4?<>
            <Text style={styles.authEyebrow}>Passo 4 de 5</Text><Text style={styles.authTitle}>Onde estás?</Text>
            <Text style={styles.fieldLabel}>País</Text><TextInput style={styles.authInput} value={registerData.country} onChangeText={v=>updateRegisterField('country',v)} placeholder="País"/>
            <Text style={styles.fieldLabel}>Província</Text><TextInput style={styles.authInput} value={registerData.province} onChangeText={v=>updateRegisterField('province',v)} placeholder="Província"/>
            <Text style={styles.fieldLabel}>Município</Text><TextInput style={styles.authInput} value={registerData.municipality} onChangeText={v=>updateRegisterField('municipality',v)} placeholder="Município"/>
            <Action title="Continuar" onPress={nextRegisterStep}/>
          </>:registerStep===5?<>
            <Text style={styles.authEyebrow}>Passo 5 de 5</Text><Text style={styles.authTitle}>Concluir cadastro</Text><Text style={styles.authDescription}>Confirma os teus dados antes de criar a conta.</Text>
            <View style={styles.registrationSummary}>{[['Utilizador',registerData.username],['Nome completo',registerData.fullName],['Nascimento',registerData.birthDate],['Email',registerData.email],['País',registerData.country],['Província',registerData.province],['Município',registerData.municipality]].map(([label,value])=><View key={label} style={styles.registrationSummaryRow}><Text style={styles.registrationSummaryLabel}>{label}</Text><Text style={styles.registrationSummaryValue}>{value}</Text></View>)}</View>
            <Action title={registerBusy?"A criar conta…":"Concluir cadastro"} onPress={signIn} disabled={registerBusy}/>
          </>:registerStep===6?<>
            <Text style={styles.authEyebrow}>Personaliza a tua experiência</Text><Text style={styles.authTitle}>Escolhe o teu idioma</Text><Text style={styles.authDescription}>Podes alterar esta preferência mais tarde.</Text>
            {['pt','en'].map(lang=><Pressable key={lang} onPress={()=>updateRegisterField('language',lang)} style={[styles.languageChoice,registerData.language===lang&&styles.languageChoiceActive]}><Text style={[styles.languageChoiceText,registerData.language===lang&&{color:COLORS.white}]}>{lang==='pt'?'Português':'English'}</Text><Text style={[styles.languageChoiceHint,registerData.language===lang&&{color:COLORS.white}] }>{lang==='pt'?'Português':'English'}</Text></Pressable>)}
            <Action title="Continuar" onPress={async()=>{if(session?.user?.id)await supabase.auth.updateUser({data:{preferred_language:registerData.language}});setRegisterStep(7);}}/>
          </>:<>
            <View style={{alignItems:'center',paddingVertical:28}}><View style={[styles.authBrandMark,{width:76,height:76,borderRadius:24}]}><Check size={42} color={COLORS.white}/></View><Text style={[styles.authTitle,{textAlign:'center',marginTop:22}]}>Bem-vindo à KONECTA!</Text><Text style={[styles.authDescription,{textAlign:'center'}]}>A tua conta está preparada. Descobre pessoas, partilha ideias e encontra novas oportunidades.</Text></View>
            <Action title={session?'Entrar na KONECTA':'Ir para iniciar sessão'} onPress={()=>{setAuthMode('login');setRegisterStep(0);setEmail(registerData.email);setPassword('');}}/>
          </>}
        </ScrollView>
        <Text style={styles.footer}>KONECTA · Feita em Angola</Text>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']} {...swipeBackResponder.panHandlers}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.statusBar} translucent={false}/>
      {/* Main tabs keep global navigation; every secondary destination owns the full screen. */}
      {!(tab === 'Histórias' && selectedStory) && ['Início', 'Feed', 'Explorar', 'Perfil'].includes(tab) && (
        <View style={{zIndex:30,elevation:12}}>
        <NativeHeader
          title="KONECTA"
          isMainScreen
          fullScreen={!['Início', 'Feed', 'Explorar', 'Perfil', 'Vídeos', 'Destaques'].includes(tab)}
          screenTitle={tab}
          onBack={() => { if (selectedEntity) { setTab(selectedEntity.returnTab || 'Mais'); setSelectedEntity(null); } else if (publicProfileId) { setTab(publicProfileReturnTab || 'Início'); setPublicProfileId(null); } else setTab('Início'); }}
          scrolled={tab !== 'Início' || headerScrolled}
          menuActive={tab === 'Mais'}
          unreadNotifications={notifications.filter(item => !item.read_at).length}
          unreadMessages={unreadMessagesCount}
          onHome={() => setTab('Início')}
          onSearch={() => setTab('Explorar')}
          onCommunities={() => setTab('Comunidades')}
          onHighlights={() => setTab('Destaques')}
          onVideos={() => setTab('Vídeos')}
          onMessages={() => { setTab('Mensagens'); setActiveConversation(null); setConversationMenuOpen(false); }}
          onNotifications={() => setTab('Notificações')}
          onBooks={() => { setTab('Biblioteca'); loadBooks(''); }}
          onMenu={() => setTab(tab === 'Mais' ? 'Início' : 'Mais')}
          onCreate={() => setCreateMenuOpen(true)}
        />
        </View>
      )}
      {tab === 'Início' && <ScrollView
        style={[styles.page,{backgroundColor:'#F8F9FB',paddingHorizontal:0}]}
        contentContainerStyle={styles.homePageContent}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={() => loadFeed(true)}/>}
        onScroll={event=>{handleMainScroll(event);const n=event.nativeEvent;const remaining=(n.contentSize?.height||0)-(n.contentOffset?.y||0)-(n.layoutMeasurement?.height||0);if(remaining<900)loadNextFeed();}} scrollEventThrottle={16}
      >
        <FlatList horizontal data={stories.slice(0,12)} keyExtractor={story=>String(story.id)}
          showsHorizontalScrollIndicator={false} contentContainerStyle={styles.homeStories}
          ListHeaderComponent={<Pressable onPress={() => setTab('Histórias')} style={styles.homeStoryCompact} accessibilityRole="button" accessibilityLabel="Criar Story">
            <View style={[styles.homeStoryAvatarWrap, styles.createStoryRing]}>
              {myProfile?.avatar_url ? <Image source={{uri:myProfile.avatar_url}} style={styles.homeStoryAvatar}/> : <View style={styles.createStoryAvatarFallback}><Text style={styles.createStoryInitial}>{(myProfile?.display_name || 'K').slice(0,1).toUpperCase()}</Text></View>}
              <View style={styles.createStoryPlusBadge}><Plus size={13} color={COLORS.white} strokeWidth={2.8}/></View>
            </View>
            <Text style={styles.homeStoryCompactName} numberOfLines={1}>Criar story</Text>
          </Pressable>}
          renderItem={({item:story})=><Pressable style={styles.homeStoryCompact} onPress={() => openStory(story)}>
            <View style={styles.homeStoryAvatarWrap}>
              <Image source={{uri:story.photo_url || story.author?.avatar_url}} style={styles.homeStoryAvatar}/>
            </View>
            <View style={{flexDirection:'row',alignItems:'center',gap:3,maxWidth:82}}><Text style={styles.homeStoryCompactName} numberOfLines={1}>{story.author?.display_name || story.author?.username || 'Membro'}</Text>{story.author?.is_verified===true?<VerifiedBadge size={11}/>:null}</View>
          </Pressable>}/>

        <View style={{paddingHorizontal:14,paddingBottom:8}}>
          <View style={{alignSelf:'flex-start',paddingHorizontal:9,paddingVertical:4,borderRadius:10,backgroundColor:'#EAF3FF',marginBottom:5}}>
            <Text style={{fontSize:9,fontWeight:'900',letterSpacing:.6,color:COLORS.primary}}>PUBLICIDADE</Text>
          </View>
          <View style={{alignItems:'center'}}>
            <BannerAd unitId="ca-app-pub-6416409704289308/9696286250" size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER} requestOptions={{requestNonPersonalizedAdsOnly:true}} />
          </View>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{flexDirection:'row',gap:8,paddingHorizontal:16,paddingVertical:14,alignItems:'center'}}>
          {['Para ti','Comunidades','Livros','Vídeos','Eventos'].map(label=>{
            const active=label==='Para ti'&&feedFilter!=='Seguindo';
            return <Pressable key={label} onPress={()=>{
              if(label==='Para ti'){setFeedFilter('Início');return;}
              if(label==='Comunidades'){setTab('Comunidades');return;}
              if(label==='Livros'){setTab('Biblioteca');loadBooks('');return;}
              if(label==='Vídeos'){setTab('Vídeos');return;}
              if(label==='Eventos'){setTab('Eventos');return;}
            }} style={{paddingHorizontal:16,paddingVertical:9,borderRadius:20,backgroundColor:active?'#1877F2':'#EEF2F7'}}>
              <Text style={{fontSize:13,fontWeight:'700',color:active?'#FFFFFF':'#263445'}}>{label}</Text>
            </Pressable>;
          })}
        </ScrollView>
        {feedFilter!=='Seguindo' && posts.length>1 ? <View style={{paddingTop:8,paddingBottom:12}}>
          <View style={{paddingHorizontal:14,flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginBottom:9}}>
            <View><Text style={{fontSize:16,fontWeight:'900',color:COLORS.navy}}>Em destaque para ti</Text><Text style={{fontSize:11,color:COLORS.muted,marginTop:2}}>Publicações com maior interação recente</Text></View>
            <View style={{paddingHorizontal:9,paddingVertical:5,borderRadius:12,backgroundColor:COLORS.primarySoft}}><Text style={{fontSize:10,fontWeight:'800',color:COLORS.primary}}>RECOMENDADO</Text></View>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{paddingHorizontal:14,gap:10}}>
            {[...posts].filter(post=>post.status==='published' || !post.status).sort((a,b)=>(Number(postReactions[b.id]?.count||0)-Number(postReactions[a.id]?.count||0))).slice(0,6).map(post=>{
              const profile=profiles[post.author_id]||{};
              return <Pressable key={'featured-'+post.id} onPress={()=>loadPostComments(post.id,{post})} style={{width:218,minHeight:112,padding:12,borderRadius:16,backgroundColor:COLORS.white,borderWidth:1,borderColor:COLORS.border,justifyContent:'space-between'}}>
                <View style={{flexDirection:'row',alignItems:'center',gap:7}}>
                  {profile.avatar_url?<Image source={{uri:profile.avatar_url}} style={{width:26,height:26,borderRadius:13}}/>:<View style={{width:26,height:26,borderRadius:13,backgroundColor:COLORS.primarySoft,alignItems:'center',justifyContent:'center'}}><Text style={{fontSize:11,fontWeight:'900',color:COLORS.primary}}>{(profile.display_name||profile.username||'K').slice(0,1).toUpperCase()}</Text></View>}
                  <Text numberOfLines={1} style={{fontSize:11,fontWeight:'800',color:COLORS.navy,flex:1}}>{profile.display_name||profile.username||'Comunidade KONECTA'}</Text>
                  <BadgeCheck size={13} color={COLORS.primary}/>
                </View>
                <Text numberOfLines={2} style={{fontSize:12,lineHeight:17,color:COLORS.text,marginTop:8}}>{post.body||'Descobre esta publicação da comunidade.'}</Text>
                <View style={{flexDirection:'row',alignItems:'center',gap:5,marginTop:8}}><Heart size={13} color={COLORS.primary}/><Text style={{fontSize:10,color:COLORS.muted,fontWeight:'700'}}>{Number(postReactions[post.id]?.count||0)} interações</Text><Text style={{fontSize:10,color:COLORS.primary,fontWeight:'800',marginLeft:'auto'}}>Ver publicação ›</Text></View>
              </Pressable>;
            })}
          </ScrollView>
        </View> : null}
        {loading && posts.length === 0 ? <HomeFeedSkeleton/> :
          posts.length === 0 ? <Text style={styles.empty}>Ainda não há publicações disponíveis.</Text> :
          posts.filter(item => !item.video_url && (feedFilter !== 'Seguindo' || followingIds.includes(item.author_id))).map((item,index) => {
            const profile = profiles[item.author_id] || {};
            return <React.Fragment key={'home-post-'+String(item.id)}><HomePostEntrance onLayout={({nativeEvent}) => { const layout=nativeEvent?.layout; if(layout) homePostLayoutsRef.current[item.id]={y:layout.y,height:layout.height}; }}><Pressable style={styles.homePost} onPress={() => item.origin === 'medlink' && openMedlinkApp()}>
              <View style={styles.postHead}>
                <Pressable onPress={()=>item.origin === 'medlink' ? openMedlinkApp() : openPublicProfile(item.author_id)}>{profile.avatar_url ? <Image source={{uri:profile.avatar_url}} style={[styles.avatar,styles.homeAvatarRing,stories.some(story=>String(story.author_id)===String(item.author_id))&&{borderColor:'#F4A62A',borderWidth:3,padding:1}]}/> : <View style={[styles.avatar,styles.homeAvatarRing,stories.some(story=>String(story.author_id)===String(item.author_id))&&{borderColor:'#F4A62A',borderWidth:3,padding:1}]}><Text style={styles.avatarText}>{(profile.display_name || profile.username || 'K').slice(0,1).toUpperCase()}</Text></View>}</Pressable>
                <View style={{flex:1}}>
                  <Pressable onPress={()=>item.origin === 'medlink' ? openMedlinkApp() : openPublicProfile(item.author_id)} style={{flexDirection:'row',alignItems:'center',gap:4,alignSelf:'flex-start'}}><Text style={styles.author}>{profile.display_name || profile.username || 'Membro KONECTA'}</Text>{profile.is_verified === true ? <VerifiedBadge size={16}/> : null}</Pressable>
                  <View style={{flexDirection:'row',alignItems:'center',gap:5}}><Text style={styles.date}>{item.created_at ? formatRelativeTime(item.created_at) : 'agora'}</Text><Text style={styles.date}>·</Text><Globe size={11} color={COLORS.muted}/></View>
                </View>
                <Pressable onPress={()=>setPostOptionsPost(item)} hitSlop={10} accessibilityRole="button" accessibilityLabel="Opções da publicação"><MoreHorizontal size={21} color={COLORS.muted}/></Pressable>
              </View>
              {item.body ? <ExpandablePostText text={item.body} style={styles.postBody} onPress={()=>item.origin === 'medlink' ? openMedlinkApp() : loadPostComments(item.id,{post:item})}/> : null}{item.is_product ? <View style={{marginTop:8,marginBottom:5,padding:10,borderRadius:10,backgroundColor:'#EAF3FF',borderWidth:1,borderColor:'#D8E7FA'}}><Text style={{fontSize:10,fontWeight:'900',color:COLORS.primary,letterSpacing:.5}}>PRODUTO À VENDA</Text><Text style={{fontSize:17,fontWeight:'900',color:COLORS.navy,marginTop:2}}>{Number(item.product_price||0).toLocaleString('pt-AO')} Kz</Text>{item.product_phone?<Text style={{fontSize:12,color:COLORS.primaryDark,marginTop:3}}>Contacto: {item.product_phone}</Text>:null}</View>:null}{item.music_track ? <PostMusicControl TextComponent={Text} PauseIcon={Pause} PlayIcon={Play} track={item.music_track} isPlaying={!!musicStatus.playing && activeMusicTrack?.id === item.music_track.id} progress={musicStatus.duration > 0 && activeMusicTrack?.id === item.music_track.id ? musicStatus.currentTime / musicStatus.duration * 100 : 0} onPress={() => { if (activeMusicTrack?.id === item.music_track.id && musicStatus.playing) musicPlayer.pause(); else openMusicTrack(item.music_track,{startMs:item.music_start_ms,endMs:item.music_end_ms,volume:item.music_volume}); }}/> : null}
              {item.image_url ? <Pressable onPress={()=>loadPostComments(item.id,{post:item})} style={{marginHorizontal:-12}}><Image source={{uri:item.image_url}} style={[styles.homeFeedImage,{aspectRatio:Math.max(0.8,Math.min(1.25,postImageRatios[item.id]||1.18)),borderRadius:0}]} resizeMode="cover" onLoad={({nativeEvent})=>{const w=nativeEvent?.source?.width,h=nativeEvent?.source?.height;if(w>0&&h>0)setPostImageRatios(current=>current[item.id]===w/h?current:{...current,[item.id]:w/h});}}/> </Pressable> : null}
              {item.video_url ? <View style={{marginHorizontal:-12}}><NativeVideoPlayer uri={item.video_url}/></View> : null}
              {item.origin === 'medlink' ? <Pressable onPress={openMedlinkApp} style={{borderTopWidth:1,borderColor:COLORS.line,marginTop:9,paddingTop:10,flexDirection:'row',alignItems:'center',gap:7}}><MessageCircle size={16} color={COLORS.primary}/><Text style={{fontSize:12,color:COLORS.primary,fontWeight:'800'}}>Abrir no MEDLINK · {Number(item.comments_count || 0)} comentários</Text></Pressable> : <PostActions liked={!!postReactions[item.id]?.liked} likes={postReactions[item.id]?.count || 0} comments={item.comments_count || 0} onLike={() => togglePostLike(item.id)} onComment={() => loadPostComments(item.id)} onShare={() => openInternalShare({type:'post',id:item.id,title:(item.body||'Publicação KONECTA').slice(0,80)})}/>} 
            </Pressable></HomePostEntrance>{index===0?<FeedRecommendations colors={COLORS} ImageComponent={Image} supabase={supabase} onOpenBook={book=>{setTab('Biblioteca');if(book)openBook(book);}}/>:null}</React.Fragment>;
          })}
        <View style={{marginTop:24,marginHorizontal:12,marginBottom:20,padding:16,borderRadius:14,backgroundColor:COLORS.white,borderWidth:1,borderColor:COLORS.primarySoft}}><Text style={{fontSize:12,fontWeight:'900',color:COLORS.navy,marginBottom:8}}>APOIO À KONECTA</Text><Text style={{fontSize:12,color:COLORS.text,fontWeight:'800'}}>António M.J.Ndala</Text><Text style={{fontSize:12,color:COLORS.muted,marginTop:3}}>Banco BAI · IBAN</Text><Text selectable style={{fontSize:13,color:COLORS.navy,fontWeight:'900',letterSpacing:.3,marginTop:4}}>0040 .0000. 9802. 0995.1012.6</Text><Text style={{fontSize:12,color:COLORS.muted,marginTop:7}}>Express: +244 976 848 444</Text><Text style={{fontSize:10,color:COLORS.muted,marginTop:6}}>Confirma sempre os dados com a administração antes de efetuar pagamentos.</Text></View>
      </ScrollView>}
      {tab === 'Feed' && <NativeFeedScreen {...{
        ActivityIndicator,
        COLORS,
        ExpandablePostText,
        FlatList,
        Heart,
        Image,
        MessageCircle,
        MoreHorizontal,
        Music2,
        NativeVideoPlayer,
        Platform,
        Play,
        Pressable,
        RefreshControl,
        Text,
        VerifiedBadge,
        View,
        feedLoadingMore,
        handleMainScroll,
        loadFeed,
        loadNextFeed,
        loading,
        openInternalShare,
        openMedlinkApp,
        openMusicTrack,
        openPublicProfile,
        postReactions,
        profiles,
        setPostOptionsPost,
        styles,
        togglePostLike,
        visibleFeedPosts
      }} />}
      {tab === 'Comentários' && <Modal visible={true} animationType="slide" onRequestClose={() => { setTab(postCommentsReturnTab || 'Início'); setExpandedPostId(null); setCommentReplyTo(null); setCommentDraft(''); }}><KeyboardAvoidingView style={[styles.page,{flex:1}]} behavior={Platform.OS === 'ios' ? 'padding' : 'height'} keyboardVerticalOffset={Platform.OS === 'ios' ? 8 : 0}>
        <View style={styles.feedHeader}>
          <Pressable onPress={() => { setTab(postCommentsReturnTab || 'Início'); setExpandedPostId(null); setCommentReplyTo(null); setCommentDraft(''); }} style={{flexDirection:'row',alignItems:'center'}}><ChevronLeft size={18} color={COLORS.primary}/><Text style={styles.refresh}>Voltar ao feed</Text></Pressable>
          <Text style={styles.sectionTitle}>Publicação</Text>
        </View>
        {(() => {
          const post = posts.find(item => item.id === expandedPostId) || expandedPostSnapshot;
          const profile = post ? profiles[post.author_id] || {} : {};
          return post ? <View style={styles.post}>
            <Pressable onPress={()=>openPublicProfile(post.author_id)}><Text style={styles.author}>{profile.display_name || profile.username || 'Membro KONECTA'}</Text></Pressable>
            <Text style={styles.date}>{post.created_at ? new Date(post.created_at).toLocaleString() : ''}</Text>
            {post.body ? <LinkifiedText style={styles.postBody}>{post.body}</LinkifiedText> : null}
            {post.image_url ? <Image source={{uri:post.image_url}} style={styles.feedImage} resizeMode="contain"/> : null}
            {post.video_url ? <NativeVideoPlayer uri={post.video_url}/> : null}
            <Pressable onPress={() => togglePostLike(post.id)} style={{paddingVertical:12}}>
              <View style={{flexDirection:'row',alignItems:'center',gap:6}}><Heart size={19} color={postReactions[post.id]?.liked?COLORS.danger:COLORS.muted} fill={postReactions[post.id]?.liked?COLORS.danger:'none'}/><Text style={styles.postActionText}>{postReactions[post.id]?.count || 0} Curtir</Text></View>
            </Pressable>
          </View> : <Text style={styles.empty}>Esta publicação já não está disponível.</Text>;
        })()}
        <Text style={styles.commentsTitle}>Comentários e respostas</Text>
        <FlatList
          style={{flex:1,minHeight:0}}
          data={postComments.filter(comment=>!comment.parent_comment_id||!postComments.some(parent=>parent.id===comment.parent_comment_id))}
          keyExtractor={comment=>String(comment.id)}
          contentContainerStyle={{paddingBottom:18,flexGrow:postComments.length===0?1:0}}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode={Platform.OS==='ios'?'interactive':'on-drag'}
          ListEmptyComponent={<Text style={styles.empty}>Ainda não há comentários. Sê o primeiro a comentar.</Text>}
          renderItem={({item:comment})=>{
            const replies=postComments.filter(reply=>reply.parent_comment_id===comment.id);const expanded=!!expandedCommentThreads[comment.id];
            return <View style={styles.commentItem}><Pressable onPress={()=>openPublicProfile(comment.author_id)} style={{flexDirection:'row',alignItems:'center',gap:5,alignSelf:'flex-start'}}><Text style={[styles.author,{fontSize:12}]}>{comment.profiles?.display_name||comment.profiles?.username||'Membro KONECTA'}</Text>{comment.profiles?.is_verified===true?<VerifiedBadge size={13}/>:null}</Pressable><LinkifiedText style={styles.commentText}>{comment.body}</LinkifiedText>{comment.sticker?.image_url?<Image source={{uri:comment.sticker.image_url}} style={{width:112,height:112,resizeMode:'contain',marginTop:7}}/>:null}
              <View style={{flexDirection:'row',gap:18,marginTop:7,alignItems:'center'}}><Pressable onPress={()=>{setCommentReplyTo(comment);setCommentDraft('');}}><Text style={styles.refresh}>Responder</Text></Pressable><Pressable onPress={()=>setExpandedCommentThreads(current=>({...current,[comment.id]:!current[comment.id]}))}><Text style={styles.refresh}>{expanded?'Ocultar respostas':'Ver respostas'} · {replies.length}</Text></Pressable></View>
              {expanded?replies.map(reply=><View key={reply.id} style={{marginLeft:24,marginTop:10,paddingLeft:10,borderLeftWidth:2,borderLeftColor:COLORS.primarySoft}}><Pressable onPress={()=>openPublicProfile(reply.author_id)} style={{flexDirection:'row',alignItems:'center',gap:5,alignSelf:'flex-start'}}><Text style={[styles.author,{fontSize:12}]}>{reply.profiles?.display_name||reply.profiles?.username||'Membro KONECTA'}</Text>{reply.profiles?.is_verified===true?<VerifiedBadge size={13}/>:null}</Pressable><LinkifiedText style={styles.commentText}>{reply.body}</LinkifiedText>{reply.sticker?.image_url?<Image source={{uri:reply.sticker.image_url}} style={{width:90,height:90,resizeMode:'contain',marginTop:5}}/>:null}<Pressable onPress={()=>{setCommentReplyTo(comment);setCommentDraft('');}}><Text style={styles.refresh}>Responder</Text></Pressable></View>):null}
              <Text style={styles.date}>{comment.created_at?new Date(comment.created_at).toLocaleString():''}</Text></View>;
          }}
        />
        <View style={styles.commentComposer}><Pressable onPress={openCommentStickerPicker} style={{width:42,height:42,borderRadius:21,backgroundColor:COLORS.primarySoft,alignItems:'center',justifyContent:'center'}} accessibilityRole="button" accessibilityLabel="Abrir loja de stickers"><Text style={{fontSize:21}}>☺</Text></Pressable><View style={{flex:1}}>{commentReplyTo?<View style={{flexDirection:'row',justifyContent:'space-between',paddingBottom:4}}><Text style={styles.date}>A responder a {commentReplyTo.profiles?.display_name||'este comentário'}</Text><Pressable onPress={()=>setCommentReplyTo(null)}><Text style={styles.refresh}>Cancelar</Text></Pressable></View>:null}{selectedCommentSticker?<View style={{flexDirection:'row',alignItems:'center',gap:8,marginBottom:6}}><Image source={{uri:selectedCommentSticker.image_url}} style={{width:48,height:48,resizeMode:'contain'}}/><Pressable onPress={()=>setSelectedCommentSticker(null)}><Text style={{color:COLORS.danger,fontWeight:'900'}}>Remover</Text></Pressable></View>:null}<TextInput style={[styles.input,styles.commentInput]} value={commentDraft} onChangeText={setCommentDraft} placeholder={commentReplyTo?'Escreve uma resposta…':'Escreve um comentário…'} placeholderTextColor={COLORS.muted}/></View><Pressable style={styles.sendButton} onPress={publishComment}><Text style={styles.sendButtonText}>Enviar</Text></Pressable></View>
      </KeyboardAvoidingView></Modal>}
      {tab === 'Respostas' && <KeyboardAvoidingView style={[styles.page,{flex:1}]} behavior={Platform.OS==='ios'?'padding':'height'} keyboardVerticalOffset={Platform.OS==='ios'?8:0}>
        <View style={styles.feedHeader}>
          <Pressable onPress={()=>{setTab('Comentários');setSelectedCommentThread(null);setCommentReplyTo(null);}} style={{flexDirection:'row',alignItems:'center'}}><ChevronLeft size={18} color={COLORS.primary}/><Text style={styles.refresh}>Voltar à publicação</Text></Pressable>
          <Text style={styles.sectionTitle}>Respostas</Text>
        </View>
        {selectedCommentThread ? <>
          <View style={[styles.commentItem,{paddingVertical:14,borderBottomWidth:1,borderBottomColor:COLORS.primarySoft}]}>
            <Pressable onPress={()=>openPublicProfile(selectedCommentThread.author_id)} style={{flexDirection:'row',alignItems:'center',gap:5,alignSelf:'flex-start'}}><Text style={[styles.author,{fontSize:13}]}>{selectedCommentThread.profiles?.display_name||selectedCommentThread.profiles?.username||'Membro KONECTA'}</Text>{selectedCommentThread.profiles?.is_verified===true?<VerifiedBadge size={14}/>:null}</Pressable>
            <LinkifiedText style={styles.commentText}>{selectedCommentThread.body}</LinkifiedText>{selectedCommentThread.sticker?.image_url?<Image source={{uri:selectedCommentThread.sticker.image_url}} style={{width:112,height:112,resizeMode:'contain',marginTop:7}}/>:null}
            <Text style={styles.date}>{selectedCommentThread.created_at?new Date(selectedCommentThread.created_at).toLocaleString():''}</Text>
          </View>
          <Text style={styles.commentsTitle}>Conversa · {postComments.filter(reply=>reply.parent_comment_id===selectedCommentThread.id).length} respostas</Text>
          <FlatList
            style={{flex:1,minHeight:0}}
            data={postComments.filter(reply=>reply.parent_comment_id===selectedCommentThread.id)}
            keyExtractor={reply=>String(reply.id)}
            contentContainerStyle={{paddingBottom:18,flexGrow:postComments.every(reply=>reply.parent_comment_id!==selectedCommentThread.id)?1:0}}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode={Platform.OS==='ios'?'interactive':'on-drag'}
            ListEmptyComponent={<Text style={styles.empty}>Ainda não há respostas. Inicia a conversa.</Text>}
            renderItem={({item:reply})=><View style={{paddingVertical:12,borderBottomWidth:1,borderBottomColor:COLORS.line}}>
              <Pressable onPress={()=>openPublicProfile(reply.author_id)} style={{flexDirection:'row',alignItems:'center',gap:5,alignSelf:'flex-start'}}><Text style={[styles.author,{fontSize:12}]}>{reply.profiles?.display_name||reply.profiles?.username||'Membro KONECTA'}</Text>{reply.profiles?.is_verified===true?<VerifiedBadge size={13}/>:null}</Pressable>
              <LinkifiedText style={styles.commentText}>{reply.body}</LinkifiedText>{reply.sticker?.image_url?<Image source={{uri:reply.sticker.image_url}} style={{width:90,height:90,resizeMode:'contain',marginTop:5}}/>:null}
              <Text style={styles.date}>{reply.created_at?new Date(reply.created_at).toLocaleString():''}</Text>
              <Pressable onPress={()=>{setCommentReplyTo(selectedCommentThread);setCommentDraft('');}}><Text style={styles.refresh}>Responder nesta conversa</Text></Pressable>
            </View>}
          />
          <View style={styles.commentComposer}>
            <Pressable onPress={openCommentStickerPicker} style={{width:42,height:42,borderRadius:21,backgroundColor:COLORS.primarySoft,alignItems:'center',justifyContent:'center'}} accessibilityRole="button" accessibilityLabel="Abrir loja de stickers"><Text style={{fontSize:21}}>☺</Text></Pressable>
            <View style={{flex:1}}>
              <Text style={styles.date}>A responder a {selectedCommentThread.profiles?.display_name||'este comentário'}</Text>
              {selectedCommentSticker?<View style={{flexDirection:'row',alignItems:'center',gap:6,marginBottom:4}}><Text style={{fontSize:11,color:COLORS.primary,fontWeight:'800'}}>Sticker: {selectedCommentSticker.name}</Text><Pressable onPress={()=>setSelectedCommentSticker(null)}><Text style={{color:COLORS.danger}}>×</Text></Pressable></View>:null}
              <TextInput style={[styles.input,styles.commentInput]} value={commentDraft} onChangeText={setCommentDraft} placeholder="Escreve a tua resposta…" placeholderTextColor={COLORS.muted}/>
            </View>
            <Pressable style={styles.sendButton} onPress={publishComment}><Text style={styles.sendButtonText}>Enviar</Text></Pressable>
          </View>
        </> : <Text style={styles.empty}>Seleciona um comentário para ver a conversa.</Text>}
      </KeyboardAvoidingView>}
      {tab === 'Explorar' && <NativeExploreScreen {...{
        ActivityIndicator,
        Alert,
        COLORS,
        ChevronRight,
        FlatList,
        Image,
        Play,
        Pressable,
        ScrollView,
        Text,
        TextInput,
        View,
        exploreCategory,
        exploreLastY,
        exploreItems,
        exploreLoadingMore,
        exploreQuery,
        exploreTabsVisible,
        loadExploreCategory,
        loadMoreExplorePublications,
        loadPostComments,
        openPublicProfile,
        peopleLoading,
        peopleNearbyOnly,
        setExploreQuery,
        setExploreTabsVisible,
        setPeopleNearbyOnly,
        setSelectedEntity,
        setSelectedVideo,
        setTab,
        styles,
        videos
      }} />}
      {tab === 'Criar' && <ScrollView style={styles.createPage} contentContainerStyle={{paddingBottom:22}}>
        <View style={{flexDirection:'row',alignItems:'center',gap:12,marginBottom:12}}><Pressable onPress={()=>{setTab('Início');setDraft('');setPickedMedia(null);setPickedMusicTrack(null);}} style={{width:40,height:40,borderRadius:20,backgroundColor:COLORS.white,alignItems:'center',justifyContent:'center',borderWidth:1,borderColor:COLORS.primarySoft}} accessibilityRole="button" accessibilityLabel="Voltar"><ChevronLeft size={22} color={COLORS.navy}/></Pressable><Text style={styles.createTitle}>Criar publicação</Text></View>
        <View style={styles.createComposerBox}>
          <TextInput style={styles.createDraft} multiline value={draft} onChangeText={setDraft} placeholder="O que queres partilhar?" placeholderTextColor={COLORS.muted}/>
          {pickedMedia ? <View style={{marginTop:10,marginBottom:12,borderRadius:14,overflow:'hidden',backgroundColor:'#EAF0F8',borderWidth:1,borderColor:'#DCE6F2'}}>
            {pickedMedia.kind === 'video' ? <NativeVideoPlayer uri={pickedMedia.uri}/> : <Image source={{uri:pickedMedia.uri}} style={{width:'100%',height:260}} resizeMode="contain"/>}
            <Pressable onPress={() => setPickedMedia(null)} style={{padding:10,backgroundColor:'#F7FAFF'}}><Text style={styles.removeMedia}>Remover ficheiro ×</Text></Pressable>
          </View> : null}
          {pickedMusicTrack ? <View style={styles.createSelected}><View style={{flexDirection:'row',alignItems:'center',gap:6}}><Music2 size={16} color={COLORS.muted}/><Text style={styles.author}>{pickedMusicTrack.title}</Text></View><Text style={styles.date}>{pickedMusicTrack.artist || 'Artista KONECTA'} · {_formatMusicTime(musicTrimStartMs)}–{_formatMusicTime(musicTrimEndMs)}</Text><Pressable onPress={() => setPickedMusicTrack(null)}><Text style={styles.removeMedia}>Remover música ×</Text></Pressable></View> : null}
          <View style={styles.createChips}>
            <Pressable style={styles.createChip} onPress={() => chooseMedia('image')} disabled={publishing}><View style={{flexDirection:'row',alignItems:'center',gap:6}}><ImageIcon size={16} color={COLORS.primary}/><Text style={styles.createChipText}>Imagem</Text></View></Pressable>
            <Pressable style={styles.createChip} onPress={() => chooseMedia('video')} disabled={publishing}><View style={{flexDirection:'row',alignItems:'center',gap:6}}><Video size={16} color={COLORS.primary}/><Text style={styles.createChipText}>Vídeo</Text></View></Pressable>
            <Pressable style={styles.createChip} onPress={() => { setMusicSearch(''); setTab('Música'); }} disabled={publishing}><View style={{flexDirection:'row',alignItems:'center',gap:6}}><Music2 size={16} color={COLORS.primary}/><Text style={styles.createChipText}>Música</Text></View></Pressable>
          </View>
          <Pressable
            onPress={() => setShareToMedlink(value => !value)}
            disabled={publishing}
            style={{marginTop:12,padding:13,borderRadius:12,backgroundColor:shareToMedlink?'#EAF7F5':'#F4F8FF',borderWidth:1,borderColor:shareToMedlink?'#9ADDD2':'#D8E7FA',flexDirection:'row',alignItems:'center',gap:10}}
            accessibilityRole="checkbox"
            accessibilityState={{checked:shareToMedlink}}
          >
            <View style={{width:21,height:21,borderRadius:6,borderWidth:1.5,borderColor:shareToMedlink?'#0F9F83':'#9AA8BA',backgroundColor:shareToMedlink?'#0F9F83':COLORS.white,alignItems:'center',justifyContent:'center'}}>
              {shareToMedlink?<Check size={14} color={COLORS.white}/>:null}
            </View>
            <View style={{flex:1}}>
              <Text style={{fontSize:12,fontWeight:'800',color:COLORS.navy}}>Partilhar também no MEDLINK</Text>
              <Text style={{fontSize:10,color:COLORS.muted,marginTop:3,lineHeight:15}}>Apenas depois da aprovação e se a publicação e o perfil forem públicos.</Text>
            </View>
          </Pressable>
          {(pickedMedia?.kind === 'image' || pickedMedia?.kind === 'video') ? <View style={{marginTop:14,padding:12,borderRadius:12,backgroundColor:'#F4F8FF',borderWidth:1,borderColor:'#D8E7FA'}}>
            <Pressable onPress={()=>setIsProductPost(value=>!value)} style={{flexDirection:'row',alignItems:'center',gap:9,paddingVertical:5}} accessibilityRole="checkbox" accessibilityState={{checked:isProductPost}}>
              <View style={{width:21,height:21,borderRadius:6,borderWidth:1.5,borderColor:isProductPost?COLORS.primary:'#9AA8BA',backgroundColor:isProductPost?COLORS.primary:COLORS.white,alignItems:'center',justifyContent:'center'}}>{isProductPost?<Check size={14} color={COLORS.white}/>:null}</View>
              <Text style={{fontSize:13,fontWeight:'800',color:COLORS.navy}}>Este conteúdo é um produto à venda</Text>
            </Pressable>
            {isProductPost ? <><Text style={styles.fieldLabel}>Preço do produto (Kz)</Text><TextInput value={productPrice} onChangeText={setProductPrice} keyboardType="decimal-pad" placeholder="Ex.: 15000" placeholderTextColor={COLORS.muted} style={styles.input}/><Text style={styles.fieldLabel}>Número de telemóvel (opcional)</Text><TextInput value={productPhone} onChangeText={setProductPhone} keyboardType="phone-pad" placeholder="Ex.: +244 9xx xxx xxx" placeholderTextColor={COLORS.muted} style={styles.input}/><Text style={styles.fieldLabel}>Link do produto (opcional)</Text><TextInput value={productUrl} onChangeText={setProductUrl} autoCapitalize="none" keyboardType="url" placeholder="https://loja.ao/produto" placeholderTextColor={COLORS.muted} style={styles.input}/><Text style={{fontSize:10,color:COLORS.muted}}>Adiciona um link para o catálogo, loja ou página do produto.</Text></>:null}
          </View> : null}
        </View>
        <Pressable style={[styles.createPublishButton,(publishing || (!draft.trim() && !pickedMedia && !pickedMusicTrack)) && {opacity:0.5}]} onPress={publishPost} disabled={publishing || (!draft.trim() && !pickedMedia && !pickedMusicTrack)}><Text style={styles.createPublishText}>{publishing ? 'A publicar…' : 'Publicar'}</Text></Pressable>
      </ScrollView>}
      {tab === 'Processando' && <View style={styles.processingPage}>
        <View style={styles.processingCircle}><ActivityIndicator size="large" color={COLORS.primary}/><Text style={styles.processingPercent}>{uploadProgress>0?uploadProgress+'%':'…'}</Text></View>
        <Text style={styles.processingTitle}>A processar...</Text>
        <Text style={styles.processingCopy}>A preparar e enviar a tua publicação para a comunidade.</Text>
        <View style={styles.processingNotice}><ShieldCheck size={25} color={COLORS.primary}/><View style={{flex:1}}><Text style={styles.processingNoticeTitle}>O teu conteúdo está em moderação</Text><Text style={styles.processingCopy}>A publicação ficará visível para todos depois de ser aprovada pela equipa KONECTA.</Text></View></View>
      </View>}
      {tab === 'Mensagens' && <NativeMessagesScreen {...{
        ActivityIndicator,
        Alert,
        COLORS,
        ChevronLeft,
        DeviceEventEmitter,
        FlatList,
        Image,
        ImageIcon,
        KeyboardAvoidingView,
        Mic,
        Modal,
        MoreHorizontal,
        NativeMessageMediaPreview,
        NativeVideoPlayer,
        Phone,
        Platform,
        Play,
        Pressable,
        RefreshCw,
        Search,
        Send,
        Sparkles,
        Text,
        TextInput,
        Timer,
        Trash2,
        UserRound,
        VerifiedBadge,
        Video,
        View,
        X,
        activeConversation,
        chooseMessageMedia,
        conversationMenuOpen,
        conversationSearch,
        conversations,
        handleMessageDraftChange,
        loadCallHistory,
        loadConversations,
        loadMessages,
        messageAudioPlayingId,
        messageAudioStatus,
        messageDraft,
        messageImageViewer,
        messageMedia,
        messageRecorderState,
        messageSending,
        messages,
        messagesLoading,
        openPublicProfile,
        peerTyping,
        playMessageAudio,
        sendNativeMessage,
        session,
        setActiveConversation,
        setConversationMenuOpen,
        setConversationSearch,
        setMessageImageViewer,
        setMessageMedia,
        setMessages,
        setTab,
        styles,
        supabase,
        tab,
        toggleMessageRecording
      }} />}
      {tab === 'Histórico de chamadas' && <View style={styles.page}>
        <View style={styles.feedHeader}><Pressable onPress={() => {setTab('Mensagens');setActiveConversation(null);}} style={{flexDirection:'row',alignItems:'center'}}><ChevronLeft size={18} color={COLORS.primary}/><Text style={styles.refresh}>Mensagens</Text></Pressable><Text style={styles.sectionTitle}>Histórico de chamadas</Text><Pressable onPress={loadCallHistory}><RefreshCw size={17} color={COLORS.primary}/></Pressable></View>
        <View style={{height:44,flexDirection:'row',alignItems:'center',gap:10,backgroundColor:COLORS.white,borderWidth:1,borderColor:COLORS.border,borderRadius:12,paddingHorizontal:12,marginBottom:10}}>
          <Search size={17} color={COLORS.muted}/>
          <TextInput style={{flex:1,paddingVertical:0,color:COLORS.text}} placeholder="Pesquisar chamada" placeholderTextColor={COLORS.muted} onChangeText={setConversationSearch} value={conversationSearch}/>
        </View>
        <ChipRow items={['Todas','Perdidas','Recebidas','Feitas']} value={callHistoryFilter} onChange={setCallHistoryFilter}/>
        {callHistoryLoading ? <ActivityIndicator color={COLORS.navy}/> : <FlatList data={callHistory.filter(call => {
          const missed = call.status === 'missed';
          const incoming = call.caller_id !== session?.user?.id;
          const matchesFilter = callHistoryFilter==='Todas' || (callHistoryFilter==='Perdidas'&&missed) || (callHistoryFilter==='Recebidas'&&incoming) || (callHistoryFilter==='Feitas'&&!incoming);
          const name = call.peer?.display_name || call.peer?.username || '';
          return matchesFilter && name.toLowerCase().includes(conversationSearch.toLowerCase());
        })} keyExtractor={item => item.id} contentContainerStyle={{paddingBottom:16}} ListEmptyComponent={<Text style={styles.empty}>Ainda não existem chamadas neste histórico.</Text>} renderItem={({item}) => {
          const peer=item.peer || {};
          return <CallHistoryItem call={item} userId={session?.user?.id} peerName={peer.display_name || peer.username || 'Membro KONECTA'} peerAvatar={peer.avatar_url}
            onCall={() => DeviceEventEmitter.emit(item.call_type==='video'?'konecta:start-video-call':'konecta:start-voice-call',{targetUserId:item.peerId,targetUser:peer})}/>;
        }}/>}
      </View>}
      {tab === 'Eventos' && <View style={styles.page}>
        <View style={styles.feedHeader}><Text style={styles.sectionTitle}>Eventos</Text><Pressable onPress={loadEvents}><Text style={styles.refresh}>Atualizar</Text></Pressable></View>
        <Text style={styles.date}>Agenda da comunidade KONECTA</Text>
        <TextInput style={styles.input} value={eventSearch} onChangeText={setEventSearch} placeholder="Pesquisar título, local ou tema" placeholderTextColor={COLORS.muted}/>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:8,paddingVertical:8}}>
          {['Todos','Futuros','Os meus'].map(scope => <Pressable key={scope} onPress={() => setEventScope(scope)} style={[styles.chatFilter,eventScope===scope&&styles.chatFilterActive]}><Text style={[styles.chatFilterText,eventScope===scope&&{color:COLORS.white}]}>{scope}</Text></Pressable>)}
        </ScrollView>
        <Action title={showCreateEvent ? 'Fechar formulário' : 'Criar evento'} secondary onPress={() => setShowCreateEvent(value => !value)} />
        {showCreateEvent ? <View style={styles.createCommunityBox}><Text style={styles.commentsTitle}>Novo evento</Text>
          <TextInput style={styles.input} value={eventTitle} onChangeText={setEventTitle} placeholder="Título do evento" placeholderTextColor={COLORS.muted}/>
          <TextInput style={styles.input} value={eventDescription} onChangeText={setEventDescription} placeholder="Descrição" placeholderTextColor={COLORS.muted}/>
          <TextInput style={styles.input} value={eventStartsAt} onChangeText={setEventStartsAt} placeholder="Data/hora (AAAA-MM-DDTHH:mm)" placeholderTextColor={COLORS.muted}/>
          <TextInput style={styles.input} value={eventVenue} onChangeText={setEventVenue} placeholder="Local do evento" placeholderTextColor={COLORS.muted}/>
          <Pressable style={[styles.chatFilter,{alignSelf:'flex-start',marginBottom:10}]} onPress={()=>chooseEntityCover('events')} disabled={organizationMediaBusy}><Text style={styles.chatFilterText}>{eventCoverUrl?'Capa do evento selecionada':'＋ Escolher capa da galeria'}</Text></Pressable>
          {eventCoverUrl ? <Image source={{uri:eventCoverUrl}} style={{width:'100%',height:150,borderRadius:12,marginBottom:10}}/> : null}
          <Action title={eventBusy ? 'A criar…' : 'Publicar evento'} onPress={createEvent} disabled={eventBusy || !eventTitle.trim() || !eventStartsAt.trim()}/>
        </View> : null}
        {eventsLoading ? <ActivityIndicator color={COLORS.navy}/> : <ScrollView style={{flex:1}} contentContainerStyle={{paddingBottom:24}}>
          {events.filter(event => { const q=eventSearch.trim().toLowerCase(); const matches=!q || [event.title,event.venue,event.description,event.category].some(v=>String(v||'').toLowerCase().includes(q)); const future=event.starts_at && new Date(event.starts_at).getTime()>=Date.now() && event.status!=='cancelled'; const mine=event.organizer_id===session?.user?.id; return matches && (eventScope==='Todos' || (eventScope==='Futuros' && future) || (eventScope==='Os meus' && mine)); }).map(event => <View key={event.id} style={{backgroundColor:COLORS.white,borderRadius:16,padding:15,marginTop:12,borderWidth:1,borderColor:COLORS.line}}>
            <Text style={styles.author}>{event.title}</Text>            {event.cover_photo_url || event.image_url ? <Image source={{uri:event.cover_photo_url || event.image_url}} style={{width:'100%',height:145,borderRadius:12,marginBottom:10}}/> : null}
            <Text style={styles.author}>{event.title}</Text>
            <Text style={styles.date}>{event.starts_at ? new Date(event.starts_at).toLocaleString() : 'Data por definir'} · {event.venue || 'Angola'}</Text>
            <Text style={styles.postBody}>{event.description || 'Evento da comunidade KONECTA.'}</Text>
            <Text style={styles.date}>{event.participant_count || 0}{event.capacity ? ' / '+event.capacity : ''} participantes · {event.organizer?.display_name || 'Organizador KONECTA'}</Text>
            <Action title={event.my_response === 'going' ? 'Confirmado' : 'Participar'} secondary onPress={() => respondToEvent(event,'going')} disabled={event.my_response === 'going' || event.status === 'cancelled'}/>
          </View>)}
          {!events.length ? <Text style={styles.empty}>Ainda não existem eventos publicados.</Text> : null}
        </ScrollView>}
      </View>}
      {tab === 'Projetos' && <ScrollView style={styles.page} contentContainerStyle={{paddingBottom:28}}>
        <View style={styles.feedHeader}><Text style={styles.sectionTitle}>Projetos</Text><Pressable onPress={loadProjects}><Text style={styles.refresh}>Atualizar</Text></Pressable></View>
        <TextInput style={styles.input} value={projectTitle} onChangeText={setProjectTitle} placeholder="Nome do projeto" placeholderTextColor={COLORS.muted}/>
        <TextInput style={styles.input} value={projectDescription} onChangeText={setProjectDescription} placeholder="Objetivo e descrição" placeholderTextColor={COLORS.muted}/>
        <Text style={styles.fieldLabel}>Categoria do projeto</Text>
        <View style={{flexDirection:'row',flexWrap:'wrap',gap:8,marginBottom:12}}>
          {['Educação','Tecnologia','Sustentabilidade','Saúde Comunitária','Empreendedorismo','Cultura e Artes'].map(category=><Pressable key={category} onPress={()=>setProjectCategory(category)} style={[styles.chatFilter,projectCategory===category&&styles.chatFilterActive]}><Text style={[styles.chatFilterText,projectCategory===category&&{color:COLORS.white}]}>{category}</Text></Pressable>)}
        </View>
        <Text style={styles.fieldLabel}>Subcategoria / área específica (opcional)</Text>
        <TextInput style={styles.input} value={projectSubcategory} onChangeText={setProjectSubcategory} placeholder="Ex.: programação, agricultura, saúde materna…" placeholderTextColor={COLORS.muted}/>
        <Pressable style={[styles.chatFilter,{alignSelf:'flex-start',marginBottom:10}]} onPress={()=>chooseEntityCover('projects')} disabled={organizationMediaBusy}><Text style={styles.chatFilterText}>{projectCoverUrl?'Capa do projeto selecionada':'＋ Escolher capa da galeria'}</Text></Pressable>
        {projectCoverUrl ? <Image source={{uri:projectCoverUrl}} style={{width:'100%',height:150,borderRadius:12,marginBottom:10}}/> : null}
        <Action title={projectBusy ? 'A criar…' : 'Criar projeto'} onPress={createProject} disabled={projectBusy}/>
        <TextInput style={styles.input} value={projectApplicationMessage} onChangeText={setProjectApplicationMessage} placeholder="Mensagem para candidatura" placeholderTextColor={COLORS.muted}/>
        {projectsLoading ? <ActivityIndicator color={COLORS.navy}/> : <View>
          {projects.map(project => <Pressable key={project.id} onPress={() => { setSelectedEntity({kind:'project',id:project.id,returnTab:'Projetos'}); setTab('Detalhes'); }} style={{backgroundColor:COLORS.white,borderRadius:16,padding:15,marginTop:12,borderWidth:1,borderColor:COLORS.line}}>
            <Text style={styles.author}>{project.title}</Text>            {project.cover_url ? <Image source={{uri:project.cover_url}} style={{width:'100%',height:145,borderRadius:12,marginBottom:10}}/> : null}
            <Text style={styles.author}>{project.title}</Text>
            <Text style={styles.date}>{project.category || 'Geral'} · {project.members_count || 0} membros · {project.tasks_count || 0} tarefas</Text>
            <Text style={styles.postBody}>{project.description || project.summary || 'Projeto da comunidade KONECTA.'}</Text>
            <Text style={styles.date}>Liderado por {project.owner?.display_name || 'Membro KONECTA'}</Text>
            {project.owner_id !== session.user.id ? <Action title="Enviar candidatura" secondary onPress={() => applyToProject(project.id)} disabled={projectBusy}/> : <Text style={styles.date}>És o responsável por este projeto.</Text>}
          </Pressable>)}
          {!projects.length ? <Text style={styles.empty}>Ainda não existem projetos publicados.</Text> : null}
        </View>}
      </ScrollView>}
      {tab === 'Organizações' && <ScrollView style={styles.page} showsVerticalScrollIndicator={false} contentContainerStyle={{paddingBottom:28}}>
        <Text style={{fontSize:11,fontWeight:'900',letterSpacing:1.2,color:COLORS.primary}}>ECOSSISTEMA INSTITUCIONAL</Text>
        <Text style={[styles.sectionTitle,{fontSize:25,marginTop:5,marginBottom:7}]}>Organizações & Autores</Text>
        <Text style={{fontSize:13,lineHeight:20,color:COLORS.muted,marginBottom:12}}>Igrejas, partidos, movimentos, escritores, associações, ONGs, escolas e universidades no KONECTA Angola.</Text>
        <Pressable onPress={()=>setTab('Biblioteca')} style={{flexDirection:'row',alignItems:'center',paddingVertical:13,borderBottomWidth:1,borderBottomColor:COLORS.line,marginBottom:12}}>
          <BookOpen size={23} color={COLORS.primary} style={{marginRight:12}}/><View style={{flex:1}}><Text style={styles.author}>Biblioteca Digital & Autores</Text><Text style={styles.date}>Livros, escritores e poetas</Text></View><Text style={styles.refresh}>›</Text>
        </Pressable>
        <Action title="Criar Organização" onPress={()=>setTab('Criar Organização')}/>
        <View style={{flexDirection:'row',gap:8,marginTop:14,marginBottom:10}}>
          <Pressable onPress={()=>setOrganizationMineOnly(false)} style={[styles.chatFilter,!organizationMineOnly&&styles.chatFilterActive]}><Text style={[styles.chatFilterText,!organizationMineOnly&&{color:COLORS.white}]}>Todas</Text></Pressable>
          <Pressable onPress={()=>setOrganizationMineOnly(true)} style={[styles.chatFilter,organizationMineOnly&&styles.chatFilterActive]}><Text style={[styles.chatFilterText,organizationMineOnly&&{color:COLORS.white}]}>Minhas Organizações</Text></Pressable>
        </View>
        <Pressable onPress={()=>setOrganizationVerifiedOnly(v=>!v)} style={{flexDirection:'row',alignItems:'center',paddingVertical:8}}>
          {organizationVerifiedOnly?<CheckSquare size={18} color={COLORS.primary} style={{marginRight:9}}/>:<Square size={18} color={COLORS.muted} style={{marginRight:9}}/>}<Text style={{fontSize:13,color:COLORS.ink}}>Apenas verificadas</Text>
        </Pressable>
        <Text style={styles.fieldLabel}>Província</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:7,paddingBottom:12}}>
          {['Todas as Províncias','Luanda','Bengo','Benguela','Bié','Cabinda','Cuando','Cubango','Cuanza Norte','Cuanza Sul','Cunene','Huambo','Huíla','Icolo e Bengo','Lunda Norte','Lunda Sul','Malanje','Moxico','Moxico Leste','Namibe','Uíge','Zaire'].map(p=><Pressable key={p} onPress={()=>setOrganizationProvinceFilter(p)} style={[styles.chatFilter,organizationProvinceFilter===p&&styles.chatFilterActive]}><Text style={[styles.chatFilterText,organizationProvinceFilter===p&&{color:COLORS.white}]}>{p}</Text></Pressable>)}
        </ScrollView>
        <Text style={styles.fieldLabel}>Categorias</Text>
        <View style={{flexDirection:'row',flexWrap:'wrap',gap:8,marginBottom:14}}>
          {[
            ['Todas','Todas'],['Igrejas','church'],['Partidos Políticos','political_party'],['Movimentos Cívicos','civic_movement'],['Escritores e Poetas','writer_poet'],['Associações','association'],['ONGs','ngo'],['Escolas e Universidades','school_university'],['Outras Instituições','other']
          ].map(([label,value])=><Pressable key={value} onPress={()=>setOrganizationCategoryFilter(label)} style={[styles.chatFilter,organizationCategoryFilter===label&&styles.chatFilterActive]}><Text style={[styles.chatFilterText,organizationCategoryFilter===label&&{color:COLORS.white}]}>{label}</Text></Pressable>)}
        </View>
        <TextInput style={styles.input} value={organizationSearch} onChangeText={setOrganizationSearch} placeholder="Pesquisar igrejas, partidos, escritores, ONGs…" placeholderTextColor={COLORS.muted}/>
        {organizationsLoading ? <ActivityIndicator color={COLORS.navy} style={{marginTop:22}}/> : (() => {
          const filteredOrganizations = organizations.filter(org => {
            const matchesCategory = organizationCategoryFilter==='Todas' || org.category===({
              'Igrejas':'church','Partidos Políticos':'political_party','Movimentos Cívicos':'civic_movement','Escritores e Poetas':'writer_poet','Associações':'association','ONGs':'ngo','Escolas e Universidades':'school_university','Outras Instituições':'other'
            }[organizationCategoryFilter]);
            const matchesProvince = organizationProvinceFilter==='Todas as Províncias' || (org.province||'').toLocaleLowerCase('pt').includes(organizationProvinceFilter.toLocaleLowerCase('pt'));
            const matchesMine = !organizationMineOnly || org.owner_id===session.user.id;
            const matchesVerified = !organizationVerifiedOnly || org.verification_status==='verified';
            const searchText = (org.name||'')+' '+(org.category||'')+' '+(org.description||'')+' '+(org.province||'');
            return matchesCategory && matchesProvince && matchesMine && matchesVerified && searchText.toLocaleLowerCase('pt').includes(organizationSearch.trim().toLocaleLowerCase('pt'));
          });
          return filteredOrganizations.length ? filteredOrganizations.map(org=><View key={org.id} style={{paddingVertical:15,borderBottomWidth:1,borderBottomColor:COLORS.line}}>
            <Pressable onPress={()=>{setSelectedEntity({kind:'organization',id:org.id,returnTab:'Organizações'});setTab('Detalhes');}} style={{flexDirection:'row',alignItems:'center',gap:12}}>
              {org.logo_url?<Image source={{uri:org.logo_url}} style={{width:58,height:58,borderRadius:12,backgroundColor:COLORS.primarySoft}}/>:<View style={{width:58,height:58,borderRadius:12,backgroundColor:COLORS.primarySoft,alignItems:'center',justifyContent:'center'}}><Text style={{fontSize:25,fontWeight:'900',color:COLORS.primary}}>{(org.name||'K').slice(0,1).toUpperCase()}</Text></View>}
              <View style={{flex:1}}><Text style={styles.author}>{org.name}</Text><Text style={styles.date}>{org.category||'Organização'} · {org.followers_count||0} seguidores · {org.province||'Angola'}</Text>{org.verification_status==='verified'?<View style={{flexDirection:'row',alignItems:'center',gap:4,marginTop:4}}><BadgeCheck size={13} color={COLORS.primary}/><Text style={{fontSize:11,color:COLORS.primary,fontWeight:'800'}}>Verificada</Text></View>:null}</View>
              <Text style={styles.refresh}>›</Text>
            </Pressable>
            {org.description?<Text style={[styles.postBody,{marginTop:9}]} numberOfLines={3}>{org.description}</Text>:null}
            <View style={{flexDirection:'row',gap:10,marginTop:10}}>
              <Pressable onPress={()=>toggleOrganizationFollow(org)} style={{paddingVertical:7,paddingHorizontal:13,borderRadius:20,backgroundColor:org.followed?COLORS.primarySoft:COLORS.primary}}><Text style={{fontSize:12,fontWeight:'800',color:org.followed?COLORS.primary:COLORS.white}}>{org.followed?'A seguir':'Seguir'}</Text></Pressable>
              <Pressable onPress={()=>{setSelectedEntity({kind:'organization',id:org.id,returnTab:'Organizações'});setTab('Detalhes');}} style={{paddingVertical:7,paddingHorizontal:13}}><Text style={{fontSize:12,fontWeight:'800',color:COLORS.primary}}>Ver perfil</Text></Pressable>
            </View>
          </View>) : <Text style={styles.empty}>Nenhuma organização encontrada com estes filtros.</Text>;
        })()}
      </ScrollView>}
      {tab === 'Criar Organização' && <ScrollView style={styles.page} contentContainerStyle={{paddingBottom:30}}>
        <Pressable onPress={()=>setTab('Organizações')} style={{paddingVertical:8}}><View style={{flexDirection:'row',alignItems:'center'}}><ChevronLeft size={18} color={COLORS.primary}/><Text style={styles.refresh}>Voltar às organizações</Text></View></Pressable>
        <Text style={[styles.sectionTitle,{fontSize:25}]}>Criar Organização</Text>
        <Text style={{fontSize:13,color:COLORS.muted,lineHeight:20,marginBottom:16}}>Regista uma igreja, partido, movimento, associação, ONG, escola, autor ou outra instituição na KONECTA.</Text>
        <Text style={styles.fieldLabel}>Nome da organização</Text>
        <TextInput style={styles.input} value={organizationName} onChangeText={setOrganizationName} placeholder="Nome oficial" placeholderTextColor={COLORS.muted}/>
        <Text style={styles.fieldLabel}>Tipo de organização</Text>
        <View style={{flexDirection:'row',flexWrap:'wrap',gap:8,marginBottom:14}}>
          {[
            ['Igrejas','church'],['Partidos Políticos','political_party'],['Movimentos Cívicos','civic_movement'],['Escritores e Poetas','writer_poet'],['Associações','association'],['ONGs','ngo'],['Escolas e Universidades','school_university'],['Outras Instituições','other']
          ].map(([label,value])=><Pressable key={value} onPress={()=>setOrganizationCategory(value)} style={[styles.chatFilter,organizationCategory===value&&styles.chatFilterActive]}><Text style={[styles.chatFilterText,organizationCategory===value&&{color:COLORS.white}]}>{label}</Text></Pressable>)}
        </View>
        <Text style={styles.fieldLabel}>Província</Text>
        <View style={{flexDirection:'row',flexWrap:'wrap',gap:8,marginBottom:14}}>
          {['Luanda','Bengo','Benguela','Bié','Cabinda','Cuando','Cubango','Cuanza Norte','Cuanza Sul','Cunene','Huambo','Huíla','Icolo e Bengo','Lunda Norte','Lunda Sul','Malanje','Moxico','Moxico Leste','Namibe','Uíge','Zaire'].map(p=><Pressable key={p} onPress={()=>setOrganizationProvince(p)} style={[styles.chatFilter,organizationProvince===p&&styles.chatFilterActive]}><Text style={[styles.chatFilterText,organizationProvince===p&&{color:COLORS.white}]}>{p}</Text></Pressable>)}
        </View>
        <Text style={styles.fieldLabel}>Logótipo e imagem de capa</Text>
        <View style={{flexDirection:'row',gap:8,marginBottom:12}}>
          <Pressable style={[styles.chatFilter,{flex:1,alignItems:'center'}]} onPress={()=>chooseOrganizationAsset('logo')} disabled={organizationMediaBusy}><Text style={styles.chatFilterText}>{organizationLogoUrl?'Logótipo carregado':'＋ Carregar logótipo'}</Text></Pressable>
          <Pressable style={[styles.chatFilter,{flex:1,alignItems:'center'}]} onPress={()=>chooseOrganizationAsset('cover')} disabled={organizationMediaBusy}><Text style={styles.chatFilterText}>{organizationCoverUrl?'Capa carregada':'＋ Carregar capa'}</Text></Pressable>
        </View>
        {organizationMediaBusy?<ActivityIndicator color={COLORS.primary} style={{marginBottom:10}}/>:null}
        <Text style={styles.fieldLabel}>Subcategoria / área específica (opcional)</Text>
        <TextInput style={styles.input} value={organizationSubcategory} onChangeText={setOrganizationSubcategory} placeholder="Ex.: juventude, ensino superior, literatura…" placeholderTextColor={COLORS.muted}/>
        <Text style={styles.fieldLabel}>Descrição</Text>
        <TextInput style={[styles.input,{minHeight:85,textAlignVertical:'top'}]} value={organizationDescription} onChangeText={setOrganizationDescription} multiline placeholder="Apresenta a organização…" placeholderTextColor={COLORS.muted}/>
        <Text style={styles.fieldLabel}>Missão e objetivos</Text>
        <TextInput style={[styles.input,{minHeight:75,textAlignVertical:'top'}]} value={organizationMission} onChangeText={setOrganizationMission} multiline placeholder="Qual é a missão da organização?" placeholderTextColor={COLORS.muted}/>
        <Text style={styles.fieldLabel}>Contactos e localização</Text>
        <TextInput style={styles.input} value={organizationWebsite} onChangeText={setOrganizationWebsite} autoCapitalize="none" placeholder="Website (opcional)" placeholderTextColor={COLORS.muted}/>
        <TextInput style={styles.input} value={organizationEmail} onChangeText={setOrganizationEmail} autoCapitalize="none" keyboardType="email-address" placeholder="E-mail institucional" placeholderTextColor={COLORS.muted}/>
        <TextInput style={styles.input} value={organizationPhone} onChangeText={setOrganizationPhone} keyboardType="phone-pad" placeholder="Telefone" placeholderTextColor={COLORS.muted}/>
        <TextInput style={styles.input} value={organizationAddress} onChangeText={setOrganizationAddress} placeholder="Morada / endereço" placeholderTextColor={COLORS.muted}/>
        <TextInput style={styles.input} value={organizationMunicipality} onChangeText={setOrganizationMunicipality} placeholder="Município" placeholderTextColor={COLORS.muted}/>
        <Text style={styles.date}>A organização será criada como não verificada. O selo de verificação depende de análise própria.</Text>
        <Action title={organizationBusy?'A criar…':'Criar Organização'} onPress={createOrganization} disabled={organizationBusy||organizationMediaBusy||organizationName.trim().length<2}/>
      </ScrollView>}
      {tab === 'Admin' && isAdmin && <View style={styles.page}>
        <View style={[styles.feedHeader,{alignItems:'center'}]}><Pressable onPress={()=>setTab('Início')} accessibilityRole="button" accessibilityLabel="Voltar ao início" hitSlop={10} style={{width:38,height:38,borderRadius:19,backgroundColor:COLORS.primarySoft,alignItems:'center',justifyContent:'center',marginRight:8}}><NativeText style={{fontSize:28,lineHeight:30,color:COLORS.primary,fontWeight:'500'}}>‹</NativeText></Pressable><Text style={[styles.sectionTitle,{flex:1}]}>Painel de Administração</Text><Pressable onPress={() => adminSection === 'moderation' ? loadModerationInbox() : loadAdminSubscriptionRequests()}><Text style={styles.refresh}>Atualizar</Text></Pressable></View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:8,paddingBottom:12}}>
          {[['moderation','Moderação'],['subscriptions','Pedidos de planos']].map(([id,label])=><Pressable key={id} onPress={() => setAdminSection(id)} style={[styles.chatFilter,adminSection===id&&styles.chatFilterActive]}><Text style={[styles.chatFilterText,adminSection===id&&{color:COLORS.white}]}>{label}</Text></Pressable>)}
        </ScrollView>
        {adminSection === 'moderation' ? <>
          <TextInput style={styles.input} value={moderationReason} onChangeText={setModerationReason} placeholder="Motivo da rejeição (mínimo 3 caracteres)" placeholderTextColor={COLORS.muted}/>
          {moderationLoading ? <ActivityIndicator color={COLORS.navy} style={{marginTop:20}}/> : <FlatList data={moderationItems} keyExtractor={item => item.queue_id} contentContainerStyle={{paddingBottom:24}} ListEmptyComponent={<Text style={styles.empty}>Não há conteúdos pendentes de moderação.</Text>} renderItem={({item}) => <View style={styles.adminCard}><View style={styles.feedHeader}><Text style={styles.author}>{String(item.content_type || 'conteúdo').toUpperCase()}</Text><Text style={styles.date}>Prioridade {item.priority || 0}</Text></View><Text style={styles.bookTitle}>{item.author?.display_name || item.author?.username || 'Membro KONECTA'}</Text><Text style={styles.bookSynopsis}>{item.body || item.caption || item.content_excerpt || 'Conteúdo multimédia'}</Text>{item.video_url ? <NativeVideoPlayer uri={item.video_url}/> : null}{Array.isArray(item.media_urls) && item.media_urls[0] && !item.video_url ? <Image source={{uri:item.media_urls[0]}} style={styles.feedImage} resizeMode="cover"/> : null}<Text style={styles.date}>{item.created_at ? new Date(item.created_at).toLocaleString() : ''} · {item.status}</Text><View style={styles.mediaActions}><Action title={moderationBusy ? 'A processar…' : 'Aprovar'} onPress={() => decideModeration(item,'approve')} disabled={moderationBusy}/><Action title="Rejeitar" secondary onPress={() => decideModeration(item,'reject')} disabled={moderationBusy}/></View></View>}/>}
        </> : adminSubscriptionsLoading ? <ActivityIndicator color={COLORS.navy} style={{marginTop:20}}/> : <FlatList data={adminSubscriptionRequests} keyExtractor={item => item.id} contentContainerStyle={{paddingBottom:24}} ListEmptyComponent={<Text style={styles.empty}>Não existem pedidos de planos.</Text>} renderItem={({item}) => <View style={styles.adminCard}><Text style={styles.author}>{item.profiles?.display_name || item.profiles?.username || 'Utilizador KONECTA'}</Text><Text style={styles.bookTitle}>{item.subscription_plans?.name || 'Plano KONECTA'}</Text><Text style={styles.date}>{item.status} · {Number(item.subscription_plans?.price_amount || 0).toLocaleString('pt-AO')} {item.subscription_plans?.currency || 'Kz'}</Text><Text style={styles.date}>{item.created_at ? new Date(item.created_at).toLocaleString() : ''}</Text>{item.status !== 'approved' && item.status !== 'rejected' ? <View style={styles.mediaActions}><Action title={subscriptionDecisionBusy ? 'A processar…' : 'Aprovar e ativar'} onPress={() => reviewAdminSubscription(item,'approved')} disabled={subscriptionDecisionBusy}/><Action title="Rejeitar" secondary onPress={() => reviewAdminSubscription(item,'rejected')} disabled={subscriptionDecisionBusy}/></View> : null}</View>}/>}
      </View>}
      <Modal visible={!!pdfReaderBook} animationType="slide" presentationStyle="fullScreen" onRequestClose={() => setPdfReaderBook(null)}><View style={{flex:1,backgroundColor:'#fff',paddingTop:Platform.OS==='android'?StatusBar.currentHeight||0:0}}><View style={{height:58,flexDirection:'row',alignItems:'center',justifyContent:'space-between',paddingHorizontal:16,borderBottomWidth:1,borderColor:'#E4E6EB'}}><Pressable onPress={()=>setPdfReaderBook(null)}><View style={{flexDirection:'row',alignItems:'center',gap:2}}><ChevronLeft size={17} color={COLORS.primary}/><Text style={{fontSize:16,color:COLORS.primary,fontWeight:'800'}}>Biblioteca</Text></View></Pressable><Text numberOfLines={1} style={{flex:1,textAlign:'center',fontWeight:'800',color:'#1C1E21',marginHorizontal:12}}>{pdfReaderBook?.title||'Leitor PDF'}</Text><Text style={{color:'#65676B',fontSize:12}}>PDF</Text></View>{pdfReaderBook?.pdf_url ? <NativePdfReader uri={pdfReaderBook.pdf_url} page={pdfReaderPage} onPageChanged={setPdfReaderPage}/> : null}</View></Modal>
      <StoryViewer
        story={selectedStory}
        stories={stories}
        reaction={selectedStory ? (storyReactionMap[selectedStory.id] || {count:0,reacted:false}) : {count:0,reacted:false}}
        views={selectedStory ? (storyViewCounts[selectedStory.id] || 0) : 0}
        userId={session?.user?.id}
        backgroundAudioPlayer={musicPlayer}
        panHandlers={storySwipeResponder.panHandlers}
        onClose={()=>setSelectedStory(null)}
        onOpenAuthor={authorId=>{setSelectedStory(null);openPublicProfile(authorId);}}
        onPrevious={()=>{const i=stories.findIndex(x=>x.id===selectedStory?.id);if(i>0)openStory(stories[i-1]);}}
        onNext={()=>{const i=stories.findIndex(x=>x.id===selectedStory?.id);if(i>=0&&i<stories.length-1)openStory(stories[i+1]);}}
        onLike={()=>toggleStoryReaction(selectedStory)}
        onReply={()=>replyToStoryByMessage(selectedStory)}
        onShare={()=>openInternalShare({type:'story',id:selectedStory?.id,title:'Story de '+(selectedStory?.author?.display_name||'membro')})}
      />
      {tab === 'Histórias' && <View style={[styles.page,selectedStory&&{padding:0,paddingTop:0}]}>
        {selectedStory ? null : <>
          <Text style={styles.sectionTitle}>Histórias</Text>
          <View style={styles.createCommunityBox}><View style={{flexDirection:'row',alignItems:'center',gap:9,marginBottom:12}}><Pressable onPress={()=>setTab('Início')} accessibilityRole="button" accessibilityLabel="Voltar" style={{width:38,height:38,borderRadius:19,backgroundColor:COLORS.primarySoft,alignItems:'center',justifyContent:'center'}}><ChevronLeft size={21} color={COLORS.primary}/></Pressable><Text style={styles.commentsTitle}>Publicar história</Text></View><Pressable style={styles.storyPicker} onPress={chooseStoryPhoto}>{storyMedia ? <Image source={{uri:storyMedia.uri}} style={{width:'100%',height:250,borderRadius:12}} resizeMode="cover"/> : <Text style={styles.refresh}>＋ Escolher fotografia</Text>}</Pressable><TextInput style={styles.input} value={storyCaption} onChangeText={setStoryCaption} placeholder="Escreve uma legenda…" placeholderTextColor={COLORS.muted}/>
           <Pressable onPress={async()=>{if(!musicTracks.length)await loadMusicLibrary();setStoryMusicPickerOpen(value=>!value);}} style={{padding:12,borderRadius:10,backgroundColor:COLORS.primarySoft,marginBottom:8}}><Text style={{color:COLORS.primaryDark,fontWeight:'800'}}>{storyMusicTrack ? '♫ '+storyMusicTrack.title+' · Alterar música' : '♫ Adicionar música ao story'}</Text></Pressable>
           {storyMusicPickerOpen ? <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{maxHeight:58,marginBottom:8}} contentContainerStyle={{gap:8}}>{musicTracks.map(track=><Pressable key={track.id} onPress={()=>{setStoryMusicTrack(track);setStoryMusicPickerOpen(false);}} style={{padding:10,borderRadius:10,backgroundColor:storyMusicTrack?.id===track.id?COLORS.primary:COLORS.primarySoft}}><Text numberOfLines={1} style={{fontSize:11,fontWeight:'800',color:storyMusicTrack?.id===track.id?COLORS.white:COLORS.primaryDark}}>{track.title}</Text></Pressable>)}</ScrollView> : null}
           <Action title={storyBusy ? 'A publicar…' : 'Publicar por 24 horas'} onPress={publishStory} disabled={storyBusy || !storyMedia}/></View>
          <View style={styles.feedHeader}><Text style={styles.commentsTitle}>Stories recentes</Text><Pressable onPress={loadStories}><Text style={styles.refresh}>Atualizar</Text></Pressable></View>
          {storiesLoading ? <ActivityIndicator color={COLORS.navy} style={{marginTop:20}}/> : <FlatList data={stories} keyExtractor={x => x.id} contentContainerStyle={{paddingBottom:24}} ListEmptyComponent={<Text style={styles.empty}>Ainda não há histórias ativas.</Text>} renderItem={({item}) => <Pressable style={styles.storyRow} onPress={() => openStory(item)}><Image source={{uri:item.photo_url}} style={styles.storyThumb}/><View style={{flex:1}}><Pressable onPress={()=>openPublicProfile(item.author_id)} style={{flexDirection:'row',alignItems:'center',gap:5,alignSelf:'flex-start'}}><Text style={styles.author}>{item.author?.display_name || item.author?.username || 'Membro KONECTA'}</Text>{item.author?.is_verified===true?<VerifiedBadge size={14}/>:null}</Pressable><Text style={styles.date}>{item.caption || 'Ver história'}</Text></View><Text style={styles.refresh}>Ver ›</Text></Pressable>}/>}
        </>}
      </View>}
      {tab === 'Perfil Público' && <NativePublicProfileScreen supabase={supabase} userId={session.user.id} profileUserId={publicProfileId} onBack={()=>setTab(publicProfileReturnTab||'Início')} onMessage={()=>openConversationWith(publicProfileId)} onShare={()=>openInternalShare({type:'profile',id:publicProfileId,title:'Perfil KONECTA'})} onOpenProfile={openPublicProfile} onOpenVideo={video=>{setSelectedVideo(video);setTab('Vídeos');}} onOpenPost={post=>{const snapshot={...post, image_url:post.media?.find(media=>media.media_type==='image')?.media_url||null, video_url:post.video?.video_url||null};void loadPostComments(post.id,{post:snapshot});}} />}
      {tab === 'Detalhes' && selectedEntity &&<NativeEntityDetailScreen supabase={supabase} kind={selectedEntity.kind} entityId={selectedEntity.id} userId={session.user.id} onBack={() => setTab(selectedEntity.returnTab || 'Mais')} onOpenProfile={openPublicProfile} />}
      {tab === 'Comunidades' && <View style={styles.page}>
        <Text style={styles.sectionTitle}>Comunidades KONECTA</Text>
        <Action title={showCreateCommunity ? 'Fechar formulário' : 'Criar comunidade'} secondary onPress={() => setShowCreateCommunity(value => !value)} />
        {showCreateCommunity ? <View style={styles.createCommunityBox}><Text style={styles.commentsTitle}>Nova comunidade</Text><TextInput style={styles.input} value={communityName} onChangeText={setCommunityName} placeholder="Nome da comunidade" placeholderTextColor={COLORS.muted}/><TextInput style={[styles.input,styles.communityDescription]} value={communityDescription} onChangeText={setCommunityDescription} placeholder="Descrição da comunidade" placeholderTextColor={COLORS.muted} multiline/><Action title={communityBusy ? 'A criar…' : 'Publicar comunidade'} onPress={createCommunity} disabled={communityBusy || !communityName.trim() || !communityDescription.trim()}/></View> : null}
        <View style={styles.feedHeader}><Text style={styles.commentsTitle}>Descobrir comunidades</Text><Pressable onPress={loadCommunities}><Text style={styles.refresh}>Atualizar</Text></Pressable></View>
        <TextInput style={styles.input} value={communitySearch} onChangeText={setCommunitySearch} placeholder="Pesquisar comunidades" placeholderTextColor={COLORS.muted}/>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:8,paddingBottom:10}}>
          {['Todas','As minhas','Populares'].map(filter => <Pressable key={filter} onPress={() => setCommunityFilter(filter)} style={[styles.chatFilter,communityFilter===filter&&styles.chatFilterActive]}><Text style={[styles.chatFilterText,communityFilter===filter&&{color:COLORS.white}]}>{filter}</Text></Pressable>)}
        </ScrollView>
        {communitiesLoading ? <ActivityIndicator color={COLORS.navy} style={{marginTop:20}}/> : <FlatList data={communities.filter(item => { const q=communitySearch.trim().toLowerCase(); const match=!q || String(item.name||'').toLowerCase().includes(q) || String(item.description||'').toLowerCase().includes(q); return match && (communityFilter!=='As minhas' || item.joined || item.owner_id===session?.user?.id); }).sort((a,b)=>communityFilter==='Populares'?(b.member_count||0)-(a.member_count||0):0)} keyExtractor={c => c.id} contentContainerStyle={{paddingBottom:24}} ListEmptyComponent={<Text style={styles.empty}>Não foram encontradas comunidades.</Text>} renderItem={({item}) => <Pressable onPress={() => { setSelectedEntity({kind:'community',id:item.id,returnTab:'Comunidades'}); setTab('Detalhes'); }} style={styles.communityCard}><Text style={styles.bookTitle}>{item.name}</Text><Text style={styles.bookSynopsis}>{item.description || 'Comunidade KONECTA'}</Text><View style={styles.feedHeader}><Text style={styles.date}>{item.member_count} membros</Text><Text style={styles.refresh}>{item.joined ? 'Já és membro · Abrir ›' : 'Ver comunidade ›'}</Text></View></Pressable>}/>}
      </View>}
      {tab === 'KONECTA AI' && <KeyboardAvoidingView style={[styles.page,{paddingTop:12,flex:1}]} behavior={Platform.OS==='ios'?'padding':'height'} keyboardVerticalOffset={Platform.OS==='ios'?8:0}>
        <View style={styles.aiTopbar}>
          <Pressable onPress={() => setTab('Mais')} style={styles.aiBack}><ChevronLeft size={21} color={COLORS.text}/></Pressable>
          <View style={styles.aiLogo}><Text style={styles.aiLogoText}>K</Text></View>
          <View style={{flex:1}}><Text style={styles.aiTitle}>KONECTA AI</Text><Text style={styles.aiSubtitle}>{aiPaused ? 'Temporariamente indisponível' : 'Assistente inteligente'}</Text></View>
          <View style={{flexDirection:'row',alignItems:'center',gap:12}}>
            <Pressable onPress={async () => { setAiHistoryOpen(true); setAiError(''); await loadAIConversations(); }} accessibilityRole="button" accessibilityLabel="Abrir histórico de conversas"><Text style={styles.refresh}>Histórico</Text></Pressable>
            <Pressable onPress={() => { setAiHistoryOpen(false); setAiConversationId(null); setAiMessages([]); setAiError(''); }}><Text style={styles.refresh}>Nova</Text></Pressable>
          </View>
        </View>

        {aiPaused ? <Text style={styles.aiNotice}>A atividade da KONECTA AI está temporariamente pausada pelo administrador.</Text> : null}
        {aiError ? <Text style={styles.aiError}>{aiError}</Text> : null}
        <Modal visible={aiHistoryOpen} animationType="slide" presentationStyle="fullScreen" onRequestClose={() => setAiHistoryOpen(false)}>
          <SafeAreaView style={{flex:1,backgroundColor:'#F5F8FF'}}>
            <View style={{minHeight:62,flexDirection:'row',alignItems:'center',paddingHorizontal:16,backgroundColor:'#FFFFFF',borderBottomWidth:1,borderBottomColor:'#E2EBF8'}}>
              <Pressable onPress={() => setAiHistoryOpen(false)} accessibilityRole="button" accessibilityLabel="Fechar histórico" style={{width:42,height:42,borderRadius:21,backgroundColor:'#EAF3FF',alignItems:'center',justifyContent:'center'}}><ChevronLeft size={22} color={COLORS.primary}/></Pressable>
              <View style={{flex:1,marginLeft:10}}><Text style={{fontSize:18,fontWeight:'900',color:COLORS.navy}}>Histórico da KONECTA AI</Text><Text style={{fontSize:11,color:COLORS.muted,marginTop:2}}>As tuas conversas guardadas</Text></View>
              <Pressable onPress={async () => { setAiError(''); await loadAIConversations(); }} accessibilityRole="button" accessibilityLabel="Atualizar histórico" style={{padding:10}}><RefreshCw size={19} color={COLORS.primary}/></Pressable>
            </View>
            {aiHistoryLoading ? <View style={{flex:1,alignItems:'center',justifyContent:'center'}}><ActivityIndicator size="large" color={COLORS.primary}/><Text style={{color:COLORS.muted,marginTop:10}}>A carregar conversas…</Text></View> :
              <FlatList data={aiConversations} keyExtractor={item=>String(item.id)} contentContainerStyle={{padding:14,paddingBottom:30,flexGrow:aiConversations.length===0?1:0}}
                ListEmptyComponent={<View style={{flex:1,alignItems:'center',justifyContent:'center',paddingTop:70}}><View style={{width:64,height:64,borderRadius:32,backgroundColor:'#EAF3FF',alignItems:'center',justifyContent:'center',marginBottom:14}}><Text style={{fontSize:27,color:COLORS.primary,fontWeight:'900'}}>K</Text></View><Text style={{fontSize:15,fontWeight:'800',color:COLORS.navy}}>Ainda sem conversas guardadas</Text><Text style={{fontSize:12,color:COLORS.muted,textAlign:'center',marginTop:6}}>As conversas iniciadas nesta conta aparecerão aqui.</Text></View>}
                renderItem={({item})=><Pressable onPress={() => openAIConversation(item.id)} style={{backgroundColor:'#FFFFFF',borderRadius:16,padding:15,marginBottom:10,borderWidth:1,borderColor:'#E4ECF7',flexDirection:'row',alignItems:'center',gap:12}}>
                  <View style={{width:40,height:40,borderRadius:13,backgroundColor:'#EAF3FF',alignItems:'center',justifyContent:'center'}}><Text style={{fontSize:18,fontWeight:'900',color:COLORS.primary}}>K</Text></View>
                  <View style={{flex:1}}><Text style={{fontSize:14,fontWeight:'800',color:COLORS.navy}} numberOfLines={2}>{item.title || 'Conversa anterior'}</Text><Text style={{fontSize:11,color:COLORS.muted,marginTop:4}}>{item.last_message_at ? new Date(item.last_message_at).toLocaleString('pt-PT') : 'Conversa guardada'}</Text></View>
                  <ChevronLeft size={18} color={COLORS.primary} style={{transform:[{rotate:'180deg'}]}}/>
                </Pressable>}
              />
            }
            {aiError ? <Text style={{color:COLORS.danger,padding:14}}>{aiError}</Text> : null}
          </SafeAreaView>
        </Modal>
        {aiHistoryOpen ? null : aiMessages.length === 0 ? <ScrollView style={{flex:1}} contentContainerStyle={{alignItems:'center',paddingVertical:24}}>
          <View style={styles.aiWelcomeLogo}><Text style={styles.aiWelcomeK}>K</Text></View>
          <Text style={styles.aiWelcomeTitle}>Olá! Sou a KONECTA AI.</Text>
          <Text style={styles.aiWelcomeText}>Como posso ajudar-te hoje?</Text>
          <Pressable style={styles.aiLearnButton} onPress={() => setAiDraft('Quero saber mais sobre a KONECTA.')}>
            <Text style={styles.aiLearnText}>Quero saber mais sobre a KONECTA</Text>
          </Pressable>
          {aiConversations.map(c => <Pressable key={c.id} style={styles.personRow} onPress={() => openAIConversation(c.id)}><Text style={styles.author} numberOfLines={1}>{c.title || 'Conversa anterior'}</Text><Text style={styles.refresh}>Abrir ›</Text></Pressable>)}
        </ScrollView> : <FlatList ref={aiListRef} style={{flex:1}} data={aiMessages} keyExtractor={m => String(m.id)} contentContainerStyle={{paddingVertical:10}} keyboardShouldPersistTaps="handled" onContentSizeChange={() => aiListRef.current?.scrollToEnd({ animated: true })} renderItem={({item}) => <View style={[styles.aiBubble,item.role === 'user' ? styles.myBubble : styles.theirBubble]}><Text style={[styles.bubbleText,item.role === 'user' && {color:COLORS.white}]}>{item.content || (aiBusy ? 'A pensar…' : '')}{item.role === 'assistant' && aiBusy && item.id===aiMessages[aiMessages.length-1]?.id ? ' ▍' : ''}</Text></View>}/>}
        {aiAttachment ? <View style={styles.aiAttachmentBar}><Text style={styles.date} numberOfLines={1}>Imagem: {aiAttachment.name}</Text><Pressable onPress={() => setAiAttachment(null)}><Text style={styles.refresh}>Remover</Text></Pressable></View> : null}
        {aiMessages.length > 0 ? <View style={{height:25,overflow:'hidden',justifyContent:'center',backgroundColor:COLORS.primarySoft,borderRadius:8,marginBottom:7}}><Animated.View style={{transform:[{translateX:aiTickerTranslate}],alignSelf:'flex-start'}}><Text numberOfLines={1} style={{fontSize:11,fontWeight:'800',color:COLORS.primary}}>KONECTA AI  ·  Quota mensal: 2.000 Kz  ·  Assistente único  ·  Histórico guardado</Text></Animated.View></View> : null}
        <View style={styles.messageComposer}><Pressable style={styles.attachButton} onPress={pickAIImage} disabled={aiBusy || aiPaused}><Paperclip size={19} color={COLORS.navy}/></Pressable><TextInput style={[styles.input,styles.messageInput]} value={aiDraft} onChangeText={setAiDraft} placeholder="Escrever mensagem..." placeholderTextColor={COLORS.muted} multiline/><Pressable style={styles.sendButton} disabled={aiBusy || aiPaused || (!aiDraft.trim() && !aiAttachment)} onPress={sendAIMessage}>{aiBusy?<ActivityIndicator color={COLORS.white} size="small"/>:<Send size={18} color={COLORS.white}/> }</Pressable></View>
        <View style={styles.aiPaymentFooter}>
          <Text style={styles.aiPaymentTitle}>KONECTA AI · Taxa inicial 500 Kz · Mensalidade 2.000 Kz</Text>
          <Text style={styles.aiPaymentText}>Pagamento por Express ou Unitel Money: +244 976 848 444</Text>
        </View>
        <DonationTicker />
      </KeyboardAvoidingView>}
      {tab === 'Vídeos' && <NativeVideosScreen {...{
        COLORS,
        VIDEO_BOTTOM_GRADIENT,
        styles,
        ActivityIndicator,
        Animated,
        Bell,
        ChevronLeft,
        ChevronRight,
        FloatingVideoComment,
        FloatingVideoHeart,
        Heart,
        Image,
        LinkifiedText,
        MessageCircle,
        MoreHorizontal,
        Music2,
        NativePostOptionsModal,
        Plus,
        Search,
        Share2,
        VerifiedBadge,
        Video,
        VideoFeedList,
        X,
        closeVideoExperience,
        commentDraft,
        commentReplyTo,
        filteredVideos,
        followingIds,
        isAdmin,
        loadPostComments,
        loadVideos,
        notifications,
        openCommentStickerPicker,
        openInternalShare,
        openMusicTrack,
        openPublicProfile,
        postComments,
        publishComment,
        selectVideoFilter,
        selectedCommentSticker,
        selectedVideo,
        session,
        setCommentDraft,
        setCommentReplyTo,
        setSelectedCommentSticker,
        setSelectedVideo,
        setTab,
        setVideoCommentsVisible,
        setVideoFilter,
        setVideoHeartBurst,
        setVideoOptionsOpen,
        setVideoSearch,
        setVideoSearchVisible,
        supabase,
        toggleFollow,
        togglePostLike,
        videoCommentsVisible,
        videoFilter,
        videoHeartBurst,
        videoInlineComments,
        videoLoadingMore,
        videoMetrics,
        videoMusicDiscRotate,
        videoOptionsOpen,
        videoSearch,
        videoSearchVisible,
        videos,
        videosLoading,
        videoHasMore
      }} />}
      {tab === 'Música' && <View style={styles.musicPage}>
        <View style={styles.musicHeader}><Pressable onPress={() => setTab('Início')} style={{flexDirection:'row',alignItems:'center',gap:5,paddingVertical:6,paddingRight:8}} accessibilityRole="button" accessibilityLabel="Voltar ao início"><ChevronLeft size={21} color={COLORS.primary}/><Text style={styles.refresh}>Voltar</Text></Pressable><Text style={styles.musicTitle}>Biblioteca de música</Text><Pressable onPress={loadMusicLibrary}><Text style={styles.refresh}>Atualizar</Text></Pressable></View>
        <TextInput style={styles.musicSearch} value={musicSearch} onChangeText={setMusicSearch} placeholder="Pesquisar música" placeholderTextColor={COLORS.muted}/>
        <View style={styles.musicTabs}>{['Para ti','Tendências','Favoritos'].map(label=><Pressable key={label} onPress={() => setMusicLibraryTab(label)} style={styles.musicTab}><Text style={[styles.musicTabText,musicLibraryTab===label&&styles.musicTabTextActive]}>{label}</Text><View style={musicLibraryTab===label?styles.musicTabUnderline:null}/></Pressable>)}</View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{maxHeight:42,marginBottom:8}}><Pressable onPress={() => setSelectedMusicCategory('all')} style={[styles.categoryChip,selectedMusicCategory==='all'&&styles.categoryChipActive]}><Text style={[styles.categoryChipText,selectedMusicCategory==='all'&&styles.categoryChipTextActive]}>Todas</Text></Pressable>{musicCategories.map(category=><Pressable key={category.id} onPress={() => setSelectedMusicCategory(category.id)} style={[styles.categoryChip,selectedMusicCategory===category.id&&styles.categoryChipActive]}><Text style={[styles.categoryChipText,selectedMusicCategory===category.id&&styles.categoryChipTextActive]}>{category.name}</Text></Pressable>)}</ScrollView>
        {activeMusicTrack ? <View style={styles.musicNow}><Text style={styles.musicNowLabel}>A OUVIR AGORA</Text><Text style={styles.author}>{activeMusicTrack.title}</Text><Text style={styles.date}>{activeMusicTrack.artist || 'Artista KONECTA'}</Text><View style={styles.musicPlaybackRow}><Pressable onPress={() => musicStatus.playing ? musicPlayer.pause() : musicPlayer.play()} style={styles.musicPlayButton}><View style={{flexDirection:'row',alignItems:'center',gap:6}}>{musicStatus.playing?<Pause size={16} color={COLORS.white}/>:<Play size={16} color={COLORS.white}/>}<Text style={styles.musicPlayText}>{musicStatus.playing?'Pausar':'Ouvir'}</Text></View></Pressable><Text style={styles.date}>{_formatMusicTime((musicStatus.currentTime||0)*1000)} / {_formatMusicTime((musicStatus.duration||0)*1000)}</Text></View></View> : null}
        {musicLoading ? <ActivityIndicator color={COLORS.primary} style={{marginTop:24}}/> : <FlatList data={musicTracks.filter(track => {const q=musicSearch.trim().toLowerCase();return (!q||(track.title||'').toLowerCase().includes(q)||(track.artist||'').toLowerCase().includes(q)||(track.album||'').toLowerCase().includes(q))&&(selectedMusicCategory==='all'||track.category_id===selectedMusicCategory)&&(musicLibraryTab!=='Favoritos'||musicFavorites.includes(track.id));}).sort((a,b)=>musicLibraryTab==='Tendências'?new Date(b.published_at||b.created_at||0)-new Date(a.published_at||a.created_at||0):(a.title||'').localeCompare(b.title||''))} keyExtractor={track=>track.id} contentContainerStyle={{paddingBottom:20}} ListEmptyComponent={<Text style={styles.empty}>Ainda não há músicas publicadas nesta categoria.</Text>} renderItem={({item})=><View style={styles.musicTrackRow}>
          {item.cover_url?<Image source={{uri:item.cover_url}} style={styles.musicCover}/>:<View style={styles.musicCoverPlaceholder}><Music2 size={23} color={COLORS.primary}/></View>}
          <View style={{flex:1,minWidth:0}}><Text style={styles.author} numberOfLines={1}>{item.title}</Text><Text style={styles.date} numberOfLines={1}>{item.artist||'Artista KONECTA'} · {_formatMusicTime(item.duration_ms || (item.duration||0)*1000)}</Text></View>
          <Pressable onPress={() => toggleMusicFavorite(item.id)} style={styles.musicFavoriteButton}><Heart size={18} color={musicFavorites.includes(item.id)?COLORS.danger:COLORS.muted} fill={musicFavorites.includes(item.id)?COLORS.danger:'none'}/></Pressable>
          <Pressable onPress={() => openMusicTrack(item)} style={styles.musicSmallButton}><Play size={16} color={COLORS.white}/></Pressable>
          <Pressable onPress={() => chooseMusicForPost(item)} style={styles.musicUseButton}><Text style={styles.musicUseText}>Usar</Text></Pressable>
        </View>}/>}
        {pickedMusicTrack ? <View style={styles.musicEditBox}>
          <Text style={styles.author}>Editar trecho: {pickedMusicTrack.title}</Text>
          <Text style={styles.date}>Início {_formatMusicTime(musicTrimStartMs)} · Fim {_formatMusicTime(musicTrimEndMs)}</Text>
          <View style={styles.musicAdjustRow}><Text style={styles.musicAdjustLabel}>Início</Text><Pressable style={styles.musicAdjustButton} onPress={() => adjustMusicTrim('start',-5000)}><Text>− 5s</Text></Pressable><Pressable style={styles.musicAdjustButton} onPress={() => adjustMusicTrim('start',5000)}><Text>+ 5s</Text></Pressable></View>
          <View style={styles.musicAdjustRow}><Text style={styles.musicAdjustLabel}>Fim</Text><Pressable style={styles.musicAdjustButton} onPress={() => adjustMusicTrim('end',-5000)}><Text>− 5s</Text></Pressable><Pressable style={styles.musicAdjustButton} onPress={() => adjustMusicTrim('end',5000)}><Text>+ 5s</Text></Pressable></View>
          <View style={styles.musicAdjustRow}><Text style={styles.musicAdjustLabel}>Volume {Math.round(musicVolume*100)}%</Text><Pressable style={styles.musicAdjustButton} onPress={() => changeMusicVolume(-0.1)}><Text>−</Text></Pressable><Pressable style={styles.musicAdjustButton} onPress={() => changeMusicVolume(0.1)}><Text>+</Text></Pressable></View>
          <Pressable style={styles.musicPreviewButton} onPress={() => openMusicTrack(pickedMusicTrack,{startMs:musicTrimStartMs,endMs:musicTrimEndMs,volume:musicVolume})}><View style={{flexDirection:'row',alignItems:'center',gap:7}}><Play size={16} color={COLORS.white}/><Text style={styles.musicPreviewText}>Ouvir trecho selecionado</Text></View></Pressable>
          <Pressable style={styles.createPublishButton} onPress={() => {setTab('Criar');}}><Text style={styles.createPublishText}>Usar esta música na publicação</Text></Pressable>
        </View> : null}
      </View>}
      {tab === 'Publicar Ideia' && <NativeIdeaComposer supabase={supabase} userId={session?.user?.id} onBack={() => setTab('Início')} onPublished={() => { setTab('Explorar'); }} />}
      {tab === 'Publicar Livro' && <NativeBookComposer supabase={supabase} userId={session?.user?.id} onBack={() => setTab('Biblioteca')} onPublished={() => { setTab('Biblioteca'); loadBooks(''); }} />}
      {tab === 'Biblioteca' && <View style={styles.page}>
        {selectedChapter ? <>
          <View style={styles.feedHeader}><Pressable onPress={() => setSelectedChapter(null)} style={{flexDirection:'row',alignItems:'center'}}><ChevronLeft size={18} color={COLORS.primary}/><Text style={styles.refresh}>Capítulos</Text></Pressable><Text style={styles.date}>Capítulo {selectedChapter.chapter_number || ''}</Text></View>
          <Text style={styles.sectionTitle}>{selectedChapter.title}</Text>
          <FlatList data={[selectedChapter]} keyExtractor={x => x.id} renderItem={({item}) => <Text style={styles.chapterText}>{item.content || 'Este capítulo ainda não tem texto.'}</Text>} />
        </> : selectedBook ? <>
          <View style={styles.feedHeader}><Pressable onPress={() => setSelectedBook(null)} style={{flexDirection:'row',alignItems:'center'}}><ChevronLeft size={18} color={COLORS.primary}/><Text style={styles.refresh}>Biblioteca</Text></Pressable><Text style={styles.date}>{selectedBook.genre || 'Livro'}</Text></View>
          <Text style={styles.sectionTitle}>{selectedBook.title}</Text>
          {selectedBook.subtitle ? <Text style={styles.bookSubtitle}>{selectedBook.subtitle}</Text> : null}
          <Text style={styles.bookSynopsis}>{selectedBook.synopsis || 'Sem sinopse disponível.'}</Text>
          <Text style={styles.date}>Autor: {selectedBook.author?.display_name || selectedBook.author?.username || 'Autor KONECTA'}</Text>
          <Text style={styles.commentsTitle}>Capítulos</Text>
          <FlatList data={selectedBook.book_chapters || []} keyExtractor={x => x.id} ListEmptyComponent={<Text style={styles.empty}>Este livro ainda não tem capítulos publicados.</Text>} renderItem={({item}) => <Pressable style={styles.personRow} onPress={() => setSelectedChapter(item)}><View style={{flex:1}}><Text style={styles.author}>{item.chapter_number ? item.chapter_number + '. ' : ''}{item.title}</Text><Text style={styles.date}>Ler capítulo</Text></View><Text style={styles.refresh}>Ler</Text></Pressable>}/>
          {selectedBook.pdf_url ? <Pressable style={styles.videoOpen} onPress={() => { setPdfReaderPage(1); setPdfReaderBook(selectedBook); }}><Text style={styles.videoOpenText}>Ler PDF dentro da KONECTA</Text></Pressable> : null}
          <NativeBookReviews supabase={supabase} userId={session?.user?.id} book={selectedBook} />
        </> : <>
          <View style={styles.feedHeader}><Pressable onPress={() => setTab('Mais')} accessibilityRole="button" accessibilityLabel="Voltar" style={{flexDirection:'row',alignItems:'center',gap:4,paddingVertical:7,paddingRight:8}}><ChevronLeft size={21} color={COLORS.primary}/><Text style={styles.refresh}>Voltar</Text></Pressable><Text style={[styles.sectionTitle,{flex:1}]}>Biblioteca de livros</Text><Pressable onPress={() => loadBooks()}><Text style={styles.refresh}>Atualizar</Text></Pressable></View>
          <View style={styles.searchRow}><TextInput style={[styles.input,styles.searchInput]} value={bookSearch} onChangeText={setBookSearch} placeholder="Pesquisar livros, autores ou género" placeholderTextColor={COLORS.muted} onSubmitEditing={() => loadBooks()}/><Pressable style={styles.searchButton} onPress={() => loadBooks()}><Text style={styles.searchButtonText}>Pesquisar</Text></Pressable></View>
          {booksLoading ? <ActivityIndicator color={COLORS.navy} style={{marginTop:24}}/> : <FlatList data={books} keyExtractor={b => b.id} numColumns={2} columnWrapperStyle={{gap:12}} contentContainerStyle={{paddingBottom:24}} ListEmptyComponent={<Text style={styles.empty}>Ainda não há livros disponíveis.</Text>} renderItem={({item}) => <Pressable style={styles.bookGridTile} onPress={() => openBook(item)}>{item.cover_url ? <Image source={{uri:item.cover_url}} style={styles.bookGridCover} resizeMode="cover"/> : <View style={styles.bookGridCoverFallback}><BookOpen size={42} color={COLORS.primary} style={{marginBottom:12}}/><Text style={styles.bookGridFallbackTitle} numberOfLines={3}>{item.title}</Text></View>}<Text style={styles.bookGridTitle} numberOfLines={2}>{item.title}</Text><Text style={styles.bookGridAuthor} numberOfLines={1}>{item.author?.display_name || item.author?.username || 'Autor KONECTA'}</Text><Text style={styles.bookGridMeta}>{item.book_chapters?.length || 0} capítulos</Text></Pressable>}/>}
        </>}
      </View>}
      {tab === 'Perfil' && <NativeProfileScreen {...{
        BadgeCheck,
        COLORS,
        Image,
        Play,
        Plus,
        Pressable,
        ScrollView,
        Text,
        TextInput,
        View,
        avatarSaving,
        changeAvatar,
        following,
        followers,
        handleMainScroll,
        loadMyProfile,
        loadPeople,
        loadPostComments,
        myProfile,
        posts,
        profileNameDraft,
        profileSaving,
        profileTab,
        profileUsernameDraft,
        projects,
        saveProfile,
        session,
        setProfileNameDraft,
        setProfileTab,
        setProfileUsernameDraft,
        setSelectedEntity,
        setTab,
        signOut,
        styles,
        supabase
      }} />}
      {tab === 'Centro de políticas' && <NativePolicyCenterScreen onBack={() => setTab('Mais')} />}
      {tab === 'Planos' && <NativePlansScreen supabase={supabase} userId={session.user.id} onBack={() => setTab('Mais')} />}
      {tab === 'Desafios' && <NativeChallengesScreen supabase={supabase} userId={session.user.id} onBack={() => setTab('Mais')} />}
      {tab === 'Definições' && <NativeSettingsScreen supabase={supabase} userId={session.user.id} email={session.user.email} onPushToggle={async enabled => enabled ? await activateNativePush(false) : await deactivateNativePush()} onBack={() => setTab('Mais')} onSignOut={() => Alert.alert('Terminar sessão?','Vais sair da tua conta KONECTA.',[{text:'Cancelar',style:'cancel'},{text:'Sair',style:'destructive',onPress:()=>supabase.auth.signOut()}])} />}
      {tab === 'Notificações' && <NativeNotificationsScreen notifications={notifications} loading={notificationsLoading} onRefresh={loadNotifications} onRead={openNotification} onMarkAllRead={markAllNotificationsRead} onActivatePush={()=>activateNativePush(false)} pushBusy={pushBusy} pushStatus={pushStatus} onBack={() => setTab('Mais')} />}
      {tab === 'Verificação' && <NativeVerificationScreen supabase={supabase} userId={session.user.id} onBack={() => setTab('Mais')} />}
      {tab === 'Destaques' && <DestaqueScreen supabase={supabase} userId={session.user.id} onBack={() => setTab('Mais')} onPlayMusic={track=>openMusicTrack(track)} onOpenAuthor={authorId=>openPublicProfile(authorId)} onLike={togglePostLike} onComment={item=>{const postId=item.post_id||item.content_id;if(postId)loadPostComments(postId,{post:{id:postId,body:item.title||item.summary||'',author_id:item.author_id||null,created_at:item.created_at||null,media:item.display_image_url?[{media_type:'image',media_url:item.display_image_url}]:[]}});}} onShare={item=>openInternalShare({type:'post',id:item.post_id||item.content_id,title:item.title||'Conteúdo em destaque'})} onOpenPin={async item=>{
        if(item.video_id){
          const {data,error}=await supabase.from('videos').select('id,post_id,author_id,video_url,thumbnail_url,music_track_id,created_at,status').eq('id',item.video_id).maybeSingle();
          if(error||!data){console.warn('[KONECTA Destaques] vídeo indisponível:',error?.message||'sem registo');return;}
          const [postRes,trackRes,authorRes]=await Promise.all([
            data.post_id?supabase.from('posts').select('id,body,music_track_id').eq('id',data.post_id).maybeSingle():Promise.resolve({data:null}),
            data.music_track_id?supabase.from('music_tracks').select('id,title,artist,audio_url,cover_url').eq('id',data.music_track_id).maybeSingle():Promise.resolve({data:null}),
            data.author_id?supabase.from('profiles').select('user_id,display_name,username,avatar_url, is_verified').eq('user_id',data.author_id).maybeSingle():Promise.resolve({data:null})
          ]);
          setSelectedVideo({...data,caption:postRes.data?.body||'',music_track:trackRes.data||null,author:authorRes.data||{}});setTab('Vídeos');return;
        }
        const pinnedPostId=item.post_id||item.content_id;
        if(pinnedPostId){
          const {data:post,error}=await supabase.from('posts').select('id,body,author_id,music_track_id').eq('id',pinnedPostId).maybeSingle();
          if(error||!post){console.warn('[KONECTA Destaques] publicação indisponível:',error?.message||'sem registo');return;}
          const [mediaRes,videoRes,trackRes,authorRes]=await Promise.all([
            supabase.from('post_media').select('post_id,media_url,media_type,position').eq('post_id',post.id).order('position',{ascending:true}),
            supabase.from('videos').select('id,post_id,author_id,video_url,thumbnail_url,music_track_id,created_at,status').eq('post_id',post.id).eq('status','published').maybeSingle(),
            post.music_track_id?supabase.from('music_tracks').select('id,title,artist,audio_url,cover_url').eq('id',post.music_track_id).maybeSingle():Promise.resolve({data:null}),
            post.author_id?supabase.from('profiles').select('user_id,display_name,username,avatar_url, is_verified').eq('user_id',post.author_id).maybeSingle():Promise.resolve({data:null})
          ]);
          if(videoRes.data){setSelectedVideo({...videoRes.data,caption:post.body||'',music_track:trackRes.data||null,author:authorRes.data||{}});setTab('Vídeos');return;}
          const image=mediaRes.data?.find(m=>m.media_type==='image')?.media_url||item.image_url||item.media_url;
          if(image){setSelectedPostImage(image);return;}
        }
        if(item.video_url){setSelectedVideo({...item,author:{}});setTab('Vídeos');return;}
        if(item.image_url||item.media_url){setSelectedPostImage(item.image_url||item.media_url);return;}
        if(item.link_url){Linking.openURL(item.link_url).catch(()=>Alert.alert('Destaques','Não foi possível abrir o conteúdo.'));return;}
        Alert.alert('Destaques','Este destaque ainda não tem uma publicação ou vídeo associado.');
      }} />}
      {tab === 'AdminVerificação' && isAdmin && <NativeVerificationAdminScreen supabase={supabase}/>}
      {tab === 'AdminStickers' && isAdmin && <NativeStickerStudio supabase={supabase} userId={session?.user?.id} isAdmin={isAdmin} onBack={()=>setTab('Admin')}/>}
      {tab === 'Stickers' && <NativeStickerStore
        supabase={supabase}
        userId={session?.user?.id}
        onBack={() => setTab('Mensagens')}
        onSendSticker={async sticker => {
          if (!activeConversation?.id || !session?.user?.id) {
            Alert.alert('Enviar sticker', 'Abre primeiro uma conversa para enviar stickers.');
            return;
          }
          try {
            const { data, error } = await supabase.from('messages').insert({
              conversation_id: activeConversation.id,
              sender_id: session.user.id,
              // A constraint atual de messages não aceita o valor "sticker".
              // Guardamos como imagem e identificamos o sticker em media_metadata.
              body: '',
              attachment_url: sticker.image_url,
              message_type: 'image',
              expires_at: null,
              media_metadata: { sticker_id: sticker.id, is_sticker: true, storage_provider: 'supabase' }
            }).select('id,conversation_id,sender_id,body,attachment_url,message_type,media_metadata,created_at').single();
            if (error) throw error;
            setMessages(current => [...current, data]);
            await supabase.from('conversations').update({ updated_at: new Date().toISOString() }).eq('id', activeConversation.id);
            setTab('Mensagens');
          } catch (error) { Alert.alert('Enviar sticker', error?.message || 'Não foi possível enviar.'); }
        }}
      />}
      {tab === 'Ajuda e suporte' && <NativeSupportScreen supabase={supabase} userId={session.user.id} onBack={() => setTab('Mais')} />}
      {tab === 'Mais' && (
        <NativeMenuScreen
          user={session?.user}
          isAdmin={isAdmin}
          onBack={() => setTab('Início')}
          onOpenAuth={() => Alert.alert('Sessão necessária', 'Inicia sessão para continuares.')}
          onNavigate={(target, menuId) => {
            setTab(target);
            if (target === 'Mensagens') {
              setActiveConversation(null);
              setConversationMenuOpen(false);
              loadConversations();
            }
            if (target === 'Explorar') {
              const category = menuId === 'ideas' ? 'Ideias' : menuId === 'profiles' ? 'Pessoas' : exploreCategory;
              setExploreCategory(category);
            }
          }}
          onSignOut={() => supabase.auth.signOut()}
        />
      )}
      <NativeCreateSheet
        visible={createMenuOpen}
        onClose={() => setCreateMenuOpen(false)}
        onSelectAction={(action) => {
          setCreateMenuOpen(false);
          if (!session?.user?.id) {
            setTab('login');
            return;
          }
          if (action === 'post') setTab('Criar');
          else if (action === 'story') setTab('Histórias');
          else if (action === 'project') setTab('Projetos');
          else if (action === 'event') setTab('Eventos');
          else if (action === 'idea') setTab('Publicar Ideia');
          else if (action === 'book') setTab('Publicar Livro');
        }}
      />
      <Modal visible={commentStickerPickerOpen} transparent animationType="slide" onRequestClose={()=>setCommentStickerPickerOpen(false)}>
        <View style={{flex:1,backgroundColor:'rgba(10,20,35,.48)',justifyContent:'flex-end'}}>
          <View style={{backgroundColor:COLORS.white,borderTopLeftRadius:20,borderTopRightRadius:20,padding:16,maxHeight:'72%'}}>
            <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginBottom:12}}><View><Text style={{fontSize:17,fontWeight:'900',color:COLORS.navy}}>Loja de Stickers</Text><Text style={{fontSize:11,color:COLORS.muted,marginTop:3}}>Escolhe um sticker para comentar.</Text></View><Pressable onPress={()=>setCommentStickerPickerOpen(false)} style={{width:40,height:40,borderRadius:20,backgroundColor:COLORS.primarySoft,alignItems:'center',justifyContent:'center'}}><Text style={{fontSize:22,color:COLORS.navy}}>×</Text></Pressable></View>
            {commentStickersLoading?<ActivityIndicator color={COLORS.primary} style={{margin:25}}/>:commentStickers.length?<FlatList data={commentStickers} numColumns={3} keyExtractor={item=>String(item.id)} columnWrapperStyle={{gap:8}} contentContainerStyle={{paddingBottom:20}} renderItem={({item})=><Pressable onPress={()=>{setSelectedCommentSticker(item);setCommentStickerPickerOpen(false);}} style={{flex:1,marginBottom:9,padding:8,borderRadius:12,borderWidth:1,borderColor:COLORS.primarySoft,alignItems:'center',backgroundColor:'#F8FBFF'}}>{String(item.image_url||'').startsWith('data:image/svg+xml')?<SvgXml xml={decodeURIComponent(String(item.image_url).split(',').slice(1).join(','))} width={76} height={76}/>:<Image source={{uri:item.image_url}} style={{width:76,height:76,resizeMode:'contain'}}/>}<Text numberOfLines={1} style={{fontSize:10,color:COLORS.navy,fontWeight:'800',marginTop:5}}>{item.name}</Text><Text numberOfLines={1} style={{fontSize:9,color:COLORS.muted}}>{item.pack_name}</Text></Pressable>}/>:<Text style={styles.empty}>Ainda não há stickers publicados. A administração pode criar packs no Sticker Studio.</Text>}
          </View>
        </View>
      </Modal>
      <Modal visible={!!shareItem} transparent animationType="slide" onRequestClose={()=>setShareItem(null)}><View style={{flex:1,backgroundColor:'rgba(7,29,73,.48)',justifyContent:'flex-end'}}><View style={{backgroundColor:COLORS.white,borderTopLeftRadius:24,borderTopRightRadius:24,padding:18,maxHeight:'72%'}}><View style={styles.feedHeader}><Text style={styles.sectionTitle}>Partilhar na KONECTA</Text><Pressable onPress={()=>setShareItem(null)}><Text style={styles.refresh}>Fechar ×</Text></Pressable></View><Text style={styles.date}>Escolhe uma conversa para enviar: {shareItem?.title||'Conteúdo'}</Text><FlatList data={conversations} keyExtractor={item=>item.id} ListEmptyComponent={<Text style={styles.empty}>Ainda não tens conversas. Inicia uma conversa em Explorar.</Text>} renderItem={({item})=><Pressable disabled={shareSending} onPress={()=>sendInternalShare(item)} style={styles.personRow}><View style={styles.avatar}>{item.person?.avatar_url?<Image source={{uri:item.person.avatar_url}} style={styles.avatar}/>:<Text style={styles.avatarText}>{(item.person?.display_name||'K').slice(0,1).toUpperCase()}</Text>}</View><View style={{flex:1}}><Text style={styles.author}>{item.person?.display_name||item.person?.username||'Conversa KONECTA'}</Text><Text style={styles.date} numberOfLines={1}>{item.lastText||'Enviar conteúdo'}</Text></View><Text style={styles.refresh}>{shareSending?'A enviar…':'Enviar ›'}</Text></Pressable>}/></View></View></Modal>
      <Modal visible={!!selectedPostImage} transparent animationType="fade" onRequestClose={() => setSelectedPostImage(null)}>
        <Pressable style={{flex:1,backgroundColor:COLORS.black,justifyContent:'center',alignItems:'center'}} onPress={() => setSelectedPostImage(null)}>
          <Pressable onPress={() => {}} style={{width:'100%',height:'82%',justifyContent:'center'}}>
            {selectedPostImage ? <Image source={{uri:selectedPostImage}} resizeMode="contain" style={{width:'100%',height:'100%'}} /> : null}
          </Pressable>
          <Pressable onPress={() => setSelectedPostImage(null)} style={{position:'absolute',top:48,right:20,width:42,height:42,borderRadius:21,backgroundColor:COLORS.text,alignItems:'center',justifyContent:'center'}}><X size={22} color={COLORS.white}/></Pressable>
          <Text style={{position:'absolute',bottom:30,color:COLORS.white,fontSize:12}}>Toca fora da imagem para fechar</Text>
        </Pressable>
      </Modal>
      <Modal visible={!!internalBrowserUrl} animationType="slide" onRequestClose={() => {
        if (canBrowserGoBack) internalBrowserRef.current?.goBack();
        else setInternalBrowserUrl(null);
      }}>
        <SafeAreaView style={{flex:1,backgroundColor:COLORS.white}}>
          <View style={{height:54,paddingHorizontal:14,flexDirection:'row',alignItems:'center',gap:12,borderBottomWidth:1,borderBottomColor:COLORS.line}}>
            <Pressable onPress={() => {
              if (canBrowserGoBack) internalBrowserRef.current?.goBack();
              else setInternalBrowserUrl(null);
            }} style={{width:38,height:38,alignItems:'center',justifyContent:'center'}}>
              <ChevronLeft size={23} color={COLORS.text}/>
            </Pressable>
            <View style={{flex:1}}>
              <Text style={{fontSize:14,fontWeight:'800',color:COLORS.text}}>Navegador KONECTA</Text>
              <Text numberOfLines={1} style={{fontSize:10,color:COLORS.muted}}>{internalBrowserUrl || ''}</Text>
            </View>
            <Pressable onPress={() => internalBrowserUrl && Linking.openURL(internalBrowserUrl).catch(() => Alert.alert('Link','Não foi possível abrir externamente.'))} style={{width:38,height:38,alignItems:'center',justifyContent:'center'}}>
              <Globe size={19} color={COLORS.text}/>
            </Pressable>
            <Pressable onPress={() => setInternalBrowserUrl(null)} style={{width:34,height:38,alignItems:'center',justifyContent:'center'}}>
              <X size={20} color={COLORS.text}/>
            </Pressable>
          </View>
          {internalBrowserUrl ? <WebView
            ref={internalBrowserRef}
            source={{uri:internalBrowserUrl}}
            style={{flex:1,backgroundColor:COLORS.white}}
            javaScriptEnabled
            domStorageEnabled
            sharedCookiesEnabled={false}
            setSupportMultipleWindows={false}
            startInLoadingState
            onNavigationStateChange={state => setCanBrowserGoBack(!!state.canGoBack)}
            onShouldStartLoadWithRequest={request => {
              const target=String(request.url||'');
              const scheme=target.split(':')[0].toLowerCase();
              if(scheme==='https')return true;
              if(['mailto','tel','sms'].includes(scheme)){
                Linking.openURL(target).catch(()=>Alert.alert('Link','Não foi possível abrir esta ligação.'));
                return false;
              }
              return false;
            }}
            renderLoading={() => <View style={{flex:1,alignItems:'center',justifyContent:'center'}}><ActivityIndicator color={COLORS.primary}/><Text style={{fontSize:12,color:COLORS.muted,marginTop:10}}>A abrir página…</Text></View>}
          /> : null}
        </SafeAreaView>
      </Modal>
      <NativePostOptionsModal
        visible={!!postOptionsPost}
        post={postOptionsPost}
        userId={session?.user?.id}
        isAdmin={isAdmin}
        supabase={supabase}
        onClose={()=>setPostOptionsPost(null)}
        onCompleted={async()=>{setPostOptionsPost(null);await loadFeed(true);}}
      />
      <CriarPostPreview
        visible={videoPreviewVisible && pickedMedia?.kind === 'video'}
        videoUri={pickedMedia?.uri}
        videoDurationMs={Math.max(0, Math.round(Number(pickedMedia?.duration || 0) * 1000))}
        musicTrack={pickedMusicTrack}
        initialVideoStartMs={videoTrimStartMs}
        initialVideoEndMs={videoTrimEndMs || Math.round(Number(pickedMedia?.duration || 0) * 1000)}
        initialMusicStartMs={musicTrimStartMs}
        initialMusicEndMs={musicTrimEndMs}
        initialVideoVolume={originalAudioVolume}
        initialMusicVolume={musicVolume}
        onCancel={() => setVideoPreviewVisible(false)}
        onConfirm={settings => { setVideoTrimStartMs(settings.videoStartMs); setVideoTrimEndMs(settings.videoEndMs); setMusicTrimStartMs(settings.musicStartMs); setMusicTrimEndMs(settings.musicEndMs); setOriginalAudioVolume(settings.originalVolume); setMusicVolume(settings.musicVolume); setVideoPreviewVisible(false); void publishPost(true, settings); }}
      />
      <NativeCallManagerLoader userId={session?.user?.id} />
      {!keyboardVisible && ['Início', 'Feed', 'Explorar', 'Perfil', 'Vídeos', 'Destaques'].includes(tab) && (
        <NativeBottomNav
          current={tab === 'Início' ? 'home' : tab === 'Vídeos' ? 'videos' : tab === 'Destaques' ? 'highlights' : tab === 'Perfil' ? 'profile' : ''}
          user={session?.user}
          unread={notifications.filter(item => !item.read_at).length}
          unreadMessages={unreadMessagesCount}
          onSelect={(id) => {
            const target = { home: 'Início', videos: 'Vídeos', highlights: 'Destaques', profile: 'Perfil' }[id];
            if (target) setTab(target);
          }}
          onOpenAuth={() => { setAuthMode('login'); setSession(null); }}
          onOpenCreateMenu={() => setCreateMenuOpen(true)}
        />
      )}
    </SafeAreaView>
  );
}







const styles = createNativeStyles(COLORS);

export default function NativeAppContent() {
  return <AppContent />;
}
