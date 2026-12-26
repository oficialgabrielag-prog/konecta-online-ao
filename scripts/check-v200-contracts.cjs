const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const read = file => fs.readFileSync(path.join(process.cwd(), file), 'utf8');
const app = read('src/app/NativeAppContent.js');
const home = read('src/features/home/NativeHomeScreen.js');
const explore = read('src/features/explore/NativeExploreScreen.js');
const ai = read('src/features/ai/NativeAIScreen.js');
const messages = read('src/features/messages/NativeMessagesScreen.js');
const events = read('src/features/events/NativeEventsScreen.js');
const communities = read('src/features/communities/NativeCommunitiesScreen.js');
const projects = read('src/features/projects/NativeProjectsScreen.js');
const organizations = read('src/features/organizations/NativeOrganizationsScreen.js');
const createOrganization = read('src/features/organizations/NativeCreateOrganizationScreen.js');
const library = read('src/features/books/NativeLibraryScreen.js');
const music = read('src/features/music/NativeMusicScreen.js');
const stories = read('src/features/stories/NativeStoriesScreen.js');
const feed = read('src/features/feed/NativeFeedScreen.js');
const feedData = read('src/features/feed/nativeFeedDataController.js');
const highlightScreen = read('src/features/highlights/NativeHighlightsScreen.js');
const highlightService = read('src/features/highlights/nativeHighlightsService.js');
const publicProfile = read('src/features/profile/NativePublicProfileScreen.js');
const extraScreens = read('NativeExtraScreens.js');
const legacyHighlights = read('DestaqueScreen.js');
const theme = read('src/theme/theme.ts');
const tokens = read('src/design-system/tokens.js');

