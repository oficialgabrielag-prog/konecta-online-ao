import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Pressable, ScrollView, View, Text as NativeText } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { Image } from './NativeImage';
import { Text as TypographyText } from './NativeTypography';

function VerifiedBadge({size=16}) {
  const mark = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="#1877F2" d="M12 1.2l2.35 1.7 2.9-.35 1.25 2.65 2.65 1.25-.35 2.9 1.7 2.35-1.7 2.35.35 2.9-2.65 1.25-1.25 2.65-2.9-.35L12 22.8l-2.35-1.7-2.9.35-1.25-2.65-2.65-1.25.35-2.9L1.5 12l1.7-2.35-.35-2.9L5.5 5.5l1.25-2.65 2.9.35z"/><path d="m7.3 12.1 3.05 3.05 6.45-6.5" fill="none" stroke="#fff" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  return <View accessible accessibilityRole="image" accessibilityLabel="Conta verificada" style={{width:size,height:size,alignItems:'center',justifyContent:'center'}}>
    <SvgXml xml={mark} width={size} height={size}/>
  </View>;
}

function FeedRecommendations({supabase,onOpenBook,colors,ImageComponent=Image}) {
  const [books,setBooks]=useState([]);
  const [loading,setLoading]=useState(false);
  useEffect(()=>{
    let active=true;
    const load=async()=>{
      setLoading(true);
      try{
        const {data,error}=await supabase.from('author_books').select('id,title,subtitle,cover_url,synopsis,author_id,created_at').eq('publication_status','published').order('created_at',{ascending:false}).limit(8);
        if(error)throw error;
        if(active)setBooks(data||[]);
      }catch(error){console.warn('[KONECTA book recommendations]',error?.message||error);}
      finally{if(active)setLoading(false);}
    };
    load();
    return()=>{active=false;};
  },[supabase]);
  if(!loading&&!books.length)return null;
  return <View style={{paddingTop:13,paddingBottom:13,gap:10,backgroundColor:'#F8FAFD',borderTopWidth:1,borderBottomWidth:1,borderColor:'#E8EEF6'}}>
    <View style={{paddingHorizontal:15,flexDirection:'row',alignItems:'center',justifyContent:'space-between'}}>
      <View style={{flexDirection:'row',alignItems:'center',gap:8}}>
        <View style={{width:30,height:30,borderRadius:15,backgroundColor:'#E5F0FF',alignItems:'center',justifyContent:'center'}}><NativeText style={{fontSize:17,color:colors.primary}}>▤</NativeText></View>
        <View><NativeText style={{fontSize:14,fontWeight:'900',color:colors.navy}}>Recomendação de Livros</NativeText><NativeText style={{fontSize:10,color:colors.muted,marginTop:1}}>Para ti, hoje</NativeText></View>
      </View>
      <Pressable onPress={()=>onOpenBook?.(null)}><NativeText style={{fontSize:11,color:colors.primary,fontWeight:'800'}}>Ver tudo ›</NativeText></Pressable>
    </View>
    {loading&&!books.length?<ActivityIndicator color={colors.primary}/>:<ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{paddingHorizontal:13,gap:10}}>
      {books.map(book=><Pressable key={book.id} onPress={()=>onOpenBook?.(book)} style={{width:104,alignItems:'stretch'}}>
        {book.cover_url?<ImageComponent source={{uri:book.cover_url}} style={{width:104,height:145,borderRadius:10,backgroundColor:colors.primarySoft}} resizeMode="cover"/>:<View style={{width:104,height:145,borderRadius:10,backgroundColor:colors.primarySoft,alignItems:'center',justifyContent:'center'}}><NativeText style={{fontSize:30,color:colors.primary}}>▤</NativeText></View>}
        <NativeText numberOfLines={2} style={{fontSize:10,fontWeight:'800',color:colors.navy,marginTop:5}}>{book.title}</NativeText>
        <View style={{marginTop:5,paddingVertical:5,borderRadius:7,backgroundColor:colors.primary,alignItems:'center'}}><NativeText style={{fontSize:11,fontWeight:'800',color:colors.white}}>Ler</NativeText></View>
      </Pressable>)}
    </ScrollView>}
  </View>;
}

