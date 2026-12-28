import React, { useCallback, useEffect, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

export default function NativePostHighlightActions({ supabase, session, posts = [] }) {
  const userId = session?.user?.id;
  const [active, setActive] = useState({});
  const [busyId, setBusyId] = useState(null);
  const postIdsKey = posts.map(post => post.id).filter(Boolean).join(',');

  const loadActive = useCallback(async () => {
    const ids = postIdsKey ? postIdsKey.split(',') : [];
    if (!userId || !ids.length) return;
    const { data, error } = await supabase
      .from('konecta_post_highlights')
      .select('post_id,expires_at')
      .eq('user_id', userId)
      .eq('status', 'active')
      .gt('expires_at', new Date().toISOString())
      .in('post_id', ids);
    if (error) {
      console.warn('[KONECTA Highlights] Falha ao carregar destaques:', error.message);
      return;
    }
    const next = {};
    (data || []).forEach(item => { next[item.post_id] = item.expires_at; });
    setActive(next);
  }, [postIdsKey, supabase, userId]);

  useEffect(() => { void loadActive(); }, [loadActive]);

  const purchase = post => {
    if (active[post.id]) {
      Alert.alert('Publicação já destacada', 'Este destaque ainda está ativo.');
      return;
    }
    Alert.alert(
      'Destacar publicação',
      'Serão descontados 50 Konecta Coins. A publicação ficará destacada durante 24 horas. A KONECTA não paga dinheiro aos utilizadores.',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Confirmar · 50 Coins', onPress: async () => {
          setBusyId(post.id);
          try {
            const { data, error } = await supabase.rpc('purchase_konecta_post_highlight', { p_post_id: post.id });
            if (error) throw error;
            if (!data?.success) throw new Error('Não foi possível ativar o destaque.');
            setActive(current => ({ ...current, [post.id]: data.expires_at }));
            Alert.alert('Destaque ativado!', 'A tua publicação ficará em destaque durante 24 horas. Saldo restante: ' + data.balance + ' Coins.');
          } catch (error) {
            const message = String(error?.message || '');
            const friendly = message.includes('INSUFFICIENT_COINS') ? 'Precisas de 50 Coins para destacar esta publicação.' :
              message.includes('POST_ALREADY_HIGHLIGHTED') ? 'Esta publicação já tem um destaque ativo.' :
              message.includes('NOT_POST_OWNER') ? 'Só podes destacar as tuas próprias publicações.' :
              'Não foi possível ativar o destaque. Atualiza a carteira e tenta novamente.';
            Alert.alert('Destaque não ativado', friendly);
          } finally {
            setBusyId(null);
            void loadActive();
          }
        } },
      ]
    );
  };

  if (!posts.length) return null;
  return (
    <View style={styles.wrap}>
      <Text style={styles.heading}>Promover publicação</Text>
      <Text style={styles.subheading}>50 Coins · 24 horas de destaque</Text>
      {posts.map(post => {
        const isActive = Boolean(active[post.id]);
        const isBusy = busyId === post.id;
        const description = String(post.body || 'Publicação KONECTA').replace(/\\s+/g, ' ').slice(0, 72);
        return (
          <View key={post.id} style={styles.row}>
            <View style={styles.copy}>
              <Text numberOfLines={2} style={styles.postText}>{description}</Text>
              {isActive ? <Text style={styles.active}>Destaque ativo até {new Date(active[post.id]).toLocaleString('pt-AO')}</Text> : null}
            </View>
            <Pressable disabled={isBusy || isActive} onPress={() => purchase(post)} style={[styles.button, (isBusy || isActive) && styles.disabled]}>
              <Text style={styles.buttonText}>{isBusy ? 'A ativar…' : isActive ? 'Destacado' : '50 Coins'}</Text>
            </Pressable>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginTop: 18, marginBottom: 10, padding: 13, borderRadius: 16, backgroundColor: '#F4F8FF', borderWidth: 1, borderColor: '#DCE8FA' },
  heading: { color: '#17365F', fontSize: 14, fontWeight: '900' },
  subheading: { color: '#6C7F9B', fontSize: 10, marginTop: 3, marginBottom: 9 },
  row: { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8, borderTopWidth: 1, borderTopColor: '#E2EBF8' },
  copy: { flex: 1 },
  postText: { color: '#253B59', fontSize: 11, fontWeight: '700' },
  active: { color: '#087443', fontSize: 9, fontWeight: '800', marginTop: 4 },
  button: { minWidth: 86, paddingHorizontal: 11, paddingVertical: 10, borderRadius: 10, alignItems: 'center', backgroundColor: '#0866FF' },
  disabled: { backgroundColor: '#9BBCEB' },
  buttonText: { color: '#FFFFFF', fontSize: 10, fontWeight: '900' },
});
