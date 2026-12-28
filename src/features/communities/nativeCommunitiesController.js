export function createCommunitiesController({ supabase, Alert, state }) {
  const { session, communitiesLoading, setCommunitiesLoading, setCommunities, communityName, communityDescription, setCommunityBusy, setCommunityName, setCommunityDescription, setShowCreateCommunity } = state;
  const loadCommunities = async () => {
    setCommunitiesLoading(true);
    try {
      const { data, error } = await supabase.from('communities')
        .select('id, name, slug, description, owner_id, avatar_url, cover_url, visibility, created_at, community_members(user_id)')
        .order('created_at', { ascending: false }).limit(60);
      if (error) throw error;
      const currentUserId = session?.user?.id;
      setCommunities((data || []).map(c => ({
        ...c,
        member_count: c.community_members?.length || 0,
        joined: Boolean(currentUserId) && (c.owner_id === currentUserId || (c.community_members || []).some(m => m.user_id === currentUserId))
      })));
    } catch (error) {
      console.warn('[KONECTA Comunidades] falha ao carregar:', error?.message || error);
      Alert.alert('Comunidades', error?.message || 'Não foi possível carregar as comunidades.');
      setCommunities([]);
    } finally {
      setCommunitiesLoading(false);
    }
  };

  const createCommunity = async () => {
    const name = communityName.trim();
    const description = communityDescription.trim();
    if (!name) return Alert.alert('Comunidade', 'Escreve o nome da comunidade.');
    if (!description) return Alert.alert('Comunidade', 'Escreve uma descrição para a comunidade.');
    setCommunityBusy(true);
    const slugBase = name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'comunidade';
    const { data, error } = await supabase.from('communities').insert({
      name, slug: slugBase + '-' + Date.now().toString().slice(-4),
      description, owner_id: session.user.id,
      visibility: 'public', created_at: new Date().toISOString(), updated_at: new Date().toISOString()
    }).select('id').single();
    if (error) { setCommunityBusy(false); return Alert.alert('Comunidade', error.message); }
    const { error: memberError } = await supabase.from('community_members').insert({ community_id: data.id, user_id: session.user.id, joined_at: new Date().toISOString() });
    setCommunityName(''); setCommunityDescription(''); setCommunityBusy(false); setShowCreateCommunity(false);
    if (memberError) Alert.alert('Comunidade criada', 'A comunidade foi criada, mas não foi possível registar a tua adesão: ' + memberError.message);
    await loadCommunities();
  };

  const toggleCommunityMembership = async (community) => {
    const result = community.joined
      ? await supabase.from('community_members').delete().match({ community_id: community.id, user_id: session.user.id })
      : await supabase.from('community_members').insert({ community_id: community.id, user_id: session.user.id, joined_at: new Date().toISOString() });
    if (result.error && result.error.code !== '23505') return Alert.alert('Comunidade', result.error.message);
    await loadCommunities();
  };

  return { loadCommunities, createCommunity, toggleCommunityMembership };
}
