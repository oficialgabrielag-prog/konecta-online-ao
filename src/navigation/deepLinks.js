export const DEEP_LINKS = {
  '/p/:id': 'post',
  '/r/:id': 'reel',
  '/v/:id': 'video',
  '/i/:id': 'idea',
  '/events/:id': 'event',
  '/workshops/:id': 'workshop',
  '/c/:slug': 'community',
  '/op/:id': 'organization-post',
  '/u/:username': 'public-profile',
  '/organizations/:slug': 'organization',
  '/projects/:id': 'project',
  '/organizacoes/:slug': 'organization',
  '/org/:slug': 'organization',
  '/organizations': 'organizations',
  '/organizacoes': 'organizations',
  '/l/:id': 'book',
  '/s/:id': 'story',
  '/privacy': 'privacy',
  '/politica-privacidade': 'privacy',
};

export const NATIVE_TAB_BY_ROUTE = {
  post: 'Início',
  reel: 'Vídeos',
  video: 'Vídeos',
  idea: 'Ideias',
  event: 'Eventos',
  workshop: 'Eventos',
  community: 'Comunidades',
  'organization-post': 'Organizações',
  'public-profile': 'Explorar',
  organization: 'Organizações',
  project: 'Projetos',
  organizations: 'Organizações',
  book: 'Biblioteca',
  story: 'Histórias',
  privacy: 'Centro de políticas',
};

const ROUTES = [
  [/^\/p\/([^/]+)$/, 'post', 'id'],
  [/^\/r\/([^/]+)$/, 'reel', 'id'],
  [/^\/v\/([^/]+)$/, 'video', 'id'],
  [/^\/i\/([^/]+)$/, 'idea', 'id'],
  [/^\/events\/([^/]+)$/, 'event', 'id'],
  [/^\/workshops\/([^/]+)$/, 'workshop', 'id'],
  [/^\/c\/([^/]+)$/, 'community', 'slug'],
  [/^\/op\/([^/]+)$/, 'organization-post', 'id'],
  [/^\/u\/([^/]+)$/, 'public-profile', 'username'],
  [/^\/(?:organizations|organizacoes|org)\/([^/]+)$/, 'organization', 'slug'],
  [/^\/projects\/([^/]+)$/, 'project', 'id'],
  [/^\/(?:organizations|organizacoes)$/, 'organizations', null],
  [/^\/l\/([^/]+)$/, 'book', 'id'],
  [/^\/s\/([^/]+)$/, 'story', 'id'],
  [/^\/(?:privacy|politica-privacidade)$/, 'privacy', null],
];

export function resolveKonectaDeepLink(rawUrl) {
  if (typeof rawUrl !== 'string' || !rawUrl.trim()) return null;
  let parsed;
  try { parsed = new URL(rawUrl); } catch { return null; }
  let path = parsed.pathname || '/';
  if (parsed.protocol === 'konecta:' && parsed.hostname) path = '/' + parsed.hostname + path;
  try { path = decodeURIComponent(path); } catch {}
  path = path.replace(/\/{2,}/g, '/').replace(/\/+$/, '') || '/';
  for (const [pattern, type, paramName] of ROUTES) {
    const match = path.match(pattern);
    if (!match) continue;
    return { type, params: paramName ? { [paramName]: match[1] } : {}, path, query: parsed.search || '' };
  }
  return null;
}
