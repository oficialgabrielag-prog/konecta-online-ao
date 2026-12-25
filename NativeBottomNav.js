import React, { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { Home, Plus, UserRound, Play, Star } from 'lucide-react-native';
import { fonts, theme } from './src/theme/theme';

const { colors } = theme;
const NAV_ICONS = { home: Home, videos: Play, highlights: Star, profile: UserRound };
const left = [
  { id: 'home', label: 'Início', icon: 'home' },
  { id: 'videos', label: 'Vídeos', icon: 'videos' },
];
const right = [
  { id: 'highlights', label: 'Destaques', icon: 'highlights' },
  { id: 'profile', label: 'Perfil', icon: 'profile', requiresAuth: true },
];

function NavTab({ item, active, color, unread, onPress }) {
  const scale = useSharedValue(active ? 1 : 0.94);
  useEffect(() => {
    scale.value = withSpring(active ? 1 : 0.94, { damping: 15, stiffness: 190, mass: 0.65 });
  }, [active, scale]);
  const animatedIconStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <Pressable style={styles.tab} onPress={onPress} accessibilityRole="button" accessibilityLabel={item.label} accessibilityState={{ selected: active }} hitSlop={4}>
      <Animated.View style={[styles.iconPill, active && styles.iconPillActive, animatedIconStyle]}>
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
        active={active && !dark}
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
            <Plus size={23} color={colors.white} strokeWidth={2.3}/>
          </Pressable>
          <Text style={[styles.createLabel, dark && styles.createLabelDark]}>Criar</Text>
        </View>
        {right.map(renderTab)}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: colors.surface, borderTopLeftRadius: 0, borderTopRightRadius: 0, borderTopWidth: 1, borderTopColor: '#E5EDFA', shadowColor: '#18365F', shadowOpacity: 0.10, shadowRadius: 18, shadowOffset: { width: 0, height: -5 }, elevation: 14 },
  containerDark: { backgroundColor: '#05070B', borderTopLeftRadius: 0, borderTopRightRadius: 0, borderTopColor: 'rgba(255,255,255,0.13)', shadowOpacity: 0, elevation: 0 },
  createButtonDark: { width: 42, height: 42, borderRadius: 14, backgroundColor: '#0866FF', marginTop: -8, shadowOpacity: 0.34, shadowRadius: 12, elevation: 8 },
  createLabelDark: { color: '#D7DEEA' },
  row: { height: 54, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8 },
  tab: { flex: 1, minWidth: 0, height: 52, alignItems: 'center', justifyContent: 'center', gap: 1 },
  iconPill: { width: 38, height: 32, borderRadius: 12, alignItems: 'center', justifyContent: 'center', position: 'relative' },
  iconPillActive: { backgroundColor: '#EAF2FF' },
  activeMark: { width: 5, height: 3, borderRadius: 2, backgroundColor: 'transparent', marginTop: 1 },
  activeMarkVisible: { width: 18, backgroundColor: colors.primary },
  unreadDot: { position: 'absolute', top: 0, right: 5, width: 8, height: 8, borderRadius: 4, backgroundColor: colors.danger, borderWidth: 1.5, borderColor: colors.white },
  tabLabel: { fontSize: 9, lineHeight: 11, fontWeight: '600', maxWidth: 76, textAlign: 'center' },
  label: { fontSize: 11, maxWidth: 76, textAlign: 'center', letterSpacing: 0.05 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', height: 52, gap: 0 },
  createButton: { width: 42, height: 42, borderRadius: 14, backgroundColor: '#0866FF', alignItems: 'center', justifyContent: 'center', shadowColor: '#0866FF', shadowOpacity: 0.28, shadowRadius: 12, shadowOffset: { width: 0, height: 5 }, elevation: 7, marginTop: -8 },
  createLabel: { fontSize: 11, color: colors.muted, fontFamily: fonts.semibold },
});