const checks = [
  ['Home screen is a dedicated feature', app.includes("import NativeHomeScreen from '../features/home/NativeHomeScreen';") && app.includes('<NativeHomeScreen')],
  ['KONECTA AI screen is a dedicated feature', app.includes("import NativeAIScreen from '../features/ai/NativeAIScreen';") && app.includes('<NativeAIScreen') && ai.includes('sendAIMessage') && ai.includes('loadAIConversations')],
  ['KONECTA AI history surfaces use semantic V200 colors', ai.includes('backgroundColor:COLORS.bg') && ai.includes('backgroundColor:COLORS.primarySoft') && ai.includes('COLORS.line')],
  ['Messages use semantic text colors rather than the legacy navy alias', messages.includes('COLORS.text') && !messages.includes('COLORS.navy')],
  ['Events UI is a dedicated feature with real event actions', app.includes("import NativeEventsScreen from '../features/events/NativeEventsScreen';") && app.includes('<NativeEventsScreen') && events.includes('respondToEvent') && events.includes('createEvent')],
  ['Communities UI is a dedicated feature with real creation and detail navigation', app.includes("import NativeCommunitiesScreen from '../features/communities/NativeCommunitiesScreen';") && app.includes('<NativeCommunitiesScreen') && communities.includes('createCommunity') && communities.includes('setSelectedEntity')],
  ['Projects UI is a dedicated feature with real creation and application actions', app.includes("import NativeProjectsScreen from '../features/projects/NativeProjectsScreen';") && app.includes('<NativeProjectsScreen') && projects.includes('createProject') && projects.includes('applyToProject')],
  ['Organizations UI is a dedicated feature with real following and filters', app.includes("import NativeOrganizationsScreen from '../features/organizations/NativeOrganizationsScreen';") && app.includes('<NativeOrganizationsScreen') && organizations.includes('toggleOrganizationFollow') && organizations.includes('organizationVerifiedOnly')],
  ['Organization registration is separate and uses real media and creation actions', app.includes("import NativeCreateOrganizationScreen from '../features/organizations/NativeCreateOrganizationScreen';") && app.includes('<NativeCreateOrganizationScreen') && createOrganization.includes('chooseOrganizationAsset') && createOrganization.includes('createOrganization')],
  ['Book library UI is a dedicated feature with real PDF and review routes', app.includes("import NativeLibraryScreen from '../features/books/NativeLibraryScreen';") && app.includes('<NativeLibraryScreen') && library.includes('NativeBookReviews') && library.includes('setPdfReaderBook')],
  ['Music library is a dedicated feature with player, favorites and trim actions', app.includes("import NativeMusicScreen from '../features/music/NativeMusicScreen';") && app.includes('<NativeMusicScreen') && music.includes('toggleMusicFavorite') && music.includes('adjustMusicTrim') && music.includes('openMusicTrack')],
  ['Stories publishing is a dedicated feature with real media and music actions', app.includes("import NativeStoriesScreen from '../features/stories/NativeStoriesScreen';") && app.includes('<NativeStoriesScreen') && stories.includes('chooseStoryPhoto') && stories.includes('publishStory') && stories.includes('openStory')],
  ['Home owns its feed callbacks and friend discovery stays in the dedicated Explore screen', home.includes('PostActions') && home.includes('loadPostComments') && !home.includes('FriendSuggestions') && app.includes("import NativeExploreScreen from '../features/explore/NativeExploreScreen';") && app.includes('<NativeExploreScreen') && app.includes('followingIds,') && app.includes('toggleFollow,') && explore.includes("exploreCategory === 'Pessoas'") && explore.includes('toggleFollow?.(item.user_id)') && explore.includes('followers_count') && explore.includes('mutual_count')],
  ['Home pagination is keyed to measured content height', home.includes('onContentSizeChange') && home.includes('contentHeightRef') && home.includes('lastRequestedContentHeightRef')],
  ['Feed pagination is keyed to measured content height', feed.includes('onContentSizeChange={handleContentSizeChange}') && feed.includes('lastRequestedContentHeightRef')],
  ['Feed screen receives the real comments callback', feed.includes('loadPostComments,') && app.includes('        loadPostComments,') ],
  ['MEDLINK synthetic IDs are excluded from Supabase cursor recovery', feedData.includes("post.origin !== 'medlink'") && feedData.includes("startsWith('medlink:')")],
  ['Feed cache persists a real cursor separately', feedData.includes('cursor: page.cursor') && feedData.includes('cursor: feedCursorRef.current')],
  ['Feed request generation survives React re-renders', app.includes('const feedRequestGenerationRef = useRef(0)') && app.includes('requestGenerationRef: feedRequestGenerationRef') && feedData.includes('const generationRef = requestGenerationRef || { current: 0 }') && !feedData.includes('let feedRequestGeneration = 0')],
  ['Highlights pricing is read from promotion_levels', highlightService.includes(".from('promotion_levels')") && highlightService.includes('promotionLevels')],
  ['Highlights UI renders database-driven levels', highlightScreen.includes('promotionLevels.map(plan=>') && !highlightScreen.includes("'1 dia · 500 Kz'")],
  ['Highlights carousel uses stable ordering', !highlightScreen.includes('Math.random()')],
  ['Public profile rejects stale async responses', publicProfile.includes('loadRequestRef.current===requestId') && publicProfile.includes('if(!isCurrent())return;')],
  ['Public profile remains available through compatibility export', extraScreens.includes("export { NativePublicProfileScreen } from './src/features/profile/NativePublicProfileScreen';")],
  ['Highlights remains available through legacy entry point', legacyHighlights.includes("export { default } from './src/features/highlights';")],
  ['Theme is backed by shared V200 design tokens', theme.includes("from '../design-system/tokens'") && tokens.includes("primary: '#0866FF'") && theme.includes('navy: KONECTA_COLORS.text')],
];

let failed = 0;
for (const [name, passed] of checks) {
  if (passed) console.log('PASS', name);
  else {
    failed += 1;
    console.error('FAIL', name);
  }
}
console.log('V200 architecture checks:', checks.length - failed + '/' + checks.length, 'passed');
if (failed) process.exitCode = 1;
