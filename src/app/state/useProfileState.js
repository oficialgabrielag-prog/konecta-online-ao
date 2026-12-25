import { useRef, useState } from 'react';

export function useProfileState() {
  const [myProfile, setMyProfile] = useState(null);
  const [profileNameDraft, setProfileNameDraft] = useState('');
  const [profileUsernameDraft, setProfileUsernameDraft] = useState('');
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileTab, setProfileTab] = useState('Posts');
  const [profilePosts, setProfilePosts] = useState([]);
  const [profileStats, setProfileStats] = useState({posts:0,followers:0,following:0});
  const [avatarSaving, setAvatarSaving] = useState(false);
  return {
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
    setAvatarSaving
  };
}
