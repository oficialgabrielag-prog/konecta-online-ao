import React, { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { Home, Plus, UserRound, Play, Star } from 'lucide-react-native';
import { fonts, theme } from './src/theme/theme';
import { KONECTA_COLORS, KONECTA_RADII, KONECTA_SPACING } from './src/design-system/tokens';

const { colors } = theme;
const BLUE = KONECTA_COLORS.primary;
const NAV_ICONS = { home: Home, videos: Play, highlights: Star, profile: UserRound };
const left = [
  { id: 'home', label: 'Início', icon: 'home' },
  { id: 'videos', label: 'Vídeos', icon: 'videos' },
];
const right = [
  { id: 'highlights', label: 'Destaques', icon: 'highlights' },
  { id: 'profile', label: 'Perfil', icon: 'profile', requiresAuth: true },
];

function NavTab({ item, active, color, unread, onPress, dark = false }) {
  const scale = useSharedValue(active ? 1 : 0.94);
  useEffect(() => {
    scale.value = withSpring(active ? 1 : 0.94, { damping: 15, stiffness: 190, mass: 0.65 });
  }, [active, scale]);
  const animatedIconStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <Pressable style={styles.tab} onPress={onPress} accessibilityRole="button" accessibilityLabel={item.label} accessibilityState={{ selected: active }} hitSlop={4}>
      <Animated.View style={[styles.iconPill, active && (dark ? styles.iconPillActiveDark : styles.iconPillActive), animatedIconStyle]}>
        {(() => { const Icon = NAV_ICONS[item.id] || Home; return <Icon size={22} color={color} strokeWidth={2.1}/>; })()}
        {item.id === 'home' && unread > 0 ? <View style={styles.unreadDot} /> : null}
      </Animated.View>
      <View style={[styles.activeMark, active && styles.activeMarkVisible]} />
      <Text style={[styles.tabLabel, { color }]}>{item.label}</Text>
    </Pressable>
  );
}

export default function NativeBottomNav({ current, user, unread = 0, onSelect, onOpenAuth, onOpenCreateMenu, dark = false }) {
  const insets = useSafeAreaInsets();
  const triggerHaptic = () => Haptics.selectionAsync().catch(() => {});
  const renderTab = item => {
    const active = current === item.id;
    const color = dark ? (active ? '#FFFFFF' : '#AEB8C9') : (active ? colors.primary : colors.textSubtle);
    return (
      <NavTab
        key={item.id}
        item={item}
        active={active}
        dark={dark}
        color={color}
        unread={unread}
        onPress={() => {
          triggerHaptic();
          if (item.requiresAuth && !user) return onOpenAuth?.();
          onSelect?.(item.id);
        }}
      />
    );
  };

  return (
    <View style={[styles.container, dark && styles.containerDark, { paddingBottom: Math.max(insets.bottom, 7) }]}>
      <View style={styles.row}>
        {left.map(renderTab)}
        <View style={styles.center}>
          <Pressable
            onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {}); onOpenCreateMenu?.(); }}
            style={[styles.createButton, dark && styles.createButtonDark]}
            accessibilityRole="button"
            accessibilityLabel="Criar publicação"
          >
            <Plus size={23} color={KONECTA_COLORS.white} strokeWidth={2.3}/>
          </Pressable>
          <Text style={[styles.createLabel, dark && styles.createLabelDark]}>Criar</Text>
        </View>
        {right.map(renderTab)}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: KONECTA_COLORS.surface, borderTopLeftRadius: 0, borderTopRightRadius: 0, borderTopWidth: 1, borderTopColor: KONECTA_COLORS.border, shadowColor: '#18365F', shadowOpacity: 0.08, shadowRadius: 14, shadowOffset: { width: 0, height: -4 }, elevation: 10 },
  containerDark: { backgroundColor: '#05070B', borderTopLeftRadius: 0, borderTopRightRadius: 0, borderTopColor: 'rgba(255,255,255,0.13)', shadowOpacity: 0, elevation: 0 },
  createButtonDark: { width: 40, height: 40, borderRadius: 13, backgroundColor: BLUE, marginTop: -6, shadowOpacity: 0.34, shadowRadius: 12, elevation: 8 },
  createLabelDark: { color: '#D7DEEA' },
  row: { height: 52, flexDirection: 'row', alignItems: 'center', paddingHorizontal: KONECTA_SPACING.xs },
  tab: { flex: 1, minWidth: 0, height: 50, alignItems: 'center', justifyContent: 'center', gap: 0 },
  iconPill: { width: 36, height: 29, borderRadius: KONECTA_RADII.md, alignItems: 'center', justifyContent: 'center', position: 'relative' },
  iconPillActive: { backgroundColor: KONECTA_COLORS.primarySoft },
  iconPillActiveDark: { backgroundColor: 'rgba(8,102,255,0.28)' },
  activeMark: { width: 5, height: 3, borderRadius: 2, backgroundColor: 'transparent', marginTop: 1 },
  activeMarkVisible: { width: 18, backgroundColor: colors.primary },
  unreadDot: { position: 'absolute', top: 0, right: 5, width: 8, height: 8, borderRadius: 4, backgroundColor: colors.danger, borderWidth: 1.5, borderColor: colors.white },
  tabLabel: { fontSize: 9, lineHeight: 10, fontWeight: '600', maxWidth: 76, textAlign: 'center' },
  label: { fontSize: 11, maxWidth: 76, textAlign: 'center', letterSpacing: 0.05 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', height: 50, gap: 0 },
  createButton: { width: 40, height: 40, borderRadius: 13, backgroundColor: BLUE, alignItems: 'center', justifyContent: 'center', shadowColor: BLUE, shadowOpacity: 0.24, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 6, marginTop: -6 },
  createLabel: { fontSize: 10, color: colors.muted, fontFamily: fonts.semibold },
});
