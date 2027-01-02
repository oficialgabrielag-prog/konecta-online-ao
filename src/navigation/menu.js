export const MENU = [
  { title: 'Comunicação', items: [
    { id: 'messages', label: 'Mensagens', nativeTarget: 'Mensagens' },
    { id: 'stickers', label: 'KONECTA Stickers', nativeTarget: 'Stickers' },
    { id: 'stories', label: 'Stories', nativeTarget: 'Histórias' },
  ]},
  { title: 'Inteligência', items: [
    { id: 'ai', label: 'KONECTA AI', nativeTarget: 'KONECTA AI' },
  ]},
  { title: 'Criação', items: [
    { id: 'studio', label: 'KONECTA Studio', requiresAuth: true, nativeTarget: 'Studio' },
  ]},
  { title: 'Descoberta', items: [
    { id: 'highlights', label: 'Destaques', nativeTarget: 'Destaques' },
    { id: 'search', label: 'Pesquisas', nativeTarget: 'Explorar' },
    { id: 'profiles', label: 'Perfis', nativeTarget: 'Explorar' },
    { id: 'explore', label: 'Explorar conteúdos', nativeTarget: 'Explorar' },
    { id: 'ideas', label: 'Ideias', nativeTarget: 'Ideias' },
    { id: 'videos', label: 'Vídeos', nativeTarget: 'Vídeos' },
  ]},
  { title: 'Conhecimento & Oportunidades', items: [
    { id: 'employment', label: 'Empregos', nativeTarget: 'Empregos' },
    { id: 'library', label: 'Biblioteca', nativeTarget: 'Biblioteca' },
    { id: 'projects', label: 'Projectos', nativeTarget: 'Projetos' },
    { id: 'events', label: 'Eventos', nativeTarget: 'Eventos' },
    { id: 'challenges', label: 'Desafios', nativeTarget: 'Desafios' },
  ]},
  { title: 'Rede & Organizações', items: [
    { id: 'community', label: 'Comunidades', nativeTarget: 'Comunidades' },
    { id: 'organizations', label: 'Organizações', nativeTarget: 'Organizações' },
  ]},
  { title: 'Conta & Serviços', items: [
    { id: 'coins', label: 'Konecta Coins', requiresAuth: true, nativeTarget: 'Moedas' },
    { id: 'plans', label: 'Planos KONECTA', nativeTarget: 'Planos' },
    { id: 'verification', label: 'Selo de Verificação', requiresAuth: true, nativeTarget: 'Verificação' },
    { id: 'settings', label: 'Configurações', requiresAuth: true, nativeTarget: 'Definições' },
    { id: 'help', label: 'Ajuda & Suporte', nativeTarget: 'Ajuda e suporte' },
    { id: 'policy-center', label: 'Políticas & Privacidade', nativeTarget: 'Centro de políticas' },
    { id: 'admin', label: 'Painel de Administração', requiresAuth: true, adminOnly: true, nativeTarget: 'Admin' },
    { id: 'verification-admin', label: 'Gestão do selo azul', requiresAuth: true, adminOnly: true, nativeTarget: 'AdminVerificação' },
    { id: 'sticker-studio', label: 'KONECTA Sticker Studio', requiresAuth: true, adminOnly: true, nativeTarget: 'AdminStickers' },
  ]},
];