import React, { useEffect, useState } from 'react';
import { triggerNativeHaptic } from '../../settings/nativePreferences';
import { theme } from '../../theme/theme';
import { DeviceEventEmitter, View, Pressable, ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Search, Bell, MessageCircle, Menu, Plus, BadgeCheck, Users, BookOpen,
  PlayCircle, Heart, MessageSquare, Send, Bookmark, MoreHorizontal,
  Home, Star, UserRound, Volume2, Check, UserPlus
} from 'lucide-react-native';
import { Text } from './NativeTypography';
import { Image } from './NativeImage';
import { KONECTA_COLORS, KONECTA_RADII, KONECTA_SPACING } from '../../design-system/tokens';

// Legacy aliases are kept so existing screens remain compatible while V200
// progressively adopts the shared design system.
export let C = {
  blue: KONECTA_COLORS.primary, ring: KONECTA_COLORS.primaryLight, navy: KONECTA_COLORS.primary,
  ink: KONECTA_COLORS.text, line: KONECTA_COLORS.border, soft: KONECTA_COLORS.surfaceBlue,
  bg: KONECTA_COLORS.background, white: KONECTA_COLORS.white, red: KONECTA_COLORS.danger,
  night: KONECTA_COLORS.night, muted: KONECTA_COLORS.muted
};

const KONECTA_HEADER_LOGO_URI = 'https://res.cloudinary.com/r1m5euoh/image/upload/c_thumb,g_auto,w_512,h_512,b_white,f_png,q_auto/v1798910959/file_00000000aa5c91f482f475819cbd9f20.png';

function IconButton({ icon: IconComponent, size = 23, onPress, color = C.ink, label, badge = false, style }) {
  return (
    <Pressable onPress={() => { triggerNativeHaptic(); onPress?.(); }} hitSlop={8} accessibilityRole="button" accessibilityLabel={label}
      style={[styles.iconButton, style]}>
      <IconComponent size={size} color={color} strokeWidth={2.15}/>
      {badge ? <View style={styles.dot}/> : null}
    </Pressable>
  );
}

export function HomeHeader({ logo, unread = 0, unreadMessages = 0, onSearch, onBell, onMessages, onMenu }) {
  return (
    <View style={styles.header}>
      <View style={styles.brandLockup}>
        <Image source={logo || { uri: KONECTA_HEADER_LOGO_URI }} style={styles.brandLogo} resizeMode="contain" accessible accessibilityLabel="Símbolo K oficial da KONECTA"/>
      </View>
      <View style={styles.headerIcons}>
        <IconButton icon={Search} onPress={onSearch} label="Pesquisar"/>
        <IconButton icon={Bell} onPress={onBell} label="Notificações" badge={unread > 0}/>
        <IconButton icon={MessageCircle} size={24} onPress={onMessages} label="Mensagens" badge={unreadMessages > 0} style={styles.messageButton}/>
        <IconButton icon={Menu} size={29} onPress={onMenu} label="Menu"/>
      </View>
    </View>
  );
}

function Avatar({ uri, name = '?', size = 48 }) {
  const box = { width: size, height: size, borderRadius: size / 2 };
  if (uri) return <Image source={{ uri }} style={box}/>;
  return <View style={[box, styles.avatarFallback]}><Text style={{ color: C.white, fontWeight: '900', fontSize: size * .38 }}>{String(name || '?').slice(0,1).toUpperCase()}</Text></View>;
}

