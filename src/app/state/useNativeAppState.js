import { useCoreState } from './useCoreState';
import { useAuthState } from './useAuthState';
import { useFeedState } from './useFeedState';
import { useExploreState } from './useExploreState';
import { useComposerState } from './useComposerState';
import { useAdminState } from './useAdminState';
import { useProfileState } from './useProfileState';
import { useMessagesState } from './useMessagesState';
import { useCallState } from './useCallState';
import { useMusicState } from './useMusicState';
import { useBooksState } from './useBooksState';
import { useVideosState } from './useVideosState';
import { useAIState } from './useAIState';
import { useCommunitiesState } from './useCommunitiesState';
import { useStoriesState } from './useStoriesState';
import { useEventsState } from './useEventsState';
import { useProjectsState } from './useProjectsState';
import { useOrganizationsState } from './useOrganizationsState';

export default function useNativeAppState() {
  return {
    ...useCoreState(),
    ...useAuthState(),
    ...useFeedState(),
    ...useExploreState(),
    ...useComposerState(),
    ...useAdminState(),
    ...useProfileState(),
    ...useMessagesState(),
    ...useCallState(),
    ...useMusicState(),
    ...useBooksState(),
    ...useVideosState(),
    ...useAIState(),
    ...useCommunitiesState(),
    ...useStoriesState(),
    ...useEventsState(),
    ...useProjectsState(),
    ...useOrganizationsState(),
  };
}
