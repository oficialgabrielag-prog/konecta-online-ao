import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { BarChart3, ChevronRight, Clapperboard, Headphones, Megaphone, Plus, Sparkles, Users, Video, Eye, FileText, CircleHelp, Clock3, CheckCircle2, LayoutDashboard, ListVideo, ArrowLeft, RefreshCw } from 'lucide-react-native';
import { Text } from '../../components/native/NativeTypography';

const BLUE = '#0866FF';
const INK = '#14243A';
const MUTED = '#718096';
const LINE = '#E8EDF4';

function ActionTile({ icon: Icon, title, subtitle, onPress }) {
  return <Pressable onPress={onPress} style={({ pressed }) => [styles.actionTile, pressed && styles.pressed]}>
    <View style={styles.actionIcon}><Icon size={20} color={BLUE} strokeWidth={2.1}/></View>
    <View style={{ flex: 1, minWidth: 0 }}><Text style={styles.actionTitle}>{title}</Text><Text style={styles.actionSubtitle}>{subtitle}</Text></View>
    <ChevronRight size={18} color="#9AA8B9"/>
  </Pressable>;
}

function SectionTab({ active, icon: Icon, label, onPress }) {
  return <Pressable onPress={onPress} style={[styles.sectionTab, active && styles.sectionTabActive]}>
    <Icon size={15} color={active ? '#FFFFFF' : MUTED}/>
    <Text style={[styles.sectionTabText, active && styles.sectionTabTextActive]}>{label}</Text>
  </Pressable>;
}

