import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import KonectaIcon from './NativeIcon';
import { fonts, theme } from './src/theme/theme';

const { colors } = theme;

export default function NativeHeader({ menuActive = false, unreadNotifications = 0, unreadMessages = 0, onHome, onMenu, onHighlights, onVideos, onMessages, onNotifications, onSearch }) {
  const shortcuts = [
    { key: 'communities', icon: 'groups', label: 'Comunidades', action: onCommunities },
    { key: 'highlights', icon: 'star', label: 'Destaques', action: onHighlights },
    { key: 'videos', icon: 'videos', label: 'Vídeos', action: onVideos },
    { key: 'messages', icon: 'messages', label: 'Mensagens', action: onMessages, badge: unreadMessages },
    { key: 'notifications', icon: 'notifications', label: 'Notificações', action: onNotifications, badge: unreadNotifications },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <Pressable onPress={onHome} accessibilityRole="button" accessibilityLabel="Início" style={styles.brand}>
          <View style={styles.brandMark}><Text style={styles.brandMarkText}>K</Text></View>
          <View style={styles.brandCopy}>
            <Text style={styles.logo}>KONECTA</Text>
            <Text style={styles.tagline}>Ideias que unem. Pessoas que realizam.</Text>
          </View>
        </Pressable>
        <View style={styles.topActions}>
          <Pressable onPress={onSearch} accessibilityRole="button" accessibilityLabel="Pesquisar" style={styles.actionButton}>
            <KonectaIcon name="search" size={23} color={colors.white} />
          </Pressable>
          <Pressable onPress={onMenu} accessibilityRole="button" accessibilityLabel="Abrir menu" style={[styles.actionButton, menuActive && styles.activeButton]}>
            <KonectaIcon name="menu" size={25} color={colors.white} />
          </Pressable>
        </View>
      </View>
      <View style={styles.shortcutRow}>
        {shortcuts.map(item => (
          <Pressable key={item.key} onPress={item.action} accessibilityRole="button" accessibilityLabel={item.label} style={styles.shortcut}>
            <View style={styles.shortcutIconWrap}>
              <KonectaIcon name={item.icon} size={23} color={item.key === 'highlights' ? colors.gold : colors.primary} />
              {item.badge > 0 ? <View style={styles.badge}><Text style={styles.badgeText}>{item.badge > 9 ? '9+' : item.badge}</Text></View> : null}
            </View>
            <Text numberOfLines={1} style={styles.shortcutLabel}>{item.label}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: colors.navy, borderBottomWidth: 1, borderBottomColor: colors.border },
  topRow: { minHeight: 76, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 14 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1, minWidth: 0 },
  brandMark: { width: 46, height: 46, borderRadius: 23, backgroundColor: colors.primary, borderWidth: 1.5, borderColor: '#77A9FF', alignItems: 'center', justifyContent: 'center' },
  brandMarkText: { color: colors.gold, fontFamily: fonts.extrabold, fontSize: 29, lineHeight: 34 },
  brandCopy: { flex: 1, minWidth: 0 },
  logo: { color: colors.white, fontFamily: fonts.extrabold, fontSize: 21, letterSpacing: 0.5 },
  tagline: { color: '#E4ECFA', fontFamily: fonts.medium, fontSize: 9, marginTop: 2 },
  topActions: { flexDirection: 'row', alignItems: 'center', gap: 3, marginLeft: 5 },
  actionButton: { width: 42, height: 44, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  activeButton: { backgroundColor: 'rgba(255,255,255,0.13)' },
  shortcutRow: { minHeight: 72, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', paddingHorizontal: 6, paddingBottom: 8, gap: 5 },
  shortcut: { flex: 1, minWidth: 0, minHeight: 62, alignItems: 'center', justifyContent: 'center', gap: 4, borderRadius: 15, backgroundColor: '#F3F7FF', paddingHorizontal: 2, paddingVertical: 7 },
  shortcutIconWrap: { width: 34, height: 30, alignItems: 'center', justifyContent: 'center', position: 'relative' },
  shortcutLabel: { fontSize: 8.8, color: colors.navy, fontFamily: fonts.bold, textAlign: 'center' },
  badge: { position: 'absolute', top: -3, right: -4, minWidth: 16, height: 16, paddingHorizontal: 3, borderRadius: 9, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.danger, borderWidth: 1, borderColor: '#F3F7FF' },
  badgeText: { color: colors.white, fontSize: 9, fontFamily: fonts.bold },
});