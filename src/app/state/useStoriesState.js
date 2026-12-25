import { useRef, useState } from 'react';

export function useStoriesState() {
  const [storyReactionMap, setStoryReactionMap] = useState({});
  const [storyViewCounts, setStoryViewCounts] = useState({});
  const [stories, setStories] = useState([]);
  const [storiesLoading, setStoriesLoading] = useState(false);
  const [storyCaption, setStoryCaption] = useState('');
  const [storyMedia, setStoryMedia] = useState(null);
  const [storyMusicTrack, setStoryMusicTrack] = useState(null);
  const [storyMusicPickerOpen, setStoryMusicPickerOpen] = useState(false);
  const [storyBusy, setStoryBusy] = useState(false);
  const [selectedStory, setSelectedStory] = useState(null);
  return {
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
    setSelectedStory
  };
}
