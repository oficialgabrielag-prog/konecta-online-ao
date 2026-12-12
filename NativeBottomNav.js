import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Home, Compass, Plus, Video, Menu } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fonts, theme } from './src/theme/theme';

const { colors } = theme;
const left = [
  { id: 'home', label: 'Início', Icon: Home },
  { id: 'explore', label: 'Explorar', Icon: Compass },
];
const right = [
  { id: 'videos', label: 'Vídeos', Icon: Video },
  { id: 'more', label: 'Mais', Icon: Menu },
];

export default function NativeBottomNav({ current, user, unread = 0, onSelect, onOpenAuth, onOpenCreateMenu }) {
  const insets = useSafeAreaInsets();
  const pressTab = (tab) => {
    if (tab.requiresAuth && !user) return onOpenAuth?.();
    onSelect?.(tab.id);
  };
  const renderTab = (tab) => {
    const active = current === tab.id;
    const color = active ? colors.primary : colors.muted;
    const Icon = tab.Icon;
    const badge = tab.id === 'home' ? unread : 0;
    return (
      <Pressable key={tab.id} style={styles.tab} onPress={() => pressTab(tab)}
        accessibilityRole="button" accessibilityLabel={tab.label}
        accessibilityState={{ selected: active }} hitSlop={3}>
        {active ? <View style={styles.activeBar} /> : null}
        <View style={styles.iconWrap}>
          <Icon size={20} color={color} strokeWidth={active ? 2.6 : 2.1} />
          {badge > 0 ? <View style={styles.unreadDot}><Text style={styles.badgeText}>{badge > 9 ? '9+' : badge}</Text></View> : null}
        </View>
        <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.72}
          style={[styles.label, { color, fontFamily: active ? fonts.bold : fonts.medium }]}>{tab.label}</Text>
      </Pressable>
    );
  };
  return (
    <View style={[styles.container, { paddingBottom: Math.max(insets.bottom, 0) }]}>
      <View style={styles.row}>
        {left.map(renderTab)}
        <View style={styles.center}>
          <Pressable onPress={onOpenCreateMenu} style={styles.createButton}
            accessibilityRole="button" accessibilityLabel="Criar" hitSlop={3}>
            <Plus size={22} color={colors.white} strokeWidth={2.6} />
          </Pressable>
          <Text style={styles.createLabel}>Criar</Text>
        </View>
        {right.map(renderTab)}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: colors.surface, borderTopWidth: 1, borderTopColor: colors.border },
  row: { minHeight: 61, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8 },
  tab: { flex: 1, minWidth: 0, height: 61, alignItems: 'center', justifyContent: 'center', gap: 4, paddingTop: 3 },
  activeBar: { position: 'absolute', top: 0, left: 12, right: 12, height: 2.5, backgroundColor: colors.primary, borderBottomLeftRadius: 4, borderBottomRightRadius: 4 },
  iconWrap: { position: 'relative', alignItems: 'center', justifyContent: 'center' },
  unreadDot: { position: 'absolute', top: -7, right: -10, minWidth: 15, height: 15, borderRadius: 8, paddingHorizontal: 3, backgroundColor: colors.danger, borderWidth: 1, borderColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  badgeText: { color: colors.white, fontSize: 8, fontFamily: fonts.bold },
  label: { fontSize: 10, maxWidth: '100%', textAlign: 'center' },
  center: { flex: 1, minWidth: 0, height: 61, alignItems: 'center', justifyContent: 'center', gap: 1, paddingTop: 2 },
  createButton: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  createLabel: { color: colors.muted, fontFamily: fonts.medium, fontSize: 9 },
});
