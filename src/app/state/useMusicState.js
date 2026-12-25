import { useRef, useState } from 'react';
import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';

export function useMusicState() {
  const [musicLibraryTab, setMusicLibraryTab] = useState('Para ti');
  const [musicFavorites, setMusicFavorites] = useState([]);
  const [musicTracks, setMusicTracks] = useState([]);
  const [musicLoading, setMusicLoading] = useState(false);
  const [musicSearch, setMusicSearch] = useState('');
  const [musicCategories, setMusicCategories] = useState([]);
  const [selectedMusicCategory, setSelectedMusicCategory] = useState('all');
  const [activeMusicTrack, setActiveMusicTrack] = useState(null);
  const musicPlayer = useAudioPlayer(null, { updateInterval: 500 });
  const musicStatus = useAudioPlayerStatus(musicPlayer);
  return {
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
    musicStatus
  };
}
