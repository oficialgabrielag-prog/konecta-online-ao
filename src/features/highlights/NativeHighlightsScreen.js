import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { VideoView, useVideoPlayer } from 'expo-video';
import KonectaIcon from '../../../NativeIcon';
import { theme } from '../../theme/theme';
import { KONECTA_COLORS, KONECTA_RADII } from '../../design-system/tokens';
import { fetchNativeHighlights } from './nativeHighlightsService';

const C = { ...theme.colors, ...KONECTA_COLORS, blue: KONECTA_COLORS.primary, ink: KONECTA_COLORS.text, line: KONECTA_COLORS.border, soft: KONECTA_COLORS.surfaceSoft };
const Play = props => <KonectaIcon name="play" {...props} />;
const Heart = props => <KonectaIcon name="heart" {...props} />;
const MessageCircle = props => <KonectaIcon name="messages" {...props} />;
const Share2 = props => <KonectaIcon name="share" {...props} />;
const ChevronLeft = props => <KonectaIcon name="back" {...props} />;

function NativeHighlightVideo({uri}) {
  const [playing,setPlaying]=useState(false);
  const player=useVideoPlayer(uri,instance=>{instance.loop=true;instance.muted=false;instance.pause();});
  const toggle=()=>{
    if(playing)player.pause();
    else player.play();
    setPlaying(value=>!value);
  };
  return (
    <Pressable onPress={toggle} style={{width:'100%',height:230,borderRadius:14,backgroundColor:'#101828',overflow:'hidden',alignItems:'center',justifyContent:'center'}}>
      <VideoView player={player} style={{width:'100%',height:'100%'}} nativeControls={false} contentFit="contain"/>
      {!playing?<View pointerEvents="none" style={{position:'absolute',width:54,height:54,borderRadius:27,backgroundColor:'rgba(0,0,0,0.55)',alignItems:'center',justifyContent:'center'}}><KonectaIcon name="play" size={26} color="#FFFFFF"/></View>:null}
    </Pressable>
  );
}

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: C.white },
  brandHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 15, paddingHorizontal: 2 },
  brandName: { color: C.blue, fontSize: 25, fontWeight: '900', letterSpacing: -0.8 },
  brandSubtitle: { color: C.muted, fontSize: 11, fontWeight: '700', marginTop: 1 },
  promoHero: { minHeight: 226, backgroundColor: C.blue, borderRadius: 24, paddingHorizontal: 20, paddingTop: 20, paddingBottom: 18, marginBottom: 16, overflow: 'hidden', justifyContent: 'space-between', elevation: 5, shadowColor: C.blue, shadowOpacity: 0.22, shadowRadius: 14, shadowOffset: { width: 0, height: 7 } },
  promoHeroTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 13 },
  promoEyebrow: { color: 'rgba(255,255,255,0.86)', fontSize: 10, fontWeight: '800', letterSpacing: 1.15 },
  promoMark: { width: 76, height: 76, borderRadius: 25, backgroundColor: '#F7C948', alignItems: 'center', justifyContent: 'center', elevation: 8, shadowColor: '#F7C948', shadowOpacity: 0.5, shadowRadius: 16, shadowOffset: { width: 0, height: 5 } },
  promoTitle: { color: '#FFFFFF', fontSize: 27, lineHeight: 31, fontWeight: '900', letterSpacing: -0.75, maxWidth: 300 },
  promoCopy: { color: 'rgba(255,255,255,0.94)', fontSize: 14, lineHeight: 20, marginTop: 8, maxWidth: 300 },
  promoRule: { width: 34, height: 3, borderRadius: 2, backgroundColor: '#F7C948', marginTop: 14 },
  showcaseWrap: { marginBottom: 17 },
  showcaseHeading: { fontSize: 14, fontWeight: '900', color: C.ink, letterSpacing: 0.45, marginBottom: 9 },
  showcaseCard: { height: 218, borderRadius: 20, overflow: 'hidden', backgroundColor: C.blue, borderWidth: 1, borderColor: '#D9E7F8', elevation: 4, shadowColor: C.blue, shadowOpacity: 0.18, shadowRadius: 12, shadowOffset: { width: 0, height: 5 } },
  showcaseImage: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' },
  showcaseShade: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(5,22,43,0.48)' },
  showcaseContent: { flex: 1, justifyContent: 'space-between', padding: 14 },
  showcaseTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  showcasePill: { backgroundColor: 'rgba(8,102,255,0.94)', borderRadius: 20, paddingHorizontal: 10, paddingVertical: 6 },
  showcasePillText: { color: '#FFFFFF', fontSize: 9, fontWeight: '900', letterSpacing: 0.7 },
  showcasePlay: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.94)', alignItems: 'center', justifyContent: 'center' },
  showcaseBottom: { gap: 5 },
  showcaseTitle: { color: '#FFFFFF', fontSize: 17, lineHeight: 22, fontWeight: '900' },
  showcaseMeta: { color: 'rgba(255,255,255,0.9)', fontSize: 11, fontWeight: '700' },
  showcaseEmpty: { height: 112, borderRadius: 15, backgroundColor: C.soft, borderWidth: 1, borderColor: C.line, justifyContent: 'center', alignItems: 'center', padding: 14 },
  content: { paddingHorizontal: 14, paddingTop: 12, paddingBottom: 30 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  lineTitle: { fontSize: 14, fontWeight: '800', color: C.ink },
  note: { fontSize: 13, color: C.muted, lineHeight: 20, marginBottom: 6 },
  highlightCard: { width: '100%', minWidth: 0, backgroundColor: C.white, borderRadius: 18, padding: 14, marginBottom: 12, borderWidth: 1, borderColor: '#DCE8F8', shadowColor: C.blue, shadowOpacity: 0.09, shadowRadius: 9, shadowOffset: { width: 0, height: 3 }, elevation: 3 },
  highlightImage: { width: '100%', height: 230, aspectRatio: undefined, borderRadius: 14, marginBottom: 9, backgroundColor: C.soft },
  highlightActions: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'nowrap', gap: 2, borderTopWidth: 1, borderTopColor: C.line, marginTop: 9, paddingTop: 8 },
  highlightAction: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingVertical: 9, minHeight: 42 },
  highlightActionText: { fontSize: 12, fontWeight: '800', color: C.muted, flexShrink: 1 },
  highlightCategory: { paddingHorizontal: 18, paddingVertical: 13, borderRadius: 24, backgroundColor: '#EEF4FF', borderWidth: 1, borderColor: '#E4ECFA' },
  modeRow: { flexDirection: 'row', gap: 9, marginBottom: 11 },
  modeTab: { flex: 1, minHeight: 42, borderRadius: 22, backgroundColor: '#EEF4FF', borderWidth: 1, borderColor: '#E4ECFA', alignItems: 'center', justifyContent: 'center' },
  modeTabActive: { backgroundColor: C.blue, borderColor: C.blue },
  modeTabText: { fontSize: 14, fontWeight: '900', color: C.ink },
  highlightCategoryActive: { backgroundColor: C.blue },
  categoryText: { fontSize: 14, fontWeight: '800', color: C.ink },
});

