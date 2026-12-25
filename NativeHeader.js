import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Search, MessageCircle, Menu, ArrowLeft, Bell } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { fonts } from './src/theme/theme';

const BLUE = '#0866FF';
const LINE = '#E5EDFA';
const HEADER_ICONS = { search: Search, messages: MessageCircle, notifications: Bell };

function tapFeedback() {
  Haptics.selectionAsync().catch(() => {});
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
        {(() => { const Icon = HEADER_ICONS[name] || Bell; return <Icon size={22} color={BLUE} strokeWidth={2.1}/>; })()}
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
          <View style={styles.brandCopy}>
            <Text style={styles.logo}>KONECTA</Text>
            <Text style={styles.tagline}>Ideias que unem. Pessoas que realizam.</Text>
          </View>
        </Pressable>
        <View style={styles.actions}>
          <Action name="search" label="Pesquisar" onPress={onSearch} />
          <Action name="notifications" label="Notificações" onPress={onNotifications} badge={unreadNotifications} />
          <Action name="messages" label="Mensagens" onPress={onMessages} badge={unreadMessages} />
          <Pressable onPress={() => { tapFeedback(); onMenu?.(); }} accessibilityRole="button" accessibilityLabel="Abrir menu" style={styles.menuButton} hitSlop={4}>
            <Menu size={26} color="#111827" strokeWidth={2}/>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screenContainer: { minHeight: 58, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: LINE, zIndex: 30 },
  screenBack: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center', borderRadius: 15, backgroundColor: '#EAF2FF' },
  screenTitle: { flex: 1, marginLeft: 12, color: BLUE, fontFamily: fonts.bold, fontSize: 16 },
  screenSpacer: { width: 42 },
  container: { width: '100%', backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: LINE, zIndex: 30 },
  toolbar: { minHeight: 78, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 14 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 7, flexShrink: 0, paddingVertical: 6 },
  brandMark: { width: 48, height: 48, borderRadius: 16, backgroundColor: BLUE, alignItems: 'center', justifyContent: 'center', shadowColor: BLUE, shadowOpacity: 0.16, shadowRadius: 5, shadowOffset: { width: 0, height: 2 }, elevation: 2 },
  brandMarkText: { color: '#FFFFFF', fontFamily: fonts.extrabold, fontSize: 27, lineHeight: 32 },
  brandCopy: { justifyContent: 'center' },
  logo: { color: BLUE, fontFamily: fonts.extrabold, fontSize: 23, letterSpacing: -0.45 },
  tagline: { color: '#526174', fontFamily: fonts.medium, fontSize: 7.2, marginTop: 1, maxWidth: 190 },
  actions: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', minWidth: 0, gap: 9, marginLeft: 7 },
  action: { width: 40, height: 46, alignItems: 'center', justifyContent: 'center', borderRadius: 12 },
  actionPressed: { backgroundColor: '#F0F5FC' },
  iconWrap: { width: 40, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center', position: 'relative' },
  menuButton: { width: 34, height: 46, alignItems: 'center', justifyContent: 'center', borderRadius: 12, marginLeft: 1 },
  badge: { position: 'absolute', top: -2, right: -4, minWidth: 15, height: 15, paddingHorizontal: 3, borderRadius: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: '#E34D5B', borderWidth: 1.5, borderColor: '#FFFFFF' },
  badgeText: { color: '#FFFFFF', fontSize: 8, fontFamily: fonts.bold },
});
