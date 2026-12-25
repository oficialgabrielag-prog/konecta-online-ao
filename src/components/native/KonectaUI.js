import React from 'react';
import { View, Pressable, ScrollView, StyleSheet } from 'react-native';
import { Search, Bell, MessageCircle, Menu, Plus, BadgeCheck, Users, BookOpen, PlayCircle } from 'lucide-react-native';
import { Text } from './NativeTypography';
import { Image } from './NativeImage';

const C = { blue: '#0A66F0', ring: '#1597F5', navy: '#0B3D91', ink: '#0B0F19', line: '#E5E9F0', soft: '#F1F3F7', bg: '#F7F9FC', white: '#FFFFFF', red: '#FF1F3D' };

function Icon({ icon: IconComponent, size = 28, onPress, label, circle, badge }) {
  return (
    <Pressable onPress={onPress} hitSlop={8} accessibilityRole="button" accessibilityLabel={label} style={[styles.iconButton, circle && styles.iconCircle]}>
      <IconComponent size={size} color={C.ink} strokeWidth={2.2}/>
      {badge ? <View style={styles.dot}/> : null}
    </Pressable>
  );
}

export function HomeHeader({ logo, unread = 0, unreadMessages = 0, onSearch, onBell, onMessages, onMenu }) {
  return (
    <View style={styles.header}>
      {logo ? <Image source={logo} style={styles.logo} resizeMode="contain"/> : <Text style={styles.bigK}>K</Text>}
      <View style={styles.brandCopy}>
        <Text numberOfLines={1} adjustsFontSizeToFit style={styles.brand}>KONECTA</Text>
        <Text numberOfLines={1} adjustsFontSizeToFit style={styles.slogan}>Ideias que unem. Pessoas que realizam.</Text>
      </View>
      <View style={styles.headerIcons}>
        <Icon icon={Search} onPress={onSearch} label="Pesquisar"/>
        <Icon icon={Bell} onPress={onBell} label="Notificações" badge={unread > 0}/>
        <Icon icon={MessageCircle} size={25} circle onPress={onMessages} label="Mensagens" badge={unreadMessages > 0}/>
        <Icon icon={Menu} size={31} onPress={onMenu} label="Menu"/>
      </View>
    </View>
  );
}

function Avatar({ uri, name = '?', size = 62 }) {
  const box = { width: size, height: size, borderRadius: size / 2 };
  if (uri) return <Image source={{ uri }} style={box}/>;
  return <View style={[box, styles.avatarFallback]}><Text style={{ color: C.white, fontWeight: '900', fontSize: size * .38 }}>{String(name || '?').slice(0,1).toUpperCase()}</Text></View>;
}

export function Stories({ stories = [], onCreate, onOpen }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.stories} contentContainerStyle={styles.storiesContent}>
      <Pressable style={styles.story} onPress={onCreate} accessibilityRole="button" accessibilityLabel="Criar Story">
        <View style={styles.ring}>
          <View style={styles.emptyStory}><Plus size={30} color="#B8BFCB" strokeWidth={2}/></View>
          <View style={styles.plus}><Plus size={19} color={C.blue} strokeWidth={3}/></View>
        </View>
        <Text style={styles.storyName} numberOfLines={1}>O teu Story</Text>
      </Pressable>
      {stories.map(story => {
        const name = story.author?.display_name || story.author?.username || story.name || 'Membro';
        const avatar = story.photo_url || story.author?.avatar_url || story.avatar;
        const verified = story.author?.is_verified === true || story.verified === true;
        return (
          <Pressable key={String(story.id)} style={styles.story} onPress={() => onOpen?.(story)}>
            <View style={styles.ring}>
              <Avatar uri={avatar} name={name}/>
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

export function Filters({ active = 'Para ti', onChange }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filters} contentContainerStyle={styles.filtersContent}>
      {FILTERS.map(([name, IconComponent]) => {
        const selected = name === active;
        return (
          <Pressable key={name} onPress={() => onChange?.(name)} style={[styles.chip, selected && styles.chipActive]}>
            {IconComponent ? <IconComponent size={19} color={selected ? C.white : C.ink} strokeWidth={2}/> : null}
            <Text style={[styles.chipText, selected && styles.chipTextActive]}>{name}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  header: { minHeight: 76, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 8, backgroundColor: C.white },
  logo: { width: 46, height: 46 },
  bigK: { color: C.blue, fontSize: 48, lineHeight: 54, fontWeight: '900' },
  brandCopy: { flex: 1, minWidth: 0, marginLeft: 8 },
  brand: { color: C.blue, fontSize: 25, lineHeight: 29, fontWeight: '900', letterSpacing: -.5 },
  slogan: { color: C.navy, fontSize: 10.5 },
  headerIcons: { flexDirection: 'row', alignItems: 'center', gap: 4, marginLeft: 6 },
  iconButton: { width: 34, height: 40, alignItems: 'center', justifyContent: 'center' },
  iconCircle: { width: 40, borderRadius: 20, backgroundColor: C.soft },
  dot: { position: 'absolute', top: 5, right: 4, width: 10, height: 10, borderRadius: 5, backgroundColor: C.red, borderWidth: 1.5, borderColor: C.white },
  stories: { flexGrow: 0, backgroundColor: C.white },
  storiesContent: { paddingHorizontal: 8, paddingTop: 6, paddingBottom: 10, gap: 6 },
  story: { width: 76, alignItems: 'center' },
  ring: { width: 72, height: 72, borderRadius: 36, borderWidth: 3, borderColor: C.ring, alignItems: 'center', justifyContent: 'center' },
  emptyStory: { width: 62, height: 62, borderRadius: 31, backgroundColor: C.line, alignItems: 'center', justifyContent: 'center' },
  avatarFallback: { backgroundColor: C.blue, alignItems: 'center', justifyContent: 'center' },
  plus: { position: 'absolute', right: -5, bottom: -3, width: 27, height: 27, borderRadius: 14, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center', elevation: 3 },
  verified: { position: 'absolute', right: -4, bottom: -3 },
  storyName: { marginTop: 6, fontSize: 11.5, color: C.ink, textAlign: 'center' },
  filters: { flexGrow: 0, backgroundColor: C.bg },
  filtersContent: { paddingHorizontal: 12, paddingVertical: 10, gap: 8, alignItems: 'center' },
  chip: { height: 40, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 15, borderRadius: 12, borderWidth: 1, borderColor: C.line, backgroundColor: C.white },
  chipActive: { backgroundColor: C.blue, borderColor: C.blue },
  chipText: { color: C.ink, fontSize: 13, fontWeight: '700' },
  chipTextActive: { color: C.white },
});
