import React from 'react';
import { View, Pressable, ScrollView, StyleSheet } from 'react-native';
import { Search, Bell, MessageCircle, Menu, Plus, BadgeCheck, Users, BookOpen, PlayCircle, CalendarDays } from 'lucide-react-native';
import { Text } from './NativeTypography';
import { Image } from './NativeImage';

const C = { blue: '#0A66F0', navy: '#0B3D91', ink: '#111827', gray: '#6B7280', line: '#E5E7EB', white: '#FFFFFF', red: '#FF2D55' };

const HEADER_ICONS = { 'search-outline': Search, 'notifications-outline': Bell, 'chatbubble-ellipses-outline': MessageCircle, menu: Menu };
function Icon({ name, size = 25, color = C.ink, onPress, label }) {
  const IconComponent = HEADER_ICONS[name] || Menu;
  return <Pressable onPress={onPress} hitSlop={8} accessibilityRole="button" accessibilityLabel={label} style={styles.iconButton}><IconComponent size={size} color={color} strokeWidth={2}/></Pressable>;
}

function BrandMark() {
  return <View style={styles.brandMark}><Text style={styles.brandMarkText}>K</Text></View>;
}

export function HomeHeader({ unread = 0, unreadMessages = 0, onSearch, onBell, onMessages, onMenu }) {
  return (
    <View style={styles.header}>
      <BrandMark/>
      <View style={styles.brandCopy}>
        <Text style={styles.brand}>KONECTA</Text>
        <Text numberOfLines={1} adjustsFontSizeToFit style={styles.slogan}>Ideias que unem. Pessoas que realizam.</Text>
      </View>
      <View style={styles.headerIcons}>
        <Icon name="search-outline" onPress={onSearch} label="Pesquisar"/>
        <View><Icon name="notifications-outline" onPress={onBell} label="Notificações"/>{unread > 0 ? <View style={styles.dot}/> : null}</View>
        <View><Icon name="chatbubble-ellipses-outline" onPress={onMessages} label="Mensagens"/>{unreadMessages > 0 ? <View style={styles.dot}/> : null}</View>
        <Icon name="menu" size={29} onPress={onMenu} label="Menu"/>
      </View>
    </View>
  );
}

function Avatar({ uri, name = '?', size = 62 }) {
  const box = { width: size, height: size, borderRadius: size / 2 };
  if (uri) return <Image source={{ uri }} style={box}/>;
  return <View style={[box, styles.avatarFallback]}><Text style={{ color: C.white, fontWeight: '900', fontSize: size * .38 }}>{String(name || '?').slice(0,1).toUpperCase()}</Text></View>;
}

export function Stories({ me, stories = [], onCreate, onOpen }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.stories} contentContainerStyle={styles.storiesContent}>
      <Pressable style={styles.story} onPress={onCreate} accessibilityRole="button" accessibilityLabel="Criar Story">
        <View style={styles.ring}><Avatar uri={me?.avatar} name={me?.name}/></View>
        <View style={styles.plus}><Plus size={18} color={C.blue} strokeWidth={2.5}/></View>
        <Text style={styles.storyName} numberOfLines={1}>O teu Story</Text>
      </Pressable>
      {stories.map(story => {
        const name = story.author?.display_name || story.author?.username || story.name || 'Membro';
        const avatar = story.photo_url || story.author?.avatar_url || story.avatar;
        const verified = story.author?.is_verified === true || story.verified === true;
        return <Pressable key={String(story.id)} style={styles.story} onPress={() => onOpen?.(story)}>
          <View style={styles.ring}><Avatar uri={avatar} name={name}/></View>
          {verified ? <View style={styles.verified}><BadgeCheck size={16} color="#1D9BF0" fill="#FFFFFF"/></View> : null}
          <Text style={styles.storyName} numberOfLines={2}>{name}</Text>
        </Pressable>;
      })}
    </ScrollView>
  );
}

const FILTERS = [['Para ti', null], ['Comunidades', Users], ['Livros', BookOpen], ['Vídeos', PlayCircle], ['Eventos', CalendarDays]];

export function Filters({ active = 'Para ti', onChange }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filters} contentContainerStyle={styles.filtersContent}>
      {FILTERS.map(([name, icon]) => {
        const selected = name === active;
        return <Pressable key={name} onPress={() => onChange?.(name)} style={[styles.chip, selected && styles.chipActive]}>
          {icon ? React.createElement(icon, { size: 17, color: selected ? C.white : C.ink, strokeWidth: 2 }) : null}
          <Text style={[styles.chipText, selected && styles.chipTextActive]}>{name}</Text>
        </Pressable>;
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  header: { minHeight: 72, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 11, paddingTop: 7, paddingBottom: 8, backgroundColor: C.white, borderBottomWidth: 1, borderBottomColor: C.line },
  brandMark: { width: 42, height: 42, borderRadius: 13, backgroundColor: C.blue, alignItems: 'center', justifyContent: 'center' },
  brandMarkText: { color: C.white, fontSize: 27, fontWeight: '900', fontStyle: 'italic' },
  brandCopy: { flex: 1, minWidth: 0, marginLeft: 8 },
  brand: { color: C.blue, fontSize: 22, lineHeight: 25, fontWeight: '900', letterSpacing: -.5 },
  slogan: { color: C.navy, fontSize: 9, marginTop: 1 },
  headerIcons: { flexDirection: 'row', alignItems: 'center', gap: 5, marginLeft: 5 },
  iconButton: { width: 34, height: 42, alignItems: 'center', justifyContent: 'center' },
  dot: { position: 'absolute', top: 5, right: 4, width: 9, height: 9, borderRadius: 5, backgroundColor: C.red, borderWidth: 1, borderColor: C.white },
  stories: { flexGrow: 0, backgroundColor: C.white },
  storiesContent: { paddingHorizontal: 10, paddingVertical: 10, gap: 10 },
  story: { width: 72, alignItems: 'center' },
  ring: { padding: 2, borderRadius: 38, borderWidth: 2.5, borderColor: C.blue },
  avatarFallback: { backgroundColor: C.blue, alignItems: 'center', justifyContent: 'center' },
  plus: { position: 'absolute', top: 48, right: 0, width: 21, height: 21, borderRadius: 11, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center', elevation: 3 },
  verified: { position: 'absolute', top: 49, right: 3, backgroundColor: C.white, borderRadius: 10 },
  storyName: { marginTop: 5, fontSize: 11, color: C.ink, textAlign: 'center' },
  filters: { flexGrow: 0, backgroundColor: C.white },
  filtersContent: { paddingHorizontal: 12, paddingVertical: 11, gap: 8, alignItems: 'center' },
  chip: { height: 39, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, borderRadius: 12, borderWidth: 1, borderColor: C.line, backgroundColor: C.white },
  chipActive: { backgroundColor: C.blue, borderColor: C.blue },
  chipText: { color: C.ink, fontSize: 12, fontWeight: '700' },
  chipTextActive: { color: C.white },
});
