import { useRef, useState } from 'react';

export function useFeedState() {
  const [posts, setPosts] = useState([]);
  const [feedHasMore, setFeedHasMore] = useState(true);
  const [feedLoadingMore, setFeedLoadingMore] = useState(false);
  const feedCursorRef = useRef(null);
  const feedLoadingMoreRef = useRef(false);
  const [postOptionsPost, setPostOptionsPost] = useState(null);
  const [profiles, setProfiles] = useState({});
  const [postReactions, setPostReactions] = useState({});
  const [postImageRatios, setPostImageRatios] = useState({});
  const [expandedPostId, setExpandedPostId] = useState(null);
  const [postCommentsReturnTab, setPostCommentsReturnTab] = useState('Início');
  const [expandedPostSnapshot, setExpandedPostSnapshot] = useState(null);
  const [selectedPostImage, setSelectedPostImage] = useState(null);
  const [postComments, setPostComments] = useState([]);
  const [commentReplyTo, setCommentReplyTo] = useState(null);
  const [expandedCommentThreads, setExpandedCommentThreads] = useState({});
  const [selectedCommentThread, setSelectedCommentThread] = useState(null);
  const [commentDraft, setCommentDraft] = useState('');
  const [commentStickerPickerOpen,setCommentStickerPickerOpen]=useState(false);
  const [commentStickers,setCommentStickers]=useState([]);
  const [commentStickersLoading,setCommentStickersLoading]=useState(false);
  const [selectedCommentSticker,setSelectedCommentSticker]=useState(null);
  const homePostLayoutsRef = useRef({});
  const feedAutoMusicPostRef = useRef(null);
  return {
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
    feedAutoMusicPostRef
  };
}