export default function NativeCreatorStudioScreen({ supabase, userId, setTab }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [section, setSection] = useState('home');
  const [filter, setFilter] = useState('Todas');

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
      setError(e?.message || 'Não foi possível carregar os teus conteúdos.');
    } finally { setLoading(false); setRefreshing(false); }
  }, [supabase, userId]);

  useEffect(() => { void load(); }, [load]);

  const stats = useMemo(() => {
    const published = items.filter(x => x.status === 'published').length;
    const review = items.filter(x => ['review', 'pending'].includes(String(x.status || '').toLowerCase())).length;
    const month = items.filter(x => {
      const d = new Date(x.created_at); const n = new Date();
      return !Number.isNaN(d.getTime()) && d.getMonth() === n.getMonth() && d.getFullYear() === n.getFullYear();
    }).length;
    return { total: items.length, published, review, month };
  }, [items]);

  const filtered = useMemo(() => items.filter(item => {
    const status = String(item.status || '').toLowerCase();
    if (filter === 'Publicadas') return status === 'published';
    if (filter === 'Em análise') return status === 'review' || status === 'pending';
    if (filter === 'Rascunhos') return status !== 'published' && status !== 'review' && status !== 'pending';
    return true;
  }), [items, filter]);

  const weeklyActivity = useMemo(() => {
    const now = new Date();
    const days = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(now);
      date.setHours(0, 0, 0, 0);
      date.setDate(now.getDate() - (6 - index));
      const count = items.filter(item => {
        const created = new Date(item.created_at);
        return !Number.isNaN(created.getTime()) && created.toDateString() === date.toDateString();
      }).length;
      return { label: date.toLocaleDateString('pt-AO', { weekday: 'short' }).replace('.', ''), count };
    });
    return { days, max: Math.max(1, ...days.map(day => day.count)), total: days.reduce((sum, day) => sum + day.count, 0) };
  }, [items]);

  const go = target => setTab?.(target);
  const statusLabel = status => {
    const value = String(status || '').toLowerCase();
    if (value === 'published') return 'Publicada';
    if (value === 'review' || value === 'pending') return 'Em análise';
    if (value === 'rejected') return 'Não aprovada';
    return 'Rascunho';
  };

  return <ScrollView style={styles.page} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}
    refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); void load(true); }} tintColor={BLUE}/>}>
    <View style={styles.topLine}>
      <View style={{flex:1}}>
        <Text style={styles.eyebrow}>ESPAÇO DO CRIADOR</Text>
        <Text style={styles.heading}>Studio</Text>
        <Text style={styles.subheading}>Cria, gere e acompanha o teu trabalho.</Text>
      </View>
      <Pressable onPress={() => load(true)} style={styles.topAction} accessibilityLabel="Atualizar Studio"><RefreshCw size={18} color={BLUE}/></Pressable>
    </View>

    <View style={styles.tabs}>
      <SectionTab active={section==='home'} icon={LayoutDashboard} label="Painel" onPress={()=>setSection('home')}/>
      <SectionTab active={section==='create'} icon={Plus} label="Criar" onPress={()=>setSection('create')}/>
      <SectionTab active={section==='content'} icon={ListVideo} label="Conteúdos" onPress={()=>setSection('content')}/>
      <SectionTab active={section==='analytics'} icon={BarChart3} label="Análises" onPress={()=>setSection('analytics')}/>
    </View>

    {section === 'home' ? <>
      <View style={styles.hero}>
        <View style={styles.heroTop}>
          <View style={styles.heroMark}><Clapperboard size={22} color="#FFFFFF"/></View>
          <View style={{flex:1}}>
            <Text style={styles.heroEyebrow}>KONECTA · CREATOR STUDIO</Text>
            <Text style={styles.heroTitle}>Transforma ideias em conteúdo.</Text>
          </View>
        </View>
        <Text style={styles.heroCopy}>Tudo o que precisas para gerir os teus conteúdos e acompanhar a tua evolução.</Text>
        <Pressable onPress={() => go('Criar')} style={({pressed})=>[styles.primaryButton,pressed&&styles.pressed]}>
          <Plus size={19} color={BLUE}/><Text style={styles.primaryButtonText}>Criar publicação</Text>
        </Pressable>
      </View>

      <View style={styles.sectionHead}><Text style={styles.sectionTitle}>Visão geral</Text><Pressable onPress={()=>setSection('analytics')}><Text style={styles.link}>Ver análises</Text></Pressable></View>
      <View style={styles.statsGrid}>
        <Stat icon={FileText} value={loading?'—':stats.total} label="Conteúdos"/>
        <Stat icon={CheckCircle2} value={loading?'—':stats.published} label="Publicados" green/>
        <Stat icon={Clock3} value={loading?'—':stats.review} label="Em análise" amber/>
        <Stat icon={BarChart3} value={loading?'—':stats.month} label="Este mês" purple/>
      </View>
      <View style={styles.activityPanel}>
        <View style={styles.activityHead}>
          <View style={{ flex: 1 }}>
            <Text style={styles.activityEyebrow}>MOVIMENTO RECENTE</Text>
            <Text style={styles.activityTitle}>Ritmo de criação</Text>
            <Text style={styles.activitySubtitle}>Publicações criadas nos últimos 7 dias</Text>
          </View>
          <View style={styles.activityTotal}><Text style={styles.activityTotalValue}>{loading ? '—' : weeklyActivity.total}</Text><Text style={styles.activityTotalLabel}>esta semana</Text></View>
        </View>
        <View style={styles.chartBars}>
          {weeklyActivity.days.map((day, index) => <View key={day.label + index} style={styles.chartColumn}>
            <Text style={styles.chartCount}>{loading ? '' : day.count || ''}</Text>
            <View style={styles.chartTrack}><View style={[styles.chartFill, { height: loading ? '8%' : day.count ? Math.max(12, (day.count / weeklyActivity.max) * 100) + '%' : '4%' }]} /></View>
            <Text style={styles.chartDay}>{day.label}</Text>
          </View>)}
        </View>
      </View>

      {error ? <View style={styles.errorBox}><Text style={styles.errorText}>{error}</Text></View> : null}

      <View style={styles.sectionHead}><Text style={styles.sectionTitle}>Ferramentas</Text></View>
      <View style={styles.actionGroup}>
        <ActionTile icon={Video} title="Vídeos" subtitle="Publica e gere os teus vídeos" onPress={()=>go('Vídeos')}/>
        <ActionTile icon={Headphones} title="Biblioteca de música" subtitle="Encontra faixas para os teus conteúdos" onPress={()=>go('Música')}/>
        <ActionTile icon={Users} title="Público e perfil" subtitle="Vê a tua presença e ligações" onPress={()=>go('Perfil')}/>
        <ActionTile icon={Megaphone} title="Destaques" subtitle="Descobre opções de promoção" onPress={()=>go('Destaques')}/>
      </View>

      <View style={styles.sectionHead}><Text style={styles.sectionTitle}>Atividade recente</Text><Pressable onPress={()=>setSection('content')}><Text style={styles.link}>Ver tudo</Text></Pressable></View>
      <View style={styles.recentBox}>
        {loading ? <ActivityIndicator color={BLUE} style={{padding:22}}/> : items.length ? items.slice(0,4).map((item,index)=><RecentItem key={String(item.id)} item={item} last={index===Math.min(items.length,4)-1} statusLabel={statusLabel}/>) :
          <EmptyState onCreate={()=>go('Criar')}/>}
      </View>
      <Text style={styles.footer}>KONECTA Studio · O teu espaço para criar e crescer.</Text>
    </> : null}

    {section === 'create' ? <>
      <View style={styles.createIntro}>
        <View style={styles.createIntroIcon}><Sparkles size={22} color={BLUE}/></View>
        <Text style={styles.createIntroTitle}>O que vamos criar hoje?</Text>
        <Text style={styles.createIntroCopy}>Escolhe um formato. O Studio abre a ferramenta certa para preparares e publicares o teu conteúdo.</Text>
      </View>
      <View style={styles.createChoices}>
        <CreateChoice icon={FileText} title="Publicação" detail="Texto, fotografia e música" tag="FEED" onPress={()=>go('Criar')}/>
        <CreateChoice icon={Video} title="Vídeo" detail="Prepara um vídeo para a comunidade" tag="VÍDEO" onPress={()=>go('Criar')}/>
        <CreateChoice icon={Users} title="Comunidade" detail="Partilha uma ideia com um grupo" tag="GRUPO" onPress={()=>go('Comunidades')}/>
        <CreateChoice icon={Megaphone} title="Destaque" detail="Explora opções para promover conteúdo" tag="PROMOÇÃO" onPress={()=>go('Destaques')}/>
        <CreateChoice icon={Headphones} title="Música" detail="Escolhe uma faixa para a tua criação" tag="ÁUDIO" onPress={()=>go('Música')}/>
      </View>
      <View style={styles.workflow}>
        <Text style={styles.workflowTitle}>O teu processo de criação</Text>
        <View style={styles.workflowStep}><View style={styles.workflowNumber}><Text style={styles.workflowNumberText}>1</Text></View><View style={{flex:1}}><Text style={styles.workflowStepTitle}>Escolhe o formato</Text><Text style={styles.workflowStepCopy}>Publicação, vídeo ou partilha numa comunidade.</Text></View></View>
        <View style={styles.workflowStep}><View style={styles.workflowNumber}><Text style={styles.workflowNumberText}>2</Text></View><View style={{flex:1}}><Text style={styles.workflowStepTitle}>Prepara o conteúdo</Text><Text style={styles.workflowStepCopy}>Adiciona texto, imagem, vídeo ou música.</Text></View></View>
        <View style={[styles.workflowStep,{borderBottomWidth:0}]}><View style={styles.workflowNumber}><Text style={styles.workflowNumberText}>3</Text></View><View style={{flex:1}}><Text style={styles.workflowStepTitle}>Envia para análise</Text><Text style={styles.workflowStepCopy}>Acompanha a aprovação no gestor de conteúdos.</Text></View></View>
      </View>
    </> : null}

    {section === 'content' ? <>
      <View style={styles.pageHeading}>
        <Pressable onPress={()=>setSection('home')} style={styles.backButton}><ArrowLeft size={18} color={INK}/></Pressable>
        <View style={{flex:1}}><Text style={styles.pageTitle}>Os teus conteúdos</Text><Text style={styles.pageSubtitle}>Acompanha o estado das tuas publicações.</Text></View>
      </View>
      <View style={styles.filterRow}>
        {['Todas','Publicadas','Em análise','Rascunhos'].map(value=><Pressable key={value} onPress={()=>setFilter(value)} style={[styles.filterChip,filter===value&&styles.filterChipActive]}><Text style={[styles.filterText,filter===value&&styles.filterTextActive]}>{value}</Text></Pressable>)}
      </View>
      {error ? <View style={styles.errorBox}><Text style={styles.errorText}>{error}</Text></View> : null}
      <View style={styles.recentBox}>
        {loading ? <ActivityIndicator color={BLUE} style={{padding:22}}/> : filtered.length ? filtered.map((item,index)=><RecentItem key={String(item.id)} item={item} last={index===filtered.length-1} statusLabel={statusLabel}/>) :
          <View style={styles.empty}><View style={styles.emptyIcon}><FileText size={23} color={BLUE}/></View><Text style={styles.emptyTitle}>Nada por aqui</Text><Text style={styles.emptyCopy}>Não existem publicações nesta categoria.</Text><Pressable onPress={()=>setFilter('Todas')}><Text style={styles.emptyLink}>Ver todos os conteúdos</Text></Pressable></View>}
      </View>
      <Pressable onPress={()=>go('Criar')} style={styles.createOutline}><Plus size={18} color={BLUE}/><Text style={styles.createOutlineText}>Criar novo conteúdo</Text></Pressable>
    </> : null}

    {section === 'analytics' ? <>
      <View style={styles.pageHeading}>
        <Pressable onPress={()=>setSection('home')} style={styles.backButton}><ArrowLeft size={18} color={INK}/></Pressable>
        <View style={{flex:1}}><Text style={styles.pageTitle}>Análises</Text><Text style={styles.pageSubtitle}>Indicadores reais das tuas publicações.</Text></View>
      </View>
      <View style={styles.statsGrid}>
        <Stat icon={FileText} value={loading?'—':stats.total} label="Total de conteúdos"/>
        <Stat icon={CheckCircle2} value={loading?'—':stats.published} label="Publicados" green/>
        <Stat icon={Clock3} value={loading?'—':stats.review} label="Em análise" amber/>
        <Stat icon={BarChart3} value={loading?'—':stats.month} label="Criados este mês" purple/>
      </View>
      <View style={styles.insight}>
        <View style={styles.insightIcon}><Sparkles size={19} color={BLUE}/></View>
        <View style={{flex:1}}><Text style={styles.insightTitle}>Sugestão para o próximo passo</Text><Text style={styles.insightCopy}>{stats.total === 0 ? 'Cria a tua primeira publicação para começares a acompanhar a tua atividade.' : stats.review > 0 ? 'Tens conteúdos em análise. Consulta o estado das publicações e acompanha a aprovação.' : 'Mantém uma publicação regular e usa o separador Conteúdos para acompanhar o teu histórico.'}</Text></View>
      </View>
      <Text style={styles.disclaimer}>As métricas de visualizações, alcance e seguidores ainda não estão disponíveis nesta ligação de dados. Não mostramos números estimados.</Text>
      <Pressable onPress={()=>setSection('content')} style={styles.createOutline}><ListVideo size={18} color={BLUE}/><Text style={styles.createOutlineText}>Abrir gestor de conteúdos</Text></Pressable>
    </> : null}
  </ScrollView>;
}

