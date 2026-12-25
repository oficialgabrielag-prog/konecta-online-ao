import { useRef, useState } from 'react';
import { Animated } from 'react-native';

export function useCoreState() {
  const [session, setSession] = useState(null);
  const [booting, setBooting] = useState(true);
  const [tab, setTab] = useState('Início');
  const [createMenuOpen, setCreateMenuOpen] = useState(false);
  const [feedFilter, setFeedFilter] = useState('Início');
  const [selectedEntity, setSelectedEntity] = useState(null);
  const [publicProfileId, setPublicProfileId] = useState(null);
  const [publicProfileReturnTab, setPublicProfileReturnTab] = useState('Início');
  const [internalBrowserUrl, setInternalBrowserUrl] = useState(null);
  const [canBrowserGoBack, setCanBrowserGoBack] = useState(false);
  const internalBrowserRef = useRef(null);
  const [shareItem, setShareItem] = useState(null);
  const [shareSending, setShareSending] = useState(false);
  const [loading, setLoading] = useState(false);
  const [headerScrolled, setHeaderScrolled] = useState(false);
  const headerTranslateY = useRef(new Animated.Value(0)).current;
  const previousMainScrollY = useRef(0);
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  return {
    session,
    setSession,
    booting,
    setBooting,
    tab,
    setTab,
    createMenuOpen,
    setCreateMenuOpen,
    feedFilter,
    setFeedFilter,
    selectedEntity,
    setSelectedEntity,
    publicProfileId,
    setPublicProfileId,
    publicProfileReturnTab,
    setPublicProfileReturnTab,
    internalBrowserUrl,
    setInternalBrowserUrl,
    canBrowserGoBack,
    setCanBrowserGoBack,
    internalBrowserRef,
    shareItem,
    setShareItem,
    shareSending,
    setShareSending,
    loading,
    setLoading,
    headerScrolled,
    setHeaderScrolled,
    headerTranslateY,
    previousMainScrollY,
    keyboardVisible,
    setKeyboardVisible
  };
}
