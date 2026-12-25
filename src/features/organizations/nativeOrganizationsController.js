export function createOrganizationsController({ supabase, Alert, state }) {
  const { session, organizationsLoading, setOrganizationsLoading, setOrganizations, organizationName, setOrganizationBusy, organizationCategory, organizationSubcategory, organizationDescription, organizationMission, organizationLogoUrl, organizationCoverUrl, organizationWebsite, organizationEmail, organizationPhone, organizationAddress, organizationProvince, organizationMunicipality, setOrganizationName, setOrganizationSubcategory, setOrganizationDescription, setOrganizationMission, setOrganizationWebsite, setOrganizationEmail, setOrganizationPhone, setOrganizationAddress, setOrganizationMunicipality, setOrganizationLogoUrl, setOrganizationCoverUrl } = state;
  const loadOrganizations = async () => {
    setOrganizationsLoading(true);
    const { data, error } = await supabase.from('organizations')
      .select('id,name,slug,category,description,province,municipality,logo_url,cover_url,owner_id,verification_status,organization_followers(user_id),organization_members(user_id,membership_status)')
      .order('created_at', { ascending: false }).limit(80);
    if (error) {
      Alert.alert('Organizações', error.message);
      setOrganizations([]);
    } else {
      setOrganizations((data || []).map(o => ({
        ...o,
        followers_count: o.organization_followers?.length || 0,
        members_count: o.organization_members?.length || 0,
        followed: (o.organization_followers || []).some(f => f.user_id === session?.user?.id)
      })));
    }
    setOrganizationsLoading(false);
  };

  const createOrganization = async () => {
    const name = organizationName.trim();
    if (name.length < 2) return Alert.alert('Nova organização', 'O nome deve ter pelo menos 2 caracteres.');
    setOrganizationBusy(true);
    const slugBase = name.toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'organizacao';
    const now = new Date().toISOString();
    const { data, error } = await supabase.from('organizations').insert({
      owner_id: session.user.id, name, slug: slugBase + '-' + Date.now().toString().slice(-4),
      category: organizationCategory,
      subcategory: organizationSubcategory.trim() || null,
      description: organizationDescription.trim(),
      mission: organizationMission.trim() || null,
      logo_url: organizationLogoUrl || null,
      cover_url: organizationCoverUrl || null,
      website_url: organizationWebsite.trim() || null,
      contact_email: organizationEmail.trim() || null,
      contact_phone: organizationPhone.trim() || null,
      address: organizationAddress.trim() || null,
      province: organizationProvince.trim() || 'Angola',
      municipality: organizationMunicipality.trim() || '',
      verification_status: 'unverified', visibility: 'public', status: 'active',
      created_at: now, updated_at: now
    }).select().single();
    if (!error && data) {
      await supabase.from('organization_members').upsert({
        organization_id: data.id, user_id: session.user.id, member_role: 'owner',
        membership_status: 'active', joined_at: now
      }, { onConflict: 'organization_id,user_id' });
      setOrganizationName(''); setOrganizationSubcategory(''); setOrganizationDescription(''); setOrganizationMission('');
      setOrganizationWebsite(''); setOrganizationEmail(''); setOrganizationPhone(''); setOrganizationAddress('');
      setOrganizationMunicipality(''); setOrganizationLogoUrl(''); setOrganizationCoverUrl('');
      await loadOrganizations();
      Alert.alert('Organização criada', 'A organização já está registada na KONECTA.');
    } else Alert.alert('Organizações', error?.message || 'Não foi possível criar a organização.');
    setOrganizationBusy(false);
  };

  const toggleOrganizationFollow = async (organization) => {
    const existing = organization.followed;
    const result = existing
      ? await supabase.from('organization_followers').delete().match({ organization_id: organization.id, user_id: session.user.id })
      : await supabase.from('organization_followers').insert({ organization_id: organization.id, user_id: session.user.id });
    if (result.error && result.error.code !== '23505') Alert.alert('Organizações', result.error.message);
    else await loadOrganizations();
  };

  return { loadOrganizations, createOrganization, toggleOrganizationFollow };
}
