/**
 * Consultas e operações de dados para conversas e mensagens da KONECTA.
 * A interface, estados React, alertas e navegação continuam no App.js.
 */
export async function fetchNativeConversations(supabase, userId) {
  if (!supabase || !userId) throw new Error('Sessão necessária para carregar mensagens.');

  const { data: memberships, error: memberError } = await supabase
    .from('conversation_members')
    .select('conversation_id, last_read_at')
    .eq('user_id', userId);
  if (memberError) throw memberError;

  const ids = (memberships || []).map(member => member.conversation_id);
  if (!ids.length) return { conversations: [], unreadCount: 0 };

  const { data: convs, error } = await supabase.from('conversations')
    .select('id, updated_at, created_at, conversation_members(user_id)')
    .in('id', ids)
    .order('updated_at', { ascending: false });
  if (error) throw error;

  const otherIds = [...new Set((convs || [])
    .flatMap(conversation => (conversation.conversation_members || []).map(member => member.user_id))
    .filter(id => id !== userId))];
  const { data: profs } = otherIds.length
    ? await supabase.from('profiles')
      .select('user_id, display_name, username, avatar_url, is_verified')
      .in('user_id', otherIds)
    : { data: [] };

  const profileMap = {};
  (profs || []).forEach(profile => { profileMap[profile.user_id] = profile; });

  const mapped = await Promise.all((convs || []).map(async conversation => {
    const other = (conversation.conversation_members || [])
      .map(member => member.user_id)
      .find(id => id !== userId);
    const { data: last } = await supabase.from('messages')
      .select('body, sender_id, created_at, message_type, attachment_url, media_metadata')
      .eq('conversation_id', conversation.id)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();
    const preview = last?.media_metadata?.is_sticker
      ? 'Sticker'
      : (last?.body || (last?.message_type === 'audio'
        ? 'Mensagem de voz'
        : last?.attachment_url ? 'Anexo' : 'Conversa iniciada'));
    return {
      ...conversation,
      otherId: other,
      person: profileMap[other] || {},
      lastText: preview,
      lastAt: last?.created_at || conversation.updated_at
    };
  }));

  // Conta apenas mensagens recebidas posteriores ao último acesso de cada conversa.
  const hasNeverRead = (memberships || []).some(member => !member.last_read_at);
  const readDates = (memberships || []).map(member => member.last_read_at).filter(Boolean).sort();
  const oldestReadAt = hasNeverRead
    ? '1970-01-01T00:00:00.000Z'
    : (readDates[0] || '1970-01-01T00:00:00.000Z');
  const { data: unreadRows, error: unreadError } = await supabase.from('messages')
    .select('conversation_id, sender_id, created_at, expires_at')
    .in('conversation_id', ids)
    .neq('sender_id', userId)
    .gte('created_at', oldestReadAt)
    .or('expires_at.is.null,expires_at.gt.' + new Date().toISOString())
    .order('created_at', { ascending: false })
    .limit(1000);

  let unreadCount = null;
  if (!unreadError) {
    const readAtByConversation = new Map(
      (memberships || []).map(member => [member.conversation_id, member.last_read_at])
    );
    unreadCount = (unreadRows || []).filter(message => {
      const lastReadAt = readAtByConversation.get(message.conversation_id);
      return !lastReadAt || new Date(message.created_at).getTime() > new Date(lastReadAt).getTime();
    }).length;
  }

  return { conversations: mapped, unreadCount };
}

export async function fetchNativeConversationMessages(supabase, conversation) {
  if (!supabase || !conversation?.id) throw new Error('Conversa inválida.');
  return supabase.from('messages')
    .select('id, conversation_id, sender_id, body, attachment_url, message_type, media_metadata, created_at, expires_at')
    .eq('conversation_id', conversation.id)
    .or('expires_at.is.null,expires_at.gt.' + new Date().toISOString())
    .order('created_at', { ascending: true })
    .limit(150);
}

export async function markNativeConversationRead(supabase, conversationId, userId) {
  if (!supabase || !conversationId || !userId) return;
  return supabase.from('conversation_members')
    .update({ last_read_at: new Date().toISOString() })
    .eq('conversation_id', conversationId)
    .eq('user_id', userId);
}

export async function findOrCreateNativeConversation(supabase, userId, targetId, people = []) {
  if (!supabase || !userId || !targetId) throw new Error('Utilizador inválido para iniciar conversa.');

  const { data: blocked } = await supabase.from('user_blocks')
    .select('blocker_id')
    .or('and(blocker_id.eq.' + userId + ',blocked_id.eq.' + targetId + '),and(blocker_id.eq.' + targetId + ',blocked_id.eq.' + userId + ')');
  if (blocked?.length) return { blocked: true, conversation: null };

  const { data: mine } = await supabase.from('conversation_members')
    .select('conversation_id')
    .eq('user_id', userId);
  const ids = (mine || []).map(member => member.conversation_id);
  let conversation = null;

  if (ids.length) {
    const { data: shared } = await supabase.from('conversation_members')
      .select('conversation_id')
      .in('conversation_id', ids)
      .eq('user_id', targetId)
      .limit(1);
    if (shared?.length) {
      const result = await supabase.from('conversations')
        .select('id, updated_at, created_at, conversation_members(user_id)')
        .eq('id', shared[0].conversation_id)
        .maybeSingle();
      conversation = result.data;
    }
  }

  if (!conversation) {
    const { data: rpcId, error: rpcError } = await supabase.rpc(
      'start_direct_conversation',
      { p_target_user_id: targetId }
    );
    if (!rpcError && rpcId) {
      const result = await supabase.from('conversations')
        .select('id, updated_at, created_at, conversation_members(user_id)')
        .eq('id', rpcId)
        .maybeSingle();
      conversation = result.data;
    }
  }

  if (!conversation) return { blocked: false, conversation: null };

  let person = (people || []).find(profile => profile.user_id === targetId) || {};
  if (!person.user_id) {
    const { data: profile } = await supabase.from('profiles')
      .select('user_id,display_name,username,avatar_url, is_verified')
      .eq('user_id', targetId)
      .maybeSingle();
    person = profile || {};
  }

  return {
    blocked: false,
    conversation: { ...conversation, otherId: targetId, person }
  };
}