function HomeFeedSkeleton() {
  const pulse = useRef(new Animated.Value(0.58)).current;
  useEffect(() => {
    const animation = Animated.loop(Animated.sequence([
      Animated.timing(pulse, { toValue: 0.96, duration: 720, useNativeDriver: true }),
      Animated.timing(pulse, { toValue: 0.58, duration: 720, useNativeDriver: true }),
    ]));
    animation.start();
    return () => animation.stop();
  }, [pulse]);
  return <Animated.View style={{paddingHorizontal:14,paddingTop:10,gap:18,opacity:pulse}}>
    {[0,1,2].map(key=><View key={key} style={{gap:11}}>
      <View style={{flexDirection:'row',alignItems:'center',gap:10}}>
        <View style={{width:40,height:40,borderRadius:20,backgroundColor:'#E9EDF2'}}/>
        <View style={{flex:1,gap:6}}><View style={{height:10,width:'44%',borderRadius:5,backgroundColor:'#E9EDF2'}}/><View style={{height:8,width:'25%',borderRadius:4,backgroundColor:'#F0F2F5'}}/></View>
      </View>
      <View style={{height:12,width:'92%',borderRadius:6,backgroundColor:'#E9EDF2'}}/>
      <View style={{height:190,width:'100%',borderRadius:12,backgroundColor:'#EEF0F3'}}/>
    </View>)}
  </Animated.View>;
}

function HomePostEntrance({ children, onLayout }) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(8)).current;
  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity,{toValue:1,duration:260,useNativeDriver:true}),
      Animated.timing(translateY,{toValue:0,duration:260,useNativeDriver:true})
    ]).start();
  },[opacity,translateY]);
  return <Animated.View onLayout={onLayout} style={{opacity,transform:[{translateY}]}}>{children}</Animated.View>;
}

function PostMusicControl({ track, isPlaying, progress, onPress, TextComponent=TypographyText, PauseIcon, PlayIcon }) {
  const pulse = useRef(new Animated.Value(1)).current;
  const bars = [useRef(new Animated.Value(0.35)).current,useRef(new Animated.Value(0.6)).current,useRef(new Animated.Value(0.45)).current];
  useEffect(() => {
    const loops = [];
    if (isPlaying) {
      const pulseLoop = Animated.loop(Animated.sequence([
        Animated.timing(pulse,{toValue:1.07,duration:520,useNativeDriver:true}),
        Animated.timing(pulse,{toValue:1,duration:520,useNativeDriver:true})
      ]));
      pulseLoop.start(); loops.push(pulseLoop);
      bars.forEach((bar,index) => {
        const loop = Animated.loop(Animated.sequence([
          Animated.timing(bar,{toValue:0.25 + ((index+1)%3)*0.18,duration:170 + index*65,useNativeDriver:true}),
          Animated.timing(bar,{toValue:0.95,duration:190 + index*55,useNativeDriver:true}),
          Animated.timing(bar,{toValue:0.35,duration:150 + index*45,useNativeDriver:true})
        ]));
        loop.start(); loops.push(loop);
      });
    } else {
      pulse.setValue(1);
      bars.forEach((bar,index)=>bar.setValue([0.35,0.6,0.45][index]));
    }
    return () => loops.forEach(loop=>loop.stop());
  },[isPlaying,pulse]);
  return <View style={{flexDirection:'row',alignItems:'center',gap:10,paddingVertical:10,marginTop:7,marginBottom:3}}>
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={isPlaying?'Pausar música':'Tocar música'} style={{width:40,height:40,borderRadius:20,backgroundColor:'#4267B2',alignItems:'center',justifyContent:'center'}}>
      <Animated.View style={{transform:[{scale:pulse}]}}>{isPlaying?<PauseIcon size={18} color="#FFFFFF" fill="#FFFFFF"/>:<PlayIcon size={18} color="#FFFFFF" fill="#FFFFFF"/>}</Animated.View>
    </Pressable>
    <View style={{flexDirection:'row',alignItems:'center',gap:2,height:24}}>
      {bars.map((bar,index)=><Animated.View key={index} style={{width:3,height:14,borderRadius:2,backgroundColor:'#4267B2',transform:[{scaleY:bar}]}}/>)}
    </View>
    <View style={{flex:1,minWidth:0}}>
      <TextComponent numberOfLines={1} style={{fontSize:12,fontWeight:'700',color:'#65676B'}}> {track?.title || 'Faixa musical'}</TextComponent>
      <TextComponent numberOfLines={1} style={{fontSize:11,color:'#8A8D91',marginTop:1}}> {track?.artist || 'Artista KONECTA'}</TextComponent>
      <View style={{height:2,backgroundColor:'#E9EDF2',borderRadius:2,overflow:'hidden',marginTop:5}}>
        <View style={{height:2,width:Math.max(0,Math.min(100,progress||0))+'%',backgroundColor:'#4267B2'}}/>
      </View>
    </View>
  </View>;
}

