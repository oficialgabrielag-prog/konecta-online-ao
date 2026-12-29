import{Radar,Target,Lightbulb,Vote,TrendingUp,Package,Brain}from'lucide-react-native';

export const COMMUNITY_VIVA_ROUTES=[
 {key:'radar',label:'Radar',subtitle:'Necessidades e pedidos de ajuda',Icon:Radar},
 {key:'missions',label:'Missões',subtitle:'Planos e tarefas colectivas',Icon:Target},
 {key:'talents',label:'Talentos',subtitle:'Competências disponíveis',Icon:Lightbulb},
 {key:'assembly',label:'Assembleia',subtitle:'Propostas e votações',Icon:Vote},
 {key:'impact',label:'Impacto',subtitle:'Resultados e evidências',Icon:TrendingUp},
 {key:'resources',label:'Recursos',subtitle:'Partilha e pedidos',Icon:Package},
 {key:'agent',label:'Agente',subtitle:'Análise e coordenação',Icon:Brain},
];

export const COMMUNITY_VIVA_ROUTE_BY_KEY=Object.fromEntries(COMMUNITY_VIVA_ROUTES.map(route=>[route.key,route]));
