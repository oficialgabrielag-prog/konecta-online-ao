import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator, DeviceEventEmitter, Pressable, RefreshControl, ScrollView, StyleSheet, View
} from 'react-native';
import {
  AdEventType, RewardedAd, RewardedAdEventType
} from 'react-native-google-mobile-ads';
import { Coins, Gift, Play, RefreshCw, ShieldCheck } from 'lucide-react-native';
import { Text } from '../../components/native/NativeTypography';
import { theme } from '../../theme/theme';

const AD_UNIT_ID = 'ca-app-pub-6416409704289308/4422376876';
const DAILY_LIMIT = 10;
const REWARD_AMOUNT = 50;
const COOLDOWN_MS = 30_000;

function getLuandaDayStart() {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Luanda', year: 'numeric', month: '2-digit', day: '2-digit'
  }).formatToParts(new Date());
  const values = Object.fromEntries(parts.map(part => [part.type, part.value]));
  return new Date(values.year + '-' + values.month + '-' + values.day + 'T00:00:00+01:00').toISOString();
}

export default function NativeCoinsRewardsScreen({ supabase, userId }) {
  const [themeMode, setThemeMode] = useState('light');
  useEffect(() => { const sub = DeviceEventEmitter.addListener('konecta:theme-change', event => setThemeMode(event?.mode === 'dark' ? 'dark' : 'light')); return () => sub.remove(); }, []);
  const styles = useMemo(() => createCoinsStyles(), [themeMode]);
  const [wallet, setWallet] = useState({ balance: 0, total_earned: 0 });
  const [events, setEvents] = useState([]);
  const [lastRewardAt, setLastRewardAt] = useState(null);
  const [loaded, setLoaded] = useState(false);
  const [showing, setShowing] = useState(false);
  const [waitingServer, setWaitingServer] = useState(false);
  const [loadingWallet, setLoadingWallet] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [clock, setClock] = useState(Date.now());
  const adRef = useRef(null);
  const pollRef = useRef(null);
  const mountedRef = useRef(true);
  const baselineEventIdsRef = useRef(new Set());
  const attemptStartedAtRef = useRef(null);

  const refreshWallet = useCallback(async () => {
    if (!userId) return;
    const [walletResult, eventResult, lastRewardResult] = await Promise.all([
      supabase.from('konecta_coin_wallets')
        .select('balance,total_earned')
        .eq('user_id', userId)
        .maybeSingle(),
      supabase.from('konecta_rewarded_ad_events')
        .select('id,ad_unit_id,reward_amount,reward_item,received_at,credited,rejection_reason')
        .eq('user_id', userId)
        .eq('credited', true)
        .gte('received_at', getLuandaDayStart())
        .order('received_at', { ascending: false })
        .limit(10),
      supabase.from('konecta_rewarded_ad_events')
        .select('received_at')
        .eq('user_id', userId)
        .eq('credited', true)
        .order('received_at', { ascending: false })
        .limit(1)
        .maybeSingle()
    ]);
    if (walletResult.error) throw walletResult.error;
    if (eventResult.error) throw eventResult.error;
    if (lastRewardResult.error) throw lastRewardResult.error;
    if (!mountedRef.current) return;
    setWallet(walletResult.data || { balance: 0, total_earned: 0 });
    const nextEvents = eventResult.data || [];
    setEvents(nextEvents);
    const latestRewardAt = lastRewardResult.data?.received_at || null;
    setLastRewardAt(latestRewardAt);
    return { wallet: walletResult.data || { balance: 0, total_earned: 0 }, events: nextEvents, lastRewardAt: latestRewardAt };
  }, [supabase, userId]);

  useEffect(() => {
    mountedRef.current = true;
    let active = true;
    const run = async () => {
      setLoadingWallet(true);
      setError('');
      try { await refreshWallet(); }
      catch (e) { if (active) setError(e?.message || 'Não foi possível carregar a carteira.'); }
      finally { if (active) setLoadingWallet(false); }
    };
    void run();
    return () => {
      active = false;
      mountedRef.current = false;
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, [refreshWallet]);

  useEffect(() => {
    const timer = setInterval(() => setClock(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!userId) return undefined;
    const ad = RewardedAd.createForAdRequest(AD_UNIT_ID, {
      serverSideVerificationOptions: {
        userId,
        customData: 'konecta_coins_50'
      }
    });
    adRef.current = ad;
    const offLoaded = ad.addAdEventListener(RewardedAdEventType.LOADED, () => {
      if (mountedRef.current) setLoaded(true);
    });
    const offEarned = ad.addAdEventListener(RewardedAdEventType.EARNED_REWARD, () => {
      if (!mountedRef.current) return;
      setShowing(false);
      setWaitingServer(true);
      setMessage('Vídeo concluído. A confirmar a recompensa no servidor…');
      if (pollRef.current) clearInterval(pollRef.current);
      let attempts = 0;
      pollRef.current = setInterval(async () => {
        attempts += 1;
        try {
          const snapshot = await refreshWallet();
          const creditedEvent = (snapshot?.events || []).find(event =>
            event.credited === true &&
            event.ad_unit_id === AD_UNIT_ID &&
            Number(event.reward_amount) === REWARD_AMOUNT &&
            new Date(event.received_at).getTime() >= Number(attemptStartedAtRef.current || 0) &&
            !baselineEventIdsRef.current.has(event.id)
          );
          if (creditedEvent) {
            clearInterval(pollRef.current);
            pollRef.current = null;
            if (mountedRef.current) {
              setWaitingServer(false);
              setMessage('+50 Konecta Coins confirmados.');
            }
          } else if (attempts >= 30) {
            clearInterval(pollRef.current);
            pollRef.current = null;
            if (mountedRef.current) {
              setWaitingServer(false);
              setMessage('O AdMob confirmou o vídeo. A validação do saldo ainda está pendente; atualiza a carteira dentro de instantes.');
            }
          }
        } catch {
          if (attempts >= 30) {
            clearInterval(pollRef.current);
            pollRef.current = null;
            if (mountedRef.current) setWaitingServer(false);
          }
        }
      }, 2000);
    });
    const offClosed = ad.addAdEventListener(AdEventType.CLOSED, () => {
      if (mountedRef.current) setShowing(false);
      setLoaded(false);
      try { ad.load(); } catch (e) { console.warn('[KONECTA Ads] Reload:', e?.message || e); }
    });
    const offError = ad.addAdEventListener(AdEventType.ERROR, err => {
      if (!mountedRef.current) return;
      setShowing(false);
      setLoaded(false);
      setError('Os anúncios recompensados ainda não estão disponíveis nesta conta. Tenta novamente mais tarde.');
    });
    try { ad.load(); } catch (e) { setError('Não foi possível preparar o anúncio neste momento. Tenta novamente mais tarde.'); }
    return () => {
      offLoaded();
      offEarned();
      offClosed();
      offError();
      try { ad.removeAllListeners(); } catch {}
      adRef.current = null;
    };
  }, [userId, refreshWallet, supabase]);

  const todayCount = events.filter(event => event.credited).length;
  const remaining = Math.max(0, DAILY_LIMIT - todayCount);
  const lastReward = lastRewardAt;
  const cooldownRemaining = lastReward
    ? Math.max(0, Math.ceil((new Date(lastReward).getTime() + COOLDOWN_MS - clock) / 1000))
    : 0;
  const canWatch = !!userId && loaded && !showing && !waitingServer && remaining > 0 && cooldownRemaining === 0;

  const watchAd = async () => {
    if (!canWatch || !adRef.current) return;
    setError('');
    setMessage('');
    baselineEventIdsRef.current = new Set(events.map(event => event.id));
    attemptStartedAtRef.current = Date.now();
    setShowing(true);
    try { await adRef.current.show(); }
    catch (e) {
      setShowing(false);
      setLoaded(false);
      setError('O anúncio não pôde ser apresentado. Tenta novamente mais tarde.');
      try { adRef.current?.load(); } catch {}
    }
  };

  const refresh = async () => {
    setLoadingWallet(true);
    setError('');
    try { await refreshWallet(); }
    catch (e) { setError(e?.message || 'Falha ao atualizar a carteira.'); }
    finally { setLoadingWallet(false); }
  };

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={loadingWallet} onRefresh={refresh} tintColor={theme.colors.primary} />}>
      <View style={styles.header}>
        <View style={styles.brand}><Text style={styles.brandK}>K</Text></View>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>Konecta Coins</Text>
          <Text style={styles.subtitle}>A tua carteira e recompensas</Text>
        </View>
        <Pressable onPress={refresh} style={styles.refresh} accessibilityRole="button" accessibilityLabel="Atualizar carteira">
          <RefreshCw size={18} color={theme.colors.primary} />
        </Pressable>
      </View>

      <View style={styles.balancePanel}>
        <View style={styles.balanceTop}>
          <View style={styles.coinIcon}><Coins size={21} color="#FFFFFF" /></View>
          <Text style={styles.balanceLabel}>SALDO DISPONÍVEL</Text>
        </View>
        <View style={styles.balanceRow}>
          {loadingWallet
            ? <ActivityIndicator color="#FFFFFF" />
            : <Text style={styles.balanceValue}>{Number(wallet.balance || 0).toLocaleString('pt-AO')}</Text>}
          <Text style={styles.coinWord}>Coins</Text>
        </View>
        <View style={styles.balanceBottom}>
          <Text style={styles.balanceMeta}>Total ganho: {Number(wallet.total_earned || 0).toLocaleString('pt-AO')}</Text>
          <Text style={styles.balanceMeta}>Hoje: {todayCount}/{DAILY_LIMIT}</Text>
        </View>
      </View>

      <View style={styles.rewardSection}>
        <View style={styles.sectionHeading}>
          <View style={styles.sectionIcon}><Gift size={19} color={theme.colors.primary} /></View>
          <View style={{ flex: 1 }}>
            <Text style={styles.sectionTitle}>Ganhar Coins</Text>
            <Text style={styles.sectionCopy}>Vê um anúncio completo e recebe 50 Coins.</Text>
          </View>
        </View>
        <Pressable onPress={watchAd} disabled={!canWatch}
          style={({ pressed }) => [styles.watchButton, !canWatch && styles.watchDisabled, pressed && canWatch && styles.pressed]}>
          {showing || waitingServer
            ? <ActivityIndicator color="#FFFFFF" />
            : <Play size={17} color="#FFFFFF" fill="#FFFFFF" />}
          <Text style={styles.watchText}>
            {waitingServer ? 'A confirmar recompensa…'
              : showing ? 'Anúncio em reprodução…'
              : remaining <= 0 ? 'Limite diário atingido'
              : cooldownRemaining > 0 ? 'Disponível em ' + cooldownRemaining + 's'
              : loaded ? 'Ver vídeo · +50 Coins' : 'A preparar anúncio…'}
          </Text>
        </Pressable>
        <View style={styles.rules}>
          <View style={styles.ruleLine}><ShieldCheck size={15} color={theme.colors.primary} /><Text style={styles.ruleText}>Até 10 anúncios por dia</Text></View>
          <View style={styles.ruleLine}><ShieldCheck size={15} color={theme.colors.primary} /><Text style={styles.ruleText}>Intervalo de 30 segundos</Text></View>
          <View style={styles.ruleLine}><ShieldCheck size={15} color={theme.colors.primary} /><Text style={styles.ruleText}>Recompensa validada pelo servidor</Text></View>
        </View>
        {message ? <Text style={styles.message}>{message}</Text> : null}
        {error ? <Text style={styles.error}>Os anúncios recompensados estão temporariamente indisponíveis. A tua carteira e o saldo continuam seguros. Tenta novamente mais tarde.</Text> : null}
      </View>
      <Text style={styles.note}>As moedas só entram na carteira depois da confirmação assinada do AdMob. Fechar o anúncio antes de concluir não gera recompensa.</Text>
    </ScrollView>
  );
}

const createCoinsStyles = () => StyleSheet.create({
  page: { flex: 1, backgroundColor: theme.colors.background },
  content: { paddingHorizontal: 17, paddingTop: 12, paddingBottom: 40 },
  header: { minHeight: 58, flexDirection: 'row', alignItems: 'center', gap: 11, marginBottom: 20 },
  brand: { width: 40, height: 40, borderRadius: 13, backgroundColor: theme.colors.primary, alignItems: 'center', justifyContent: 'center' },
  brandK: { color: '#FFFFFF', fontSize: 25, fontWeight: '900' },
  title: { color: theme.colors.text, fontSize: 18, fontWeight: '900' },
  subtitle: { color: theme.colors.muted, fontSize: 10, marginTop: 3 },
  refresh: { width: 38, height: 38, borderRadius: 12, backgroundColor: theme.colors.surfaceSoft, alignItems: 'center', justifyContent: 'center' },
  balancePanel: { padding: 20, borderRadius: 22, backgroundColor: theme.colors.primary, marginBottom: 25 },
  balanceTop: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  coinIcon: { width: 37, height: 37, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center' },
  balanceLabel: { color: '#E6EFFF', fontSize: 9, fontWeight: '900', letterSpacing: 1.2 },
  balanceRow: { flexDirection: 'row', alignItems: 'baseline', gap: 8, marginTop: 17 },
  balanceValue: { color: '#FFFFFF', fontSize: 36, fontWeight: '900', letterSpacing: -1 },
  coinWord: { color: '#E6EFFF', fontSize: 12, fontWeight: '700' },
  balanceBottom: { marginTop: 17, paddingTop: 13, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.25)', flexDirection: 'row', justifyContent: 'space-between' },
  balanceMeta: { color: '#E6EFFF', fontSize: 10, fontWeight: '700' },
  rewardSection: { borderBottomWidth: 1, borderTopWidth: 1, borderColor: theme.colors.border, paddingVertical: 20 },
  sectionHeading: { flexDirection: 'row', alignItems: 'center', gap: 11, marginBottom: 18 },
  sectionIcon: { width: 41, height: 41, borderRadius: 13, backgroundColor: theme.colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  sectionTitle: { fontSize: 15, color: theme.colors.text, fontWeight: '900' },
  sectionCopy: { fontSize: 10, color: theme.colors.muted, marginTop: 4 },
  watchButton: { height: 54, borderRadius: 16, backgroundColor: theme.colors.primary, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 10, paddingHorizontal: 14 },
  watchDisabled: { opacity: 0.48 },
  watchText: { color: '#FFFFFF', fontSize: 12, fontWeight: '900' },
  pressed: { opacity: 0.8 },
  rules: { paddingTop: 15, gap: 11 },
  ruleLine: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  ruleText: { fontSize: 10, color: theme.colors.muted },
  message: { color: theme.colors.success, fontSize: 11, fontWeight: '700', marginTop: 14, lineHeight: 17 },
  error: { color: theme.colors.danger, fontSize: 10, marginTop: 12, lineHeight: 16 },
  note: { color: theme.colors.muted, fontSize: 9, lineHeight: 15, marginTop: 17 }
});
