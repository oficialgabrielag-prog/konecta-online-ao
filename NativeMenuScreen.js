import React from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  Home, Video, Star, Newspaper, Compass, Users, Building2, Calendar, BookOpen,
  FolderKanban, Trophy, Lightbulb, LayoutDashboard, CreditCard, BadgeCheck,
  Settings, HelpCircle, Shield, LogOut, ChevronRight, Lock,
  MessageCircle, Sparkles, Search, User, ChevronLeft,
} from 'lucide-react-native';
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
  'policy-center': 'shield', admin: 'shield',
};port React from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  Home, Video, Star, Newspaper, Compass, Users, Building2, Calendar, BookOpen,
  FolderKanban, Trophy, Lightbulb, LayoutDashboard, CreditCard, BadgeCheck,
  Settings, HelpCircle, Shield, LogOut, ChevronRight, Lock,
  MessageCircle, Sparkles, Search, User, ChevronLeft,
} from 'lucide-react-native';
import { MENU } from './src/navigation/menu';
import { fonts, theme } from './src/theme/theme';

const { colors } = theme;
const ICONS = {
  home: Home, videos: Video, highlights: Star, community: Newspaper,
  explore: Compass, communities: Users, organizations: Building2, events: Calendar,
  library: BookOpen, projects: FolderKanban, challenges: Trophy, create: Lightbulb,
  messages: MessageCircle, stories: Video, ai: Sparkles, search: Search, profiles: User, ideas: Lightbulb,
  dashboard: LayoutDashboard, plans: CreditCard, verification: BadgeCheck,
  settings: Settings, help: HelpCircle, 'policy-center': Shield, admin: Shield,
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
        <Pressable onPress={onBack} style={styles.backButton} accessibilityRole="button" accessibilityLabel="Voltar"><KonectaIcon name="back" size={21} color={colors.text}/></Pressable>
      </View>
      {MENU.map(group => (
        <View key={group.title} style={styles.group}>
          <Text style={styles.groupTitle}>{group.title}</Text>
          {group.items.filter(item => !item.adminOnly || isAdmin).map(item => {
            const iconName = ICONS[item.id] || 'feed';
            const disabled = !item.nativeTarget;
            return (
              <Pressable key={item.id} onPress={() => handleSelect(item)} disabled={disabled}
                accessibilityRole="button" accessibilityState={{ disabled }}
                style={[styles.item, disabled && styles.itemDisabled]}>
                <View style={[styles.iconWrap, disabled && styles.iconWrapDisabled]}>
                  <KonectaIcon name={iconName} size={21} color={disabled ? colors.textSubtle : colors.primary} />
                </View>
                <Text style={[styles.itemLabel, disabled && styles.itemLabelDisabled]}>{item.label}</Text>
                {disabled ? <KonectaIcon name="shield" size={15} color={colors.textSubtle} /> : <KonectaIcon name="share" size={18} color={colors.textSubtle} />}
              </Pressable>
            );
          })}
        </View>
      ))}
      {user ? <Pressable onPress={confirmSignOut} style={styles.signOut} accessibilityRole="button">
        <KonectaIcon name="share" size={18} color={colors.danger} /><Text style={styles.signOutText}>Terminar sessão</Text>
      </Pressable> : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: 16, paddingTop: 18, paddingBottom: 28 },
  heading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 22 },
  headingCopy: { flex: 1 },
  title: { fontFamily: fonts.extrabold, fontSize: 25, color: colors.text },
  subtitle: { fontFamily: fonts.regular, fontSize: 13, color: colors.muted, marginTop: 4 },
  backButton: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center', borderRadius: 19, backgroundColor: colors.surface },
  backText: { color: colors.primary, fontSize: 28, marginTop: -3 },
  group: { marginBottom: 22 },
  groupTitle: { fontFamily: fonts.bold, fontSize: 12, color: colors.muted, marginBottom: 8, letterSpacing: 0.4 },
  item: { minHeight: 53, flexDirection: 'row', alignItems: 'center', paddingVertical: 7, borderBottomWidth: 1, borderBottomColor: colors.border },
  itemDisabled: { opacity: 0.62 },
  iconWrap: { width: 34, height: 34, borderRadius: 10, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center', marginRight: 11 },
  iconWrapDisabled: { backgroundColor: colors.surfaceSoft },
  itemLabel: { flex: 1, fontFamily: fonts.semibold, fontSize: 13, color: colors.text },
  itemLabelDisabled: { color: colors.textSubtle, fontFamily: fonts.medium },
  signOut: { minHeight: 48, marginTop: 6, flexDirection: 'row', alignItems: 'center', gap: 10, borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 13 },
  signOutText: { fontFamily: fonts.bold, color: colors.danger, fontSize: 13 },
});
