import React, { useEffect, useMemo, useRef, useState } from 'react';
import { LinkifiedText, NativeVideoPlayer, ExpandablePostText, NativeMessageMediaPreview, Brand, Action } from '../components/native/NativeAppPrimitives';
import { ChevronLeft, MEDLINK_PUBLIC_FEED_URL, MEDLINK_APK_URL, VIDEO_BOTTOM_GRADIENT, ImageIcon, RefreshCw, Heart, MessageCircle, Share2, Globe, BadgeCheck, MoreHorizontal, Play, Pause, Volume2, VolumeX, Timer, Music2, Search, Phone, Video, Menu, UserRound, Trash2, Bell, Sparkles, Mic, Send, Plus, ChevronRight, Check, Circle, ShieldCheck, CheckSquare, Square, Paperclip, X, BookOpen } from './nativeAppConstants';
import useNativeAppState from './state/useNativeAppState';
import { createFeedDataController } from '../features/feed/nativeFeedDataController';
import { createFeedScrollController } from '../features/feed/nativeFeedScrollController';
import { createMedlinkController } from '../features/medlink/nativeMedlinkController';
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
import { VerifiedBadge, FloatingVideoHeart, FloatingVideoComment } from '../components/native/NativeFeedComponents';
import { Text, TextInput } from '../components/native/NativeTypography';
import { Image } from '../components/native/NativeImage';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  AccessibilityInfo, ActivityIndicator, Alert, Animated, AppState, BackHandler, FlatList, Keyboard, KeyboardAvoidingView, Platform, ScrollView,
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
import { setNativeAppLanguage, DEFAULT_SETTINGS_PREFERENCES, updateNativePreferences, isNativeQuietHours } from '../settings/nativePreferences';
import { NATIVE_LANGUAGES } from '../i18n/nativeI18n';
import { createNativeStyles } from '../theme/nativeStyles';
import NativeHeader from '../../NativeHeader';
import { HomeHeader } from '../components/native/KonectaUI';
import CriarPostPreview from '../../CriarPostPreview';
import VideoFeedPlayer from '../../VideoFeedPlayer';
import VideoFeedList from '../features/videos/VideoFeedList';
import NativeVideosScreen from '../features/videos/NativeVideosScreen';
import NativeCreatorStudioScreen from '../features/studio/NativeCreatorStudioScreen';
import NativeCoinsRewardsScreen from '../features/coins/NativeCoinsRewardsScreen';
import { fetchNativeCallHistory } from '../features/calls/nativeCallHistoryService';
import { fetchNativeVideosPage } from '../features/videos/nativeVideosService';
import { fetchNativeFeedPage } from '../features/feed/nativeFeedService';
import { authenticateNativeUser, registerNativeAccount } from '../features/auth/nativeAuthService';
import { fetchNativeConversations, fetchNativeConversationMessages, markNativeConversationRead, findOrCreateNativeConversation } from '../features/messages/nativeMessagesService';
import NativeProfileScreen from '../features/profile/NativeProfileScreen';
import NativeMessagesScreen from '../features/messages/NativeMessagesScreen';
import NativeAIScreen from '../features/ai/NativeAIScreen';
import NativeEventsScreen from '../features/events/NativeEventsScreen';
import NativeIdeasScreen from '../features/ideas/NativeIdeasScreen';
import NativeCommunitiesScreen from '../features/communities/NativeCommunitiesScreen';
import NativeCommunityVivaScreen from '../features/communities/NativeCommunityVivaScreen';
import NativeCommunityDetailScreen from '../features/communities/NativeCommunityDetailScreen';
import NativeProjectsScreen from '../features/projects/NativeProjectsScreen';
import NativeOrganizationsScreen from '../features/organizations/NativeOrganizationsScreen';
import NativeEmploymentScreen from '../features/employment/NativeEmploymentScreen';
import NativeLibraryScreen from '../features/books/NativeLibraryScreen';
import NativeCreateOrganizationScreen from '../features/organizations/NativeCreateOrganizationScreen';
import NativeMusicScreen from '../features/music/NativeMusicScreen';
import NativeStoriesScreen from '../features/stories/NativeStoriesScreen';
import NativeAdminScreen from '../features/admin/NativeAdminScreen';

