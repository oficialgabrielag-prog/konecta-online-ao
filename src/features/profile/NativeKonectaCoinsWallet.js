import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, View } from 'react-native';
import { AdEventType, RewardedAd, RewardedAdEventType } from 'react-native-google-mobile-ads';

const REWARDED_AD_UNIT_ID = 'ca-app-pub-6416409704289308/8647442787';
const DAILY_LIMIT = 10;
const REWARD_COINS = 50;

export default function NativeKonectaCoinsWallet({ supabase, session }) {
  const userId = session?.user?.id;
  const [balance, setBalance] = useState(0);
  const [todayCount, setTodayCount] = useState(0);
  const [lastRewardAt, setLastRewardAt] = useState(null);
  const [loadingWallet, setLoadingWallet] = useState(true);
  const [adLoaded, setAdLoaded] = useState(false);
  const [adBusy, setAdBusy] = useState(false);
  const [checkingReward, setCheckingReward] = useState(false);
  const [notice, setNotice] = useState('');
  const [clockNow, setClockNow] = useState(Date.now());

  useEffect(() => { const timer = setInterval(() => setClockNow(Date.now()), 1000); return () => clearInterval(timer); }, []);

  const rewardedAd = useMemo(() => {
    if (!userId) return null;
    return RewardedAd.createForAdRequest(REWARDED_AD_UNIT_ID, {
      requestNonPersonalizedAdsOnly: true,
      serverSideVerificationOptions: {
        userId,
        customData: 'konecta_coins_rewarded_v1',
      },
    });
  }, [userId]);

  const refreshWallet = useCallback(async () => {
    if (!userId) return;
    setLoadingWallet(true);
    try {
      const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Luanda', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date());
      const dateParts = Object.fromEntries(parts.map(part => [part.type, part.value]));
      const startUtc = new Date(Date.UTC(Number(dateParts.year), Number(dateParts.month) - 1, Number(dateParts.day)) - 60 * 60 * 1000).toISOString();

      const [walletResult, countResult, latestResult] = await Promise.all([
        supabase.from('konecta_coin_wallets').select('balance').eq('user_id', userId).maybeSingle(),
        supabase.from('konecta_coin_transactions').select('id', { count: 'exact', head: true })
          .eq('user_id', userId).eq('transaction_type', 'rewarded_ad').gte('created_at', startUtc),
        supabase.from('konecta_coin_transactions').select('created_at').eq('user_id', userId)
          .eq('transaction_type', 'rewarded_ad').order('created_at', { ascending: false }).limit(1).maybeSingle(),
      ]);
      if (walletResult.error) throw walletResult.error;
      if (countResult.error) throw countResult.error;
      if (latestResult.error) throw latestResult.error;
      setBalance(Number(walletResult.data?.balance || 0));
      setTodayCount(Number(countResult.count || 0));
      setLastRewardAt(latestResult.data?.created_at || null);
    } catch (error) {
      console.warn('[KONECTA Coins] Falha ao carregar carteira:', error?.message || error);
      setNotice('Não foi possível atualizar a carteira. Tenta novamente.');
    } finally {
      setLoadingWallet(false);
    }
  }, [supabase, userId]);

  useEffect(() => { void refreshWallet(); }, [refreshWallet]);

  useEffect(() => {
    if (!rewardedAd) return undefined;
    const offLoaded = rewardedAd.addAdEventListener(RewardedAdEventType.LOADED, () => {
      setAdLoaded(true);
      setAdBusy(false);
    });
    const offEarned = rewardedAd.addAdEventListener(RewardedAdEventType.EARNED_REWARD, () => {
      // O evento do dispositivo não credita moedas. A carteira só muda após o callback SSV validado no servidor.
      setCheckingReward(true);
      setNotice('Vídeo concluído. A Google está a validar a recompensa…');
      let attempts = 0;
      const poll = async () => {
        attempts += 1;
        await refreshWallet();
        if (attempts >= 6) {
          setCheckingReward(false);
          setNotice('A validação pode demorar. Atualiza a carteira daqui a pouco.');
          return;
        }
        const timer = setTimeout(poll, 2500);
        return () => clearTimeout(timer);
      };
      const timer = setTimeout(poll, 1800);
      return () => clearTimeout(timer);
    });
    const offClosed = rewardedAd.addAdEventListener(AdEventType.CLOSED, () => {
      setAdLoaded(false);
      setAdBusy(false);
      setTimeout(() => { try { rewardedAd.load(); } catch (_) {} }, 700);
    });
    const offError = rewardedAd.addAdEventListener(AdEventType.ERROR, error => {
      setAdLoaded(false);
      setAdBusy(false);
      setNotice(error?.message ? 'Não foi possível carregar o anúncio. Tenta novamente.' : 'Anúncio indisponível neste momento.');
    });
    try { rewardedAd.load(); } catch (error) {
      setNotice('O módulo de anúncios não está disponível nesta versão.');
    }
    return () => { offLoaded(); offEarned(); offClosed(); offError(); };
  }, [rewardedAd, refreshWallet]);

  const canWatch = todayCount < DAILY_LIMIT && !adBusy && !checkingReward;
  const cooldownRemaining = lastRewardAt ? Math.max(0, 30000 - (clockNow - new Date(lastRewardAt).getTime())) : 0;
  const startCooldown = cooldownRemaining > 0;

  const watchAd = async () => {
    if (!canWatch) return;
    if (startCooldown) {
      Alert.alert('Aguarda um pouco', 'O intervalo entre recompensas é de 30 segundos.');
      return;
    }
    if (!rewardedAd || !adLoaded) {
      setNotice('O anúncio ainda está a carregar. Tenta novamente em instantes.');
      return;
    }
    setAdBusy(true);
    setNotice('');
    try { await rewardedAd.show(); }
    catch (error) {
      setAdBusy(false);
      setNotice('Não foi possível abrir o anúncio. Tenta novamente.');
    }
  };

  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <View style={styles.coinMark}><View style={styles.coinInner}><View style={styles.coinDot}/></View></View>
        <View style={styles.titleWrap}>
          <TextFallback title="Konecta Coins" subtitle="A tua carteira de recompensas"/>
        </View>
        <View style={styles.balanceWrap}>
          <TextFallback value={loadingWallet ? '—' : balance.toLocaleString('pt-AO')} small="COINS"/>
        </View>
      </View>
      <View style={styles.progressRow}>
        <View style={styles.progressTrack}><View style={[styles.progressFill, { width: Math.min(100, (todayCount / DAILY_LIMIT) * 100) + '%' }]}/></View>
        <TextFallback caption={todayCount + '/' + DAILY_LIMIT + ' hoje'}/>
      </View>
      <Pressable onPress={watchAd} disabled={!canWatch || !adLoaded || startCooldown} style={({ pressed }) => [styles.button, (!canWatch || !adLoaded || startCooldown) && styles.buttonDisabled, pressed && styles.buttonPressed]}>
        {adBusy || checkingReward ? <ActivityIndicator color="#FFFFFF" size="small"/> : <TextFallback button="▶  Ver vídeo  ·  +50 Coins"/>}
      </Pressable>
      <TextFallback caption={todayCount >= DAILY_LIMIT ? 'Limite diário atingido. Volta amanhã.' : startCooldown ? 'Intervalo de 30 segundos entre vídeos.' : adLoaded ? 'Até 10 vídeos por dia · recompensa validada no servidor' : 'A preparar anúncio…'}/>
      {!!notice && <TextFallback notice={notice}/>}
      <Pressable onPress={refreshWallet} disabled={loadingWallet} style={styles.refreshButton}>
        <TextFallback refresh={loadingWallet ? 'A atualizar…' : 'Atualizar carteira'}/>
      </Pressable>
    </View>
  );
}