function CreateChoice({icon:Icon,title,detail,tag,onPress}) {
  return <Pressable onPress={onPress} style={({pressed})=>[styles.createChoice,pressed&&styles.pressed]}>
    <View style={styles.createChoiceIcon}><Icon size={21} color={BLUE} strokeWidth={2.1}/></View>
    <View style={{flex:1,minWidth:0}}><Text style={styles.createChoiceTitle}>{title}</Text><Text style={styles.createChoiceDetail}>{detail}</Text></View>
    <View style={styles.createChoiceEnd}><Text style={styles.createChoiceTag}>{tag}</Text><ChevronRight size={17} color="#91A0B2"/></View>
  </Pressable>;
}

function Stat({icon:Icon,value,label,green=false,amber=false,purple=false}) {
  const color=green?'#15945A':amber?'#B7791F':purple?'#7654D6':BLUE;
  const bg=green?'#EAF8F0':amber?'#FFF5E5':purple?'#F2EDFF':'#EAF2FF';
  return <View style={styles.stat}><View style={[styles.statIcon,{backgroundColor:bg}]}><Icon size={17} color={color}/></View><Text style={styles.statValue}>{value}</Text><Text style={styles.statLabel}>{label}</Text></View>;
}

function RecentItem({item,last,statusLabel}) {
  const published=String(item.status||'').toLowerCase()==='published';
  return <View style={[styles.recentRow,last&&{borderBottomWidth:0}]}>
    <View style={[styles.recentDot,{backgroundColor:published?'#15945A':BLUE}]}/>
    <View style={{flex:1}}><Text style={styles.recentTitle}>Publicação</Text><Text style={styles.recentDate}>{item.created_at?new Date(item.created_at).toLocaleDateString('pt-AO'):'Data indisponível'}</Text></View>
    <View style={[styles.statusPill,published?styles.statusPublished:styles.statusReview]}><Text style={[styles.statusText,published?{color:'#16834A'}:{color:'#946B16'}]}>{statusLabel(item.status)}</Text></View>
  </View>;
}

