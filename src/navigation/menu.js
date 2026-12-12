export const MENU = [
  { title: 'Social & Rede', items: [
    { id: 'home', label: 'Início', nativeTarget: 'Início' },
    { id: 'videos', label: 'Vídeos', nativeTarget: 'Vídeos' },
    { id: 'highlights', label: 'Destaques', nativeTarget: 'Destaques' },
    { id: 'community', label: 'Feed de Publicações', nativeTarget: 'Feed' },
    { id: 'explore', label: 'Explorar Tendências', nativeTarget: 'Explorar' },
    { id: 'communities', label: 'Grupos & Comunidades', nativeTarget: 'Comunidades' },
    { id: 'organizations', label: 'Organizações & Parceiros', nativeTarget: 'Organizações' },
    { id: 'events', label: 'Eventos & Encontros', nativeTarget: 'Eventos' },
  ]},
  { title: 'Conhecimento & Oportunidades', items: [
    { id: 'library', label: 'Livros & Cursos', nativeTarget: 'Biblioteca' },
    { id: 'projects', label: 'Projetos & Startups', nativeTarget: 'Projetos' },
    { id: 'challenges', label: 'Desafios Konecta', nativeTarget: 'Desafios' },
    { id: 'create', label: 'Publicar Ideia', requiresAuth: true, nativeTarget: null },
  ]},
  { title: 'Conta & Serviços', items: [
    { id: 'dashboard', label: 'Painel do Utilizador', requiresAuth: true, nativeTarget: null },
    { id: 'plans', label: 'Planos Konecta', nativeTarget: 'Planos' },
    { id: 'verification', label: 'Selo de Verificação', requiresAuth: true, nativeTarget: 'Verificação' },
    { id: 'settings', label: 'Configurações', requiresAuth: true, nativeTarget: 'Definições' },
    { id: 'help', label: 'Ajuda & Suporte', nativeTarget: 'Ajuda e suporte' },
    { id: 'policy-center', label: 'Políticas & Privacidade', nativeTarget: 'Centro de políticas' },
    { id: 'admin', label: 'Painel de Administração', requiresAuth: true, adminOnly: true, nativeTarget: 'Admin' },
  ]},
];
