import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { BarChart3, ChevronRight, Clapperboard, Headphones, Megaphone, Plus, Settings2, Sparkles, Users, Video, Eye, FileText, CircleHelp } from 'lucide-react-native';
import { Text } from '../../components/native/NativeTypography';

const BLUE = '#0866FF';
const INK = '#14243A';
const MUTED = '#718096';
const LINE = '#E8EDF4';

function ActionTile({ icon: Icon, title, subtitle, onPress, tint = '#EAF2FF' }) {
  return <Pressable onPress={onPress} style={({ pressed }) => [styles.actionTile, pressed && { opacity: 0.78, transform: [{ scale: 0.985 }] }]}>
    <View style={[styles.actionIcon, { backgroundColor: tint }]}><Icon size={21} color={BLUE} strokeWidth={2.1}/></View>
    <View style={{ flex: 1, minWidth: 0 }}><Text style={styles.actionTitle}>{title}</Text><Text style={styles.actionSubtitle}>{subtitle}</Text></View>
    <ChevronRight size={18} color="#9AA8B9"/>
  </Pressable>;
}

export default function NativeCreatorStudioScreen({ supabase, userId, setTab }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const load = useCallback(async (quiet = false) => {
    if (!userId) { setItems([]); setLoading(false); return; }
    if (!quiet) setLoading(true);
    setError('');
    try {
      const { data, error: queryError } = await supabase.from('posts')
        .select('id,status,created_at')
        .eq('author_id', userId)
        .order('created_at', { ascending: false })
        .limit(100);
      if (queryError) throw queryError;
      setItems(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(e?.message || 'Não foi possível carregar as estatísticas.');
    } finally { setLoading(false); setRefreshing(false); }
  }, [supabase, userId]);
  useEffect(() => { void load(); }, [load]);
  const stats = useMemo(() => ({
    total: items.length,
    published: items.filter(x => x.status === 'published').length,
    review: items.filter(x => x.status === 'review' || x.status === 'pending').length,
    month: items.filter(x => { const d = new Date(x.created_at); const n = new Date(); return d.getMonth() === n.getMonth() && d.getFullYear() === n.getFullYear(); }).length
  }), [items]);
  const recent = items.slice(0, 4);
  return <ScrollView style={styles.page} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}
    refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); void load(true); }} tintColor={BLUE}/>}>
    <View style={styles.topLine}><View><Text style={styles.eyebrow}>ESPAÇO DO CRIADOR</Text><Text style={styles.heading}>Studio</Text><Text style={styles.subheading}>Cria, gere e acompanha o teu trabalho.</Text></View><View style={styles.topBadge}><Sparkles size={18} color={BLUE}/></View></View>
    <View style={styles.hero}>
      <View style={styles.heroGlow}/><View style={styles.heroTop}><View style={styles.heroMark}><Clapperboard size={22} color="#FFFFFF"/></View><View style={{flex:1}}><Text style={styles.heroEyebrow}>KONECTA CREATOR</Text><Text style={styles.heroTitle}>A tua próxima ideia começa aqui.</Text></View></View>
      <Text style={styles.heroCopy}>Transforma momentos em conteúdo, acompanha a tua evolução e constrói a tua comunidade.</Text>
      <Pressable onPress={() => setTab('Criar')} style={({pressed})=>[styles.primaryButton,pressed&&{opacity:0.86}]}><Plus size={19} color={BLUE}/><Text style={styles.primaryButtonText}>Criar publicação</Text></Pressable>
    </View>
    <View style={styles.sectionHead}><Text style={styles.sectionTitle}>Visão geral</Text><Pressable onPress={()=>load(true)}><Text style={styles.refreshText}>Atualizar</Text></Pressable></View>
    <View style={styles.statsGrid}>
      <View style={styles.stat}><View style={styles.statIcon}><FileText size={17} color={BLUE}/></View><Text style={styles.statValue}>{loading?'—':stats.total}</Text><Text style={styles.statLabel}>Publicações</Text></View>
      <View style={styles.stat}><View style={[styles.statIcon,{backgroundColor:'#EAF8F0'}]}><Eye size={17} color="#15945A"/></View><Text style={styles.statValue}>{loading?'—':stats.published}</Text><Text style={styles.statLabel}>Publicadas</Text></View>
      <View style={styles.stat}><View style={[styles.statIcon,{backgroundColor:'#FFF5E5'}]}><CircleHelp size={17} color="#B7791F"/></View><Text style={styles.statValue}>{loading?'—':stats.review}</Text><Text style={styles.statLabel}>Em análise</Text></View>
      <View style={styles.stat}><View style={[styles.statIcon,{backgroundColor:'#F2EDFF'}]}><BarChart3 size={17} color="#7654D6"/></View><Text style={styles.statValue}>{loading?'—':stats.month}</Text><Text style={styles.statLabel}>Este mês</Text></View>
    </View>
    {error ? <View style={styles.errorBox}><Text style={styles.errorText}>{error}</Text></View> : null}
    <View style={styles.sectionHead}><Text style={styles.sectionTitle}>Ferramentas de criação</Text></View>
    <View style={styles.actionGroup}>
      <ActionTile icon={Video} title="Vídeos" subtitle="Abre o teu espaço de vídeos" onPress={()=>setTab('Vídeos')}/>
      <ActionTile icon={Headphones} title="Biblioteca de música" subtitle="Descobre e escolhe faixas" onPress={()=>setTab('Música')}/>
      <ActionTile icon={Users} title="Público e seguidores" subtitle="Gere a tua presença e ligações" onPress={()=>setTab('Perfil')}/>
      <ActionTile icon={Megaphone} title="Destaques e campanhas" subtitle="Dá mais visibilidade ao conteúdo" onPress={()=>setTab('Destaques')}/>
      <ActionTile icon={Settings2} title="Identidade do criador" subtitle="Atualiza o teu perfil público" onPress={()=>setTab('Perfil')}/>
    </View>
    <View style={styles.sectionHead}><Text style={styles.sectionTitle}>Atividade recente</Text><Pressable onPress={()=>setTab('Perfil')}><Text style={styles.refreshText}>Ver perfil</Text></Pressable></View>
    <View style={styles.recentBox}>
      {loading ? <ActivityIndicator color={BLUE} style={{padding:22}}/> : recent.length ? recent.map((item,index)=><View key={String(item.id)} style={[styles.recentRow,index===recent.length-1&&{borderBottomWidth:0}]}><View style={styles.recentDot}/><View style={{flex:1}}><Text style={styles.recentTitle}>Publicação</Text><Text style={styles.recentDate}>{item.created_at ? new Date(item.created_at).toLocaleDateString('pt-AO') : 'Data indisponível'}</Text></View><View style={[styles.statusPill,item.status==='published'?styles.statusPublished:styles.statusReview]}><Text style={[styles.statusText,item.status==='published'?{color:'#16834A'}:{color:'#946B16'}]}>{item.status==='published'?'Publicada':item.status==='review'?'Em análise':item.status||'Rascunho'}</Text></View></View>) : <View style={styles.empty}><View style={styles.emptyIcon}><Clapperboard size={24} color={BLUE}/></View><Text style={styles.emptyTitle}>Ainda não tens publicações</Text><Text style={styles.emptyCopy}>Quando criares o teu primeiro conteúdo, vais acompanhar aqui a tua atividade.</Text><Pressable onPress={()=>setTab('Criar')}><Text style={styles.emptyLink}>Criar agora</Text></Pressable></View>}
    </View>
    <Text style={styles.footer}>KONECTA Studio · O teu espaço para criar e crescer.</Text>
  </ScrollView>;
}

