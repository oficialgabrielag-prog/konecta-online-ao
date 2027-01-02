import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, DeviceEventEmitter, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { triggerNativeHaptic } from './src/settings/nativePreferences';
import { Home, Plus, UserRound, PlayCircle, Star } from 'lucide-react-native';
import { KONECTA_COLORS } from './src/design-system/tokens';
import { getNativeLanguage, translateNativeText } from './src/i18n/nativeI18n';

const BLUE = KONECTA_COLORS.primary;
const NAV_ITEMS = [
  { id: 'home', label: 'Início', icon: Home },
  { id: 'videos', label: 'Vídeos', icon: PlayCircle },
  { id: 'create', label: 'Criar', icon: Plus },
  { id: 'highlights', label: 'Destaques', icon: Star },
  { id: 'profile', label: 'Perfil', icon: UserRound, requiresAuth: true }
];

function AnimatedNavIcon({ children, selected }) {
  const scale = useRef(new Animated.Value(1)).current;
  const [reduceMotion, setReduceMotion] = useState(false);
  useEffect(() => {
    let active = true;
    const updatePreference = value => { if (active) setReduceMotion(Boolean(value)); };
    if (typeof AccessibilityInfo.isReduceMotionEnabled === 'function') {
      AccessibilityInfo.isReduceMotionEnabled().then(updatePreference).catch(() => {});
    }
    const subscription = AccessibilityInfo.addEventListener?.('reduceMotionChanged', updatePreference);
    return () => { active = false; subscription?.remove?.(); };
  }, []);
  useEffect(() => {
    scale.stopAnimation();
    if (reduceMotion) { scale.setValue(1); return undefined; }
    const animation = Animated.sequence([
      Animated.spring(scale, { toValue: selected ? 1.12 : 1, friction: 5, tension: 170, useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1, friction: 6, tension: 170, useNativeDriver: true }),
    ]);
    animation.start();
    return () => animation.stop();
  }, [selected, reduceMotion, scale]);
  return <Animated.View style={{ transform: [{ scale }] }}>{children}</Animated.View>;
}

export default function NativeBottomNav({ current, user, unread = 0, onSelect, onOpenAuth, onOpenCreateMenu, dark = false, videoOverlay = false, vibrationEnabled = true }) {
  const insets = useSafeAreaInsets();
  const [language, setLanguage] = useState(getNativeLanguage());
  useEffect(() => {
    const subscription = DeviceEventEmitter.addListener('konecta:language-change', next => setLanguage(next || 'pt'));
    return () => subscription.remove();
  }, []);
  return (
    <View style={[styles.container, dark && styles.containerDark, videoOverlay && styles.containerVideoOverlay, { paddingBottom: Math.max(insets.bottom, 8) }]}>
      <View style={[styles.row, videoOverlay && styles.rowVideoOverlay]}>
        {NAV_ITEMS.map(item => {
          const selected = current === item.id;
          const Icon = item.icon;
          const create = item.id === 'create';
          return (
            <Pressable
              key={item.id}
              onPress={() => {
                if (vibrationEnabled) triggerNativeHaptic();
                if (create) return onOpenCreateMenu?.();
                if (item.requiresAuth && !user) return onOpenAuth?.();
                onSelect?.(item.id);
              }}
              style={({ pressed }) => [styles.tab, videoOverlay && styles.rowVideoOverlayTab, pressed && styles.tabPressed]}
              accessibilityRole="button"
              accessibilityLabel={translateNativeText(item.label, language)}
              accessibilityState={{ selected }}
              hitSlop={6}
            >
              <View style={[styles.iconWrap, create && styles.createButton, videoOverlay && create && styles.createButtonVideoOverlay]}>
                <AnimatedNavIcon selected={selected && !create}>
                {videoOverlay && create ? (
                  <>
                    <View style={styles.createShadowPink}/>
                    <View style={styles.createShadowCyan}/>
                    <View style={styles.createFace}>
                      <Icon size={30} color={BLUE} strokeWidth={2.6}/>
                    </View>
                  </>
                ) : (
                  <Icon
                    size={videoOverlay ? 34 : create ? 31 : item.id === 'videos' ? 29 : 27}
                    color={create ? '#FFFFFF' : videoOverlay ? '#FFFFFF' : dark ? (item.id === 'home' ? BLUE : '#E5E7EB') : selected ? BLUE : '#303744'}
                    fill={create ? 'none' : (item.id === 'home' && (selected || dark || videoOverlay) ? '#FFFFFF' : (item.id === 'highlights' && dark ? '#E5E7EB' : 'none'))}
                    strokeWidth={item.id === 'home' && (selected || dark || videoOverlay) ? 2.7 : item.id === 'videos' ? 2.1 : 2.0}
                  />
                )}
                </AnimatedNavIcon>
                {item.id === 'home' && !videoOverlay && unread > 0 ? <View style={styles.unreadDot}/> : null}
              </View>
              {videoOverlay && !create ? <Text numberOfLines={1} style={styles.videoOverlayLabel}>{translateNativeText(item.label, language)}</Text> : null}
              {videoOverlay && item.id === 'home' && selected ? <View style={styles.videoOverlayActiveMark}/> : null}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    borderTopWidth: 0,
    borderTopColor: 'transparent',
    shadowColor: '#101828',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: -3 },
    elevation: 12
  },
  containerVideoOverlay: { backgroundColor: 'transparent', borderTopWidth: 0, borderTopColor: 'transparent', shadowOpacity: 0, elevation: 0 },
  containerDark: {
    backgroundColor: '#05070B',
    borderTopColor: 'transparent',
    borderTopWidth: 0,
    shadowOpacity: 0,
    elevation: 0
  },
  rowVideoOverlay: { height: 78, paddingHorizontal: 1 },
  row: {
    height: 62,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 9
  },
  tab: { flex: 1, height: 62, alignItems: 'center', justifyContent: 'center' },
  rowVideoOverlayTab: { height: 78 },
  tabPressed: { opacity: 0.78, transform: [{ scale: 0.96 }] },
  videoOverlayLabel: { marginTop: 0, fontSize: 14, lineHeight: 18, fontWeight: '700', color: '#FFFFFF' },
  videoOverlayActiveMark: { position: 'absolute', bottom: 7, width: 22, height: 3, borderRadius: 2, backgroundColor: '#FFFFFF' },
  iconWrap: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center', position: 'relative' },
  createButtonVideoOverlay: { width: 64, height: 48, borderRadius: 10, marginTop: -8, backgroundColor: 'transparent', shadowOpacity: 0, elevation: 0 },
  createShadowPink: { position: 'absolute', top: 0, left: 3, right: 0, bottom: 0, borderRadius: 11, backgroundColor: '#FE2C55' },
  createShadowCyan: { position: 'absolute', top: 0, left: 0, right: 3, bottom: 0, borderRadius: 11, backgroundColor: '#25F4EE' },
  createFace: { position: 'absolute', top: 0, left: 3, right: 3, bottom: 0, borderRadius: 11, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  createButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: BLUE,
    shadowColor: BLUE,
    shadowOpacity: 0.32,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8
  },
  unreadDot: {
    position: 'absolute',
    top: 5,
    right: 7,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#F32655',
    borderWidth: 1.5,
    borderColor: '#FFFFFF'
  }
});
