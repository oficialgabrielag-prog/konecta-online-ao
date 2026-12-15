import React from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import KonectaIcon from './NativeIcon';
import { MENU } from './src/navigation/menu';
import { fonts, theme } from './src/theme/theme';

const { colors } = theme;
const ICONS = {
  home: 'home', videos: 'videos', highlights: 'verified', community: 'feed',
  explore: 'search', communities: 'friends', organizations: 'groups', events: 'calendar',
  library: 'book', projects: 'feed', challenges: 'verified', create: 'help',
  messages: 'messages', stories: 'videos', ai: 'verified', search: 'search',
  profiles: 'profile', ideas: 'help', dashboard: 'feed', plans: 'book',
  verification: 'verified', settings: 'settings', help: 'help',
  'policy-center': 'shield', admin: 'shield', 'verification-admin': 'verified', 'sticker-studio': 'image',
};

export default function NativeMenuScreen({ user, isAdmin, onBack, onNavigate, onOpenAuth, onSignOut }) {
  const handleSelect = item => {
    if (item.requiresAuth && !user) return onOpenAuth?.();
    if (item.nativeTarget) onNavigate?.(item.nativeTarget, item.id);
  };
  const confirmSignOut = () => Alert.alert('Terminar sessão', 'Queres sair da tua conta KONECTA?', [
    { text: 'Cancelar', style: 'cancel' },
    { text: 'Sair', style: 'destructive', onPress: onSignOut },
  ]);
  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.heading}>
        <View style={styles.headingCopy}>
          <Text style={styles.title}>Menu</Text>
          <Text style={styles.subtitle}>Todas as áreas da KONECTA.</Text>
        </View>
        <Pressable onPress={onBack} style={styles.backButton} accessibilityRole="button" accessibilityLabel="Voltar">
          <KonectaIcon name="back" size={21} color={colors.text} />
        </Pressable>
      </View>
      {MENU.map(group => (
        <View key={group.title} style={styles.group}>
          <Text style={styles.groupTitle}>{group.title}</Text>
          {group.items.filter(item => !item.adminOnly || isAdmin).map(item => {
            const disabled = !item.nativeTarget;
            return (
              <Pressable key={item.id} onPress={() => handleSelect(item)} disabled={disabled}
                accessibilityRole="button" accessibilityState={{ disabled }}
                style={[styles.item, disabled && styles.itemDisabled]}>
                <View style={[styles.iconWrap, disabled && styles.iconWrapDisabled]}>
                  <KonectaIcon name={ICONS[item.id] || 'feed'} size={21} color={disabled ? colors.textSubtle : colors.primary} />
                </View>
                <Text style={[styles.itemLabel, disabled && styles.itemLabelDisabled]}>{item.label}</Text>
                <KonectaIcon name={disabled ? 'shield' : 'forward'} size={17} color={colors.textSubtle} />
              </Pressable>
            );
          })}
        </View>
      ))}
      {user ? <Pressable onPress={confirmSignOut} style={styles.signOut} accessibilityRole="button">
        <KonectaIcon name="logout" size={18} color={colors.danger} />
        <Text style={styles.signOutText}>Terminar sessão</Text>
      </Pressable> : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: 16, paddingTop: 18, paddingBottom: 28 },
  heading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 22 },
  headingCopy: { flex: 1 },
  title: { fontFamily: fonts.bold, fontSize: 24, color: colors.text },
  subtitle: { fontFamily: fonts.regular, fontSize: 13, color: colors.muted, marginTop: 4 },
  backButton: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center', borderRadius: 19, backgroundColor: colors.surface },
  group: { marginBottom: 22 },
  groupTitle: { fontFamily: fonts.semibold, fontSize: 12, color: colors.muted, marginBottom: 7, letterSpacing: 0.2 },
  item: { minHeight: 55, flexDirection: 'row', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: colors.border },
  itemDisabled: { opacity: 0.62 },
  iconWrap: { width: 36, height: 36, borderRadius: 10, backgroundColor: '#F0F2F5', alignItems: 'center', justifyContent: 'center', marginRight: 11 },
  iconWrapDisabled: { backgroundColor: colors.surfaceSoft },
  itemLabel: { flex: 1, fontFamily: fonts.medium, fontSize: 14, color: colors.text },
  itemLabelDisabled: { color: colors.textSubtle, fontFamily: fonts.medium },
  signOut: { minHeight: 48, marginTop: 6, flexDirection: 'row', alignItems: 'center', gap: 10, borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 13 },
  signOutText: { fontFamily: fonts.bold, color: colors.danger, fontSize: 13 },
});
