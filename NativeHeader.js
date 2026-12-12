import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Bell, Menu, MessageCircle, Search, Star, Video } from 'lucide-react-native';
import { fonts, theme } from './src/theme/theme';

const { colors } = theme;

export default function NativeHeader({
  menuActive = false, unreadNotifications = 0, unreadMessages = 0,
  onHome, onHighlights, onVideos, onMessages, onNotifications, onSearch, onMenu,
}) {
  const actions = [
    { id: 'highlights', label: 'Destaques', Icon: Star, onPress: onHighlights },
    { id: 'videos', label: 'Vídeos', Icon: Video, onPress: onVideos },
    { id: 'messages', label: 'Mensagens', Icon: MessageCircle, onPress: onMessages, badge: unreadMessages },
    { id: 'notifications', label: 'Notificações', Icon: Bell, onPress: onNotifications, badge: unreadNotifications },
    { id: 'search', label: 'Pesquisar', Icon: Search, onPress: onSearch },
  ];
  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <Pressable onPress={onHome} accessibilityRole="button" accessibilityLabel="Início" style={styles.brand}>
          <Text style={styles.logo}>KONECTA</Text><View style={styles.brandDot} />
        </Pressable>
        <Pressable onPress={onMenu} accessibilityRole="button" accessibilityLabel="Menu"
          style={[styles.menuButton, menuActive && styles.menuButtonActive]}>
          <Menu size={23} color={menuActive ? colors.primary : colors.text} strokeWidth={2.2} />
        </Pressable>
      </View>
      <View style={styles.actionRow}>
        {actions.map(({ id, label, Icon, onPress, badge = 0 }) => (
          <Pressable key={id} onPress={onPress} accessibilityRole="button" accessibilityLabel={label}
            style={styles.action} hitSlop={3}>
            <View style={styles.actionIcon}>
              <Icon size={21} color={colors.text} strokeWidth={2.1} />
              {badge > 0 ? <View style={styles.badge}><Text style={styles.badgeText}>{badge > 9 ? '9+' : badge}</Text></View> : null}
            </View>
            <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.78} style={styles.actionLabel}>{label}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: colors.surface, borderBottomWidth: 1, borderBottomColor: colors.border },
  topRow: { minHeight: 54, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16 },
  brand: { flexDirection: 'row', alignItems: 'center' },
  logo: { color: colors.primary, fontFamily: fonts.extrabold, fontSize: 23, letterSpacing: -0.7 },
  brandDot: { width: 5, height: 5, borderRadius: 3, marginLeft: 2, marginTop: 13, backgroundColor: colors.primaryDark },
  menuButton: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  menuButtonActive: { backgroundColor: colors.primarySoft },
  actionRow: { height: 48, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 4 },
  action: { flex: 1, minWidth: 0, height: 46, alignItems: 'center', justifyContent: 'center', gap: 2 },
  actionIcon: { position: 'relative', alignItems: 'center', justifyContent: 'center' },
  actionLabel: { fontSize: 9, color: colors.muted, fontFamily: fonts.medium },
  badge: { position: 'absolute', top: -7, right: -9, minWidth: 15, height: 15, paddingHorizontal: 3, borderRadius: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.danger, borderWidth: 1, borderColor: colors.surface },
  badgeText: { color: colors.white, fontSize: 9, fontFamily: fonts.bold },
});
