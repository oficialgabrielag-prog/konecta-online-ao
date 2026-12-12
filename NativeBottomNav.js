import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Home, Newspaper, Plus, Compass, User } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { fonts, theme } from './src/theme/theme';

const { colors } = theme;
const left = [
  { id: 'home', label: 'Início', Icon: Home },
  { id: 'community', label: 'Feed', Icon: Newspaper },
];
const right = [
  { id: 'explore', label: 'Explorar', Icon: Compass },
  { id: 'profile', label: 'Perfil', Icon: User, requiresAuth: true },
];

export default function NativeBottomNav({ current, user, unread = 0, onSelect, onOpenAuth, onOpenCreateMenu }) {
  const insets = useSafeAreaInsets();
  const pressTab = (tab) => {
    Haptics.selectionAsync().catch(() => {});
    if (tab.requiresAuth && !user) return onOpenAuth?.();
    onSelect?.(tab.id);
  };
  const renderTab = (tab) => {
    const active = current === tab.id;
    const color = active ? colors.primary : colors.muted;
    const Icon = tab.Icon;
    return (
      <Pressable key={tab.id} style={styles.tab} onPress={() => pressTab(tab)}
        accessibilityRole="button" accessibilityLabel={tab.label}
        accessibilityState={{ selected: active }} hitSlop={3}>
        {active ? <View style={styles.activeBar} /> : null}
        <View style={styles.iconWrap}>
          <Icon size={22} color={color} strokeWidth={active ? 2.6 : 2.1} />
          {tab.id === 'home' && unread > 0 ? <View style={styles.unreadDot} /> : null}
        </View>
        <Text numberOfLines={1} style={[styles.label, { color, fontFamily: active ? fonts.bold : fonts.medium }]}>{tab.label}</Text>
      </Pressable>
    );
  };
  return (
    <View style={[styles.container, { paddingBottom: Math.max(insets.bottom, 0) }]}>
      <View style={styles.row}>
        {left.map(renderTab)}
        <View style={styles.center}>
          <Pressable onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {}); onOpenCreateMenu?.(); }}
            style={styles.createButton} accessibilityRole="button" accessibilityLabel="Criar" hitSlop={3}>
            <Plus size={22} color={colors.white} strokeWidth={2.6} />
          </Pressable>
        </View>
        {right.map(renderTab)}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: colors.surface, borderTopWidth: 1, borderTopColor: colors.border },
  row: { height: 58, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 4 },
  tab: { flex: 1, minWidth: 0, height: 58, alignItems: 'center', justifyContent: 'center', gap: 2 },
  activeBar: { position: 'absolute', top: 0, left: 12, right: 12, height: 2.5, backgroundColor: colors.primary, borderBottomLeftRadius: 4, borderBottomRightRadius: 4 },
  iconWrap: { position: 'relative', alignItems: 'center', justifyContent: 'center' },
  unreadDot: { position: 'absolute', top: -2, right: -4, width: 8, height: 8, borderRadius: 4, backgroundColor: colors.danger, borderWidth: 2, borderColor: colors.white },
  label: { fontSize: 11, maxWidth: 68, textAlign: 'center' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', height: 58 },
  createButton: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
});
