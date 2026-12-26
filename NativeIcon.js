import React from 'react';
import Svg, { Path, Circle, Rect } from 'react-native-svg';
import { theme } from './src/theme/theme';

const P = {
  home: ['M3 10.8 12 3l9 7.8V21h-6v-6H9v6H3z'],
  feed: ['M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z','M8 7h8','M8 11h8','M8 15h5'],
  friends: ['M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8','M2 21v-1a7 7 0 0 1 14 0v1z','M16 4a4 4 0 0 1 0 7.8','M17 14a6 6 0 0 1 5 6v1h-4'],
  groups: ['M9 9a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7','M18 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6','M1 21v-1a8 8 0 0 1 16 0v1z','M16 14a6 6 0 0 1 7 6v1h-5'],
  videos: ['M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z','m10 8 6 4-6 4z'],
  messages: ['M20.5 11.5a8.5 8.5 0 0 1-8.5 8.5 9 9 0 0 1-4-.9L3 21l1.2-4.5A8.5 8.5 0 1 1 20.5 11.5z','M8 10h8','M8 14h5'],
  notifications: ['M18 9a6 6 0 0 0-12 0c0 7-3 7-3 10h18c0-3-3-3-3-10z','M9 21a3 3 0 0 0 6 0'],
  search: ['M10.8 3a7.8 7.8 0 1 0 0 15.6 7.8 7.8 0 0 0 0-15.6z','m16.5 16.5 5 5'],
  menu: ['M3 6h18','M3 12h18','M3 18h18'],
  create: ['M12 3v18','M3 12h18'],
  like: ['M2 10h5v12H2z','M9 10l5-8a3 3 0 0 1 2 3l-1 5h5a3 3 0 0 1 3 3l-2 7H9z'],
  comment: ['M20.5 11.5a8.5 8.5 0 0 1-8.5 8.5 9 9 0 0 1-4-.9L3 21l1.2-4.5A8.5 8.5 0 1 1 20.5 11.5z'],
  share: ['M503.7 189.8 327.4 37.1c-15.6-13.5-39.4-2.5-39.4 18.3V128C130.5 128 0 258.5 0 416c0 13.3 16.1 19.1 24.2 8.5C79.5 352.4 164.1 320 256 320h32v72.6c0 20.8 23.8 31.8 39.4 18.3l176.3-152.7c11.1-9.6 11.1-27 0-36.6z'],
  send: ['M2 21 23 12 2 3l3 8 10 1-10 1z'],
  bookmark: ['M6 2h12a2 2 0 0 1 2 2v18l-8-5-8 5V4a2 2 0 0 1 2-2z'],
  profile: ['M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9z','M3 21a9 9 0 0 1 18 0'],
  camera: ['M8 3 6 6H3a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h18a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-3l-2-3z','M12 18a4 4 0 1 0 0-8 4 4 0 0 0 0 8'],
  image: ['M3 2h18a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2','M4 18l5-6 4 4 3-4 4 6z','M8 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4'],
  music: ['M10 3v13.2a4 4 0 1 1-2-3.5V6l13-3v13.2a4 4 0 1 1-2-3.5V3z'],
  phone: ['M6.6 2 2 6.6c-.8.8-.3 4.7 4.8 9.8s9 5.6 9.8 4.8l4.6-4.6-5-4-2.8 2.8a16 16 0 0 1-4-4L12 8.6z'],
  settings: ['M19.4 13a7.7 7.7 0 0 0 0-2l2-1.5-2-3.5-2.4 1a8 8 0 0 0-1.7-1L15 3h-6l-.4 3a8 8 0 0 0-1.7 1l-2.4-1-2 3.5 2 1.5a7.7 7.7 0 0 0 0 2l-2 1.5 2 3.5 2.4-1a8 8 0 0 0 1.7 1L9 22h6l.4-3a8 8 0 0 0 1.7-1l2.4 1 2-3.5z','M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7'],
  star: ['m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9z'],
  verified: ['M12 1 15 3l4-.2 1.5 3.5L24 9l-1 4 1 4-3.5 2.7L19 23l-4-.2-3 2-3-2-4 .2-1.5-3.5L0 17l1-4-1-4 3.5-2.7L5 3l4 .2z','M6 12l4 4 8-9'],
  calendar: ['M3 4h18v18H3z','M7 2v5M17 2v5M3 9h18M7 13h3v3H7zM13 13h4v3h-4z'],
  book: ['M5 3h14a2 2 0 0 1 2 2v16H7a3 3 0 0 1-3-3V5a2 2 0 0 1 2-2z','M4 17a3 3 0 0 1 3-3h14','M8 7h8','M8 10h8'],
  help: ['M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20','M9 9a3 3 0 1 1 5 2c-1.5 1-2 1.5-2 3','M12 17h.01'],
  shield: ['M12 1 22 5v6c0 6-4 10-10 12C6 21 2 17 2 11V5z','M7 12l3 3 7-7'],
  searchMore: ['M5 12a1 1 0 1 0 0 .01M12 12a1 1 0 1 0 0 .01M19 12a1 1 0 1 0 0 .01'],
  back: ['M15 3 6 12l9 9'],
  forward: ['M9 3l9 9-9 9'],
  logout: ['M10 17l5-5-5-5','M15 12H3','M12 3h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7'],
  close: ['M5 5l14 14','M19 5 5 19'],
  refresh: ['M20 7v5h-5','M20 12a8 8 0 1 0 2 5'],
  heart: ['M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8z'],
  play: ['M7 4v16l13-8z'], pause: ['M6 4h4v16H6z','M14 4h4v16h-4z'],
  volume: ['M3 9v6h4l5 4V5L7 9z','M16 9a5 5 0 0 1 0 6','M18 5a9 9 0 0 1 0 14'],
  globe: ['M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20','M2 12h20','M12 2a15 15 0 0 1 0 20','M12 2a15 15 0 0 0 0 20'],
  timer: ['M9 2h6v2H9z','M12 8v5l3 2','M12 5a9 9 0 1 0 0 18 9 9 0 0 0 0-18z'],
  mic: ['M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z','M5 11a7 7 0 0 0 14 0','M12 18v4','M8 22h8'],
  paperclip: ['M8 12.5 15.5 5a4 4 0 0 1 5.5 5.8l-9 9a6 6 0 0 1-8.5-8.5l9-9'],
  check: ['M3 12l6 6L21 5'], circle: ['M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20'],
  explore: ['M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20','m15.8 8.2-2.5 5.1-5.1 2.5 2.5-5.1z'],
  project: ['M3 6a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z','M3 9h18'],
  organization: ['M3 21V5l9-3 9 3v16','M8 21v-4h8v4','M7 8h2m6 0h2M7 12h2m6 0h2'],
  idea: ['M9 18h6','M10 22h4','M8.2 14.5A7 7 0 1 1 15.8 14.5c-.9.7-1.3 1.5-1.3 2.5h-5c0-1-.4-1.8-1.3-2.5z'],
  highlight: ['m12 2 2.2 6.8L21 11l-6.8 2.2L12 20l-2.2-6.8L3 11l6.8-2.2z','m19 14 1.2 2.8L23 18l-2.8 1.2L19 22l-1.2-2.8L15 18l2.8-1.2z'],
  sticker: ['M20 13V5a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h8z','M20 13h-5a1 1 0 0 0-1 1v6','M8 9h.01M16 9h.01M9 14c1.5 1.5 4.5 1.5 6 0'],
  volumeOff: ['M3 9v6h4l5 4V5L7 9z','m16 9 5 6m0-6-5 6'],
  download: ['M12 3v12','m7 10 5 5 5-5','M4 20h16'],
  filter: ['M4 5h16l-6 7v6l-4 2v-8z'],
};
const aliases = {
  Newspaper:'feed', Home:'home', Users:'friends', Video:'videos', MessageCircle:'messages',
  Bell:'notifications', Search:'search', Menu:'menu', Plus:'create', User:'profile',
  Star:'star', Camera:'camera', BookOpen:'book', Calendar:'calendar', Settings:'settings',
  Shield:'shield', HelpCircle:'help', Heart:'heart', Share2:'share', Bookmark:'bookmark',
  Phone:'phone', Image:'image', Music2:'music', Compass:'explore', ChevronLeft:'back',
  ChevronRight:'forward', X:'close', RefreshCw:'refresh', Globe:'globe', BadgeCheck:'verified',
  MoreHorizontal:'searchMore', Play:'play', MessageSquare:'comment', Comment:'comment', Pause:'pause', Volume2:'volume', VolumeX:'volumeOff',
  Timer:'timer', UserRound:'profile', Mic:'mic', Paperclip:'paperclip', Check:'check',
  Circle:'circle', CheckSquare:'verified', Square:'book', PhoneMissed:'phone',
  PhoneIncoming:'phone', PhoneOutgoing:'phone', Trash2:'close', Send:'send',
  ShieldCheck:'shield', LogOut:'logout', Building2:'organization', FolderKanban:'project',
  Trophy:'highlight', Lightbulb:'idea', CreditCard:'book', LayoutDashboard:'feed',
  Lock:'shield', Sparkles:'highlight'
}
function KonectaIcon({ name, size=22, color=theme.colors.primary, fill, strokeWidth=2, style }) {
  const key = P[name] ? name : (aliases[name] || 'feed');
  const solid = ['heart', 'like', 'play', 'share'].includes(key);
  return (
    <Svg width={size} height={size} viewBox={key === 'share' ? '0 0 512 512' : '0 0 24 24'} style={style}>
      {P[key].map((d, i) => (
        <Path
          key={i}
          d={d}
          fill={solid ? (fill && fill !== 'none' ? fill : color) : (fill && fill !== 'none' ? fill : 'none')}
          stroke={solid ? 'none' : color}
          strokeWidth={solid ? 0 : strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
    </Svg>
  );
}

export default React.memo(KonectaIcon);