export default function DestaqueScreen({ supabase, userId, onBack, onOpenPin, onLike, onComment, onShare, onPlayMusic, onOpenAuthor }) {
  const [items,setItems]=useState([]);
  const [showcaseVideos,setShowcaseVideos]=useState([]);
  const [promotionLevels,setPromotionLevels]=useState([]);
  const [loading,setLoading]=useState(true);
  const [category,setCategory]=useState('Todos');
  const [viewMode,setViewMode]=useState('normal');
  const [metrics,setMetrics]=useState({});
  const heroEntrance = useRef(new Animated.Value(0)).current;
  const priceTickerX = useRef(new Animated.Value(0)).current;
  const [priceTickerContentWidth,setPriceTickerContentWidth] = useState(1120);
  useEffect(() => {
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(priceTickerX,{toValue:-priceTickerContentWidth,duration:Math.max(14000,Math.round(priceTickerContentWidth*28)),useNativeDriver:true}),
      Animated.timing(priceTickerX,{toValue:0,duration:0,useNativeDriver:true})
    ]));
    loop.start();
    return () => loop.stop();
  },[priceTickerX,priceTickerContentWidth]);
  useEffect(() => {
    Animated.timing(heroEntrance, { toValue: 1, duration: 520, useNativeDriver: true }).start();
    return () => heroEntrance.stopAnimation();
  }, [heroEntrance]);
  const categories=['Todos','Vídeos','Fotos','Música','Comunidades'];

  const loadHighlights=async()=>{
    setLoading(true);
    try {
      const result = await fetchNativeHighlights(supabase, userId);
      setItems(result.items);
      setShowcaseVideos(result.showcaseVideos);
      setMetrics(result.metrics);
      setPromotionLevels(result.promotionLevels || []);
    } catch(error) {
      console.warn('[KONECTA Destaques] falha ao carregar:', error?.message || error);
      setItems([]);
      setShowcaseVideos([]);
      setMetrics({});
      setPromotionLevels([]);
    } finally {
      setLoading(false);
    }
  };
  useEffect(()=>{loadHighlights();},[supabase,userId]);
  const showcaseItems = useMemo(() => {
    const pinnedPosts = items
      .filter(item => item.post_id && item.category_resolved !== 'Vídeos' && !!item.display_image_url)
      .sort((a,b) => (Number(b.promotion_priority)||0)-(Number(a.promotion_priority)||0) || (metrics[b.post_id]?.likes || 0) - (metrics[a.post_id]?.likes || 0))
      .slice(0,5);
    // The service already returns videos newest-first; preserve stable order
    // so unrelated metric updates do not reshuffle the featured carousel.
    const featuredVideos = showcaseVideos.slice(0, 5);
    return [...pinnedPosts, ...featuredVideos];
  }, [items, metrics, showcaseVideos]);
  const [showcaseIndex,setShowcaseIndex]=useState(0);
  const showcaseTurn = useRef(new Animated.Value(0)).current;
  const activeShowcase = showcaseItems.length ? showcaseItems[showcaseIndex % showcaseItems.length] : null;
  useEffect(() => { setShowcaseIndex(0); }, [showcaseItems.length]);
  useEffect(() => {
    if (showcaseItems.length < 2) return;
    const timer = setInterval(() => {
      Animated.timing(showcaseTurn, { toValue: 1, duration: 360, useNativeDriver: true }).start(({finished}) => {
        if (!finished) return;
        setShowcaseIndex(index => (index + 1) % showcaseItems.length);
        showcaseTurn.setValue(-1);
        Animated.timing(showcaseTurn, { toValue: 0, duration: 420, useNativeDriver: true }).start();
      });
    }, 6200);
    return () => clearInterval(timer);
  }, [showcaseItems.length, showcaseTurn]);
  const showcaseTransform = {
    opacity: showcaseTurn.interpolate({inputRange:[-1,0,1],outputRange:[0,1,0]}),
    transform: [
      {perspective:900},
      {rotateY:showcaseTurn.interpolate({inputRange:[-1,0,1],outputRange:['-82deg','0deg','82deg']})},
      {translateX:showcaseTurn.interpolate({inputRange:[-1,0,1],outputRange:[-8,0,8]})}
    ]
  };
  const normalItems=items.filter(item=>(Number(item.promotion_priority)||0)<=0);
  const topItems=items.filter(item=>(Number(item.promotion_priority)||0)>0).slice().sort((a,b)=>(Number(b.promotion_priority)||0)-(Number(a.promotion_priority)||0));
  const visible=(viewMode==='top'?topItems:normalItems).filter(item=>category==='Todos'||item.category_resolved===category);
  const dateLabel=value=>{if(!value)return 'Destaque recente';const d=new Date(value);return Number.isNaN(d.getTime())?'Destaque recente':d.toLocaleDateString('pt-PT',{day:'2-digit',month:'short',year:'numeric'});};
  const toggleHighlightLike=async(postId)=>{
    if(!userId||!postId)return;
    const current=metrics[postId]||{likes:0,comments:0,liked:false};
    const next={...current,likes:Math.max(0,current.likes+(current.liked?-1:1)),liked:!current.liked};
    setMetrics(map=>({...map,[postId]:next}));
    const result=current.liked
      ? await supabase.from('post_reactions').delete().match({post_id:postId,user_id:userId})
      : await supabase.from('post_reactions').insert({post_id:postId,user_id:userId,reaction:'like'});
    if(result.error){
      console.warn('[KONECTA Destaques] reação não guardada:',result.error.message);
      setMetrics(map=>({...map,[postId]:current}));
    }
  };

  return <ScrollView style={s.page} contentContainerStyle={s.content}>
    <View style={s.brandHeader}><View><Text style={s.brandName}>KONECTA</Text><Text style={s.brandSubtitle}>Vitrine da comunidade</Text></View><View style={{width:42,height:42,borderRadius:21,backgroundColor:C.primarySoft,alignItems:'center',justifyContent:'center'}}><KonectaIcon name="search" size={21} color={C.blue}/></View></View>
    {viewMode==='normal'?<Animated.View style={[s.promoHero,{opacity:heroEntrance,transform:[{translateY:heroEntrance.interpolate({inputRange:[0,1],outputRange:[10,0]})}]}]}>
      <View style={s.promoHeroTop}>
        <Text style={s.promoEyebrow}>KONECTA  /  VITRINE</Text>
        <View style={s.promoMark}><Text style={{fontSize:22,color:C.blue}}>★</Text></View>
      </View>
      <Text style={s.promoTitle}>Ideias que merecem ser vistas.</Text>
      <Text style={s.promoCopy}>Descubra publicações, talentos e iniciativas em evidência na comunidade.</Text>
      <View style={s.promoRule}/>
    </Animated.View>:<View style={[s.promoHero,{backgroundColor:C.blue}]}><Text style={s.promoEyebrow}>KONECTA / SELEÇÃO EDITORIAL</Text><Text style={s.promoTitle}>Publicações mais destacadas.</Text><Text style={s.promoCopy}>Uma página exclusiva para conteúdos com maior prioridade de promoção.</Text></View>}
    <View style={s.modeRow}>
      <Pressable onPress={()=>setViewMode('normal')} style={[s.modeTab,viewMode==='normal'&&s.modeTabActive]}><Text style={[s.modeTabText,viewMode==='normal'&&{color:C.white}]}>Destaques</Text></Pressable>
      <Pressable onPress={()=>setViewMode('top')} style={[s.modeTab,viewMode==='top'&&s.modeTabActive]}><Text style={[s.modeTabText,viewMode==='top'&&{color:C.white}]}>Mais destacados ★</Text></Pressable>
    </View>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:8,paddingVertical:5,paddingBottom:14}}>{categories.map(label=><Pressable key={label} onPress={()=>setCategory(label)} style={[s.highlightCategory,category===label&&s.highlightCategoryActive]}><Text style={[s.categoryText,category===label&&{color:C.white}]}>{label==='Todos'?'Todos':label==='Vídeos'?'▶  Vídeos':label==='Fotos'?'▣  Fotos':label==='Música'?'♫  Música':'Comunidades'}</Text></Pressable>)}</ScrollView>
    {viewMode==='normal'&&promotionLevels.length>0?<View style={{height:42,overflow:'hidden',borderRadius:12,backgroundColor:C.primarySoft,justifyContent:'center',marginBottom:15,borderWidth:1,borderColor:C.primaryTint}}>
      <Animated.View style={{flexDirection:'row',alignItems:'center',transform:[{translateX:priceTickerX}]}}>
        {[0,1].map(copy=><View key={copy} onLayout={copy===0?event=>{
          const width=Number(event.nativeEvent?.layout?.width||0);
          if(width>0)setPriceTickerContentWidth(current=>Math.abs(current-width)<1?current:width);
        }:undefined} style={{flexDirection:'row',alignItems:'center',gap:22,paddingHorizontal:14}}>
          {promotionLevels.map(plan=>{
            const hours=Number(plan.duration_hours)||0;
            const days=hours/24;
            const duration=hours===168?'1 semana':hours===2160?'3 meses':hours===8760?'1 ano':days===1?'1 dia':days>0?Math.round(days)+' dias':'duração a confirmar';
            const amount=Number(plan.price_amount)||0;
            const currency=plan.currency==='AOA'?'Kz':(plan.currency||'');
            const price=amount.toLocaleString('pt-AO',{maximumFractionDigits:0});
            return <Text key={String(copy)+'-'+plan.id} style={{fontSize:12,fontWeight:'900',color:C.blue}}>{plan.name} · {duration} · {price} {currency}</Text>;
          })}
        </View>)}
      </Animated.View>
    </View>:null}
    {viewMode==='normal'?<View style={s.showcaseWrap}>
      <Text style={s.showcaseHeading}>EM DESTAQUE NA KONECTA</Text>
      {activeShowcase ? <Pressable onPress={()=>onOpenPin?.(activeShowcase)} style={s.showcaseCard}>
        <Animated.View style={[StyleSheet.absoluteFillObject,showcaseTransform]}>
          {activeShowcase.display_image_url ? <Image source={{uri:activeShowcase.display_image_url}} style={s.showcaseImage} resizeMode="cover"/> : <View style={[s.showcaseImage,{backgroundColor:C.blue}]}/>}
          <View style={s.showcaseShade}/>
          <View style={s.showcaseContent}>
            <View style={s.showcaseTop}>
              <View style={s.showcasePill}><Text style={s.showcasePillText}>{activeShowcase.video_url || activeShowcase.category_resolved==='Vídeos' ? 'VÍDEO ALEATÓRIO' : 'PUBLICAÇÃO MAIS GOSTADA'}</Text></View>
              {activeShowcase.video_url ? <View style={s.showcasePlay}><Play size={18} color="#1877F2"/></View> : null}
            </View>
            <View style={s.showcaseBottom}>
              <Text style={s.showcaseTitle} numberOfLines={2}>{activeShowcase.title || activeShowcase.body || activeShowcase.author_name || 'Descubra este destaque'}</Text>
              <Text style={s.showcaseMeta}>{activeShowcase.author_name}  ·  ♥ {metrics[activeShowcase.post_id]?.likes || 0} gostos</Text>
            </View>
          </View>
        </Animated.View>
      </Pressable> : <View style={s.showcaseEmpty}><Text style={s.note}>Os conteúdos fixados vão aparecer aqui automaticamente.</Text></View>}
    </View>:null}
    {loading?<ActivityIndicator color={C.blue} style={{marginTop:24}}/>:visible.length?<View style={s.grid}>{visible.map(item=>{
      const postId=item.post_id;
      const metric=metrics[postId]||{likes:0,comments:0,liked:false};
      return <View key={String(item.id)} style={s.highlightCard}>
        <View>
          {item.display_image_url&&!item.video_url?<Image source={{uri:item.display_image_url}} style={s.highlightImage} resizeMode="cover"/>:null}
          {item.video_url?<View style={{marginBottom:9}}><NativeHighlightVideo uri={item.video_url}/></View>:null}
          <Pressable onPress={()=>item.author_id&&onOpenAuthor?.(item.author_id)} style={{flexDirection:'row',alignItems:'center',gap:8,marginBottom:12,minWidth:0}}>
            {item.author_avatar?<Image source={{uri:item.author_avatar}} style={{width:40,height:40,borderRadius:20,backgroundColor:C.soft}}/>:<View style={{width:40,height:40,borderRadius:20,backgroundColor:C.primarySoft,alignItems:'center',justifyContent:'center'}}><Text style={{fontWeight:'800',color:C.blue}}>{String(item.author_name||'K').slice(0,1).toUpperCase()}</Text></View>}
            <View style={{flex:1,minWidth:0}}>
              <Text numberOfLines={1} ellipsizeMode="tail" style={{fontSize:12,fontWeight:'800',color:C.ink,flexShrink:1}}>{item.author_name||'Membro KONECTA'}</Text>
              <Text numberOfLines={1} style={{fontSize:10,color:C.muted,marginTop:2}}>{dateLabel(item.created_at)}</Text>
              <Text numberOfLines={1} style={{fontSize:11,fontWeight:'900',color:C.blue,marginTop:4}}>★ {item.promotion_label||item.tag||'Fixado pela moderação'}</Text>
            </View>
          </Pressable>
          {!!item.title&&<Text style={[s.lineTitle,{marginBottom:6}]}>{item.title}</Text>}
          {!!item.body&&<Text style={[s.note,{fontSize:15,lineHeight:23,color:C.ink,marginBottom:12}]} numberOfLines={5}>{item.body}</Text>}
          {item.music_track?<Pressable onPress={()=>onPlayMusic?.(item.music_track)} style={{flexDirection:'row',alignItems:'center',gap:9,padding:10,backgroundColor:C.soft,borderRadius:10,marginBottom:9}}>
            {item.music_track.cover_url?<Image source={{uri:item.music_track.cover_url}} style={{width:42,height:42,borderRadius:7}}/>:<View style={{width:42,height:42,borderRadius:7,backgroundColor:C.primarySoft,alignItems:'center',justifyContent:'center'}}><Play size={17} color={C.blue}/></View>}
            <View style={{flex:1}}><Text style={{fontSize:12,fontWeight:'800',color:C.ink}}>{item.music_track.title||'Faixa musical'}</Text><Text style={{fontSize:11,color:C.muted}}>{item.music_track.artist||'KONECTA'}</Text></View>
            <Text style={{fontSize:11,color:C.blue,fontWeight:'800'}}>MÚSICA</Text>
          </Pressable>:null}
          {!item.display_image_url&&!item.video_url&&!item.body&&!item.title?<Text style={s.note}>Conteúdo selecionado pela moderação.</Text>:null}
        </View>
        {postId?<View style={s.highlightActions}>
          <Pressable onPress={()=>void toggleHighlightLike(postId)} style={s.highlightAction}><Heart size={18} color={metric.liked?C.danger:C.muted} fill={metric.liked?C.danger:'none'}/><Text style={[s.highlightActionText,metric.liked&&{color:C.danger}]}>Adoro · {metric.likes}</Text></Pressable>
          <Pressable onPress={()=>onComment?.(item)} style={s.highlightAction}><MessageCircle size={18} color={C.muted}/><Text style={s.highlightActionText}>{metric.comments} comentários</Text></Pressable>
          <Pressable onPress={()=>onShare?.(item)} style={[s.highlightAction,{width:38,height:34,justifyContent:'center'}]} accessibilityRole="button" accessibilityLabel="Partilhar"><Share2 size={18} color={C.muted}/></Pressable>
        </View>:null}
      </View>;
    })}</View>:<View style={{alignItems:'center',paddingVertical:42}}><Text style={{fontSize:30,color:C.blue}}>★</Text><Text style={{fontWeight:'800',color:C.ink,marginTop:9}}>{items.length?'Não há destaques nesta categoria.':'Nenhum destaque ainda'}</Text><Text style={[s.note,{textAlign:'center',marginTop:5}]}>Quando a moderação fixar conteúdos, eles aparecerão automaticamente aqui.</Text></View>}
  </ScrollView>;
}
