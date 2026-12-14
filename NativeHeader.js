import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import KonectaIcon from './NativeIcon';
import { fonts } from './src/theme/theme';

const BLUE = '#1877F2';
const LINE = '#E4E6EB';

export default function NativeHeader({
  unreadNotifications = 0, unreadMessages = 0, onHome, onMenu, onHighlights,
  onVideos, onMessages, onNotifications, onSearch, fullScreen = false,
  screenTitle = 'KONECTA', onBack,
}) {
  const Action = ({ name, label, onPress, badge = 0 }) => (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label}
      style={({ pressed }) => [styles.item, pressed && styles.itemPressed]} hitSlop={5}>
      <View style={styles.iconWrap}>
        <KonectaIcon name={name} size={21} color={BLUE} />
        {badge > 0 ? <View style={styles.badge}><Text style={styles.badgeText}>{badge > 99 ? '99+' : badge > 9 ? '9+' : badge}</Text></View> : null}
      </View>
      <Text numberOfLines={1} style={styles.label}>{label}</Text>
    </Pressable>
  );
  if (fullScreen) {
    return (
      <View style={styles.screenContainer}>
        <Pressable onPress={onBack} accessibilityRole="button" accessibilityLabel="Voltar"
          style={({ pressed }) => [styles.screenBack, pressed && styles.itemPressed]}>
          <KonectaIcon name="back" size={22} color={BLUE} />
        </Pressable>
        <Text numberOfLines={1} style={styles.screenTitle}>{screenTitle}</Text>
        <View style={styles.screenSpacer} />
      </View>
    );
  }
  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <Pressable onPress={onHome} accessibilityRole="button" accessibilityLabel="Início KONECTA"
          style={({ pressed }) => [styles.brand, pressed && { opacity: 0.78 }]}>
          <View style={styles.brandMark}><Text style={styles.brandMarkText}>K</Text></View>
          <Text style={styles.logo}>KONECTA</Text>
        </Pressable>
        <Pressable onPress={onMenu} accessibilityRole="button" accessibilityLabel="Abrir menu"
          style={({ pressed }) => [styles.menuButton, pressed && styles.itemPressed]} hitSlop={8}>
          <KonectaIcon name="menu" size={25} color={BLUE} />
        </Pressable>
      </View>
      <View style={styles.bottomRow}>
        <Action name="star" label="Destaque" onPress={onHighlights} />
        <Action name="videos" label="Vídeos" onPress={onVideos} />
        <Action name="messages" label="Mensagens" onPress={onMessages} badge={unreadMessages} />
        <Action name="notifications" label="Notificações" onPress={onNotifications} badge={unreadNotifications} />
        <Action name="search" label="Pesquisa" onPress={onSearch} />
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  screenContainer: { minHeight: 56, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 13, backgroundColor: '#FFFFFF', borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: LINE, elevation: 1, zIndex: 30 },
  screenBack: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center', borderRadius: 14, backgroundColor: '#EAF3FF' },
  screenTitle: { flex: 1, marginLeft: 11, color: BLUE, fontFamily: fonts.bold, fontSize: 17, letterSpacing: -0.25 },
  screenSpacer: { width: 42 },
  container: { width: '100%', backgroundColor: '#FFFFFF', borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: LINE, elevation: 2, zIndex: 30 },
  topRow: { minHeight: 50, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 15, paddingTop: 3 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  brandMark: { width: 32, height: 32, borderRadius: 10, backgroundColor: BLUE, alignItems: 'center', justifyContent: 'center', shadowColor: BLUE, shadowOpacity: 0.18, shadowRadius: 5, shadowOffset: { width: 0, height: 2 }, elevation: 2 },
  brandMarkText: { color: '#FFFFFF', fontFamily: fonts.extrabold, fontSize: 20, lineHeight: 24 },
  logo: { color: BLUE, fontFamily: fonts.extrabold, fontSize: 20, letterSpacing: 0.25 },
  menuButton: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center', borderRadius: 14, backgroundColor: '#F4F8FF' },
  bottomRow: { minHeight: 60, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', paddingHorizontal: 5, paddingBottom: 3 },
  item: { flex: 1, minWidth: 0, minHeight: 55, alignItems: 'center', justifyContent: 'center', gap: 4, borderRadius: 12 },
  itemPressed: { backgroundColor: '#F0F6FF', opacity: 0.86 },
  iconWrap: { width: 36, height: 34, borderRadius: 12, backgroundColor: '#F0F6FF', alignItems: 'center', justifyContent: 'center', position: 'relative' },
  label: { color: '#65676B', fontFamily: fonts.medium, fontSize: 9, textAlign: 'center', letterSpacing: 0.05 },
  badge: { position: 'absolute', top: -4, right: -7, minWidth: 16, height: 16, paddingHorizontal: 3, borderRadius: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: '#E53935', borderWidth: 1.5, borderColor: '#FFFFFF' },
  badgeText: { color: '#FFFFFF', fontSize: 8, fontFamily: fonts.bold },
});
