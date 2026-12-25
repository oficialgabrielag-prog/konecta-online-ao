export function createProjectsController({ supabase, Alert, state }) {
  const { session, projectsLoading, setProjectsLoading, setProjects, projectTitle, setProjectBusy, projectDescription, projectCategory, projectSubcategory, projectCoverUrl, setProjectTitle, setProjectDescription, setProjectSubcategory, setProjectCoverUrl, projectApplicationMessage, setProjectApplicationMessage } = state;
  const loadProjects = async () => {
    setProjectsLoading(true);
    const { data, error } = await supabase.from('projects')
      .select('id,title,slug,description,summary,category,status,visibility,cover_url,owner_id,created_at,project_members(user_id,status),project_tasks(id)')
      .order('created_at', { ascending: false }).limit(80);
    if (error) {
      Alert.alert('Projetos', error.message);
      setProjects([]);
    } else {
      const rows = data || [];
      const ids = [...new Set(rows.map(p => p.owner_id).filter(Boolean))];
      const { data: profs } = ids.length
        ? await supabase.from('profiles').select('user_id,display_name,username, is_verified').in('user_id', ids)
        : { data: [] };
      const map = {};
      (profs || []).forEach(p => { map[p.user_id] = p; });
      setProjects(rows.map(p => ({
        ...p, members_count: p.project_members?.length || 0,
        tasks_count: p.project_tasks?.length || 0, owner: map[p.owner_id] || {}
      })));
    }
    setProjectsLoading(false);
  };

  const createProject = async () => {
    const title = projectTitle.trim();
    if (title.length < 2) return Alert.alert('Novo projeto', 'O título do projeto deve ter pelo menos 2 caracteres.');
    setProjectBusy(true);
    const slugBase = title.toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'projeto';
    const now = new Date().toISOString();
    const { data, error } = await supabase.from('projects').insert({
      owner_id: session.user.id, title, slug: slugBase + '-' + Date.now().toString().slice(-4),
      description: projectDescription.trim(), category: projectCategory, subcategory: projectSubcategory.trim() || null, visibility: 'public',      description: projectDescription.trim(), category: projectCategory, subcategory: projectSubcategory.trim() || null, cover_url: projectCoverUrl || null, visibility: 'public',
      status: 'active', created_at: now, updated_at: now
    }).select().single();
    if (!error && data) {
      await supabase.from('project_members').upsert({
        project_id: data.id, user_id: session.user.id, member_role: 'owner', status: 'active', joined_at: now
      }, { onConflict: 'project_id,user_id' });
      setProjectTitle(''); setProjectDescription(''); setProjectSubcategory(''); setProjectCoverUrl('');
      await loadProjects();
      Alert.alert('Projeto criado', 'O projeto já está disponível na KONECTA.');
    } else Alert.alert('Projetos', error?.message || 'Não foi possível criar o projeto.');
    setProjectBusy(false);
  };

  const applyToProject = async (projectId) => {
    const message = projectApplicationMessage.trim();
    if (message.length < 8) return Alert.alert('Candidatura', 'Escreve uma breve apresentação com pelo menos 8 caracteres.');
    setProjectBusy(true);
    const { error } = await supabase.from('project_applications').insert({
      project_id: projectId, applicant_id: session.user.id, message, skills: [],
      status: 'pending', created_at: new Date().toISOString(), updated_at: new Date().toISOString()
    });
    setProjectBusy(false);
    if (error) Alert.alert('Candidatura', error.code === '23505' ? 'Já existe uma candidatura tua para este projeto.' : error.message);
    else { setProjectApplicationMessage(''); Alert.alert('Candidatura enviada', 'O responsável pelo projeto poderá analisar a tua candidatura.'); }
  };

  return { loadProjects, createProject, applyToProject };
}
