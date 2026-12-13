import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import KonectaIcon from './NativeIcon';
import { fonts, theme } from './src/theme/theme';

const { colors } = theme;

export default function NativeHeader({
  title = '',
  isMainScreen = false,
  menuActive = false,
  unreadNotifications = 0,
  unreadMessages = 0,
  onHome,
  onBack,
  onMenu,
  onHighlights,
  onVideos,
  onMessages,
  onNotifications,
  onSearch,
}) {
  const Action = ({ name, label, onPress, badge, color = colors.white }) => (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={styles.actionButton} hitSlop={6}>
      <View style={styles.iconWrap}>
        <KonectaIcon name={name} size={21} color={color} />
        {badge > 0 ? <View style={styles.badge}><Text style={styles.badgeText}>{badge > 9 ? '9+' : badge}</Text></View> : null}
      </View>
    </Pressable>
  );

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        {isMainScreen ? (
          <Pressable onPress={onHome} accessibilityRole="button" accessibilityLabel="Início" style={styles.brand}>
            <View style={styles.brandMark}><Text style={styles.brandMarkText}>K</Text></View>
            <Text style={styles.logo}>KONECTA</Text>
          </Pressable>
        ) : (
          <View style={styles.titleArea}>
            <Pressable onPress={onBack} accessibilityRole="button" accessibilityLabel="Voltar" style={styles.backButton}>
              <KonectaIcon name="back" size={22} color={colors.white} />
            </Pressable>
            <Text numberOfLines={1} style={styles.title}>{title || 'KONECTA'}</Text>
          </View>
        )}
        <View style={styles.actions}>
          <Action name="search" label="Pesquisar" onPress={onSearch} />
          <Action name="star" label="Destaques" onPress={onHighlights} color={colors.gold} />
          <Action name="videos" label="Vídeos" onPress={onVideos} />
          <Action name="messages" label="Mensagens" onPress={onMessages} badge={unreadMessages} />
          <Action name="notifications" label="Notificações" onPress={onNotifications} badge={unreadNotifications} />
          <Pressable onPress={onMenu} accessibilityRole="button" accessibilityLabel="Abrir menu" style={[styles.actionButton, menuActive && styles.activeButton]}>
            <KonectaIcon name="menu" size={23} color={colors.white} />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { height: 52, backgroundColor: colors.navy, borderBottomWidth: 1, borderBottomColor: colors.border, justifyContent: 'center' },
  row: { height: 52, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 7, flex: 1, minWidth: 0 },
  brandMark: { width: 32, height: 32, borderRadius: 11, backgroundColor: colors.primary, borderWidth: 1, borderColor: '#77A9FF', alignItems: 'center', justifyContent: 'center' },
  brandMarkText: { color: colors.gold, fontFamily: fonts.extrabold, fontSize: 21, lineHeight: 25 },
  logo: { color: colors.white, fontFamily: fonts.extrabold, fontSize: 16, letterSpacing: 0.2 },
  titleArea: { flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: 7 },
  backButton: { width: 36, height: 42, alignItems: 'center', justifyContent: 'center' },
  title: { flex: 1, color: colors.white, fontFamily: fonts.bold, fontSize: 15 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 0 },
  actionButton: { width: 36, height: 42, alignItems: 'center', justifyContent: 'center', borderRadius: 10 },
  iconWrap: { width: 30, height: 32, alignItems: 'center', justifyContent: 'center', position: 'relative' },
  activeButton: { backgroundColor: 'rgba(255,255,255,0.13)' },
  badge: { position: 'absolute', top: -2, right: -4, minWidth: 15, height: 15, paddingHorizontal: 3, borderRadius: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.danger, borderWidth: 1, borderColor: colors.navy },
  badgeText: { color: colors.white, fontSize: 8, fontFamily: fonts.bold },
});
