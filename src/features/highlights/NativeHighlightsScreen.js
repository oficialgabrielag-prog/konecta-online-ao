import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { VideoView, useVideoPlayer } from 'expo-video';
import KonectaIcon from '../../../NativeIcon';
import { theme } from '../../theme/theme';
import { KONECTA_COLORS, KONECTA_RADII } from '../../design-system/tokens';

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
    <Pressable onPress={toggle} style={{width:'100%',height:230,borderRadius:12,backgroundColor:'#101828',overflow:'hidden',alignItems:'center',justifyContent:'center'}}>
      <VideoView player={player} style={{width:'100%',height:'100%'}} nativeControls={false} contentFit="contain"/>
      {!playing?<View pointerEvents="none" style={{position:'absolute',width:54,height:54,borderRadius:27,backgroundColor:'rgba(0,0,0,0.55)',alignItems:'center',justifyContent:'center'}}><KonectaIcon name="play" size={26} color="#FFFFFF"/></View>:null}
    </Pressable>
  );
}

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: C.white },
  backRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  backButton: { minHeight: 40, flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 7, borderRadius: 20, backgroundColor: '#EEF5FF' },
  backText: { color: '#1877F2', fontSize: 13, fontWeight: '800' },
  promoHero: { backgroundColor: '#1877F2', borderRadius: KONECTA_RADII.xl, paddingHorizontal: 18, paddingTop: 18, paddingBottom: 17, marginBottom: 15, overflow: 'hidden' },
  promoHeroTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 13 },
  promoEyebrow: { color: 'rgba(255,255,255,0.86)', fontSize: 10, fontWeight: '800', letterSpacing: 1.15 },
  promoMark: { width: 38, height: 38, borderRadius: KONECTA_RADII.md, backgroundColor: '#F7C948', alignItems: 'center', justifyContent: 'center' },
  promoTitle: { color: '#FFFFFF', fontSize: 25, lineHeight: 30, fontWeight: '900', letterSpacing: -0.65, maxWidth: 260 },
  promoCopy: { color: 'rgba(255,255,255,0.9)', fontSize: 13, lineHeight: 19, marginTop: 7, maxWidth: 285 },
  promoRule: { width: 34, height: 3, borderRadius: 2, backgroundColor: '#F7C948', marginTop: 14 },
  showcaseWrap: { marginBottom: 17 },
  showcaseHeading: { fontSize: 12, fontWeight: '900', color: C.ink, letterSpacing: 0.45, marginBottom: 9 },
  showcaseCard: { height: 190, borderRadius: KONECTA_RADII.lg, overflow: 'hidden', backgroundColor: '#102D52', borderWidth: 1, borderColor: '#D9E7F8', elevation: 3, shadowColor: '#173B69', shadowOpacity: 0.12, shadowRadius: 9, shadowOffset: { width: 0, height: 4 } },
  showcaseImage: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' },
  showcaseShade: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(5,22,43,0.48)' },
  showcaseContent: { flex: 1, justifyContent: 'space-between', padding: 14 },
  showcaseTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  showcasePill: { backgroundColor: 'rgba(24,119,242,0.94)', borderRadius: 20, paddingHorizontal: 10, paddingVertical: 6 },
  showcasePillText: { color: '#FFFFFF', fontSize: 9, fontWeight: '900', letterSpacing: 0.7 },
  showcasePlay: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.94)', alignItems: 'center', justifyContent: 'center' },
  showcaseBottom: { gap: 5 },
  showcaseTitle: { color: '#FFFFFF', fontSize: 17, lineHeight: 22, fontWeight: '900' },
  showcaseMeta: { color: 'rgba(255,255,255,0.9)', fontSize: 11, fontWeight: '700' },
  showcaseEmpty: { height: 112, borderRadius: 15, backgroundColor: C.soft, borderWidth: 1, borderColor: C.line, justifyContent: 'center', alignItems: 'center', padding: 14 },
  content: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 42 },
  lineTitle: { fontSize: 14, fontWeight: '800', color: C.ink },
  note: { fontSize: 13, color: C.muted, lineHeight: 20, marginBottom: 6 },
  highlightCard: { backgroundColor: C.white, borderRadius: 18, padding: 14, marginBottom: 15, borderWidth: 1, borderColor: C.line, shadowColor: '#173B69', shadowOpacity: 0.06, shadowRadius: 10, shadowOffset: { width: 0, height: 3 }, elevation: 2 },
  highlightImage: { width: '100%', aspectRatio: 16 / 9, borderRadius: 12, marginBottom: 10, backgroundColor: C.soft },
  highlightActions: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, borderTopWidth: 1, borderTopColor: C.line, marginTop: 12, paddingTop: 12 },
  highlightAction: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingVertical: 5 },
  highlightActionText: { fontSize: 11, fontWeight: '800', color: C.muted },
  highlightCategory: { paddingHorizontal: 13, paddingVertical: 9, borderRadius: 22, backgroundColor: C.soft },
  highlightCategoryActive: { backgroundColor: C.blue },
  categoryText: { fontSize: 11, fontWeight: '800', color: C.muted },
});

