import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import KonectaIcon from './NativeIcon';
import { fonts, theme } from './src/theme/theme';

const { colors } = theme;

export default function NativeHeader({ menuActive = false, unreadNotifications = 0, unreadMessages = 0, onHome, onMenu, onHighlights, onVideos, onMessages, onNotifications, onSearch }) {
  const shortcuts = [
    { key: 'highlights', icon: 'star', label: 'Destaques', action: onHighlights },
    { key: 'videos', icon: 'videos', label: 'Vídeos', action: onVideos },
    { key: 'messages', icon: 'messages', label: 'Conversas', action: onMessages, badge: unreadMessages },
    { key: 'notifications', icon: 'notifications', label: 'Avisos', action: onNotifications, badge: unreadNotifications },
    { key: 'search', icon: 'search', label: 'Pesquisar', action: onSearch },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <Pressable onPress={onHome} accessibilityRole="button" accessibilityLabel="Início" style={styles.brand}>
          <View style={styles.brandMark}><Text style={styles.brandMarkText}>K</Text></View>
          <View>
            <Text style={styles.logo}>KONECTA</Text>
            <Text style={styles.tagline}>Ideias que unem. Pessoas que realizam.</Text>
          </View>
        </Pressable>
        <Pressable onPress={onMenu} accessibilityRole="button" accessibilityLabel="Abrir menu" style={[styles.menuButton, menuActive && styles.activeButton]}>
          <KonectaIcon name="menu" size={24} color={colors.navy} />
        </Pressable>
      </View>
      <View style={styles.shortcutRow}>
        {shortcuts.map(item => (
          <Pressable key={item.key} onPress={item.action} accessibilityRole="button" accessibilityLabel={item.label} style={styles.shortcut}>
            <View style={styles.shortcutIconWrap}>
              <KonectaIcon name={item.icon} size={22} color={colors.navy} />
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
  container: { backgroundColor: colors.surface, borderBottomWidth: 1, borderBottomColor: colors.border },
  topRow: { minHeight: 60, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  brandMark: { width: 38, height: 38, borderRadius: 13, backgroundColor: colors.navy, alignItems: 'center', justifyContent: 'center' },
  brandMarkText: { color: colors.white, fontFamily: fonts.extrabold, fontSize: 23, lineHeight: 27 },
  logo: { color: colors.navy, fontFamily: fonts.extrabold, fontSize: 20, letterSpacing: 0.4 },
  tagline: { color: colors.textSubtle, fontFamily: fonts.medium, fontSize: 8.5, marginTop: 1 },
  menuButton: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  activeButton: { backgroundColor: colors.primarySoft },
  shortcutRow: { minHeight: 66, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', paddingHorizontal: 4 },
  shortcut: { flex: 1, minWidth: 0, alignItems: 'center', justifyContent: 'center', gap: 4, paddingVertical: 6, minHeight: 58 },
  shortcutIconWrap: { width: 38, height: 32, alignItems: 'center', justifyContent: 'center', position: 'relative' },
  shortcutLabel: { fontSize: 9.5, color: colors.navy, fontFamily: fonts.semibold, textAlign: 'center' },
  badge: { position: 'absolute', top: -1, right: 0, minWidth: 16, height: 16, paddingHorizontal: 3, borderRadius: 9, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.danger, borderWidth: 1, borderColor: colors.surface },
  badgeText: { color: colors.white, fontSize: 9, fontFamily: fonts.bold },
});
