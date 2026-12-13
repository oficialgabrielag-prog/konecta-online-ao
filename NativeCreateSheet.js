import React from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import KonectaIcon from './NativeIcon';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fonts, theme } from './src/theme/theme';

const { colors } = theme;
const ACTIONS = [
  { id: 'post', title: 'Publicação', description: 'Partilha uma reflexão, notícia ou fotografia no Feed', icon: 'feed', enabled: true },
  { id: 'story', title: 'Publicar Story', description: 'Partilha um momento efémero com fotografia, texto ou música', icon: 'camera', enabled: true },
  { id: 'project', title: 'Criar projeto', description: 'Apresenta uma iniciativa e recebe candidaturas da comunidade', icon: 'feed', enabled: true },
  { id: 'event', title: 'Criar evento', description: 'Publica um encontro, atividade ou workshop', icon: 'calendar', enabled: true },
  { id: 'idea', title: 'Publicar Ideia', description: 'Submete uma solução, projeto ou proposta de inovação', icon: 'help', enabled: false },
  { id: 'book', title: 'Publicar Livro ou Conteúdo', description: 'Partilha uma obra literária ou material educativo na Biblioteca', icon: 'book', enabled: false },
];

export default function NativeCreateSheet({ visible, onClose, onSelectAction }) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <View style={styles.overlay}>
        <Pressable accessibilityRole="button" accessibilityLabel="Fechar" style={StyleSheet.absoluteFill} onPress={onClose} />
        <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 24) }]}>
          <View style={styles.handle} />
          <View style={styles.heading}>
            <Text style={styles.title}>Criar na KONECTA</Text>
            <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Fechar" style={styles.close}>
              <KonectaIcon name="close" size={19} color={colors.muted} />
            </Pressable>
          </View>
          <ScrollView bounces={false} showsVerticalScrollIndicator={false}>
            {ACTIONS.map(({ id, title, description, icon, enabled }) => (
              <Pressable
                key={id}
                onPress={() => enabled && onSelectAction?.(id)}
                disabled={!enabled}
                accessibilityRole="button"
                accessibilityState={{ disabled: !enabled }}
                style={[styles.action, !enabled && styles.actionDisabled]}
              >
                <View style={styles.icon}>
                  <KonectaIcon name={icon} size={22} color={colors.primary} />
                </View>
                <View style={styles.copy}>
                  <Text style={styles.actionTitle}>{title}</Text>
                  <Text style={styles.description}>{description}</Text>
                  {!enabled ? <Text style={styles.pending}>Disponível numa próxima fase</Text> : null}
                </View>
                <KonectaIcon name="forward" size={18} color={colors.muted} />
              </Pressable>
            ))}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: colors.backdrop },
  sheet: { width: '100%', maxHeight: '82%', backgroundColor: colors.surface, borderTopLeftRadius: 18, borderTopRightRadius: 18, paddingHorizontal: 20, paddingTop: 11 },
  handle: { width: 40, height: 4, borderRadius: 2, backgroundColor: colors.border, alignSelf: 'center', marginBottom: 14 },
  heading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 13 },
  title: { fontSize: 16, fontFamily: fonts.bold, color: colors.text },
  close: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' },
  action: { minHeight: 76, flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, marginBottom: 9, borderWidth: 1, borderColor: colors.border, borderRadius: 12, backgroundColor: colors.background },
  actionDisabled: { opacity: 0.58 },
  icon: { width: 43, height: 43, borderRadius: 22, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  copy: { flex: 1 },
  actionTitle: { fontSize: 13, fontFamily: fonts.bold, color: colors.text },
  description: { fontSize: 11, fontFamily: fonts.regular, color: colors.muted, lineHeight: 16, marginTop: 2 },
  pending: { fontSize: 10, fontFamily: fonts.semibold, color: colors.primaryDark, marginTop: 3 },
});