const styles = StyleSheet.create({
  page:{flex:1,backgroundColor:'#F6F8FC'},content:{paddingHorizontal:17,paddingTop:20,paddingBottom:40},
  topLine:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginBottom:19},eyebrow:{fontSize:9,fontWeight:'900',letterSpacing:1.45,color:BLUE,marginBottom:5},heading:{fontSize:31,fontWeight:'900',letterSpacing:-1.1,color:INK},subheading:{fontSize:12,color:MUTED,marginTop:3},topBadge:{width:43,height:43,borderRadius:15,backgroundColor:'#EAF2FF',alignItems:'center',justifyContent:'center'},
  hero:{overflow:'hidden',borderRadius:23,backgroundColor:'#0B55D9',padding:19,marginBottom:23},heroGlow:{position:'absolute',width:190,height:190,borderRadius:100,backgroundColor:'rgba(255,255,255,0.09)',right:-65,top:-75},heroTop:{flexDirection:'row',alignItems:'center',gap:12},heroMark:{width:47,height:47,borderRadius:16,backgroundColor:'rgba(255,255,255,0.18)',alignItems:'center',justifyContent:'center'},heroEyebrow:{fontSize:9,fontWeight:'900',letterSpacing:1.2,color:'#C9DDFF',marginBottom:4},heroTitle:{fontSize:19,fontWeight:'900',lineHeight:24,color:'#FFFFFF',letterSpacing:-0.35},heroCopy:{fontSize:12,lineHeight:19,color:'#E2EDFF',marginTop:14,marginBottom:16},primaryButton:{height:45,borderRadius:14,backgroundColor:'#FFFFFF',flexDirection:'row',alignItems:'center',justifyContent:'center',gap:8},primaryButtonText:{fontSize:13,fontWeight:'900',color:BLUE},
  sectionHead:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginBottom:11},sectionTitle:{fontSize:16,fontWeight:'900',color:INK,letterSpacing:-0.25},refreshText:{fontSize:11,fontWeight:'800',color:BLUE},
  statsGrid:{flexDirection:'row',flexWrap:'wrap',gap:10,marginBottom:23},stat:{width:'48%',minHeight:105,backgroundColor:'#FFFFFF',borderRadius:17,padding:13,borderWidth:1,borderColor:LINE},statIcon:{width:31,height:31,borderRadius:11,backgroundColor:'#EAF2FF',alignItems:'center',justifyContent:'center',marginBottom:8},statValue:{fontSize:22,fontWeight:'900',color:INK},statLabel:{fontSize:10,fontWeight:'700',color:MUTED,marginTop:2},
  actionGroup:{backgroundColor:'#FFFFFF',borderRadius:19,borderWidth:1,borderColor:LINE,paddingHorizontal:13,marginBottom:23},actionTile:{minHeight:69,flexDirection:'row',alignItems:'center',gap:11,borderBottomWidth:1,borderBottomColor:'#F0F3F7'},actionIcon:{width:42,height:42,borderRadius:14,alignItems:'center',justifyContent:'center'},actionTitle:{fontSize:12,fontWeight:'900',color:INK},actionSubtitle:{fontSize:10,color:MUTED,marginTop:3},
  recentBox:{backgroundColor:'#FFFFFF',borderRadius:19,borderWidth:1,borderColor:LINE,paddingHorizontal:14},recentRow:{minHeight:62,flexDirection:'row',alignItems:'center',gap:10,borderBottomWidth:1,borderBottomColor:'#F0F3F7'},recentDot:{width:9,height:9,borderRadius:5,backgroundColor:BLUE},recentTitle:{fontSize:12,fontWeight:'800',color:INK},recentDate:{fontSize:10,color:MUTED,marginTop:3},statusPill:{paddingHorizontal:9,paddingVertical:5,borderRadius:10},statusPublished:{backgroundColor:'#EAF8F0'},statusReview:{backgroundColor:'#FFF5E5'},statusText:{fontSize:9,fontWeight:'900',textTransform:'capitalize'},empty:{alignItems:'center',padding:22},emptyIcon:{width:54,height:54,borderRadius:18,backgroundColor:'#EAF2FF',alignItems:'center',justifyContent:'center',marginBottom:10},emptyTitle:{fontSize:14,fontWeight:'900',color:INK},emptyCopy:{fontSize:11,lineHeight:17,color:MUTED,textAlign:'center',marginTop:6},emptyLink:{fontSize:12,fontWeight:'900',color:BLUE,marginTop:12},errorBox:{padding:12,borderRadius:12,backgroundColor:'#FFF1F2',marginBottom:15},errorText:{fontSize:11,color:'#B4233A'},footer:{fontSize:10,color:'#97A3B3',textAlign:'center',marginTop:17}
});