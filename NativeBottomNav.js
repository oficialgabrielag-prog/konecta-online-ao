import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import KonectaIcon from './NativeIcon';
import { fonts, theme } from './src/theme/theme';

const { colors } = theme;
const left = [
  { id: 'home', label: 'Início', icon: 'home' },
  { id: 'explore', label: 'Explorar', icon: 'search' },
];
const right = [
  { id: 'community', label: 'Feed', icon: 'feed' },
  { id: 'profile', label: 'Perfil', icon: 'profile', requiresAuth: true },
];

function NavTab({ item, active, unread, onPress }) {
  const scale = useRef(new Animated.Value(1)).current;
  const pressIn = () => Animated.spring(scale, { toValue: 0.92, speed: 30, bounciness: 3, useNativeDriver: true }).start();
  const pressOut = () => Animated.spring(scale, { toValue: 1, speed: 22, bounciness: 5, useNativeDriver: true }).start();
  return (
    <Pressable style={styles.tab} onPress={onPress} onPressIn={pressIn} onPressOut={pressOut}
      accessibilityRole="button" accessibilityLabel={item.label}
      accessibilityState={{ selected: active }} hitSlop={5}>
      <Animated.View style={[styles.iconPill, active && styles.iconPillActive, { transform: [{ scale }] }]}>
        <KonectaIcon name={item.icon} size={22} color={active ? colors.primary : colors.textSubtle} />
        {item.id === 'home' && unread > 0 ? <View style={styles.unreadDot} /> : null}
      </Animated.View>
      <Text numberOfLines={1} style={[styles.label, { color: active ? colors.primary : colors.textSubtle, fontFamily: active ? fonts.bold : fonts.medium }]}>{item.label}</Text>
      <View style={[styles.activeMark, active && styles.activeMarkVisible]} />
    </Pressable>
  );
}

export default function NativeBottomNav({ current, user, unread = 0, onSelect, onOpenAuth, onOpenCreateMenu }) {
  const insets = useSafeAreaInsets();
  const renderTab = item => (
    <NavTab key={item.id} item={item} active={current === item.id} unread={unread}
      onPress={() => {
        if (item.requiresAuth && !user) return onOpenAuth?.();
        onSelect?.(item.id);
      }} />
  );
  return (
    <View style={[styles.container, { paddingBottom: Math.max(insets.bottom, 7) }]}>
      <View style={styles.topHairline} />
      <View style={styles.row}>
        {left.map(renderTab)}
        <View style={styles.center}>
          <Pressable onPress={onOpenCreateMenu} onPressIn={() => {}} style={styles.createButton}
            accessibilityRole="button" accessibilityLabel="Criar publicação">
            <KonectaIcon name="create" size={24} color={colors.white} />
          </Pressable>
          <Text style={styles.createLabel}>Criar</Text>
        </View>
        {right.map(renderTab)}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: colors.surface, borderTopLeftRadius: 18, borderTopRightRadius: 18, overflow: 'hidden', shadowColor: '#071629', shadowOpacity: 0.08, shadowRadius: 14, shadowOffset: { width: 0, height: -4 }, elevation: 12 },
  topHairline: { height: StyleSheet.hairlineWidth, backgroundColor: colors.border },
  row: { height: 67, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 7 },
  tab: { flex: 1, minWidth: 0, height: 64, alignItems: 'center', justifyContent: 'center', gap: 2 },
  iconPill: { width: 42, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', position: 'relative' },
  iconPillActive: { backgroundColor: colors.primarySoft },
  activeMark: { width: 5, height: 3, borderRadius: 2, backgroundColor: 'transparent' },
  activeMarkVisible: { width: 18, backgroundColor: colors.primary },
  unreadDot: { position: 'absolute', top: 1, right: 6, width: 8, height: 8, borderRadius: 4, backgroundColor: colors.danger, borderWidth: 1.5, borderColor: colors.white },
  label: { fontSize: 10, maxWidth: 72, textAlign: 'center', letterSpacing: 0.05 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', height: 67, gap: 1 },
  createButton: { width: 47, height: 47, borderRadius: 17, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', shadowColor: colors.primary, shadowOpacity: 0.26, shadowRadius: 9, shadowOffset: { width: 0, height: 4 }, elevation: 5, marginTop: -11, borderWidth: 3, borderColor: colors.white },
  createLabel: { fontSize: 10, color: colors.muted, fontFamily: fonts.semibold },
});
