
export function createAdminController({ supabase, Alert, state , state }) {
  const { session, setIsAdmin, setModerationItems, setModerationLoading, setModerationBusy, moderationReason, setModerationReason, profiles, setAdminSubscriptionRequests, setAdminSubscriptionsLoading, subscriptionDecisionBusy, setSubscriptionDecisionBusy } = state;
const loadAdminAccess = async () => {
    if (!session?.user?.id) { setIsAdmin(false); return; }
    const { data, error } = await supabase.rpc('is_konecta_admin');
    setIsAdmin(!error && data === true);
  };


  const loadModerationInbox = async () => {
    setModerationLoading(true);
    const { data, error } = await supabase.rpc('konecta_manual_moderation_inbox', { p_limit: 80 });
    if (error) Alert.alert('Moderação', error.message);
    else setModerationItems(Array.isArray(data?.items) ? data.items : []);
    setModerationLoading(false);
  };


  const decideModeration = async (item, decision) => {
    const reason = moderationReason.trim();
    if (decision === 'reject' && reason.length < 3) return Alert.alert('Moderação', 'Indica um motivo com pelo menos 3 caracteres.');
    setModerationBusy(true);
    const { error } = await supabase.rpc('konecta_manual_moderation_decide', {
      p_queue_id: item.queue_id, p_decision: decision,
      p_reason: reason.length >= 3 ? reason : 'Aprovado manualmente na KONECTA.'
    });
    setModerationBusy(false);
    if (error) return Alert.alert('Moderação', error.message);
    setModerationReason('');
    await loadModerationInbox();
    Alert.alert('Moderação', decision === 'approve' ? 'Conteúdo aprovado.' : 'Conteúdo rejeitado.');
  };


  const loadAdminSubscriptionRequests = async () => {
    setAdminSubscriptionsLoading(true);
    const { data, error } = await supabase.from('subscription_requests')
      .select('id, user_id, plan_id, status, payment_method, payment_reference, created_at, profiles(display_name, username), subscription_plans(name, duration_days, price_amount, currency)')
      .order('created_at', { ascending: false }).limit(100);
    if (error) Alert.alert('Pedidos de planos', error.message);
    else setAdminSubscriptionRequests(data || []);
    setAdminSubscriptionsLoading(false);
  };


  const reviewAdminSubscription = async (request, decision) => {
    if (subscriptionDecisionBusy) return;
    setSubscriptionDecisionBusy(true);
    const note = decision === 'approved' ? 'Aprovado manualmente pela administração KONECTA.' : 'Pedido rejeitado pela administração KONECTA.';
    const rpc = await supabase.rpc('admin_review_subscription_request', {
      p_request_id: request.id, p_decision: decision, p_note: note
    });
    if (rpc.error) {
      const now = new Date();
      const { error: updateError } = await supabase.from('subscription_requests').update({
        status: decision, reviewed_at: now.toISOString(), updated_at: now.toISOString()
      }).eq('id', request.id);
      if (!updateError && decision === 'approved') {
        const days = Number(request.subscription_plans?.duration_days) || 30;
        const { error: activationError } = await supabase.from('user_subscriptions').insert({
          user_id: request.user_id, plan_id: request.plan_id, status: 'active',
          started_at: now.toISOString(),
          current_period_end: new Date(now.getTime() + days * 86400000).toISOString(),
          created_at: now.toISOString()
        });
        if (activationError) Alert.alert('Ativação', activationError.message);
      } else if (updateError) Alert.alert('Pedidos de planos', updateError.message);
    }
    setSubscriptionDecisionBusy(false);
    await loadAdminSubscriptionRequests();
    Alert.alert('Pedidos de planos', decision === 'approved' ? 'Pedido aprovado e ativação manual processada.' : 'Pedido rejeitado.');
  };


  return { loadAdminAccess, loadModerationInbox, decideModeration, loadAdminSubscriptionRequests, reviewAdminSubscription };
}
