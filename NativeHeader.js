import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import KonectaIcon from './NativeIcon';
import { fonts } from './src/theme/theme';

const BLUE = '#1877F2';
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
  onSearch,
  fullScreen = false,
  screenTitle = 'KONECTA',
  onBack,
}) {
  const Action = ({ name, label, onPress, badge = 0 }) => (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={styles.item} hitSlop={5}>
      <View style={styles.iconWrap}>
        <KonectaIcon name={name} size={23} color={BLUE} />
        {badge > 0 ? <View style={styles.badge}><Text style={styles.badgeText}>{badge > 99 ? '99+' : badge > 9 ? '9+' : badge}</Text></View> : null}
      </View>
      <Text numberOfLines={1} style={styles.label}>{label}</Text>
    </Pressable>
  );

  if (fullScreen) {
    return (
      <View style={styles.screenContainer}>
        <Pressable onPress={onBack} accessibilityRole="button" accessibilityLabel="Voltar" style={styles.screenBack}>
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
        <Pressable onPress={onHome} accessibilityRole="button" accessibilityLabel="Início KONECTA" style={styles.brand}>
          <View style={styles.brandMark}><Text style={styles.brandMarkText}>K</Text></View>
          <Text style={styles.logo}>KONECTA</Text>
          <View style={styles.otaTestBadge}><Text style={styles.otaTestBadgeText}>OTA TESTE</Text></View>
        </Pressable>
        <Pressable onPress={onMenu} accessibilityRole="button" accessibilityLabel="Abrir menu" style={styles.menuButton} hitSlop={8}>
          <KonectaIcon name="menu" size={27} color={BLUE} />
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
  screenContainer: { minHeight: 54, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: LINE, elevation: 1, zIndex: 30 },
  screenBack: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 22, backgroundColor: '#EAF3FF' },
  screenTitle: { flex: 1, marginLeft: 10, color: BLUE, fontFamily: fonts.extrabold, fontSize: 17 },
  screenSpacer: { width: 44 },
  container: { width: '100%', backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: LINE, elevation: 2, zIndex: 30 },
  topRow: { minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 15, paddingTop: 3 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  brandMark: { width: 30, height: 30, borderRadius: 9, backgroundColor: BLUE, alignItems: 'center', justifyContent: 'center' },
  brandMarkText: { color: '#FFFFFF', fontFamily: fonts.extrabold, fontSize: 19, lineHeight: 23 },
  logo: { color: BLUE, fontFamily: fonts.extrabold, fontSize: 20, letterSpacing: 0.1 },
  otaTestBadge: { paddingHorizontal: 6, paddingVertical: 3, borderRadius: 6, backgroundColor: '#EAF3FF', borderWidth: 1, borderColor: '#C8DFFF' },
  otaTestBadgeText: { color: BLUE, fontFamily: fonts.bold, fontSize: 8, letterSpacing: 0.3 },
  menuButton: { width: 44, height: 42, alignItems: 'center', justifyContent: 'center', borderRadius: 11 },
  bottomRow: { minHeight: 62, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', paddingHorizontal: 4, paddingBottom: 3 },
  item: { flex: 1, minWidth: 0, minHeight: 56, alignItems: 'center', justifyContent: 'center', gap: 3 },
  iconWrap: { width: 34, height: 32, borderRadius: 16, backgroundColor: '#F0F2F5', alignItems: 'center', justifyContent: 'center', position: 'relative' },
  label: { color: '#65676B', fontFamily: fonts.medium, fontSize: 10, textAlign: 'center', letterSpacing: 0 },
  badge: { position: 'absolute', top: -4, right: -8, minWidth: 15, height: 15, paddingHorizontal: 3, borderRadius: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: '#E53935', borderWidth: 1, borderColor: '#FFFFFF' },
  badgeText: { color: '#FFFFFF', fontSize: 8, fontFamily: fonts.bold },
});