import NativeExploreScreen from '../features/explore/NativeExploreScreen';
import NativeFeedScreen from '../features/feed/NativeFeedScreen';
import NativeHomeScreen from '../features/home/NativeHomeScreen';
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


// The profile owns its Supabase sign-out action; AppContent does not pass a signOut prop.
function AppContent() {
  const [fontsLoaded, fontsError] = useFonts({
    PlusJakartaSans_400Regular, PlusJakartaSans_500Medium, PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold, PlusJakartaSans_800ExtraBold,
    Lora_400Regular, Lora_400Regular_Italic, Lora_700Bold,
  });
  const appState = useNativeAppState();
  const [devicePreferences, setDevicePreferences] = useState({ ...DEFAULT_SETTINGS_PREFERENCES });
  const COLORS = useMemo(() => ({
    ...theme.colors,
    navy: theme.colors.navy,
    gold: theme.colors.primaryDark,
    bg: theme.colors.background,
    ink: theme.colors.text,
    line: theme.colors.border,
  }), []);
  const styles = useMemo(() => createNativeStyles(COLORS), [COLORS]);

  useEffect(() => {
    const preferencesSub = DeviceEventEmitter.addListener('konecta:preferences-change', next => {
      setDevicePreferences(current => ({ ...current, ...(next || {}) }));
    });
    return () => {
      preferencesSub.remove();
    };
  }, []);

  useEffect(() => {
    const userId = appState.session?.user?.id;
    if (!userId) {
      updateNativePreferences(DEFAULT_SETTINGS_PREFERENCES);
      setDevicePreferences({ ...DEFAULT_SETTINGS_PREFERENCES });
      setNativeAppLanguage('pt');
      return undefined;
    }
    let active = true;
    updateNativePreferences(DEFAULT_SETTINGS_PREFERENCES);
    setDevicePreferences({ ...DEFAULT_SETTINGS_PREFERENCES });
    setNativeAppLanguage('pt');
    const loadDevicePreferences = async () => {
      try {
        const raw = await AsyncStorage.getItem('konecta:settings:v1:' + userId);
        const localPreferences = raw ? JSON.parse(raw) : null;
        const { data, error } = await supabase.from('user_settings')
          .select('language,privacy_settings')
          .eq('user_id', userId)
          .maybeSingle();
        if (!active) return;
        if (error) console.warn('[KONECTA Settings] Não foi possível carregar preferências da conta:', error.message);
        if (data?.language) setNativeAppLanguage(data.language);
        const remotePreferences = data?.privacy_settings?.device_preferences;
        const preferences = localPreferences && typeof localPreferences === 'object'
          ? localPreferences
          : remotePreferences && typeof remotePreferences === 'object' ? remotePreferences : null;
        if (preferences) {
          const hadLegacyTheme = Object.prototype.hasOwnProperty.call(preferences, 'theme');
          const safePreferences = { ...preferences };
          delete safePreferences.theme;
          updateNativePreferences(safePreferences);
          setDevicePreferences(current => ({ ...current, ...safePreferences }));
          if (localPreferences && Object.prototype.hasOwnProperty.call(localPreferences, 'theme')) {
            delete localPreferences.theme;
            await AsyncStorage.setItem('konecta:settings:v1:' + userId, JSON.stringify(localPreferences));
          }
          if (data && (localPreferences || hadLegacyTheme)) {
            const cleanedDevicePreferences = { ...(localPreferences || safePreferences) };
            delete cleanedDevicePreferences.theme;
            const privacy = { ...(data.privacy_settings || {}), device_preferences: cleanedDevicePreferences };
            const { error: syncError } = await supabase.from('user_settings')
              .upsert({ user_id: userId, privacy_settings: privacy, updated_at: new Date().toISOString() }, { onConflict: 'user_id' });
            if (syncError) console.warn('[KONECTA Settings] Preferências antigas ainda não sincronizadas:', syncError.message);
          }
        }
      } catch (error) {
        console.warn('[KONECTA Settings] Não foi possível carregar preferências:', error?.message || error);
      }
    };
    void loadDevicePreferences();
    return () => { active = false; };
  }, [appState.session?.user?.id]);
  const [commentStickerTab, setCommentStickerTab] = useState('Stickers');
  const [messagesReturnTab, setMessagesReturnTab] = useState('Início');
  const friendSuggestionsRequestedRef = useRef(null);
  const feedRequestGenerationRef = useRef(0);
  const feedInteractionsRef = useRef({ pendingPostLikes: new Set(), commentLoadSequence: 0 });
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
    postReactions = {},
    setPostReactions = () => {},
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




  const { loadFeed, loadNextFeed } =
    createFeedDataController({ supabase, Alert, AsyncStorage, MEDLINK_PUBLIC_FEED_URL, state: appState, requestGenerationRef: feedRequestGenerationRef });
  const { handleMainScroll } = createFeedScrollController({ state: appState });
  const { openMedlinkApp } = createMedlinkController({ Linking, MEDLINK_APK_URL, Alert });
  const { chooseMedia, uploadToStorage, chooseEntityCover, chooseOrganizationAsset, publishPost } =
    createComposerController({ supabase, Alert, ImagePicker, fetchImpl: fetch, FormDataImpl: FormData, loadFeed, state: appState });
  const { loadConversations, loadMessages, openConversationWith, chooseMessageMedia, toggleMessageRecording, playMessageAudio, handleMessageDraftChange, sendNativeMessage } =
    createMessagesController({ supabase, Alert, ImagePicker, AudioModule, setAudioModeAsync, uploadToStorage: (...args) => uploadToStorage(...args), state: appState });
  const { loadMyProfile, openPublicProfile, loadProfileOverview, toggleFollow, changeAvatar, changeCover, saveProfile } =
    createProfileController({ supabase, Alert, state: appState, uploadToStorage: (...args) => uploadToStorage(...args) });
  const { resolveStoryPhotoUrl, loadStories, openStory, toggleStoryReaction, replyToStoryByMessage, chooseStoryPhoto, publishStory } =
    createStoriesController({ supabase, Alert, ImagePicker, uploadToStorage: (...args) => uploadToStorage(...args), openConversationWith, state: appState });
  const { loadPostComments, togglePostLike, openCommentStickerPicker, publishComment } =
    createFeedInteractionsController({ supabase, Alert, state: appState, interactionStateRef: feedInteractionsRef });
  const { loadNotifications, markNotificationRead, markAllNotificationsRead, activateNativePush, deactivateNativePush, openNotification } =
    createNotificationsController({ supabase, Alert, Notifications, Constants, Platform, Linking, loadPostComments, openPublicProfile, resolveStoryPhotoUrl, openStory, state: appState });
  const { openInternalShare, sendInternalShare } =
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
      if (['community','organization','project','idea','event','workshop'].includes(route.type)) {
        const kind = route.type;
        const table = kind === 'community' ? 'communities'
          : kind === 'organization' ? 'organizations'
          : kind === 'project' ? 'projects'
          : kind === 'idea' ? 'ideas' : 'events';
        const key = ['organization','community'].includes(kind) ? 'slug' : 'id';
        const value = route.params?.[key] || route.params?.slug || route.params?.id;
        if (value) {
          let lookup = supabase.from(table).select('id').eq(key,value);
          if (kind === 'workshop') lookup = lookup.eq('event_type','workshop');
          const {data} = await lookup.maybeSingle();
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
          handleNotification: async () => {
            const quiet = isNativeQuietHours();
            return {
              shouldPlaySound: !quiet,
              shouldSetBadge: true,
              shouldShowBanner: !quiet,
              shouldShowList: !quiet
            };
          }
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
  useEffect(() => { if (session?.user?.id && tab === 'Início' && friendSuggestionsRequestedRef.current !== session.user.id) { friendSuggestionsRequestedRef.current = session.user.id; loadPeople(); } }, [session?.user?.id, tab]);
  useEffect(() => { if (session && tab === 'Perfil') { loadMyProfile(); loadProfileOverview(); } }, [session, tab]);

  

  

  

  

  

  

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
    if (tab !== 'Vídeos' || selectedVideo || videosLoading || 
Truncated: showed 40000 of 129639 bytes. Line 1226 is the first line not shown in full. Read the rest with sandbox_exec, for example `sed -n '1226,1625p' 'src/app/NativeAppContent.js'` or `tail -c +40001 'src/app/NativeAppContent.js' | head -c 40000`.