function EmptyState({onCreate}) {
  return <View style={styles.empty}><View style={styles.emptyIcon}><Clapperboard size={24} color={BLUE}/></View><Text style={styles.emptyTitle}>Ainda não tens publicações</Text><Text style={styles.emptyCopy}>Quando criares o teu primeiro conteúdo, vais acompanhar aqui a tua atividade.</Text><Pressable onPress={onCreate}><Text style={styles.emptyLink}>Criar agora</Text></Pressable></View>;
}

const styles = StyleSheet.create({
  page:{flex:1,backgroundColor:'#F4F7FC'},content:{paddingHorizontal:17,paddingTop:18,paddingBottom:42},
  createIntro:{backgroundColor:'#EAF2FF',borderRadius:22,padding:19,marginBottom:15,borderWidth:1,borderColor:'#D9E7FF'},createIntroIcon:{width:44,height:44,borderRadius:15,backgroundColor:'#FFFFFF',alignItems:'center',justifyContent:'center',marginBottom:12},createIntroTitle:{fontSize:20,fontWeight:'900',letterSpacing:-0.55,color:INK},createIntroCopy:{fontSize:11,lineHeight:18,color:'#53657D',marginTop:6},
  createChoices:{backgroundColor:'#FFFFFF',borderWidth:1,borderColor:LINE,borderRadius:20,paddingHorizontal:13,marginBottom:16},createChoice:{minHeight:76,flexDirection:'row',alignItems:'center',gap:12,borderBottomWidth:1,borderBottomColor:'#EFF3F8'},createChoiceIcon:{width:46,height:46,borderRadius:15,backgroundColor:'#EAF2FF',alignItems:'center',justifyContent:'center'},createChoiceTitle:{fontSize:13,fontWeight:'900',color:INK},createChoiceDetail:{fontSize:10,color:MUTED,marginTop:4},createChoiceEnd:{alignItems:'flex-end',gap:5},createChoiceTag:{fontSize:8,fontWeight:'900',letterSpacing:.8,color:'#8291A5'},
  workflow:{backgroundColor:'#FFFFFF',borderWidth:1,borderColor:LINE,borderRadius:19,paddingHorizontal:15,paddingTop:15},workflowTitle:{fontSize:14,fontWeight:'900',color:INK,marginBottom:7},workflowStep:{minHeight:66,flexDirection:'row',alignItems:'center',gap:12,borderBottomWidth:1,borderBottomColor:'#F0F3F7'},workflowNumber:{width:28,height:28,borderRadius:10,backgroundColor:'#EAF2FF',alignItems:'center',justifyContent:'center'},workflowNumberText:{fontSize:11,fontWeight:'900',color:BLUE},workflowStepTitle:{fontSize:11,fontWeight:'900',color:INK},workflowStepCopy:{fontSize:10,color:MUTED,marginTop:3},

  pressed:{opacity:0.78,transform:[{scale:0.985}]},
  topLine:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginBottom:17},eyebrow:{fontSize:9,fontWeight:'900',letterSpacing:1.45,color:BLUE,marginBottom:5},heading:{fontSize:31,fontWeight:'900',letterSpacing:-1.1,color:INK},subheading:{fontSize:12,color:MUTED,marginTop:3},topAction:{width:42,height:42,borderRadius:15,backgroundColor:'#EAF2FF',alignItems:'center',justifyContent:'center'},
  tabs:{flexDirection:'row',gap:7,marginBottom:18},sectionTab:{flex:1,minHeight:39,borderRadius:13,backgroundColor:'#FFFFFF',borderWidth:1,borderColor:LINE,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:6},sectionTabActive:{backgroundColor:BLUE,borderColor:BLUE},sectionTabText:{fontSize:10,fontWeight:'800',color:MUTED},sectionTabTextActive:{color:'#FFFFFF'},
  hero:{overflow:'hidden',borderRadius:25,backgroundColor:'#075CE5',padding:20,marginBottom:23,borderWidth:1,borderColor:'#075CE5'},heroTop:{flexDirection:'row',alignItems:'center',gap:12},heroMark:{width:46,height:46,borderRadius:15,backgroundColor:'rgba(255,255,255,0.18)',alignItems:'center',justifyContent:'center'},heroEyebrow:{fontSize:9,fontWeight:'900',letterSpacing:1.2,color:'#DCE9FF',marginBottom:4},heroTitle:{fontSize:20,fontWeight:'900',lineHeight:25,color:'#FFFFFF',letterSpacing:-0.55},heroCopy:{fontSize:12,lineHeight:19,color:'#EAF2FF',marginTop:13,marginBottom:15},primaryButton:{height:44,borderRadius:14,backgroundColor:'#FFFFFF',flexDirection:'row',alignItems:'center',justifyContent:'center',gap:8},primaryButtonText:{fontSize:13,fontWeight:'900',color:BLUE},
  sectionHead:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginBottom:11},sectionTitle:{fontSize:16,fontWeight:'900',color:INK,letterSpacing:-0.25},link:{fontSize:11,fontWeight:'800',color:BLUE},
  statsGrid:{flexDirection:'row',flexWrap:'wrap',gap:10,marginBottom:16},stat:{width:'48%',minHeight:102,backgroundColor:'#FFFFFF',borderRadius:16,padding:12,borderWidth:1,borderColor:LINE},statIcon:{width:30,height:30,borderRadius:10,backgroundColor:'#EAF2FF',alignItems:'center',justifyContent:'center',marginBottom:7},statValue:{fontSize:22,fontWeight:'900',color:INK},statLabel:{fontSize:10,fontWeight:'700',color:MUTED,marginTop:2},
  actionGroup:{backgroundColor:'#FFFFFF',borderRadius:18,borderWidth:1,borderColor:LINE,paddingHorizontal:13,marginBottom:22},actionTile:{minHeight:67,flexDirection:'row',alignItems:'center',gap:11,borderBottomWidth:1,borderBottomColor:'#F0F3F7'},actionIcon:{width:41,height:41,borderRadius:13,backgroundColor:'#EAF2FF',alignItems:'center',justifyContent:'center'},actionTitle:{fontSize:12,fontWeight:'900',color:INK},actionSubtitle:{fontSize:10,color:MUTED,marginTop:3},
  recentBox:{backgroundColor:'#FFFFFF',borderRadius:18,borderWidth:1,borderColor:LINE,paddingHorizontal:14},recentRow:{minHeight:61,flexDirection:'row',alignItems:'center',gap:10,borderBottomWidth:1,borderBottomColor:'#F0F3F7'},recentDot:{width:9,height:9,borderRadius:5,backgroundColor:BLUE},recentTitle:{fontSize:12,fontWeight:'800',color:INK},recentDate:{fontSize:10,color:MUTED,marginTop:3},statusPill:{paddingHorizontal:9,paddingVertical:5,borderRadius:10},statusPublished:{backgroundColor:'#EAF8F0'},statusReview:{backgroundColor:'#FFF5E5'},statusText:{fontSize:9,fontWeight:'900'},empty:{alignItems:'center',padding:22},emptyIcon:{width:54,height:54,borderRadius:18,backgroundColor:'#EAF2FF',alignItems:'center',justifyContent:'center',marginBottom:10},emptyTitle:{fontSize:14,fontWeight:'900',color:INK},emptyCopy:{fontSize:11,lineHeight:17,color:MUTED,textAlign:'center',marginTop:6},emptyLink:{fontSize:12,fontWeight:'900',color:BLUE,marginTop:12},
  pageHeading:{flexDirection:'row',alignItems:'center',gap:11,marginBottom:18},backButton:{width:39,height:39,borderRadius:13,backgroundColor:'#FFFFFF',borderWidth:1,borderColor:LINE,alignItems:'center',justifyContent:'center'},pageTitle:{fontSize:20,fontWeight:'900',color:INK},pageSubtitle:{fontSize:11,color:MUTED,marginTop:3},filterRow:{flexDirection:'row',flexWrap:'wrap',gap:7,marginBottom:14},filterChip:{paddingHorizontal:12,paddingVertical:8,borderRadius:18,backgroundColor:'#FFFFFF',borderWidth:1,borderColor:LINE},filterChipActive:{backgroundColor:BLUE,borderColor:BLUE},filterText:{fontSize:10,fontWeight:'800',color:MUTED},filterTextActive:{color:'#FFFFFF'},
  createOutline:{height:47,borderRadius:14,borderWidth:1,borderColor:'#CFE0FF',backgroundColor:'#FFFFFF',alignItems:'center',justifyContent:'center',flexDirection:'row',gap:8,marginTop:15},createOutlineText:{fontSize:12,fontWeight:'900',color:BLUE},
  insight:{flexDirection:'row',gap:12,backgroundColor:'#FFFFFF',borderWidth:1,borderColor:LINE,borderRadius:17,padding:15,marginTop:1},insightIcon:{width:37,height:37,borderRadius:12,backgroundColor:'#EAF2FF',alignItems:'center',justifyContent:'center'},insightTitle:{fontSize:12,fontWeight:'900',color:INK},insightCopy:{fontSize:11,lineHeight:17,color:MUTED,marginTop:4},disclaimer:{fontSize:10,lineHeight:16,color:MUTED,marginTop:12,marginBottom:5,paddingHorizontal:2},
  activityPanel:{backgroundColor:'#FFFFFF',borderRadius:20,borderWidth:1,borderColor:'#E5ECF5',padding:16,marginBottom:22,shadowColor:'#15345B',shadowOpacity:0.045,shadowRadius:12,shadowOffset:{width:0,height:5},elevation:2},
  activityHead:{flexDirection:'row',alignItems:'center',gap:10},activityEyebrow:{fontSize:8,fontWeight:'900',letterSpacing:1.25,color:BLUE,marginBottom:5},activityTitle:{fontSize:16,fontWeight:'900',color:INK,letterSpacing:-0.3},activitySubtitle:{fontSize:10,color:MUTED,marginTop:4},activityTotal:{minWidth:74,alignItems:'flex-end'},activityTotalValue:{fontSize:25,fontWeight:'900',color:BLUE},activityTotalLabel:{fontSize:9,fontWeight:'700',color:MUTED,marginTop:1},
  chartBars:{height:104,flexDirection:'row',alignItems:'flex-end',justifyContent:'space-between',gap:8,marginTop:17},chartColumn:{flex:1,height:'100%',alignItems:'center',justifyContent:'flex-end'},chartCount:{height:14,fontSize:9,fontWeight:'800',color:BLUE},chartTrack:{width:'100%',height:68,backgroundColor:'#F0F4FA',borderRadius:8,overflow:'hidden',justifyContent:'flex-end'},chartFill:{width:'100%',backgroundColor:BLUE,borderRadius:8,minHeight:3},chartDay:{fontSize:9,fontWeight:'700',color:'#8A98AA',marginTop:7},
  errorBox:{padding:12,borderRadius:12,backgroundColor:'#FFF1F2',marginBottom:15},errorText:{fontSize:11,color:'#B4233A'},footer:{fontSize:10,color:'#97A3B3',textAlign:'center',marginTop:17}
});