function TextFallback({ title, subtitle, value, small, caption, button, notice, refresh }) {
  const { Text } = require('react-native');
  if (title) return <><Text style={styles.title}>{title}</Text><Text style={styles.subtitle}>{subtitle}</Text></>;
  if (value !== undefined) return <><Text style={styles.balance}>{value}</Text><Text style={styles.balanceLabel}>{small}</Text></>;
  if (button) return <Text style={styles.buttonText}>{button}</Text>;
  if (notice) return <Text style={styles.notice}>{notice}</Text>;
  if (refresh) return <Text style={styles.refreshText}>{refresh}</Text>;
  return <Text style={styles.caption}>{caption}</Text>;
}

const styles = StyleSheet.create({
  card: { marginTop: 15, marginBottom: 5, padding: 15, borderRadius: 18, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#DCE8FA', shadowColor: '#0866FF', shadowOpacity: 0.07, shadowRadius: 12, elevation: 2 },
  topRow: { flexDirection: 'row', alignItems: 'center' },
  coinMark: { width: 43, height: 43, borderRadius: 22, backgroundColor: '#0866FF', alignItems: 'center', justifyContent: 'center', marginRight: 11 },
  coinInner: { width: 27, height: 27, borderRadius: 14, borderWidth: 2, borderColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  coinDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#FFFFFF' },
  titleWrap: { flex: 1 },
  title: { fontSize: 15, fontWeight: '900', color: '#12315C' },
  subtitle: { fontSize: 10, color: '#71829B', marginTop: 3 },
  balanceWrap: { alignItems: 'flex-end' },
  balance: { fontSize: 22, fontWeight: '900', color: '#0866FF', fontVariant: ['tabular-nums'] },
  balanceLabel: { fontSize: 8, fontWeight: '900', color: '#71829B', letterSpacing: 1 },
  progressRow: { flexDirection: 'row', alignItems: 'center', gap: 9, marginTop: 16, marginBottom: 11 },
  progressTrack: { height: 6, flex: 1, borderRadius: 4, backgroundColor: '#E8F0FC', overflow: 'hidden' },
  progressFill: { height: 6, borderRadius: 4, backgroundColor: '#0866FF' },
  caption: { fontSize: 10, color: '#75849B' },
  button: { minHeight: 45, borderRadius: 13, backgroundColor: '#0866FF', alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  buttonDisabled: { backgroundColor: '#9CBCEB' },
  buttonPressed: { opacity: 0.85 },
  buttonText: { color: '#FFFFFF', fontSize: 13, fontWeight: '900' },
  notice: { color: '#B45309', fontSize: 10, marginTop: 7 },
  refreshButton: { alignSelf: 'flex-end', paddingVertical: 7, paddingHorizontal: 3, marginTop: 2 },
  refreshText: { color: '#0866FF', fontSize: 10, fontWeight: '800' },
});
