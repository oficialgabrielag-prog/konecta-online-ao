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

function NavTab({ item, active, color, unread, onPress }) {
  const scale = useRef(new Animated.Value(active ? 1.05 : 1)).current;
  useEffect(() => {
    Animated.spring(scale, {
      toValue: active ? 1.05 : 1,
      speed: 22,
      bounciness: 5,
      useNativeDriver: true,
    }).start();
  }, [active, scale]);

  return (
    <Pressable style={styles.tab} onPress={onPress} accessibilityRole="button" accessibilityLabel={item.label} accessibilityState={{ selected: active }} hitSlop={4}>
      <Animated.View style={[styles.iconPill, active && styles.iconPillActive, { transform: [{ scale }] }]}>
        <KonectaIcon name={item.icon} size={22} color={color} />
        {item.id === 'home' && unread > 0 ? <View style={styles.unreadDot} /> : null}
      </Animated.View>
      <Text numberOfLines={1} style={[styles.label, { color, fontFamily: active ? fonts.bold : fonts.medium }]}>{item.label}</Text>
      <View style={[styles.activeMark, active && styles.activeMarkVisible]} />
    </Pressable>
  );
}

export default function NativeBottomNav({ current, user, unread = 0, onSelect, onOpenAuth, onOpenCreateMenu }) {
  const insets = useSafeAreaInsets();
  const renderTab = item => {
    const active = current === item.id;
    const color = active ? colors.primary : colors.textSubtle;
    return (
      <NavTab
        key={item.id}
        item={item}
        active={active}
        color={color}
        unread={unread}
        onPress={() => {
          if (item.requiresAuth && !user) return onOpenAuth?.();
          onSelect?.(item.id);
        }}
      />
    );
  };

  return (
    <View style={[styles.container, { paddingBottom: Math.max(insets.bottom, 6) }]}>
      <View style={styles.topHairline} />
      <View style={styles.row}>
        {left.map(renderTab)}
        <View style={styles.center}>
          <Pressable onPress={onOpenCreateMenu} style={styles.createButton} accessibilityRole="button" accessibilityLabel="Criar publicação">
            <KonectaIcon name="create" size={25} color={colors.white} />
          </Pressable>
          <Text style={styles.createLabel}>Criar</Text>
        </View>
        {right.map(renderTab)}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: colors.surface },
  topHairline: { height: 1, backgroundColor: colors.border },
  row: { height: 72, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 5 },
  tab: { flex: 1, minWidth: 0, height: 66, alignItems: 'center', justifyContent: 'center', gap: 2 },
  iconPill: { minWidth: 42, height: 34, paddingHorizontal: 10, borderRadius: 17, alignItems: 'center', justifyContent: 'center', position: 'relative' },
  iconPillActive: { backgroundColor: colors.primarySoft },
  activeMark: { width: 5, height: 3, borderRadius: 2, backgroundColor: 'transparent' },
  activeMarkVisible: { width: 17, backgroundColor: colors.primary },
  unreadDot: { position: 'absolute', top: 1, right: 5, width: 8, height: 8, borderRadius: 4, backgroundColor: colors.danger, borderWidth: 1.5, borderColor: colors.white },
  label: { fontSize: 10.5, maxWidth: 72, textAlign: 'center', letterSpacing: 0.1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', height: 72, gap: 1 },
  createButton: { width: 52, height: 52, borderRadius: 26, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', shadowColor: colors.primary, shadowOpacity: 0.25, shadowRadius: 9, shadowOffset: { width: 0, height: 3 }, elevation: 5, marginTop: -15 },
  createLabel: { fontSize: 10.5, color: colors.primaryDark, fontFamily: fonts.bold },
});
