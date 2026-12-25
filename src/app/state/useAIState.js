import { useRef, useState } from 'react';
import { Animated } from 'react-native';

export function useAIState() {
  const [aiConversations, setAiConversations] = useState([]);
  const [aiHistoryOpen, setAiHistoryOpen] = useState(false);
  const [aiHistoryLoading, setAiHistoryLoading] = useState(false);
  const aiTickerTranslate = useRef(new Animated.Value(0)).current;
  const [aiConversationId, setAiConversationId] = useState(null);
  const [aiMessages, setAiMessages] = useState([]);
  const aiListRef = useRef(null);
  const [aiDraft, setAiDraft] = useState('');
  const [aiAttachment, setAiAttachment] = useState(null);
  const [aiBusy, setAiBusy] = useState(false);
  const [aiPaused, setAiPaused] = useState(false);
  const [aiError, setAiError] = useState('');
  return {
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
    setAiError
  };
}
