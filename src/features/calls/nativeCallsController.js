import { fetchNativeCallHistory } from './nativeCallHistoryService';

export function createCallsController({ supabase, Alert, state }) {
  const { session, setCallHistory, setCallHistoryLoading } = state;
  const loadCallHistory = async () => {
    if (!session?.user?.id) return;
    setCallHistoryLoading(true);
    try {
      const history = await fetchNativeCallHistory(supabase, session.user.id);
      setCallHistory(history);
    } catch (error) {
      Alert.alert('Histórico de chamadas', error?.message || 'Não foi possível carregar o histórico.');
      setCallHistory([]);
    } finally {
      setCallHistoryLoading(false);
    }
  };

  return { loadCallHistory };
}
