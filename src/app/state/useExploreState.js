import { useRef, useState } from 'react';

export function useExploreState() {
  const exploreLastY = useRef(0);
  const [exploreTabsVisible, setExploreTabsVisible] = useState(true);
  const [exploreQuery, setExploreQuery] = useState('');
  const [exploreCategory, setExploreCategory] = useState('Publicações');
  const [exploreItems, setExploreItems] = useState([]);
  const [exploreHasMore, setExploreHasMore] = useState(false);
  const [exploreLoadingMore, setExploreLoadingMore] = useState(false);
  const exploreCursorRef = useRef(null);
  const exploreLoadingMoreRef = useRef(false);
  const [people, setPeople] = useState([]);
  const [peopleLoading, setPeopleLoading] = useState(false);
  const [peopleNearbyOnly, setPeopleNearbyOnly] = useState(false);
  const [followingIds, setFollowingIds] = useState([]);
  return {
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
    setFollowingIds
  };
}