function FloatingVideoHeart({ trigger, colors, HeartIcon }) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.65)).current;
  useEffect(() => {
    if (!trigger) return;
    opacity.setValue(1);
    translateY.setValue(0);
    scale.setValue(0.65);
    Animated.parallel([
      Animated.timing(opacity, { toValue: 0, duration: 950, useNativeDriver: true }),
      Animated.timing(translateY, { toValue: -115, duration: 950, useNativeDriver: true }),
      Animated.sequence([
        Animated.spring(scale, { toValue: 1.18, friction: 5, useNativeDriver: true }),
        Animated.timing(scale, { toValue: 0.9, duration: 500, useNativeDriver: true })
      ])
    ]).start();
  }, [trigger, opacity, translateY, scale]);
  return <Animated.View pointerEvents="none" style={{position:'absolute',right:30,bottom:34,opacity,transform:[{translateY},{scale}]}}><HeartIcon size={54} color={colors.danger} fill={colors.danger}/></Animated.View>;
}

function FloatingVideoComment({ comment, colors, VerifiedBadgeComponent=VerifiedBadge, TextComponent=TypographyText }) {
  const opacity=useRef(new Animated.Value(0)).current;
  const translateY=useRef(new Animated.Value(24)).current;
  useEffect(()=>{
    opacity.setValue(0);translateY.setValue(24);
    const animation=Animated.sequence([
      Animated.parallel([
        Animated.timing(opacity,{toValue:1,duration:220,useNativeDriver:true}),
        Animated.timing(translateY,{toValue:0,duration:300,useNativeDriver:true})
      ]),
      Animated.delay(1650),
      Animated.parallel([
        Animated.timing(opacity,{toValue:0,duration:650,useNativeDriver:true}),
        Animated.timing(translateY,{toValue:-58,duration:650,useNativeDriver:true})
      ])
    ]);
    animation.start();
    return ()=>animation.stop();
  },[comment?.id,opacity,translateY]);
  return <Animated.View style={{backgroundColor:'rgba(5,10,20,0.82)',paddingHorizontal:12,paddingVertical:9,borderRadius:18,maxWidth:'100%',borderWidth:1,borderColor:'rgba(255,255,255,0.14)',opacity,transform:[{translateY}]}}>
    <View style={{flexDirection:'row',alignItems:'center',gap:4,flexWrap:'wrap'}}><TextComponent style={{color:colors.white,fontSize:11,fontWeight:'900'}}>{comment.author?.display_name||comment.author?.username||'Membro'}</TextComponent>{comment.author?.is_verified===true?<VerifiedBadgeComponent size={13}/>:null}<TextComponent numberOfLines={2} style={{color:colors.white,fontSize:11,flexShrink:1}}>{comment.body}</TextComponent></View>
  </Animated.View>;
}

export { VerifiedBadge, FeedRecommendations, HomeFeedSkeleton, HomePostEntrance, PostMusicControl, FloatingVideoHeart, FloatingVideoComment };
