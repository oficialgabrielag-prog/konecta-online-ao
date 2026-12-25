import { useRef, useState } from 'react';
import { useAudioRecorder, RecordingPresets, useAudioRecorderState, useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';

export function useMessagesState() {
  const [conversations, setConversations] = useState([]);
  const [unreadMessagesCount, setUnreadMessagesCount] = useState(0);
  const [conversationSearch, setConversationSearch] = useState('');
  const [activeConversation, setActiveConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [messageImageViewer, setMessageImageViewer] = useState(null);
  const [messageDraft, setMessageDraft] = useState('');
  const [messageMedia, setMessageMedia] = useState(null);
  const [messageSending, setMessageSending] = useState(false);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [peerTyping, setPeerTyping] = useState(false);
  const typingChannelRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const [conversationMenuOpen, setConversationMenuOpen] = useState(false);
  const messageAudioRecorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const messageRecorderState = useAudioRecorderState(messageAudioRecorder, 250);
  const messageAudioPlayer = useAudioPlayer(null, { updateInterval: 500 });
  const messageAudioStatus = useAudioPlayerStatus(messageAudioPlayer);
  const [messageAudioPlayingId, setMessageAudioPlayingId] = useState(null);
  return {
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
    setMessageAudioPlayingId
  };
}
