import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import KonectaIcon from './NativeIcon';
import { fonts } from './src/theme/theme';

const BLUE = '#4267B2';
const LINE = '#E4E6EB';

export default function NativeHeader({
  unreadNotifications = 0,
  unreadMessages = 0,
  onHome,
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
  const Action = ({ name, label, onPress, badge = 0 }) => (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !onPress }}
      disabled={!onPress}
      android_ripple={{ color: '#DCE8F8', borderless: true }}
      style={({ pressed }) => [styles.action, pressed && styles.actionPressed]}
      hitSlop={3}
    >
      <View style={styles.iconWrap}>
        <KonectaIcon name={name} size={21} color={BLUE} />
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
        <Pressable onPress={onBack} accessibilityRole="button" accessibilityLabel="Voltar" style={styles.screenBack} hitSlop={5}>
          <KonectaIcon name="back" size={22} color={BLUE} />
        </Pressable>
        <Text numberOfLines={1} style={styles.screenTitle}>{screenTitle}</Text>
        <View style={styles.screenSpacer} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.toolbar}>
        <Pressable onPress={onHome} accessibilityRole="button" accessibilityLabel="Início KONECTA" style={styles.brand} hitSlop={4}>
          <View style={styles.brandMark}><Text style={styles.brandMarkText}>K</Text></View>
          <Text style={styles.logo}>KONECTA</Text>
        </Pressable>
        <View style={styles.actions}>
          <Action name="star" label="Destaques" onPress={onHighlights} />
          <Action name="videos" label="Vídeos" onPress={onVideos} />
          <Action name="messages" label="Mensagens" onPress={onMessages} badge={unreadMessages} />
          <Action name="notifications" label="Notificações" onPress={onNotifications} badge={unreadNotifications} />
          <Action name="book" label="Biblioteca" onPress={onBooks} />
          <Pressable onPress={onMenu} accessibilityRole="button" accessibilityLabel="Abrir menu" style={styles.menuButton} hitSlop={4}>
            <KonectaIcon name="menu" size={23} color={BLUE} />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screenContainer: { minHeight: 54, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: LINE, elevation: 1, zIndex: 30 },
  screenBack: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center', borderRadius: 21, backgroundColor: '#EAF3FF' },
  screenTitle: { flex: 1, marginLeft: 10, color: BLUE, fontFamily: fonts.extrabold, fontSize: 17 },
  screenSpacer: { width: 42 },
  container: { width: '100%', backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: LINE, elevation: 3, zIndex: 30 },
  toolbar: { minHeight: 58, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 10 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 6, flexShrink: 0, paddingVertical: 6 },
  brandMark: { width: 30, height: 30, borderRadius: 10, backgroundColor: BLUE, alignItems: 'center', justifyContent: 'center' },
  brandMarkText: { color: '#FFFFFF', fontFamily: fonts.extrabold, fontSize: 19, lineHeight: 23 },
  logo: { color: BLUE, fontFamily: fonts.extrabold, fontSize: 17, letterSpacing: 0.15 },
  actions: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', minWidth: 0, gap: 1 },
  action: { width: 31, height: 42, alignItems: 'center', justifyContent: 'center', borderRadius: 13 },
  actionPressed: { backgroundColor: '#F0F5FC' },
  iconWrap: { width: 30, height: 34, borderRadius: 12, alignItems: 'center', justifyContent: 'center', position: 'relative' },
  menuButton: { width: 34, height: 42, alignItems: 'center', justifyContent: 'center', borderRadius: 12, marginLeft: 1 },
  badge: { position: 'absolute', top: -2, right: -5, minWidth: 15, height: 15, paddingHorizontal: 3, borderRadius: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: '#E53935', borderWidth: 1, borderColor: '#FFFFFF' },
  badgeText: { color: '#FFFFFF', fontSize: 8, fontFamily: fonts.bold },
});
