import React, { useEffect, useMemo, useState } from 'react';
import { Alert, DeviceEventEmitter, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from './src/components/native/NativeTypography';
import KonectaIcon from './NativeIcon';
import { MENU } from './src/navigation/menu';
import { fonts, theme } from './src/theme/theme';

const { colors } = theme;
const ICONS = {
  home: 'home', videos: 'videos', highlights: 'highlight', community: 'feed',
  explore: 'explore', communities: 'friends', organizations: 'organization', events: 'calendar',
  library: 'book', projects: 'project', challenges: 'highlight', create: 'idea',
  messages: 'messages', stories: 'camera', ai: 'idea', search: 'explore',
  profiles: 'profile', ideas: 'idea', dashboard: 'feed', plans: 'book',
  verification: 'verified', settings: 'settings', help: 'help', coins: 'idea',
  'policy-center': 'shield', admin: 'shield', 'verification-admin': 'verified', 'sticker-studio': 'sticker', studio: 'idea',
};

export default function NativeMenuScreen({ user, isAdmin, onBack, onNavigate, onOpenAuth, onSignOut }) {
  const [themeMode, setThemeMode] = useState('light');
  useEffect(() => { const sub = DeviceEventEmitter.addListener('konecta:theme-change', event => setThemeMode(event?.mode === 'dark' ? 'dark' : 'light')); return () => sub.remove(); }, []);
  const styles = useMemo(() => createMenuStyles(), [themeMode]);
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
          <Text style={styles.eyebrow}>KONECTA · ANGOLA</Text>
          <Text style={styles.title}>Explora a plataforma</Text>
          <Text style={styles.subtitle}>Tudo o que precisas, num só lugar.</Text>
        </View>
        <Pressable onPress={onBack} style={styles.backButton} accessibilityRole="button" accessibilityLabel="Voltar">
          <KonectaIcon name="back" size={21} color={colors.text} />
        </Pressable>
      </View>
      {MENU.map(group => (
        <View key={group.title} style={styles.group}>
          <Text style={styles.groupTitle}>{group.title}</Text>
          <View style={styles.groupCard}>
            {group.items.filter(item => !item.adminOnly || isAdmin).map(item => {
              const disabled = !item.nativeTarget;
              return (
                <Pressable key={item.id} onPress={() => handleSelect(item)} disabled={disabled}
                  accessibilityRole="button" accessibilityState={{ disabled }}
                  style={({ pressed }) => [styles.item, pressed && !disabled && styles.itemPressed, disabled && styles.itemDisabled]}>
                  <View style={[styles.iconWrap, disabled && styles.iconWrapDisabled]}>
                    <KonectaIcon name={ICONS[item.id] || 'feed'} size={20} color={disabled ? colors.textSubtle : colors.primary} />
                  </View>
                  <Text style={[styles.itemLabel, disabled && styles.itemLabelDisabled]}>{item.label}</Text>
                  <KonectaIcon name={disabled ? 'shield' : 'forward'} size={16} color={colors.textSubtle} />
                </Pressable>
              );
            })}
          </View>
        </View>
      ))}
      {user ? <Pressable onPress={confirmSignOut} style={styles.signOut} accessibilityRole="button">
        <KonectaIcon name="logout" size={18} color={colors.danger} />
        <Text style={styles.signOutText}>Terminar sessão</Text>
      </Pressable> : null}
    </ScrollView>
  );
}

const createMenuStyles = () => StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: 16, paddingTop: 22, paddingBottom: 34 },
  heading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 25 },
  headingCopy: { flex: 1, paddingRight: 12 },
  eyebrow: { fontFamily: fonts.bold, fontSize: 9, letterSpacing: 1.35, color: colors.primary, marginBottom: 7 },
  title: { fontFamily: fonts.extrabold, fontSize: 23, color: colors.navy, letterSpacing: -0.55 },
  subtitle: { fontFamily: fonts.regular, fontSize: 12, color: colors.muted, marginTop: 5 },
  backButton: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center', borderRadius: 15, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  group: { marginBottom: 19 },
  groupTitle: { fontFamily: fonts.bold, fontSize: 11, color: colors.muted, marginBottom: 9, letterSpacing: 0.65, textTransform: 'uppercase' },
  groupCard: { backgroundColor: colors.surface, borderRadius: 18, paddingHorizontal: 13, borderWidth: 1, borderColor: colors.border, shadowColor: '#1D3557', shadowOpacity: 0.035, shadowRadius: 10, shadowOffset: { width: 0, height: 3 }, elevation: 1 },
  item: { minHeight: 57, flexDirection: 'row', alignItems: 'center', paddingVertical: 9, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  itemPressed: { backgroundColor: colors.surfaceSoft },
  itemDisabled: { opacity: 0.55 },
  iconWrap: { width: 39, height: 39, borderRadius: 13, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  iconWrapDisabled: { backgroundColor: colors.surfaceSoft },
  itemLabel: { flex: 1, fontFamily: fonts.semibold, fontSize: 13, color: colors.text },
  itemLabelDisabled: { color: colors.textSubtle, fontFamily: fonts.medium },
  signOut: { minHeight: 50, marginTop: 5, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, borderRadius: 15, backgroundColor: colors.dangerSoft, paddingHorizontal: 15 },
  signOutText: { fontFamily: fonts.bold, color: colors.danger, fontSize: 13 },
});
