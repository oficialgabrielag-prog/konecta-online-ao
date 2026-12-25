import { useRef, useState } from 'react';

export function useCommunitiesState() {
  const [communities, setCommunities] = useState([]);
  const [communitiesLoading, setCommunitiesLoading] = useState(false);
  const [communitySearch, setCommunitySearch] = useState('');
  const [communityFilter, setCommunityFilter] = useState('Todas');
  const [communityName, setCommunityName] = useState('');
  const [communityDescription, setCommunityDescription] = useState('');
  const [communityBusy, setCommunityBusy] = useState(false);
  const [showCreateCommunity, setShowCreateCommunity] = useState(false);
  return {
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
    setShowCreateCommunity
  };
}
