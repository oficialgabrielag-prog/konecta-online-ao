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
    const responseListener = Notifications.addNotificationResponseReceivedListener(async response => {
      const data = response.notification.request.content.data || {};
      const action = response.actionIdentifier;
      if (data.notification_type === 'incoming_call' || data.type === 'incoming_call') {
        setTab('Mensagens');
        return;
      }
      if (action === 'accept_friend_request' || action === 'decline_friend_request') {
        const nextStatus = action === 'accept_friend_request' ? 'accepted' : 'declined';
        const { data: request, error } = await supabase.from('friend_requests')
          .update({ status: nextStatus, responded_at: new Date().toISOString() })
          .eq('id', data.target_id)
          .eq('receiver_id', session.user.id)
          .eq('status', 'pending')
          .select('id').maybeSingle();
        if (error) Alert.alert('Pedido de amizade', error.message);
        else if (request) Alert.alert('KONECTA', nextStatus === 'accepted' ? 'Pedido de amizade aceite.' : 'Pedido de amizade recusado.');
        else Alert.alert('Pedido de amizade', 'Este pedido já não está pendente.');
        if (data.id) await supabase.from('notifications').update({ read_at: new Date().toISOString() }).eq('id', data.id).eq('user_id', session.user.id);
        void loadNotifications();
        return;
      }
      if (action === 'reply_message') {
        const reply = String(response.userText || '').trim();
        if (!reply) return;
        const { error } = await supabase.from('messages').insert({
          conversation_id: data.target_id,
          sender_id: session.user.id,
          body: reply,
          message_type: 'text',
          media_metadata: {}
        });
        if (error) Alert.alert('Responder mensagem', error.message);
        else Alert.alert('KONECTA', 'Resposta enviada.');
        if (data.id) await supabase.from('notifications').update({ read_at: new Date().toISOString() }).eq('id', data.id).eq('user_id', session.user.id);
        void loadNotifications();
        return;
      }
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

      
    
  
  
  
  
  
  
  
  
  


  const swipeBackResponder = PanResponder.create({
    onMoveShouldSetPanResponder: (_event, gesture) => {
      const horizontal = Math.abs(gesture.dx) > Math.abs(gesture.dy) * 1.45;
      if (!horizontal) return false;
      if (activeConversation) return gesture.dx < -55 || (gesture.x0 < 40 && gesture.dx > 55);
      return gesture.x0 < 52 && gesture.dx > 55;
    },
    onPanResponderRelease: (_event, gesture) => {
      if (activeConversation && gesture.dx < -90) {
        setActiveConversation(null);
        setConversationMenuOpen(false);
        return;
      }
      if (activeConversation && gesture.dx > 90 && gesture.x0 < 40) {
        setActiveConversation(null);
        setConversationMenuOpen(false);
        return;
      }
      if (gesture.dx < 105 || gesture.x0 >= 52) return;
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

  // Subtle transitions make navigation responsive while honoring Reduce Motion.
  const [reduceMotionEnabled, setReduceMotionEnabled] = useState(false);
  const screenTransitionOpacity = useRef(new Animated.Value(1)).current;
  const screenTransitionY = useRef(new Animated.Value(0)).current;
  const previousTabRef = useRef(tab);

  useEffect(() => {
    let active = true;
    const updateMotionPreference = value => {
      if (active) setReduceMotionEnabled(Boolean(value));
    };
    if (typeof AccessibilityInfo.isReduceMotionEnabled === 'function') {
      AccessibilityInfo.isReduceMotionEnabled().then(updateMotionPreference).catch(() => {});
    }
    const subscription = AccessibilityInfo.addEventListener?.('reduceMotionChanged', updateMotionPreference);
    return () => {
      active = false;
      subscription?.remove?.();
    };
  }, []);

  useEffect(() => {
    if (previousTabRef.current === tab) return;
    previousTabRef.current = tab;
    screenTransitionOpacity.stopAnimation();
    screenTransitionY.stopAnimation();
    if (reduceMotionEnabled) {
      screenTransitionOpacity.setValue(1);
      screenTransitionY.setValue(0);
      return;
    }
    screenTransitionOpacity.setValue(0.94);
    screenTransitionY.setValue(8);
    const animation = Animated.parallel([
      Animated.timing(screenTransitionOpacity, { toValue: 1, duration: 190, useNativeDriver: true }),
      Animated.timing(screenTransitionY, { toValue: 0, duration: 230, useNativeDriver: true }),
    ]);
    animation.start();
    return () => animation.stop();
  }, [tab, reduceMotionEnabled, screenTransitionOpacity, screenTransitionY]);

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
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.statusBar}/>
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
            {NATIVE_LANGUAGES.map(lang=><Pressable key={lang.code} onPress={()=>{updateRegisterField('language',lang.code);setNativeAppLanguage(lang.code);}} style={[styles.languageChoice,registerData.language===lang.code&&styles.languageChoiceActive]}><Text style={[styles.languageChoiceText,registerData.language===lang.code&&{color:COLORS.white}]}>{lang.nativeLabel}</Text><Text style={[styles.languageChoiceHint,registerData.language===lang.code&&{color:COLORS.white}] }>{lang.label}</Text></Pressable>)}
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

  const isVideoScreen = tab === 'Vídeos';

  return (
    <Animated.View style={{ flex: 1, opacity: screenTransitionOpacity, transform: [{ translateY: screenTransitionY }] }}>
      <SafeAreaView
      style={[styles.safe, isVideoScreen ? { backgroundColor: '#000000' } : null]}
      edges={isVideoScreen ? [] : ['top']}
      {...swipeBackResponder.panHandlers}
    >
      <StatusBar
        barStyle={isVideoScreen ? 'light-content' : 'dark-content'}
        backgroundColor={isVideoScreen ? '#000000' : COLORS.statusBar}
        translucent={false}
        hidden={isVideoScreen}
      />
      {/* Main tabs keep global navigation; every secondary destination owns the full screen. */}
      {!(tab === 'Histórias' && selectedStory) && ['Início', 'Feed', 'Perfil'].includes(tab) && (
        <Animated.View style={{zIndex:30,elevation:12,height:headerTranslateY.interpolate({inputRange:[-58,0],outputRange:[0,76],extrapolate:'clamp'}),overflow:'hidden'}}>
        {tab === 'Início' ? <HomeHeader
          unread={notifications.filter(item => !item.read_at).length}
          unreadMessages={unreadMessagesCount}
          onSearch={() => setTab('Explorar')}
          onBell={() => setTab('Notificações')}
          onMessages={() => { setTab('Mensagens'); setActiveConversation(null); setConversationMenuOpen(false); }}
          onMenu={() => setTab(tab === 'Mais' ? 'Início' : 'Mais')}
        /> : <NativeHeader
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
        />}
        </Animated.View>
      )}
      {tab === 'Início' && <NativeHomeScreen
        state={appState}
        styles={styles}
        COLORS={COLORS}
        autoplayVideos={devicePreferences.autoplay_videos}
        supabase={supabase}
        onFeedScroll={handleMainScroll}
        loadFeed={loadFeed}
        loadNextFeed={loadNextFeed}
        openStory={openStory}
        setTab={setTab}
        setFeedFilter={setFeedFilter}
        loadBooks={loadBooks}
        loadExploreCategory={loadExploreCategory}
        toggleFollow={toggleFollow}
        openPublicProfile={openPublicProfile}
        openMedlinkApp={openMedlinkApp}
        setPostOptionsPost={setPostOptionsPost}
        formatRelativeTime={formatRelativeTime}
        loadPostComments={loadPostComments}
        openMusicTrack={openMusicTrack}
        togglePostLike={togglePostLike}
        openInternalShare={openInternalShare}
        openBook={openBook}
        videos={videos}
        loadVideos={loadVideos}
        setSelectedVideo={setSelectedVideo}
      />}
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
        loadPostComments,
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
        <View style={{height:58,paddingHorizontal:16,flexDirection:'row',alignItems:'center',gap:14,borderBottomWidth:1,borderBottomColor:'#EEF2F7',backgroundColor:COLORS.surface}}>
          <Pressable onPress={() => { setTab(postCommentsReturnTab || 'Início'); setExpandedPostId(null); setCommentReplyTo(null); setCommentDraft(''); }} style={{width:38,height:38,borderRadius:19,backgroundColor:COLORS.surfaceBlue,alignItems:'center',justifyContent:'center'}}><ChevronLeft size={23} color="#0B6BF0"/></Pressable>
          <Text style={{fontSize:20,fontWeight:'900',color:COLORS.text}}>Publicação</Text>
        </View>
        <FlatList
          style={{flex:1,minHeight:0}}
          data={postComments.filter(comment=>!comment.parent_comment_id||!postComments.some(parent=>parent.id===comment.parent_comment_id))}
          keyExtractor={comment=>String(comment.id)}
          contentContainerStyle={{paddingBottom:18,flexGrow:postComments.length===0?1:0}}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode={Platform.OS==='ios'?'interactive':'on-drag'}
          ListHeaderComponent={() => {
            const post = posts.find(item => item.id === expandedPostId) || expandedPostSnapshot;
            const profile = post ? profiles[post.author_id] || {} : {};
            return <View>
              {post ? <View style={{paddingHorizontal:16,paddingTop:15,paddingBottom:12,backgroundColor:COLORS.surface,borderBottomWidth:1,borderBottomColor:'#EEF2F7'}}>
                <View style={{flexDirection:'row',alignItems:'center',gap:11,marginBottom:10}}>
                  <Pressable onPress={()=>openPublicProfile(post.author_id)} style={{width:46,height:46,borderRadius:23,backgroundColor:COLORS.primary,alignItems:'center',justifyContent:'center',overflow:'hidden'}}>
                    {profile.avatar_url?<Image source={{uri:profile.avatar_url}} style={{width:46,height:46,borderRadius:23}}/>:<Text style={{fontSize:18,fontWeight:'900',color:'#FFFFFF'}}>{(profile.display_name||profile.username||'K').slice(0,1).toUpperCase()}</Text>}
                  </Pressable>
                  <View style={{flex:1}}>
                    <Pressable onPress={()=>openPublicProfile(post.author_id)} style={{flexDirection:'row',alignItems:'center',gap:5}}><Text style={{fontSize:16,fontWeight:'900',color:COLORS.text}}>{profile.display_name || profile.username || 'Membro KONECTA'}</Text>{profile.is_verified===true?<VerifiedBadge size={15}/>:null}</Pressable>
                    <Text style={{fontSize:12,color:COLORS.muted,marginTop:2}}>{post.created_at ? new Date(post.created_at).toLocaleString() : ''}</Text>
                  </View>
                  <Pressable onPress={()=>setPostOptionsPost(post)} hitSlop={8}><MoreHorizontal size={21} color="#7B8493"/></Pressable>
                </View>
                {post.body ? <LinkifiedText style={[styles.postBody,{fontSize:15,color:'#1F2937',lineHeight:22,marginBottom:10}]}>{post.body}</LinkifiedText> : null}
                {post.image_url ? <Pressable onPress={()=>setSelectedPostImage(post.image_url)}><Image source={{uri:post.image_url}} style={[styles.feedImage,{width:'100%',borderRadius:12,marginHorizontal:0}]} resizeMode="cover"/></Pressable> : null}
                {post.video_url ? <Pressable onPress={()=>{const matchingVideo=videos.find(video=>String(video.post_id)===String(post.id));setSelectedVideo(matchingVideo||{id:post.id,post_id:post.id,author_id:post.author_id,video_url:post.video_url,caption:post.body||'',author:profile});setTab('Vídeos');}}><NativeVideoPlayer uri={post.video_url}/></Pressable> : null}
                <View style={{flexDirection:'row',alignItems:'center',gap:8,paddingTop:12}}>
                  <Pressable onPress={() => togglePostLike(post.id)} style={{flexDirection:'row',alignItems:'center',gap:6,paddingVertical:5}}>
                    <Heart size={21} color={postReactions[post.id]?.liked?'#FF2D55':'#202938'} fill={postReactions[post.id]?.liked?'#FF2D55':'none'}/>
                    <Text style={{fontSize:13,fontWeight:'800',color:COLORS.text}}>{postReactions[post.id]?.count || 0} Curtir</Text>
                  </Pressable>
                  <View style={{width:1,height:18,backgroundColor:COLORS.divider}}/>
                  <View style={{flexDirection:'row',alignItems:'center',gap:5}}><MessageCircle size={19} color="#202938"/><Text style={{fontSize:13,fontWeight:'800',color:COLORS.text}}>{postComments.length} comentários</Text></View>
                </View>
              </View> : <Text style={styles.empty}>Esta publicação já não está disponível.</Text>}
              <View style={{paddingHorizontal:16,paddingTop:15,paddingBottom:5,backgroundColor:COLORS.surface}}><Text style={{fontSize:17,fontWeight:'900',color:COLORS.text}}>Comentários</Text></View>
            </View>;
          }}
          ListEmptyComponent={<Text style={styles.empty}>Ainda não há comentários. Sê o primeiro a comentar.</Text>}
          renderItem={({item:comment})=>{
            const replies=postComments.filter(reply=>reply.parent_comment_id===comment.id);const expanded=!!expandedCommentThreads[comment.id];
            const commentMenu=()=>Alert.alert('Comentário', 'O que pretendes fazer?', [
              {text:'Responder',onPress:()=>{setCommentReplyTo(comment);setCommentDraft('');}},
              {text:'Ver conversa',onPress:()=>{setSelectedCommentThread(comment);setTab('Respostas');}},
              ...(String(comment.author_id)===String(session?.user?.id)?[{text:'Eliminar',style:'destructive',onPress:()=>Alert.alert('Eliminar comentário?','Esta ação não pode ser desfeita.',[{text:'Cancelar',style:'cancel'},{text:'Eliminar',style:'destructive',onPress:async()=>{const result=await supabase.from('post_comments').delete().eq('id',comment.id).eq('author_id',session.user.id);if(result.error)Alert.alert('Erro',result.error.message);else await loadPostComments(expandedPostId,{post:expandedPostSnapshot});}}])}]:[]),
              {text:'Cancelar',style:'cancel'}
            ]);
            return <View style={{marginHorizontal:16,marginTop:12,marginBottom:8,flexDirection:'row',alignItems:'flex-start',gap:10}}>
              <Pressable onPress={()=>openPublicProfile(comment.author_id)} style={{width:38,height:38,borderRadius:19,backgroundColor:COLORS.primary,alignItems:'center',justifyContent:'center',overflow:'hidden'}}>
                {comment.profiles?.avatar_url?<Image source={{uri:comment.profiles.avatar_url}} style={{width:38,height:38,borderRadius:19}}/>:<Text style={{fontSize:14,fontWeight:'900',color:'#FFFFFF'}}>{(comment.profiles?.display_name||comment.profiles?.username||'K').slice(0,1).toUpperCase()}</Text>}
              </Pressable>
              <View style={{flex:1,minWidth:0}}>
                <View style={{flexDirection:'row',alignItems:'flex-start',gap:5}}>
                  <View style={{flex:1,alignSelf:'flex-start',maxWidth:'100%',backgroundColor:COLORS.surfaceSoft,borderRadius:16,paddingHorizontal:13,paddingVertical:9}}>
                    <Pressable onPress={()=>openPublicProfile(comment.author_id)} style={{flexDirection:'row',alignItems:'center',gap:5,marginBottom:4}}><Text style={{fontSize:13,fontWeight:'900',color:COLORS.text}}>{comment.profiles?.display_name||comment.profiles?.username||'Membro KONECTA'}</Text>{comment.profiles?.is_verified===true?<VerifiedBadge size={13}/>:null}</Pressable>
                    <LinkifiedText style={{fontSize:14,color:COLORS.text,lineHeight:20}}>{comment.body}</LinkifiedText>
                    {comment.sticker?.image_url?<Image source={{uri:comment.sticker.image_url}} style={{width:112,height:112,resizeMode:'contain',marginTop:7}}/>:null}
                  </View>
                  <Pressable onPress={commentMenu} hitSlop={9} accessibilityRole="button" accessibilityLabel="Opções do comentário" style={{width:32,height:32,alignItems:'center',justifyContent:'center'}}><MoreHorizontal size={19} color={COLORS.muted}/></Pressable>
                </View>
                <View style={{flexDirection:'row',gap:18,marginTop:7,alignItems:'center'}}><Pressable onPress={()=>{setCommentReplyTo(comment);setCommentDraft('');}}><Text style={styles.refresh}>Responder</Text></Pressable><Pressable onPress={()=>{setSelectedCommentThread(comment);setTab('Respostas');}}><Text style={styles.refresh}>Ver respostas · {replies.length}</Text></Pressable></View>
                <Text style={styles.date}>{comment.created_at?new Date(comment.created_at).toLocaleString():''}</Text>
              </View>
            </View>;
          }}
        />        <View style={{backgroundColor:COLORS.surface,borderTopWidth:1,borderTopColor:'#EAF0F7',paddingHorizontal:14,paddingTop:10,paddingBottom:Platform.OS==='android'?12:18}}>
          {commentReplyTo?<View style={{flexDirection:'row',justifyContent:'space-between',paddingBottom:8}}><Text style={{fontSize:11,color:COLORS.primary,fontWeight:'800'}}>A responder a {commentReplyTo.profiles?.display_name||'este comentário'}</Text><Pressable onPress={()=>setCommentReplyTo(null)}><Text style={{fontSize:11,color:COLORS.primary,fontWeight:'800'}}>Cancelar</Text></Pressable></View>:null}
          {selectedCommentSticker?<View style={{flexDirection:'row',alignItems:'center',gap:8,marginBottom:7}}><Image source={{uri:selectedCommentSticker.image_url}} style={{width:42,height:42,resizeMode:'contain'}}/><Text numberOfLines={1} style={{flex:1,fontSize:11,color:COLORS.primary,fontWeight:'800'}}>{selectedCommentSticker.name}</Text><Pressable onPress={()=>setSelectedCommentSticker(null)}><Text style={{color:'#E33B55',fontWeight:'900'}}>Remover ×</Text></Pressable></View>:null}
          <View style={{flexDirection:'row',alignItems:'center',gap:9}}>
            <Pressable onPress={()=>{setCommentStickerTab('Stickers');openCommentStickerPicker();}} style={{width:42,height:42,borderRadius:21,backgroundColor:COLORS.surfaceBlue,alignItems:'center',justifyContent:'center'}} accessibilityRole="button" accessibilityLabel="Abrir Stickers KONECTA"><Text style={{fontSize:22,color:COLORS.primary}}>☺</Text></Pressable>
            <TextInput style={{flex:1,minHeight:44,backgroundColor:COLORS.surfaceSoft,borderRadius:24,paddingHorizontal:16,color:'#172033',fontSize:14}} value={commentDraft} onChangeText={setCommentDraft} placeholder={commentReplyTo?'Escreve uma resposta…':'Escreve um comentário…'} placeholderTextColor="#8793A5"/>
            <Pressable style={{width:44,height:44,borderRadius:22,backgroundColor:COLORS.primary,alignItems:'center',justifyContent:'center',opacity:commentDraft.trim()||selectedCommentSticker?1:0.55}} onPress={publishComment}><Send size={19} color="#FFFFFF"/></Pressable>
          </View>
        </View>
      </KeyboardAvoidingView></Modal>}
      {tab === 'Respostas' && <KeyboardAvoidingView style={[styles.page,{flex:1}]} behavior={Platform.OS==='ios'?'padding':'height'} keyboardVerticalOffset={Platform.OS==='ios'?8:0}>
        <View style={styles.feedHeader}>
          <Pressable onPress={()=>{setTab('Comentários');setSelectedCommentThread(null);setCommentReplyTo(null);}} style={{flexDirection:'row',alignItems:'center'}}><ChevronLeft size={18} color={COLORS.primary}/><Text style={styles.refresh}>Voltar à publicação</Text></Pressable>
          <Text style={styles.sectionTitle}>Respostas</Text>
        </View>
        {selectedCommentThread ? <>
          <View style={[styles.commentItem,{paddingVertical:14,borderBottomWidth:1,borderBottomColor:COLORS.primarySoft}]}>
            <Pressable onPress={()=>openPublicProfile(selectedCommentThread.author_id)} style={{flexDirection:'row',alignItems:'center',gap:5,alignSelf:'flex-start'}}><Text style={[styles.author,{fontSize:13}]}>{selectedCommentThread.profiles?.display_name||selectedCommentThread.profiles?.username||'Membro KONECTA'}</Text>{selectedCommentThread.profiles?.is_verified===true?<VerifiedBadge size={14}/>:null}</Pressable>
            <View style={{flexDirection:'row',alignItems:'flex-start',gap:8}}>
              <View style={{flex:1}}><LinkifiedText style={styles.commentText}>{selectedCommentThread.body}</LinkifiedText>{selectedCommentThread.sticker?.image_url?<Image source={{uri:selectedCommentThread.sticker.image_url}} style={{width:112,height:112,resizeMode:'contain',marginTop:7}}/>:null}</View>
              <Pressable hitSlop={8} onPress={()=>Alert.alert('Comentário','Opções do comentário',[{text:'Responder',onPress:()=>{setCommentReplyTo(selectedCommentThread);setCommentDraft('');}},...(String(selectedCommentThread.author_id)===String(session?.user?.id)?[{text:'Eliminar',style:'destructive',onPress:()=>Alert.alert('Eliminar comentário?','Esta ação não pode ser desfeita.',[{text:'Cancelar',style:'cancel'},{text:'Eliminar',style:'destructive',onPress:async()=>{const result=await supabase.from('post_comments').delete().eq('id',selectedCommentThread.id).eq('author_id',session.user.id);if(result.error)Alert.alert('Erro',result.error.message);else{setSelectedCommentThread(null);await loadPostComments(expandedPostId,{post:expandedPostSnapshot});setTab('Comentários');}}}])}]:[]),{text:'Cancelar',style:'cancel'}])}><MoreHorizontal size={19} color={COLORS.muted}/></Pressable>
            </View>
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
              <View style={{flexDirection:'row',alignItems:'flex-start',gap:8}}>
                <View style={{flex:1}}><LinkifiedText style={styles.commentText}>{reply.body}</LinkifiedText>{reply.sticker?.image_url?<Image source={{uri:reply.sticker.image_url}} style={{width:90,height:90,resizeMode:'contain',marginTop:5}}/>:null}</View>
                <Pressable hitSlop={8} onPress={()=>Alert.alert('Resposta','Opções da resposta',[{text:'Responder',onPress:()=>{setCommentReplyTo(selectedCommentThread);setCommentDraft('');}},...(String(reply.author_id)===String(session?.user?.id)?[{text:'Eliminar',style:'destructive',onPress:()=>Alert.alert('Eliminar resposta?','Esta ação não pode ser desfeita.',[{text:'Cancelar',style:'cancel'},{text:'Eliminar',style:'destructive',onPress:async()=>{const result=await supabase.from('post_comments').delete().eq('id',reply.id).eq('author_id',session.user.id);if(result.error)Alert.alert('Erro',result.error.message);else await loadPostComments(expandedPostId,{post:expandedPostSnapshot});}}])}]:[]),{text:'Cancelar',style:'cancel'}])}><MoreHorizontal size={18} color={COLORS.muted}/></Pressable>
              </View>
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
        followingIds,
        toggleFollow,
        setExploreQuery,
        setMessagesReturnTab,
        setExploreTabsVisible,
        setPeopleNearbyOnly,
        setSelectedEntity,
        setSelectedVideo,
        setTab,
        styles,
        videos
      }} />}
      {tab === 'Criar' && <ScrollView style={[styles.createPage,{backgroundColor:COLORS.surface}]} contentContainerStyle={{paddingHorizontal:16,paddingTop:12,paddingBottom:30,backgroundColor:COLORS.surface}}>
        <View style={{flexDirection:'row',alignItems:'center',gap:12,marginBottom:12}}><Pressable onPress={()=>{setTab('Início');setDraft('');setPickedMedia(null);setPickedMusicTrack(null);}} style={{width:40,height:40,borderRadius:20,backgroundColor:COLORS.surface,alignItems:'center',justifyContent:'center',borderWidth:1,borderColor:COLORS.primarySoft}} accessibilityRole="button" accessibilityLabel="Voltar"><ChevronLeft size={22} color={COLORS.navy}/></Pressable><Text style={styles.createTitle}>Criar publicação</Text></View>
        <View style={[styles.createComposerBox,{backgroundColor:COLORS.surface,borderColor:'#E7ECF3',borderWidth:1,borderRadius:20,padding:16,shadowColor:'#102A56',shadowOpacity:0.05,shadowRadius:12,shadowOffset:{width:0,height:4},elevation:2}]}>
          <TextInput style={[styles.createDraft,{backgroundColor:COLORS.surface,color:COLORS.text,minHeight:150,textAlignVertical:'top'}]} multiline value={draft} onChangeText={setDraft} placeholder="O que queres partilhar?" placeholderTextColor={COLORS.muted}/>
          {pickedMedia ? <View style={{marginTop:10,marginBottom:12,borderRadius:14,overflow:'hidden',backgroundColor:'#EAF0F8',borderWidth:1,borderColor:'#DCE6F2'}}>
            {pickedMedia.kind === 'video' ? <NativeVideoPlayer uri={pickedMedia.uri}/> : <Image source={{uri:pickedMedia.uri}} style={{width:'100%',height:260}} resizeMode="contain"/>}
            <Pressable onPress={() => setPickedMedia(null)} style={{padding:10,backgroundColor:COLORS.surfaceSoft}}><Text style={styles.removeMedia}>Remover ficheiro ×</Text></Pressable>
          </View> : null}
          {pickedMusicTrack ? <View style={styles.createSelected}><View style={{flexDirection:'row',alignItems:'center',gap:6}}><Music2 size={16} color={COLORS.muted}/><Text style={styles.author}>{pickedMusicTrack.title}</Text></View><Text style={styles.date}>{pickedMusicTrack.artist || 'Artista KONECTA'} · {_formatMusicTime(musicTrimStartMs)}–{_formatMusicTime(musicTrimEndMs)}</Text><Pressable onPress={() => setPickedMusicTrack(null)}><Text style={styles.removeMedia}>Remover música ×</Text></Pressable></View> : null}
          <View style={styles.createChips}>
            <Pressable style={styles.createChip} onPress={() => setTab('Studio')} disabled={publishing}><View style={{flexDirection:'row',alignItems:'center',gap:6}}><ImageIcon size={16} color={COLORS.primary}/><Text style={styles.createChipText}>Imagem</Text></View></Pressable>
            <Pressable style={styles.createChip} onPress={() => setTab('Studio')} disabled={publishing}><View style={{flexDirection:'row',alignItems:'center',gap:6}}><Video size={16} color={COLORS.primary}/><Text style={styles.createChipText}>Vídeo</Text></View></Pressable>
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
          {(pickedMedia?.kind === 'image' || pickedMedia?.kind === 'video') ? <View style={{marginTop:14,padding:12,borderRadius:12,backgroundColor:COLORS.surfaceBlue,borderWidth:1,borderColor:COLORS.border}}>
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
        messagesReturnTab,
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
        <View style={{height:44,flexDirection:'row',alignItems:'center',gap:10,backgroundColor:COLORS.surface,borderWidth:1,borderColor:COLORS.border,borderRadius:12,paddingHorizontal:12,marginBottom:10}}>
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
      {tab === 'Eventos' && <NativeEventsScreen
        state={appState}
        styles={styles}
        COLORS={COLORS}
        Action={Action}
        Image={Image}
        loadEvents={loadEvents}
        chooseEntityCover={chooseEntityCover}
        createEvent={createEvent}
        respondToEvent={respondToEvent}
        setSelectedEntity={setSelectedEntity}
        setTab={setTab}
      />}
      {tab === 'Projetos' && <NativeProjectsScreen
        state={appState}
        styles={styles}
        COLORS={COLORS}
        Action={Action}
        Image={Image}
        loadProjects={loadProjects}
        createProject={createProject}
        applyToProject={applyToProject}
        chooseEntityCover={chooseEntityCover}
        setSelectedEntity={setSelectedEntity}
        setTab={setTab}
      />}
      {tab === 'Empregos' && <NativeEmploymentScreen supabase={supabase} user={session?.user} isAdmin={isAdmin} onLogin={() => setTab('login')} onBack={() => {setSelectedEntity(current=>({...current,employmentManage:false,employmentCreate:false}));setTab(selectedEntity?.kind==='organization'?'Detalhes':'Mais');}} onOpenOrganizations={() => setTab('Organizações')} initialOrganizationId={selectedEntity?.kind==='organization'?selectedEntity.id:null} initialTab={selectedEntity?.employmentManage?'employer':'jobs'} initialOpenComposer={!!selectedEntity?.employmentCreate} />}
      {tab === 'Organizações' && <NativeOrganizationsScreen
        state={appState}
        styles={styles}
        COLORS={COLORS}
        Action={Action}
        Image={Image}
        BookOpen={BookOpen}
        CheckSquare={CheckSquare}
        Square={Square}
        BadgeCheck={BadgeCheck}
        setTab={setTab}
        setSelectedEntity={setSelectedEntity}
        toggleOrganizationFollow={toggleOrganizationFollow}
      />}
      {tab === 'Criar Organização' && <NativeCreateOrganizationScreen
        state={appState}
        styles={styles}
        COLORS={COLORS}
        Action={Action}
        Image={Image}
        ChevronLeft={ChevronLeft}
        ActivityIndicator={ActivityIndicator}
        Pressable={Pressable}
        ScrollView={ScrollView}
        TextInput={TextInput}
        View={View}
        setTab={setTab}
        chooseOrganizationAsset={chooseOrganizationAsset}
        createOrganization={createOrganization}
      />}
      {tab === 'Admin' && isAdmin && <NativeAdminScreen
        state={appState}
        styles={styles}
        COLORS={COLORS}
        Action={Action}
        Image={Image}
        NativeVideoPlayer={NativeVideoPlayer}
        ActivityIndicator={ActivityIndicator}
        FlatList={FlatList}
        Pressable={Pressable}
        ScrollView={ScrollView}
        TextInput={TextInput}
        View={View}
        setTab={setTab}
        loadModerationInbox={loadModerationInbox}
        loadAdminSubscriptionRequests={loadAdminSubscriptionRequests}
        decideModeration={decideModeration}
        reviewAdminSubscription={reviewAdminSubscription}
      />}
      <Modal visible={!!pdfReaderBook} animationType="slide" presentationStyle="fullScreen" onRequestClose={() => setPdfReaderBook(null)}><View style={{flex:1,backgroundColor:COLORS.surface,paddingTop:Platform.OS==='android'?StatusBar.currentHeight||0:0}}><View style={{height:58,flexDirection:'row',alignItems:'center',justifyContent:'space-between',paddingHorizontal:16,borderBottomWidth:1,borderColor:COLORS.border}}><Pressable onPress={()=>setPdfReaderBook(null)}><View style={{flexDirection:'row',alignItems:'center',gap:2}}><ChevronLeft size={17} color={COLORS.primary}/><Text style={{fontSize:16,color:COLORS.primary,fontWeight:'800'}}>Biblioteca</Text></View></Pressable><Text numberOfLines={1} style={{flex:1,textAlign:'center',fontWeight:'800',color:'#1C1E21',marginHorizontal:12}}>{pdfReaderBook?.title||'Leitor PDF'}</Text><Text style={{color:'#65676B',fontSize:12}}>PDF</Text></View>{pdfReaderBook?.pdf_url ? <NativePdfReader uri={pdfReaderBook.pdf_url} page={pdfReaderPage} onPageChanged={setPdfReaderPage}/> : null}</View></Modal>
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
      {tab === 'Histórias' && <NativeStoriesScreen
        state={appState}
        styles={styles}
        COLORS={COLORS}
        Image={Image}
        VerifiedBadge={VerifiedBadge}
        ChevronLeft={ChevronLeft}
        Action={Action}
        ActivityIndicator={ActivityIndicator}
        FlatList={FlatList}
        Pressable={Pressable}
        ScrollView={ScrollView}
        TextInput={TextInput}
        View={View}
        setTab={setTab}
        chooseStoryPhoto={chooseStoryPhoto}
        publishStory={publishStory}
        loadStories={loadStories}
        openStory={openStory}
        openPublicProfile={openPublicProfile}
        loadMusicLibrary={loadMusicLibrary}
      />}
      {tab === 'Perfil Público' && <NativePublicProfileScreen supabase={supabase} userId={session.user.id} profileUserId={publicProfileId} onBack={()=>setTab(publicProfileReturnTab||'Início')} onMessage={()=>openConversationWith(publicProfileId)} onShare={()=>openInternalShare({type:'profile',id:publicProfileId,title:'Perfil KONECTA'})} onOpenProfile={openPublicProfile} onOpenVideo={video=>{setSelectedVideo(video);setTab('Vídeos');}} onOpenPost={post=>{const snapshot={...post, image_url:post.media?.find(media=>media.media_type==='image')?.media_url||null, video_url:post.video?.video_url||null};void loadPostComments(post.id,{post:snapshot});}} onOpenEntity={entity=>{setSelectedEntity({...entity,returnTab:'Perfil Público'});setTab('Detalhes');}} />}
      {tab === 'Comunidade Viva' && selectedEntity?.kind === 'community' && <NativeCommunityVivaScreen supabase={supabase} communityId={selectedEntity.id} userId={session.user.id} onBack={()=>setTab('Detalhes')} />}
      {tab === 'Detalhes' && selectedEntity && (selectedEntity.kind === 'community' ? <NativeCommunityDetailScreen supabase={supabase} communityId={selectedEntity.id} userId={session.user.id} onBack={() => setTab(selectedEntity.returnTab || 'Comunidades')} onOpenProfile={openPublicProfile} onOpenCommunityViva={() => setTab('Comunidade Viva')} /> : <NativeEntityDetailScreen supabase={supabase} kind={selectedEntity.kind} entityId={selectedEntity.id} userId={session.user.id} onBack={() => setTab(selectedEntity.returnTab || 'Mais')} onOpenProfile={openPublicProfile} onOpenEntity={entity=>{setSelectedEntity({...entity,returnTab:'Detalhes'});setTab('Detalhes');}} onOpenCommunityViva={()=>setTab('Comunidade Viva')} onOpenEmployment={(nextTab,openComposer=false)=>{setSelectedEntity(current=>({...current,employmentManage:nextTab==='employer',employmentCreate:!!openComposer}));setTab('Empregos');}} />)}
      {tab === 'Comunidades' && <NativeCommunitiesScreen
        state={appState}
        styles={styles}
        COLORS={COLORS}
        Action={Action}
        loadCommunities={loadCommunities}
        createCommunity={createCommunity}
        setSelectedEntity={setSelectedEntity}
        setTab={setTab}
      />}
      {tab === 'Ideias' && <NativeIdeasScreen supabase={supabase} userId={session.user.id} setSelectedEntity={setSelectedEntity} setTab={setTab} />}
      {tab === 'KONECTA AI' && <NativeAIScreen
        state={appState}
        styles={styles}
        COLORS={COLORS}
        setTab={setTab}
        loadAIConversations={loadAIConversations}
        openAIConversation={openAIConversation}
        pickAIImage={pickAIImage}
        sendAIMessage={sendAIMessage}
      />}
      {tab === 'Studio' && <NativeCreatorStudioScreen supabase={supabase} userId={session?.user?.id} setTab={setTab} setPickedMedia={setPickedMedia} initialAsset={pickedMedia} musicPlayer={musicPlayer} pickedMusicTrack={pickedMusicTrack} setPickedMusicTrack={setPickedMusicTrack} musicTrimStartMs={musicTrimStartMs} setMusicTrimStartMs={setMusicTrimStartMs} musicTrimEndMs={musicTrimEndMs} setMusicTrimEndMs={setMusicTrimEndMs} musicVolume={musicVolume} setMusicVolume={setMusicVolume} />}
      {tab === 'Moedas' && <NativeCoinsRewardsScreen supabase={supabase} userId={session?.user?.id} />}
      {tab === 'Vídeos' && <NativeVideosScreen {...{
        COLORS,
        autoplayVideos: devicePreferences.autoplay_videos,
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
        following: followingIds,
        musicPlayer: musicPlayer || null,
        NativeBottomNav,
        openAuth: () => { setAuthMode('login'); setSession(null); },
        openCreateMenu: () => setCreateMenuOpen(true),
        isAdmin,
        loadPostComments,
        loadVideos,
        notifications,
        openCommentStickerPicker,
        chooseMusicForPost,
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
      {tab === 'Música' && <NativeMusicScreen
        state={appState}
        styles={styles}
        COLORS={COLORS}
        Image={Image}
        ChevronLeft={ChevronLeft}
        ActivityIndicator={ActivityIndicator}
        FlatList={FlatList}
        Pressable={Pressable}
        ScrollView={ScrollView}
        TextInput={TextInput}
        View={View}
        Heart={Heart}
        Music2={Music2}
        Pause={Pause}
        Play={Play}
        formatMusicTime={_formatMusicTime}
        setTab={setTab}
        loadMusicLibrary={loadMusicLibrary}
        toggleMusicFavorite={toggleMusicFavorite}
        openMusicTrack={openMusicTrack}
        chooseMusicForPost={chooseMusicForPost}
        adjustMusicTrim={adjustMusicTrim}
        changeMusicVolume={changeMusicVolume}
      />}
      {tab === 'Publicar Ideia' && <NativeIdeaComposer supabase={supabase} userId={session?.user?.id} onBack={() => setTab('Início')} onPublished={() => { setTab('Explorar'); }} />}
      {tab === 'Publicar Livro' && <NativeBookComposer supabase={supabase} userId={session?.user?.id} onBack={() => setTab('Biblioteca')} onPublished={() => { setTab('Biblioteca'); loadBooks(''); }} />}
      {tab === 'Biblioteca' && <NativeLibraryScreen
        state={appState}
        styles={styles}
        COLORS={COLORS}
        Image={Image}
        BookOpen={BookOpen}
        ChevronLeft={ChevronLeft}
        ActivityIndicator={ActivityIndicator}
        FlatList={FlatList}
        Pressable={Pressable}
        TextInput={TextInput}
        View={View}
        NativeBookReviews={NativeBookReviews}
        supabase={supabase}
        loadBooks={loadBooks}
        openBook={openBook}
        setTab={setTab}
        setSelectedBook={setSelectedBook}
        setSelectedChapter={setSelectedChapter}
        setPdfReaderPage={setPdfReaderPage}
        setPdfReaderBook={setPdfReaderBook}
      />}
      {tab === 'Perfil' && <NativeProfileScreen {...{
        Action,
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
        changeCover,
        following: profileStats.following,
        followers: profileStats.followers,
        handleMainScroll,
        loadMyProfile,
        loadProfileOverview,
        loadPeople,
        loadPostComments,
        myProfile,
        posts,
        profilePosts,
        profileStats,
        setSelectedVideo,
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
        <View style={{flex:1,backgroundColor:'rgba(10,20,35,.42)',justifyContent:'flex-end'}}>
          <View style={{backgroundColor:COLORS.surface,borderTopLeftRadius:24,borderTopRightRadius:24,paddingHorizontal:16,paddingTop:17,maxHeight:'76%'}}>
            <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginBottom:13}}>
              <View><Text style={{fontSize:18,fontWeight:'900',color:COLORS.text}}>Stickers KONECTA</Text><Text style={{fontSize:11,color:COLORS.muted,marginTop:3}}>Expressa-te nos comentários.</Text></View>
              <Pressable onPress={()=>setCommentStickerPickerOpen(false)} style={{width:38,height:38,borderRadius:19,backgroundColor:COLORS.surfaceBlue,alignItems:'center',justifyContent:'center'}}><Text style={{fontSize:22,color:COLORS.primary}}>×</Text></Pressable>
            </View>
            <View style={{flexDirection:'row',gap:8,marginBottom:12}}>
              {['Stickers','Emojis','GIFs'].map(label=><Pressable key={label} onPress={()=>setCommentStickerTab(label)} style={{paddingHorizontal:17,paddingVertical:9,borderRadius:22,backgroundColor:commentStickerTab===label?'#0B6BF0':'#EFF5FF'}}><Text style={{fontSize:13,fontWeight:'800',color:commentStickerTab===label?'#FFFFFF':'#0B6BF0'}}>{label}</Text></Pressable>)}
            </View>
            {commentStickerTab==='Stickers'?(commentStickersLoading?<ActivityIndicator color="#0B6BF0" style={{margin:25}}/>:commentStickers.length?<FlatList data={commentStickers} numColumns={3} keyExtractor={item=>String(item.id)} columnWrapperStyle={{gap:8}} contentContainerStyle={{paddingBottom:20}} renderItem={({item})=><Pressable onPress={()=>{setSelectedCommentSticker(item);setCommentStickerPickerOpen(false);}} style={{flex:1,marginBottom:9,padding:9,borderRadius:15,backgroundColor:COLORS.surfaceSoft,alignItems:'center'}}>{String(item.image_url||'').startsWith('data:image/svg+xml')?<SvgXml xml={decodeURIComponent(String(item.image_url).split(',').slice(1).join(','))} width={76} height={76}/>:<Image source={{uri:item.image_url}} style={{width:76,height:76,resizeMode:'contain'}}/>}<Text numberOfLines={1} style={{fontSize:10,color:COLORS.text,fontWeight:'800',marginTop:5}}>{item.name}</Text></Pressable>}/>:<Text style={styles.empty}>Ainda não há stickers publicados. A administração pode criar packs no Sticker Studio.</Text>):null}
            {commentStickerTab==='Emojis'?<View style={{flexDirection:'row',flexWrap:'wrap',justifyContent:'space-between',paddingBottom:20}}>{['😂','🔥','🎵','👍','😍','👋','🎂','🤔','💙','👏','🥳','🙏','❤️','✨','😎','😭'].map(emoji=><Pressable key={emoji} onPress={()=>{setCommentDraft(value=>value+emoji);setCommentStickerPickerOpen(false);}} style={{width:'23%',aspectRatio:1,marginBottom:8,borderRadius:14,backgroundColor:COLORS.surfaceSoft,alignItems:'center',justifyContent:'center'}}><Text style={{fontSize:29}}>{emoji}</Text></Pressable>)}</View>:null}
            {commentStickerTab==='GIFs'?<View style={{paddingVertical:35,alignItems:'center'}}><Text style={{fontSize:30}}>🎞️</Text><Text style={{fontSize:14,fontWeight:'800',color:COLORS.text,marginTop:8}}>GIFs indisponíveis</Text><Text style={{fontSize:11,color:COLORS.muted,textAlign:'center',marginTop:4}}>Ainda não existe uma biblioteca de GIFs ligada à KONECTA.</Text></View>:null}
          </View>
        </View>
      </Modal>
      <Modal visible={!!shareItem} transparent animationType="slide" onRequestClose={()=>setShareItem(null)}><View style={{flex:1,backgroundColor:'rgba(7,29,73,.48)',justifyContent:'flex-end'}}><View style={{backgroundColor:COLORS.surface,borderTopLeftRadius:24,borderTopRightRadius:24,padding:18,maxHeight:'72%'}}><View style={styles.feedHeader}><Text style={styles.sectionTitle}>Partilhar na KONECTA</Text><Pressable onPress={()=>setShareItem(null)}><Text style={styles.refresh}>Fechar ×</Text></Pressable></View><Text style={styles.date}>Escolhe uma conversa para enviar: {shareItem?.title||'Conteúdo'}</Text><FlatList data={conversations} keyExtractor={item=>item.id} ListEmptyComponent={<Text style={styles.empty}>Ainda não tens conversas. Inicia uma conversa em Explorar.</Text>} renderItem={({item})=><Pressable disabled={shareSending} onPress={()=>sendInternalShare(item)} style={styles.personRow}><View style={styles.avatar}>{item.person?.avatar_url?<Image source={{uri:item.person.avatar_url}} style={styles.avatar}/>:<Text style={styles.avatarText}>{(item.person?.display_name||'K').slice(0,1).toUpperCase()}</Text>}</View><View style={{flex:1}}><Text style={styles.author}>{item.person?.display_name||item.person?.username||'Conversa KONECTA'}</Text><Text style={styles.date} numberOfLines={1}>{item.lastText||'Enviar conteúdo'}</Text></View><Text style={styles.refresh}>{shareSending?'A enviar…':'Enviar ›'}</Text></Pressable>}/></View></View></Modal>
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
        <SafeAreaView style={{flex:1,backgroundColor:COLORS.surface}}>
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
            style={{flex:1,backgroundColor:COLORS.surface}}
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
      {!keyboardVisible && ['Início', 'Feed', 'Perfil', 'Vídeos'].includes(tab) && (
        <Animated.View style={{height:headerTranslateY.interpolate({inputRange:[-58,0],outputRange:[0,88],extrapolate:'clamp'}),overflow:'hidden'}}>
        <NativeBottomNav
          current={tab === 'Início' ? 'home' : tab === 'Vídeos' ? 'videos' : tab === 'Destaques' ? 'highlights' : tab === 'Perfil' ? 'profile' : ''}
          user={session?.user}
          vibrationEnabled={devicePreferences.vibration}
          unread={notifications.filter(item => !item.read_at).length}
          unreadMessages={unreadMessagesCount}
          onSelect={(id) => {
            const target = { home: 'Início', videos: 'Vídeos', highlights: 'Destaques', profile: 'Perfil' }[id];
            if (target) setTab(target);
          }}
          onOpenAuth={() => { setAuthMode('login'); setSession(null); }}
          onOpenCreateMenu={() => setCreateMenuOpen(true)}
        />
        </Animated.View>
      )}
      </SafeAreaView>
    </Animated.View>
  );
}







export default function NativeAppContent() {
  return <AppContent />;
}
