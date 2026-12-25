import { useRef, useState } from 'react';

export function useCallState() {
  const [callHistory, setCallHistory] = useState([]);
  const [callHistoryLoading, setCallHistoryLoading] = useState(false);
  const [callHistoryFilter, setCallHistoryFilter] = useState('Todas');
  return {
    callHistory,
    setCallHistory,
    callHistoryLoading,
    setCallHistoryLoading,
    callHistoryFilter,
    setCallHistoryFilter
  };
}
