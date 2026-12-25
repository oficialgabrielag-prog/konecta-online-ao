/**
 * Loads call history and resolves the other participant's public profile.
 * Keeps database reads out of AppContent; caller owns UI state and error handling.
 */
export async function fetchNativeCallHistory(supabase, userId) {
  if (!supabase || !userId) return [];
  const { data: memberships, error: memberError } = await supabase
    .from('konecta_call_participants').select('call_id').eq('user_id', userId);
  if (memberError) throw memberError;

  const callIds = [...new Set((memberships || []).map(row => row.call_id).filter(Boolean))];
  let query = supabase.from('konecta_calls')
    .select('*')
    .order('created_at', { ascending: false }).limit(40);
  if (callIds.length) query = query.or('caller_id.eq.' + userId + ',id.in.(' + callIds.join(',') + ')');
  else query = query.eq('caller_id', userId);

  const { data, error } = await query;
  if (error) throw error;
  const rows = data || [];
  const callIdsToResolve = [...new Set(rows.map(row => row.id))];
  const { data: participants, error: participantsError } = callIdsToResolve.length
    ? await supabase.from('konecta_call_participants').select('call_id, user_id').in('call_id', callIdsToResolve)
    : { data: [], error: null };
  if (participantsError) throw participantsError;

  const participantMap = {};
  (participants || []).forEach(item => {
    if (!participantMap[item.call_id]) participantMap[item.call_id] = [];
    participantMap[item.call_id].push(item.user_id);
  });
  const peerIds = [...new Set(rows.map(row => row.caller_id === userId
    ? (participantMap[row.id] || []).find(id => id !== userId)
    : row.caller_id).filter(Boolean))];
  const { data: peers, error: peersError } = peerIds.length
    ? await supabase.from('profiles').select('user_id, display_name, username, avatar_url, is_verified').in('user_id', peerIds)
    : { data: [], error: null };
  if (peersError) throw peersError;

  const peerMap = {};
  (peers || []).forEach(profile => { peerMap[profile.user_id] = profile; });
  return rows.map(row => {
    const peerId = row.caller_id === userId
      ? (participantMap[row.id] || []).find(id => id !== userId)
      : row.caller_id;
    return { ...row, peerId, peer: peerMap[peerId] || {} };
  });
}