export default function DestaqueScreen({ supabase, userId, onBack, onOpenPin, onLike, onComment, onShare, onPlayMusic, onOpenAuthor }) {
  const [items,setItems]=useState([]);
  const [showcaseVideos,setShowcaseVideos]=useState([]);
  const [loading,setLoading]=useState(true);
  const [category,setCategory]=useState('Todos');
  const [viewMode,setViewMode]=useState('normal');
  const [metrics,setMetrics]=useState({});
  const heroEntrance = useRef(new Animated.Value(0)).current;
  const priceTickerX = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(priceTickerX,{toValue:-1120,duration:28000,useNativeDriver:true}),
      Animated.timing(priceTickerX,{toValue:0,duration:0,useNativeDriver:true})
    ]));
    loop.start();
    return () => loop.stop();
  },[priceTickerX]);
  useEffect(() => {
    Animated.timing(heroEntrance, { toValue: 1, duration: 520, useNativeDriver: true }).start();
    return () => heroEntrance.stopAnimation();
  }, [heroEntrance]);
  const categories=['Todos','Fotos','Música','Vídeos','Comunidades','Eventos'];

  const loadHighlights=async()=>{
    setLoading(true);
    try {
      const now=new Date().toISOString();
      const {data:pinRows,error:pinError}=await supabase.from('platform_pins').select('*')
        .eq('is_active',true)
        .or('starts_at.is.null,starts_at.lte.'+now)
        .or('expires_at.is.null,expires_at.gt.'+now)
        .order('promotion_priority',{ascending:false})
        .order('priority',{ascending:false})
        .order('created_at',{ascending:false})
        .limit(60);
      if(pinError)throw pinError;
      const pins=(pinRows||[]).filter(pin=>String(pin.content_type||'').toLowerCase()!=='reel'&&!String(pin.route||pin.link_url||'').startsWith('/r/'));
      if(!pins.length){setItems([]);setMetrics({});}
      

      const postIds=[...new Set(pins.map(p=>p.post_id||p.content_id).filter(Boolean).map(String))];
      const videoIds=[...new Set(pins.map(p=>p.video_id).filter(Boolean).map(String))];
      const [postsRes,mediaRes,videosRes,showcaseVideosRes,reactionsRes,commentsRes,pinMediaRes]=await Promise.all([
        postIds.length?supabase.from('posts').select('id,body,author_id,created_at,music_track_id,community_id').in('id',postIds):Promise.resolve({data:[]}),
        postIds.length?supabase.from('post_media').select('post_id,media_url,media_type,position').in('post_id',postIds).order('position',{ascending:true}):Promise.resolve({data:[]}),
        postIds.length||videoIds.length?supabase.from('videos').select('id,post_id,author_id,video_url,thumbnail_url,music_track_id,created_at,status').or([postIds.length?'post_id.in.('+postIds.join(',')+')':null,videoIds.length?'id.in.('+videoIds.join(',')+')':null].filter(Boolean).join(',')):Promise.resolve({data:[]}),
        supabase.from('videos').select('id,post_id,author_id,video_url,thumbnail_url,music_track_id,created_at,status').not('video_url','is',null).order('created_at',{ascending:false}).limit(40),
        postIds.length?supabase.from('post_reactions').select('post_id,user_id').in('post_id',postIds):Promise.resolve({data:[]}),
        postIds.length?supabase.from('post_comments').select('post_id').in('post_id',postIds).eq('status','published'):Promise.resolve({data:[]}),
        pins.length?supabase.from('app_announcements').select('announcement_key,body,action_url').in('announcement_key',pins.map(p=>'pin_media:'+p.id)):Promise.resolve({data:[]})
      ]);
      const postsById={};(postsRes.data||[]).forEach(p=>postsById[String(p.id)]=p);
      const mediaByPost={};(mediaRes.data||[]).forEach(m=>{if(!mediaByPost[m.post_id])mediaByPost[m.post_id]=[];mediaByPost[m.post_id].push(m);});
      const videosByPost={};const videosById={};(videosRes.data||[]).forEach(v=>{if(v.post_id)videosByPost[String(v.post_id)]=v;videosById[String(v.id)]=v;});
      const pinMedia={};(pinMediaRes.data||[]).forEach(row=>{const id=String(row.announcement_key||'').replace(/^pin_media:/,'');let parsed={};try{parsed=typeof row.body==='string'?JSON.parse(row.body):{};}catch{}pinMedia[id]=parsed.image_url||row.action_url||null;});
      const authorIds=[...new Set([...(postsRes.data||[]).map(p=>p.author_id),...(videosRes.data||[]).map(v=>v.author_id),...(showcaseVideosRes.data||[]).map(v=>v.author_id)].filter(Boolean))];
      const trackIds=[...new Set([...(postsRes.data||[]).map(p=>p.music_track_id),...(videosRes.data||[]).map(v=>v.music_track_id),...(showcaseVideosRes.data||[]).map(v=>v.music_track_id)].filter(Boolean))];
      const [profilesRes,tracksRes]=await Promise.all([
        authorIds.length?supabase.from('profiles').select('user_id,display_name,username,avatar_url').in('user_id',authorIds):Promise.resolve({data:[]}),
        trackIds.length?supabase.from('music_tracks').select('id,title,artist,audio_url,cover_url').in('id',trackIds):Promise.resolve({data:[]})
      ]);
      const profiles={};(profilesRes.data||[]).forEach(p=>profiles[p.user_id]=p);
      const tracks={};(tracksRes.data||[]).forEach(t=>tracks[t.id]=t);
      const counts={};postIds.forEach(id=>counts[id]={likes:0,comments:0,liked:false});
      (reactionsRes.data||[]).forEach(r=>{if(counts[r.post_id]){counts[r.post_id].likes++;if(r.user_id===userId)counts[r.post_id].liked=true;}});
      (commentsRes.data||[]).forEach(c=>{if(counts[c.post_id])counts[c.post_id].comments++;});

      const hydrated=pins.map(pin=>{
        const postId=String(pin.post_id||pin.content_id||'');
        const post=postsById[postId]||null;
        const video=(pin.video_id&&videosById[String(pin.video_id)])||videosByPost[postId]||null;
        const media=mediaByPost[postId]||[];
        const image=pin.image_url||pin.thumbnail_url||pin.media_url||pin.cover_url||pin.photo_url||pin.image||media.find(m=>m.media_type==='image')?.media_url||video?.thumbnail_url||pinMedia[String(pin.id)]||null;
        const videoUrl=pin.video_url||video?.video_url||null;
        const track=tracks[post?.music_track_id||video?.music_track_id]||pin.music_track||null;
        const author=profiles[post?.author_id||video?.author_id]||{};
        const raw=String(pin.content_type||pin.category||'').toLowerCase();
        let resolved='Todos';
        if(video||videoUrl||raw.includes('video')||raw.includes('vídeo'))resolved='Vídeos';
        else if(track||pin.audio_url||raw.includes('music')||raw.includes('música'))resolved='Música';
        else if(raw.includes('event'))resolved='Eventos';
        else if(raw.includes('communit')||raw.includes('comun'))resolved='Comunidades';
        else if(image)resolved='Fotos';
        return {...pin,post_id:postId||null,author_id:post?.author_id||video?.author_id||pin.author_id||null,video_id:video?.id||pin.video_id||null,video_url:videoUrl,
          display_image_url:image,author_name:author.display_name||author.username||pin.author_name||'KONECTA',
          author_avatar:author.avatar_url||null,body:post?.body||pin.summary||pin.description||'',
          created_at:post?.created_at||video?.created_at||pin.created_at||pin.updated_at,
          music_track:track,category_resolved:resolved,content_type:raw,
          _post:post,_video:video};
      });
      const randomVideoItems=(showcaseVideosRes.data||[])
        .filter(video=>video.video_url)
        .map(video=>({
          id:'showcase-video:'+video.id,video_id:video.id,post_id:video.post_id||null,author_id:video.author_id||null,
          video_url:video.video_url,display_image_url:video.thumbnail_url||null,category_resolved:'Vídeos',
          author_name:profiles[video.author_id]?.display_name||profiles[video.author_id]?.username||'KONECTA',
          author_avatar:profiles[video.author_id]?.avatar_url||null,
          body:'',title:null,created_at:video.created_at,_video:video,
          music_track:tracks[video.music_track_id]||null
        }));
      setShowcaseVideos(randomVideoItems);
      setItems(hydrated);
      setMetrics(counts);
    } catch(error) {
      console.warn('[KONECTA Destaques] falha ao carregar:', error?.message || error);
      setItems([]);
      setShowcaseVideos([]);
      setMetrics({});
    } finally {setLoading(false);}
  };
  useEffect(()=>{loadHighlights();},[supabase,userId]);
  const showcaseItems = useMemo(() => {
    const pinnedPosts = items
      .filter(item => item.post_id && item.category_resolved !== 'Vídeos' && !!item.display_image_url)
      .sort((a,b) => (Number(b.promotion_priority)||0)-(Number(a.promotion_priority)||0) || (metrics[b.post_id]?.likes || 0) - (metrics[a.post_id]?.likes || 0))
      .slice(0,5);
    const randomVideos = showcaseVideos.slice().sort(() => Math.random() - 0.5).slice(0,5);
    return [...pinnedPosts, ...randomVideos];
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
  const visible=viewMode==='top'?topItems:(category==='Todos'?normalItems:normalItems.filter(item=>item.category_resolved===category));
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
    <View style={s.backRow}><Pressable onPress={onBack} accessibilityRole="button" accessibilityLabel="Voltar" style={s.backButton}><ChevronLeft size={19} color="#1877F2"/><Text style={s.backText}>Voltar</Text></Pressable></View>
    {viewMode==='normal'?<Animated.View style={[s.promoHero,{opacity:heroEntrance,transform:[{translateY:heroEntrance.interpolate({inputRange:[0,1],outputRange:[10,0]})}]}]}>
      <View style={s.promoHeroTop}>
        <Text style={s.promoEyebrow}>KONECTA  /  VITRINE</Text>
        <View style={s.promoMark}><Text style={{fontSize:22,color:'#173B69'}}>★</Text></View>
      </View>
      <Text style={s.promoTitle}>Ideias que merecem ser vistas.</Text>
      <Text style={s.promoCopy}>Descubra publicações, talentos e iniciativas em evidência na comunidade.</Text>
      <View style={s.promoRule}/>
    </Animated.View>:<View style={[s.promoHero,{backgroundColor:'#174D89'}]}><Text style={s.promoEyebrow}>KONECTA / SELEÇÃO EDITORIAL</Text><Text style={s.promoTitle}>Publicações mais destacadas.</Text><Text style={s.promoCopy}>Uma página exclusiva para conteúdos com maior prioridade de promoção.</Text></View>}
    <View style={{flexDirection:'row',gap:8,marginBottom:14}}><Pressable onPress={()=>{setViewMode('normal');setCategory('Todos');}} style={{flex:1,paddingVertical:11,borderRadius:12,alignItems:'center',backgroundColor:viewMode==='normal'?C.blue:C.soft}}><Text style={{fontSize:12,fontWeight:'900',color:viewMode==='normal'?C.white:C.ink}}>Destaques normais</Text></Pressable><Pressable onPress={()=>{setViewMode('top');setCategory('Todos');}} style={{flex:1,paddingVertical:11,borderRadius:12,alignItems:'center',backgroundColor:viewMode==='top'?C.blue:C.soft}}><Text style={{fontSize:12,fontWeight:'900',color:viewMode==='top'?C.white:C.ink}}>Mais destacados</Text></Pressable></View>
    {viewMode==='normal'?<View style={{height:42,overflow:'hidden',borderRadius:12,backgroundColor:'#EAF3FF',justifyContent:'center',marginBottom:15,borderWidth:1,borderColor:'#D8E8FF'}}>
      <Animated.View style={{flexDirection:'row',alignItems:'center',transform:[{translateX:priceTickerX}]}}>
        {[0,1].map(copy=><View key={copy} style={{flexDirection:'row',alignItems:'center',gap:22,paddingHorizontal:14}}>
          {['1 dia · 500 Kz','2 dias · 1.000 Kz','3 dias · 1.500 Kz','1 semana · 5.000 Kz','3 meses · 20.000 Kz','1 ano · 150.000 Kz'].map(price=><Text key={price} style={{fontSize:12,fontWeight:'900',color:'#1456A0'}}>{price}</Text>)}
        </View>)}
      </Animated.View>
    </View>:null}
    {viewMode==='normal'?<View style={s.showcaseWrap}>
      <Text style={s.showcaseHeading}>EM DESTAQUE NA KONECTA</Text>
      {activeShowcase ? <Pressable onPress={()=>onOpenPin?.(activeShowcase)} style={s.showcaseCard}>
        <Animated.View style={[StyleSheet.absoluteFillObject,showcaseTransform]}>
          {activeShowcase.display_image_url ? <Image source={{uri:activeShowcase.display_image_url}} style={s.showcaseImage} resizeMode="cover"/> : <View style={[s.showcaseImage,{backgroundColor:'#174D89'}]}/>}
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
    {viewMode==='normal'?<ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:8,paddingVertical:5,paddingBottom:16}}>
      {categories.map(label=><Pressable key={label} onPress={()=>setCategory(label)} style={[s.highlightCategory,category===label&&s.highlightCategoryActive]}><Text style={[s.categoryText,category===label&&{color:C.white}]}>{label}</Text></Pressable>)}
    </ScrollView>:null}
    {loading?<ActivityIndicator color={C.blue} style={{marginTop:24}}/>:visible.length?visible.map(item=>{
      const postId=item.post_id;
      const metric=metrics[postId]||{likes:0,comments:0,liked:false};
      return <View key={String(item.id)} style={s.highlightCard}>
        <View>
          <Pressable onPress={()=>item.author_id&&onOpenAuthor?.(item.author_id)} style={{flexDirection:'row',alignItems:'center',gap:10,marginBottom:12}}>
            {item.author_avatar?<Image source={{uri:item.author_avatar}} style={{width:42,height:42,borderRadius:21,backgroundColor:C.soft}}/>:<View style={{width:42,height:42,borderRadius:21,backgroundColor:C.primarySoft,alignItems:'center',justifyContent:'center'}}><Text style={{fontWeight:'800',color:C.blue}}>{String(item.author_name||'K').slice(0,1).toUpperCase()}</Text></View>}
            <View style={{flex:1}}><Text style={{fontSize:13,fontWeight:'800',color:C.ink}}>{item.author_name}</Text><Text style={{fontSize:11,color:C.muted,marginTop:2}}>{dateLabel(item.created_at)}</Text></View>
            <Text style={{fontSize:10,fontWeight:'800',color:C.blue}}>★ {item.promotion_label||item.tag||'Fixado pela moderação'}</Text>
          </Pressable>
          {!!item.title&&<Text style={[s.lineTitle,{marginBottom:6}]}>{item.title}</Text>}
          {!!item.body&&<Text style={[s.note,{fontSize:13,lineHeight:19,color:C.ink,marginBottom:9}]} numberOfLines={5}>{item.body}</Text>}
          {item.music_track?<Pressable onPress={()=>onPlayMusic?.(item.music_track)} style={{flexDirection:'row',alignItems:'center',gap:9,padding:10,backgroundColor:C.soft,borderRadius:10,marginBottom:9}}>
            {item.music_track.cover_url?<Image source={{uri:item.music_track.cover_url}} style={{width:42,height:42,borderRadius:7}}/>:<View style={{width:42,height:42,borderRadius:7,backgroundColor:C.primarySoft,alignItems:'center',justifyContent:'center'}}><Play size={17} color={C.blue}/></View>}
            <View style={{flex:1}}><Text style={{fontSize:12,fontWeight:'800',color:C.ink}}>{item.music_track.title||'Faixa musical'}</Text><Text style={{fontSize:11,color:C.muted}}>{item.music_track.artist||'KONECTA'}</Text></View>
            <Text style={{fontSize:11,color:C.blue,fontWeight:'800'}}>MÚSICA</Text>
          </Pressable>:null}
          {item.display_image_url?<Image source={{uri:item.display_image_url}} style={s.highlightImage} resizeMode="cover"/>:null}
          {item.video_url?<View style={{marginBottom:10}}><NativeHighlightVideo uri={item.video_url}/></View>:null}
          {!item.display_image_url&&!item.video_url&&!item.body&&!item.title?<Text style={s.note}>Conteúdo selecionado pela moderação.</Text>:null}
        </View>
        {postId?<View style={s.highlightActions}>
          <Pressable onPress={()=>void toggleHighlightLike(postId)} style={s.highlightAction}><Heart size={18} color={metric.liked?C.danger:C.muted} fill={metric.liked?C.danger:'none'}/><Text style={[s.highlightActionText,metric.liked&&{color:C.danger}]}>Adoro · {metric.likes}</Text></Pressable>
          <Pressable onPress={()=>onComment?.(item)} style={s.highlightAction}><MessageCircle size={18} color={C.muted}/><Text style={s.highlightActionText}>{metric.comments} comentários</Text></Pressable>
          <Pressable onPress={()=>onShare?.(item)} style={s.highlightAction}><Share2 size={18} color={C.muted}/><Text style={s.highlightActionText}>Partilhar</Text></Pressable>
        </View>:null}
      </View>;
    }):<View style={{alignItems:'center',paddingVertical:42}}><Text style={{fontSize:30,color:C.blue}}>★</Text><Text style={{fontWeight:'800',color:C.ink,marginTop:9}}>{items.length?'Não há destaques nesta categoria.':'Nenhum destaque ainda'}</Text><Text style={[s.note,{textAlign:'center',marginTop:5}]}>Quando a moderação fixar conteúdos, eles aparecerão automaticamente aqui.</Text></View>}
  </ScrollView>;
}