export function Stories({ stories = [], me, onCreate, onOpen }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.stories} contentContainerStyle={styles.storiesContent}>
      <Pressable style={styles.story} onPress={() => { triggerNativeHaptic(); onCreate?.(); }} accessibilityRole="button" accessibilityLabel="Criar Story">
        <View style={styles.ring}>
          <Avatar uri={me?.avatar || me?.avatar_url} name={me?.name || "K"} size={62}/>
          <View style={styles.plus}><Plus size={19} color={C.blue} strokeWidth={3}/></View>
        </View>
        <Text style={styles.storyName} numberOfLines={1}>O teu Story</Text>
      </Pressable>
      {stories.map(story => {
        const name = story.author?.display_name || story.author?.username || story.name || 'Membro';
        const avatar = story.photo_url || story.author?.avatar_url || story.avatar || story.photo;
        const verified = story.author?.is_verified === true || story.verified === true;
        return (
          <Pressable key={String(story.id)} style={styles.story} onPress={() => { triggerNativeHaptic(); onOpen?.(story); }}>
            <View style={styles.ring}>
              <Avatar uri={avatar} name={name} size={62}/>
              {verified ? <View style={styles.verified}><BadgeCheck size={22} color={C.white} fill={C.blue}/></View> : null}
            </View>
            <Text style={styles.storyName} numberOfLines={2}>{name}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const FILTERS = [['Para ti', null], ['Comunidades', Users], ['Livros', BookOpen], ['Vídeos', PlayCircle], ['Eventos', null]];

export function FriendSuggestions({ people = [], followingIds = [], onFollow, onOpenProfile, onSeeAll }) {
  if (!people.length) return null;
  return (
    <View style={styles.friendSection}>
      <View style={styles.friendHeading}>
        <View style={{flex:1}}>
          <Text style={styles.friendTitle}>Pessoas para conhecer</Text>
          <Text style={styles.friendSubtitle}>Descobre novos membros da comunidade</Text>
        </View>
        <Pressable onPress={onSeeAll} hitSlop={8}><Text style={styles.friendSeeAll}>Ver todos</Text></Pressable>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.friendList}>
        {people.map(person => {
          const followed = followingIds.includes(person.user_id);
          const name = person.display_name || person.username || 'Membro';
          return (
            <View key={person.user_id} style={styles.friendItem}>
              <Pressable onPress={() => onOpenProfile?.(person.user_id)} style={styles.friendAvatarRing}>
                <Avatar uri={person.avatar_url} name={name} size={66}/>
              </Pressable>
              <Pressable onPress={() => onOpenProfile?.(person.user_id)} style={{width:100}}>
                <Text numberOfLines={1} style={styles.friendName}>{name}</Text>
                <Text numberOfLines={1} style={styles.friendUsername}>@{person.username || 'membro'}</Text>
              </Pressable>
              <Pressable onPress={() => onFollow?.(person.user_id)} style={[styles.friendFollow, followed && styles.friendFollowing]}>
                <Text style={[styles.friendFollowText, followed && styles.friendFollowingText]}>{followed ? 'A seguir' : 'Seguir'}</Text>
              </Pressable>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

export function Filters({ active = 'Para ti', onChange }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filters} contentContainerStyle={styles.filtersContent}>
      {FILTERS.map(([name, IconComponent]) => {
        const selected = name === active;
        return (
          <Pressable key={name} onPress={() => { triggerNativeHaptic(); onChange?.(name); }} style={[styles.chip, selected && styles.chipActive]}>
            {IconComponent ? <IconComponent size={19} color={selected ? C.white : C.ink} strokeWidth={2}/> : null}
            <Text style={[styles.chipText, selected && styles.chipTextActive]}>{name}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

export function PostCard({ post = {}, onLike, onSave, onComment, onShare }) {
  const author = typeof post.author === 'string' ? post.author : (post.author?.display_name || post.author?.username || post.username || 'Membro');
  const avatar = post.avatar || post.author?.avatar_url || post.author?.avatar || post.photo_url;
  const verified = post.verified === true || post.author?.is_verified === true;
  const body = post.text || post.content || '';
  const image = post.image || post.image_url || post.media_url;
  return (
    <View style={styles.post}>
      <View style={styles.postHeader}>
        <Avatar uri={avatar} name={author} size={44}/>
        <View style={styles.postAuthorBlock}>
          <View style={styles.authorLine}>
            <Text numberOfLines={1} style={styles.authorName}>{author}</Text>
            {verified ? <BadgeCheck size={16} color={C.blue} fill={C.white}/> : null}
          </View>
          <Text style={styles.postMeta}>{post.time || post.created_at_label || 'Agora'} · Público</Text>
        </View>
        <IconButton icon={MoreHorizontal} size={23} label="Mais opções"/>
      </View>
      {body ? <Text style={styles.postBody}>{body}</Text> : null}
      {image ? <Image source={{ uri: image }} style={styles.postImage} resizeMode="cover"/> : null}
      <View style={styles.postActions}>
        <Pressable onPress={() => { triggerNativeHaptic(); onLike?.(); }} style={styles.action}><Heart size={21} color={post.liked ? C.red : C.blue} fill={post.liked ? C.red : 'transparent'}/><Text style={styles.actionText}>{Number(post.likes || 0)}</Text></Pressable>
        <Pressable onPress={() => { triggerNativeHaptic(); onComment?.(); }} style={styles.action}><MessageSquare size={20} color={C.blue}/><Text style={styles.actionText}>{Number(post.comments || 0)}</Text></Pressable>
        <Pressable onPress={() => { triggerNativeHaptic(); onShare?.(); }} style={styles.action}><Send size={19} color={C.blue}/></Pressable>
        <View style={{ flex: 1 }}/>
        <Pressable onPress={() => { triggerNativeHaptic(); onSave?.(); }} style={styles.action}><Bookmark size={21} color={post.saved ? C.blue : C.ink} fill={post.saved ? C.blue : 'transparent'}/></Pressable>
      </View>
      <View style={styles.postDivider}/>
    </View>
  );
}

export function BookRow({ books = [], onRead }) {
  if (!books.length) return null;
  return (
    <View style={styles.bookSection}>
      <View style={styles.bookHeading}><BookOpen size={20} color={C.blue}/><Text style={styles.bookHeadingText}>Recomendação de livros</Text></View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.bookList}>
        {books.map(book => (
          <Pressable key={String(book.id)} onPress={() => onRead?.(book)} style={styles.bookItem}>
            <View style={[styles.bookCover, { backgroundColor: book.color || C.navy }]}>
              <Text numberOfLines={4} style={styles.bookTitle}>{book.title}</Text>
              {!!book.author && <Text numberOfLines={2} style={styles.bookAuthor}>{book.author}</Text>}
            </View>
            <Text style={styles.bookRead}>Ler livro</Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

const NAV_ITEMS = [
  { id: 'home', label: 'Início', icon: Home },
  { id: 'videos', label: 'Vídeos', icon: PlayCircle },
  { id: 'create', label: 'Criar', icon: Plus },
  { id: 'highlights', label: 'Destaques', icon: Star },
  { id: 'profile', label: 'Perfil', icon: UserRound }
];

export function BottomBar({ active = 'home', onPress, dark = false }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.bottomBar, dark && styles.bottomBarDark, { paddingBottom: Math.max(insets.bottom, 8) }]}>
      {NAV_ITEMS.map(item => {
        const selected = active === item.id;
        const IconComponent = item.icon;
        const isCreate = item.id === 'create';
        return (
          <Pressable key={item.id} onPress={() => { triggerNativeHaptic(); onPress?.(item.id); }} style={styles.navItem} accessibilityRole="button" accessibilityLabel={item.label}>
            <View style={[styles.navIcon, isCreate && styles.createButton]}>
              <IconComponent size={isCreate ? 27 : 24} color={isCreate ? C.white : selected ? C.blue : (dark ? '#D8DEE9' : C.ink)} strokeWidth={isCreate ? 2.8 : 2.1}/>
            </View>
            {!isCreate ? <Text style={[styles.navLabel, dark && styles.navLabelDark, selected && styles.navLabelActive]}>{item.label}</Text> : null}
          </Pressable>
        );
      })}
    </View>
  );
}

export function VideoTop({ tab = 'Para ti', onTab, onSearch, onBell }) {
  return (
    <View style={styles.videoTop}>
      <View style={styles.videoTabs}>
        {['Seguindo', 'Para ti'].map(name => (
          <Pressable key={name} onPress={() => onTab?.(name)} style={styles.videoTab}>
            <Text style={[styles.videoTabText, tab === name && styles.videoTabTextActive]}>{name}</Text>
            {tab === name ? <View style={styles.videoTabUnderline}/> : null}
          </Pressable>
        ))}
      </View>
      <View style={styles.videoTopActions}>
        <IconButton icon={Search} size={25} color={C.white} onPress={onSearch} label="Pesquisar vídeos"/>
        <IconButton icon={Bell} size={24} color={C.white} onPress={onBell} label="Notificações"/>
      </View>
    </View>
  );
}

export function VideoScreen({ video = {}, progress = 0, showBar = false, onProfile, onFollow, onLike, onComment, onShare, onSave, onMore, children }) {
  const username = video.username || video.handle || video.author || 'Membro';
  const caption = video.text || video.caption || '';
  return (
    <View style={styles.videoRoot}>
      {children}
      <View pointerEvents="box-none" style={styles.videoOverlay}>
        <View style={styles.videoRightActions}>
          <Pressable onPress={onProfile} style={styles.videoAvatarWrap}>
            <Avatar uri={video.avatar} name={username} size={46}/>
            <View style={styles.followPlus}><Plus size={13} color={C.white} strokeWidth={3}/></View>
          </Pressable>
          <Pressable onPress={onLike} style={styles.videoAction}><Heart size={18} color={C.blue} fill={video.liked ? C.blue : 'transparent'}/><Text style={styles.videoActionText}>{Number(video.likes || 0)}</Text></Pressable>
          <Pressable onPress={onComment} style={styles.videoAction}><MessageSquare size={18} color={C.blue}/><Text style={styles.videoActionText}>{Number(video.comments || 0)}</Text></Pressable>
          <Pressable onPress={onShare} style={styles.videoAction}><Send size={17} color={C.blue}/></Pressable>
          <Pressable onPress={onSave} style={styles.videoAction}><Bookmark size={18} color={C.blue} fill={video.saved ? C.blue : 'transparent'}/></Pressable>
          <Pressable onPress={onMore || (() => {})} style={styles.videoAction} accessibilityRole="button" accessibilityLabel="Mais opções"><MoreHorizontal size={18} color={C.blue}/></Pressable>
          <View style={styles.videoAction}><Volume2 size={16} color={C.white}/></View>
        </View>
        <View style={styles.videoInfo}>
          <View style={styles.videoUserLine}>
            <Text style={styles.videoUsername}>@{String(username).replace(/^@/, '')}</Text>
            {video.verified ? <BadgeCheck size={17} color="#49A6FF" fill={C.white}/> : null}
            <Pressable onPress={onFollow} style={styles.followButton}><Text style={styles.followText}>{video.following ? 'A seguir' : 'Seguir'}</Text></Pressable>
          </View>
          {!!caption && <Text numberOfLines={3} style={styles.videoCaption}>{caption}</Text>}
          <Text numberOfLines={1} style={styles.videoMusic}>♫  {video.music || 'Áudio original KONECTA'}</Text>
        </View>
        {showBar ? <View style={styles.videoProgressTrack}><View style={[styles.videoProgressFill, { width: Math.max(0, Math.min(1, progress)) * 100 + '%' }]}/></View> : null}
      </View>
    </View>
  );
}

const createKonectaUIStyles = () => StyleSheet.create({
  iconButton: { width: 34, height: 38, alignItems: 'center', justifyContent: 'center' },
  messageButton: { width: 39, borderRadius: 20, backgroundColor: C.soft },
  dot: { position: 'absolute', top: 5, right: 4, width: 10, height: 10, borderRadius: 5, backgroundColor: C.red, borderWidth: 1.5, borderColor: C.white },
  header: { minHeight: 88, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 4, backgroundColor: C.white, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: C.line },
  logo: { width: 52, height: 52 },
  brandLogo: { width: 112, height: 112, minWidth: 112, backgroundColor: C.white },
  bigK: { color: C.blue, fontSize: 48, lineHeight: 54, fontWeight: '900' },
  brandCopy: { flex: 1, minWidth: 0, marginLeft: 8 },
  brandLockup: { flex: 0, width: 116, minWidth: 116, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-start', marginRight: 14 },
  brandMark: { width: 72, height: 62, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center', marginRight: 2 },
  brand: { color: C.blue, fontSize: 24, lineHeight: 27, fontWeight: '900', letterSpacing: -.7 },
  slogan: { color: C.ink, fontSize: 9.5, lineHeight: 12, marginTop: 1 },
  headerIcons: { flexDirection: 'row', alignItems: 'center', gap: 5, marginLeft: 'auto', flexShrink: 0 },
  avatarFallback: { backgroundColor: C.blue, alignItems: 'center', justifyContent: 'center' },
  stories: { flexGrow: 0, backgroundColor: C.white, borderBottomWidth: 1, borderBottomColor: C.line },
  storiesContent: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 10, gap: 9 },
  story: { width: 78, alignItems: 'center' },
  ring: { width: 70, height: 70, borderRadius: 35, borderWidth: 2, borderColor: C.ring, padding: 2, alignItems: 'center', justifyContent: 'center', backgroundColor: C.white },
  emptyStory: { width: 62, height: 62, borderRadius: 31, backgroundColor: C.line, alignItems: 'center', justifyContent: 'center' },
  plus: { position: 'absolute', right: -5, bottom: -3, width: 27, height: 27, borderRadius: 14, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center', elevation: 3 },
  verified: { position: 'absolute', right: -4, bottom: -3 },
  storyName: { marginTop: 6, fontSize: 10.5, lineHeight: 13, fontWeight: '600', color: C.ink, textAlign: 'center', paddingHorizontal: 2 },
  friendSection: { backgroundColor: C.white, paddingTop: 18, paddingBottom: 15, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: C.line },
  friendHeading: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 15, marginBottom: 11 },
  friendTitle: { color: C.ink, fontSize: 15, fontWeight: '900' },
  friendSubtitle: { color: C.muted, fontSize: 11, marginTop: 2 },
  friendSeeAll: { color: C.blue, fontSize: 12, fontWeight: '800' },
  friendList: { paddingHorizontal: 13, gap: 12 },
  friendItem: { width: 116, alignItems: 'center', paddingVertical: 12, paddingHorizontal: 7, borderRadius: KONECTA_RADII.lg, backgroundColor: C.white, borderWidth: 1, borderColor: C.borderSoft },
  friendAvatarRing: { width: 70, height: 70, borderRadius: 35, borderWidth: 2.5, borderColor: C.blue, padding: 2, alignItems: 'center', justifyContent: 'center', marginBottom: 9 },
  friendName: { color: C.ink, fontSize: 11.5, fontWeight: '800', textAlign: 'center' },
  friendUsername: { color: C.muted, fontSize: 10, marginTop: 2, textAlign: 'center' },
  friendFollow: { minWidth: 92, marginTop: 10, paddingHorizontal: 14, paddingVertical: 8, borderRadius: KONECTA_RADII.pill, backgroundColor: C.blue, alignItems: 'center' },
  friendFollowing: { backgroundColor: C.primarySoft, borderWidth: 1, borderColor: C.line },
  friendFollowText: { color: '#FFFFFF', fontSize: 11, fontWeight: '900' },
  friendFollowingText: { color: '#0866FF' },
  filters: { flexGrow: 0, backgroundColor: C.white, borderBottomWidth: 1, borderBottomColor: C.line },
  filtersContent: { paddingHorizontal: 16, paddingVertical: 11, gap: 8, alignItems: 'center' },
  chip: { height: 36, flexDirection: 'row', alignItems: 'center', gap: 7, paddingHorizontal: 15, borderRadius: KONECTA_RADII.pill, borderWidth: 1, borderColor: C.border, backgroundColor: C.surfaceSoft },
  chipActive: { backgroundColor: C.blue, borderColor: C.blue },
  chipText: { color: C.ink, fontSize: 12, fontWeight: '700' },
  chipTextActive: { color: C.white },
  post: { backgroundColor: C.white, paddingTop: 15, paddingBottom: 5, marginBottom: 8, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: C.border },
  postHeader: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingBottom: 10 },
  postAuthorBlock: { flex: 1, minWidth: 0, marginLeft: 10 },
  authorLine: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  authorName: { color: C.ink, fontSize: 15, fontWeight: '800', flexShrink: 1 },
  postMeta: { color: C.muted, fontSize: 11, marginTop: 2 },
  postBody: { color: C.ink, fontSize: 14.5, lineHeight: 22, paddingHorizontal: 16, paddingBottom: 11 },
  postImage: { width: '100%', height: 250, backgroundColor: C.soft },
  postActions: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 13, gap: 24 },
  action: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  actionText: { color: C.ink, fontSize: 12, fontWeight: '600' },
  postDivider: { height: 9, backgroundColor: C.bg },
  bookSection: { backgroundColor: C.surfaceBlue, paddingVertical: 12, marginBottom: 8 },
  bookHeading: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 13 },
  bookHeadingText: { color: C.ink, fontSize: 14, fontWeight: '800' },
  bookList: { paddingHorizontal: 13, paddingTop: 10, gap: 12 },
  bookItem: { width: 92 },
  bookCover: { width: 92, height: 120, borderRadius: 5, padding: 8, justifyContent: 'space-between' },
  bookTitle: { color: C.white, fontSize: 12, fontWeight: '900', textAlign: 'center' },
  bookAuthor: { color: C.white, fontSize: 9, textAlign: 'center' },
  bookRead: { color: C.blue, fontSize: 11, fontWeight: '800', textAlign: 'center', marginTop: 5 },
  bottomBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', backgroundColor: C.white, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.line, paddingTop: 7, shadowColor: '#102B50', shadowOpacity: 0.055, shadowRadius: 14, shadowOffset: { width: 0, height: -3 }, elevation: 9 },
  bottomBarDark: { backgroundColor: C.night, borderTopColor: C.line },
  navItem: { flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 48, gap: 1 },
  navIcon: { minWidth: 34, minHeight: 27, alignItems: 'center', justifyContent: 'center' },
  createButton: { width: 42, height: 40, borderRadius: 13, backgroundColor: C.blue, shadowColor: C.blue, shadowOpacity: 0.24, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 5 },
  navLabel: { color: C.muted, fontSize: 9, marginTop: 2, fontWeight: '700' },
  navLabelDark: { color: '#D8DEE9' },
  navLabelActive: { color: C.blue, fontWeight: '800' },
  videoRoot: { flex: 1, backgroundColor: 'transparent', overflow: 'hidden' },
  videoOverlay: { ...StyleSheet.absoluteFillObject, justifyContent: 'flex-end' },
  videoRightActions: { position: 'absolute', right: 11, bottom: 118, alignItems: 'center', gap: 15 },
  videoAvatarWrap: { marginBottom: 4 },
  followPlus: { position: 'absolute', bottom: -6, alignSelf: 'center', width: 20, height: 20, borderRadius: 10, backgroundColor: C.red, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: C.white },
  videoAction: { alignItems: 'center', gap: 4 },
  videoActionText: { color: C.white, fontSize: 11, fontWeight: '700', textShadowColor: '#000', textShadowRadius: 3 },
  videoInfo: { paddingHorizontal: 14, paddingBottom: 22, paddingRight: 74 },
  videoUserLine: { flexDirection: 'row', alignItems: 'center', gap: 7, marginBottom: 8 },
  videoUsername: { color: C.white, fontSize: 15, fontWeight: '900', textShadowColor: '#000', textShadowRadius: 4 },
  followButton: { borderWidth: 1, borderColor: C.white, borderRadius: 5, paddingHorizontal: 10, paddingVertical: 4, marginLeft: 4 },
  followText: { color: C.white, fontSize: 11, fontWeight: '800' },
  videoCaption: { color: C.white, fontSize: 13, lineHeight: 18, marginBottom: 7, textShadowColor: '#000', textShadowRadius: 4 },
  videoMusic: { color: C.white, fontSize: 11, textShadowColor: '#000', textShadowRadius: 4 },
  videoProgressTrack: { height: 2, backgroundColor: 'rgba(255,255,255,.35)', marginHorizontal: 10, marginBottom: 5 },
  videoProgressFill: { height: 2, backgroundColor: C.white },
  videoTop: { position: 'absolute', top: 4, left: 0, right: 0, height: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12 },
  videoTabs: { flexDirection: 'row', alignItems: 'center', gap: 20 },
  videoTab: { alignItems: 'center', justifyContent: 'center', height: 42 },
  videoTabText: { color: 'rgba(255,255,255,.72)', fontSize: 14, fontWeight: '700' },
  videoTabTextActive: { color: C.white, fontWeight: '900' },
  videoTabUnderline: { width: 22, height: 2, borderRadius: 2, backgroundColor: C.white, marginTop: 4 },
  videoTopActions: { position: 'absolute', right: 10, top: 0, flexDirection: 'row', alignItems: 'center', gap: 6 }
});
let styles = createKonectaUIStyles();
DeviceEventEmitter.addListener('konecta:theme-change', () => {
  Object.assign(C, {
    blue: theme.colors.primary, ring: theme.colors.primaryLight, navy: theme.colors.primary,
    ink: theme.colors.text, line: theme.colors.border, soft: theme.colors.surfaceBlue,
    bg: theme.colors.background, white: theme.colors.white, red: theme.colors.danger,
    night: theme.colors.night, muted: theme.colors.muted
  });
  styles = createKonectaUIStyles();
});

