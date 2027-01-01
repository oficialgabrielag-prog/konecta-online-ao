import React, { useEffect, useMemo, useState } from 'react';
import { DeviceEventEmitter, Pressable, StyleSheet, View } from 'react-native';
import { Text } from './src/components/native/NativeTypography';
import { Search, MessageCircle, Menu, ArrowLeft, Bell } from 'lucide-react-native';
import { triggerNativeHaptic } from './src/settings/nativePreferences';
import { fonts, theme } from './src/theme/theme';
import { KONECTA_COLORS, KONECTA_RADII, KONECTA_SPACING } from './src/design-system/tokens';

const BLUE = KONECTA_COLORS.primary;
const LINE = KONECTA_COLORS.border;
const HEADER_ICONS = { search: Search, messages: MessageCircle, notifications: Bell };

function tapFeedback() {
  triggerNativeHaptic();
}

export default function NativeHeader({
  unreadNotifications = 0,
  unreadMessages = 0,
  onHome,
  onSearch,
  onMenu,
  onHighlights,
  onVideos,
  onMessages,
  onNotifications,
  onBooks,
  fullScreen = false,
  screenTitle = 'KONECTA',
  onBack,
}) {
  const [themeMode, setThemeMode] = useState('light');
  useEffect(() => { const sub = DeviceEventEmitter.addListener('konecta:theme-change', event => setThemeMode(event?.mode === 'dark' ? 'dark' : 'light')); return () => sub.remove(); }, []);
  const styles = useMemo(() => createHeaderStyles(), [themeMode]);
  const Action = ({ name, label, onPress, badge = 0 }) => (
    <Pressable
      onPress={() => { tapFeedback(); onPress?.(); }}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !onPress }}
      disabled={!onPress}
      android_ripple={{ color: '#E8F0FC', borderless: true }}
      style={({ pressed }) => [styles.action, pressed && styles.actionPressed]}
      hitSlop={2}
    >
      <View style={styles.iconWrap}>
        {(() => { const Icon = HEADER_ICONS[name] || Bell; return <Icon size={25} color={BLUE} strokeWidth={2.1}/>; })()}
        {badge > 0 ? (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{badge > 99 ? '99+' : badge > 9 ? '9+' : badge}</Text>
          </View>
        ) : null}
      </View>
    </Pressable>
  );

  if (fullScreen) {
    return (
      <View style={styles.screenContainer}>
        <Pressable onPress={() => { tapFeedback(); onBack?.(); }} accessibilityRole="button" accessibilityLabel="Voltar" style={styles.screenBack} hitSlop={5}>
          <ArrowLeft size={23} color={BLUE} strokeWidth={2.1}/>
        </Pressable>
        <Text numberOfLines={1} style={styles.screenTitle}>{screenTitle}</Text>
        <View style={styles.screenSpacer} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.toolbar}>
        <Pressable onPress={() => { tapFeedback(); onHome?.(); }} accessibilityRole="button" accessibilityLabel="Início KONECTA" style={styles.brand} hitSlop={4}>
          <View style={styles.brandMark}><Text style={styles.brandMarkText}>K</Text></View>
        </Pressable>
        <View style={styles.actions}>
          <Action name="search" label="Pesquisar" onPress={onSearch} />
          <Action name="notifications" label="Notificações" onPress={onNotifications} badge={unreadNotifications} />
          <Action name="messages" label="Mensagens" onPress={onMessages} badge={unreadMessages} />
          <Pressable onPress={() => { tapFeedback(); onMenu?.(); }} accessibilityRole="button" accessibilityLabel="Abrir menu" style={styles.menuButton} hitSlop={4}>
            <Menu size={26} color={theme.colors.text} strokeWidth={2}/>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const createHeaderStyles = () => StyleSheet.create({
  screenContainer: { minHeight: 54, flexDirection: 'row', alignItems: 'center', paddingHorizontal: KONECTA_SPACING.md, backgroundColor: theme.colors.surface, borderBottomWidth: 0, borderBottomColor: 'transparent', zIndex: 30 },
  screenBack: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', borderRadius: KONECTA_RADII.md, backgroundColor: theme.colors.primarySoft },
  screenTitle: { flex: 1, marginLeft: KONECTA_SPACING.md, color: BLUE, fontFamily: fonts.bold, fontSize: 16 },
  screenSpacer: { width: 40 },
  container: { width: '100%', backgroundColor: theme.colors.surface, borderBottomWidth: 0, borderBottomColor: 'transparent', zIndex: 30 },
  toolbar: { minHeight: 70, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: KONECTA_SPACING.md },
  brand: { flexDirection: 'row', alignItems: 'center', flexShrink: 0, paddingVertical: KONECTA_SPACING.xs, paddingRight: KONECTA_SPACING.sm },
  brandMark: { width: 40, height: 40, borderRadius: 13, backgroundColor: BLUE, alignItems: 'center', justifyContent: 'center', shadowColor: BLUE, shadowOpacity: 0.16, shadowRadius: 5, shadowOffset: { width: 0, height: 2 }, elevation: 2 },
  brandMarkText: { color: theme.colors.white, fontFamily: fonts.extrabold, fontSize: 24, lineHeight: 29 },
  actions: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', minWidth: 0, gap: KONECTA_SPACING.xs, marginLeft: KONECTA_SPACING.xs },
  action: { width: 42, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: KONECTA_RADII.md },
  actionPressed: { backgroundColor: theme.colors.primarySoft },
  iconWrap: { width: 42, height: 42, borderRadius: KONECTA_RADII.md, alignItems: 'center', justifyContent: 'center', position: 'relative' },
  menuButton: { width: 40, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: KONECTA_RADII.md, marginLeft: 1 },
  badge: { position: 'absolute', top: -2, right: -4, minWidth: 15, height: 15, paddingHorizontal: 3, borderRadius: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.colors.danger, borderWidth: 1.5, borderColor: theme.colors.white },
  badgeText: { color: theme.colors.white, fontSize: 8, fontFamily: fonts.bold },
});
