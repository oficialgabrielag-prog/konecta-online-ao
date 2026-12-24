import React, { useEffect, useMemo, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  ActivityIndicator, Alert, Animated, AppState, BackHandler, FlatList, Keyboard, KeyboardAvoidingView, Platform, ScrollView,
  Pressable, RefreshControl, StatusBar, StyleSheet, Modal, PanResponder,
  Text as NativeText, TextInput as NativeTextInput, View, Linking, Image as NativeImage, DeviceEventEmitter, Share
} from 'react-native';
import { supabase, SUPABASE_URL, SUPABASE_ANON_KEY } from './nativeSupabase';
import * as ImagePicker from 'expo-image-picker';
import { VideoView, useVideoPlayer } from 'expo-video';
import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';
import NativeCallManagerLoader from './NativeCallManagerLoader';
import { AudioModule, RecordingPresets, useAudioRecorder, useAudioRecorderState, useAudioPlayer, useAudioPlayerStatus, setAudioModeAsync } from 'expo-audio';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SvgXml } from 'react-native-svg';
import { Search as LucideSearch, MessageCircle as LucideMessageCircle, Menu as LucideMenu, Heart as LucideHeart, Share2 as LucideShare2, Plus as LucidePlus } from 'lucide-react-native';
import { WebView } from 'react-native-webview';
import { useFonts, PlusJakartaSans_400Regular, PlusJakartaSans_500Medium, PlusJakartaSans_600SemiBold, PlusJakartaSans_700Bold, PlusJakartaSans_800ExtraBold } from '@expo-google-fonts/plus-jakarta-sans';
import { Lora_400Regular, Lora_400Regular_Italic, Lora_700Bold } from '@expo-google-fonts/lora';
import { fonts, theme } from './src/theme/theme';
import NativeHeader from './NativeHeader';
import CriarPostPreview from './CriarPostPreview';
import VideoFeedPlayer from './VideoFeedPlayer';
import VideoFeedList from './src/features/videos/VideoFeedList';
import StoryViewer from './StoryViewer';
import mobileAds, { BannerAd, BannerAdSize } from 'react-native-google-mobile-ads';
import NativeBottomNav from './NativeBottomNav';
import DestaqueScreen from './DestaqueScreen';
import NativeMenuScreen from './NativeMenuScreen';
import NativeStickerStore from './NativeStickerStore';
import NativeVerificationAdminScreen from './NativeVerificationAdminScreen';
import NativeStickerStudio from './NativeStickerStudio';
import NativeCreateSheet from './NativeCreateSheet';
import NativePdfReader from './NativePdfReader';
import NativeIdeaComposer from './NativeIdeaComposer';
import NativeBookComposer from './NativeBookComposer';
import NativeBookReviews from './NativeBookReviews';
// Publicação nativa reutiliza author_books e o Storage já existente; não cria tabelas novas.
import { ChipRow } from './src/components/ChipRow';
import { PostActions } from './src/components/PostActions';
import { CallHistoryItem } from './src/features/calls/CallHistoryItem';
import KonectaIcon from './NativeIcon';
import { NATIVE_TAB_BY_ROUTE, resolveKonectaDeepLink } from './src/navigation/deepLinks';
import { NativeSettingsScreen, NativeNotificationsScreen, NativeVerificationScreen, NativeSupportScreen, NativeChallengesScreen, NativeEntityDetailScreen, NativePolicyCenterScreen, NativePlansScreen, NativePublicProfileScreen } from './NativeExtraScreens';

const ChevronLeft = props => <KonectaIcon name="back" {...props} />;
const MEDLINK_PUBLIC_FEED_URL = 'https://eurzkmedgpulncxemqil.supabase.co/functions/v1/medlink-public-konecta-feed?limit=50';
const MEDLINK_APK_URL = 'https://github.com/oficialgabrielag-prog/Desenvolvedores/releases/download/Version1.0.2/application-68711a6d-4a13-4cac-b852-e673abbf0485.apk';
const VIDEO_BOTTOM_GRADIENT = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" preserveAspectRatio="none"><defs><linearGradient id="videoBottomFade" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#000000" stop-opacity="0"/><stop offset="100%" stop-color="#000000" stop-opacity="0.94"/></linearGradient></defs><rect width="100" height="100" fill="url(#videoBottomFade)"/></svg>';
const ImageIcon = props => <KonectaIcon name="image" {...props} />;
const RefreshCw = props => <KonectaIcon name="refresh" {...props} />;
const Heart = props => <LucideHeart {...props} />;
const MessageCircle = props => <LucideMessageCircle {...props} />;
const Share2 = props => <LucideShare2 {...props} />;
const Globe = props => <KonectaIcon name="globe" {...props} />;
const BadgeCheck = props => <KonectaIcon name="verified" {...props} />;
const MoreHorizontal = props => <KonectaIcon name="searchMore" {...props} />;
const Play = props => <KonectaIcon name="play" {...props} />;
const Pause = props => <KonectaIcon name="pause" {...props} />;
const Volume2 = props => <KonectaIcon name="volume" {...props} />;
const VolumeX = props => <KonectaIcon name="volumeOff" {...props} />;
const Timer = props => <KonectaIcon name="timer" {...props} />;
const Music2 = props => <KonectaIcon name="music" {...props} />;
const Search = props => <LucideSearch {...props} />;
const Phone = props => <KonectaIcon name="phone" {...props} />;
const Video = props => <KonectaIcon name="videos" {...props} />;
const Menu = props => <LucideMenu {...props} />;
const UserRound = props => <KonectaIcon name="profile" {...props} />;
const Trash2 = props => <KonectaIcon name="close" {...props} />;
const Bell = props => <KonectaIcon name="notifications" {...props} />;
const Sparkles = props => <KonectaIcon name="verified" {...props} />;
const Mic = props => <KonectaIcon name="mic" {...props} />;
const Send = props => <KonectaIcon name="share" {...props} />;
const Plus = props => <LucidePlus {...props} />;
const ChevronRight = props => <KonectaIcon name="forward" {...props} />;
const Check = props => <KonectaIcon name="check" {...props} />;
const Circle = props => <KonectaIcon name="circle" {...props} />;
const ShieldCheck = props => <KonectaIcon name="shield" {...props} />;
const CheckSquare = props => <KonectaIcon name="verified" {...props} />;
const Square = props => <KonectaIcon name="book" {...props} />;
const Paperclip = props => <KonectaIcon name="paperclip" {...props} />;
const X = props => <KonectaIcon name="close" {...props} />;
const BookOpen = props => <KonectaIcon name="book" {...props} />;



// O handler de notificações é registado após o primeiro render, dentro de AppContent.


const COLORS = { ...theme.colors, navy: theme.colors.navy, gold: theme.colors.primaryDark, bg: theme.colors.background, ink: theme.colors.text, line: theme.colors.border };

function fontFamilyFor(style) {
  const flat = StyleSheet.flatten(style) || {};
  if (flat.fontFamily) return flat.fontFamily;
  const weight = String(flat.fontWeight || '400');
  if (weight === 'bold' || Number(weight) >= 800) return fonts.extrabold;
  if (Number(weight) >= 700) return fonts.bold;
  if (Number(weight) >= 600) return fonts.semibold;
  if (Number(weight) >= 500) return fonts.medium;
  return fonts.regular;
}
function Text({ style, ...props }) {
  return <NativeText {...props} style={[{ fontFamily: fontFamilyFor(style), color: theme.colors.text }, style]} />;
}
function TextInput({ style, ...props }) {
  return <NativeTextInput {...props} style={[{ fontFamily: fonts.regular, color: theme.colors.text }, style]} />;
}

function LinkifiedText({ children, style }) {
  const parts = String(children || '').split(/((?:https?:\/\/|www\.)[^\s]+|[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}|#[A-ZÀ-ÿ0-9_]+|@[A-Z0-9._]{2,30})/gi);
  return <Text style={style}>{parts.map((part, index) => {
    const clean = part.replace(/[),.!?;:]+$/, '');
    const isWeb = /^(https?:\/\/|www\.)/i.test(clean);
    const isEmail = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(clean);
    const isHashtag = /^#[A-ZÀ-ÿ0-9_]+$/i.test(clean);
    const isMention = /^@[A-Z0-9._]{2,30}$/i.test(clean);
    if (isHashtag || isMention) {
      return <NativeText key={String(index)} onPress={() => DeviceEventEmitter.emit(isHashtag ? 'konecta:open-hashtag' : 'konecta:open-mention', clean.slice(1))} style={{color:COLORS.primary,fontWeight:'800'}}>{part}</NativeText>;
    }
    if (!isWeb && !isEmail) return part;
    const url = isEmail ? 'mailto:' + clean : (clean.startsWith('www.') ? 'https://' + clean : clean);
    return <NativeText key={String(index)} onPress={() => {
      if (isWeb && url.startsWith('https://')) DeviceEventEmitter.emit('konecta:open-internal-link', url);
      else Linking.openURL(url).catch(() => Alert.alert('Link', 'Não foi possível abrir este endereço.'));
    }} style={{color:COLORS.primary,textDecorationLine:'underline'}}>{part}</NativeText>;
  })}</Text>;
}


// Cloudinary: entrega variantes comprimidas dimensionadas para ecrãs móveis.
function optimizedImageUri(uri, style) {
  if (typeof uri !== 'string' || !uri.startsWith('http')) return uri;
  if (!uri.includes('res.cloudinary.com/') || !uri.includes('/image/upload/')) return uri;
  if (/\/image\/upload\/(?:c_limit|f_auto|q_auto)\b/.test(uri)) return uri;
  const rawWidth = Array.isArray(style) ? style.reduce((v, item) => item?.width || v, 720) : (style?.width || 720);
  const width = Math.max(160, Math.min(960, Math.round((typeof rawWidth === 'number' ? rawWidth : 720) * 2.2)));
  return uri.replace('/image/upload/', '/image/upload/c_limit,w_' + width + '/f_auto/q_auto:eco/');
}
function Image(props) {
  const source = props.source;
  const nextSource = source && !Array.isArray(source) && typeof source === 'object' && source.uri
    ? { ...source, uri: optimizedImageUri(source.uri, props.style) }
    : source;
  return <NativeImage {...props} source={nextSource} />;
}

function NativeVideoPlayerActive({ uri, autoPlay = false }) {
  const player = useVideoPlayer(uri, instance => {
    instance.loop = true;
    instance.muted = true;
    if (autoPlay) instance.play();
  });
  useEffect(() => {
    if (autoPlay) player.play();
    else player.pause();
    return () => { try { player.pause(); } catch {} };
  }, [player, autoPlay]);
  return <VideoView player={player} style={{width:'100%',height:220,borderRadius:14,backgroundColor:COLORS.navy}} nativeControls contentFit="contain"/>;
}
function NativeVideoPlayer({ uri, autoPlay = false }) {
  if (!uri) return <View style={styles.inlineVideo}><Text style={styles.inlineVideoText}>Vídeo indisponível</Text></View>;
  return <NativeVideoPlayerActive uri={uri} autoPlay={autoPlay}/>;
}

function ExpandablePostText({text,style,onPress}) {
  const [expanded,setExpanded]=useState(false);
  const long=String(text||'').length>230;
  return <View style={{marginBottom:long?5:0}}>
    <Pressable onPress={onPress}>
      <NativeText style={style} numberOfLines={expanded?undefined:4}>{text}</NativeText>
    </Pressable>
    {long?<Pressable onPress={()=>setExpanded(value=>!value)} hitSlop={8} style={{alignSelf:'flex-start',paddingVertical:4}}>
      <NativeText style={{fontSize:13,fontWeight:'800',color:'#4267B2'}}>{expanded?'Ver menos':'Ver mais'}</NativeText>
    </Pressable>:null}
  </View>;
}

function VerifiedBadge({size=16}) {
  const mark = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="#4267B2" d="M12 1.2l2.35 1.7 2.9-.35 1.25 2.65 2.65 1.25-.35 2.9 1.7 2.35-1.7 2.35.35 2.9-2.65 1.25-1.25 2.65-2.9-.35L12 22.8l-2.35-1.7-2.9.35-1.25-2.65-2.65-1.25.35-2.9L1.5 12l1.7-2.35-.35-2.9L5.5 5.5l1.25-2.65 2.9.35z"/><path d="m7.3 12.1 3.05 3.05 6.45-6.5" fill="none" stroke="#fff" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  return <View accessible accessibilityRole="image" accessibilityLabel="Conta verificada" style={{width:size,height:size,alignItems:'center',justifyContent:'center'}}>
    <SvgXml xml={mark} width={size} height={size}/>
  </View>;
}

function FeedRecommendations({supabase,onOpenBook}) {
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
  return <View style={{paddingTop:12,paddingBottom:10,gap:10,backgroundColor:'#FFFFFF'}}>
    <View style={{paddingHorizontal:14,flexDirection:'row',alignItems:'center',justifyContent:'space-between'}}>
      <NativeText style={{fontSize:15,fontWeight:'800',color:COLORS.navy}}>Livros recomendados</NativeText>
      <Pressable onPress={()=>onOpenBook?.(null)}><NativeText style={{fontSize:12,color:COLORS.primary,fontWeight:'700'}}>Ver biblioteca ›</NativeText></Pressable>
    </View>
    {loading&&!books.length?<ActivityIndicator color={COLORS.primary}/>:<ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{paddingHorizontal:12,gap:10}}>
      {books.map(book=><Pressable key={book.id} onPress={()=>onOpenBook?.(book)} style={{width:126,padding:9,borderRadius:12,backgroundColor:'#FFFFFF',borderWidth:1,borderColor:COLORS.border}}>
        {book.cover_url?<Image source={{uri:book.cover_url}} style={{width:'100%',height:116,borderRadius:8,backgroundColor:COLORS.primarySoft}} resizeMode="cover"/>:<View style={{width:'100%',height:116,borderRadius:8,backgroundColor:COLORS.primarySoft,alignItems:'center',justifyContent:'center'}}><NativeText style={{fontSize:27,color:COLORS.primary}}>▤</NativeText></View>}
        <NativeText numberOfLines={2} style={{fontSize:11,fontWeight:'800',color:COLORS.navy,marginTop:7}}>{book.title}</NativeText>
        <NativeText numberOfLines={1} style={{fontSize:9,color:COLORS.muted,marginTop:3}}>{book.subtitle||'Biblioteca KONECTA'}</NativeText>
      </Pressable>)}
    </ScrollView>}
  </View>;
}

function HomeFeedSkeleton() {
  return <View style={{paddingHorizontal:14,paddingTop:10,gap:18}}>
    {[0,1,2].map(key=><View key={key} style={{gap:11}}>
      <View style={{flexDirection:'row',alignItems:'center',gap:10}}>
        <View style={{width:40,height:40,borderRadius:20,backgroundColor:'#E9EDF2'}}/>
        <View style={{flex:1,gap:6}}><View style={{height:10,width:'44%',borderRadius:5,backgroundColor:'#E9EDF2'}}/><View style={{height:8,width:'25%',borderRadius:4,backgroundColor:'#F0F2F5'}}/></View>
      </View>
      <View style={{height:12,width:'92%',borderRadius:6,backgroundColor:'#E9EDF2'}}/>
      <View style={{height:190,width:'100%',borderRadius:12,backgroundColor:'#EEF0F3'}}/>
    </View>)}
  </View>;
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

function PostMusicControl({ track, isPlaying, progress, onPress }) {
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
      <Animated.View style={{transform:[{scale:pulse}]}}>{isPlaying?<Pause size={18} color="#FFFFFF" fill="#FFFFFF"/>:<Play size={18} color="#FFFFFF" fill="#FFFFFF"/>}</Animated.View>
    </Pressable>
    <View style={{flexDirection:'row',alignItems:'center',gap:2,height:24}}>
      {bars.map((bar,index)=><Animated.View key={index} style={{width:3,height:14,borderRadius:2,backgroundColor:'#4267B2',transform:[{scaleY:bar}]}}/>)}
    </View>
    <View style={{flex:1,minWidth:0}}>
      <Text numberOfLines={1} style={{fontSize:12,fontWeight:'700',color:'#65676B'}}>{track?.title || 'Faixa musical'}</Text>
      <Text numberOfLines={1} style={{fontSize:11,color:'#8A8D91',marginTop:1}}>{track?.artist || 'Artista KONECTA'}</Text>
      <View style={{height:2,backgroundColor:'#E9EDF2',borderRadius:2,overflow:'hidden',marginTop:5}}>
        <View style={{height:2,width:Math.max(0,Math.min(100,progress||0))+'%',backgroundColor:'#4267B2'}}/>
      </View>
    </View>
  </View>;
}

function NativeMessageMediaPreview({ media }) {
  if (!media?.uri) return null;
  if (media.kind === 'image') return <Image source={{uri:media.uri}} style={{width:190,height:150,borderRadius:12,backgroundColor:COLORS.surfaceSoft}} resizeMode="cover"/>;
  if (media.kind === 'video') return <View style={{width:190,height:125,borderRadius:12,overflow:'hidden',backgroundColor:COLORS.black,alignItems:'center',justifyContent:'center'}}><NativeVideoPlayer uri={media.uri}/></View>;
  return <View style={{padding:12,borderRadius:12,backgroundColor:COLORS.primarySoft,flexDirection:'row',alignItems:'center',gap:8}}><Mic size={18} color={COLORS.primary}/><Text style={{fontSize:12,fontWeight:'700',color:COLORS.navy}}>Mensagem de voz pronta</Text></View>;
}

function FloatingVideoHeart({ trigger }) {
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
  return <Animated.View pointerEvents="none" style={{position:'absolute',right:30,bottom:34,opacity,transform:[{translateY},{scale}]}}><Heart size={54} color={COLORS.danger} fill={COLORS.danger}/></Animated.View>;
}

function FloatingVideoComment({ comment }) {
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
    <View style={{flexDirection:'row',alignItems:'center',gap:4,flexWrap:'wrap'}}><Text style={{color:COLORS.white,fontSize:11,fontWeight:'900'}}>{comment.author?.display_name||comment.author?.username||'Membro'}</Text>{comment.author?.is_verified===true?<VerifiedBadge size={13}/>:null}<Text numberOfLines={2} style={{color:COLORS.white,fontSize:11,flexShrink:1}}>{comment.body}</Text></View>
  </Animated.View>;
}

function formatRelativeTime(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'agora';
  const seconds = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
  if (seconds < 60) return 'agora';
  if (seconds < 3600) return 'há ' + Math.floor(seconds / 60) + ' min';
  if (seconds < 86400) return 'há ' + Math.floor(seconds / 3600) + ' h';
  if (seconds < 604800) return 'há ' + Math.floor(seconds / 86400) + ' d';
  return date.toLocaleDateString('pt-PT');
}

function _formatMusicTime(milliseconds) {
  const total = Math.max(0, Math.floor(Number(milliseconds || 0) / 1000));
  return Math.floor(total / 60) + ':' + String(total % 60).padStart(2, '0');
}

function Brand() {
  return <View style={styles.brand}><Text style={styles.brandText}>KONECTA<Text style={{color:COLORS.gold}}>.</Text></Text><Text style={styles.brandSub}>A tua comunidade, no teu bolso.</Text></View>;
}

function Action({ title, onPress, secondary=false, disabled=false }) {
  return <Pressable disabled={disabled} onPress={onPress} style={[styles.action, secondary && styles.actionSecondary, disabled && {opacity:.55}]}><Text style={[styles.actionText, secondary && styles.actionTextSecondary]}>{title}</Text></Pressable>;
}



function NativePostOptionsVideo({uri}) {
  const player=useVideoPlayer(uri, instance=>{instance.loop=true;instance.muted=false;});
  return <VideoView player={player} style={{width:'100%',height:190,backgroundColor:'#101828',borderRadius:12}} nativeControls contentFit="contain"/>;
}

function NativePostOptionsModal({visible,post,userId,isAdmin,supabase,onClose,onCompleted}) {
  const [stage,setStage]=useState('menu');
  const [draft,setDraft]=useState('');
  const [reason,setReason]=useState('Conteúdo impróprio');
  const [details,setDetails]=useState('');
  const [busy,setBusy]=useState(false);
  const [promotionLevels,setPromotionLevels]=useState([]);
  const owns=!!userId&&post?.author_id===userId;
  const canManage=owns||isAdmin;
  useEffect(()=>{if(visible){setStage('menu');setDraft(String(post?.body||''));setDetails('');setReason('Conteúdo impróprio');}},[visible,post?.id]);
  useEffect(()=>{let active=true;if(visible&&isAdmin){supabase.from('promotion_levels').select('id,name,description,duration_hours,price_amount,currency,priority,badge_label').eq('is_active',true).order('sort_order',{ascending:true}).then(({data,error})=>{if(active){if(error)console.warn('[KONECTA promotion levels]',error.message);setPromotionLevels(data||[]);}});}return()=>{active=false;};},[visible,isAdmin,supabase]);
  const run=async(fn,title)=>{
    if(busy)return;setBusy(true);
    try{const {error}=await fn();if(error)throw error;await onCompleted?.();Alert.alert(title,'A operação foi concluída.');}
    catch(error){
      const message=String(error?.message||'');
      if(message.includes('Já está em Destaque.')) Alert.alert(title,'Já está em Destaque.');
      else { console.warn('[KONECTA post action] '+title+':',message||error); Alert.alert(title,'Não foi possível concluir a operação. Tenta novamente.'); }
    }
    finally{setBusy(false);}
  };
  if(!visible||!post)return null;
  const actionButton=(label,onPress,color='#4267B2')=><Pressable disabled={busy} onPress={onPress} style={{minHeight:48,justifyContent:'center',paddingHorizontal:14,borderRadius:10,backgroundColor:'#F3F6FB',marginBottom:8}}><Text style={{fontSize:14,fontWeight:'700',color}}>{label}</Text></Pressable>;
  return <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
    <View style={{flex:1,backgroundColor:'rgba(10,20,35,0.48)',justifyContent:'flex-end'}}>
      <View style={{backgroundColor:'#FFFFFF',borderTopLeftRadius:20,borderTopRightRadius:20,padding:18,maxHeight:'88%'}}>
        <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginBottom:14}}>
          <Text style={{fontSize:18,fontWeight:'800',color:'#163A70'}}>{stage==='pin'?'Fixar na página Destaque':stage==='edit'?'Editar publicação':stage==='report'?'Denunciar publicação':'Opções da publicação'}</Text>
          <Pressable onPress={stage==='menu'?onClose:()=>setStage('menu')} style={{minWidth:44,minHeight:44,alignItems:'center',justifyContent:'center'}}><Text style={{fontSize:22,color:'#667085'}}>×</Text></Pressable>
        </View>
        <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          {stage==='menu'&&<>
            {actionButton('Denunciar publicação',()=>setStage('report'),'#B42318')}
            {canManage&&actionButton('Editar publicação',()=>setStage('edit'))}
            {canManage&&actionButton('Eliminar publicação',()=>Alert.alert('Eliminar publicação','A publicação será removida do feed, mantendo o registo para auditoria.',[{text:'Cancelar',style:'cancel'},{text:'Eliminar',style:'destructive',onPress:()=>void run(()=>supabase.rpc('konecta_native_remove_post',{p_post_id:post.id}),'Eliminar publicação')}]),'#B42318')}
            {isAdmin&&actionButton('Fixar na página Destaque',()=>setStage('pin'))}
            {isAdmin&&actionButton('Retirar da página Destaque',()=>Alert.alert('Retirar destaque','A publicação continuará no feed. Apenas a fixação será removida.',[{text:'Cancelar',style:'cancel'},{text:'Retirar',style:'destructive',onPress:()=>void run(()=>supabase.rpc('konecta_native_unpin_post',{p_post_id:post.id}),'Retirar destaque')}]),'#B42318')}
          </>}
          {stage==='edit'&&<>
            <Text style={{fontSize:12,color:'#667085',marginBottom:7}}>Texto da publicação</Text>
            <TextInput multiline value={draft} onChangeText={setDraft} maxLength={5000} textAlignVertical="top" style={{minHeight:130,borderWidth:1,borderColor:'#D0D5DD',borderRadius:12,padding:12,color:'#101828',fontSize:14,marginBottom:12}}/>
            {actionButton(busy?'A guardar…':'Guardar alterações',()=>void run(()=>supabase.rpc('konecta_native_update_post',{p_post_id:post.id,p_body:draft}),'Editar publicação'))}
          </>}
          {stage==='report'&&<>
            <Text style={{fontSize:12,color:'#667085',marginBottom:7}}>Motivo da denúncia</Text>
            {['Conteúdo impróprio','Assédio ou discurso de ódio','Spam ou fraude','Violência ou conteúdo perigoso','Informação falsa','Outro'].map(item=>actionButton((reason===item?'✓ ':'')+item,()=>setReason(item)))}
            <TextInput value={details} onChangeText={setDetails} placeholder="Detalhes adicionais (opcional)" multiline maxLength={1000} style={{borderWidth:1,borderColor:'#D0D5DD',borderRadius:10,padding:11,color:'#101828',marginBottom:10,minHeight:70}}/>
            {actionButton(busy?'A enviar…':'Enviar denúncia',()=>void run(()=>supabase.rpc('konecta_native_report_post',{p_post_id:post.id,p_reason:reason,p_details:details.trim()||null}),'Denúncia'),'#B42318')}
          </>}
          {stage==='pin'&&<>
            <Text style={{fontSize:12,color:'#667085',marginBottom:10}}>Pré-visualização do conteúdo que ficará em Destaque</Text>
            {!!post.image_url&&<Image source={{uri:post.image_url}} resizeMode="cover" style={{width:'100%',height:180,borderRadius:12,marginBottom:10,backgroundColor:'#EEF2F6'}}/>}
            {!!post.video_url&&<View style={{marginBottom:10}}><NativePostOptionsVideo uri={post.video_url}/></View>}
            {!!post.body&&<Text numberOfLines={4} style={{fontSize:13,color:'#344054',marginBottom:12}}>{post.body}</Text>}
            <Text style={{fontSize:12,color:'#667085',marginBottom:10}}>Escolhe o nível de promoção. A duração e a prioridade são aplicadas automaticamente.</Text>
            {promotionLevels.length?promotionLevels.map(level=>actionButton(level.name+' · '+Number(level.price_amount).toLocaleString('pt-AO')+' Kz · '+(level.duration_hours>=720?Math.round(level.duration_hours/720)+' meses':level.duration_hours/24+' dias'),()=>void run(()=>supabase.rpc('konecta_native_pin_post',{p_post_id:post.id,p_promotion_level_id:level.id}),'Fixar publicação'))):<Text style={{fontSize:12,color:'#B42318',padding:10}}>Não foi possível carregar os níveis de promoção.</Text>}
          </>}
        </ScrollView>
        {busy?<ActivityIndicator color="#4267B2" style={{marginTop:8}}/>:null}
      </View>
    </View>
  </Modal>;
}


function DonationTicker() {
  const [visible, setVisible] = useState(false);
  const translateX = useRef(new Animated.Value(380)).current;

  useEffect(() => {
    let mounted = true;
    const showDonation = () => {
      if (!mounted) return;
      setVisible(true);
      translateX.setValue(380);
      Animated.timing(translateX, {
        toValue: -420,
        duration: 9000,
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (finished && mounted) setVisible(false);
      });
    };
    const interval = setInterval(showDonation, 7 * 60 * 1000);
    return () => {
      mounted = false;
      clearInterval(interval);
      translateX.stopAnimation();
    };
  }, [translateX]);

  if (!visible) return null;
  return (
    <View style={{height:25,marginTop:6,marginBottom:2,overflow:'hidden',justifyContent:'center',borderRadius:8,backgroundColor:'#EAF2FF',borderWidth:1,borderColor:'#D7E6FA'}}>
      <Animated.View style={{transform:[{translateX}],alignSelf:'flex-start'}}>
        <Text numberOfLines={1} style={{fontSize:11,fontWeight:'900',color:COLORS.primary,paddingHorizontal:8}}>
          Doe para a KONECTA · Express: +244 978 484 44 · O teu apoio ajuda a manter a plataforma viva.
        </Text>
      </Animated.View>
    </View>
  );
}

function normalizeRegistrationBirthDate(value) {
  const raw = String(value || '').trim();
  if (!raw) return '';
  const parts = raw.split(/[./\-\s]+/).filter(Boolean);
  let year, month, day;
  if (parts.length === 3 && parts.some(part => /^\d{4}$/.test(part))) {
    const yearIndex = parts.findIndex(part => /^\d{4}$/.test(part));
    year = parts[yearIndex];
    const [first, second] = parts.filter((_, index) => index !== yearIndex).map(Number);
    if (first > 12 && second <= 12) { day = first; month = second; }
    else if (second > 12 && first <= 12) { month = first; day = second; }
    else if (yearIndex === 0) { month = first; day = second; }
    else if (yearIndex === 2 && raw.includes('-') && !raw.includes('/') && !raw.includes('.')) { month = first; day = second; }
    else { day = first; month = second; }
  } else {
    const digits = raw.replace(/\D/g, '');
    if (digits.length !== 8) return '';
    const firstYear = Number(digits.slice(0, 4));
    if (firstYear >= 1900 && firstYear <= new Date().getFullYear()) {
      year = digits.slice(0, 4); month = digits.slice(4, 6); day = digits.slice(6, 8);
    } else {
      const first = Number(digits.slice(0, 2)), second = Number(digits.slice(2, 4));
      year = digits.slice(4, 8);
      if (first > 12 && second <= 12) { day = first; month = second; }
      else if (second > 12 && first <= 12) { month = first; day = second; }
      else { day = first; month = second; }
    }
  }
  year = Number(year); month = Number(month); day = Number(day);
  if (!Number.isInteger(year) || year < 1900 || year > new Date().getFullYear() ||
      !Number.isInteger(month) || month < 1 || month > 12 ||
      !Number.isInteger(day) || day < 1 || day > 31) return '';
  const parsed = new Date(Date.UTC(year, month - 1, day));
  if (parsed.getUTCFullYear() !== year || parsed.getUTCMonth() !== month - 1 || parsed.getUTCDate() !== day || parsed.getTime() > Date.now()) return '';
  return String(year).padStart(4, '0') + '-' + String(month).padStart(2, '0') + '-' + String(day).padStart(2, '0');
}

function AppContent() {
  const [fontsLoaded, fontsError] = useFonts({
    PlusJakartaSans_400Regular, PlusJakartaSans_500Medium, PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold, PlusJakartaSans_800ExtraBold,
    Lora_400Regular, Lora_400Regular_Italic, Lora_700Bold,
  });
  const [session, setSession] = useState(null);
  const [booting, setBooting] = useState(true);
  const [tab, setTab] = useState('Início');
  const [createMenuOpen, setCreateMenuOpen] = useState(false);
  const [feedFilter, setFeedFilter] = useState('Início');
  const [selectedEntity, setSelectedEntity] = useState(null);
  const [publicProfileId, setPublicProfileId] = useState(null);
  const [publicProfileReturnTab, setPublicProfileReturnTab] = useState('Início');
  const [internalBrowserUrl, setInternalBrowserUrl] = useState(null);
  const [canBrowserGoBack, setCanBrowserGoBack] = useState(false);
  const internalBrowserRef = useRef(null);
  const [shareItem, setShareItem] = useState(null);
  const [shareSending, setShareSending] = useState(false);
  const [posts, setPosts] = useState([]);
  const [feedHasMore, setFeedHasMore] = useState(true);
  const [feedLoadingMore, setFeedLoadingMore] = useState(false);
  const feedCursorRef = useRef(null);
  const feedLoadingMoreRef = useRef(false);
  const [postOptionsPost, setPostOptionsPost] = useState(null);
  const [profiles, setProfiles] = useState({});
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authMode, setAuthMode] = useState('login');
  // Estado explícito do fluxo de registo nativo. Evita referências a setters inexistentes
  // e mantém os dados entre passos até a conta ser criada.
  const [registerStep, setRegisterStep] = useState(0);
  const [registerData, setRegisterData] = useState({
    username: '',
    fullName: '',
    birthDate: '',
    email: '',
    password: '',
    country: 'Angola',
    province: '',
    municipality: '',
    language: 'pt',
  });
  const [registerBusy, setRegisterBusy] = useState(false);
  const [videoCommentsVisible, setVideoCommentsVisible] = useState(false);
  const exploreLastY = useRef(0);
  const [exploreTabsVisible, setExploreTabsVisible] = useState(true);
  const [draft, setDraft] = useState('');
  const [pickedMedia, setPickedMedia] = useState(null);
  const [shareToMedlink, setShareToMedlink] = useState(false);
  const [isProductPost, setIsProductPost] = useState(false);
  const [productPrice, setProductPrice] = useState('');
  const [productPhone, setProductPhone] = useState('');
  const [productUrl, setProductUrl] = useState('');
  const [videoPreviewVisible, setVideoPreviewVisible] = useState(false);
  const [videoTrimStartMs, setVideoTrimStartMs] = useState(0);
  const [videoTrimEndMs, setVideoTrimEndMs] = useState(0);
  const [originalAudioVolume, setOriginalAudioVolume] = useState(0.8);
  const [pickedMusicTrack, setPickedMusicTrack] = useState(null);
  const [musicTrimStartMs, setMusicTrimStartMs] = useState(0);
  const [musicTrimEndMs, setMusicTrimEndMs] = useState(0);
  const [musicVolume, setMusicVolume] = useState(0.8);
  const [musicLibraryTab, setMusicLibraryTab] = useState('Para ti');
  const [musicFavorites, setMusicFavorites] = useState([]);
  const [publishing, setPublishing] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [notifications, setNotifications] = useState([]);
  const [notificationsLoading, setNotificationsLoading] = useState(false);
  const [pushBusy, setPushBusy] = useState(false);
  const [pushDeviceToken, setPushDeviceToken] = useState(null);
  const [pushStatus, setPushStatus] = useState('Notificações push ainda não ativadas neste dispositivo.');
  const [isAdmin, setIsAdmin] = useState(false);
  const [moderationItems, setModerationItems] = useState([]);
  const [moderationLoading, setModerationLoading] = useState(false);
  const [moderationBusy, setModerationBusy] = useState(false);
  const [moderationReason, setModerationReason] = useState('');
  const [adminSection, setAdminSection] = useState('moderation');
  const [adminSubscriptionRequests, setAdminSubscriptionRequests] = useState([]);
  const [adminSubscriptionsLoading, setAdminSubscriptionsLoading] = useState(false);
  const [subscriptionDecisionBusy, setSubscriptionDecisionBusy] = useState(false);
  const [exploreQuery, setExploreQuery] = useState('');
  const [exploreCategory, setExploreCategory] = useState('Publicações');
  const [exploreItems, setExploreItems] = useState([]);
  const [exploreHasMore, setExploreHasMore] = useState(false);
  const [exploreLoadingMore, setExploreLoadingMore] = useState(false);
  const exploreCursorRef = useRef(null);
  const exploreLoadingMoreRef = useRef(false);
  const [people, setPeople] = useState([]);
  const [peopleLoading, setPeopleLoading] = useState(false);
  const [peopleNearbyOnly, setPeopleNearbyOnly] = useState(false);
  const [followingIds, setFollowingIds] = useState([]);
  const [myProfile, setMyProfile] = useState(null);
  const [profileNameDraft, setProfileNameDraft] = useState('');
  const [profileUsernameDraft, setProfileUsernameDraft] = useState('');
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileTab, setProfileTab] = useState('Posts');
  const [profilePosts, setProfilePosts] = useState([]);
  const [profileStats, setProfileStats] = useState({posts:0,followers:0,following:0});
  const [avatarSaving, setAvatarSaving] = useState(false);
  const [conversations, setConversations] = useState([]);
  const [unreadMessagesCount, setUnreadMessagesCount] = useState(0);
  const [conversationSearch, setConversationSearch] = useState('');
  const [activeConversation, setActiveConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [messageImageViewer, setMessageImageViewer] = useState(null);
  const [messageDraft, setMessageDraft] = useState('');
  const [messageMedia, setMessageMedia] = useState(null);
  const [messageSending, setMessageSending] = useState(false);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [peerTyping, setPeerTyping] = useState(false);
  const typingChannelRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const [conversationMenuOpen, setConversationMenuOpen] = useState(false);
  const [callHistory, setCallHistory] = useState([]);
  const [callHistoryLoading, setCallHistoryLoading] = useState(false);
  const [callHistoryFilter, setCallHistoryFilter] = useState('Todas');
  const [postReactions, setPostReactions] = useState({});
  const [postImageRatios, setPostImageRatios] = useState({});
  const [expandedPostId, setExpandedPostId] = useState(null);
  const [postCommentsReturnTab, setPostCommentsReturnTab] = useState('Início');
  const [expandedPostSnapshot, setExpandedPostSnapshot] = useState(null);
  const [selectedPostImage, setSelectedPostImage] = useState(null);
  const [postComments, setPostComments] = useState([]);
  const [commentReplyTo, setCommentReplyTo] = useState(null);
  const [expandedCommentThreads, setExpandedCommentThreads] = useState({});
  const [selectedCommentThread, setSelectedCommentThread] = useState(null);
  const [storyReactionMap, setStoryReactionMap] = useState({});
  const [storyViewCounts, setStoryViewCounts] = useState({});
  const [commentDraft, setCommentDraft] = useState('');
  const [commentStickerPickerOpen,setCommentStickerPickerOpen]=useState(false);
  const [commentStickers,setCommentStickers]=useState([]);
  const [commentStickersLoading,setCommentStickersLoading]=useState(false);
  const [selectedCommentSticker,setSelectedCommentSticker]=useState(null);
  const [musicTracks, setMusicTracks] = useState([]);
  const [musicLoading, setMusicLoading] = useState(false);
  const [musicSearch, setMusicSearch] = useState('');
  const [musicCategories, setMusicCategories] = useState([]);
  const [selectedMusicCategory, setSelectedMusicCategory] = useState('all');
  const [activeMusicTrack, setActiveMusicTrack] = useState(null);
  const musicPlayer = useAudioPlayer(null, { updateInterval: 500 });
  const musicStatus = useAudioPlayerStatus(musicPlayer);
  const messageAudioRecorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const messageRecorderState = useAudioRecorderState(messageAudioRecorder, 250);
  const messageAudioPlayer = useAudioPlayer(null, { updateInterval: 500 });
  const messageAudioStatus = useAudioPlayerStatus(messageAudioPlayer);
  const [messageAudioPlayingId, setMessageAudioPlayingId] = useState(null);
  const [books, setBooks] = useState([]);
  const [booksLoading, setBooksLoading] = useState(false);
  const [bookSearch, setBookSearch] = useState('');
  const [selectedBook, setSelectedBook] = useState(null);
  const [selectedChapter, setSelectedChapter] = useState(null);
  const [pdfReaderBook, setPdfReaderBook] = useState(null);
  const [pdfReaderPage, setPdfReaderPage] = useState(1);
  const [headerScrolled, setHeaderScrolled] = useState(false);
  const headerTranslateY = useRef(new Animated.Value(0)).current;
  const previousMainScrollY = useRef(0);
  const homePostLayoutsRef = useRef({});
  const feedAutoMusicPostRef = useRef(null);
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  useEffect(() => {
    const show = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow', () => setKeyboardVisible(true));
    const hide = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide', () => setKeyboardVisible(false));
    return () => { show.remove(); hide.remove(); };
  }, []);
  const handleMainScroll = (event) => {
    const y = Math.max(0, event.nativeEvent.contentOffset.y || 0);
    const previous = previousMainScrollY.current;
    setHeaderScrolled(y > 10);
    if (y < 12 || y < previous - 3) {
      Animated.spring(headerTranslateY, { toValue: 0, useNativeDriver: true, speed: 22, bounciness: 0 }).start();
    } else if (y > previous + 3 && y > 40) {
      Animated.timing(headerTranslateY, { toValue: -58, duration: 170, useNativeDriver: true }).start();
    }
    previousMainScrollY.current = y;

    // Só a publicação que ocupa o centro da área visível pode reproduzir música.
    if (tab === 'Início') {
      const viewportHeight = Number(event.nativeEvent.layoutMeasurement?.height || 680);
      const focusY = y + viewportHeight * 0.52;
      const visible = Object.entries(homePostLayoutsRef.current)
        .map(([id, box]) => ({ id, ...box, distance: Math.abs((box.y + box.height / 2) - focusY) }))
        .filter(box => box.y < y + viewportHeight && box.y + box.height > y)
        .sort((a, b) => a.distance - b.distance)[0];
      const nextPost = visible ? posts.find(post => String(post.id) === String(visible.id)) : null;
      const nextTrack = nextPost?.music_track;
      if (nextTrack?.audio_url && feedAutoMusicPostRef.current !== nextPost.id) {
        feedAutoMusicPostRef.current = nextPost.id;
        try {
          musicPlayer.pause();
          musicPlayer.loop = false;
          musicPlayer.volume = Math.max(0, Math.min(1, Number(nextPost.music_volume ?? 0.8)));
          musicPlayer.replace({ uri: nextTrack.audio_url, name: [nextTrack.title, nextTrack.artist].filter(Boolean).join(' — ') || 'KONECTA Music' });
          Promise.resolve(musicPlayer.seekTo(Math.max(0, Number(nextPost.music_start_ms || 0)) / 1000))
            .then(() => { if (tab === 'Início' && feedAutoMusicPostRef.current === nextPost.id) musicPlayer.play(); })
            .catch(error => console.warn('[KONECTA Feed Music] playback:', error?.message || error));
          setActiveMusicTrack(nextTrack);
        } catch (error) { console.warn('[KONECTA Feed Music] init:', error?.message || error); }
      } else if (!nextTrack?.audio_url && feedAutoMusicPostRef.current !== null) {
        feedAutoMusicPostRef.current = null;
        try { musicPlayer.pause(); } catch {}
        setActiveMusicTrack(null);
      }
    }
  };
  useEffect(() => {
    previousMainScrollY.current = 0;
    headerTranslateY.setValue(0);
    setHeaderScrolled(false);
    if (tab === 'Vídeos') { videoPreviousScrollY.current = 0; }
    if (tab !== 'Início' && !(tab === 'Vídeos' && selectedVideo) && feedAutoMusicPostRef.current !== null) {
      feedAutoMusicPostRef.current = null;
      try { musicPlayer.pause(); } catch {}
    }
  }, [tab, headerTranslateY, selectedVideo]);
  useEffect(() => { if (tab === 'Vídeos') setVideoSearchVisible(false); }, [tab]);
  const [videos, setVideos] = useState([]);
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [videoOptionsOpen, setVideoOptionsOpen] = useState(false);
  const [videosLoading, setVideosLoading] = useState(false);
  const [videoLoadingMore, setVideoLoadingMore] = useState(false);
  const [videoHasMore, setVideoHasMore] = useState(true);
  const videoPageLoadingRef = useRef(false);
  const videoFetchedCountRef = useRef(0);
  const videoMusicDiscRotation = useRef(new Animated.Value(0)).current;
  const [videoFilter, setVideoFilter] = useState('Para ti');
  const [videoSearch, setVideoSearch] = useState('');
  const [videoMetrics, setVideoMetrics] = useState({});
  const [videoHeartBurst, setVideoHeartBurst] = useState(0);
  const [videoInlineComments, setVideoInlineComments] = useState([]);
  const [aiConversations, setAiConversations] = useState([]);
  const [aiHistoryOpen, setAiHistoryOpen] = useState(false);
  const [aiHistoryLoading, setAiHistoryLoading] = useState(false);
  const [videoSearchVisible, setVideoSearchVisible] = useState(false);
  useEffect(() => {
    videoMusicDiscRotation.stopAnimation();
    videoMusicDiscRotation.setValue(0);
    if (!selectedVideo?.music_track || !musicStatus?.playing) return undefined;
    const spin = Animated.loop(Animated.timing(videoMusicDiscRotation, {
      toValue: 1, duration: 4200, useNativeDriver: true
    }));
    spin.start();
    return () => spin.stop();
  }, [selectedVideo?.id, selectedVideo?.music_track?.id, musicStatus?.playing, videoMusicDiscRotation]);
  const videoMusicDiscRotate = videoMusicDiscRotation.interpolate({
    inputRange: [0, 1], outputRange: ['0deg', '360deg']
  });
  const videoPreviousScrollY = useRef(0);
  const videoSwipeStartY = useRef(null);
  const filteredVideos = useMemo(() => {
    const query = videoSearch.trim().toLowerCase();
    const filtered = videos.filter(video => {
      const matches = !query || String(video.caption || '').toLowerCase().includes(query)
        || String(video.author?.display_name || '').toLowerCase().includes(query)
        || String(video.author?.username || '').toLowerCase().includes(query);
      return matches && (videoFilter !== 'Seguindo' || followingIds.includes(video.author_id));
    });
    return filtered.sort((a, b) => videoFilter === 'Tendências'
      ? ((videoMetrics[b.post_id]?.likes || 0) + (videoMetrics[b.post_id]?.comments || 0)) - ((videoMetrics[a.post_id]?.likes || 0) + (videoMetrics[a.post_id]?.comments || 0))
      : new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime());
  }, [videos, videoSearch, videoFilter, followingIds, videoMetrics]);

  // O leitor está dentro de uma Modal com controlos Pressable e VideoView.
  // Registamos os pontos de toque na própria View para que o swipe vertical
  // não dependa da disputa de responder entre o vídeo nativo e os botões.
  const filteredVideosRef = useRef(filteredVideos);
  const selectedVideoRef = useRef(selectedVideo);
  const videoTouchStartRef = useRef(null);
  filteredVideosRef.current = filteredVideos;
  selectedVideoRef.current = selectedVideo;

  const handleVideoTouchStart = event => {
    const native = event?.nativeEvent || {};
    const touch = native.touches?.[0] || native.changedTouches?.[0] || native;
    videoTouchStartRef.current = {
      x: Number(touch.pageX ?? touch.locationX ?? 0),
      y: Number(touch.pageY ?? touch.locationY ?? 0),
    };
  };

  const handleVideoTouchEnd = event => {
    const start = videoTouchStartRef.current;
    videoTouchStartRef.current = null;
    if (!start) return;

    const native = event?.nativeEvent || {};
    const touch = native.changedTouches?.[0] || native;
    const endX = Number(touch.pageX ?? touch.locationX ?? start.x);
    const endY = Number(touch.pageY ?? touch.locationY ?? start.y);
    const dx = endX - start.x;
    const dy = endY - start.y;

    // Ignora toques simples e movimentos predominantemente horizontais.
    if (Math.abs(dy) < 52 || Math.abs(dy) < Math.abs(dx) * 1.15) return;

    const list = filteredVideosRef.current || [];
    if (!list.length) return;
    const current = selectedVideoRef.current;
    const index = list.findIndex(video => String(video.id) === String(current?.id));
    const nextIndex = dy < 0 ? (index < 0 ? 0 : index + 1) : index - 1;
    const next = list[nextIndex];
    if (next) setSelectedVideo(next);
  };

  // A pesquisa apresenta o primeiro resultado diretamente no feed vertical, sem uma lista separada.
  useEffect(() => {
    if (!videoSearch.trim()) return;
    const firstResult = filteredVideos[0];
    if (firstResult && String(firstResult.id) !== String(selectedVideo?.id)) setSelectedVideo(firstResult);
  }, [videoSearch, filteredVideos, selectedVideo?.id]);

  const selectVideoFilter = filter => {
    const query = videoSearch.trim().toLowerCase();
    const next = videos.filter(video => {
      const matches = !query || String(video.caption || '').toLowerCase().includes(query)
        || String(video.author?.display_name || '').toLowerCase().includes(query)
        || String(video.author?.username || '').toLowerCase().includes(query);
      return matches && (filter !== 'Seguindo' || followingIds.includes(video.author_id));
    }).sort((a, b) => filter === 'Tendências'
      ? ((videoMetrics[b.post_id]?.likes || 0) + (videoMetrics[b.post_id]?.comments || 0)) - ((videoMetrics[a.post_id]?.likes || 0) + (videoMetrics[a.post_id]?.comments || 0))
      : new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime());
    setVideoFilter(filter);
    setSelectedVideo(next[0] || null);
  };

  const closeVideoExperience = () => {
    setSelectedVideo(null);
    setVideoCommentsVisible(false);
    setTab('Início');
  };
  const aiTickerTranslate = useRef(new Animated.Value(0)).current;
  const [aiConversationId, setAiConversationId] = useState(null);
  const [aiMessages, setAiMessages] = useState([]);
  const aiListRef = useRef(null);
  const [aiDraft, setAiDraft] = useState('');
  const [aiAttachment, setAiAttachment] = useState(null);
  const [aiBusy, setAiBusy] = useState(false);
  const [aiPaused, setAiPaused] = useState(false);
  const [aiError, setAiError] = useState('');
  const [communities, setCommunities] = useState([]);
  const [communitiesLoading, setCommunitiesLoading] = useState(false);
  const [communitySearch, setCommunitySearch] = useState('');
  const [communityFilter, setCommunityFilter] = useState('Todas');
  const [communityName, setCommunityName] = useState('');
  const [communityDescription, setCommunityDescription] = useState('');
  const [communityBusy, setCommunityBusy] = useState(false);
  const [showCreateCommunity, setShowCreateCommunity] = useState(false);
  const [stories, setStories] = useState([]);
  const [storiesLoading, setStoriesLoading] = useState(false);
  const [storyCaption, setStoryCaption] = useState('');
  const [storyMedia, setStoryMedia] = useState(null);
  const [storyMusicTrack, setStoryMusicTrack] = useState(null);
  const [storyMusicPickerOpen, setStoryMusicPickerOpen] = useState(false);
  const [storyBusy, setStoryBusy] = useState(false);
  const [selectedStory, setSelectedStory] = useState(null);
  const [events, setEvents] = useState([]);
  const [eventsLoading, setEventsLoading] = useState(false);
  const [eventTitle, setEventTitle] = useState('');
  const [eventDescription, setEventDescription] = useState('');
  const [eventStartsAt, setEventStartsAt] = useState(new Date(Date.now() + 3600000).toISOString().slice(0,16));
  const [eventVenue, setEventVenue] = useState('');
  const [eventCoverUrl, setEventCoverUrl] = useState('');
  const [eventSearch, setEventSearch] = useState('');
  const [eventScope, setEventScope] = useState('Todos');
  const [eventBusy, setEventBusy] = useState(false);
  const [showCreateEvent, setShowCreateEvent] = useState(false);
  const [projects, setProjects] = useState([]);
  const [projectsLoading, setProjectsLoading] = useState(false);
  const [projectTitle, setProjectTitle] = useState('');
  const [projectDescription, setProjectDescription] = useState('');
  const [projectCategory, setProjectCategory] = useState('Tecnologia');
  const [projectSubcategory, setProjectSubcategory] = useState('');
  const [projectCoverUrl, setProjectCoverUrl] = useState('');
  const [projectApplicationMessage, setProjectApplicationMessage] = useState('');
  const [projectBusy, setProjectBusy] = useState(false);
  const [organizations, setOrganizations] = useState([]);
  const [organizationsLoading, setOrganizationsLoading] = useState(false);
  const [organizationName, setOrganizationName] = useState('');
  const [organizationCategory, setOrganizationCategory] = useState('church');
  const [organizationSubcategory, setOrganizationSubcategory] = useState('');
  const [organizationDescription, setOrganizationDescription] = useState('');
  const [organizationMission, setOrganizationMission] = useState('');
  const [organizationWebsite, setOrganizationWebsite] = useState('');
  const [organizationEmail, setOrganizationEmail] = useState('');
  const [organizationPhone, setOrganizationPhone] = useState('');
  const [organizationAddress, setOrganizationAddress] = useState('');
  const [organizationMunicipality, setOrganizationMunicipality] = useState('');
  const [organizationLogoUrl, setOrganizationLogoUrl] = useState('');
  const [organizationCoverUrl, setOrganizationCoverUrl] = useState('');
  const [organizationMediaBusy, setOrganizationMediaBusy] = useState(false);
  const [organizationProvince, setOrganizationProvince] = useState('Cunene');
  const [organizationBusy, setOrganizationBusy] = useState(false);
  const [organizationCategoryFilter, setOrganizationCategoryFilter] = useState('Todas');
  const [organizationProvinceFilter, setOrganizationProvinceFilter] = useState('Todas as Províncias');
  const [organizationSearch, setOrganizationSearch] = useState('');
  const [organizationMineOnly, setOrganizationMineOnly] = useState(false);
  const [organizationVerifiedOnly, setOrganizationVerifiedOnly] = useState(false);

  useEffect(() => {
    let active = true;
    const openNativeLink = async (url) => {
      const route = resolveKonectaDeepLink(url);
      if (!route) return;
      const target = NATIVE_TAB_BY_ROUTE[route.type];
      if (!target) return;
      setTab(target);
      if (target === 'Mensagens') {
        setActiveConversation(null);
        setConversationMenuOpen(false);
      }
      if (route.type === 'public-profile' && route.params?.username) {
        const {data} = await supabase.from('profiles').select('user_id').eq('username',route.params.username).maybeSingle();
        if (active && data?.user_id) openPublicProfile(data.user_id);
      }
      if (['community','organization','project'].includes(route.type)) {
        const kind = route.type;
        const table = kind === 'community' ? 'communities' : kind === 'organization' ? 'organizations' : 'projects';
        const key = kind === 'project' ? 'id' : 'slug';
        const value = route.params?.[key] || route.params?.slug || route.params?.id;
        if (value) {
          const {data} = await supabase.from(table).select('id').eq(key,value).maybeSingle();
          if (active && data?.id) { setSelectedEntity({kind,id:data.id,returnTab:target}); setTab('Detalhes'); }
        }
      }
      if (route.type === 'video' && route.params?.id) {
        const {data} = await supabase.from('videos').select('id,post_id,author_id,video_url,thumbnail_url,created_at,status').eq('id',route.params.id).maybeSingle();
        if (active && data) { setSelectedVideo(data); setTab('Vídeos'); }
      }
      if (route.type === 'story' && route.params?.id) {
        const {data} = await supabase.from('stories').select('id,author_id,caption,photo_url,created_at,expires_at').eq('id',route.params.id).maybeSingle();
        if (active && data) {
          const {data:author} = await supabase.from('profiles').select('user_id,display_name,username,avatar_url, is_verified').eq('user_id',data.author_id).maybeSingle();
          const story={...data,author:author||{}};
          setStories(current=>[story,...current.filter(item=>item.id!==story.id)]);
          setSelectedStory(story);
          setTab('Histórias');
        }
      }
    };
    Linking.getInitialURL().then(url => { if (active && url) openNativeLink(url); }).catch(() => {});
    const subscription = Linking.addEventListener('url', ({ url }) => openNativeLink(url));
    return () => { active = false; subscription.remove(); };
  }, []);

  useEffect(() => {
    try {
      Promise.resolve(setAudioModeAsync({ playsInSilentMode: true, interruptionMode: 'duckOthers' }))
        .catch(error => console.warn('[KONECTA Audio] Não foi possível configurar o áudio:', error?.message || error));
    } catch (error) {
      console.warn('[KONECTA Audio] Módulo de áudio indisponível:', error?.message || error);
    }
  }, []);
  useEffect(() => {
    // Notificações são configuradas após o primeiro render; falhas não bloqueiam o arranque.
    const timer = setTimeout(() => {
      try {
        Notifications.setNotificationHandler({
          handleNotification: async () => ({
            shouldPlaySound: true,
            shouldSetBadge: true,
            shouldShowBanner: true,
            shouldShowList: true
          })
        });
      } catch (error) {
        console.warn('[KONECTA Notifications] Handler indisponível:', error?.message || error);
      }
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const subscription = DeviceEventEmitter.addListener('konecta:open-internal-link', url => {
      if (typeof url === 'string' && /^https:\/\//i.test(url)) {
        setInternalBrowserUrl(url);
        setCanBrowserGoBack(false);
      }
    });
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    let active = true;
    supabase.auth.getSession()
      .then(({data}) => { if (active) setSession(data.session); })
      .catch(error => { console.warn('KONECTA sessão inicial:', error?.message || error); })
      .finally(() => { if (active) setBooting(false); });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (active) setSession(nextSession);
    });
    return () => { active = false; listener.subscription.unsubscribe(); };
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      try { Promise.resolve(mobileAds().initialize()).catch(error => console.warn('[KONECTA Ads] Inicialização:', error?.message || error)); }
      catch (error) { console.warn('[KONECTA Ads] Módulo indisponível:', error?.message || error); }
    }, 1500);
    return () => clearTimeout(timer);
  }, []);

  const openMedlinkApp = () => {
    Linking.openURL('medlink://').catch(() => Linking.openURL(MEDLINK_APK_URL).catch(() => Alert.alert('MEDLINK', 'Não foi possível abrir o aplicativo nem iniciar o download.')));
  };

  const loadFeed = async (force = false) => {
    const cacheKey = session?.user?.id ? 'konecta_feed_v3_' + session.user.id : null;
    let cached = null;
    if (cacheKey) {
      try {
        const raw = await AsyncStorage.getItem(cacheKey);
        cached = raw ? JSON.parse(raw) : null;
        if (cached?.posts) {
          setPosts(cached.posts.filter(post => !post.video_url));
          const cachedTail = cached.posts[cached.posts.length - 1];
          feedCursorRef.current = cachedTail?.created_at && cachedTail?.id ? { created_at: cachedTail.created_at, id: cachedTail.id } : null;
          setFeedHasMore((cached.posts || []).length >= 15);
          setProfiles(cached.profiles || {});
          setPostReactions(cached.reactions || {});
        }
        if (!force && cached?.savedAt && Date.now() - cached.savedAt < 120000 && (cached.posts || []).some(post => post?.origin === 'medlink')) {
          setLoading(false);
          return;
        }
      } catch (_) { cached = null; }
    }
    if (force) { feedCursorRef.current = null; setFeedHasMore(true); }
    setLoading(true);
    const { data, error } = await supabase.from('posts')
      .select('id, body, author_id, community_id, created_at, status, music_track_id, music_start_ms, music_end_ms, music_volume, is_product, product_price, product_currency, product_phone')
      .eq('status', 'published')
      .order('created_at', { ascending: false })
      .order('id', { ascending: false })
      .limit(15);
    if (error) {
      if (!cached?.posts) setPosts([]);
      Alert.alert('Feed', cached?.posts?.length ? 'Sem ligação. A mostrar as publicações guardadas.' : error.message);
    } else {
      const rows = data || [];
      const tail = rows[rows.length - 1];
      feedCursorRef.current = tail?.created_at && tail?.id ? { created_at: tail.created_at, id: tail.id } : null;
      setFeedHasMore(rows.length === 15);
      const ids = rows.map(p => p.id).filter(Boolean);
      const trackIds = [...new Set(rows.map(p => p.music_track_id).filter(Boolean))];
      const [mediaResult, videoResult, musicResult, commentsResult] = await Promise.all([
        ids.length ? supabase.from('post_media').select('post_id, media_url, media_type, position').in('post_id', ids).eq('media_type', 'image').order('position', { ascending: true }) : Promise.resolve({data:[]}),
        ids.length ? supabase.from('videos').select('post_id, video_url, status').in('post_id', ids).eq('status', 'published') : Promise.resolve({data:[]}),
        trackIds.length ? supabase.from('music_tracks').select('id, title, artist, audio_url, cover_url').in('id', trackIds) : Promise.resolve({data:[]}),
        ids.length ? supabase.from('post_comments').select('post_id').in('post_id', ids).eq('status', 'published') : Promise.resolve({data:[]})
      ]);
      const images = {};
      (mediaResult.data || []).forEach(m => { if (!images[m.post_id]) images[m.post_id] = m.media_url; });
      const videoMap = {};
      (videoResult.data || []).forEach(v => { videoMap[v.post_id] = v.video_url; });
      const musicMap = {};
      (musicResult.data || []).forEach(track => { musicMap[track.id] = track; });
      const commentCounts = {};
      (commentsResult.data || []).forEach(comment => { commentCounts[comment.post_id] = (commentCounts[comment.post_id] || 0) + 1; });
      const mapped = rows.filter(p => !videoMap[p.id]).map(p => ({ ...p, image_url: images[p.id] || null, video_url: null, music_track: musicMap[p.music_track_id] || null, comments_count: commentCounts[p.id] || 0 }));
      let medlinkMapped = [];
      const medlinkProfiles = {};
      try {
        const medlinkResponse = await fetch(MEDLINK_PUBLIC_FEED_URL, { headers: { Accept: 'application/json' } });
        if (medlinkResponse.ok) {
          const medlinkPayload = await medlinkResponse.json();
          medlinkMapped = (Array.isArray(medlinkPayload?.posts) ? medlinkPayload.posts : []).map(post => {
            const authorKey = 'medlink:' + String(post.author_id);
            medlinkProfiles[authorKey] = { user_id: authorKey, display_name: post.author_name || 'Membro MEDLINK', avatar_url: post.avatar_url || null, is_verified: false, origin: 'medlink' };
            return { id: 'medlink:' + String(post.id), origin: 'medlink', source_post_id: post.id, author_id: authorKey, body: post.content || '', created_at: post.created_at, status: 'published', image_url: null, video_url: null, music_track: null, comments_count: Number(post.comments_count || 0) };
          });
        }
      } catch (medlinkError) {
        console.warn('[KONECTA] MEDLINK feed indisponível:', medlinkError?.message || medlinkError);
      }
      const mergedMapped = [...mapped, ...medlinkMapped].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
      setPosts(mergedMapped);
      const reactionMap = {};
      if (ids.length) {
        const { data: reactions } = await supabase.from('post_reactions').select('post_id, user_id').in('post_id', ids);
        (reactions || []).forEach(r => {
          if (!reactionMap[r.post_id]) reactionMap[r.post_id] = { count: 0, liked: false };
          reactionMap[r.post_id].count += 1;
          if (r.user_id === session?.user?.id) reactionMap[r.post_id].liked = true;
        });
      }
      setPostReactions(reactionMap);
      const authorIds = [...new Set(rows.map(p => p.author_id).filter(Boolean))];
      const profileMap = { ...medlinkProfiles };
      if (authorIds.length) {
        const result = await supabase.from('profiles').select('user_id, display_name, username, avatar_url, is_verified').in('user_id', authorIds);
        (result.data || []).forEach(p => { profileMap[p.user_id] = p; });
      }
      setProfiles(profileMap);
      if (cacheKey) AsyncStorage.setItem(cacheKey, JSON.stringify({ savedAt: Date.now(), posts: mergedMapped, profiles: profileMap, reactions: reactionMap })).catch(() => {});
    }
    setLoading(false);
  };

  const loadNextFeed = async () => {
    if (!session?.user?.id || !feedHasMore || feedLoadingMoreRef.current || !feedCursorRef.current) return;
    feedLoadingMoreRef.current = true; setFeedLoadingMore(true);
    const cursor = feedCursorRef.current;
    try {
      const {data,error} = await supabase.from('posts').select('id, body, author_id, community_id, created_at, status, music_track_id, music_start_ms, music_end_ms, music_volume, is_product, product_price, product_currency, product_phone')
        .eq('status','published').or(`created_at.lt.${cursor.created_at},and(created_at.eq.${cursor.created_at},id.lt.${cursor.id})`)
        .order('created_at',{ascending:false}).order('id',{ascending:false}).limit(15);
      if(error) throw error; const rows=data||[]; if(!rows.length){setFeedHasMore(false);return;}
      const tail=rows[rows.length-1];feedCursorRef.current=tail?.created_at&&tail?.id?{created_at:tail.created_at,id:tail.id}:null;setFeedHasMore(rows.length===15);
      const ids=rows.map(p=>p.id).filter(Boolean),trackIds=[...new Set(rows.map(p=>p.music_track_id).filter(Boolean))];
      const [mr,vr,mur,cr]=await Promise.all([
        ids.length?supabase.from('post_media').select('post_id,media_url,media_type,position').in('post_id',ids).eq('media_type','image').order('position',{ascending:true}):Promise.resolve({data:[]}),
        ids.length?supabase.from('videos').select('post_id,video_url,status').in('post_id',ids).eq('status','published'):Promise.resolve({data:[]}),
        trackIds.length?supabase.from('music_tracks').select('id,title,artist,audio_url,cover_url').in('id',trackIds):Promise.resolve({data:[]}),
        ids.length?supabase.from('post_comments').select('post_id').in('post_id',ids).eq('status','published'):Promise.resolve({data:[]})
      ]);
      const im={},vm={},mm={},commentCounts={};(mr.data||[]).forEach(x=>{if(!im[x.post_id])im[x.post_id]=x.media_url;});(vr.data||[]).forEach(x=>vm[x.post_id]=x.video_url);(mur.data||[]).forEach(x=>mm[x.id]=x);(cr.data||[]).forEach(x=>commentCounts[x.post_id]=(commentCounts[x.post_id]||0)+1);
      const mapped=rows.filter(p=>!vm[p.id]).map(p=>({...p,image_url:im[p.id]||null,video_url:null,music_track:mm[p.music_track_id]||null,comments_count:commentCounts[p.id]||0}));
      const reactions={};if(ids.length){const {data}=await supabase.from('post_reactions').select('post_id,user_id').in('post_id',ids);(data||[]).forEach(x=>{if(!reactions[x.post_id])reactions[x.post_id]={count:0,liked:false};reactions[x.post_id].count++;if(x.user_id===session.user.id)reactions[x.post_id].liked=true;});}
      const authorIds=[...new Set(rows.map(x=>x.author_id).filter(Boolean))],authorMap={};if(authorIds.length){const res=await supabase.from('profiles').select('user_id,display_name,username,avatar_url,is_verified').in('user_id',authorIds);(res.data||[]).forEach(x=>authorMap[x.user_id]=x);}
      setProfiles(current=>({...current,...authorMap}));setPostReactions(current=>({...current,...reactions}));
      setPosts(current=>{const seen=new Set(current.map(x=>String(x.id)));const merged=[...current,...mapped.filter(x=>!seen.has(String(x.id)))];AsyncStorage.setItem('konecta_feed_v3_'+session.user.id,JSON.stringify({savedAt:Date.now(),posts:merged,profiles:{...profiles,...authorMap},reactions:{...postReactions,...reactions}})).catch(()=>{});return merged;});
    }catch(error){console.warn('[KONECTA Feed] Próxima página:',error?.message||error);}
    finally{feedLoadingMoreRef.current=false;setFeedLoadingMore(false);}
  };

  useEffect(() => { if (session) { loadFeed(); loadMyProfile(); } }, [session]);

  const loadMyProfile = async () => {
    if (!session?.user?.id) return;
    const { data, error } = await supabase.from('profiles')
      .select('user_id, display_name, username, avatar_url, province, municipality')
      .eq('user_id', session.user.id).maybeSingle();
    if (!error) { setMyProfile(data || null); setProfileNameDraft(data?.display_name || ''); setProfileUsernameDraft(data?.username || ''); }
  };

  const openPublicProfile = (userId) => { if (!userId) return; if (tab !== 'Perfil Público') setPublicProfileReturnTab(tab); setPublicProfileId(userId); setTab('Perfil Público'); };

  useEffect(() => {
    const hashtagListener = DeviceEventEmitter.addListener('konecta:open-hashtag', rawTag => {
      const tag = String(rawTag || '').trim().replace(/^#/, '');
      if (!tag) return;
      setExploreQuery(tag);
      setExploreCategory('Publicações');
      setExploreTabsVisible(true);
      setTab('Explorar');
      void loadExploreCategory('Publicações', tag, false);
    });
    const mentionListener = DeviceEventEmitter.addListener('konecta:open-mention', async rawUsername => {
      const username = String(rawUsername || '').trim().replace(/^@/, '').toLowerCase();
      if (!username) return;
      const { data, error } = await supabase.from('profiles').select('user_id').eq('username', username).maybeSingle();
      if (error) return Alert.alert('Perfil', error.message);
      if (data?.user_id) openPublicProfile(data.user_id);
      else Alert.alert('Perfil', 'Não foi encontrado um utilizador com esse nome.');
    });
    return () => { hashtagListener.remove(); mentionListener.remove(); };
  }, [session?.user?.id]);

  const loadProfileOverview = async () => {
    if (!session?.user?.id) return;
    const userId = session.user.id;
    const [postCount, followerCount, followingCount, ownPosts, ownVideos] = await Promise.all([
      supabase.from('posts').select('id', {count:'exact', head:true}).eq('author_id', userId),
      supabase.from('follows').select('follower_id', {count:'exact', head:true}).eq('following_id', userId),
      supabase.from('follows').select('following_id', {count:'exact', head:true}).eq('follower_id', userId),
      supabase.from('posts').select('id, body, created_at, status').eq('author_id', userId).eq('status','published').order('created_at',{ascending:false}).limit(35),
      supabase.from('videos').select('post_id, video_url, thumbnail_url, status').eq('author_id', userId).eq('status','published').limit(30)
    ]);
    setProfileStats({posts:postCount.count || 0,followers:followerCount.count || 0,following:followingCount.count || 0});
    const rows=ownPosts.data || [];
    const ids=rows.map(p=>p.id);
    const media=ids.length ? await supabase.from('post_media').select('post_id,media_url,media_type,position').in('post_id',ids).order('position',{ascending:true}) : {data:[]};
    const imageMap={};
    (media.data || []).forEach(m=>{ if(!imageMap[m.post_id] && m.media_type==='image') imageMap[m.post_id]=m.media_url; });
    const videoMap={};
    (ownVideos.data || []).forEach(v=>{ if(v.post_id) videoMap[v.post_id]=v; });
    setProfilePosts(rows.map(p=>({...p,image_url:imageMap[p.id] || null,video:videoMap[p.id] || null})));
  };

  const toggleFollow = async (targetId) => {
    const already = followingIds.includes(targetId);
    const result = already
      ? await supabase.from('follows').delete().match({ follower_id: session.user.id, following_id: targetId })
      : await supabase.from('follows').insert({ follower_id: session.user.id, following_id: targetId });
    if (result.error && result.error.code !== '23505') return Alert.alert('Seguir', result.error.message);
    setFollowingIds(current => already ? current.filter(id => id !== targetId) : [...current, targetId]);
  };

  const changeAvatar = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) return Alert.alert('Permissão necessária', 'Autoriza o acesso à galeria.');
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1,1], quality: 0.65 });
      if (result.canceled || !result.assets?.[0]) return;
      const asset = result.assets[0];
      if (asset.fileSize && asset.fileSize > 10 * 1024 * 1024) return Alert.alert('Imagem demasiado grande', 'O limite é 10 MB.');
      setAvatarSaving(true);
      const uploadedAvatar = await uploadToStorage({ ...asset, kind: 'image' }, 'avatars');
      const { error } = await supabase.from('profiles').update({ avatar_url: uploadedAvatar.url }).eq('user_id', session.user.id);
      if (error) throw error;
      await loadMyProfile();
      Alert.alert('Perfil', 'Fotografia atualizada.');
    } catch (error) { Alert.alert('Fotografia de perfil', error?.message || 'Não foi possível atualizar.'); }
    finally { setAvatarSaving(false); }
  };

  const saveProfile = async () => {
    const display_name = profileNameDraft.trim();
    const username = profileUsernameDraft.trim().replace(/^@/, '').toLowerCase();
    if (!display_name) return Alert.alert('Perfil', 'Indica o teu nome.');
    if (username && !/^[a-z0-9._]{3,30}$/.test(username)) return Alert.alert('Perfil', 'O nome de utilizador deve ter 3 a 30 caracteres: letras, números, ponto ou underscore.');
    setProfileSaving(true);
    const { error } = await supabase.from('profiles').update({ display_name, username: username || null }).eq('user_id', session.user.id);
    setProfileSaving(false);
    if (error) return Alert.alert('Perfil', error.message);
    await loadMyProfile();
    Alert.alert('Perfil', 'Perfil atualizado.');
  };

  const loadPeople = async (term = exploreQuery) => {
    setPeopleLoading(true);
    let query = supabase.from('profiles')
      .select('user_id, display_name, username, avatar_url')
      .neq('user_id', session.user.id)
      .order('display_name', { ascending: true })
      .limit(40);
    const clean = term.trim().replace(/[%,()]/g, '');
    if (clean) query = query.or('display_name.ilike.%' + clean + '%,username.ilike.%' + clean + '%');
    const { data, error } = await query;
    if (error) Alert.alert('Explorar', error.message);
    else {
      setPeople(data || []);
      const { data: follows, error: followError } = await supabase.from('follows').select('following_id').eq('follower_id', session.user.id);
      if (!followError) setFollowingIds((follows || []).map(f => f.following_id));
    }
    setPeopleLoading(false);
  };

  const loadExploreCategory = async (category = exploreCategory, term = exploreQuery, useNearby = peopleNearbyOnly) => {
    if (!session?.user?.id) return;
    setExploreCategory(category);setExploreTabsVisible(true);exploreLastY.current=0;exploreCursorRef.current=null;setExploreHasMore(false);
    setPeopleLoading(true);
    const clean = String(term || '').trim().replace(/[%,()]/g, '');
    try {
      let rows = [];
      if (category === 'Pessoas') {
        let q = supabase.from('profiles').select('user_id,display_name,username,avatar_url,province,municipality, is_verified').neq('user_id', session.user.id).eq('visibility','public').order('display_name').limit(60);
        if (useNearby) {
          if (myProfile?.municipality) q = q.eq('municipality', myProfile.municipality);
          else if (myProfile?.province) q = q.eq('province', myProfile.province);
          else throw new Error('Para usar sugestões por localização, adiciona primeiro a tua província ou município no perfil. A localização é opcional e não é recolhida pelo GPS.');
        }
        if (clean) q = q.or('display_name.ilike.%' + clean + '%,username.ilike.%' + clean + '%');
        const {data,error} = await q;
        if (error) throw error;
        rows = (data || []).map(x => ({...x,kind:'Pessoa',title:x.display_name || x.username || 'Membro KONECTA',subtitle:[x.username?'@'+x.username:null,[x.municipality,x.province].filter(Boolean).join(', ')||null].filter(Boolean).join(' · ')||'Membro da comunidade'}));
        setPeople(data || []);
        const {data:follows} = await supabase.from('follows').select('following_id').eq('follower_id',session.user.id);
        setFollowingIds((follows || []).map(x=>x.following_id));
      } else if (category === 'Publicações') {
        const result=await supabase.from('posts').select('id,body,author_id,created_at,status,music_track_id').eq('status','published').order('created_at',{ascending:false}).order('id',{ascending:false}).limit(40);
        if(result.error)throw result.error;
        const initialRows=result.data||[],tail=initialRows[initialRows.length-1];exploreCursorRef.current=tail?.created_at&&tail?.id?{created_at:tail.created_at,id:tail.id}:null;setExploreHasMore(initialRows.length===40);
        const ids=initialRows.map(x=>x.id);
        const [mediaRes,videoRes,reactionRes,commentRes]=await Promise.all([
          ids.length?supabase.from('post_media').select('post_id,media_url,media_type,position').in('post_id',ids).order('position',{ascending:true}):Promise.resolve({data:[]}),
          ids.length?supabase.from('videos').select('post_id,video_url,thumbnail_url,status').in('post_id',ids).eq('status','published'):Promise.resolve({data:[]}),
          ids.length?supabase.from('post_reactions').select('post_id').in('post_id',ids):Promise.resolve({data:[]}),
          ids.length?supabase.from('post_comments').select('post_id').in('post_id',ids).eq('status','published'):Promise.resolve({data:[]})
        ]);
        const mediaMap={};(mediaRes.data||[]).forEach(m=>{if(m.media_type==='image'&&!mediaMap[m.post_id])mediaMap[m.post_id]=m.media_url;});
        const videoMap={};(videoRes.data||[]).forEach(v=>videoMap[v.post_id]=v);
        const reactionCounts={},commentCounts={};
        (reactionRes.data||[]).forEach(row=>{reactionCounts[row.post_id]=(reactionCounts[row.post_id]||0)+1;});
        (commentRes.data||[]).forEach(row=>{commentCounts[row.post_id]=(commentCounts[row.post_id]||0)+1;});
        const authorIds=[...new Set((result.data||[]).map(x=>x.author_id).filter(Boolean))];
        const authorRes=authorIds.length?await supabase.from('profiles').select('user_id,display_name,username,avatar_url, is_verified').in('user_id',authorIds):{data:[]};
        const authorMap={};(authorRes.data||[]).forEach(x=>authorMap[x.user_id]=x);
        rows=(result.data||[]).map(x=>{const video=videoMap[x.id]||null;return {...x,image_url:mediaMap[x.id]||null,video_url:video?.video_url||null,thumbnail_url:video?.thumbnail_url||mediaMap[x.id]||null,isVideo:!!video?.video_url,likes_count:reactionCounts[x.id]||0,comments_count:commentCounts[x.id]||0,author:authorMap[x.author_id]||{},kind:'Publicação',title:x.body||'Publicação KONECTA',subtitle:authorMap[x.author_id]?.display_name||'Membro KONECTA'};});
      } else if (category === 'Ideias') {
        const result = await supabase.from('ideas').select('id,title,description,category,image_url,cover_url,author_id,status,created_at').order('created_at',{ascending:false}).limit(40);
        if (result.error) throw result.error;
        rows = (result.data || []).filter(x => ['approved','published','open','active'].includes(String(x.status||'').toLowerCase())).map(x=>({...x,kind:'Ideia',title:x.title,subtitle:x.category||'Ideia da comunidade'}));
      } else if (category === 'Vídeos') {
        const result = await supabase.from('videos').select('id,post_id,author_id,video_url,thumbnail_url,music_track_id,created_at,status').eq('status','published').order('created_at',{ascending:false}).limit(40);
        if (result.error) throw result.error;
        rows = result.data || [];
        const ids=[...new Set(rows.map(x=>x.author_id).filter(Boolean))];
        const prof=ids.length?await supabase.from('profiles').select('user_id,display_name,username,avatar_url, is_verified').in('user_id',ids):{data:[]};
        const map={};(prof.data||[]).forEach(x=>map[x.user_id]=x);
        const postsIds=[...new Set(rows.map(x=>x.post_id).filter(Boolean))];
        const postRes=postsIds.length?await supabase.from('posts').select('id,body').in('id',postsIds):{data:[]};
        const captions={};(postRes.data||[]).forEach(x=>captions[x.id]=x.body||'');
        const trackIds=[...new Set(rows.map(x=>x.music_track_id).filter(Boolean))];
        const tracks=trackIds.length?await supabase.from('music_tracks').select('id,title,artist,audio_url,cover_url').in('id',trackIds):{data:[]};
        const trackMap={};(tracks.data||[]).forEach(t=>trackMap[t.id]=t);
        rows=rows.map(x=>({...x,author:map[x.author_id]||{},music_track:trackMap[x.music_track_id]||null,kind:'Vídeo',title:captions[x.post_id]||'Vídeo KONECTA',subtitle:map[x.author_id]?.display_name||'Membro KONECTA'}));
      } else if (category === 'Comunidades') {
        const result=await supabase.from('communities').select('id,name,description,slug,avatar_url,cover_url,created_at').order('created_at',{ascending:false}).limit(40);
        if(result.error)throw result.error;
        rows=(result.data||[]).map(x=>({...x,kind:'Comunidade',title:x.name,subtitle:x.description||'Comunidade KONECTA'}));
      } else if (category === 'Projetos') {
        const result=await supabase.from('projects').select('id,title,description,category,status,cover_url,created_at').order('created_at',{ascending:false}).limit(40);
        if(result.error)throw result.error;
        rows=(result.data||[]).filter(x=>!x.status||['active','approved','published'].includes(String(x.status).toLowerCase())).map(x=>({...x,kind:'Projeto',subtitle:x.category||'Projeto da comunidade'}));
      } else if (category === 'Organizações') {
        const result=await supabase.from('organizations').select('id,name,description,category,logo_url,cover_url,created_at,status').order('created_at',{ascending:false}).limit(40);
        if(result.error)throw result.error;
        rows=(result.data||[]).filter(x=>!x.status||['active','approved','published'].includes(String(x.status).toLowerCase())).map(x=>({...x,kind:'Organização',title:x.name,subtitle:x.category||'Organização KONECTA'}));
      }
      if(clean && category!=='Pessoas') rows=rows.filter(x=>String(x.title||'').toLowerCase().includes(clean.toLowerCase())||String(x.subtitle||'').toLowerCase().includes(clean.toLowerCase())||String(x.description||'').toLowerCase().includes(clean.toLowerCase()));
      setExploreItems(rows);
    } catch(error) {
      Alert.alert('Explorar',error?.message||'Não foi possível carregar os conteúdos.');
      setExploreItems([]);
    } finally { setPeopleLoading(false); }
  };

  const loadMoreExplorePublications = async () => {
    if(exploreCategory!=='Publicações'||!exploreHasMore||exploreLoadingMoreRef.current||!exploreCursorRef.current)return;
    exploreLoadingMoreRef.current=true;setExploreLoadingMore(true);const cursor=exploreCursorRef.current;
    try{
      const result=await supabase.from('posts').select('id,body,author_id,created_at,status,music_track_id').eq('status','published')
        .or(`created_at.lt.${cursor.created_at},and(created_at.eq.${cursor.created_at},id.lt.${cursor.id})`)
        .order('created_at',{ascending:false}).order('id',{ascending:false}).limit(40);
      if(result.error)throw result.error;const rows=result.data||[];if(!rows.length){setExploreHasMore(false);return;}
      const tail=rows[rows.length-1];exploreCursorRef.current=tail?.created_at&&tail?.id?{created_at:tail.created_at,id:tail.id}:null;setExploreHasMore(rows.length===40);
      const ids=rows.map(x=>x.id);
      const [mr,vr,rr,cr]=await Promise.all([
        ids.length?supabase.from('post_media').select('post_id,media_url,media_type,position').in('post_id',ids).order('position',{ascending:true}):Promise.resolve({data:[]}),
        ids.length?supabase.from('videos').select('post_id,video_url,thumbnail_url,status').in('post_id',ids).eq('status','published'):Promise.resolve({data:[]}),
        ids.length?supabase.from('post_reactions').select('post_id').in('post_id',ids):Promise.resolve({data:[]}),
        ids.length?supabase.from('post_comments').select('post_id').in('post_id',ids).eq('status','published'):Promise.resolve({data:[]})
      ]);
      const media={},videosMap={},likes={},comments={};(mr.data||[]).forEach(x=>{if(x.media_type==='image'&&!media[x.post_id])media[x.post_id]=x.media_url;});(vr.data||[]).forEach(x=>videosMap[x.post_id]=x);(rr.data||[]).forEach(x=>likes[x.post_id]=(likes[x.post_id]||0)+1);(cr.data||[]).forEach(x=>comments[x.post_id]=(comments[x.post_id]||0)+1);
      const authorIds=[...new Set(rows.map(x=>x.author_id).filter(Boolean))],authors={};if(authorIds.length){const p=await supabase.from('profiles').select('user_id,display_name,username,avatar_url,is_verified').in('user_id',authorIds);(p.data||[]).forEach(x=>authors[x.user_id]=x);}
      const mapped=rows.map(x=>{const v=videosMap[x.id]||null;return {...x,image_url:media[x.id]||null,video_url:v?.video_url||null,thumbnail_url:v?.thumbnail_url||media[x.id]||null,isVideo:!!v?.video_url,likes_count:likes[x.id]||0,comments_count:comments[x.id]||0,author:authors[x.author_id]||{},kind:'Publicação',title:x.body||'Publicação KONECTA',subtitle:authors[x.author_id]?.display_name||'Membro KONECTA'};});
      setExploreItems(current=>{const seen=new Set(current.map(x=>String(x.id||x.user_id)));return [...current,...mapped.filter(x=>!seen.has(String(x.id||x.user_id)))];});
    }catch(error){console.warn('[KONECTA Explorar] Próxima página:',error?.message||error);}
    finally{exploreLoadingMoreRef.current=false;setExploreLoadingMore(false);}
  };

  useEffect(() => { if (session && tab === 'Explorar') loadExploreCategory(exploreCategory,''); }, [session, tab]);
  useEffect(() => { if (session && tab === 'Perfil') loadProfileOverview(); }, [session, tab]);

  const loadConversations = async () => {
    if (!session?.user?.id) return;
    const { data: memberships, error: memberError } = await supabase.from('conversation_members')
      .select('conversation_id, last_read_at').eq('user_id', session.user.id);
    if (memberError) { Alert.alert('Mensagens', memberError.message); return; }
    const ids = (memberships || []).map(m => m.conversation_id);
    if (!ids.length) { setConversations([]); setUnreadMessagesCount(0); return; }
    const { data: convs, error } = await supabase.from('conversations')
      .select('id, updated_at, created_at, conversation_members(user_id)')
      .in('id', ids).order('updated_at', { ascending: false });
    if (error) { Alert.alert('Mensagens', error.message); return; }
    const otherIds = [...new Set((convs || []).flatMap(c => (c.conversation_members || []).map(m => m.user_id)).filter(id => id !== session.user.id))];
    const { data: profs } = otherIds.length ? await supabase.from('profiles').select('user_id, display_name, username, avatar_url, is_verified').in('user_id', otherIds) : { data: [] };
    const pmap = {};
    (profs || []).forEach(p => { pmap[p.user_id] = p; });
    const mapped = await Promise.all((convs || []).map(async c => {
      const other = (c.conversation_members || []).map(m => m.user_id).find(id => id !== session.user.id);
      const { data: last } = await supabase.from('messages').select('body, sender_id, created_at, message_type, attachment_url, media_metadata').eq('conversation_id', c.id).order('created_at', { ascending: false }).limit(1).maybeSingle();
      const preview = last?.media_metadata?.is_sticker ? 'Sticker' : (last?.body || (last?.message_type === 'audio' ? 'Mensagem de voz' : last?.attachment_url ? 'Anexo' : 'Conversa iniciada'));
      return { ...c, otherId: other, person: pmap[other] || {}, lastText: preview, lastAt: last?.created_at || c.updated_at };
    }));
    setConversations(mapped);

    // Contagem de mensagens recebidas após o último acesso guardado em conversation_members.
    const hasNeverRead = (memberships || []).some(member => !member.last_read_at);
    const readDates = (memberships || []).map(member => member.last_read_at).filter(Boolean).sort();
    const oldestReadAt = hasNeverRead ? '1970-01-01T00:00:00.000Z' : (readDates[0] || '1970-01-01T00:00:00.000Z');
    const { data: unreadRows, error: unreadError } = await supabase.from('messages')
      .select('conversation_id, sender_id, created_at, expires_at')
      .in('conversation_id', ids)
      .neq('sender_id', session.user.id)
      .gte('created_at', oldestReadAt)
      .or('expires_at.is.null,expires_at.gt.' + new Date().toISOString())
      .order('created_at', { ascending: false })
      .limit(1000);
    if (!unreadError) {
      const readAtByConversation = new Map((memberships || []).map(member => [member.conversation_id, member.last_read_at]));
      const count = (unreadRows || []).filter(message => {
        const lastReadAt = readAtByConversation.get(message.conversation_id);
        return !lastReadAt || new Date(message.created_at).getTime() > new Date(lastReadAt).getTime();
      }).length;
      setUnreadMessagesCount(count);
    }
  };

  const loadMessages = async (conv) => {
    setActiveConversation(conv);
    setMessagesLoading(true);
    const { data, error } = await supabase.from('messages').select('id, conversation_id, sender_id, body, attachment_url, message_type, media_metadata, created_at, expires_at')
      .eq('conversation_id', conv.id).or('expires_at.is.null,expires_at.gt.' + new Date().toISOString()).order('created_at', { ascending: true }).limit(150);
    if (error) Alert.alert('Mensagens', error.message);
    setMessages(data || []);
    setMessagesLoading(false);
    await supabase.from('conversation_members').update({ last_read_at: new Date().toISOString() }).eq('conversation_id', conv.id).eq('user_id', session.user.id);
    await loadConversations();
  };

  const openConversationWith = async (targetId) => {
    const { data: blocked } = await supabase.from('user_blocks').select('blocker_id')
      .or('and(blocker_id.eq.' + session.user.id + ',blocked_id.eq.' + targetId + '),and(blocker_id.eq.' + targetId + ',blocked_id.eq.' + session.user.id + ')');
    if (blocked?.length) return Alert.alert('Mensagens', 'Não é possível iniciar esta conversa devido a restrições de privacidade.');
    const { data: mine } = await supabase.from('conversation_members').select('conversation_id').eq('user_id', session.user.id);
    const ids = (mine || []).map(m => m.conversation_id);
    let conv = null;
    if (ids.length) {
      const { data: shared } = await supabase.from('conversation_members').select('conversation_id').in('conversation_id', ids).eq('user_id', targetId).limit(1);
      if (shared?.length) {
        const result = await supabase.from('conversations').select('id, updated_at, created_at, conversation_members(user_id)').eq('id', shared[0].conversation_id).maybeSingle();
        conv = result.data;
      }
    }
    if (!conv) {
      const { data: rpcId, error: rpcError } = await supabase.rpc('start_direct_conversation', { p_target_user_id: targetId });
      if (!rpcError && rpcId) {
        const result = await supabase.from('conversations').select('id, updated_at, created_at, conversation_members(user_id)').eq('id', rpcId).maybeSingle();
        conv = result.data;
      }
    }
    if (!conv) return Alert.alert('Mensagens', 'Não foi possível iniciar a conversa. Verifica as permissões de mensagens.');
    let person = people.find(p => p.user_id === targetId) || {};
    if (!person.user_id) { const {data: profile} = await supabase.from('profiles').select('user_id,display_name,username,avatar_url, is_verified').eq('user_id',targetId).maybeSingle(); person = profile || {}; }
    const entry = { ...conv, otherId: targetId, person };
    setTab('Mensagens');
    await loadMessages(entry);
  };

  const chooseMessageMedia = async (kind) => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) return Alert.alert('Permissão necessária', 'Autoriza o acesso à galeria.');
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: kind === 'video' ? ['videos'] : ['images'], allowsEditing: kind === 'image', quality: 0.85, videoMaxDuration: 600 });
      if (!result.canceled && result.assets?.[0]) {
        const asset = result.assets[0];
        const limit = kind === 'video' ? 100 * 1024 * 1024 : 10 * 1024 * 1024;
        if (asset.fileSize && asset.fileSize > limit) return Alert.alert('Anexo demasiado grande', 'O limite é ' + (kind === 'video' ? '100 MB' : '10 MB') + '.');
        setMessageMedia({ ...asset, kind });
      }
    } catch (error) { Alert.alert('Anexos', error?.message || 'Não foi possível abrir a galeria.'); }
  };

  const toggleMessageRecording = async () => {
    try {
      if (messageRecorderState.isRecording) {
        await messageAudioRecorder.stop();
        const uri = messageAudioRecorder.uri;
        await setAudioModeAsync({ playsInSilentMode: true, allowsRecording: false, interruptionMode: 'duckOthers' });
        if (!uri) throw new Error('Não foi possível guardar a gravação.');
        setMessageMedia({ uri, kind: 'audio', fileName: 'konecta-audio.m4a', mimeType: 'audio/mp4', durationMillis: messageRecorderState.durationMillis || 0 });
        return;
      }
      if (messageMedia) setMessageMedia(null);
      const permission = await AudioModule.requestRecordingPermissionsAsync();
      if (!permission.granted) throw new Error('Autoriza o acesso ao microfone para gravar mensagens de voz.');
      await setAudioModeAsync({ playsInSilentMode: true, allowsRecording: true });
      await messageAudioRecorder.prepareToRecordAsync();
      messageAudioRecorder.record();
    } catch (error) {
      Alert.alert('Mensagem de voz', error?.message || 'Não foi possível gravar áudio.');
      try { await setAudioModeAsync({ playsInSilentMode: true, allowsRecording: false, interruptionMode: 'duckOthers' }); } catch {}
    }
  };

  const playMessageAudio = async (message) => {
    if (!message?.attachment_url) return;
    try {
      if (messageAudioPlayingId === message.id && messageAudioStatus.playing) {
        messageAudioPlayer.pause();
        setMessageAudioPlayingId(null);
      } else {
        setMessageAudioPlayingId(message.id);
        messageAudioPlayer.replace({ uri: message.attachment_url, name: 'Mensagem de voz KONECTA' });
        messageAudioPlayer.play();
      }
    } catch (error) { Alert.alert('Áudio', error?.message || 'Não foi possível reproduzir a mensagem.'); }
  };

  useEffect(() => {
    if (messageAudioPlayingId && !messageAudioStatus.playing && messageAudioStatus.currentTime > 0 && messageAudioStatus.duration > 0 && messageAudioStatus.currentTime >= messageAudioStatus.duration) setMessageAudioPlayingId(null);
  }, [messageAudioPlayingId, messageAudioStatus.playing, messageAudioStatus.currentTime, messageAudioStatus.duration]);

  const handleMessageDraftChange = value => {
    setMessageDraft(value);
    if (!activeConversation?.id || !session?.user?.id || !typingChannelRef.current) return;
    typingChannelRef.current.send({type:'broadcast',event:'typing',payload:{user_id:session.user.id,is_typing:Boolean(value.trim())}});
    clearTimeout(typingTimeoutRef.current);
    if (value.trim()) typingTimeoutRef.current = setTimeout(() => typingChannelRef.current?.send({type:'broadcast',event:'typing',payload:{user_id:session.user.id,is_typing:false}}), 1400);
  };

  const sendNativeMessage = async () => {
    const body = messageDraft.trim();
    if ((!body && !messageMedia) || !activeConversation || !session?.user?.id || messageSending) return;
    setMessageSending(true);
    try {
      const uploadedAttachment = messageMedia ? await uploadToStorage(messageMedia, 'chat') : null;
      const attachmentUrl = uploadedAttachment?.url || null;
      const messageType = messageMedia ? messageMedia.kind : 'text';
      const { data, error } = await supabase.from('messages').insert({
        conversation_id: activeConversation.id, sender_id: session.user.id,
        body, attachment_url: attachmentUrl, message_type: messageType, expires_at: null,
        media_metadata: uploadedAttachment ? { storage_provider: uploadedAttachment.storageProvider, storage_key: uploadedAttachment.storageKey, duration_ms: messageMedia?.durationMillis || null } : {}
      }).select('id, conversation_id, sender_id, body, attachment_url, message_type, media_metadata, created_at').single();
      if (error) throw error;
      setMessages(current => [...current, data]);
      setMessageDraft(''); setMessageMedia(null);
      await supabase.from('conversations').update({ updated_at: new Date().toISOString() }).eq('id', activeConversation.id);
      loadConversations();
    } catch (error) { Alert.alert('Enviar mensagem', error?.message || 'Não foi possível enviar.'); }
    finally { setMessageSending(false); }
  };

  useEffect(() => {
    if (session && tab === 'Mensagens') loadConversations();
  }, [session, tab]);

  const loadCallHistory = async () => {
    if (!session?.user?.id) return;
    setCallHistoryLoading(true);
    try {
      const userId = session.user.id;
      const { data: memberships, error: memberError } = await supabase
        .from('konecta_call_participants').select('call_id').eq('user_id', userId);
      if (memberError) throw memberError;
      const callIds = [...new Set((memberships || []).map(row => row.call_id).filter(Boolean))];
      let query = supabase.from('konecta_calls')
        .select('*')
        .order('created_at', { ascending: false }).limit(40);
      if (callIds.length) query = query.or('caller_id.eq.' + userId + ',id.in.(' + callIds.join(',') + ')');
      else query = query.eq('caller_id', userId);
      const { data, error } = await query;
      if (error) throw error;
      const rows = data || [];
      const participantIds = [...new Set(rows.map(row => row.id))];
      const { data: participants, error: participantsError } = participantIds.length
        ? await supabase.from('konecta_call_participants').select('call_id, user_id').in('call_id', participantIds)
        : { data: [], error: null };
      if (participantsError) throw participantsError;
      const participantMap = {};
      (participants || []).forEach(item => {
        if (!participantMap[item.call_id]) participantMap[item.call_id] = [];
        participantMap[item.call_id].push(item.user_id);
      });
      const peerIds = [...new Set(rows.map(row => row.caller_id === userId
        ? (participantMap[row.id] || []).find(id => id !== userId)
        : row.caller_id).filter(Boolean))];
      const { data: peers, error: peersError } = peerIds.length
        ? await supabase.from('profiles').select('user_id, display_name, username, avatar_url, is_verified').in('user_id', peerIds)
        : { data: [], error: null };
      if (peersError) throw peersError;
      const peerMap = {};
      (peers || []).forEach(profile => { peerMap[profile.user_id] = profile; });
      setCallHistory(rows.map(row => {
        const peerId = row.caller_id === userId
          ? (participantMap[row.id] || []).find(id => id !== userId)
          : row.caller_id;
        return { ...row, peerId, peer: peerMap[peerId] || {} };
      }));
    } catch (error) {
      Alert.alert('Histórico de chamadas', error?.message || 'Não foi possível carregar o histórico.');
      setCallHistory([]);
    } finally {
      setCallHistoryLoading(false);
    }
  };

  useEffect(() => {
    if (session && tab === 'Histórico de chamadas') loadCallHistory();
  }, [session, tab]);


  const loadMusicLibrary = async () => {
    setMusicLoading(true);
    const [tracksResult, categoriesResult] = await Promise.all([
      supabase.from('music_tracks')
        .select('id, title, artist, album, category_id, audio_url, cover_url, duration_ms, duration, status, rights_confirmed, published_at, created_at')
        .eq('status', 'published')
        .eq('rights_confirmed', true)
        .order('title', { ascending: true })
        .limit(40),
      supabase.from('music_categories')
        .select('id, name, slug, is_active, sort_order')
        .eq('is_active', true)
        .order('sort_order', { ascending: true })
    ]);
    if (tracksResult.error) {
      Alert.alert('Biblioteca musical', tracksResult.error.message);
      setMusicTracks([]);
    } else {
      setMusicTracks(tracksResult.data || []);
    }
    if (categoriesResult.error) {
      setMusicCategories([]);
    } else {
      setMusicCategories(categoriesResult.data || []);
    }
    setMusicLoading(false);
  };

  const chooseMusicForPost = (track) => {
    if (!track?.id || !track?.audio_url) return Alert.alert('Música', 'Esta faixa ainda não está disponível para utilização.');
    const duration = Math.max(1000, Number(track.duration_ms || (track.duration ? track.duration * 1000 : 180000)));
    setPickedMusicTrack(track);
    setMusicTrimStartMs(0);
    setMusicTrimEndMs(duration);
    setMusicVolume(0.8);
    setTab('Criar');
    // Ao associar uma faixa a um vídeo, abre imediatamente o Studio para pré-visualização e mistura.
    if (pickedMedia?.kind === 'video') setVideoPreviewVisible(true);
  };
  const adjustMusicTrim = (edge, delta) => {
    const duration = Math.max(1000, Number(pickedMusicTrack?.duration_ms || (pickedMusicTrack?.duration ? pickedMusicTrack.duration * 1000 : 180000)));
    if (edge === 'start') setMusicTrimStartMs(current => Math.max(0, Math.min(musicTrimEndMs - 1000, current + delta)));
    else setMusicTrimEndMs(current => Math.max(musicTrimStartMs + 1000, Math.min(duration, current + delta)));
  };
  const changeMusicVolume = (delta) => setMusicVolume(current => { const next = Math.max(0, Math.min(1, Number((current + delta).toFixed(2)))); try { musicPlayer.volume = next; } catch {} return next; });

  const openMusicTrack = async (track, clip = null) => {
    if (!track?.audio_url) return Alert.alert('Música', 'Este ficheiro ainda não tem um endereço de reprodução.');
    try {
      setActiveMusicTrack({ ...track, _clipStartMs: clip?.startMs ?? null, _clipEndMs: clip?.endMs ?? null });
      musicPlayer.loop = false;
      musicPlayer.volume = clip?.volume ?? 1;
      musicPlayer.replace({ uri: track.audio_url, name: [track.title, track.artist].filter(Boolean).join(' — ') || 'KONECTA Music' });
      if (clip?.startMs > 0) await musicPlayer.seekTo(clip.startMs / 1000);
      musicPlayer.play();
    } catch (error) {
      Alert.alert('Música', error?.message || 'Não foi possível reproduzir esta faixa.');
    }
  };

  useEffect(() => {
    if (selectedStory || tab !== 'Início' || !feedAutoMusicPostRef.current) return;
    const post = posts.find(item => String(item.id) === String(feedAutoMusicPostRef.current));
    const track = post?.music_track;
    if (!track?.audio_url) return;
    try {
      musicPlayer.pause();
      musicPlayer.loop = false;
      musicPlayer.volume = Math.max(0, Math.min(1, Number(post.music_volume ?? 0.8)));
      musicPlayer.replace({ uri: track.audio_url, name: [track.title, track.artist].filter(Boolean).join(' — ') || 'KONECTA Music' });
      Promise.resolve(musicPlayer.seekTo(Math.max(0, Number(post.music_start_ms || 0)) / 1000))
        .then(() => { if (!selectedStory && tab === 'Início') musicPlayer.play(); })
        .catch(error => console.warn('[KONECTA Feed Music] resume after Story:', error?.message || error));
      setActiveMusicTrack(track);
    } catch (error) { console.warn('[KONECTA Feed Music] resume after Story:', error?.message || error); }
  }, [selectedStory]);

  useEffect(() => { if (session && tab === 'Música') loadMusicLibrary(); }, [session, tab]);
  useEffect(() => { AsyncStorage.getItem('konecta_music_favorites').then(raw => { if (raw) setMusicFavorites(JSON.parse(raw)); }).catch(() => {}); }, []);
  const toggleMusicFavorite = (trackId) => setMusicFavorites(current => { const next = current.includes(trackId) ? current.filter(id => id !== trackId) : [...current, trackId]; AsyncStorage.setItem('konecta_music_favorites', JSON.stringify(next)).catch(() => {}); return next; });
  useEffect(() => {
    if (musicStatus.playing && activeMusicTrack?._clipEndMs && musicStatus.currentTime * 1000 >= activeMusicTrack._clipEndMs) musicPlayer.pause();
  }, [musicStatus.currentTime, musicStatus.playing, activeMusicTrack?._clipEndMs]);
  useEffect(() => {
    // O VideoFeedPlayer é o único responsável pelo áudio do vídeo aberto.
    // Evita que a página e o player façam replace/seek/play simultaneamente no mesmo AudioPlayer.
    if (!selectedVideo || tab !== 'Vídeos') {
      try { musicPlayer.pause(); musicPlayer.loop = false; } catch {}
      setActiveMusicTrack(null);
    }
  }, [selectedVideo?.id, tab]);

  const loadBooks = async (term = bookSearch) => {
    setBooksLoading(true);
    let query = supabase.from('author_books')
      .select('id, title, subtitle, synopsis, genre, language, cover_url, pdf_url, author_id, created_at, book_chapters(id)')
      .order('created_at', { ascending: false }).limit(25);
    const { data, error } = await query;
    if (error) Alert.alert('Biblioteca', error.message);
    else {
      const rows = data || [];
      const q = term.trim().toLowerCase();
      const authorIds = [...new Set(rows.map(b => b.author_id).filter(Boolean))];
      const { data: authors } = authorIds.length ? await supabase.from('profiles').select('user_id, display_name, username, is_verified').in('user_id', authorIds) : { data: [] };
      const map = {};
      (authors || []).forEach(a => { map[a.user_id] = a; });
      const mapped = rows.map(b => ({
        ...b,
        author: map[b.author_id] || {},
        book_chapters: (b.book_chapters || []).sort((a,c) => (a.chapter_number || 0) - (c.chapter_number || 0))
      }));
      const filtered = q ? mapped.filter(b =>
        [b.title, b.synopsis, b.genre, b.author?.display_name, b.author?.username]
          .some(value => String(value || '').toLowerCase().includes(q))
      ) : mapped;
      setBooks(filtered);
    }
    setBooksLoading(false);
  };

  const openBook = async (book) => {
    const { data, error } = await supabase.from('author_books')
      .select('id, title, subtitle, synopsis, genre, language, cover_url, pdf_url, author_id, book_chapters(id, title, chapter_number, content)')
      .eq('id', book.id).maybeSingle();
    if (error) Alert.alert('Livro', error.message);
    else setSelectedBook({ ...book, ...(data || {}), book_chapters: (data?.book_chapters || []).sort((a,c) => (a.chapter_number || 0) - (c.chapter_number || 0)) });
    setSelectedChapter(null);
  };

  useEffect(() => { if (session && tab === 'Biblioteca') loadBooks(''); }, [session, tab]);

  const loadVideos = async (append = false) => {
    if (videoPageLoadingRef.current) return;
    videoPageLoadingRef.current = true;
    if (!append) videoFetchedCountRef.current = 0;
    const offset = append ? videoFetchedCountRef.current : 0;
    if (append) setVideoLoadingMore(true);
    else setVideosLoading(true);
    try {
      const { data, error } = await supabase.from('videos')
        .select('id, post_id, author_id, video_url, thumbnail_url, music_track_id, music_url, music_title, video_start_ms, video_end_ms, video_volume, original_audio_volume, music_start_ms, music_end_ms, music_volume, created_at, status')
        .eq('status', 'published').order('created_at', { ascending: false }).order('id', { ascending: false }).range(offset, offset + 4);
    if (error) Alert.alert('Vídeos', error.message);
    else {
      const rows = data || [];
      videoFetchedCountRef.current = offset + rows.length;
      const postIds = [...new Set(rows.map(v => v.post_id).filter(Boolean))];
      const [postsResult, followsResult] = await Promise.all([
        postIds.length ? supabase.from('posts').select('id, body, music_track_id, music_start_ms, music_end_ms, music_volume, visibility, status').in('id', postIds) : Promise.resolve({data:[]}),
        supabase.from('follows').select('following_id').eq('follower_id', session.user.id)
      ]);
      const postMap = {}; (postsResult.data || []).forEach(p => { postMap[p.id] = p; });
      const followedIds = (followsResult.data || []).map(f => f.following_id).filter(Boolean);
      setFollowingIds(followedIds);
      const visibleRows = rows.filter(v => {
        if (v.author_id === session.user.id) return true;
        const post = postMap[v.post_id];
        if (post?.status && !['published', 'approved'].includes(String(post.status).toLowerCase())) return false;
        const visibility = post?.visibility || 'public';
        if (visibility === 'private') return false;
        if (visibility === 'followers' || visibility === 'friends') return followedIds.includes(v.author_id);
        return true;
      });
      const authorIds = [...new Set(visibleRows.map(v => v.author_id).filter(Boolean))];
      const authorsResult = authorIds.length
        ? await supabase.from('profiles').select('user_id, display_name, username, avatar_url, is_verified').in('user_id', authorIds)
        : {data:[]};
      const authors = {}; (authorsResult.data || []).forEach(a => { authors[a.user_id] = a; });
      const captions = {}; (postsResult.data || []).forEach(p => { captions[p.id] = p.body || ''; });
      const trackIds=[...new Set([...visibleRows.map(v=>v.music_track_id),(postsResult.data||[]).map(p=>p.music_track_id)].flat().filter(Boolean))];
      const trackRes=trackIds.length?await supabase.from('music_tracks').select('id,title,artist,audio_url,cover_url').in('id',trackIds):{data:[]};
      const trackMap={};(trackRes.data||[]).forEach(t=>trackMap[t.id]=t);
      const mapped = visibleRows.map(v => ({ ...v, author: authors[v.author_id] || {}, caption: captions[v.post_id] || '', music_volume: v.music_volume ?? postMap[v.post_id]?.music_volume ?? 0.8, music_start_ms: v.music_start_ms ?? postMap[v.post_id]?.music_start_ms ?? 0, music_end_ms: v.music_end_ms ?? postMap[v.post_id]?.music_end_ms ?? null, original_audio_volume: v.video_volume ?? v.original_audio_volume ?? 0.8, music_track:trackMap[v.music_track_id]||trackMap[postMap[v.post_id]?.music_track_id]||(v.music_url?{audio_url:v.music_url,title:v.music_title||'Música do vídeo'}:null) }));
      setVideos(current => append ? [...current.filter(item => !mapped.some(next => String(next.id) === String(item.id))), ...mapped] : mapped);
      setVideoHasMore(rows.length === 5);
      const ids = [...new Set(mapped.map(v => v.post_id).filter(Boolean))];
      if (ids.length) {
        const [reactionResult, commentResult] = await Promise.all([
          supabase.from('post_reactions').select('post_id,user_id').in('post_id',ids),
          supabase.from('post_comments').select('post_id').in('post_id',ids).eq('status','published')
        ]);
        const metrics = {};
        mapped.forEach(v => { if (v.post_id) metrics[v.post_id] = {likes:0,comments:0,liked:false}; });
        (reactionResult.data || []).forEach(r => { if(metrics[r.post_id]) { metrics[r.post_id].likes++; if(r.user_id===session?.user?.id) metrics[r.post_id].liked=true; } });
        (commentResult.data || []).forEach(r => { if(metrics[r.post_id]) metrics[r.post_id].comments++; });
        setVideoMetrics(current => append ? { ...current, ...metrics } : metrics);
      } else if (!append) setVideoMetrics({});

    }
    } catch (loadError) {
      Alert.alert('Vídeos', loadError?.message || 'Não foi possível carregar os vídeos.');
    } finally {
      videoPageLoadingRef.current = false;
      setVideosLoading(false);
      setVideoLoadingMore(false);
    }
  };

  useEffect(() => { if (session && tab === 'Vídeos') loadVideos(); }, [session, tab]);

  useEffect(() => {
    if (tab !== 'Vídeos' || selectedVideo || videosLoading || !videos.length) return;
    const first = filteredVideos[0];
    if (first) setSelectedVideo(first);
  }, [tab, selectedVideo, videos, videosLoading, filteredVideos]);

  useEffect(() => {
    let active = true;
    const postId = selectedVideo?.post_id;
    if (!postId) { setVideoInlineComments([]); return () => { active = false; }; }
    (async () => {
      const { data, error } = await supabase.from('post_comments')
        .select('id, body, author_id, created_at')
        .eq('post_id', postId).eq('status', 'published')
        .order('created_at', { ascending: false }).limit(3);
      if (error) { if (active) setVideoInlineComments([]); return; }
      const rows = data || [];
      const authorIds = [...new Set(rows.map(row => row.author_id).filter(Boolean))];
      const { data: profilesData } = authorIds.length
        ? await supabase.from('profiles').select('user_id, display_name, username, is_verified').in('user_id', authorIds)
        : { data: [] };
      const profileMap = {};
      (profilesData || []).forEach(profile => { profileMap[profile.user_id] = profile; });
      if (active) setVideoInlineComments(rows.map(row => ({ ...row, author: profileMap[row.author_id] || {} })).reverse());
    })();
    return () => { active = false; };
  }, [selectedVideo?.id, selectedVideo?.post_id]);



  const resolveStoryPhotoUrl = async (story) => {
    const raw = String(story?.photo_url || '').trim();
    if (!raw) return null;
    const signObject = async (bucket, path) => {
      if (!bucket || !path) return null;
      try { const { data } = await supabase.storage.from(bucket).createSignedUrl(path, 3600); return data?.signedUrl || null; } catch { return null; }
    };
    const storageMarker = '/storage/v1/object/';
    const markerIndex = raw.indexOf(storageMarker);
    if (markerIndex >= 0) {
      const segments = raw.slice(markerIndex + storageMarker.length).split('/');
      const accessType = segments.shift();
      const bucket = decodeURIComponent(segments.shift() || '');
      const objectPath = decodeURIComponent(segments.join('/').split('?')[0] || '');
      if (['public', 'sign'].includes(accessType) && bucket && objectPath) {
        return (await signObject(bucket, objectPath)) || raw;
      }
    }
    if (raw.startsWith('https://') || raw.startsWith('http://')) return raw;
    const path = story?.storage_key || raw.replace(/^\/+/, '');
    return (await signObject('stories', path)) || (await signObject('konecta-media', path)) || raw;
  };

  const loadStories = async () => {
    setStoriesLoading(true);
    const now = new Date().toISOString();
    const cutoff = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const { data, error } = await supabase.from('stories').select('id, author_id, caption, photo_url, storage_provider, storage_key, music_track_id, music_url, music_title, music_start_ms, music_end_ms, music_volume, created_at, expires_at')
      .gte('created_at', cutoff).or('expires_at.is.null,expires_at.gt.' + now)
      .order('created_at', { ascending: false }).limit(15);
    if (error) { console.warn('[KONECTA Stories] Falha ao carregar:', error.message); setStories([]); }
    else {
      const rows = data || [];
      const ids = [...new Set(rows.map(x => x.author_id).filter(Boolean))];
      const { data: authors } = ids.length ? await supabase.from('profiles').select('user_id, display_name, username, avatar_url, is_verified').in('user_id', ids) : { data: [] };
      const map = {}; (authors || []).forEach(p => { map[p.user_id] = p; });
      const trackIds = [...new Set(rows.map(x => x.music_track_id).filter(Boolean))];
      const trackResult = trackIds.length ? await supabase.from('music_tracks').select('id,title,artist,audio_url,cover_url,duration_ms').in('id', trackIds) : {data:[]};
      const tracks = {}; (trackResult.data || []).forEach(track => { tracks[track.id] = track; });
      const hydrated = await Promise.all(rows.map(async x => ({...x, photo_url: await resolveStoryPhotoUrl(x), author: map[x.author_id] || {}, music_track: tracks[x.music_track_id] || null})));
      setStories(hydrated);
    }
    setStoriesLoading(false);
  };

  const openStory = async (story) => {
    try { musicPlayer.pause(); musicPlayer.loop = false; } catch {}
    try { messageAudioPlayer.pause(); } catch {}
    setSelectedStory(story);
    if(session?.user?.id) {
      const viewResult = await supabase.from('story_views').upsert({story_id:story.id,viewer_id:session.user.id,viewed_at:new Date().toISOString()},{onConflict:'story_id,viewer_id'});
      if(viewResult.error) console.warn('[KONECTA Stories] Não foi possível registar visualização:',viewResult.error.message);
      if(story.author_id===session.user.id) {
        const {count,error:viewCountError}=await supabase.from('story_views').select('story_id',{count:'exact',head:true}).eq('story_id',story.id);
        if(viewCountError) console.warn('[KONECTA Stories] Não foi possível contar visualizações:',viewCountError.message);
        else setStoryViewCounts(map=>({...map,[story.id]:count||0}));
      }
    }
    const {data,error}=await supabase.from('story_reactions').select('user_id').eq('story_id',story.id);
    if(error) console.warn('[KONECTA Stories] Não foi possível carregar gostos:',error.message);
    else {const rows=data||[];setStoryReactionMap(map=>({...map,[story.id]:{count:rows.length,reacted:rows.some(row=>row.user_id===session?.user?.id)}}));}
  };
  const toggleStoryReaction=async(story)=>{
    if(!session?.user?.id)return;
    const current=storyReactionMap[story.id]||{count:0,reacted:false};
    const next={count:Math.max(0,current.count+(current.reacted?-1:1)),reacted:!current.reacted};
    setStoryReactionMap(map=>({...map,[story.id]:next}));
    try {
      const result=current.reacted
        ? await supabase.from('story_reactions').delete().match({story_id:story.id,user_id:session.user.id})
        : await supabase.from('story_reactions').upsert({story_id:story.id,user_id:session.user.id,reaction_type:'adoro'},{onConflict:'story_id,user_id'});
      if(result.error) console.warn('[KONECTA] reação local mantida:',result.error.message);
    } catch(error) { console.warn('[KONECTA] reação local mantida:',error?.message||error); }
  };
  const replyToStoryByMessage=async(story)=>{await openConversationWith(story.author_id);setMessageDraft('A responder ao teu story: '+(story.caption||'Gostei do teu story.'));setSelectedStory(null);};

  const chooseStoryPhoto = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) return Alert.alert('Permissão necessária', 'Autoriza o acesso à galeria.');
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, quality: 0.65 });
      if (!result.canceled && result.assets?.[0]) {
        const asset = result.assets[0];
        if (asset.fileSize && asset.fileSize > 10 * 1024 * 1024) return Alert.alert('Imagem demasiado grande', 'O limite é 10 MB.');
        setStoryMedia({ ...asset, kind: 'image' });
      }
    } catch (error) { console.warn('[KONECTA Stories] Seleção de imagem:', error?.message || error); }
  };

  const publishStory = async () => {
    if (!storyMedia) { console.warn('[KONECTA Stories] Nenhuma fotografia selecionada.'); return; }
    setStoryBusy(true);
    try {
      const uploadedStory = await uploadToStorage(storyMedia, 'stories');
      const photoUrl = uploadedStory.url;
      const now = new Date();
      const { error } = await supabase.from('stories').insert({
        author_id: session.user.id, caption: storyCaption.trim(), photo_url: photoUrl,
        storage_provider: uploadedStory.storageProvider || null, storage_key: uploadedStory.storageKey || null,
        music_track_id: storyMusicTrack?.id || null, music_url: storyMusicTrack?.audio_url || null, music_title: storyMusicTrack?.title || null, music_start_ms: 0,
        music_end_ms: storyMusicTrack?.duration_ms || null, ...(storyMusicTrack ? { music_volume: 0.75 } : {}),
        visibility: 'public', created_at: now.toISOString(),
        expires_at: new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString()
      });
      if (error) throw error;
      setStoryCaption(''); setStoryMedia(null); setStoryMusicTrack(null); setStoryMusicPickerOpen(false);
      await loadStories();
      console.info('[KONECTA Stories] Story publicado com sucesso.');
    } catch (error) { console.warn('[KONECTA Stories] Falha ao publicar:', error?.message || error); Alert.alert('Publicação do Story', error?.message || 'Não foi possível publicar. Verifica a ligação e tenta novamente.'); }
    finally { setStoryBusy(false); }
  };

  useEffect(() => { if (session && (tab === 'Histórias' || (tab === 'Início' && stories.length === 0))) loadStories(); }, [session, tab, stories.length]);
  const loadAdminAccess = async () => {
    if (!session?.user?.id) { setIsAdmin(false); return; }
    const { data, error } = await supabase.rpc('is_konecta_admin');
    setIsAdmin(!error && data === true);
  };

  const loadModerationInbox = async () => {
    setModerationLoading(true);
    const { data, error } = await supabase.rpc('konecta_manual_moderation_inbox', { p_limit: 80 });
    if (error) Alert.alert('Moderação', error.message);
    else setModerationItems(Array.isArray(data?.items) ? data.items : []);
    setModerationLoading(false);
  };

  const decideModeration = async (item, decision) => {
    const reason = moderationReason.trim();
    if (decision === 'reject' && reason.length < 3) return Alert.alert('Moderação', 'Indica um motivo com pelo menos 3 caracteres.');
    setModerationBusy(true);
    const { error } = await supabase.rpc('konecta_manual_moderation_decide', {
      p_queue_id: item.queue_id, p_decision: decision,
      p_reason: reason.length >= 3 ? reason : 'Aprovado manualmente na KONECTA.'
    });
    setModerationBusy(false);
    if (error) return Alert.alert('Moderação', error.message);
    setModerationReason('');
    await loadModerationInbox();
    Alert.alert('Moderação', decision === 'approve' ? 'Conteúdo aprovado.' : 'Conteúdo rejeitado.');
  };

  useEffect(() => { if (session) loadAdminAccess(); else setIsAdmin(false); }, [session]);
  const loadAdminSubscriptionRequests = async () => {
    setAdminSubscriptionsLoading(true);
    const { data, error } = await supabase.from('subscription_requests')
      .select('id, user_id, plan_id, status, payment_method, payment_reference, created_at, profiles(display_name, username), subscription_plans(name, duration_days, price_amount, currency)')
      .order('created_at', { ascending: false }).limit(100);
    if (error) Alert.alert('Pedidos de planos', error.message);
    else setAdminSubscriptionRequests(data || []);
    setAdminSubscriptionsLoading(false);
  };

  const reviewAdminSubscription = async (request, decision) => {
    if (subscriptionDecisionBusy) return;
    setSubscriptionDecisionBusy(true);
    const note = decision === 'approved' ? 'Aprovado manualmente pela administração KONECTA.' : 'Pedido rejeitado pela administração KONECTA.';
    const rpc = await supabase.rpc('admin_review_subscription_request', {
      p_request_id: request.id, p_decision: decision, p_note: note
    });
    if (rpc.error) {
      const now = new Date();
      const { error: updateError } = await supabase.from('subscription_requests').update({
        status: decision, reviewed_at: now.toISOString(), updated_at: now.toISOString()
      }).eq('id', request.id);
      if (!updateError && decision === 'approved') {
        const days = Number(request.subscription_plans?.duration_days) || 30;
        const { error: activationError } = await supabase.from('user_subscriptions').insert({
          user_id: request.user_id, plan_id: request.plan_id, status: 'active',
          started_at: now.toISOString(),
          current_period_end: new Date(now.getTime() + days * 86400000).toISOString(),
          created_at: now.toISOString()
        });
        if (activationError) Alert.alert('Ativação', activationError.message);
      } else if (updateError) Alert.alert('Pedidos de planos', updateError.message);
    }
    setSubscriptionDecisionBusy(false);
    await loadAdminSubscriptionRequests();
    Alert.alert('Pedidos de planos', decision === 'approved' ? 'Pedido aprovado e ativação manual processada.' : 'Pedido rejeitado.');
  };

  useEffect(() => {
    if (session && isAdmin && tab === 'Admin') {
      loadModerationInbox();
      loadAdminSubscriptionRequests();
    }
  }, [session, isAdmin, tab]);

  const loadEvents = async () => {
    setEventsLoading(true);
    const { data, error } = await supabase.from('events')
      .select('*, event_attendees(event_id,user_id,response)')
      .order('starts_at', { ascending: true }).limit(30);
    if (error) {
      Alert.alert('Eventos', error.message);
      setEvents([]);
    } else {
      const rows = data || [];
      const ids = [...new Set(rows.map(e => e.organizer_id).filter(Boolean))];
      const { data: profs } = ids.length
        ? await supabase.from('profiles').select('user_id,display_name,username,avatar_url, is_verified').in('user_id', ids)
        : { data: [] };
      const map = {};
      (profs || []).forEach(p => { map[p.user_id] = p; });
      setEvents(rows.map(e => ({
        ...e,
        participant_count: (e.event_attendees || []).filter(a => a.response === 'going').length,
        my_response: (e.event_attendees || []).find(a => a.user_id === session?.user?.id)?.response || null,
        organizer: map[e.organizer_id] || {}
      })));
    }
    setEventsLoading(false);
  };

  const createEvent = async () => {
    const title = eventTitle.trim();
    if (title.length < 2 || !eventStartsAt.trim()) return Alert.alert('Novo evento', 'Indica um título com pelo menos 2 caracteres e a data do evento.');
    const starts = new Date(eventStartsAt);
    if (Number.isNaN(starts.getTime()) || starts.getTime() < Date.now() - 60000) return Alert.alert('Novo evento', 'A data do evento é inválida ou já passou.');
    setEventBusy(true);
    const now = new Date().toISOString();
    const { data, error } = await supabase.from('events').insert({
      organizer_id: session.user.id, title, description: eventDescription.trim(),
      starts_at: starts.toISOString(), ends_at: starts.toISOString(),
      cover_photo_url: eventCoverUrl || null,
      venue: eventVenue.trim() || 'Angola', format: 'presencial', event_type: 'event',
      category: 'Comunidade', capacity: 100, visibility: 'public', status: 'scheduled',
      created_at: now, updated_at: now
    }).select().single();
    if (!error && data) {
      await supabase.from('event_attendees').upsert({
        event_id: data.id, user_id: session.user.id, response: 'going', responded_at: now
      }, { onConflict: 'event_id,user_id' });
      setEventTitle(''); setEventDescription(''); setEventVenue(''); setShowCreateEvent(false);setEventTitle(''); setEventDescription(''); setEventVenue(''); setEventCoverUrl(''); setShowCreateEvent(false);
      await loadEvents();
      Alert.alert('Evento criado', 'O evento foi registado na KONECTA.');
    } else Alert.alert('Eventos', error?.message || 'Não foi possível criar o evento.');
    setEventBusy(false);
  };

  const respondToEvent = async (event, response = 'going') => {
    const currentCount = Number(event.participant_count || 0);
    if (response === 'going' && event.capacity && currentCount >= event.capacity && event.my_response !== 'going') {
      return Alert.alert('Eventos', 'Este evento já atingiu a capacidade.');
    }
    const { error } = await supabase.from('event_attendees').upsert({
      event_id: event.id, user_id: session.user.id, response, responded_at: new Date().toISOString()
    }, { onConflict: 'event_id,user_id' });
    if (error) Alert.alert('Eventos', error.message);
    else await loadEvents();
  };

  const loadProjects = async () => {
    setProjectsLoading(true);
    const { data, error } = await supabase.from('projects')
      .select('id,title,slug,description,summary,category,status,visibility,cover_url,owner_id,created_at,project_members(user_id,status),project_tasks(id)')
      .order('created_at', { ascending: false }).limit(80);
    if (error) {
      Alert.alert('Projetos', error.message);
      setProjects([]);
    } else {
      const rows = data || [];
      const ids = [...new Set(rows.map(p => p.owner_id).filter(Boolean))];
      const { data: profs } = ids.length
        ? await supabase.from('profiles').select('user_id,display_name,username, is_verified').in('user_id', ids)
        : { data: [] };
      const map = {};
      (profs || []).forEach(p => { map[p.user_id] = p; });
      setProjects(rows.map(p => ({
        ...p, members_count: p.project_members?.length || 0,
        tasks_count: p.project_tasks?.length || 0, owner: map[p.owner_id] || {}
      })));
    }
    setProjectsLoading(false);
  };

  const createProject = async () => {
    const title = projectTitle.trim();
    if (title.length < 2) return Alert.alert('Novo projeto', 'O título do projeto deve ter pelo menos 2 caracteres.');
    setProjectBusy(true);
    const slugBase = title.toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'projeto';
    const now = new Date().toISOString();
    const { data, error } = await supabase.from('projects').insert({
      owner_id: session.user.id, title, slug: slugBase + '-' + Date.now().toString().slice(-4),
      description: projectDescription.trim(), category: projectCategory, subcategory: projectSubcategory.trim() || null, visibility: 'public',      description: projectDescription.trim(), category: projectCategory, subcategory: projectSubcategory.trim() || null, cover_url: projectCoverUrl || null, visibility: 'public',
      status: 'active', created_at: now, updated_at: now
    }).select().single();
    if (!error && data) {
      await supabase.from('project_members').upsert({
        project_id: data.id, user_id: session.user.id, member_role: 'owner', status: 'active', joined_at: now
      }, { onConflict: 'project_id,user_id' });
      setProjectTitle(''); setProjectDescription(''); setProjectSubcategory(''); setProjectCoverUrl('');
      await loadProjects();
      Alert.alert('Projeto criado', 'O projeto já está disponível na KONECTA.');
    } else Alert.alert('Projetos', error?.message || 'Não foi possível criar o projeto.');
    setProjectBusy(false);
  };

  const applyToProject = async (projectId) => {
    const message = projectApplicationMessage.trim();
    if (message.length < 8) return Alert.alert('Candidatura', 'Escreve uma breve apresentação com pelo menos 8 caracteres.');
    setProjectBusy(true);
    const { error } = await supabase.from('project_applications').insert({
      project_id: projectId, applicant_id: session.user.id, message, skills: [],
      status: 'pending', created_at: new Date().toISOString(), updated_at: new Date().toISOString()
    });
    setProjectBusy(false);
    if (error) Alert.alert('Candidatura', error.code === '23505' ? 'Já existe uma candidatura tua para este projeto.' : error.message);
    else { setProjectApplicationMessage(''); Alert.alert('Candidatura enviada', 'O responsável pelo projeto poderá analisar a tua candidatura.'); }
  };

  const loadOrganizations = async () => {
    setOrganizationsLoading(true);
    const { data, error } = await supabase.from('organizations')
      .select('id,name,slug,category,description,province,municipality,logo_url,cover_url,owner_id,verification_status,organization_followers(user_id),organization_members(user_id,membership_status)')
      .order('created_at', { ascending: false }).limit(80);
    if (error) {
      Alert.alert('Organizações', error.message);
      setOrganizations([]);
    } else {
      setOrganizations((data || []).map(o => ({
        ...o,
        followers_count: o.organization_followers?.length || 0,
        members_count: o.organization_members?.length || 0,
        followed: (o.organization_followers || []).some(f => f.user_id === session?.user?.id)
      })));
    }
    setOrganizationsLoading(false);
  };

  const createOrganization = async () => {
    const name = organizationName.trim();
    if (name.length < 2) return Alert.alert('Nova organização', 'O nome deve ter pelo menos 2 caracteres.');
    setOrganizationBusy(true);
    const slugBase = name.toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'organizacao';
    const now = new Date().toISOString();
    const { data, error } = await supabase.from('organizations').insert({
      owner_id: session.user.id, name, slug: slugBase + '-' + Date.now().toString().slice(-4),
      category: organizationCategory,
      subcategory: organizationSubcategory.trim() || null,
      description: organizationDescription.trim(),
      mission: organizationMission.trim() || null,
      logo_url: organizationLogoUrl || null,
      cover_url: organizationCoverUrl || null,
      website_url: organizationWebsite.trim() || null,
      contact_email: organizationEmail.trim() || null,
      contact_phone: organizationPhone.trim() || null,
      address: organizationAddress.trim() || null,
      province: organizationProvince.trim() || 'Angola',
      municipality: organizationMunicipality.trim() || '',
      verification_status: 'unverified', visibility: 'public', status: 'active',
      created_at: now, updated_at: now
    }).select().single();
    if (!error && data) {
      await supabase.from('organization_members').upsert({
        organization_id: data.id, user_id: session.user.id, member_role: 'owner',
        membership_status: 'active', joined_at: now
      }, { onConflict: 'organization_id,user_id' });
      setOrganizationName(''); setOrganizationSubcategory(''); setOrganizationDescription(''); setOrganizationMission('');
      setOrganizationWebsite(''); setOrganizationEmail(''); setOrganizationPhone(''); setOrganizationAddress('');
      setOrganizationMunicipality(''); setOrganizationLogoUrl(''); setOrganizationCoverUrl('');
      await loadOrganizations();
      Alert.alert('Organização criada', 'A organização já está registada na KONECTA.');
    } else Alert.alert('Organizações', error?.message || 'Não foi possível criar a organização.');
    setOrganizationBusy(false);
  };

  const toggleOrganizationFollow = async (organization) => {
    const existing = organization.followed;
    const result = existing
      ? await supabase.from('organization_followers').delete().match({ organization_id: organization.id, user_id: session.user.id })
      : await supabase.from('organization_followers').insert({ organization_id: organization.id, user_id: session.user.id });
    if (result.error && result.error.code !== '23505') Alert.alert('Organizações', result.error.message);
    else await loadOrganizations();
  };

  useEffect(() => { if (session && tab === 'Eventos') loadEvents(); }, [session, tab]);
  useEffect(() => { if (session && tab === 'Projetos') loadProjects(); }, [session, tab]);
  useEffect(() => { if (session && tab === 'Organizações') loadOrganizations(); }, [session, tab]);

  const loadCommunities = async () => {
    setCommunitiesLoading(true);
    const { data, error } = await supabase.from('communities')
      .select('id, name, slug, description, owner_id, avatar_url, cover_url, visibility, created_at, community_members(user_id)')
      .order('created_at', { ascending: false }).limit(60);
    if (error) Alert.alert('Comunidades', error.message);
    else setCommunities((data || []).map(c => ({
      ...c,
      member_count: c.community_members?.length || 0,
      joined: c.owner_id === session.user.id || (c.community_members || []).some(m => m.user_id === session.user.id)
    })));
    setCommunitiesLoading(false);
  };

  const createCommunity = async () => {
    const name = communityName.trim();
    const description = communityDescription.trim();
    if (!name) return Alert.alert('Comunidade', 'Escreve o nome da comunidade.');
    if (!description) return Alert.alert('Comunidade', 'Escreve uma descrição para a comunidade.');
    setCommunityBusy(true);
    const slugBase = name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'comunidade';
    const { data, error } = await supabase.from('communities').insert({
      name, slug: slugBase + '-' + Date.now().toString().slice(-4),
      description, owner_id: session.user.id,
      visibility: 'public', created_at: new Date().toISOString(), updated_at: new Date().toISOString()
    }).select('id').single();
    if (error) { setCommunityBusy(false); return Alert.alert('Comunidade', error.message); }
    const { error: memberError } = await supabase.from('community_members').insert({ community_id: data.id, user_id: session.user.id, joined_at: new Date().toISOString() });
    setCommunityName(''); setCommunityDescription(''); setCommunityBusy(false); setShowCreateCommunity(false);
    if (memberError) Alert.alert('Comunidade criada', 'A comunidade foi criada, mas não foi possível registar a tua adesão: ' + memberError.message);
    await loadCommunities();
  };

  const toggleCommunityMembership = async (community) => {
    const result = community.joined
      ? await supabase.from('community_members').delete().match({ community_id: community.id, user_id: session.user.id })
      : await supabase.from('community_members').insert({ community_id: community.id, user_id: session.user.id, joined_at: new Date().toISOString() });
    if (result.error && result.error.code !== '23505') return Alert.alert('Comunidade', result.error.message);
    await loadCommunities();
  };

  useEffect(() => { if (session && tab === 'Comunidades') loadCommunities(); }, [session, tab]);

  const loadAIConversations = async () => {
    if (!session?.user?.id) return;
    setAiHistoryLoading(true);
    try {
      const { data, error } = await supabase.from('konecta_ai_chat_conversations')
        .select('id, title, last_message_at').eq('user_id', session.user.id)
        .order('last_message_at', { ascending: false }).limit(30);
      if (error) setAiError('Não foi possível carregar o histórico: ' + error.message);
      else setAiConversations(data || []);
    } finally { setAiHistoryLoading(false); }
  };

  const loadAIStatus = async () => {
    const { data, error } = await supabase.functions.invoke('konecta-ai-chat', { body: { action: 'get_ai_status' } });
    if (!error && data?.ok) setAiPaused(data.control?.status === 'paused');
  };

  useEffect(() => {
    const animation = Animated.loop(Animated.sequence([
      Animated.timing(aiTickerTranslate, { toValue: -180, duration: 5200, useNativeDriver: true }),
      Animated.timing(aiTickerTranslate, { toValue: 0, duration: 0, useNativeDriver: true })
    ]));
    animation.start();
    return () => animation.stop();
  }, [aiTickerTranslate]);

  const openAIConversation = async (id) => {
    const { data, error } = await supabase.from('konecta_ai_chat_messages')
      .select('id, role, content, created_at').eq('conversation_id', id)
      .eq('user_id', session.user.id).order('created_at', { ascending: true }).limit(100);
    if (error) return setAiError(error.message);
    setAiConversationId(id); setAiMessages(data || []); setAiError(''); setAiHistoryOpen(false);
  };

  const pickAIImage = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) return Alert.alert('Anexo', 'Autoriza o acesso à galeria para anexar uma imagem.');
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: false, quality: 0.82 });
      if (result.canceled || !result.assets?.[0]) return;
      const asset = result.assets[0];
      if (asset.fileSize && asset.fileSize > 4.5 * 1024 * 1024) return Alert.alert('Anexo', 'A imagem deve ter no máximo 4,5 MB.');
      setAiAttachment({ uri: asset.uri, name: asset.fileName || 'imagem-konecta.jpg', mime: asset.mimeType || 'image/jpeg' });
      setAiError('');
    } catch (error) {
      Alert.alert('Anexo', error?.message || 'Não foi possível seleccionar a imagem.');
    }
  };

  const sendAIMessage = async () => {
    const prompt = aiDraft.trim();
    if ((!prompt && !aiAttachment) || aiBusy || aiPaused) return;
    setAiDraft(''); setAiBusy(true); setAiError('');
    const outgoingImage = aiAttachment;
    setAiAttachment(null);
    const localUser = { id: 'local-u-' + Date.now(), role: 'user', content: prompt || (outgoingImage ? 'Analisa a imagem anexada.' : ''), attachmentName: outgoingImage?.name };
    const localAssistant = { id: 'local-a-' + Date.now(), role: 'assistant', content: '' };
    setAiMessages(current => [...current, localUser, localAssistant]);
    try {
      const { data: authData } = await supabase.auth.getSession();
      const token = authData.session?.access_token;
      if (!token) throw new Error('A sessão expirou. Inicia sessão novamente.');
      const response = await fetch(SUPABASE_URL + '/functions/v1/konecta-ai-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token, 'apikey': SUPABASE_ANON_KEY },
        body: JSON.stringify({
          message: prompt || 'Analisa a imagem anexada e descreve o que observas.',
          conversation_id: aiConversationId,
          agent_key: 'core',
          image: null,
          attachment: outgoingImage ? await (async () => {
            const binary = await fetch(outgoingImage.uri).then(r => r.arrayBuffer());
            const safeName = outgoingImage.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(-100);
            const path = session.user.id + '/' + (aiConversationId || 'new') + '/' + Date.now() + '-' + safeName;
            const { error: uploadError } = await supabase.storage.from('konecta-ai-attachments').upload(path, binary, { contentType: outgoingImage.mime, upsert: false });
            if (uploadError) throw new Error('Não foi possível guardar a imagem anexada.');
            return { name: outgoingImage.name, mime: outgoingImage.mime, path };
          })() : null
        })
      });
      if (!response.ok) {
        const rawError = await response.text();
        let err = {};
        try { err = JSON.parse(rawError); } catch {}
        if (err.paused) setAiPaused(true);
        throw new Error(err.error || 'Não foi possível contactar a KONECTA AI.');
      }
      let conversationId = aiConversationId;
      let answer = '';
      let streamError = null;
      const applySseBlock = (block) => {
        const lines = block.split(/\r?\n/);
        let event = 'message';
        const dataParts = [];
        for (const line of lines) {
          if (line.startsWith('event:')) event = line.slice(6).trim();
          else if (line.startsWith('data:')) dataParts.push(line.slice(5).trimStart());
        }
        if (!dataParts.length) return;
        const payload = dataParts.join('\n');
        if (payload === '[DONE]') return;
        let item;
        try { item = JSON.parse(payload); } catch { return; }
        if (event === 'start' && item.conversation_id) conversationId = item.conversation_id;
        if (event === 'delta' && typeof item.text === 'string' && item.text.length) {
          answer += item.text;
          setAiMessages(current => current.map(m => m.id === localAssistant.id ? { ...m, content: answer } : m));
        }
        if (event === 'error') streamError = new Error(item.error || 'A resposta foi interrompida.');
      };
      if (response.body && typeof response.body.getReader === 'function') {
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          buffer = buffer.replace(/\r\n/g, '\n');
          let boundary;
          while ((boundary = buffer.indexOf('\n\n')) !== -1) {
            const block = buffer.slice(0, boundary);
            buffer = buffer.slice(boundary + 2);
            applySseBlock(block);
            if (streamError) throw streamError;
          }
        }
        buffer += decoder.decode();
        if (buffer.trim()) applySseBlock(buffer);
      } else {
        const raw = await response.text();
        raw.split(/\r?\n\r?\n/).forEach(applySseBlock);
      }
      if (streamError) throw streamError;
      if (!answer) throw new Error('A KONECTA AI não devolveu uma resposta. Tenta novamente.');
      setAiConversationId(conversationId);
      setAiMessages(current => current.map(m => m.id === localAssistant.id ? { ...m, content: answer } : m));
      await loadAIConversations();
    } catch (e) {
      setAiError(e.message || 'Ocorreu um erro.');
      setAiMessages(current => current.map(m => m.id === localAssistant.id ? { ...m, content: 'Não foi possível concluir esta resposta.' } : m));
    } finally { setAiBusy(false); }
  };

  useEffect(() => { if (session && tab === 'KONECTA AI') { loadAIStatus(); loadAIConversations(); } }, [session, tab]);

  useEffect(() => {
    if (!activeConversation?.id) return;
    const channel = supabase.channel('native-messages-' + activeConversation.id)
      .on('broadcast', { event: 'typing' }, payload => {
        if (payload?.payload?.user_id === session?.user?.id) return;
        setPeerTyping(Boolean(payload?.payload?.is_typing));
        if (payload?.payload?.is_typing) {
          clearTimeout(typingTimeoutRef.current);
          typingTimeoutRef.current = setTimeout(() => setPeerTyping(false), 2200);
        }
      })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: 'conversation_id=eq.' + activeConversation.id }, payload => {
        if (payload.new.sender_id !== session?.user?.id) {
          setMessages(current => current.some(m => m.id === payload.new.id) ? current : [...current, payload.new]);
          const readAt = payload.new.created_at || new Date().toISOString();
          supabase.from('conversation_members').update({ last_read_at: readAt })
            .eq('conversation_id', activeConversation.id).eq('user_id', session?.user?.id)
            .then(() => { void loadConversations(); });
        }
      }).subscribe(status => { if (status === 'SUBSCRIBED') typingChannelRef.current = channel; });
    return () => { typingChannelRef.current = null; clearTimeout(typingTimeoutRef.current); setPeerTyping(false); supabase.removeChannel(channel); };
  }, [activeConversation?.id, session?.user?.id]);

  // Keep the inbox preview and unread badge fresh even when another conversation receives a message.
  // Realtime only delivers rows visible to this authenticated user's existing Supabase policies.
  useEffect(() => {
    const userId = session?.user?.id;
    if (!userId) return;
    const channel = supabase.channel('native-inbox-' + userId)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, payload => {
        if (!payload.new || payload.new.sender_id === userId) return;
        if (payload.new.conversation_id === activeConversation?.id) return;
        void loadConversations();
      }).subscribe();
    return () => { void supabase.removeChannel(channel); };
  }, [session?.user?.id, activeConversation?.id]);

  const activateNativePush = async (silent = false) => {
    if (!session?.user?.id || (Platform.OS !== 'android' && Platform.OS !== 'ios')) {
      return Alert.alert('Notificações', 'A ativação push está disponível na aplicação Android e iOS instalada.');
    }
    setPushBusy(true);
    try {
      if (Platform.OS === 'android') {
        await Promise.all([
          Notifications.setNotificationChannelAsync('default', {
            name: 'KONECTA', importance: Notifications.AndroidImportance.HIGH,
            vibrationPattern: [0, 250, 250, 250], lightColor: COLORS.gold,
            sound: 'default', enableVibrate: true, enableLights: true
          }),
          Notifications.setNotificationChannelAsync('calls', {
            name: 'Chamadas KONECTA', description: 'Chamadas de voz e videochamadas recebidas',
            importance: Notifications.AndroidImportance.MAX,
            vibrationPattern: [0, 400, 250, 400, 250, 400], lightColor: COLORS.gold,
            sound: 'default', enableVibrate: true, enableLights: true,
            lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC
          })
        ]);
      }
      const existing = await Notifications.getPermissionsAsync();
      const permission = existing.status === 'granted' ? existing : (existing.canAskAgain === false ? existing : await Notifications.requestPermissionsAsync());
      if (permission.status !== 'granted') {
        setPushStatus(permission.canAskAgain === false ? 'As notificações estão bloqueadas nas definições do Android. Abre as definições do dispositivo para permitir.' : 'A autorização de notificações ainda não foi concedida.');
        if (!silent && permission.canAskAgain === false) Alert.alert('Permissão bloqueada','Ativa as notificações da KONECTA nas definições do dispositivo.',[{text:'Agora não',style:'cancel'},{text:'Abrir definições',onPress:()=>Linking.openSettings()}]);
        return false;
      }
      const projectId = Constants.easConfig?.projectId || Constants.expoConfig?.extra?.eas?.projectId;
      if (!projectId) throw new Error('Falta associar esta aplicação a um projeto EAS. O token push só pode ser emitido depois dessa configuração.');
      const token = (await Notifications.getExpoPushTokenAsync({ projectId })).data;
      setPushDeviceToken(token);
      const platform = Platform.OS === 'ios' ? 'ios' : 'android';
      const { data: existingDevice, error: lookupError } = await supabase.from('push_devices')
        .select('id').eq('user_id', session.user.id).eq('platform', platform).eq('device_token', token).maybeSingle();
      if (lookupError) throw lookupError;
      const now = new Date().toISOString();
      const result = existingDevice
        ? await supabase.from('push_devices').update({ enabled: true, last_seen_at: now }).eq('id', existingDevice.id)
        : await supabase.from('push_devices').insert({ user_id: session.user.id, device_token: token, platform, enabled: true, last_seen_at: now });
      if (result.error) throw result.error;
      setPushStatus('Notificações push ativadas neste dispositivo.');
      if (!silent) Alert.alert('Notificações ativadas', 'Este dispositivo já está registado para receber avisos da KONECTA.');
      return true;
    } catch (error) {
      setPushStatus(error?.message || 'Não foi possível ativar notificações push.');
      if (!silent) Alert.alert('Notificações push', error?.message || 'Não foi possível ativar.');
      return false;
    } finally { setPushBusy(false); }
  };

  const deactivateNativePush = async () => {
    if (pushDeviceToken && session?.user?.id) {
      const { error } = await supabase.from('push_devices').update({ enabled:false, last_seen_at:new Date().toISOString() })
        .eq('user_id',session.user.id).eq('device_token',pushDeviceToken);
      if (error) { Alert.alert('Notificações',error.message); return false; }
    }
    setPushStatus('Notificações push desativadas neste dispositivo.');
    return true;
  };

  useEffect(() => {
    if (!session?.user?.id) return;
    // Regista o token deste dispositivo no login; o pedido de permissão do Android é apresentado pelo sistema.
    void activateNativePush(true);
  }, [session?.user?.id]);

  useEffect(() => {
    if (!session?.user?.id) return;
    const subscription = AppState.addEventListener('change', async state => {
      if (state !== 'active') return;
      try {
        const permission = await Notifications.getPermissionsAsync();
        if (permission.status === 'granted') {
          void activateNativePush(true);
        } else {
          setPushStatus(permission.canAskAgain === false
            ? 'Notificações bloqueadas nas definições do dispositivo.'
            : 'Permissão de notificações ainda não concedida.');
        }
      } catch (error) {
        console.warn('[KONECTA Notifications] Não foi possível atualizar a permissão:',error?.message||error);
      }
    });
    return () => subscription.remove();
  }, [session?.user?.id]);

  useEffect(() => {
    if (!session) return;
    const receivedListener = Notifications.addNotificationReceivedListener(() => {
      void loadNotifications();
    });
    const responseListener = Notifications.addNotificationResponseReceivedListener(response => {
      const data = response.notification.request.content.data || {};
      const destination = data.action_url || data.url || data.deep_link || '';
      if (destination || data.target_type || data.type) {
        void openNotification({...data,action_url:destination},{markRead:false});
      } else {
        setTab('Notificações');
        void loadNotifications();
      }
    });
    return () => { receivedListener.remove(); responseListener.remove(); };
  }, [session?.user?.id]);

  const loadNotifications = async () => {
    if (!session?.user?.id) return;
    setNotificationsLoading(true);
    const [normal, admin] = await Promise.all([
      supabase.from('notifications').select('id, title, body, actor_id, target_type, target_id, read_at, notification_type, created_at')
        .eq('user_id', session.user.id).order('created_at', { ascending: false }).limit(30),
      supabase.from('admin_message_recipients')
        .select('id, message_id, notification_id, read_at, created_at, admin_messages(id, sender_id, title, body, category, action_url, created_at)')
        .eq('recipient_id', session.user.id).order('created_at', { ascending: false }).limit(15)
    ]);
    const items = normal.data || [];
    const seen = new Set(items.map(n => n.id));
    const adminItems = [];
    (admin.data || []).forEach(rec => {
      const msg = Array.isArray(rec.admin_messages) ? rec.admin_messages[0] : rec.admin_messages;
      if (!msg || (rec.notification_id && seen.has(rec.notification_id))) return;
      adminItems.push({
        id: 'adm_' + rec.id, title: msg.title || 'Comunicado KONECTA',
        body: msg.body || '', read_at: rec.read_at, created_at: msg.created_at || rec.created_at,
        action_url: msg.action_url || null, notification_type: msg.category || 'admin_message'
      });
    });
    setNotifications([...items, ...adminItems].sort((a,b) => new Date(b.created_at || 0) - new Date(a.created_at || 0)));
    setNotificationsLoading(false);
  };

  useEffect(() => {
    const userId = session?.user?.id;
    if (!userId) return;
    const channel = supabase.channel('native-notifications-' + userId)
      .on('postgres_changes',{event:'INSERT',schema:'public',table:'notifications',filter:'user_id=eq.'+userId},()=>{void loadNotifications();})
      .on('postgres_changes',{event:'INSERT',schema:'public',table:'admin_message_recipients',filter:'recipient_id=eq.'+userId},()=>{void loadNotifications();})
      .subscribe();
    return () => { void supabase.removeChannel(channel); };
  },[session?.user?.id]);

  const markNotificationRead = async (item) => {
    const now = new Date().toISOString();
    const isAdmin = String(item.id).startsWith('adm_');
    const query = isAdmin
      ? supabase.from('admin_message_recipients').update({ read_at: now }).eq('id', String(item.id).slice(4))
      : supabase.from('notifications').update({ read_at: now }).eq('id', item.id).eq('user_id', session.user.id);
    const { error } = await query;
    if (error) Alert.alert('Notificação', error.message);
    else setNotifications(current => current.map(n => n.id === item.id ? { ...n, read_at: now } : n));
  };
  
  const markAllNotificationsRead = async () => {
    const now = new Date().toISOString();
    const [normal, admin] = await Promise.all([
      supabase.from('notifications').update({read_at:now}).eq('user_id',session.user.id).is('read_at',null),
      supabase.from('admin_message_recipients').update({read_at:now}).eq('recipient_id',session.user.id).is('read_at',null)
    ]);
    if(normal.error||admin.error)return Alert.alert('Notificações',normal.error?.message||admin.error?.message||'Não foi possível atualizar.');
    setNotifications(current=>current.map(n=>({...n,read_at:n.read_at||now})));
  };
  const openNotification = async (item, options = {}) => {
    if (options.markRead !== false && item?.id) await markNotificationRead(item);
    const rawUrl = typeof item?.action_url === 'string' ? item.action_url : (typeof item?.url === 'string' ? item.url : '');
    const internalUrl = rawUrl.startsWith('/') ? 'https://konectaangola.online' + rawUrl : rawUrl;
    const route = resolveKonectaDeepLink(internalUrl);
    const target = String(item?.target_type || item?.type || '').toLowerCase();
    const targetId = item?.target_id || item?.content_id || item?.id_target || null;

    if (route?.type === 'video' || (!route && target.includes('video'))) {
      const videoId = route?.params?.id || targetId;
      if (videoId) {
        const { data: video, error } = await supabase.from('videos')
          .select('id,post_id,author_id,video_url,thumbnail_url,music_track_id,created_at,status')
          .eq('id', videoId).maybeSingle();
        if (error) return Alert.alert('Notificação', error.message);
        if (video) {
          const [postRes, trackRes, authorRes] = await Promise.all([
            video.post_id ? supabase.from('posts').select('id,body').eq('id', video.post_id).maybeSingle() : Promise.resolve({data:null}),
            video.music_track_id ? supabase.from('music_tracks').select('id,title,artist,audio_url,cover_url').eq('id', video.music_track_id).maybeSingle() : Promise.resolve({data:null}),
            video.author_id ? supabase.from('profiles').select('user_id,display_name,username,avatar_url, is_verified').eq('user_id', video.author_id).maybeSingle() : Promise.resolve({data:null})
          ]);
          setSelectedVideo({...video,caption:postRes.data?.body || '',music_track:trackRes.data || null,author:authorRes.data || {}});
          setTab('Vídeos');
          return;
        }
      }
    }

    if (route?.type === 'post' || (!route && target.includes('post'))) {
      const postId = route?.params?.id || targetId;
      if (postId) {
        const { data: post, error } = await supabase.from('posts')
          .select('id,body,author_id,created_at,music_track_id,status')
          .eq('id', postId).maybeSingle();
        if (error) return Alert.alert('Notificação', error.message);
        if (post) {
          const [mediaRes, videoRes, trackRes] = await Promise.all([
            supabase.from('post_media').select('post_id,media_url,media_type,position').eq('post_id', postId).order('position',{ascending:true}),
            supabase.from('videos').select('id,post_id,author_id,video_url,thumbnail_url,music_track_id,created_at,status').eq('post_id', postId).eq('status','published').maybeSingle(),
            post.music_track_id ? supabase.from('music_tracks').select('id,title,artist,audio_url,cover_url').eq('id', post.music_track_id).maybeSingle() : Promise.resolve({data:null})
          ]);
          if (videoRes.data) {
            const video = videoRes.data;
            const [track, author] = await Promise.all([
              video.music_track_id ? supabase.from('music_tracks').select('id,title,artist,audio_url,cover_url').eq('id',video.music_track_id).maybeSingle() : Promise.resolve({data:trackRes.data}),
              video.author_id ? supabase.from('profiles').select('user_id,display_name,username,avatar_url, is_verified').eq('user_id',video.author_id).maybeSingle() : Promise.resolve({data:null})
            ]);
            setSelectedVideo({...video,caption:post.body || '',music_track:track.data || trackRes.data || null,author:author.data || {}});
            setTab('Vídeos');
            return;
          }
          const image = (mediaRes.data || []).find(media => media.media_type === 'image')?.media_url || null;
          await loadPostComments(postId,{post:{...post,image_url:image,video_url:null,music_track:trackRes.data || null}});
          return;
        }
      }
    }

    if (route?.type === 'public-profile' && route.params?.username) {
      const { data, error } = await supabase.from('profiles').select('user_id').eq('username',route.params.username).maybeSingle();
      if (error) return Alert.alert('Perfil',error.message);
      if (data?.user_id) { openPublicProfile(data.user_id); return; }
    }
    if (route?.type === 'story' && route.params?.id) {
      let story = stories.find(entry => String(entry.id) === String(route.params.id));
      if (!story) {
        const { data } = await supabase.from('stories').select('id,author_id,caption,photo_url,storage_provider,storage_key,music_track_id,music_url,music_title,music_start_ms,music_end_ms,music_volume,created_at,expires_at').eq('id',route.params.id).maybeSingle();
        if (data) {
          const { data: author } = await supabase.from('profiles').select('user_id,display_name,username,avatar_url, is_verified').eq('user_id',data.author_id).maybeSingle();
          story = {...data,author:author || {},photo_url:await resolveStoryPhotoUrl(data)};
        }
      }
      if (story) { setTab('Histórias'); await openStory(story); return; }
    }

    if (route?.type && NATIVE_TAB_BY_ROUTE[route.type]) {
      setTab(NATIVE_TAB_BY_ROUTE[route.type]);
      return;
    }
    if (target.includes('message') || rawUrl.toLowerCase().includes('messages')) { setTab('Mensagens'); return; }
    if (rawUrl && /^https?:\/\//i.test(rawUrl)) {
      if (route) { setTab(NATIVE_TAB_BY_ROUTE[route.type] || 'Início'); return; }
      try { await Linking.openURL(rawUrl); } catch { Alert.alert('Notificação','Não foi possível abrir o destino.'); }
      return;
    }
    if (target.includes('post') || target.includes('video')) setTab('Início');
    else setTab('Notificações');
  };


  useEffect(() => { if (session) loadNotifications(); }, [session]);
  useEffect(() => { if (session && tab === 'Notificações') loadNotifications(); }, [session, tab]);

  const updateRegisterField = (key, value) => setRegisterData(current => ({...current,[key]:value}));
  const nextRegisterStep = () => {
    if (registerStep===1 && !registerData.username.trim()) return Alert.alert('Nome de utilizador','Escolhe o teu nome de utilizador.');
    if (registerStep===2) {
      const normalizedBirthDate = normalizeRegistrationBirthDate(registerData.birthDate);
      if (!registerData.fullName.trim() || !normalizedBirthDate) {
        return Alert.alert('Dados pessoais','Indica o nome completo e uma data de nascimento válida. Podes escrever no formato DD/MM/AAAA, MM/AAAA/DD ou AAAA-MM-DD.');
      }
      updateRegisterField('birthDate', normalizedBirthDate);
    }
    if (registerStep===3 && (!/^\S+@\S+\.\S+$/.test(registerData.email.trim()) || registerData.password.length<6)) return Alert.alert('Acesso à conta','Indica um email válido e uma palavra-passe com pelo menos 6 caracteres.');
    if (registerStep===4 && (!registerData.country.trim() || !registerData.province.trim() || !registerData.municipality.trim())) return Alert.alert('Localização','Indica o país, a província e o município.');
    if (registerStep<5) setRegisterStep(value=>value+1);
  };
  const signIn = async () => {
    if (registerBusy) return;
    if (authMode==='login') {
      if (!email.trim() || !password) return Alert.alert('Preenche os campos','Indica o email e a palavra-passe.');
      try {
        const result=await supabase.auth.signInWithPassword({email:email.trim(),password});
        if(result.error) Alert.alert('Autenticação',result.error.message);
      } catch (error) {
        Alert.alert('Autenticação',error?.message||'Não foi possível iniciar sessão. Verifica a ligação e tenta novamente.');
      }
      return;
    }
    if(registerStep!==5)return nextRegisterStep();
    const d=registerData;
    const cleanUsername=String(d.username||'').trim().replace(/^@/,'').toLowerCase();
    const normalizedEmail=String(d.email||'').trim().toLowerCase();
    const normalizedBirthDate=normalizeRegistrationBirthDate(d.birthDate);
    const missingFields=[];
    if(!cleanUsername) missingFields.push('nome de utilizador');
    if(!d.fullName?.trim()) missingFields.push('nome completo');
    if(!normalizedBirthDate) missingFields.push('data de nascimento');
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(normalizedEmail)) missingFields.push('e-mail válido');
    if(!d.password||d.password.length<6) missingFields.push('palavra-passe (mínimo 6 caracteres)');
    if(!d.country?.trim()) missingFields.push('país');
    if(!d.province?.trim()) missingFields.push('província');
    if(missingFields.length) return Alert.alert('Verifica os teus dados','Falta preencher: '+missingFields.join(', ')+'. Volta ao passo indicado e corrige apenas esse campo.');
    setRegisterBusy(true);
    try {
      const {data:existingUsername,error:usernameCheckError}=await supabase.from('profiles').select('user_id').eq('username',cleanUsername).maybeSingle();
      if(usernameCheckError) throw usernameCheckError;
      if(existingUsername) return Alert.alert('Nome de utilizador','Este nome já está em uso. Escolhe outro.');
      const result=await supabase.auth.signUp({
        email:normalizedEmail,
        password:d.password,
        options:{data:{
          // Metadados alinhados com o registo web (full_name, username, province,
          // municipality e language); mantêm-se aliases já usados pela app nativa.
          full_name:d.fullName.trim(),
          username:cleanUsername,
          province:d.province.trim(),
          municipality:String(d.municipality||'').trim(),
          language:d.language==='en'?'en':'pt',
          display_name:d.fullName.trim(),
          birth_date:normalizedBirthDate,
          country:d.country.trim(),
          preferred_language:d.language==='en'?'en':'pt'
        }}
      });
      if(result.error) throw result.error;
      if(result.data?.session) setSession(result.data.session);
      setRegisterStep(6);
      if(!result.data?.session) Alert.alert('Confirma o email','Enviámos um link de confirmação. Continua a personalizar a tua experiência enquanto confirmas o endereço.');
    } catch(error) {
      console.warn('KONECTA registration error:',error?.message||error);
      Alert.alert('Não foi possível criar a conta',error?.message||'Ocorreu um erro inesperado. Tenta novamente.');
    } finally {
      setRegisterBusy(false);
    }
  };

  const openInternalShare = (payload) => { setShareItem(payload); if (!conversations.length) loadConversations(); };
  const sendInternalShare = async (conversation) => {
    if (!shareItem || !session?.user?.id || shareSending) return;
    setShareSending(true);
    const routes={post:'/p/',video:'/v/',story:'/s/',profile:'/u/',community:'/c/',organization:'/organizations/',project:'/projects/'};
    const type=shareItem.type||'post';const identifier=shareItem.slug||shareItem.username||shareItem.id;
    const url='https://konectaangola.online'+(routes[type]||'/p/')+encodeURIComponent(String(identifier||''));
    const body='Partilhado na KONECTA: '+(shareItem.title||'Conteúdo')+'\n'+url;
    try {
      const {error}=await supabase.from('messages').insert({conversation_id:conversation.id,sender_id:session.user.id,body,attachment_url:null,message_type:'shared_content',expires_at:null,media_metadata:{shared_content:{type,id:shareItem.id||null,url,title:shareItem.title||null}}});
      if(error)throw error;
      await supabase.from('conversations').update({updated_at:new Date().toISOString()}).eq('id',conversation.id);
      setShareItem(null);Alert.alert('Partilha enviada','O conteúdo foi enviado na conversa selecionada.');
      if(activeConversation?.id===conversation.id)await loadMessages(conversation);loadConversations();
    }catch(error){Alert.alert('Partilhar',error?.message||'Não foi possível enviar este conteúdo.');}
    finally{setShareSending(false);}
  };

  const togglePostLike = async (postId) => {
    const current = postReactions[postId] || { count: 0, liked: false };
    const table = supabase.from('post_reactions');
    const result = current.liked
      ? await table.delete().match({ post_id: postId, user_id: session.user.id })
      : await table.insert({ post_id: postId, user_id: session.user.id, reaction: 'like' });
    if (result.error) return Alert.alert('Gosto', result.error.message);
    setPostReactions(map => ({ ...map, [postId]: { count: Math.max(0, current.count + (current.liked ? -1 : 1)), liked: !current.liked } }));
  };

  const loadPostComments = async (postId, options = {}) => {
    setPostCommentsReturnTab(tab === 'Comentários' || tab === 'Respostas' ? 'Início' : tab);
    setExpandedPostId(postId);
    if (options.post) setExpandedPostSnapshot(options.post);
    else setExpandedPostSnapshot(posts.find(item => item.id === postId) || null);
    setPostComments([]);setCommentReplyTo(null);setExpandedCommentThreads({});setSelectedCommentSticker(null);
    if (!options.keepTab) setTab('Comentários');
    setCommentDraft('');
    const {data,error}=await supabase.from('post_comments').select('id,post_id,author_id,parent_comment_id,body,created_at,status').eq('post_id',postId).eq('status','published').order('created_at',{ascending:true}).limit(100);
    if(error)Alert.alert('Comentários',error.message);
    const rows=data||[];const authorIds=[...new Set(rows.map(row=>row.author_id).filter(Boolean))];
    const fetched=authorIds.length?await supabase.from('profiles').select('user_id,display_name,username,avatar_url, is_verified').in('user_id',authorIds):{data:[]};
    const map={};(fetched.data||[]).forEach(profile=>{map[profile.user_id]=profile;});
    const stickerResult=rows.length?await supabase.from('comment_sticker_attachments').select('comment_id,stickers(id,name,image_url)').eq('comment_type','post').in('comment_id',rows.map(row=>row.id)):{data:[],error:null};
    if(stickerResult.error)console.warn('[KONECTA comment stickers]',stickerResult.error.message);
    const stickerMap={};(stickerResult.data||[]).forEach(row=>{stickerMap[row.comment_id]=row.stickers;});
    setPostComments(rows.map(row=>({...row,profiles:map[row.author_id]||{},sticker:stickerMap[row.id]||null})));
  };

  const openCommentStickerPicker=async()=>{
    setCommentStickerPickerOpen(true);setCommentStickersLoading(true);
    const {data,error}=await supabase.from('sticker_packs').select('id,name,stickers(id,name,image_url,format,sort_order)').eq('is_published',true).order('sort_order',{ascending:true});
    if(error){Alert.alert('Stickers',error.message);setCommentStickers([]);}else setCommentStickers((data||[]).flatMap(pack=>(pack.stickers||[]).map(sticker=>({...sticker,pack_name:pack.name}))));
    setCommentStickersLoading(false);
  };

  const publishComment = async () => {
    const body = commentDraft.trim();
    if ((!body&&!selectedCommentSticker) || !expandedPostId) return;
    const { data, error } = await supabase.from('post_comments').insert({
      post_id: expandedPostId, author_id: session.user.id, parent_comment_id: commentReplyTo?.id || null, body: body || (selectedCommentSticker ? '\u200B' : ''), status: 'published'
    }).select('id, post_id, author_id, parent_comment_id, body, created_at').single();
    if (error) return Alert.alert('Comentário', error.message);
    let sticker=selectedCommentSticker;
    if(selectedCommentSticker){const {error:stickerError}=await supabase.from('comment_sticker_attachments').insert({comment_type:'post',comment_id:data.id,sticker_id:selectedCommentSticker.id,author_id:session.user.id});if(stickerError){console.warn('[KONECTA comment sticker]',stickerError.message);Alert.alert('Sticker','O comentário foi enviado, mas o sticker não pôde ser anexado.');sticker=null;}}
    setPostComments(current => [...current, {...data,profiles:myProfile||{display_name:'Tu'},sticker}]);
    setCommentDraft('');setCommentReplyTo(null);setSelectedCommentSticker(null);
  };

  const chooseMedia = async (kind) => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) return Alert.alert('Permissão necessária', 'Autoriza o acesso à galeria para selecionar ficheiros.');
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: kind === 'video' ? ['videos'] : ['images'],
        allowsEditing: kind === 'image',
        quality: 0.65,
        videoMaxDuration: 600
      });
      if (!result.canceled && result.assets?.[0]) {
        const asset = result.assets[0];
        const limit = kind === 'video' ? 100 * 1024 * 1024 : 10 * 1024 * 1024;
        if (asset.fileSize && asset.fileSize > limit) return Alert.alert('Ficheiro demasiado grande', 'O limite é ' + (kind === 'video' ? '100 MB' : '10 MB') + '.');
        setPickedMedia({ ...asset, kind });
        setVideoPreviewVisible(kind === 'video');
        setVideoTrimStartMs(0);
        setVideoTrimEndMs(kind === 'video' ? Math.round(Number(asset.duration || 0) * 1000) : 0);
        setOriginalAudioVolume(0.8);
      }
    } catch (error) { Alert.alert('Galeria', error?.message || 'Não foi possível abrir a galeria.'); }
  };

  const uploadToStorage = async (asset, target = 'posts') => {
    const isVideo = asset.kind === 'video';
    const isAudio = asset.kind === 'audio';
    const mimeType = asset.mimeType || (isAudio ? 'audio/mp4' : isVideo ? 'video/mp4' : 'image/jpeg');
    setUploadProgress(5);
    try {
      const localFile = await fetch(asset.uri);
      const fileBlob = await localFile.blob();
      const response = await fetch('https://konecta-r2-media.oficialgabrielag.workers.dev/?kind=' + encodeURIComponent(target), {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + session.access_token, 'Content-Type': mimeType },
        body: fileBlob
      });
      const payload = await response.json();
      if (!response.ok || !payload.publicUrl) throw new Error(payload?.error || 'Falha no envio para Cloudflare R2.');
      setUploadProgress(100);
      return { url: payload.publicUrl, storageProvider: 'r2', storageKey: payload.storageKey || payload.objectKey };
    } catch (r2Error) {
      // Cloudinary permanece como fallback para manter a publicação disponível.
      const form = new FormData();
      form.append('file', { uri: asset.uri, name: asset.fileName || (isAudio ? 'konecta-audio.m4a' : isVideo ? 'konecta-video.mp4' : 'konecta-image.jpg'), type: mimeType });
      form.append('upload_preset', (isVideo || isAudio) ? 'konecta_videos' : 'konecta_imagens');
      form.append('folder', 'konecta/' + target);
      form.append('tags', 'konecta,' + target + ',' + (isAudio ? 'audio' : isVideo ? 'video' : 'image') + ',user_' + session.user.id);
      const resourceType = (isVideo || isAudio) ? 'video' : 'image';
      const response = await fetch('https://api.cloudinary.com/v1_1/qe3ptsoj/' + resourceType + '/upload', { method: 'POST', body: form });
      const payload = await response.json();
      if (!response.ok || !payload.secure_url) throw new Error(payload?.error?.message || r2Error?.message || 'Falha no envio para Cloudflare R2 e Cloudinary.');
      setUploadProgress(100);
      return { url: payload.secure_url, storageProvider: 'cloudinary', storageKey: payload.public_id || null };
    }
  };

  const chooseEntityCover = async (target) => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) return Alert.alert('Permissão necessária', 'Autoriza o acesso à galeria.');
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [16, 9], quality: 0.8 });
      if (result.canceled || !result.assets?.[0]) return;
      setOrganizationMediaBusy(true);
      const uploaded = await uploadToStorage({ ...result.assets[0], kind: 'image' }, target);
      if (target === 'events') setEventCoverUrl(uploaded.url);
      if (target === 'projects') setProjectCoverUrl(uploaded.url);
    } catch (error) {
      Alert.alert('Imagem de capa', error?.message || 'Não foi possível carregar a imagem.');
    } finally { setOrganizationMediaBusy(false); }
  };

  const chooseOrganizationAsset = async (kind) => {
    if (organizationMediaBusy) return;
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) return Alert.alert('Permissão necessária', 'Autoriza o acesso à galeria.');
      const result = await ImagePicker.launchImageLibraryAsync({mediaTypes:['images'],allowsEditing:true,aspect:kind==='cover'?[16,9]:[1,1],quality:0.72});
      if (result.canceled || !result.assets?.[0]) return;
      setOrganizationMediaBusy(true);
      const uploaded = await uploadToStorage({...result.assets[0],kind:'image'},'organizations');
      if (kind === 'cover') setOrganizationCoverUrl(uploaded.url);
      else setOrganizationLogoUrl(uploaded.url);
    } catch (error) {
      Alert.alert('Organização', error?.message || 'Não foi possível carregar a imagem.');
    } finally { setOrganizationMediaBusy(false); }
  };

  const publishPost = async (confirmedPreview = false, previewSettings = null) => {
    if (pickedMedia?.kind === 'video' && !confirmedPreview) { setVideoPreviewVisible(true); return; }
    const body = draft.trim();
    if (!body && !pickedMedia && !pickedMusicTrack) return;
    if (isProductPost && (!pickedMedia || !['image','video'].includes(pickedMedia.kind))) return Alert.alert('Produto','Para anunciar um produto, seleciona primeiro uma fotografia ou vídeo.');
    const parsedProductPrice = productPrice.trim() ? Number(productPrice.replace(',', '.')) : null;
    if (isProductPost && (!Number.isFinite(parsedProductPrice) || parsedProductPrice <= 0)) return Alert.alert('Preço do produto','Indica um preço válido e superior a zero.');
    const normalizedProductUrl = productUrl.trim();
    if (isProductPost && normalizedProductUrl && !/^https?:\/\//i.test(normalizedProductUrl)) return Alert.alert('Link do produto','O link deve começar por https:// ou http://.');
    if (!session?.user?.id) return Alert.alert('Sessão necessária', 'Inicia sessão para publicar.');
    setPublishing(true); setUploadProgress(0); setTab('Processando');
    let postId = null;
    try {
      const uploadedMedia = pickedMedia ? await uploadToStorage(pickedMedia, pickedMedia.kind === 'video' ? 'videos' : 'posts') : null;
      const mediaUrl = uploadedMedia?.url || null;
      const isVideo = pickedMedia?.kind === 'video';
      postId = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, ch => {
        const r = Math.random() * 16 | 0; return (ch === 'x' ? r : (r & 3 | 8)).toString(16);
      });
      const now = new Date().toISOString();
      const { error } = await supabase.from('posts').insert({
        id: postId, body, author_id: session.user.id, status: 'review',
        visibility: 'public', share_to_medlink: shareToMedlink, created_at: now, updated_at: now,
        music_track_id: pickedMusicTrack?.id || null,
        music_start_ms: Math.max(0, Number(pickedMusicTrack ? (previewSettings?.musicStartMs ?? musicTrimStartMs) : 0) || 0),
        music_end_ms: pickedMusicTrack ? (previewSettings?.musicEndMs ?? musicTrimEndMs) : null,
        music_volume: pickedMusicTrack ? (previewSettings?.musicVolume ?? musicVolume ?? 1) : 1,
        is_product: isProductPost,
        product_price: isProductPost ? parsedProductPrice : null,
        product_currency: 'AOA',
        product_phone: isProductPost && productPhone.trim() ? productPhone.trim() : null,
        product_url: isProductPost && normalizedProductUrl ? normalizedProductUrl : null
      });
      if (error) throw error;
      if (mediaUrl && isVideo) {
        const thumbnailUrl = uploadedMedia?.storageProvider === 'cloudinary'
          ? mediaUrl.replace('/video/upload/', '/video/upload/so_0/').replace(/\.(mp4|mov|webm|m4v|mkv)(\?.*)?$/i, '.jpg')
          : null;
        const { error: videoError } = await supabase.from('videos').insert({
          post_id: postId, author_id: session.user.id, video_url: mediaUrl,
          thumbnail_url: thumbnailUrl,
          original_file_name: pickedMedia?.fileName || null,
          mime_type: pickedMedia?.mimeType || 'video/mp4',
          file_size_bytes: pickedMedia?.fileSize || null,
          duration_ms: pickedMedia?.duration ? Math.round(pickedMedia.duration * 1000) : null,
          width: pickedMedia?.width || null, height: pickedMedia?.height || null,
          status: 'review', storage_provider: uploadedMedia?.storageProvider || 'cloudinary', storage_key: uploadedMedia?.storageKey || null,
          video_start_ms: previewSettings?.videoStartMs ?? videoTrimStartMs,
          video_end_ms: previewSettings?.videoEndMs ?? videoTrimEndMs,
          original_audio_volume: previewSettings?.originalVolume ?? originalAudioVolume,
          video_volume: previewSettings?.originalVolume ?? originalAudioVolume,
          music_url: pickedMusicTrack?.audio_url || null,
          music_title: pickedMusicTrack?.title || null,
          music_start_ms: pickedMusicTrack ? (previewSettings?.musicStartMs ?? musicTrimStartMs) : null,
          music_end_ms: pickedMusicTrack ? (previewSettings?.musicEndMs ?? musicTrimEndMs) : null,
          music_volume: pickedMusicTrack ? (previewSettings?.musicVolume ?? musicVolume) : null
        });
        if (videoError) throw videoError;
      } else if (mediaUrl) {
        const { error: mediaError } = await supabase.from('post_media').insert({
          post_id: postId, media_url: mediaUrl, media_type: 'image', position: 0, created_at: now,
          storage_provider: uploadedMedia?.storageProvider || 'cloudinary', storage_key: uploadedMedia?.storageKey || null
        });
        if (mediaError) throw mediaError;
      }
      // A trigger do Supabase encaminha automaticamente posts em review para a fila de moderação.
      setDraft(''); setPickedMedia(null); setPickedMusicTrack(null); setShareToMedlink(false); setIsProductPost(false); setProductPrice(''); setProductPhone(''); setProductUrl(''); setVideoPreviewVisible(false); setVideoTrimStartMs(0); setVideoTrimEndMs(0); setTab('Início');
      await loadFeed(true);
      Alert.alert('Enviado para análise', 'A publicação ficará visível depois da aprovação da moderação.');
    } catch (error) {
      setTab('Criar');
      Alert.alert('Publicação', error?.message || 'Não foi possível enviar a publicação.');
      if (postId) console.warn('A publicação pode ter sido criada antes do erro. ID:', postId);
    } finally { setPublishing(false); setUploadProgress(0); }
  };



  const swipeBackResponder = PanResponder.create({
    onMoveShouldSetPanResponder: (_event, gesture) => {
      const horizontal = Math.abs(gesture.dx) > Math.abs(gesture.dy) * 1.45;
      if (!horizontal) return false;
      if (activeConversation) return gesture.dx < -55;
      if (tab === 'Destaques') return gesture.dx > 55;
      return gesture.x0 < 26 && gesture.dx > 55;
    },
    onPanResponderRelease: (_event, gesture) => {
      if (activeConversation && gesture.dx < -90) {
        setActiveConversation(null);
        setConversationMenuOpen(false);
        return;
      }
      if (tab === 'Destaques' && gesture.dx > 90) {
        setTab('Início');
        return;
      }
      if (gesture.dx < 105 || gesture.x0 >= 26) return;
      if (selectedStory) { setSelectedStory(null); return; }
      if (tab === 'Criar') { setTab('Início'); return; }
      if (tab === 'Respostas') { setTab('Comentários'); setSelectedCommentThread(null); return; }
      if (tab === 'Comentários') { setTab(postCommentsReturnTab || 'Início'); setExpandedPostId(null); setCommentReplyTo(null); return; }
      if (selectedVideo) { setSelectedVideo(null); return; }
      if (tab === 'Perfil Público') { setTab(publicProfileReturnTab || 'Início'); return; }
      if (tab === 'Detalhes' && selectedEntity) { setTab(selectedEntity.returnTab || 'Mais'); setSelectedEntity(null); return; }
      if (tab === 'Início') {
        if (Platform.OS === 'android') BackHandler.exitApp();
        return;
      }
      setTab('Início');
    }
  });
  const storySwipeResponder = PanResponder.create({
    onMoveShouldSetPanResponder:(_event,g)=>!!selectedStory&&Math.abs(g.dx)>35&&Math.abs(g.dx)>Math.abs(g.dy)*1.35,
    onPanResponderRelease:(_event,g)=>{
      if(!selectedStory||Math.abs(g.dx)<65)return;
      const index=stories.findIndex(item=>item.id===selectedStory.id);
      if(g.dx<0&&index>=0&&index<stories.length-1)openStory(stories[index+1]);
      else if(g.dx>0&&index>0)openStory(stories[index-1]);
    }
  });

  const visibleFeedPosts = useMemo(() => posts.filter(item => !item.video_url), [posts]);

  if (!fontsLoaded && !fontsError) {
    return (
      <View style={{ flex: 1, backgroundColor: theme.colors.background, alignItems: 'center', justifyContent: 'center' }}>
        <NativeText style={{ fontFamily: fonts.extrabold, fontSize: 26, color: theme.colors.primary }}>KONECTA</NativeText>
        <ActivityIndicator color={theme.colors.primary} size="large" style={{ marginTop: 18 }} />
      </View>
    );
  }

  if (booting) return <View style={{flex:1,backgroundColor:COLORS.primaryDark,alignItems:'center',justifyContent:'center'}}><Text style={{fontSize:132,fontWeight:'900',color:COLORS.white}}>K</Text><Text style={{fontSize:40,fontWeight:'900',letterSpacing:3,color:COLORS.white,marginTop:8}}>KONECTA</Text><Text style={{fontSize:16,color:COLORS.white,marginTop:20}}>Conecte-se. Compartilhe. Faça parte desta rede.</Text><ActivityIndicator color={COLORS.white} size="large" style={{marginTop:50}}/></View>;

  if (!session || (authMode==='register' && registerStep>=6)) return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <StatusBar barStyle="dark-content"/>
      <KeyboardAvoidingView behavior={Platform.OS==='ios'?'padding':undefined} style={styles.authScreen}>
        <View style={styles.authHeader}>
          <View style={styles.authBrandMark}><Text style={styles.authBrandMarkText}>K</Text></View>
          <View style={{flex:1}}><Text style={styles.authBrandTitle}>KONECTA</Text><Text style={styles.authBrandSub}>A tua rede de conexão e oportunidades.</Text></View>
          {authMode==='register'?<Pressable onPress={()=>{if(registerStep>1)setRegisterStep(value=>value-1);else{setAuthMode('login');setRegisterStep(0);}}} style={[styles.backButton,{flexDirection:'row',alignItems:'center'}]}><ChevronLeft size={16} color={COLORS.muted}/><Text style={styles.backButtonText}>Voltar</Text></Pressable>:null}
        </View>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.authContent}>
          {authMode==='login'?<>
            <View style={styles.authIntro}><Text style={styles.authEyebrow}>Bem-vindo de volta</Text><Text style={styles.authTitle}>Entra na tua conta</Text><Text style={styles.authDescription}>Liga-te a pessoas, ideias e oportunidades em Angola.</Text></View>
            <View style={styles.authForm}>
              <Text style={styles.fieldLabel}>E-mail</Text><TextInput style={styles.authInput} value={email} onChangeText={setEmail} placeholder="O teu endereço de e-mail" placeholderTextColor={COLORS.muted} autoCapitalize="none" autoCorrect={false} keyboardType="email-address" textContentType="emailAddress"/>
              <Text style={styles.fieldLabel}>Palavra-passe</Text><TextInput style={styles.authInput} value={password} onChangeText={setPassword} placeholder="A tua palavra-passe" placeholderTextColor={COLORS.muted} secureTextEntry textContentType="password"/>
              <Action title="Entrar na KONECTA" onPress={signIn}/>
              <Pressable onPress={()=>{setAuthMode('register');setRegisterStep(1);}}><Text style={styles.switchText}>Cadastrar agora</Text></Pressable>
            </View>
          </>:registerStep===1?<>
            <Text style={styles.authEyebrow}>Passo 1 de 5</Text><Text style={styles.authTitle}>Escolhe o teu nome de utilizador</Text><Text style={styles.authDescription}>É assim que as pessoas te vão encontrar na KONECTA.</Text>
            <Text style={styles.fieldLabel}>Nome de utilizador</Text><TextInput style={styles.authInput} value={registerData.username} onChangeText={v=>updateRegisterField('username',v)} placeholder="ex.: antonio_ndala" autoCapitalize="none" autoCorrect={false}/>
            <Action title="Continuar" onPress={nextRegisterStep}/>
          </>:registerStep===2?<>
            <Text style={styles.authEyebrow}>Passo 2 de 5</Text><Text style={styles.authTitle}>Os teus dados pessoais</Text>
            <Text style={styles.fieldLabel}>Nome completo</Text><TextInput style={styles.authInput} value={registerData.fullName} onChangeText={v=>updateRegisterField('fullName',v)} placeholder="Nome e apelido" autoCapitalize="words"/>
            <Text style={styles.fieldLabel}>Data de nascimento</Text><TextInput style={styles.authInput} value={registerData.birthDate} onChangeText={v=>updateRegisterField('birthDate',v)} placeholder="DD/MM/AAAA, MM-DD-AAAA ou AAAA-MM-DD" keyboardType="numbers-and-punctuation"/>
            <Action title="Continuar" onPress={nextRegisterStep}/>
          </>:registerStep===3?<>
            <Text style={styles.authEyebrow}>Passo 3 de 5</Text><Text style={styles.authTitle}>Cria o acesso à tua conta</Text>
            <Text style={styles.fieldLabel}>E-mail</Text><TextInput style={styles.authInput} value={registerData.email} onChangeText={v=>updateRegisterField('email',v)} placeholder="nome@email.com" autoCapitalize="none" keyboardType="email-address"/>
            <Text style={styles.fieldLabel}>Palavra-passe</Text><TextInput style={styles.authInput} value={registerData.password} onChangeText={v=>updateRegisterField('password',v)} placeholder="Pelo menos 6 caracteres" secureTextEntry/>
            <Action title="Continuar" onPress={nextRegisterStep}/>
          </>:registerStep===4?<>
            <Text style={styles.authEyebrow}>Passo 4 de 5</Text><Text style={styles.authTitle}>Onde estás?</Text>
            <Text style={styles.fieldLabel}>País</Text><TextInput style={styles.authInput} value={registerData.country} onChangeText={v=>updateRegisterField('country',v)} placeholder="País"/>
            <Text style={styles.fieldLabel}>Província</Text><TextInput style={styles.authInput} value={registerData.province} onChangeText={v=>updateRegisterField('province',v)} placeholder="Província"/>
            <Text style={styles.fieldLabel}>Município</Text><TextInput style={styles.authInput} value={registerData.municipality} onChangeText={v=>updateRegisterField('municipality',v)} placeholder="Município"/>
            <Action title="Continuar" onPress={nextRegisterStep}/>
          </>:registerStep===5?<>
            <Text style={styles.authEyebrow}>Passo 5 de 5</Text><Text style={styles.authTitle}>Concluir cadastro</Text><Text style={styles.authDescription}>Confirma os teus dados antes de criar a conta.</Text>
            <View style={styles.registrationSummary}>{[['Utilizador',registerData.username],['Nome completo',registerData.fullName],['Nascimento',registerData.birthDate],['Email',registerData.email],['País',registerData.country],['Província',registerData.province],['Município',registerData.municipality]].map(([label,value])=><View key={label} style={styles.registrationSummaryRow}><Text style={styles.registrationSummaryLabel}>{label}</Text><Text style={styles.registrationSummaryValue}>{value}</Text></View>)}</View>
            <Action title={registerBusy?"A criar conta…":"Concluir cadastro"} onPress={signIn} disabled={registerBusy}/>
          </>:registerStep===6?<>
            <Text style={styles.authEyebrow}>Personaliza a tua experiência</Text><Text style={styles.authTitle}>Escolhe o teu idioma</Text><Text style={styles.authDescription}>Podes alterar esta preferência mais tarde.</Text>
            {['pt','en'].map(lang=><Pressable key={lang} onPress={()=>updateRegisterField('language',lang)} style={[styles.languageChoice,registerData.language===lang&&styles.languageChoiceActive]}><Text style={[styles.languageChoiceText,registerData.language===lang&&{color:COLORS.white}]}>{lang==='pt'?'Português':'English'}</Text><Text style={[styles.languageChoiceHint,registerData.language===lang&&{color:COLORS.white}] }>{lang==='pt'?'Português':'English'}</Text></Pressable>)}
            <Action title="Continuar" onPress={async()=>{if(session?.user?.id)await supabase.auth.updateUser({data:{preferred_language:registerData.language}});setRegisterStep(7);}}/>
          </>:<>
            <View style={{alignItems:'center',paddingVertical:28}}><View style={[styles.authBrandMark,{width:76,height:76,borderRadius:24}]}><Check size={42} color={COLORS.white}/></View><Text style={[styles.authTitle,{textAlign:'center',marginTop:22}]}>Bem-vindo à KONECTA!</Text><Text style={[styles.authDescription,{textAlign:'center'}]}>A tua conta está preparada. Descobre pessoas, partilha ideias e encontra novas oportunidades.</Text></View>
            <Action title={session?'Entrar na KONECTA':'Ir para iniciar sessão'} onPress={()=>{setAuthMode('login');setRegisterStep(0);setEmail(registerData.email);setPassword('');}}/>
          </>}
        </ScrollView>
        <Text style={styles.footer}>KONECTA · Feita em Angola</Text>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']} {...swipeBackResponder.panHandlers}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.statusBar} translucent={false}/>
      {/* Main tabs keep global navigation; every secondary destination owns the full screen. */}
      {!(tab === 'Histórias' && selectedStory) && ['Início', 'Feed', 'Explorar', 'Perfil'].includes(tab) && (
        <View style={{zIndex:30,elevation:12}}>
        <NativeHeader
          title="KONECTA"
          isMainScreen
          fullScreen={!['Início', 'Feed', 'Explorar', 'Perfil'].includes(tab)}
          screenTitle={tab}
          onBack={() => { if (selectedEntity) { setTab(selectedEntity.returnTab || 'Mais'); setSelectedEntity(null); } else if (publicProfileId) { setTab(publicProfileReturnTab || 'Início'); setPublicProfileId(null); } else setTab('Início'); }}
          scrolled={tab !== 'Início' || headerScrolled}
          menuActive={tab === 'Mais'}
          unreadNotifications={notifications.filter(item => !item.read_at).length}
          unreadMessages={unreadMessagesCount}
          onHome={() => setTab('Início')}
          onCommunities={() => setTab('Comunidades')}
          onHighlights={() => setTab('Destaques')}
          onVideos={() => setTab('Vídeos')}
          onMessages={() => { setTab('Mensagens'); setActiveConversation(null); setConversationMenuOpen(false); }}
          onNotifications={() => setTab('Notificações')}
          onBooks={() => { setTab('Biblioteca'); loadBooks(''); }}
          onMenu={() => setTab(tab === 'Mais' ? 'Início' : 'Mais')}
          onCreate={() => setCreateMenuOpen(true)}
        />
        </View>
      )}
      {tab === 'Início' && <ScrollView
        style={[styles.page,{backgroundColor:'#F4F6FA',paddingHorizontal:0,paddingTop:0}]}
        contentContainerStyle={styles.homePageContent}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={() => loadFeed(true)}/>}
        onScroll={event=>{handleMainScroll(event);const n=event.nativeEvent;const remaining=(n.contentSize?.height||0)-(n.contentOffset?.y||0)-(n.layoutMeasurement?.height||0);if(remaining<900)loadNextFeed();}} scrollEventThrottle={16}
      >
        <FlatList horizontal data={stories.slice(0,12)} keyExtractor={story=>String(story.id)}
          showsHorizontalScrollIndicator={false} contentContainerStyle={[styles.homeStories,{paddingHorizontal:8,paddingTop:10,gap:8,backgroundColor:'#FFFFFF'}]}
          ListHeaderComponent={<Pressable onPress={() => setTab('Histórias')} style={[styles.homeStoryCompact,{width:80,gap:6}]} accessibilityRole="button" accessibilityLabel="Criar Story">
            <View style={[styles.homeStoryAvatarWrap, styles.createStoryRing]}>
              {myProfile?.avatar_url ? <Image source={{uri:myProfile.avatar_url}} style={styles.homeStoryAvatar}/> : <View style={styles.createStoryAvatarFallback}><Text style={styles.createStoryInitial}>{(myProfile?.display_name || 'K').slice(0,1).toUpperCase()}</Text></View>}
              <View style={styles.createStoryPlusBadge}><Plus size={13} color={COLORS.white} strokeWidth={2.8}/></View>
            </View>
            <Text style={styles.homeStoryCompactName} numberOfLines={1}>Criar story</Text>
          </Pressable>}
          renderItem={({item:story})=><Pressable style={[styles.homeStoryCompact,{width:80,gap:6}]} onPress={() => openStory(story)}>
            <View style={styles.homeStoryAvatarWrap}>
              <Image source={{uri:story.photo_url || story.author?.avatar_url}} style={styles.homeStoryAvatar}/>
            </View>
            <View style={{flexDirection:'row',alignItems:'center',gap:3,maxWidth:82}}><Text style={styles.homeStoryCompactName} numberOfLines={1}>{story.author?.display_name || story.author?.username || 'Membro'}</Text>{story.author?.is_verified===true?<VerifiedBadge size={11}/>:null}</View>
          </Pressable>}/>

        <View style={{paddingHorizontal:14,paddingBottom:8}}>
          <View style={{alignSelf:'flex-start',paddingHorizontal:9,paddingVertical:4,borderRadius:10,backgroundColor:'#EAF3FF',marginBottom:5}}>
            <Text style={{fontSize:9,fontWeight:'900',letterSpacing:.6,color:COLORS.primary}}>PUBLICIDADE</Text>
          </View>
          <View style={{alignItems:'center'}}>
            <BannerAd unitId="ca-app-pub-6416409704289308/9696286250" size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER} requestOptions={{requestNonPersonalizedAdsOnly:true}} />
          </View>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{backgroundColor:'#FFFFFF'}} contentContainerStyle={{flexDirection:'row',gap:8,paddingHorizontal:12,paddingVertical:12,alignItems:'center'}}>
          {['Para ti','Comunidades','Livros','Vídeos'].map(label=>{
            const active=label==='Para ti'&&feedFilter!=='Seguindo';
            return <Pressable key={label} onPress={()=>{
              if(label==='Para ti'){setFeedFilter('Início');return;}
              if(label==='Comunidades'){setTab('Comunidades');return;}
              if(label==='Livros'){setTab('Biblioteca');loadBooks('');return;}
              if(label==='Vídeos'){setTab('Vídeos');return;}
            }} style={{paddingHorizontal:16,paddingVertical:10,borderRadius:22,backgroundColor:active?'#0B5CE0':'#FFFFFF',borderWidth:1,borderColor:active?'#0B5CE0':'#E5E9F0'}}>
              <Text style={{fontSize:13,fontWeight:'700',color:active?'#FFFFFF':'#263445'}}>{label}</Text>
            </Pressable>;
          })}
        </ScrollView>
        {feedFilter!=='Seguindo' && posts.length>1 ? <View style={{paddingTop:8,paddingBottom:12}}>
          <View style={{paddingHorizontal:14,flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginBottom:9}}>
            <View><Text style={{fontSize:16,fontWeight:'900',color:COLORS.navy}}>Em destaque para ti</Text><Text style={{fontSize:11,color:COLORS.muted,marginTop:2}}>Publicações com maior interação recente</Text></View>
            <View style={{paddingHorizontal:9,paddingVertical:5,borderRadius:12,backgroundColor:COLORS.primarySoft}}><Text style={{fontSize:10,fontWeight:'800',color:COLORS.primary}}>RECOMENDADO</Text></View>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{paddingHorizontal:14,gap:10}}>
            {[...posts].filter(post=>post.status==='published' || !post.status).sort((a,b)=>(Number(postReactions[b.id]?.count||0)-Number(postReactions[a.id]?.count||0))).slice(0,6).map(post=>{
              const profile=profiles[post.author_id]||{};
              return <Pressable key={'featured-'+post.id} onPress={()=>loadPostComments(post.id,{post})} style={{width:218,minHeight:112,padding:12,borderRadius:16,backgroundColor:COLORS.white,borderWidth:1,borderColor:COLORS.border,justifyContent:'space-between'}}>
                <View style={{flexDirection:'row',alignItems:'center',gap:7}}>
                  {profile.avatar_url?<Image source={{uri:profile.avatar_url}} style={{width:26,height:26,borderRadius:13}}/>:<View style={{width:26,height:26,borderRadius:13,backgroundColor:COLORS.primarySoft,alignItems:'center',justifyContent:'center'}}><Text style={{fontSize:11,fontWeight:'900',color:COLORS.primary}}>{(profile.display_name||profile.username||'K').slice(0,1).toUpperCase()}</Text></View>}
                  <Text numberOfLines={1} style={{fontSize:11,fontWeight:'800',color:COLORS.navy,flex:1}}>{profile.display_name||profile.username||'Comunidade KONECTA'}</Text>
                  <BadgeCheck size={13} color={COLORS.primary}/>
                </View>
                <Text numberOfLines={2} style={{fontSize:12,lineHeight:17,color:COLORS.text,marginTop:8}}>{post.body||'Descobre esta publicação da comunidade.'}</Text>
                <View style={{flexDirection:'row',alignItems:'center',gap:5,marginTop:8}}><Heart size={13} color={COLORS.primary}/><Text style={{fontSize:10,color:COLORS.muted,fontWeight:'700'}}>{Number(postReactions[post.id]?.count||0)} interações</Text><Text style={{fontSize:10,color:COLORS.primary,fontWeight:'800',marginLeft:'auto'}}>Ver publicação ›</Text></View>
              </Pressable>;
            })}
          </ScrollView>
        </View> : null}
        {loading && posts.length === 0 ? <HomeFeedSkeleton/> :
          posts.length === 0 ? <Text style={styles.empty}>Ainda não há publicações disponíveis.</Text> :
          posts.filter(item => !item.video_url && (feedFilter !== 'Seguindo' || followingIds.includes(item.author_id))).map(item => {
            const profile = profiles[item.author_id] || {};
            return <HomePostEntrance key={String(item.id)} onLayout={({nativeEvent}) => { const layout=nativeEvent?.layout; if(layout) homePostLayoutsRef.current[item.id]={y:layout.y,height:layout.height}; }}><Pressable style={[styles.homePost,{marginHorizontal:8,marginBottom:10,borderRadius:14,borderWidth:1,borderColor:'#E5E9F0',borderBottomWidth:1,paddingTop:13,paddingBottom:12,backgroundColor:'#FFFFFF',elevation:1,shadowColor:'#123B83',shadowOpacity:0.045,shadowRadius:7,shadowOffset:{width:0,height:2}}]} onPress={() => item.origin === 'medlink' && openMedlinkApp()}>
              <View style={styles.postHead}>
                <Pressable onPress={()=>item.origin === 'medlink' ? openMedlinkApp() : openPublicProfile(item.author_id)}>{profile.avatar_url ? <Image source={{uri:profile.avatar_url}} style={[styles.avatar,styles.homeAvatarRing,stories.some(story=>String(story.author_id)===String(item.author_id))&&{borderColor:'#F4A62A',borderWidth:3,padding:1}]}/> : <View style={[styles.avatar,styles.homeAvatarRing,stories.some(story=>String(story.author_id)===String(item.author_id))&&{borderColor:'#F4A62A',borderWidth:3,padding:1}]}><Text style={styles.avatarText}>{(profile.display_name || profile.username || 'K').slice(0,1).toUpperCase()}</Text></View>}</Pressable>
                <View style={{flex:1}}>
                  <Pressable onPress={()=>item.origin === 'medlink' ? openMedlinkApp() : openPublicProfile(item.author_id)} style={{flexDirection:'row',alignItems:'center',gap:4,alignSelf:'flex-start'}}><Text style={styles.author}>{profile.display_name || profile.username || 'Membro KONECTA'}</Text>{profile.is_verified === true ? <VerifiedBadge size={16}/> : null}</Pressable>
                  <View style={{flexDirection:'row',alignItems:'center',gap:5}}><Text style={styles.date}>{item.created_at ? formatRelativeTime(item.created_at) : 'agora'}</Text><Text style={styles.date}>·</Text><Globe size={11} color={COLORS.muted}/></View>
                </View>
                <Pressable onPress={()=>setPostOptionsPost(item)} hitSlop={10} accessibilityRole="button" accessibilityLabel="Opções da publicação"><MoreHorizontal size={21} color={COLORS.muted}/></Pressable>
              </View>
              {item.body ? <ExpandablePostText text={item.body} style={styles.postBody} onPress={()=>item.origin === 'medlink' ? openMedlinkApp() : loadPostComments(item.id,{post:item})}/> : null}{item.is_product ? <View style={{marginTop:8,marginBottom:5,padding:10,borderRadius:10,backgroundColor:'#EAF3FF',borderWidth:1,borderColor:'#D8E7FA'}}><Text style={{fontSize:10,fontWeight:'900',color:COLORS.primary,letterSpacing:.5}}>PRODUTO À VENDA</Text><Text style={{fontSize:17,fontWeight:'900',color:COLORS.navy,marginTop:2}}>{Number(item.product_price||0).toLocaleString('pt-AO')} Kz</Text>{item.product_phone?<Text style={{fontSize:12,color:COLORS.primaryDark,marginTop:3}}>Contacto: {item.product_phone}</Text>:null}</View>:null}{item.music_track ? <PostMusicControl track={item.music_track} isPlaying={!!musicStatus.playing && activeMusicTrack?.id === item.music_track.id} progress={musicStatus.duration > 0 && activeMusicTrack?.id === item.music_track.id ? musicStatus.currentTime / musicStatus.duration * 100 : 0} onPress={() => { if (activeMusicTrack?.id === item.music_track.id && musicStatus.playing) musicPlayer.pause(); else openMusicTrack(item.music_track,{startMs:item.music_start_ms,endMs:item.music_end_ms,volume:item.music_volume}); }}/> : null}
              {item.image_url ? <Pressable onPress={()=>loadPostComments(item.id,{post:item})} style={{marginHorizontal:-12}}><Image source={{uri:item.image_url}} style={[styles.homeFeedImage,{aspectRatio:Math.max(0.8,Math.min(1.25,postImageRatios[item.id]||1.18)),borderRadius:0}]} resizeMode="cover" onLoad={({nativeEvent})=>{const w=nativeEvent?.source?.width,h=nativeEvent?.source?.height;if(w>0&&h>0)setPostImageRatios(current=>current[item.id]===w/h?current:{...current,[item.id]:w/h});}}/> </Pressable> : null}
              {item.video_url ? <View style={{marginHorizontal:-12}}><NativeVideoPlayer uri={item.video_url}/></View> : null}
              {item.origin === 'medlink' ? <Pressable onPress={openMedlinkApp} style={{borderTopWidth:1,borderColor:COLORS.line,marginTop:9,paddingTop:10,flexDirection:'row',alignItems:'center',gap:7}}><MessageCircle size={16} color={COLORS.primary}/><Text style={{fontSize:12,color:COLORS.primary,fontWeight:'800'}}>Abrir no MEDLINK · {Number(item.comments_count || 0)} comentários</Text></Pressable> : <PostActions liked={!!postReactions[item.id]?.liked} likes={postReactions[item.id]?.count || 0} comments={item.comments_count || 0} onLike={() => togglePostLike(item.id)} onComment={() => loadPostComments(item.id)} onShare={() => openInternalShare({type:'post',id:item.id,title:(item.body||'Publicação KONECTA').slice(0,80)})}/>} 
            </Pressable></HomePostEntrance>;
          })}
        <FeedRecommendations supabase={supabase} onOpenBook={book=>{setTab('Biblioteca');if(book)openBook(book);}}/>
        <View style={{marginTop:24,marginHorizontal:12,marginBottom:20,padding:16,borderRadius:14,backgroundColor:COLORS.white,borderWidth:1,borderColor:COLORS.primarySoft}}><Text style={{fontSize:12,fontWeight:'900',color:COLORS.navy,marginBottom:8}}>APOIO À KONECTA</Text><Text style={{fontSize:12,color:COLORS.text,fontWeight:'800'}}>António M.J.Ndala</Text><Text style={{fontSize:12,color:COLORS.muted,marginTop:3}}>Banco BAI · IBAN</Text><Text selectable style={{fontSize:13,color:COLORS.navy,fontWeight:'900',letterSpacing:.3,marginTop:4}}>0040 .0000. 9802. 0995.1012.6</Text><Text style={{fontSize:12,color:COLORS.muted,marginTop:7}}>Express: +244 976 848 444</Text><Text style={{fontSize:10,color:COLORS.muted,marginTop:6}}>Confirma sempre os dados com a administração antes de efetuar pagamentos.</Text></View>
      </ScrollView>}
      {tab === 'Feed' && <FlatList
        style={styles.page}
        data={visibleFeedPosts}
        keyExtractor={item => String(item.id)}
        extraData={{ profiles, postReactions }}
        renderItem={({ item }) => {
          const profile = profiles[item.author_id] || {};
          return <View style={styles.post}>
            <View style={styles.postHead}>
              {profile.avatar_url ? <Image source={{ uri: profile.avatar_url }} style={styles.avatar}/> : <View style={styles.avatar}><Text style={styles.avatarText}>{(profile.display_name || profile.username || 'K').slice(0,1).toUpperCase()}</Text></View>}
              <View style={{ flex: 1 }}>
                <Pressable onPress={() => item.origin === 'medlink' ? openMedlinkApp() : openPublicProfile(item.author_id)} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start' }}>
                  <Text style={styles.author}>{profile.display_name || profile.username || 'Membro KONECTA'}</Text>
                  {profile.is_verified === true ? <VerifiedBadge size={15}/> : null}
                </Pressable>
                <Text style={styles.date}>{item.created_at ? new Date(item.created_at).toLocaleString() : ''}</Text>
              </View>
              <Pressable onPress={() => setPostOptionsPost(item)} hitSlop={10} accessibilityRole="button" accessibilityLabel="Opções da publicação"><MoreHorizontal size={21} color={COLORS.muted}/></Pressable>
            </View>
            {item.body ? <ExpandablePostText text={item.body} style={styles.postBody} onPress={() => item.origin === 'medlink' ? openMedlinkApp() : loadPostComments(item.id, { post: item })}/> : null}
            {item.is_product ? <View style={{ marginTop: 8, marginBottom: 5, padding: 10, borderRadius: 10, backgroundColor: '#EAF3FF', borderWidth: 1, borderColor: '#D8E7FA' }}>
              <Text style={{ fontSize: 10, fontWeight: '900', color: COLORS.primary, letterSpacing: .5 }}>PRODUTO À VENDA</Text>
              <Text style={{ fontSize: 17, fontWeight: '900', color: COLORS.navy, marginTop: 2 }}>{Number(item.product_price || 0).toLocaleString('pt-AO')} Kz</Text>
              {item.product_phone ? <Text style={{ fontSize: 12, color: COLORS.primaryDark, marginTop: 3 }}>Contacto: {item.product_phone}</Text> : null}
            </View> : null}
            {item.image_url ? <Pressable onPress={() => loadPostComments(item.id, { post: item })} style={{ marginHorizontal: -16 }}>
              <Image source={{ uri: item.image_url }} style={[styles.feedImage, { borderRadius: 0 }]} resizeMode="cover"/>
            </Pressable> : null}
            {item.video_url ? <View style={{ marginHorizontal: -16 }}><NativeVideoPlayer uri={item.video_url}/></View> : null}
            {item.music_track ? <Pressable onPress={() => openMusicTrack(item.music_track, { startMs: item.music_start_ms || 0, endMs: item.music_end_ms || null, volume: item.music_volume ?? 1 })} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, borderTopWidth: 1, borderBottomWidth: 1, borderColor: COLORS.line, marginTop: 8, marginBottom: 2 }}>
              {item.music_track.cover_url ? <Image source={{ uri: item.music_track.cover_url }} style={{ width: 42, height: 42, borderRadius: 8 }}/> : <View style={{ width: 42, height: 42, borderRadius: 8, backgroundColor: COLORS.primarySoft, alignItems: 'center', justifyContent: 'center' }}><Music2 size={20} color={COLORS.primary}/></View>}
              <View style={{ flex: 1 }}><Text style={{ fontSize: 12, fontWeight: '800', color: COLORS.navy }}>{item.music_track.title || 'Faixa musical'}</Text><Text style={{ fontSize: 11, color: COLORS.muted }}>{item.music_track.artist || 'Biblioteca KONECTA'} · Música da publicação</Text></View>
              <View style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' }}><Play size={15} color={COLORS.white} fill={COLORS.white}/></View>
            </Pressable> : null}
            {item.origin === 'medlink' ? <Pressable onPress={openMedlinkApp} style={{borderTopWidth:1,borderColor:COLORS.line,marginTop:9,paddingTop:10,flexDirection:'row',alignItems:'center',gap:7}}><MessageCircle size={16} color={COLORS.primary}/><Text style={{fontSize:12,color:COLORS.primary,fontWeight:'800'}}>Abrir no MEDLINK · {Number(item.comments_count || 0)} comentários</Text></Pressable> : <View style={styles.postActions}>
              <Pressable onPress={() => togglePostLike(item.id)} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Heart size={19} color={postReactions[item.id]?.liked ? COLORS.danger : COLORS.muted} fill={postReactions[item.id]?.liked ? COLORS.danger : 'none'}/>
                <Text style={styles.postActionText}>Curtir · {postReactions[item.id]?.count || 0}</Text>
              </Pressable>
              <Pressable onPress={() => item.origin === 'medlink' ? openMedlinkApp() : loadPostComments(item.id)}><Text style={styles.postActionText}>Comentar · {Number(item.comments_count || 0)}</Text></Pressable>
              <Pressable onPress={() => openInternalShare({ type: 'post', id: item.id, title: (item.body || 'Publicação KONECTA').slice(0,80) })}><Text style={styles.postActionText}>Partilhar</Text></Pressable>
            </View>}
          </View>;
        }}
        ListHeaderComponent={<View style={styles.feedHeader}><Text style={styles.sectionTitle}>Feed</Text><Pressable onPress={() => loadFeed(true)}><Text style={styles.refresh}>Atualizar</Text></Pressable></View>}
        ListEmptyComponent={loading ? <ActivityIndicator color={COLORS.navy} style={{ marginTop: 24 }}/> : <Text style={styles.empty}>Ainda não há publicações disponíveis.</Text>}
        ListFooterComponent={feedLoadingMore ? <ActivityIndicator color={COLORS.primary} style={{ paddingVertical: 18 }}/> : <View style={{ height: 24 }}/>}
        onScroll={handleMainScroll}
        scrollEventThrottle={16}
        onEndReached={loadNextFeed}
        onEndReachedThreshold={0.55}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={() => loadFeed(true)}/>}
        contentContainerStyle={{ paddingBottom: 24, flexGrow: 1 }}
        initialNumToRender={5}
        maxToRenderPerBatch={5}
        updateCellsBatchingPeriod={50}
        windowSize={7}
        removeClippedSubviews={Platform.OS === 'android'}
      />}
      {tab === 'Comentários' && <Modal visible={true} animationType="slide" onRequestClose={() => { setTab(postCommentsReturnTab || 'Início'); setExpandedPostId(null); setCommentReplyTo(null); setCommentDraft(''); }}><KeyboardAvoidingView style={[styles.page,{flex:1}]} behavior={Platform.OS === 'ios' ? 'padding' : 'height'} keyboardVerticalOffset={Platform.OS === 'ios' ? 8 : 0}>
        <View style={styles.feedHeader}>
          <Pressable onPress={() => { setTab(postCommentsReturnTab || 'Início'); setExpandedPostId(null); setCommentReplyTo(null); setCommentDraft(''); }} style={{flexDirection:'row',alignItems:'center'}}><ChevronLeft size={18} color={COLORS.primary}/><Text style={styles.refresh}>Voltar ao feed</Text></Pressable>
          <Text style={styles.sectionTitle}>Publicação</Text>
        </View>
        {(() => {
          const post = posts.find(item => item.id === expandedPostId) || expandedPostSnapshot;
          const profile = post ? profiles[post.author_id] || {} : {};
          return post ? <View style={styles.post}>
            <Pressable onPress={()=>openPublicProfile(post.author_id)}><Text style={styles.author}>{profile.display_name || profile.username || 'Membro KONECTA'}</Text></Pressable>
            <Text style={styles.date}>{post.created_at ? new Date(post.created_at).toLocaleString() : ''}</Text>
            {post.body ? <LinkifiedText style={styles.postBody}>{post.body}</LinkifiedText> : null}
            {post.image_url ? <Image source={{uri:post.image_url}} style={styles.feedImage} resizeMode="contain"/> : null}
            {post.video_url ? <NativeVideoPlayer uri={post.video_url}/> : null}
            <Pressable onPress={() => togglePostLike(post.id)} style={{paddingVertical:12}}>
              <View style={{flexDirection:'row',alignItems:'center',gap:6}}><Heart size={19} color={postReactions[post.id]?.liked?COLORS.danger:COLORS.muted} fill={postReactions[post.id]?.liked?COLORS.danger:'none'}/><Text style={styles.postActionText}>{postReactions[post.id]?.count || 0} Curtir</Text></View>
            </Pressable>
          </View> : <Text style={styles.empty}>Esta publicação já não está disponível.</Text>;
        })()}
        <Text style={styles.commentsTitle}>Comentários e respostas</Text>
        <FlatList
          style={{flex:1,minHeight:0}}
          data={postComments.filter(comment=>!comment.parent_comment_id||!postComments.some(parent=>parent.id===comment.parent_comment_id))}
          keyExtractor={comment=>String(comment.id)}
          contentContainerStyle={{paddingBottom:18,flexGrow:postComments.length===0?1:0}}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode={Platform.OS==='ios'?'interactive':'on-drag'}
          ListEmptyComponent={<Text style={styles.empty}>Ainda não há comentários. Sê o primeiro a comentar.</Text>}
          renderItem={({item:comment})=>{
            const replies=postComments.filter(reply=>reply.parent_comment_id===comment.id);const expanded=!!expandedCommentThreads[comment.id];
            return <View style={styles.commentItem}><Pressable onPress={()=>openPublicProfile(comment.author_id)} style={{flexDirection:'row',alignItems:'center',gap:5,alignSelf:'flex-start'}}><Text style={[styles.author,{fontSize:12}]}>{comment.profiles?.display_name||comment.profiles?.username||'Membro KONECTA'}</Text>{comment.profiles?.is_verified===true?<VerifiedBadge size={13}/>:null}</Pressable><LinkifiedText style={styles.commentText}>{comment.body}</LinkifiedText>{comment.sticker?.image_url?<Image source={{uri:comment.sticker.image_url}} style={{width:112,height:112,resizeMode:'contain',marginTop:7}}/>:null}
              <View style={{flexDirection:'row',gap:18,marginTop:7,alignItems:'center'}}><Pressable onPress={()=>{setCommentReplyTo(comment);setCommentDraft('');}}><Text style={styles.refresh}>Responder</Text></Pressable><Pressable onPress={()=>setExpandedCommentThreads(current=>({...current,[comment.id]:!current[comment.id]}))}><Text style={styles.refresh}>{expanded?'Ocultar respostas':'Ver respostas'} · {replies.length}</Text></Pressable></View>
              {expanded?replies.map(reply=><View key={reply.id} style={{marginLeft:24,marginTop:10,paddingLeft:10,borderLeftWidth:2,borderLeftColor:COLORS.primarySoft}}><Pressable onPress={()=>openPublicProfile(reply.author_id)} style={{flexDirection:'row',alignItems:'center',gap:5,alignSelf:'flex-start'}}><Text style={[styles.author,{fontSize:12}]}>{reply.profiles?.display_name||reply.profiles?.username||'Membro KONECTA'}</Text>{reply.profiles?.is_verified===true?<VerifiedBadge size={13}/>:null}</Pressable><LinkifiedText style={styles.commentText}>{reply.body}</LinkifiedText>{reply.sticker?.image_url?<Image source={{uri:reply.sticker.image_url}} style={{width:90,height:90,resizeMode:'contain',marginTop:5}}/>:null}<Pressable onPress={()=>{setCommentReplyTo(comment);setCommentDraft('');}}><Text style={styles.refresh}>Responder</Text></Pressable></View>):null}
              <Text style={styles.date}>{comment.created_at?new Date(comment.created_at).toLocaleString():''}</Text></View>;
          }}
        />
        <View style={styles.commentComposer}><Pressable onPress={openCommentStickerPicker} style={{width:42,height:42,borderRadius:21,backgroundColor:COLORS.primarySoft,alignItems:'center',justifyContent:'center'}} accessibilityRole="button" accessibilityLabel="Abrir loja de stickers"><Text style={{fontSize:21}}>☺</Text></Pressable><View style={{flex:1}}>{commentReplyTo?<View style={{flexDirection:'row',justifyContent:'space-between',paddingBottom:4}}><Text style={styles.date}>A responder a {commentReplyTo.profiles?.display_name||'este comentário'}</Text><Pressable onPress={()=>setCommentReplyTo(null)}><Text style={styles.refresh}>Cancelar</Text></Pressable></View>:null}{selectedCommentSticker?<View style={{flexDirection:'row',alignItems:'center',gap:8,marginBottom:6}}><Image source={{uri:selectedCommentSticker.image_url}} style={{width:48,height:48,resizeMode:'contain'}}/><Pressable onPress={()=>setSelectedCommentSticker(null)}><Text style={{color:COLORS.danger,fontWeight:'900'}}>Remover</Text></Pressable></View>:null}<TextInput style={[styles.input,styles.commentInput]} value={commentDraft} onChangeText={setCommentDraft} placeholder={commentReplyTo?'Escreve uma resposta…':'Escreve um comentário…'} placeholderTextColor={COLORS.muted}/></View><Pressable style={styles.sendButton} onPress={publishComment}><Text style={styles.sendButtonText}>Enviar</Text></Pressable></View>
      </KeyboardAvoidingView></Modal>}
      {tab === 'Respostas' && <KeyboardAvoidingView style={[styles.page,{flex:1}]} behavior={Platform.OS==='ios'?'padding':'height'} keyboardVerticalOffset={Platform.OS==='ios'?8:0}>
        <View style={styles.feedHeader}>
          <Pressable onPress={()=>{setTab('Comentários');setSelectedCommentThread(null);setCommentReplyTo(null);}} style={{flexDirection:'row',alignItems:'center'}}><ChevronLeft size={18} color={COLORS.primary}/><Text style={styles.refresh}>Voltar à publicação</Text></Pressable>
          <Text style={styles.sectionTitle}>Respostas</Text>
        </View>
        {selectedCommentThread ? <>
          <View style={[styles.commentItem,{paddingVertical:14,borderBottomWidth:1,borderBottomColor:COLORS.primarySoft}]}>
            <Pressable onPress={()=>openPublicProfile(selectedCommentThread.author_id)} style={{flexDirection:'row',alignItems:'center',gap:5,alignSelf:'flex-start'}}><Text style={[styles.author,{fontSize:13}]}>{selectedCommentThread.profiles?.display_name||selectedCommentThread.profiles?.username||'Membro KONECTA'}</Text>{selectedCommentThread.profiles?.is_verified===true?<VerifiedBadge size={14}/>:null}</Pressable>
            <LinkifiedText style={styles.commentText}>{selectedCommentThread.body}</LinkifiedText>{selectedCommentThread.sticker?.image_url?<Image source={{uri:selectedCommentThread.sticker.image_url}} style={{width:112,height:112,resizeMode:'contain',marginTop:7}}/>:null}
            <Text style={styles.date}>{selectedCommentThread.created_at?new Date(selectedCommentThread.created_at).toLocaleString():''}</Text>
          </View>
          <Text style={styles.commentsTitle}>Conversa · {postComments.filter(reply=>reply.parent_comment_id===selectedCommentThread.id).length} respostas</Text>
          <FlatList
            style={{flex:1,minHeight:0}}
            data={postComments.filter(reply=>reply.parent_comment_id===selectedCommentThread.id)}
            keyExtractor={reply=>String(reply.id)}
            contentContainerStyle={{paddingBottom:18,flexGrow:postComments.every(reply=>reply.parent_comment_id!==selectedCommentThread.id)?1:0}}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode={Platform.OS==='ios'?'interactive':'on-drag'}
            ListEmptyComponent={<Text style={styles.empty}>Ainda não há respostas. Inicia a conversa.</Text>}
            renderItem={({item:reply})=><View style={{paddingVertical:12,borderBottomWidth:1,borderBottomColor:COLORS.line}}>
              <Pressable onPress={()=>openPublicProfile(reply.author_id)} style={{flexDirection:'row',alignItems:'center',gap:5,alignSelf:'flex-start'}}><Text style={[styles.author,{fontSize:12}]}>{reply.profiles?.display_name||reply.profiles?.username||'Membro KONECTA'}</Text>{reply.profiles?.is_verified===true?<VerifiedBadge size={13}/>:null}</Pressable>
              <LinkifiedText style={styles.commentText}>{reply.body}</LinkifiedText>{reply.sticker?.image_url?<Image source={{uri:reply.sticker.image_url}} style={{width:90,height:90,resizeMode:'contain',marginTop:5}}/>:null}
              <Text style={styles.date}>{reply.created_at?new Date(reply.created_at).toLocaleString():''}</Text>
              <Pressable onPress={()=>{setCommentReplyTo(selectedCommentThread);setCommentDraft('');}}><Text style={styles.refresh}>Responder nesta conversa</Text></Pressable>
            </View>}
          />
          <View style={styles.commentComposer}>
            <Pressable onPress={openCommentStickerPicker} style={{width:42,height:42,borderRadius:21,backgroundColor:COLORS.primarySoft,alignItems:'center',justifyContent:'center'}} accessibilityRole="button" accessibilityLabel="Abrir loja de stickers"><Text style={{fontSize:21}}>☺</Text></Pressable>
            <View style={{flex:1}}>
              <Text style={styles.date}>A responder a {selectedCommentThread.profiles?.display_name||'este comentário'}</Text>
              {selectedCommentSticker?<View style={{flexDirection:'row',alignItems:'center',gap:6,marginBottom:4}}><Text style={{fontSize:11,color:COLORS.primary,fontWeight:'800'}}>Sticker: {selectedCommentSticker.name}</Text><Pressable onPress={()=>setSelectedCommentSticker(null)}><Text style={{color:COLORS.danger}}>×</Text></Pressable></View>:null}
              <TextInput style={[styles.input,styles.commentInput]} value={commentDraft} onChangeText={setCommentDraft} placeholder="Escreve a tua resposta…" placeholderTextColor={COLORS.muted}/>
            </View>
            <Pressable style={styles.sendButton} onPress={publishComment}><Text style={styles.sendButtonText}>Enviar</Text></Pressable>
          </View>
        </> : <Text style={styles.empty}>Seleciona um comentário para ver a conversa.</Text>}
      </KeyboardAvoidingView>}
      {tab === 'Explorar' && <View style={[styles.page,{minHeight:0}]}>
        {exploreTabsVisible ? <Text style={styles.sectionTitle}>Explorar</Text> : null}

        {/* Separadores fixos: altura limitada e scroll apenas na horizontal. */}
        <ScrollView
          horizontal
          style={{height:44,flexGrow:0,flexShrink:0}}
          contentContainerStyle={{height:44,alignItems:'center',gap:8,paddingBottom:0}}
          showsHorizontalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {['Publicações','Vídeos','Pessoas','Comunidades','Projetos','Ideias','Organizações'].map(label=>(
            <Pressable
              key={label}
              onPress={()=>loadExploreCategory(label)}
              style={[
                styles.chatFilter,
                {height:36,paddingVertical:0,justifyContent:'center',flexShrink:0},
                exploreCategory===label&&styles.chatFilterActive
              ]}
            >
              <Text style={[styles.chatFilterText,exploreCategory===label&&{color:COLORS.white}]}>{label}</Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* Pesquisa permanece fixa entre os separadores e os resultados. */}
        {exploreTabsVisible ? <View style={[styles.searchRow,{height:52,flexGrow:0,flexShrink:0,marginTop:4,marginBottom:8}]}>
          <TextInput
            style={[styles.input,styles.searchInput,{height:44,minHeight:44,paddingVertical:0,marginBottom:0}]}
            value={exploreQuery}
            onChangeText={setExploreQuery}
            placeholder="Pesquisar nesta secção"
            placeholderTextColor={COLORS.muted}
            onSubmitEditing={()=>loadExploreCategory(exploreCategory)}
            returnKeyType="search"
          />
          <Pressable
            style={[styles.searchButton,{height:44,justifyContent:'center',alignItems:'center',marginBottom:0,paddingVertical:0}]}
            onPress={()=>loadExploreCategory(exploreCategory)}
          >
            <Text style={styles.searchButtonText}>Pesquisar</Text>
          </Pressable>
        </View> : null}
        {exploreCategory === 'Pessoas' ? <Pressable onPress={() => { const next = !peopleNearbyOnly; setPeopleNearbyOnly(next); void loadExploreCategory('Pessoas', exploreQuery, next); }} style={{alignSelf:'flex-start',paddingHorizontal:14,paddingVertical:9,borderRadius:20,backgroundColor:peopleNearbyOnly?COLORS.primary:COLORS.primarySoft,marginBottom:9}}><Text style={{fontSize:12,fontWeight:'800',color:peopleNearbyOnly?COLORS.white:COLORS.primaryDark}}>{peopleNearbyOnly ? '✓ Sugestões na tua localização' : 'Pessoas da tua região · opcional'}</Text></Pressable> : null}

        {/* Apenas esta área cresce e desloca-se verticalmente. */}
        <View style={{flex:1,minHeight:0}}>
          {peopleLoading ? (
            <View style={{flex:1,minHeight:0,alignItems:'center',justifyContent:'center'}}>
              <ActivityIndicator size="large" color={COLORS.navy}/>
            </View>
          ) : (
            <FlatList
              key={exploreCategory==='Vídeos'?'explore-videos':exploreCategory==='Publicações'?'explore-publications':'explore-list'}
              style={{flex:1,minHeight:0}}
              onScroll={event=>{
                const y=Math.max(0,event.nativeEvent.contentOffset.y||0);
                if(y<12){setExploreTabsVisible(true);}
                else if(y>exploreLastY.current+5){setExploreTabsVisible(false);}
                exploreLastY.current=y;
              }}
              scrollEventThrottle={16}
              onEndReached={loadMoreExplorePublications}
              onEndReachedThreshold={0.55}
              ListFooterComponent={exploreLoadingMore?<ActivityIndicator color={COLORS.primary} style={{paddingVertical:18}}/>:null}
              data={exploreItems}
              numColumns={1}
              keyExtractor={item=>String(item.id||item.user_id)}
              contentContainerStyle={{paddingBottom:24,flexGrow:exploreItems.length===0?1:0}}
              columnWrapperStyle={undefined}
              keyboardShouldPersistTaps="handled"
              ListEmptyComponent={<Text style={styles.empty}>Ainda não há resultados nesta secção.</Text>}
              renderItem={({item})=>(
                <Pressable
                  onPress={()=>{
                    if(item.kind==='Pessoa')openPublicProfile(item.user_id);
                    else if(item.kind==='Publicação' && item.video_url){const v=videos.find(x=>x.post_id===item.id);if(v)setSelectedVideo(v);else setSelectedVideo({id:item.id,post_id:item.id,author_id:item.author_id,video_url:item.video_url,caption:item.body,author:item.author||{}});setTab('Vídeos');}
                    else if(item.kind==='Publicação')loadPostComments(item.id,{post:item});
                    else if(item.kind==='Vídeo'){setSelectedVideo(item);setTab('Vídeos');}
                    else if(item.kind==='Comunidade'||item.kind==='Projeto'||item.kind==='Organização'){const kind=item.kind==='Comunidade'?'community':item.kind==='Projeto'?'project':'organization';setSelectedEntity({kind,id:item.id,returnTab:'Explorar'});setTab('Detalhes');}
                    else if(item.kind==='Ideia')Alert.alert(item.title||'Ideia',item.description||'Ideia partilhada na KONECTA.');
                  }}
                  style={exploreCategory==='Vídeos'||exploreCategory==='Publicações'?{flex:1,marginBottom:20,minWidth:0,marginHorizontal:0}:styles.personRow}
                >
                  {exploreCategory==='Vídeos'||exploreCategory==='Publicações'?(
                    <View style={{width:'100%',aspectRatio:0.92,backgroundColor:COLORS.primarySoft,overflow:'hidden',position:'relative',borderRadius:14,borderWidth:1,borderColor:COLORS.line}}>
                      {item.thumbnail_url||item.image_url?<Image source={{uri:item.thumbnail_url||item.image_url}} style={{width:'100%',height:'100%'}} resizeMode="cover"/>:<View style={{flex:1,alignItems:'center',justifyContent:'center',padding:8,backgroundColor:COLORS.surfaceSoft}}><Text numberOfLines={5} style={{fontSize:11,color:COLORS.navy}}>{item.body||item.title||'Publicação KONECTA'}</Text></View>}
                      {item.isVideo||item.kind==='Vídeo'?<View style={{position:'absolute',right:6,top:6,width:24,height:24,borderRadius:12,backgroundColor:'rgba(0,0,0,0.55)',alignItems:'center',justifyContent:'center'}}><Play size={12} color={COLORS.white} fill={COLORS.white}/></View>:null}
                      {exploreCategory==='Publicações'?<View style={{position:'absolute',left:0,right:0,bottom:0,backgroundColor:'rgba(0,0,0,0.48)',paddingHorizontal:5,paddingVertical:4,flexDirection:'row',justifyContent:'space-between'}}><Text style={{fontSize:10,color:COLORS.white}}>♥ {item.likes_count||0}</Text><Text style={{fontSize:10,color:COLORS.white}}>▢ {item.comments_count||0}</Text></View>:null}
                    </View>
                  ):(
                    <>
                      <View style={[styles.avatar,{backgroundColor:COLORS.primarySoft}]}>
                        {item.avatar_url||item.logo_url||item.cover_url||item.image_url||item.thumbnail_url
                          ? <Image source={{uri:item.avatar_url||item.logo_url||item.cover_url||item.image_url||item.thumbnail_url}} style={styles.avatar}/>
                          : <Text style={styles.avatarText}>{String(item.title||'K').slice(0,1).toUpperCase()}</Text>}
                      </View>
                      <View style={{flex:1,minWidth:0}}>
                        <Text style={styles.author} numberOfLines={1}>{item.title||'Conteúdo KONECTA'}</Text>
                        <Text style={styles.date} numberOfLines={2}>{item.subtitle||item.description||item.kind}</Text>
                      </View>
                      <ChevronRight size={18} color={COLORS.primary}/>
                    </>
                  )}
                </Pressable>
              )}
            />
          )}
        </View>
      </View>}
      {tab === 'Criar' && <ScrollView style={styles.createPage} contentContainerStyle={{paddingBottom:22}}>
        <View style={{flexDirection:'row',alignItems:'center',gap:12,marginBottom:12}}><Pressable onPress={()=>{setTab('Início');setDraft('');setPickedMedia(null);setPickedMusicTrack(null);}} style={{width:40,height:40,borderRadius:20,backgroundColor:COLORS.white,alignItems:'center',justifyContent:'center',borderWidth:1,borderColor:COLORS.primarySoft}} accessibilityRole="button" accessibilityLabel="Voltar"><ChevronLeft size={22} color={COLORS.navy}/></Pressable><Text style={styles.createTitle}>Criar publicação</Text></View>
        <View style={styles.createComposerBox}>
          <TextInput style={styles.createDraft} multiline value={draft} onChangeText={setDraft} placeholder="O que queres partilhar?" placeholderTextColor={COLORS.muted}/>
          {pickedMedia ? <View style={{marginTop:10,marginBottom:12,borderRadius:14,overflow:'hidden',backgroundColor:'#EAF0F8',borderWidth:1,borderColor:'#DCE6F2'}}>
            {pickedMedia.kind === 'video' ? <NativeVideoPlayer uri={pickedMedia.uri}/> : <Image source={{uri:pickedMedia.uri}} style={{width:'100%',height:260}} resizeMode="contain"/>}
            <Pressable onPress={() => setPickedMedia(null)} style={{padding:10,backgroundColor:'#F7FAFF'}}><Text style={styles.removeMedia}>Remover ficheiro ×</Text></Pressable>
          </View> : null}
          {pickedMusicTrack ? <View style={styles.createSelected}><View style={{flexDirection:'row',alignItems:'center',gap:6}}><Music2 size={16} color={COLORS.muted}/><Text style={styles.author}>{pickedMusicTrack.title}</Text></View><Text style={styles.date}>{pickedMusicTrack.artist || 'Artista KONECTA'} · {_formatMusicTime(musicTrimStartMs)}–{_formatMusicTime(musicTrimEndMs)}</Text><Pressable onPress={() => setPickedMusicTrack(null)}><Text style={styles.removeMedia}>Remover música ×</Text></Pressable></View> : null}
          <View style={styles.createChips}>
            <Pressable style={styles.createChip} onPress={() => chooseMedia('image')} disabled={publishing}><View style={{flexDirection:'row',alignItems:'center',gap:6}}><ImageIcon size={16} color={COLORS.primary}/><Text style={styles.createChipText}>Imagem</Text></View></Pressable>
            <Pressable style={styles.createChip} onPress={() => chooseMedia('video')} disabled={publishing}><View style={{flexDirection:'row',alignItems:'center',gap:6}}><Video size={16} color={COLORS.primary}/><Text style={styles.createChipText}>Vídeo</Text></View></Pressable>
            <Pressable style={styles.createChip} onPress={() => { setMusicSearch(''); setTab('Música'); }} disabled={publishing}><View style={{flexDirection:'row',alignItems:'center',gap:6}}><Music2 size={16} color={COLORS.primary}/><Text style={styles.createChipText}>Música</Text></View></Pressable>
          </View>
          <Pressable
            onPress={() => setShareToMedlink(value => !value)}
            disabled={publishing}
            style={{marginTop:12,padding:13,borderRadius:12,backgroundColor:shareToMedlink?'#EAF7F5':'#F4F8FF',borderWidth:1,borderColor:shareToMedlink?'#9ADDD2':'#D8E7FA',flexDirection:'row',alignItems:'center',gap:10}}
            accessibilityRole="checkbox"
            accessibilityState={{checked:shareToMedlink}}
          >
            <View style={{width:21,height:21,borderRadius:6,borderWidth:1.5,borderColor:shareToMedlink?'#0F9F83':'#9AA8BA',backgroundColor:shareToMedlink?'#0F9F83':COLORS.white,alignItems:'center',justifyContent:'center'}}>
              {shareToMedlink?<Check size={14} color={COLORS.white}/>:null}
            </View>
            <View style={{flex:1}}>
              <Text style={{fontSize:12,fontWeight:'800',color:COLORS.navy}}>Partilhar também no MEDLINK</Text>
              <Text style={{fontSize:10,color:COLORS.muted,marginTop:3,lineHeight:15}}>Apenas depois da aprovação e se a publicação e o perfil forem públicos.</Text>
            </View>
          </Pressable>
          {(pickedMedia?.kind === 'image' || pickedMedia?.kind === 'video') ? <View style={{marginTop:14,padding:12,borderRadius:12,backgroundColor:'#F4F8FF',borderWidth:1,borderColor:'#D8E7FA'}}>
            <Pressable onPress={()=>setIsProductPost(value=>!value)} style={{flexDirection:'row',alignItems:'center',gap:9,paddingVertical:5}} accessibilityRole="checkbox" accessibilityState={{checked:isProductPost}}>
              <View style={{width:21,height:21,borderRadius:6,borderWidth:1.5,borderColor:isProductPost?COLORS.primary:'#9AA8BA',backgroundColor:isProductPost?COLORS.primary:COLORS.white,alignItems:'center',justifyContent:'center'}}>{isProductPost?<Check size={14} color={COLORS.white}/>:null}</View>
              <Text style={{fontSize:13,fontWeight:'800',color:COLORS.navy}}>Este conteúdo é um produto à venda</Text>
            </Pressable>
            {isProductPost ? <><Text style={styles.fieldLabel}>Preço do produto (Kz)</Text><TextInput value={productPrice} onChangeText={setProductPrice} keyboardType="decimal-pad" placeholder="Ex.: 15000" placeholderTextColor={COLORS.muted} style={styles.input}/><Text style={styles.fieldLabel}>Número de telemóvel (opcional)</Text><TextInput value={productPhone} onChangeText={setProductPhone} keyboardType="phone-pad" placeholder="Ex.: +244 9xx xxx xxx" placeholderTextColor={COLORS.muted} style={styles.input}/><Text style={styles.fieldLabel}>Link do produto (opcional)</Text><TextInput value={productUrl} onChangeText={setProductUrl} autoCapitalize="none" keyboardType="url" placeholder="https://loja.ao/produto" placeholderTextColor={COLORS.muted} style={styles.input}/><Text style={{fontSize:10,color:COLORS.muted}}>Adiciona um link para o catálogo, loja ou página do produto.</Text></>:null}
          </View> : null}
        </View>
        <Pressable style={[styles.createPublishButton,(publishing || (!draft.trim() && !pickedMedia && !pickedMusicTrack)) && {opacity:0.5}]} onPress={publishPost} disabled={publishing || (!draft.trim() && !pickedMedia && !pickedMusicTrack)}><Text style={styles.createPublishText}>{publishing ? 'A publicar…' : 'Publicar'}</Text></Pressable>
      </ScrollView>}
      {tab === 'Processando' && <View style={styles.processingPage}>
        <View style={styles.processingCircle}><ActivityIndicator size="large" color={COLORS.primary}/><Text style={styles.processingPercent}>{uploadProgress>0?uploadProgress+'%':'…'}</Text></View>
        <Text style={styles.processingTitle}>A processar...</Text>
        <Text style={styles.processingCopy}>A preparar e enviar a tua publicação para a comunidade.</Text>
        <View style={styles.processingNotice}><ShieldCheck size={25} color={COLORS.primary}/><View style={{flex:1}}><Text style={styles.processingNoticeTitle}>O teu conteúdo está em moderação</Text><Text style={styles.processingCopy}>A publicação ficará visível para todos depois de ser aprovada pela equipa KONECTA.</Text></View></View>
      </View>}
      {tab === 'Mensagens' && <KeyboardAvoidingView style={[styles.page,{flex:1}]} behavior={Platform.OS==='ios'?'padding':'height'} keyboardVerticalOffset={Platform.OS==='ios'?8:0}>
        {activeConversation ? <>
          <View style={{flexDirection:'row',alignItems:'center',gap:9,paddingBottom:12,borderBottomWidth:1,borderBottomColor:COLORS.primarySoft}}>
            <Pressable onPress={() => { setActiveConversation(null); setConversationMenuOpen(false); }} style={styles.chatCircle}><ChevronLeft size={22} color={COLORS.text}/></Pressable>
            <View style={styles.chatAvatar}>{activeConversation.person?.avatar_url ? <Image source={{uri:activeConversation.person.avatar_url}} style={styles.chatAvatarImage}/> : <Text style={styles.chatAvatarInitial}>{(activeConversation.person?.display_name || activeConversation.person?.username || 'K').slice(0,1).toUpperCase()}</Text>}</View>
            <View style={{flex:1}}><View style={{flexDirection:'row',alignItems:'center',gap:5}}><Text style={styles.chatName}>{activeConversation.person?.display_name || activeConversation.person?.username || 'Membro KONECTA'}</Text>{activeConversation.person?.is_verified===true?<VerifiedBadge size={15}/>:null}</View><Text style={styles.chatHandle}>@{activeConversation.person?.username || 'konecta'}</Text></View>
            <Pressable style={styles.chatCircle} onPress={() => DeviceEventEmitter.emit('konecta:start-voice-call', { targetUserId: activeConversation.otherId || activeConversation.person?.user_id, targetUser: activeConversation.person, conversationId: activeConversation.id })}><Phone size={19} color={COLORS.text}/></Pressable>
            <Pressable style={styles.chatCircle} onPress={() => DeviceEventEmitter.emit('konecta:start-video-call', { targetUserId: activeConversation.otherId || activeConversation.person?.user_id, targetUser: activeConversation.person, conversationId: activeConversation.id })}><Video size={19} color={COLORS.text}/></Pressable>
            <Pressable style={styles.chatCircle} onPress={() => setConversationMenuOpen(value => !value)}><MoreHorizontal size={21} color={COLORS.text}/></Pressable>
          </View>
          {conversationMenuOpen ? <View style={styles.chatMenu}>
            <Pressable style={[styles.chatMenuItem,{flexDirection:'row',alignItems:'center',gap:9}]} onPress={() => { setConversationMenuOpen(false); setTab('Histórico de chamadas'); loadCallHistory(); }}><Timer size={17} color={COLORS.muted}/><Text style={styles.chatMenuText}>Histórico de chamadas</Text></Pressable>
            <Pressable style={styles.chatMenuItem} onPress={() => { setConversationMenuOpen(false); const target=activeConversation.otherId||activeConversation.person?.user_id; if(target)openPublicProfile(target); }}><View style={{flexDirection:'row',alignItems:'center',gap:9}}><UserRound size={17} color={COLORS.muted}/><Text style={styles.chatMenuText}>Ver perfil</Text></View></Pressable>
            <Pressable style={styles.chatMenuItem} onPress={() => { setConversationMenuOpen(false); Alert.alert('Limpar conversa', 'Queres apagar permanentemente todas as mensagens desta conversa?', [{text:'Cancelar',style:'cancel'},{text:'Apagar',style:'destructive',onPress:async()=>{const {error}=await supabase.from('messages').delete().eq('conversation_id',activeConversation.id);if(error)Alert.alert('Mensagens',error.message);else{setMessages([]);await loadConversations();}}}]); }}><View style={{flexDirection:'row',alignItems:'center',gap:9}}><Trash2 size={17} color={COLORS.danger}/><Text style={[styles.chatMenuText,{color:COLORS.danger}]}>Limpar conversa</Text></View></Pressable>
          </View> : null}
          {messagesLoading ? <ActivityIndicator color={COLORS.navy}/> : <FlatList style={{flex:1}} data={messages} keyExtractor={m => String(m.id)} contentContainerStyle={{paddingVertical:12,flexGrow:1}} ListHeaderComponent={<View style={styles.chatToday}><Text style={styles.chatTodayText}>Hoje</Text></View>} ListEmptyComponent={<Text style={styles.empty}>Ainda não há mensagens. Envia a primeira.</Text>} renderItem={({item}) => <View style={[styles.bubble, item.sender_id === session.user.id ? styles.myBubble : styles.theirBubble]}>{item.media_metadata?.shared_content ? <Pressable onPress={()=>DeviceEventEmitter.emit('konecta:open-internal-link',item.media_metadata.shared_content.url)} style={{marginBottom:7,padding:11,borderRadius:12,backgroundColor:item.sender_id===session.user.id?'rgba(255,255,255,0.16)':'#EAF3FF',minWidth:185}}><Text style={{fontSize:9,fontWeight:'900',color:item.sender_id===session.user.id?'#FFFFFF':COLORS.primary,letterSpacing:.6}}>CONTEÚDO PARTILHADO</Text><Text numberOfLines={2} style={{fontSize:13,fontWeight:'900',color:item.sender_id===session.user.id?'#FFFFFF':COLORS.navy,marginTop:4}}>{item.media_metadata.shared_content.title||'Abrir conteúdo KONECTA'}</Text><Text style={{fontSize:10,fontWeight:'800',color:item.sender_id===session.user.id?'#DCEBFF':COLORS.primary,marginTop:7}}>Ver conteúdo  ›</Text></Pressable> : (item.media_metadata?.is_sticker ? null : <Text style={[styles.bubbleText,item.sender_id === session.user.id && {color:COLORS.white}]}>{item.body || (item.attachment_url ? 'Anexo' : '')}</Text>)}{item.attachment_url && ['image','sticker'].includes(item.message_type) ? <Pressable onPress={() => setMessageImageViewer(item.attachment_url)} accessibilityRole="button" accessibilityLabel="Abrir imagem em ecrã inteiro"><Image source={{uri:item.attachment_url}} style={styles.messageImage} resizeMode="cover"/></Pressable> : null}{item.attachment_url && item.message_type === 'video' ? <NativeVideoPlayer uri={item.attachment_url}/> : null}{item.attachment_url && item.message_type === 'audio' ? <Pressable onPress={() => playMessageAudio(item)} style={{flexDirection:'row',alignItems:'center',gap:9,marginTop:8,paddingVertical:10,paddingHorizontal:12,borderRadius:18,backgroundColor:item.sender_id===session.user.id?'rgba(255,255,255,0.16)':COLORS.primarySoft}}><Play size={17} color={item.sender_id===session.user.id?COLORS.white:COLORS.primary}/><Text style={{fontSize:13,fontWeight:'700',color:item.sender_id===session.user.id?COLORS.white:COLORS.navy}}>{messageAudioPlayingId===item.id&&messageAudioStatus.playing?'A reproduzir áudio':'Ouvir mensagem de voz'}</Text></Pressable> : null}<Text style={[styles.bubbleTime,item.sender_id === session.user.id && {color:COLORS.primarySoft}]}>{item.created_at ? new Date(item.created_at).toLocaleTimeString() : ''}</Text></View>}/>}
          {peerTyping ? <Text style={{fontSize:11,color:COLORS.muted,fontStyle:'italic',paddingHorizontal:12,paddingBottom:4}}>{activeConversation.person?.display_name || activeConversation.person?.username || 'A pessoa'} está a escrever…</Text> : null}
          <View style={{paddingVertical:8}}>
            {messageRecorderState.isRecording ? <Text style={[styles.removeMedia,{color:COLORS.danger,marginBottom:5}]}>● A gravar mensagem de voz… toca no microfone para terminar</Text> : null}
            {messageMedia ? <View style={{marginBottom:10,padding:10,borderRadius:16,backgroundColor:COLORS.surface,borderWidth:1,borderColor:COLORS.border}}><View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginBottom:8}}><Text style={{fontSize:12,fontWeight:'800',color:COLORS.navy}}>Pré-visualização do anexo</Text><Pressable onPress={() => setMessageMedia(null)}><Text style={styles.removeMedia}>Remover ×</Text></Pressable></View><NativeMessageMediaPreview media={messageMedia}/><Text numberOfLines={1} style={[styles.date,{marginTop:7}]}>{messageMedia.fileName||'Ficheiro seleccionado'}</Text></View> : null}
            <View style={styles.chatComposer}>
              <View style={styles.chatInputBox}>
                <Pressable onPress={() => chooseMessageMedia('image')} style={styles.chatTool}><ImageIcon size={20} color={COLORS.text}/></Pressable>
                <Pressable onPress={() => setTab('Stickers')} style={styles.chatTool} accessibilityRole="button" accessibilityLabel="Abrir stickers"><Text style={{fontSize:19}}>😊</Text></Pressable>
                <TextInput style={styles.chatTextInput} value={messageDraft} onChangeText={handleMessageDraftChange} placeholder="Escreve uma mensagem..." placeholderTextColor={COLORS.muted}/>
                <Pressable onPress={toggleMessageRecording} style={styles.chatTool} accessibilityRole="button" accessibilityLabel={messageRecorderState.isRecording?'Parar gravação':'Gravar mensagem de voz'}><Mic size={19} color={messageRecorderState.isRecording?COLORS.danger:COLORS.text}/></Pressable>
              </View>
              <Pressable style={[styles.chatSendButton,messageSending&&{opacity:.55}]} disabled={messageSending || (!messageDraft.trim() && !messageMedia)} onPress={sendNativeMessage} accessibilityRole="button" accessibilityLabel="Enviar mensagem"><Send size={19} color={COLORS.white}/></Pressable>
            </View>
          </View>
        </> : <>
          <View style={[styles.feedHeader,{alignItems:'center',gap:10}]}>
            <Pressable onPress={() => setTab('Início')} accessibilityRole="button" accessibilityLabel="Voltar ao início" style={{width:38,height:38,borderRadius:19,backgroundColor:COLORS.primarySoft,alignItems:'center',justifyContent:'center'}}>
              <ChevronLeft size={21} color={COLORS.primary}/>
            </Pressable>
            <Text style={[styles.sectionTitle,{flex:1}]}>Mensagens</Text>
            <Pressable onPress={loadConversations} accessibilityRole="button" accessibilityLabel="Atualizar conversas"><Text style={styles.refresh}>Atualizar</Text></Pressable>
          </View>
          <TextInput style={{marginTop:10,marginBottom:8,backgroundColor:COLORS.surfaceSoft,borderRadius:28,paddingHorizontal:18,paddingVertical:13,color:COLORS.navy}} value={conversationSearch} onChangeText={setConversationSearch} placeholder="Pesquisar conversa" placeholderTextColor={COLORS.muted}/>
          <Pressable onPress={() => setTab('KONECTA AI')} style={{flexDirection:'row',alignItems:'center',gap:12,paddingVertical:13,borderBottomWidth:1,borderBottomColor:COLORS.surfaceSoft}}>
            <View style={{width:52,height:52,borderRadius:26,backgroundColor:COLORS.primary,alignItems:'center',justifyContent:'center'}}><Text style={{fontSize:23,fontWeight:'900',color:COLORS.white}}>K</Text><Sparkles size={11} color={COLORS.warning}/></View>
            <View style={{flex:1}}><Text style={{fontSize:16,fontWeight:'800',color:COLORS.navy}}>KONECTA AI <Text style={{fontSize:11,color:COLORS.primary}}>AI</Text></Text><Text style={{fontSize:13,color:COLORS.muted,marginTop:3}}>Pergunta-me qualquer coisa</Text></View><Text style={{fontSize:12,color:COLORS.muted}}>Abrir</Text>
          </Pressable>
          <FlatList data={conversations.filter(c => ((c.person?.display_name || '')+' '+(c.person?.username || '')+' '+(c.lastText || '')).toLowerCase().includes(conversationSearch.trim().toLowerCase()))} keyExtractor={c => c.id} contentContainerStyle={{paddingBottom:24}} ListEmptyComponent={<Text style={styles.empty}>Ainda não tens conversas correspondentes. Inicia uma conversa em Explorar.</Text>} renderItem={({item}) => <Pressable onPress={() => loadMessages(item)} style={[styles.personRow,{paddingVertical:15,borderBottomWidth:1,borderBottomColor:COLORS.surfaceSoft}]}><View style={{width:54,height:54,borderRadius:27,backgroundColor:COLORS.primarySoft,alignItems:'center',justifyContent:'center',overflow:'hidden'}}>{item.person?.avatar_url ? <Image source={{uri:item.person.avatar_url}} style={{width:54,height:54,borderRadius:27}}/> : <Text style={{fontSize:20,fontWeight:'800',color:COLORS.primary}}>{(item.person?.display_name || item.person?.username || 'K').slice(0,1).toUpperCase()}</Text>}</View><View style={{flex:1}}><Pressable onPress={()=>openPublicProfile(item.person?.user_id||item.person?.id)} style={{flexDirection:'row',alignItems:'center',gap:5,alignSelf:'flex-start'}}><Text style={{fontSize:16,fontWeight:'700',color:COLORS.navy}}>{item.person?.display_name || item.person?.username || 'Membro KONECTA'}</Text>{item.person?.is_verified===true?<VerifiedBadge size={15}/>:null}</Pressable><Text style={{fontSize:13,color:COLORS.muted,marginTop:3}} numberOfLines={1}>{item.lastText}</Text></View><Text style={{fontSize:11,color:COLORS.muted}}>{item.lastAt ? new Date(item.lastAt).toLocaleDateString() : ''}</Text></Pressable>}/>
        </>}
      </KeyboardAvoidingView>}
      <Modal visible={!!messageImageViewer} animationType="fade" presentationStyle="fullScreen" statusBarTranslucent onRequestClose={() => setMessageImageViewer(null)}>
        <View style={{flex:1,backgroundColor:'#05070B',justifyContent:'center',alignItems:'center'}}>
          {messageImageViewer ? <Image source={{uri:messageImageViewer}} style={{width:'100%',height:'100%'}} resizeMode="contain"/> : null}
          <Pressable onPress={() => setMessageImageViewer(null)} accessibilityRole="button" accessibilityLabel="Fechar imagem" style={{position:'absolute',top:Platform.OS==='android'?34:54,right:18,width:42,height:42,borderRadius:21,backgroundColor:'rgba(12,20,34,0.76)',alignItems:'center',justifyContent:'center',borderWidth:1,borderColor:'rgba(255,255,255,0.24)'}}>
            <X size={22} color="#FFFFFF"/>
          </Pressable>
        </View>
      </Modal>
      {tab === 'Histórico de chamadas' && <View style={styles.page}>
        <View style={styles.feedHeader}><Pressable onPress={() => {setTab('Mensagens');setActiveConversation(null);}} style={{flexDirection:'row',alignItems:'center'}}><ChevronLeft size={18} color={COLORS.primary}/><Text style={styles.refresh}>Mensagens</Text></Pressable><Text style={styles.sectionTitle}>Histórico de chamadas</Text><Pressable onPress={loadCallHistory}><RefreshCw size={17} color={COLORS.primary}/></Pressable></View>
        <View style={{height:44,flexDirection:'row',alignItems:'center',gap:10,backgroundColor:COLORS.white,borderWidth:1,borderColor:COLORS.border,borderRadius:12,paddingHorizontal:12,marginBottom:10}}>
          <Search size={17} color={COLORS.muted}/>
          <TextInput style={{flex:1,paddingVertical:0,color:COLORS.text}} placeholder="Pesquisar chamada" placeholderTextColor={COLORS.muted} onChangeText={setConversationSearch} value={conversationSearch}/>
        </View>
        <ChipRow items={['Todas','Perdidas','Recebidas','Feitas']} value={callHistoryFilter} onChange={setCallHistoryFilter}/>
        {callHistoryLoading ? <ActivityIndicator color={COLORS.navy}/> : <FlatList data={callHistory.filter(call => {
          const missed = call.status === 'missed';
          const incoming = call.caller_id !== session?.user?.id;
          const matchesFilter = callHistoryFilter==='Todas' || (callHistoryFilter==='Perdidas'&&missed) || (callHistoryFilter==='Recebidas'&&incoming) || (callHistoryFilter==='Feitas'&&!incoming);
          const name = call.peer?.display_name || call.peer?.username || '';
          return matchesFilter && name.toLowerCase().includes(conversationSearch.toLowerCase());
        })} keyExtractor={item => item.id} contentContainerStyle={{paddingBottom:16}} ListEmptyComponent={<Text style={styles.empty}>Ainda não existem chamadas neste histórico.</Text>} renderItem={({item}) => {
          const peer=item.peer || {};
          return <CallHistoryItem call={item} userId={session?.user?.id} peerName={peer.display_name || peer.username || 'Membro KONECTA'} peerAvatar={peer.avatar_url}
            onCall={() => DeviceEventEmitter.emit(item.call_type==='video'?'konecta:start-video-call':'konecta:start-voice-call',{targetUserId:item.peerId,targetUser:peer})}/>;
        }}/>}
      </View>}
      {tab === 'Eventos' && <View style={styles.page}>
        <View style={styles.feedHeader}><Text style={styles.sectionTitle}>Eventos</Text><Pressable onPress={loadEvents}><Text style={styles.refresh}>Atualizar</Text></Pressable></View>
        <Text style={styles.date}>Agenda da comunidade KONECTA</Text>
        <TextInput style={styles.input} value={eventSearch} onChangeText={setEventSearch} placeholder="Pesquisar título, local ou tema" placeholderTextColor={COLORS.muted}/>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:8,paddingVertical:8}}>
          {['Todos','Futuros','Os meus'].map(scope => <Pressable key={scope} onPress={() => setEventScope(scope)} style={[styles.chatFilter,eventScope===scope&&styles.chatFilterActive]}><Text style={[styles.chatFilterText,eventScope===scope&&{color:COLORS.white}]}>{scope}</Text></Pressable>)}
        </ScrollView>
        <Action title={showCreateEvent ? 'Fechar formulário' : 'Criar evento'} secondary onPress={() => setShowCreateEvent(value => !value)} />
        {showCreateEvent ? <View style={styles.createCommunityBox}><Text style={styles.commentsTitle}>Novo evento</Text>
          <TextInput style={styles.input} value={eventTitle} onChangeText={setEventTitle} placeholder="Título do evento" placeholderTextColor={COLORS.muted}/>
          <TextInput style={styles.input} value={eventDescription} onChangeText={setEventDescription} placeholder="Descrição" placeholderTextColor={COLORS.muted}/>
          <TextInput style={styles.input} value={eventStartsAt} onChangeText={setEventStartsAt} placeholder="Data/hora (AAAA-MM-DDTHH:mm)" placeholderTextColor={COLORS.muted}/>
          <TextInput style={styles.input} value={eventVenue} onChangeText={setEventVenue} placeholder="Local do evento" placeholderTextColor={COLORS.muted}/>
          <Pressable style={[styles.chatFilter,{alignSelf:'flex-start',marginBottom:10}]} onPress={()=>chooseEntityCover('events')} disabled={organizationMediaBusy}><Text style={styles.chatFilterText}>{eventCoverUrl?'Capa do evento selecionada':'＋ Escolher capa da galeria'}</Text></Pressable>
          {eventCoverUrl ? <Image source={{uri:eventCoverUrl}} style={{width:'100%',height:150,borderRadius:12,marginBottom:10}}/> : null}
          <Action title={eventBusy ? 'A criar…' : 'Publicar evento'} onPress={createEvent} disabled={eventBusy || !eventTitle.trim() || !eventStartsAt.trim()}/>
        </View> : null}
        {eventsLoading ? <ActivityIndicator color={COLORS.navy}/> : <ScrollView style={{flex:1}} contentContainerStyle={{paddingBottom:24}}>
          {events.filter(event => { const q=eventSearch.trim().toLowerCase(); const matches=!q || [event.title,event.venue,event.description,event.category].some(v=>String(v||'').toLowerCase().includes(q)); const future=event.starts_at && new Date(event.starts_at).getTime()>=Date.now() && event.status!=='cancelled'; const mine=event.organizer_id===session?.user?.id; return matches && (eventScope==='Todos' || (eventScope==='Futuros' && future) || (eventScope==='Os meus' && mine)); }).map(event => <View key={event.id} style={{backgroundColor:COLORS.white,borderRadius:16,padding:15,marginTop:12,borderWidth:1,borderColor:COLORS.line}}>
            <Text style={styles.author}>{event.title}</Text>            {event.cover_photo_url || event.image_url ? <Image source={{uri:event.cover_photo_url || event.image_url}} style={{width:'100%',height:145,borderRadius:12,marginBottom:10}}/> : null}
            <Text style={styles.author}>{event.title}</Text>
            <Text style={styles.date}>{event.starts_at ? new Date(event.starts_at).toLocaleString() : 'Data por definir'} · {event.venue || 'Angola'}</Text>
            <Text style={styles.postBody}>{event.description || 'Evento da comunidade KONECTA.'}</Text>
            <Text style={styles.date}>{event.participant_count || 0}{event.capacity ? ' / '+event.capacity : ''} participantes · {event.organizer?.display_name || 'Organizador KONECTA'}</Text>
            <Action title={event.my_response === 'going' ? 'Confirmado' : 'Participar'} secondary onPress={() => respondToEvent(event,'going')} disabled={event.my_response === 'going' || event.status === 'cancelled'}/>
          </View>)}
          {!events.length ? <Text style={styles.empty}>Ainda não existem eventos publicados.</Text> : null}
        </ScrollView>}
      </View>}
      {tab === 'Projetos' && <ScrollView style={styles.page} contentContainerStyle={{paddingBottom:28}}>
        <View style={styles.feedHeader}><Text style={styles.sectionTitle}>Projetos</Text><Pressable onPress={loadProjects}><Text style={styles.refresh}>Atualizar</Text></Pressable></View>
        <TextInput style={styles.input} value={projectTitle} onChangeText={setProjectTitle} placeholder="Nome do projeto" placeholderTextColor={COLORS.muted}/>
        <TextInput style={styles.input} value={projectDescription} onChangeText={setProjectDescription} placeholder="Objetivo e descrição" placeholderTextColor={COLORS.muted}/>
        <Text style={styles.fieldLabel}>Categoria do projeto</Text>
        <View style={{flexDirection:'row',flexWrap:'wrap',gap:8,marginBottom:12}}>
          {['Educação','Tecnologia','Sustentabilidade','Saúde Comunitária','Empreendedorismo','Cultura e Artes'].map(category=><Pressable key={category} onPress={()=>setProjectCategory(category)} style={[styles.chatFilter,projectCategory===category&&styles.chatFilterActive]}><Text style={[styles.chatFilterText,projectCategory===category&&{color:COLORS.white}]}>{category}</Text></Pressable>)}
        </View>
        <Text style={styles.fieldLabel}>Subcategoria / área específica (opcional)</Text>
        <TextInput style={styles.input} value={projectSubcategory} onChangeText={setProjectSubcategory} placeholder="Ex.: programação, agricultura, saúde materna…" placeholderTextColor={COLORS.muted}/>
        <Pressable style={[styles.chatFilter,{alignSelf:'flex-start',marginBottom:10}]} onPress={()=>chooseEntityCover('projects')} disabled={organizationMediaBusy}><Text style={styles.chatFilterText}>{projectCoverUrl?'Capa do projeto selecionada':'＋ Escolher capa da galeria'}</Text></Pressable>
        {projectCoverUrl ? <Image source={{uri:projectCoverUrl}} style={{width:'100%',height:150,borderRadius:12,marginBottom:10}}/> : null}
        <Action title={projectBusy ? 'A criar…' : 'Criar projeto'} onPress={createProject} disabled={projectBusy}/>
        <TextInput style={styles.input} value={projectApplicationMessage} onChangeText={setProjectApplicationMessage} placeholder="Mensagem para candidatura" placeholderTextColor={COLORS.muted}/>
        {projectsLoading ? <ActivityIndicator color={COLORS.navy}/> : <View>
          {projects.map(project => <Pressable key={project.id} onPress={() => { setSelectedEntity({kind:'project',id:project.id,returnTab:'Projetos'}); setTab('Detalhes'); }} style={{backgroundColor:COLORS.white,borderRadius:16,padding:15,marginTop:12,borderWidth:1,borderColor:COLORS.line}}>
            <Text style={styles.author}>{project.title}</Text>            {project.cover_url ? <Image source={{uri:project.cover_url}} style={{width:'100%',height:145,borderRadius:12,marginBottom:10}}/> : null}
            <Text style={styles.author}>{project.title}</Text>
            <Text style={styles.date}>{project.category || 'Geral'} · {project.members_count || 0} membros · {project.tasks_count || 0} tarefas</Text>
            <Text style={styles.postBody}>{project.description || project.summary || 'Projeto da comunidade KONECTA.'}</Text>
            <Text style={styles.date}>Liderado por {project.owner?.display_name || 'Membro KONECTA'}</Text>
            {project.owner_id !== session.user.id ? <Action title="Enviar candidatura" secondary onPress={() => applyToProject(project.id)} disabled={projectBusy}/> : <Text style={styles.date}>És o responsável por este projeto.</Text>}
          </Pressable>)}
          {!projects.length ? <Text style={styles.empty}>Ainda não existem projetos publicados.</Text> : null}
        </View>}
      </ScrollView>}
      {tab === 'Organizações' && <ScrollView style={styles.page} showsVerticalScrollIndicator={false} contentContainerStyle={{paddingBottom:28}}>
        <Text style={{fontSize:11,fontWeight:'900',letterSpacing:1.2,color:COLORS.primary}}>ECOSSISTEMA INSTITUCIONAL</Text>
        <Text style={[styles.sectionTitle,{fontSize:25,marginTop:5,marginBottom:7}]}>Organizações & Autores</Text>
        <Text style={{fontSize:13,lineHeight:20,color:COLORS.muted,marginBottom:12}}>Igrejas, partidos, movimentos, escritores, associações, ONGs, escolas e universidades no KONECTA Angola.</Text>
        <Pressable onPress={()=>setTab('Biblioteca')} style={{flexDirection:'row',alignItems:'center',paddingVertical:13,borderBottomWidth:1,borderBottomColor:COLORS.line,marginBottom:12}}>
          <BookOpen size={23} color={COLORS.primary} style={{marginRight:12}}/><View style={{flex:1}}><Text style={styles.author}>Biblioteca Digital & Autores</Text><Text style={styles.date}>Livros, escritores e poetas</Text></View><Text style={styles.refresh}>›</Text>
        </Pressable>
        <Action title="Criar Organização" onPress={()=>setTab('Criar Organização')}/>
        <View style={{flexDirection:'row',gap:8,marginTop:14,marginBottom:10}}>
          <Pressable onPress={()=>setOrganizationMineOnly(false)} style={[styles.chatFilter,!organizationMineOnly&&styles.chatFilterActive]}><Text style={[styles.chatFilterText,!organizationMineOnly&&{color:COLORS.white}]}>Todas</Text></Pressable>
          <Pressable onPress={()=>setOrganizationMineOnly(true)} style={[styles.chatFilter,organizationMineOnly&&styles.chatFilterActive]}><Text style={[styles.chatFilterText,organizationMineOnly&&{color:COLORS.white}]}>Minhas Organizações</Text></Pressable>
        </View>
        <Pressable onPress={()=>setOrganizationVerifiedOnly(v=>!v)} style={{flexDirection:'row',alignItems:'center',paddingVertical:8}}>
          {organizationVerifiedOnly?<CheckSquare size={18} color={COLORS.primary} style={{marginRight:9}}/>:<Square size={18} color={COLORS.muted} style={{marginRight:9}}/>}<Text style={{fontSize:13,color:COLORS.ink}}>Apenas verificadas</Text>
        </Pressable>
        <Text style={styles.fieldLabel}>Província</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:7,paddingBottom:12}}>
          {['Todas as Províncias','Luanda','Bengo','Benguela','Bié','Cabinda','Cuando','Cubango','Cuanza Norte','Cuanza Sul','Cunene','Huambo','Huíla','Icolo e Bengo','Lunda Norte','Lunda Sul','Malanje','Moxico','Moxico Leste','Namibe','Uíge','Zaire'].map(p=><Pressable key={p} onPress={()=>setOrganizationProvinceFilter(p)} style={[styles.chatFilter,organizationProvinceFilter===p&&styles.chatFilterActive]}><Text style={[styles.chatFilterText,organizationProvinceFilter===p&&{color:COLORS.white}]}>{p}</Text></Pressable>)}
        </ScrollView>
        <Text style={styles.fieldLabel}>Categorias</Text>
        <View style={{flexDirection:'row',flexWrap:'wrap',gap:8,marginBottom:14}}>
          {[
            ['Todas','Todas'],['Igrejas','church'],['Partidos Políticos','political_party'],['Movimentos Cívicos','civic_movement'],['Escritores e Poetas','writer_poet'],['Associações','association'],['ONGs','ngo'],['Escolas e Universidades','school_university'],['Outras Instituições','other']
          ].map(([label,value])=><Pressable key={value} onPress={()=>setOrganizationCategoryFilter(label)} style={[styles.chatFilter,organizationCategoryFilter===label&&styles.chatFilterActive]}><Text style={[styles.chatFilterText,organizationCategoryFilter===label&&{color:COLORS.white}]}>{label}</Text></Pressable>)}
        </View>
        <TextInput style={styles.input} value={organizationSearch} onChangeText={setOrganizationSearch} placeholder="Pesquisar igrejas, partidos, escritores, ONGs…" placeholderTextColor={COLORS.muted}/>
        {organizationsLoading ? <ActivityIndicator color={COLORS.navy} style={{marginTop:22}}/> : (() => {
          const filteredOrganizations = organizations.filter(org => {
            const matchesCategory = organizationCategoryFilter==='Todas' || org.category===({
              'Igrejas':'church','Partidos Políticos':'political_party','Movimentos Cívicos':'civic_movement','Escritores e Poetas':'writer_poet','Associações':'association','ONGs':'ngo','Escolas e Universidades':'school_university','Outras Instituições':'other'
            }[organizationCategoryFilter]);
            const matchesProvince = organizationProvinceFilter==='Todas as Províncias' || (org.province||'').toLocaleLowerCase('pt').includes(organizationProvinceFilter.toLocaleLowerCase('pt'));
            const matchesMine = !organizationMineOnly || org.owner_id===session.user.id;
            const matchesVerified = !organizationVerifiedOnly || org.verification_status==='verified';
            const searchText = (org.name||'')+' '+(org.category||'')+' '+(org.description||'')+' '+(org.province||'');
            return matchesCategory && matchesProvince && matchesMine && matchesVerified && searchText.toLocaleLowerCase('pt').includes(organizationSearch.trim().toLocaleLowerCase('pt'));
          });
          return filteredOrganizations.length ? filteredOrganizations.map(org=><View key={org.id} style={{paddingVertical:15,borderBottomWidth:1,borderBottomColor:COLORS.line}}>
            <Pressable onPress={()=>{setSelectedEntity({kind:'organization',id:org.id,returnTab:'Organizações'});setTab('Detalhes');}} style={{flexDirection:'row',alignItems:'center',gap:12}}>
              {org.logo_url?<Image source={{uri:org.logo_url}} style={{width:58,height:58,borderRadius:12,backgroundColor:COLORS.primarySoft}}/>:<View style={{width:58,height:58,borderRadius:12,backgroundColor:COLORS.primarySoft,alignItems:'center',justifyContent:'center'}}><Text style={{fontSize:25,fontWeight:'900',color:COLORS.primary}}>{(org.name||'K').slice(0,1).toUpperCase()}</Text></View>}
              <View style={{flex:1}}><Text style={styles.author}>{org.name}</Text><Text style={styles.date}>{org.category||'Organização'} · {org.followers_count||0} seguidores · {org.province||'Angola'}</Text>{org.verification_status==='verified'?<View style={{flexDirection:'row',alignItems:'center',gap:4,marginTop:4}}><BadgeCheck size={13} color={COLORS.primary}/><Text style={{fontSize:11,color:COLORS.primary,fontWeight:'800'}}>Verificada</Text></View>:null}</View>
              <Text style={styles.refresh}>›</Text>
            </Pressable>
            {org.description?<Text style={[styles.postBody,{marginTop:9}]} numberOfLines={3}>{org.description}</Text>:null}
            <View style={{flexDirection:'row',gap:10,marginTop:10}}>
              <Pressable onPress={()=>toggleOrganizationFollow(org)} style={{paddingVertical:7,paddingHorizontal:13,borderRadius:20,backgroundColor:org.followed?COLORS.primarySoft:COLORS.primary}}><Text style={{fontSize:12,fontWeight:'800',color:org.followed?COLORS.primary:COLORS.white}}>{org.followed?'A seguir':'Seguir'}</Text></Pressable>
              <Pressable onPress={()=>{setSelectedEntity({kind:'organization',id:org.id,returnTab:'Organizações'});setTab('Detalhes');}} style={{paddingVertical:7,paddingHorizontal:13}}><Text style={{fontSize:12,fontWeight:'800',color:COLORS.primary}}>Ver perfil</Text></Pressable>
            </View>
          </View>) : <Text style={styles.empty}>Nenhuma organização encontrada com estes filtros.</Text>;
        })()}
      </ScrollView>}
      {tab === 'Criar Organização' && <ScrollView style={styles.page} contentContainerStyle={{paddingBottom:30}}>
        <Pressable onPress={()=>setTab('Organizações')} style={{paddingVertical:8}}><View style={{flexDirection:'row',alignItems:'center'}}><ChevronLeft size={18} color={COLORS.primary}/><Text style={styles.refresh}>Voltar às organizações</Text></View></Pressable>
        <Text style={[styles.sectionTitle,{fontSize:25}]}>Criar Organização</Text>
        <Text style={{fontSize:13,color:COLORS.muted,lineHeight:20,marginBottom:16}}>Regista uma igreja, partido, movimento, associação, ONG, escola, autor ou outra instituição na KONECTA.</Text>
        <Text style={styles.fieldLabel}>Nome da organização</Text>
        <TextInput style={styles.input} value={organizationName} onChangeText={setOrganizationName} placeholder="Nome oficial" placeholderTextColor={COLORS.muted}/>
        <Text style={styles.fieldLabel}>Tipo de organização</Text>
        <View style={{flexDirection:'row',flexWrap:'wrap',gap:8,marginBottom:14}}>
          {[
            ['Igrejas','church'],['Partidos Políticos','political_party'],['Movimentos Cívicos','civic_movement'],['Escritores e Poetas','writer_poet'],['Associações','association'],['ONGs','ngo'],['Escolas e Universidades','school_university'],['Outras Instituições','other']
          ].map(([label,value])=><Pressable key={value} onPress={()=>setOrganizationCategory(value)} style={[styles.chatFilter,organizationCategory===value&&styles.chatFilterActive]}><Text style={[styles.chatFilterText,organizationCategory===value&&{color:COLORS.white}]}>{label}</Text></Pressable>)}
        </View>
        <Text style={styles.fieldLabel}>Província</Text>
        <View style={{flexDirection:'row',flexWrap:'wrap',gap:8,marginBottom:14}}>
          {['Luanda','Bengo','Benguela','Bié','Cabinda','Cuando','Cubango','Cuanza Norte','Cuanza Sul','Cunene','Huambo','Huíla','Icolo e Bengo','Lunda Norte','Lunda Sul','Malanje','Moxico','Moxico Leste','Namibe','Uíge','Zaire'].map(p=><Pressable key={p} onPress={()=>setOrganizationProvince(p)} style={[styles.chatFilter,organizationProvince===p&&styles.chatFilterActive]}><Text style={[styles.chatFilterText,organizationProvince===p&&{color:COLORS.white}]}>{p}</Text></Pressable>)}
        </View>
        <Text style={styles.fieldLabel}>Logótipo e imagem de capa</Text>
        <View style={{flexDirection:'row',gap:8,marginBottom:12}}>
          <Pressable style={[styles.chatFilter,{flex:1,alignItems:'center'}]} onPress={()=>chooseOrganizationAsset('logo')} disabled={organizationMediaBusy}><Text style={styles.chatFilterText}>{organizationLogoUrl?'Logótipo carregado':'＋ Carregar logótipo'}</Text></Pressable>
          <Pressable style={[styles.chatFilter,{flex:1,alignItems:'center'}]} onPress={()=>chooseOrganizationAsset('cover')} disabled={organizationMediaBusy}><Text style={styles.chatFilterText}>{organizationCoverUrl?'Capa carregada':'＋ Carregar capa'}</Text></Pressable>
        </View>
        {organizationMediaBusy?<ActivityIndicator color={COLORS.primary} style={{marginBottom:10}}/>:null}
        <Text style={styles.fieldLabel}>Subcategoria / área específica (opcional)</Text>
        <TextInput style={styles.input} value={organizationSubcategory} onChangeText={setOrganizationSubcategory} placeholder="Ex.: juventude, ensino superior, literatura…" placeholderTextColor={COLORS.muted}/>
        <Text style={styles.fieldLabel}>Descrição</Text>
        <TextInput style={[styles.input,{minHeight:85,textAlignVertical:'top'}]} value={organizationDescription} onChangeText={setOrganizationDescription} multiline placeholder="Apresenta a organização…" placeholderTextColor={COLORS.muted}/>
        <Text style={styles.fieldLabel}>Missão e objetivos</Text>
        <TextInput style={[styles.input,{minHeight:75,textAlignVertical:'top'}]} value={organizationMission} onChangeText={setOrganizationMission} multiline placeholder="Qual é a missão da organização?" placeholderTextColor={COLORS.muted}/>
        <Text style={styles.fieldLabel}>Contactos e localização</Text>
        <TextInput style={styles.input} value={organizationWebsite} onChangeText={setOrganizationWebsite} autoCapitalize="none" placeholder="Website (opcional)" placeholderTextColor={COLORS.muted}/>
        <TextInput style={styles.input} value={organizationEmail} onChangeText={setOrganizationEmail} autoCapitalize="none" keyboardType="email-address" placeholder="E-mail institucional" placeholderTextColor={COLORS.muted}/>
        <TextInput style={styles.input} value={organizationPhone} onChangeText={setOrganizationPhone} keyboardType="phone-pad" placeholder="Telefone" placeholderTextColor={COLORS.muted}/>
        <TextInput style={styles.input} value={organizationAddress} onChangeText={setOrganizationAddress} placeholder="Morada / endereço" placeholderTextColor={COLORS.muted}/>
        <TextInput style={styles.input} value={organizationMunicipality} onChangeText={setOrganizationMunicipality} placeholder="Município" placeholderTextColor={COLORS.muted}/>
        <Text style={styles.date}>A organização será criada como não verificada. O selo de verificação depende de análise própria.</Text>
        <Action title={organizationBusy?'A criar…':'Criar Organização'} onPress={createOrganization} disabled={organizationBusy||organizationMediaBusy||organizationName.trim().length<2}/>
      </ScrollView>}
      {tab === 'Admin' && isAdmin && <View style={styles.page}>
        <View style={[styles.feedHeader,{alignItems:'center'}]}><Pressable onPress={()=>setTab('Início')} accessibilityRole="button" accessibilityLabel="Voltar ao início" hitSlop={10} style={{width:38,height:38,borderRadius:19,backgroundColor:COLORS.primarySoft,alignItems:'center',justifyContent:'center',marginRight:8}}><NativeText style={{fontSize:28,lineHeight:30,color:COLORS.primary,fontWeight:'500'}}>‹</NativeText></Pressable><Text style={[styles.sectionTitle,{flex:1}]}>Painel de Administração</Text><Pressable onPress={() => adminSection === 'moderation' ? loadModerationInbox() : loadAdminSubscriptionRequests()}><Text style={styles.refresh}>Atualizar</Text></Pressable></View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:8,paddingBottom:12}}>
          {[['moderation','Moderação'],['subscriptions','Pedidos de planos']].map(([id,label])=><Pressable key={id} onPress={() => setAdminSection(id)} style={[styles.chatFilter,adminSection===id&&styles.chatFilterActive]}><Text style={[styles.chatFilterText,adminSection===id&&{color:COLORS.white}]}>{label}</Text></Pressable>)}
        </ScrollView>
        {adminSection === 'moderation' ? <>
          <TextInput style={styles.input} value={moderationReason} onChangeText={setModerationReason} placeholder="Motivo da rejeição (mínimo 3 caracteres)" placeholderTextColor={COLORS.muted}/>
          {moderationLoading ? <ActivityIndicator color={COLORS.navy} style={{marginTop:20}}/> : <FlatList data={moderationItems} keyExtractor={item => item.queue_id} contentContainerStyle={{paddingBottom:24}} ListEmptyComponent={<Text style={styles.empty}>Não há conteúdos pendentes de moderação.</Text>} renderItem={({item}) => <View style={styles.adminCard}><View style={styles.feedHeader}><Text style={styles.author}>{String(item.content_type || 'conteúdo').toUpperCase()}</Text><Text style={styles.date}>Prioridade {item.priority || 0}</Text></View><Text style={styles.bookTitle}>{item.author?.display_name || item.author?.username || 'Membro KONECTA'}</Text><Text style={styles.bookSynopsis}>{item.body || item.caption || item.content_excerpt || 'Conteúdo multimédia'}</Text>{item.video_url ? <NativeVideoPlayer uri={item.video_url}/> : null}{Array.isArray(item.media_urls) && item.media_urls[0] && !item.video_url ? <Image source={{uri:item.media_urls[0]}} style={styles.feedImage} resizeMode="cover"/> : null}<Text style={styles.date}>{item.created_at ? new Date(item.created_at).toLocaleString() : ''} · {item.status}</Text><View style={styles.mediaActions}><Action title={moderationBusy ? 'A processar…' : 'Aprovar'} onPress={() => decideModeration(item,'approve')} disabled={moderationBusy}/><Action title="Rejeitar" secondary onPress={() => decideModeration(item,'reject')} disabled={moderationBusy}/></View></View>}/>}
        </> : adminSubscriptionsLoading ? <ActivityIndicator color={COLORS.navy} style={{marginTop:20}}/> : <FlatList data={adminSubscriptionRequests} keyExtractor={item => item.id} contentContainerStyle={{paddingBottom:24}} ListEmptyComponent={<Text style={styles.empty}>Não existem pedidos de planos.</Text>} renderItem={({item}) => <View style={styles.adminCard}><Text style={styles.author}>{item.profiles?.display_name || item.profiles?.username || 'Utilizador KONECTA'}</Text><Text style={styles.bookTitle}>{item.subscription_plans?.name || 'Plano KONECTA'}</Text><Text style={styles.date}>{item.status} · {Number(item.subscription_plans?.price_amount || 0).toLocaleString('pt-AO')} {item.subscription_plans?.currency || 'Kz'}</Text><Text style={styles.date}>{item.created_at ? new Date(item.created_at).toLocaleString() : ''}</Text>{item.status !== 'approved' && item.status !== 'rejected' ? <View style={styles.mediaActions}><Action title={subscriptionDecisionBusy ? 'A processar…' : 'Aprovar e ativar'} onPress={() => reviewAdminSubscription(item,'approved')} disabled={subscriptionDecisionBusy}/><Action title="Rejeitar" secondary onPress={() => reviewAdminSubscription(item,'rejected')} disabled={subscriptionDecisionBusy}/></View> : null}</View>}/>}
      </View>}
      <Modal visible={!!pdfReaderBook} animationType="slide" presentationStyle="fullScreen" onRequestClose={() => setPdfReaderBook(null)}><View style={{flex:1,backgroundColor:'#fff',paddingTop:Platform.OS==='android'?StatusBar.currentHeight||0:0}}><View style={{height:58,flexDirection:'row',alignItems:'center',justifyContent:'space-between',paddingHorizontal:16,borderBottomWidth:1,borderColor:'#E4E6EB'}}><Pressable onPress={()=>setPdfReaderBook(null)}><View style={{flexDirection:'row',alignItems:'center',gap:2}}><ChevronLeft size={17} color={COLORS.primary}/><Text style={{fontSize:16,color:COLORS.primary,fontWeight:'800'}}>Biblioteca</Text></View></Pressable><Text numberOfLines={1} style={{flex:1,textAlign:'center',fontWeight:'800',color:'#1C1E21',marginHorizontal:12}}>{pdfReaderBook?.title||'Leitor PDF'}</Text><Text style={{color:'#65676B',fontSize:12}}>PDF</Text></View>{pdfReaderBook?.pdf_url ? <NativePdfReader uri={pdfReaderBook.pdf_url} page={pdfReaderPage} onPageChanged={setPdfReaderPage}/> : null}</View></Modal>
      <StoryViewer
        story={selectedStory}
        stories={stories}
        reaction={selectedStory ? (storyReactionMap[selectedStory.id] || {count:0,reacted:false}) : {count:0,reacted:false}}
        views={selectedStory ? (storyViewCounts[selectedStory.id] || 0) : 0}
        userId={session?.user?.id}
        backgroundAudioPlayer={musicPlayer}
        panHandlers={storySwipeResponder.panHandlers}
        onClose={()=>setSelectedStory(null)}
        onOpenAuthor={authorId=>{setSelectedStory(null);openPublicProfile(authorId);}}
        onPrevious={()=>{const i=stories.findIndex(x=>x.id===selectedStory?.id);if(i>0)openStory(stories[i-1]);}}
        onNext={()=>{const i=stories.findIndex(x=>x.id===selectedStory?.id);if(i>=0&&i<stories.length-1)openStory(stories[i+1]);}}
        onLike={()=>toggleStoryReaction(selectedStory)}
        onReply={()=>replyToStoryByMessage(selectedStory)}
        onShare={()=>openInternalShare({type:'story',id:selectedStory?.id,title:'Story de '+(selectedStory?.author?.display_name||'membro')})}
      />
      {tab === 'Histórias' && <View style={[styles.page,selectedStory&&{padding:0,paddingTop:0}]}>
        {selectedStory ? null : <>
          <Text style={styles.sectionTitle}>Histórias</Text>
          <View style={styles.createCommunityBox}><View style={{flexDirection:'row',alignItems:'center',gap:9,marginBottom:12}}><Pressable onPress={()=>setTab('Início')} accessibilityRole="button" accessibilityLabel="Voltar" style={{width:38,height:38,borderRadius:19,backgroundColor:COLORS.primarySoft,alignItems:'center',justifyContent:'center'}}><ChevronLeft size={21} color={COLORS.primary}/></Pressable><Text style={styles.commentsTitle}>Publicar história</Text></View><Pressable style={styles.storyPicker} onPress={chooseStoryPhoto}>{storyMedia ? <Image source={{uri:storyMedia.uri}} style={{width:'100%',height:250,borderRadius:12}} resizeMode="cover"/> : <Text style={styles.refresh}>＋ Escolher fotografia</Text>}</Pressable><TextInput style={styles.input} value={storyCaption} onChangeText={setStoryCaption} placeholder="Escreve uma legenda…" placeholderTextColor={COLORS.muted}/>
           <Pressable onPress={async()=>{if(!musicTracks.length)await loadMusicLibrary();setStoryMusicPickerOpen(value=>!value);}} style={{padding:12,borderRadius:10,backgroundColor:COLORS.primarySoft,marginBottom:8}}><Text style={{color:COLORS.primaryDark,fontWeight:'800'}}>{storyMusicTrack ? '♫ '+storyMusicTrack.title+' · Alterar música' : '♫ Adicionar música ao story'}</Text></Pressable>
           {storyMusicPickerOpen ? <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{maxHeight:58,marginBottom:8}} contentContainerStyle={{gap:8}}>{musicTracks.map(track=><Pressable key={track.id} onPress={()=>{setStoryMusicTrack(track);setStoryMusicPickerOpen(false);}} style={{padding:10,borderRadius:10,backgroundColor:storyMusicTrack?.id===track.id?COLORS.primary:COLORS.primarySoft}}><Text numberOfLines={1} style={{fontSize:11,fontWeight:'800',color:storyMusicTrack?.id===track.id?COLORS.white:COLORS.primaryDark}}>{track.title}</Text></Pressable>)}</ScrollView> : null}
           <Action title={storyBusy ? 'A publicar…' : 'Publicar por 24 horas'} onPress={publishStory} disabled={storyBusy || !storyMedia}/></View>
          <View style={styles.feedHeader}><Text style={styles.commentsTitle}>Stories recentes</Text><Pressable onPress={loadStories}><Text style={styles.refresh}>Atualizar</Text></Pressable></View>
          {storiesLoading ? <ActivityIndicator color={COLORS.navy} style={{marginTop:20}}/> : <FlatList data={stories} keyExtractor={x => x.id} contentContainerStyle={{paddingBottom:24}} ListEmptyComponent={<Text style={styles.empty}>Ainda não há histórias ativas.</Text>} renderItem={({item}) => <Pressable style={styles.storyRow} onPress={() => openStory(item)}><Image source={{uri:item.photo_url}} style={styles.storyThumb}/><View style={{flex:1}}><Pressable onPress={()=>openPublicProfile(item.author_id)} style={{flexDirection:'row',alignItems:'center',gap:5,alignSelf:'flex-start'}}><Text style={styles.author}>{item.author?.display_name || item.author?.username || 'Membro KONECTA'}</Text>{item.author?.is_verified===true?<VerifiedBadge size={14}/>:null}</Pressable><Text style={styles.date}>{item.caption || 'Ver história'}</Text></View><Text style={styles.refresh}>Ver ›</Text></Pressable>}/>}
        </>}
      </View>}
      {tab === 'Perfil Público' && <NativePublicProfileScreen supabase={supabase} userId={session.user.id} profileUserId={publicProfileId} onBack={()=>setTab(publicProfileReturnTab||'Início')} onMessage={()=>openConversationWith(publicProfileId)} onShare={()=>openInternalShare({type:'profile',id:publicProfileId,title:'Perfil KONECTA'})} onOpenProfile={openPublicProfile} onOpenVideo={video=>{setSelectedVideo(video);setTab('Vídeos');}} onOpenPost={post=>{const snapshot={...post, image_url:post.media?.find(media=>media.media_type==='image')?.media_url||null, video_url:post.video?.video_url||null};void loadPostComments(post.id,{post:snapshot});}} />}
      {tab === 'Detalhes' && selectedEntity &&<NativeEntityDetailScreen supabase={supabase} kind={selectedEntity.kind} entityId={selectedEntity.id} userId={session.user.id} onBack={() => setTab(selectedEntity.returnTab || 'Mais')} onOpenProfile={openPublicProfile} />}
      {tab === 'Comunidades' && <View style={styles.page}>
        <Text style={styles.sectionTitle}>Comunidades KONECTA</Text>
        <Action title={showCreateCommunity ? 'Fechar formulário' : 'Criar comunidade'} secondary onPress={() => setShowCreateCommunity(value => !value)} />
        {showCreateCommunity ? <View style={styles.createCommunityBox}><Text style={styles.commentsTitle}>Nova comunidade</Text><TextInput style={styles.input} value={communityName} onChangeText={setCommunityName} placeholder="Nome da comunidade" placeholderTextColor={COLORS.muted}/><TextInput style={[styles.input,styles.communityDescription]} value={communityDescription} onChangeText={setCommunityDescription} placeholder="Descrição da comunidade" placeholderTextColor={COLORS.muted} multiline/><Action title={communityBusy ? 'A criar…' : 'Publicar comunidade'} onPress={createCommunity} disabled={communityBusy || !communityName.trim() || !communityDescription.trim()}/></View> : null}
        <View style={styles.feedHeader}><Text style={styles.commentsTitle}>Descobrir comunidades</Text><Pressable onPress={loadCommunities}><Text style={styles.refresh}>Atualizar</Text></Pressable></View>
        <TextInput style={styles.input} value={communitySearch} onChangeText={setCommunitySearch} placeholder="Pesquisar comunidades" placeholderTextColor={COLORS.muted}/>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:8,paddingBottom:10}}>
          {['Todas','As minhas','Populares'].map(filter => <Pressable key={filter} onPress={() => setCommunityFilter(filter)} style={[styles.chatFilter,communityFilter===filter&&styles.chatFilterActive]}><Text style={[styles.chatFilterText,communityFilter===filter&&{color:COLORS.white}]}>{filter}</Text></Pressable>)}
        </ScrollView>
        {communitiesLoading ? <ActivityIndicator color={COLORS.navy} style={{marginTop:20}}/> : <FlatList data={communities.filter(item => { const q=communitySearch.trim().toLowerCase(); const match=!q || String(item.name||'').toLowerCase().includes(q) || String(item.description||'').toLowerCase().includes(q); return match && (communityFilter!=='As minhas' || item.joined || item.owner_id===session?.user?.id); }).sort((a,b)=>communityFilter==='Populares'?(b.member_count||0)-(a.member_count||0):0)} keyExtractor={c => c.id} contentContainerStyle={{paddingBottom:24}} ListEmptyComponent={<Text style={styles.empty}>Não foram encontradas comunidades.</Text>} renderItem={({item}) => <Pressable onPress={() => { setSelectedEntity({kind:'community',id:item.id,returnTab:'Comunidades'}); setTab('Detalhes'); }} style={styles.communityCard}><Text style={styles.bookTitle}>{item.name}</Text><Text style={styles.bookSynopsis}>{item.description || 'Comunidade KONECTA'}</Text><View style={styles.feedHeader}><Text style={styles.date}>{item.member_count} membros</Text><Text style={styles.refresh}>{item.joined ? 'Já és membro · Abrir ›' : 'Ver comunidade ›'}</Text></View></Pressable>}/>}
      </View>}
      {tab === 'KONECTA AI' && <KeyboardAvoidingView style={[styles.page,{paddingTop:12,flex:1}]} behavior={Platform.OS==='ios'?'padding':'height'} keyboardVerticalOffset={Platform.OS==='ios'?8:0}>
        <View style={styles.aiTopbar}>
          <Pressable onPress={() => setTab('Mais')} style={styles.aiBack}><ChevronLeft size={21} color={COLORS.text}/></Pressable>
          <View style={styles.aiLogo}><Text style={styles.aiLogoText}>K</Text></View>
          <View style={{flex:1}}><Text style={styles.aiTitle}>KONECTA AI</Text><Text style={styles.aiSubtitle}>{aiPaused ? 'Temporariamente indisponível' : 'Assistente inteligente'}</Text></View>
          <View style={{flexDirection:'row',alignItems:'center',gap:12}}>
            <Pressable onPress={async () => { setAiHistoryOpen(true); setAiError(''); await loadAIConversations(); }} accessibilityRole="button" accessibilityLabel="Abrir histórico de conversas"><Text style={styles.refresh}>Histórico</Text></Pressable>
            <Pressable onPress={() => { setAiHistoryOpen(false); setAiConversationId(null); setAiMessages([]); setAiError(''); }}><Text style={styles.refresh}>Nova</Text></Pressable>
          </View>
        </View>

        {aiPaused ? <Text style={styles.aiNotice}>A atividade da KONECTA AI está temporariamente pausada pelo administrador.</Text> : null}
        {aiError ? <Text style={styles.aiError}>{aiError}</Text> : null}
        <Modal visible={aiHistoryOpen} animationType="slide" presentationStyle="fullScreen" onRequestClose={() => setAiHistoryOpen(false)}>
          <SafeAreaView style={{flex:1,backgroundColor:'#F5F8FF'}}>
            <View style={{minHeight:62,flexDirection:'row',alignItems:'center',paddingHorizontal:16,backgroundColor:'#FFFFFF',borderBottomWidth:1,borderBottomColor:'#E2EBF8'}}>
              <Pressable onPress={() => setAiHistoryOpen(false)} accessibilityRole="button" accessibilityLabel="Fechar histórico" style={{width:42,height:42,borderRadius:21,backgroundColor:'#EAF3FF',alignItems:'center',justifyContent:'center'}}><ChevronLeft size={22} color={COLORS.primary}/></Pressable>
              <View style={{flex:1,marginLeft:10}}><Text style={{fontSize:18,fontWeight:'900',color:COLORS.navy}}>Histórico da KONECTA AI</Text><Text style={{fontSize:11,color:COLORS.muted,marginTop:2}}>As tuas conversas guardadas</Text></View>
              <Pressable onPress={async () => { setAiError(''); await loadAIConversations(); }} accessibilityRole="button" accessibilityLabel="Atualizar histórico" style={{padding:10}}><RefreshCw size={19} color={COLORS.primary}/></Pressable>
            </View>
            {aiHistoryLoading ? <View style={{flex:1,alignItems:'center',justifyContent:'center'}}><ActivityIndicator size="large" color={COLORS.primary}/><Text style={{color:COLORS.muted,marginTop:10}}>A carregar conversas…</Text></View> :
              <FlatList data={aiConversations} keyExtractor={item=>String(item.id)} contentContainerStyle={{padding:14,paddingBottom:30,flexGrow:aiConversations.length===0?1:0}}
                ListEmptyComponent={<View style={{flex:1,alignItems:'center',justifyContent:'center',paddingTop:70}}><View style={{width:64,height:64,borderRadius:32,backgroundColor:'#EAF3FF',alignItems:'center',justifyContent:'center',marginBottom:14}}><Text style={{fontSize:27,color:COLORS.primary,fontWeight:'900'}}>K</Text></View><Text style={{fontSize:15,fontWeight:'800',color:COLORS.navy}}>Ainda sem conversas guardadas</Text><Text style={{fontSize:12,color:COLORS.muted,textAlign:'center',marginTop:6}}>As conversas iniciadas nesta conta aparecerão aqui.</Text></View>}
                renderItem={({item})=><Pressable onPress={() => openAIConversation(item.id)} style={{backgroundColor:'#FFFFFF',borderRadius:16,padding:15,marginBottom:10,borderWidth:1,borderColor:'#E4ECF7',flexDirection:'row',alignItems:'center',gap:12}}>
                  <View style={{width:40,height:40,borderRadius:13,backgroundColor:'#EAF3FF',alignItems:'center',justifyContent:'center'}}><Text style={{fontSize:18,fontWeight:'900',color:COLORS.primary}}>K</Text></View>
                  <View style={{flex:1}}><Text style={{fontSize:14,fontWeight:'800',color:COLORS.navy}} numberOfLines={2}>{item.title || 'Conversa anterior'}</Text><Text style={{fontSize:11,color:COLORS.muted,marginTop:4}}>{item.last_message_at ? new Date(item.last_message_at).toLocaleString('pt-PT') : 'Conversa guardada'}</Text></View>
                  <ChevronLeft size={18} color={COLORS.primary} style={{transform:[{rotate:'180deg'}]}}/>
                </Pressable>}
              />
            }
            {aiError ? <Text style={{color:COLORS.danger,padding:14}}>{aiError}</Text> : null}
          </SafeAreaView>
        </Modal>
        {aiHistoryOpen ? null : aiMessages.length === 0 ? <ScrollView style={{flex:1}} contentContainerStyle={{alignItems:'center',paddingVertical:24}}>
          <View style={styles.aiWelcomeLogo}><Text style={styles.aiWelcomeK}>K</Text></View>
          <Text style={styles.aiWelcomeTitle}>Olá! Sou a KONECTA AI.</Text>
          <Text style={styles.aiWelcomeText}>Como posso ajudar-te hoje?</Text>
          <Pressable style={styles.aiLearnButton} onPress={() => setAiDraft('Quero saber mais sobre a KONECTA.')}>
            <Text style={styles.aiLearnText}>Quero saber mais sobre a KONECTA</Text>
          </Pressable>
          {aiConversations.map(c => <Pressable key={c.id} style={styles.personRow} onPress={() => openAIConversation(c.id)}><Text style={styles.author} numberOfLines={1}>{c.title || 'Conversa anterior'}</Text><Text style={styles.refresh}>Abrir ›</Text></Pressable>)}
        </ScrollView> : <FlatList ref={aiListRef} style={{flex:1}} data={aiMessages} keyExtractor={m => String(m.id)} contentContainerStyle={{paddingVertical:10}} keyboardShouldPersistTaps="handled" onContentSizeChange={() => aiListRef.current?.scrollToEnd({ animated: true })} renderItem={({item}) => <View style={[styles.aiBubble,item.role === 'user' ? styles.myBubble : styles.theirBubble]}><Text style={[styles.bubbleText,item.role === 'user' && {color:COLORS.white}]}>{item.content || (aiBusy ? 'A pensar…' : '')}{item.role === 'assistant' && aiBusy && item.id===aiMessages[aiMessages.length-1]?.id ? ' ▍' : ''}</Text></View>}/>}
        {aiAttachment ? <View style={styles.aiAttachmentBar}><Text style={styles.date} numberOfLines={1}>Imagem: {aiAttachment.name}</Text><Pressable onPress={() => setAiAttachment(null)}><Text style={styles.refresh}>Remover</Text></Pressable></View> : null}
        {aiMessages.length > 0 ? <View style={{height:25,overflow:'hidden',justifyContent:'center',backgroundColor:COLORS.primarySoft,borderRadius:8,marginBottom:7}}><Animated.View style={{transform:[{translateX:aiTickerTranslate}],alignSelf:'flex-start'}}><Text numberOfLines={1} style={{fontSize:11,fontWeight:'800',color:COLORS.primary}}>KONECTA AI  ·  Quota mensal: 2.000 Kz  ·  Assistente único  ·  Histórico guardado</Text></Animated.View></View> : null}
        <View style={styles.messageComposer}><Pressable style={styles.attachButton} onPress={pickAIImage} disabled={aiBusy || aiPaused}><Paperclip size={19} color={COLORS.navy}/></Pressable><TextInput style={[styles.input,styles.messageInput]} value={aiDraft} onChangeText={setAiDraft} placeholder="Escrever mensagem..." placeholderTextColor={COLORS.muted} multiline/><Pressable style={styles.sendButton} disabled={aiBusy || aiPaused || (!aiDraft.trim() && !aiAttachment)} onPress={sendAIMessage}>{aiBusy?<ActivityIndicator color={COLORS.white} size="small"/>:<Send size={18} color={COLORS.white}/> }</Pressable></View>
        <View style={styles.aiPaymentFooter}>
          <Text style={styles.aiPaymentTitle}>KONECTA AI · Taxa inicial 500 Kz · Mensalidade 2.000 Kz</Text>
          <Text style={styles.aiPaymentText}>Pagamento por Express ou Unitel Money: +244 976 848 444</Text>
        </View>
        <DonationTicker />
      </KeyboardAvoidingView>}
      {tab === 'Vídeos' && <View style={{flex:1,backgroundColor:'#05070B'}}>
        {videosLoading && !videos.length ? (
          <View style={{flex:1,alignItems:'center',justifyContent:'center',backgroundColor:'#05070B'}}>
            <ActivityIndicator size="large" color="#FFFFFF"/>
            <Text style={{color:'#D7E0EE',fontSize:13,fontWeight:'700',marginTop:14}}>A preparar os vídeos…</Text>
          </View>
        ) : null}
        {!videosLoading && !filteredVideos.length ? (
          <View style={{flex:1,alignItems:'center',justifyContent:'center',padding:28}}>
            <View style={{width:76,height:76,borderRadius:26,backgroundColor:'#142B4D',alignItems:'center',justifyContent:'center'}}>
              <Video size={34} color="#FFFFFF"/>
            </View>
            <Text style={{fontSize:20,fontWeight:'900',color:'#FFFFFF',marginTop:18}}>{videoFilter==='Seguindo'?'Ainda não há vídeos de quem segues':videoSearch?'Nenhum vídeo encontrado':'Ainda não há vídeos'}</Text>
            <Text style={{fontSize:13,color:'#AAB7C9',textAlign:'center',lineHeight:20,marginTop:8}}>{videoFilter==='Seguindo'?'Segue alguns criadores para veres os vídeos deles aqui.':videoSearch?'Experimenta outro nome ou termo de pesquisa.':'Quando a comunidade publicar vídeos, vais encontrá-los aqui em formato vertical.'}</Text>
            <Pressable onPress={()=>{setVideoSearch('');setVideoFilter('Para ti');setSelectedVideo(videos[0]||null);if(!videos.length)loadVideos();}} style={{marginTop:20,paddingHorizontal:20,paddingVertical:12,borderRadius:22,backgroundColor:COLORS.primary}}>
              <Text style={{color:'#FFFFFF',fontSize:13,fontWeight:'800'}}>Ver vídeos Para ti</Text>
            </Pressable>
          </View>
        ) : null}
        <Modal visible={!!selectedVideo} animationType="fade" presentationStyle="fullScreen" statusBarTranslucent onRequestClose={closeVideoExperience}>
          <StatusBar hidden={false} barStyle="light-content" backgroundColor="#05070B" translucent />
          {selectedVideo ? <View style={{flex:1,backgroundColor:'#05070B'}}>
            <View style={{position:'absolute',top:0,left:0,right:0,bottom:0,backgroundColor:'#000000'}}>
              <VideoFeedList
                videos={filteredVideos.length ? filteredVideos : (selectedVideo ? [selectedVideo] : [])}
                selectedVideoId={selectedVideo?.id}
                audioPlayer={musicPlayer}
                onActiveVideoChange={video => setSelectedVideo(current => String(current?.id) === String(video.id) ? current : video)}
                onEndReached={() => { void loadVideos(true); }}
                loadingMore={videoLoadingMore}
                hasMore={videoHasMore}
              />
            </View>
            <View style={{position:'absolute',top:0,left:0,right:0,paddingTop:Platform.OS==='android'?Math.max(StatusBar.currentHeight||0,12):48,paddingHorizontal:17,paddingBottom:6,backgroundColor:'rgba(0,0,0,0.08)',borderBottomWidth:0}}>
              <View style={{height:52,flexDirection:'row',alignItems:'center',justifyContent:'space-between'}}>
                <Pressable onPress={closeVideoExperience} accessibilityRole="button" accessibilityLabel="Fechar vídeos" hitSlop={8} style={{flexDirection:'row',alignItems:'center',gap:10}}>
                  <View style={{width:42,height:42,alignItems:'center',justifyContent:'center'}}><ChevronLeft size={27} color="#FFFFFF"/></View>
                  <View style={{width:34,height:34,borderRadius:17,backgroundColor:'#0878FF',borderWidth:1.5,borderColor:'rgba(255,255,255,0.9)',alignItems:'center',justifyContent:'center'}}><Text style={{fontSize:20,fontWeight:'900',fontStyle:'italic',color:'#FFFFFF'}}>K</Text></View>
                  <Text style={{fontSize:23,fontWeight:'900',letterSpacing:-0.8,color:'#FFFFFF'}}>KONECTA</Text>
                </Pressable>
                <View style={{flexDirection:'row',alignItems:'center',gap:9}}>
                  <Pressable onPress={()=>setVideoSearchVisible(value=>!value)} accessibilityRole="button" accessibilityLabel="Pesquisar vídeos" hitSlop={8} style={{width:43,height:43,borderRadius:22,backgroundColor:'rgba(255,255,255,0.09)',borderWidth:1,borderColor:'rgba(255,255,255,0.1)',alignItems:'center',justifyContent:'center'}}><Search size={22} color="#FFFFFF"/></Pressable>
                  <Pressable onPress={()=>{setSelectedVideo(null);setTab('Notificações');}} accessibilityRole="button" accessibilityLabel="Notificações" hitSlop={8} style={{width:43,height:43,borderRadius:22,backgroundColor:'rgba(255,255,255,0.09)',borderWidth:1,borderColor:'rgba(255,255,255,0.1)',alignItems:'center',justifyContent:'center'}}>
                    <Bell size={21} color="#FFFFFF"/>
                    {notifications.filter(item=>!item.read_at).length>0?<View style={{position:'absolute',top:0,right:0,minWidth:17,height:17,paddingHorizontal:4,borderRadius:9,backgroundColor:'#F32655',alignItems:'center',justifyContent:'center',borderWidth:1,borderColor:'#080B14'}}><Text style={{fontSize:9,fontWeight:'900',color:'#FFFFFF'}}>{notifications.filter(item=>!item.read_at).length>9?'9+':notifications.filter(item=>!item.read_at).length}</Text></View>:null}
                  </Pressable>
                </View>
              </View>
              <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginTop:5,gap:8}}>
                {['Para ti','Seguindo','Tendências'].map(label=>{const active=videoFilter===label;return <Pressable key={label} onPress={()=>selectVideoFilter(label)} style={{flex:1,minHeight:39,paddingHorizontal:7,borderRadius:20,alignItems:'center',justifyContent:'center',backgroundColor:active?'rgba(255,255,255,0.13)':'rgba(0,0,0,0.08)',borderWidth:active?1:0,borderColor:'rgba(255,255,255,0.16)'}}>
                  <Text style={{fontSize:13,fontWeight:active?'900':'700',color:active?'#FFFFFF':'rgba(255,255,255,0.76)'}}>{label}</Text>{active?<View style={{position:'absolute',bottom:3,width:25,height:2.5,borderRadius:2,backgroundColor:'#0878FF'}}/>:null}
                </Pressable>;})}
              </View>
              {videoSearchVisible ? <View style={{height:43,marginTop:11,flexDirection:'row',alignItems:'center',paddingHorizontal:13,borderRadius:22,backgroundColor:'rgba(13,20,34,0.96)',borderWidth:1,borderColor:'rgba(255,255,255,0.2)'}}>
                <Search size={17} color="#FFFFFF"/><TextInput autoFocus style={{flex:1,color:'#FFFFFF',fontSize:13,paddingVertical:0,paddingHorizontal:10}} value={videoSearch} onChangeText={setVideoSearch} placeholder="Pesquisar vídeos ou criadores" placeholderTextColor="rgba(255,255,255,0.62)" returnKeyType="search" onSubmitEditing={()=>selectVideoFilter(videoFilter)}/>
                {videoSearch ? <Pressable onPress={()=>{setVideoSearch('');setVideoFilter('Para ti');setSelectedVideo(videos[0]||null);}}><X size={17} color="#FFFFFF"/></Pressable> : null}
              </View> : null}
            </View>
            <View pointerEvents="none" style={{position:'absolute',left:0,right:0,bottom:0,height:390,zIndex:1}}>
              <SvgXml xml={VIDEO_BOTTOM_GRADIENT} width="100%" height="100%"/>
            </View>
            <View style={{position:'absolute',right:10,bottom:Platform.OS==='android'?145:160,alignItems:'center',gap:13}}>
              <View style={{width:56,height:59,alignItems:'center',justifyContent:'flex-start'}}>
                <Pressable onPress={()=>{setSelectedVideo(null);openPublicProfile(selectedVideo.author_id);}} accessibilityRole="button" accessibilityLabel="Abrir perfil do criador" style={{width:53,height:53,borderRadius:27,borderWidth:2.5,borderColor:'#FFFFFF',backgroundColor:'#075BEB',overflow:'hidden',alignItems:'center',justifyContent:'center'}}>
                  {selectedVideo.author?.avatar_url?<Image source={{uri:selectedVideo.author.avatar_url}} style={{width:49,height:49,borderRadius:25}}/>:<Text style={{fontSize:20,fontWeight:'900',color:'#FFFFFF'}}>{(selectedVideo.author?.display_name||selectedVideo.author?.username||'K').slice(0,1).toUpperCase()}</Text>}
                </Pressable>
                {selectedVideo.author_id!==session?.user?.id?<Pressable onPress={()=>toggleFollow(selectedVideo.author_id)} accessibilityRole="button" accessibilityLabel={followingIds.includes(selectedVideo.author_id)?'Deixar de seguir':'Seguir criador'} style={{position:'absolute',bottom:-1,width:23,height:23,borderRadius:12,backgroundColor:'#0878FF',borderWidth:1.5,borderColor:'#FFFFFF',alignItems:'center',justifyContent:'center'}}><Plus size={14} color="#FFFFFF"/></Pressable>:null}
              </View>
              <Pressable onPress={()=>{const liked=!!videoMetrics[selectedVideo.post_id]?.liked;if(!liked)setVideoHeartBurst(value=>value+1);if(selectedVideo.post_id)togglePostLike(selectedVideo.post_id);}} style={{width:54,height:59,borderRadius:18,backgroundColor:'rgba(3,10,22,0.24)',alignItems:'center',justifyContent:'center',gap:3}} accessibilityRole="button" accessibilityLabel="Gostar do vídeo"><Heart size={31} color={videoMetrics[selectedVideo.post_id]?.liked?'#FF315B':'#FFFFFF'} fill={videoMetrics[selectedVideo.post_id]?.liked?'#FF315B':'none'}/><Text style={{fontSize:11,fontWeight:'900',color:'#FFFFFF'}}>{videoMetrics[selectedVideo.post_id]?.likes||0}</Text></Pressable>
              <Pressable onPress={()=>{const id=selectedVideo.post_id;if(id){setVideoCommentsVisible(true);loadPostComments(id,{keepTab:true});}}} style={{width:54,height:59,borderRadius:18,backgroundColor:'rgba(3,10,22,0.24)',alignItems:'center',justifyContent:'center',gap:3}} accessibilityRole="button" accessibilityLabel="Ver comentários"><MessageCircle size={29} color="#FFFFFF"/><Text style={{fontSize:11,fontWeight:'900',color:'#FFFFFF'}}>{videoMetrics[selectedVideo.post_id]?.comments||0}</Text></Pressable>
              <Pressable onPress={()=>openInternalShare({type:'video',id:selectedVideo.id,title:selectedVideo.caption||'Vídeo KONECTA'})} style={{width:58,height:60,borderRadius:18,backgroundColor:'rgba(3,10,22,0.24)',alignItems:'center',justifyContent:'center',gap:3}} accessibilityRole="button" accessibilityLabel="Partilhar vídeo"><Share2 size={29} color="#FFFFFF"/><Text style={{fontSize:11,fontWeight:'800',color:'#FFFFFF'}}>Partilhar</Text></Pressable>
              <Pressable onPress={()=>setVideoOptionsOpen(true)} style={{width:54,height:56,borderRadius:18,backgroundColor:'rgba(3,10,22,0.24)',alignItems:'center',justifyContent:'center'}} accessibilityRole="button" accessibilityLabel="Mais opções do vídeo"><MoreHorizontal size={29} color="#FFFFFF"/><Text style={{fontSize:10,fontWeight:'800',color:'#FFFFFF'}}>Opções</Text></Pressable>
              {selectedVideo.music_track ? <Pressable onPress={()=>openMusicTrack(selectedVideo.music_track)} accessibilityRole="button" accessibilityLabel="Abrir música deste vídeo" style={{width:54,height:54,alignItems:'center',justifyContent:'center'}}>
                <Animated.View style={{width:48,height:48,borderRadius:24,borderWidth:2,borderColor:'#FFFFFF',backgroundColor:'#111827',overflow:'hidden',alignItems:'center',justifyContent:'center',transform:[{rotate:videoMusicDiscRotate}]}}>
                  {selectedVideo.music_track.cover_url ? <Image source={{uri:selectedVideo.music_track.cover_url}} style={{width:44,height:44,borderRadius:22}}/> : <View style={{width:18,height:18,borderRadius:9,backgroundColor:'#FFFFFF',alignItems:'center',justifyContent:'center'}}><View style={{width:5,height:5,borderRadius:3,backgroundColor:'#111827'}}/></View>}
                </Animated.View>
              </Pressable> : null}
            </View>
            <View style={{position:'absolute',left:14,right:82,bottom:Platform.OS==='android'?101:114,paddingTop:10,paddingBottom:9,paddingHorizontal:11,borderRadius:18,backgroundColor:'rgba(3,10,22,0.20)',borderWidth:1,borderColor:'rgba(255,255,255,0.08)'}}>
              <Pressable onPress={()=>openPublicProfile(selectedVideo.author_id)} style={{flexDirection:'row',alignItems:'center',gap:8}}>
                {selectedVideo.author?.avatar_url?<Image source={{uri:selectedVideo.author.avatar_url}} style={{width:39,height:39,borderRadius:20,backgroundColor:'#075BEB'}}/>:<View style={{width:39,height:39,borderRadius:20,backgroundColor:'#075BEB',alignItems:'center',justifyContent:'center'}}><Text style={{fontSize:16,fontWeight:'900',color:'#FFFFFF'}}>{(selectedVideo.author?.display_name||selectedVideo.author?.username||'K').slice(0,1).toUpperCase()}</Text></View>}
                <View style={{flex:1,minWidth:0}}><View style={{flexDirection:'row',alignItems:'center',gap:5}}><Text numberOfLines={1} style={{fontSize:13,fontWeight:'900',color:'#FFFFFF',flexShrink:1}}>{selectedVideo.author?.display_name||selectedVideo.author?.username||'Membro KONECTA'}</Text>{selectedVideo.author?.is_verified===true?<VerifiedBadge size={14}/>:null}</View><Text numberOfLines={1} style={{fontSize:10,color:'#BBC6D6',marginTop:2}}>{selectedVideo.author?.username?'@'+selectedVideo.author.username:''}</Text></View>
                {selectedVideo.author_id!==session?.user?.id?<Pressable onPress={()=>toggleFollow(selectedVideo.author_id)} style={{paddingHorizontal:12,paddingVertical:7,borderRadius:18,borderWidth:1,borderColor:'rgba(255,255,255,0.3)',backgroundColor:followingIds.includes(selectedVideo.author_id)?'rgba(255,255,255,0.1)':'#0874FF'}}><Text style={{fontSize:10,fontWeight:'900',color:'#FFFFFF'}}>{followingIds.includes(selectedVideo.author_id)?'A seguir':'Seguir'}</Text></Pressable>:null}
              </Pressable>
              {!!selectedVideo.caption ? <LinkifiedText style={{fontSize:13,lineHeight:18,color:'#FFFFFF',marginTop:10}}>{selectedVideo.caption}</LinkifiedText> : null}
              {selectedVideo.music_track ? <Pressable onPress={()=>openMusicTrack(selectedVideo.music_track)} style={{flexDirection:'row',alignItems:'center',gap:9,marginTop:8,paddingHorizontal:0,paddingVertical:5,borderRadius:0,backgroundColor:'transparent',borderWidth:0}}><Music2 size={16} color="#FFFFFF"/><Text numberOfLines={1} style={{fontSize:11,fontWeight:'800',color:'#FFFFFF',flex:1}}>{selectedVideo.music_track.title||'Som deste vídeo'} · {selectedVideo.music_track.artist||'KONECTA Music'}</Text><ChevronRight size={15} color="#FFFFFF"/></Pressable> : null}
              <Text style={{fontSize:10,color:'#BAC5D5',marginTop:8}}>⌃  Desliza para cima para o próximo vídeo</Text>
            </View>
            {videoInlineComments.length ? <View pointerEvents="none" style={{position:'absolute',left:14,bottom:Platform.OS==='android'?228:244,maxWidth:'70%',gap:6}}>{videoInlineComments.slice(-1).map(comment=><FloatingVideoComment key={comment.id} comment={comment}/>)}</View> : null}
            <FloatingVideoHeart trigger={videoHeartBurst}/>
            <View style={{position:'absolute',left:0,right:0,bottom:0,zIndex:40}}>
              <NativeBottomNav current="" dark user={session?.user} unread={notifications.filter(item=>!item.read_at).length}
                onSelect={id=>{const target={home:'Início',community:'Feed',explore:'Explorar',profile:'Perfil'}[id];setSelectedVideo(null);if(target)setTab(target);}}
                onOpenAuth={()=>{setSelectedVideo(null);setAuthMode('login');setSession(null);}}
                onOpenCreateMenu={()=>{setSelectedVideo(null);setCreateMenuOpen(true);}}
              />
            </View>
          </View> : null}
        </Modal>
        <NativePostOptionsModal visible={videoOptionsOpen} post={selectedVideo?.post_id?{id:selectedVideo.post_id,author_id:selectedVideo.author_id,body:selectedVideo.caption||'',video_url:selectedVideo.video_url}:null} userId={session?.user?.id} isAdmin={isAdmin} supabase={supabase} onClose={()=>setVideoOptionsOpen(false)} onCompleted={async()=>{setVideoOptionsOpen(false);await loadVideos();if(selectedVideo?.post_id){const refreshed=videos.find(v=>v.post_id===selectedVideo.post_id);if(refreshed)setSelectedVideo(refreshed);else setSelectedVideo(null);}}}/>
        <Modal visible={videoCommentsVisible} transparent animationType="slide" onRequestClose={()=>setVideoCommentsVisible(false)}>
          <View style={{flex:1,justifyContent:'flex-end',backgroundColor:'rgba(0,0,0,0.48)'}}><View style={{height:'78%',backgroundColor:COLORS.white,borderTopLeftRadius:22,borderTopRightRadius:22,paddingTop:14,paddingHorizontal:16,paddingBottom:Platform.OS==='ios'?24:12}}>
            <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',paddingBottom:12,borderBottomWidth:1,borderBottomColor:COLORS.border}}><Text style={{fontSize:18,fontWeight:'900',color:COLORS.navy}}>Comentários e respostas</Text><Pressable onPress={()=>setVideoCommentsVisible(false)} style={styles.chatCircle}><X size={19} color={COLORS.text}/></Pressable></View>
            <ScrollView style={{flex:1}} contentContainerStyle={{paddingVertical:12}} keyboardShouldPersistTaps="handled">{postComments.filter(comment=>!comment.parent_comment_id||!postComments.some(parent=>parent.id===comment.parent_comment_id)).map(comment=>{const replies=postComments.filter(reply=>reply.parent_comment_id===comment.id);return <View key={comment.id} style={styles.commentItem}><Pressable onPress={()=>openPublicProfile(comment.author_id)} style={{flexDirection:'row',alignItems:'center',gap:5,alignSelf:'flex-start'}}><Text style={[styles.author,{fontSize:12}]}>{comment.profiles?.display_name||comment.profiles?.username||'Membro KONECTA'}</Text>{comment.profiles?.is_verified===true?<VerifiedBadge size={14}/>:null}</Pressable><Text style={styles.commentText}>{comment.body}</Text>{comment.sticker?.image_url?(String(comment.sticker.image_url).startsWith('data:image/svg+xml')?<SvgXml xml={decodeURIComponent(String(comment.sticker.image_url).split(',').slice(1).join(','))} width={104} height={104}/>:<Image source={{uri:comment.sticker.image_url}} style={{width:104,height:104,resizeMode:'contain',marginTop:6}}/>):null}<View style={{flexDirection:'row',gap:18,marginTop:7}}><Pressable onPress={()=>{setCommentReplyTo(comment);setCommentDraft('');}}><Text style={styles.refresh}>Responder</Text></Pressable><Text style={styles.date}>{replies.length} respostas</Text></View>{replies.map(reply=><View key={reply.id} style={{marginLeft:20,marginTop:10,paddingLeft:10,borderLeftWidth:2,borderLeftColor:COLORS.primarySoft}}><Pressable onPress={()=>openPublicProfile(reply.author_id)} style={{flexDirection:'row',alignItems:'center',gap:5,alignSelf:'flex-start'}}><Text style={[styles.author,{fontSize:12}]}>{reply.profiles?.display_name||reply.profiles?.username||'Membro KONECTA'}</Text>{reply.profiles?.is_verified===true?<VerifiedBadge size={14}/>:null}</Pressable><Text style={styles.commentText}>{reply.body}</Text>{reply.sticker?.image_url?(String(reply.sticker.image_url).startsWith('data:image/svg+xml')?<SvgXml xml={decodeURIComponent(String(reply.sticker.image_url).split(',').slice(1).join(','))} width={88} height={88}/>:<Image source={{uri:reply.sticker.image_url}} style={{width:88,height:88,resizeMode:'contain',marginTop:5}}/>):null}<Pressable onPress={()=>{setCommentReplyTo(comment);setCommentDraft('');}}><Text style={styles.refresh}>Responder</Text></Pressable></View>)}</View>;})}{!postComments.length?<Text style={styles.empty}>Ainda não há comentários. Sê o primeiro a comentar.</Text>:null}</ScrollView>
            <View style={styles.commentComposer}>
              <Pressable onPress={openCommentStickerPicker} accessibilityRole="button" accessibilityLabel="Abrir loja de stickers" style={{width:42,height:42,borderRadius:21,backgroundColor:COLORS.primarySoft,alignItems:'center',justifyContent:'center',marginRight:7}}><Text style={{fontSize:20}}>☺</Text></Pressable>
              <View style={{flex:1}}>
                {commentReplyTo?<View style={{flexDirection:'row',justifyContent:'space-between',paddingBottom:4}}><Text style={styles.date}>A responder a {commentReplyTo.profiles?.display_name||'este comentário'}</Text><Pressable onPress={()=>setCommentReplyTo(null)}><Text style={styles.refresh}>Cancelar</Text></Pressable></View>:null}
                {selectedCommentSticker?<View style={{flexDirection:'row',alignItems:'center',gap:7,marginBottom:5}}>{String(selectedCommentSticker.image_url||'').startsWith('data:image/svg+xml')?<SvgXml xml={decodeURIComponent(String(selectedCommentSticker.image_url).split(',').slice(1).join(','))} width={42} height={42}/>:<Image source={{uri:selectedCommentSticker.image_url}} style={{width:42,height:42,resizeMode:'contain'}}/>}<Text numberOfLines={1} style={{fontSize:10,color:COLORS.primary,fontWeight:'800',flex:1}}>{selectedCommentSticker.name}</Text><Pressable onPress={()=>setSelectedCommentSticker(null)}><X size={16} color={COLORS.muted}/></Pressable></View>:null}
                <TextInput style={[styles.input,styles.commentInput]} value={commentDraft} onChangeText={setCommentDraft} placeholder={commentReplyTo?'Escreve uma resposta…':'Escreve um comentário…'} placeholderTextColor={COLORS.muted}/>
              </View>
              <Pressable style={styles.sendButton} onPress={publishComment}><Text style={styles.sendButtonText}>Enviar</Text></Pressable>
            </View>
          </View></View>
        </Modal>
      </View>}
      {tab === 'Música' && <View style={styles.musicPage}>
        <View style={styles.musicHeader}><Pressable onPress={() => setTab('Início')} style={{flexDirection:'row',alignItems:'center',gap:5,paddingVertical:6,paddingRight:8}} accessibilityRole="button" accessibilityLabel="Voltar ao início"><ChevronLeft size={21} color={COLORS.primary}/><Text style={styles.refresh}>Voltar</Text></Pressable><Text style={styles.musicTitle}>Biblioteca de música</Text><Pressable onPress={loadMusicLibrary}><Text style={styles.refresh}>Atualizar</Text></Pressable></View>
        <TextInput style={styles.musicSearch} value={musicSearch} onChangeText={setMusicSearch} placeholder="Pesquisar música" placeholderTextColor={COLORS.muted}/>
        <View style={styles.musicTabs}>{['Para ti','Tendências','Favoritos'].map(label=><Pressable key={label} onPress={() => setMusicLibraryTab(label)} style={styles.musicTab}><Text style={[styles.musicTabText,musicLibraryTab===label&&styles.musicTabTextActive]}>{label}</Text><View style={musicLibraryTab===label?styles.musicTabUnderline:null}/></Pressable>)}</View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{maxHeight:42,marginBottom:8}}><Pressable onPress={() => setSelectedMusicCategory('all')} style={[styles.categoryChip,selectedMusicCategory==='all'&&styles.categoryChipActive]}><Text style={[styles.categoryChipText,selectedMusicCategory==='all'&&styles.categoryChipTextActive]}>Todas</Text></Pressable>{musicCategories.map(category=><Pressable key={category.id} onPress={() => setSelectedMusicCategory(category.id)} style={[styles.categoryChip,selectedMusicCategory===category.id&&styles.categoryChipActive]}><Text style={[styles.categoryChipText,selectedMusicCategory===category.id&&styles.categoryChipTextActive]}>{category.name}</Text></Pressable>)}</ScrollView>
        {activeMusicTrack ? <View style={styles.musicNow}><Text style={styles.musicNowLabel}>A OUVIR AGORA</Text><Text style={styles.author}>{activeMusicTrack.title}</Text><Text style={styles.date}>{activeMusicTrack.artist || 'Artista KONECTA'}</Text><View style={styles.musicPlaybackRow}><Pressable onPress={() => musicStatus.playing ? musicPlayer.pause() : musicPlayer.play()} style={styles.musicPlayButton}><View style={{flexDirection:'row',alignItems:'center',gap:6}}>{musicStatus.playing?<Pause size={16} color={COLORS.white}/>:<Play size={16} color={COLORS.white}/>}<Text style={styles.musicPlayText}>{musicStatus.playing?'Pausar':'Ouvir'}</Text></View></Pressable><Text style={styles.date}>{_formatMusicTime((musicStatus.currentTime||0)*1000)} / {_formatMusicTime((musicStatus.duration||0)*1000)}</Text></View></View> : null}
        {musicLoading ? <ActivityIndicator color={COLORS.primary} style={{marginTop:24}}/> : <FlatList data={musicTracks.filter(track => {const q=musicSearch.trim().toLowerCase();return (!q||(track.title||'').toLowerCase().includes(q)||(track.artist||'').toLowerCase().includes(q)||(track.album||'').toLowerCase().includes(q))&&(selectedMusicCategory==='all'||track.category_id===selectedMusicCategory)&&(musicLibraryTab!=='Favoritos'||musicFavorites.includes(track.id));}).sort((a,b)=>musicLibraryTab==='Tendências'?new Date(b.published_at||b.created_at||0)-new Date(a.published_at||a.created_at||0):(a.title||'').localeCompare(b.title||''))} keyExtractor={track=>track.id} contentContainerStyle={{paddingBottom:20}} ListEmptyComponent={<Text style={styles.empty}>Ainda não há músicas publicadas nesta categoria.</Text>} renderItem={({item})=><View style={styles.musicTrackRow}>
          {item.cover_url?<Image source={{uri:item.cover_url}} style={styles.musicCover}/>:<View style={styles.musicCoverPlaceholder}><Music2 size={23} color={COLORS.primary}/></View>}
          <View style={{flex:1,minWidth:0}}><Text style={styles.author} numberOfLines={1}>{item.title}</Text><Text style={styles.date} numberOfLines={1}>{item.artist||'Artista KONECTA'} · {_formatMusicTime(item.duration_ms || (item.duration||0)*1000)}</Text></View>
          <Pressable onPress={() => toggleMusicFavorite(item.id)} style={styles.musicFavoriteButton}><Heart size={18} color={musicFavorites.includes(item.id)?COLORS.danger:COLORS.muted} fill={musicFavorites.includes(item.id)?COLORS.danger:'none'}/></Pressable>
          <Pressable onPress={() => openMusicTrack(item)} style={styles.musicSmallButton}><Play size={16} color={COLORS.white}/></Pressable>
          <Pressable onPress={() => chooseMusicForPost(item)} style={styles.musicUseButton}><Text style={styles.musicUseText}>Usar</Text></Pressable>
        </View>}/>}
        {pickedMusicTrack ? <View style={styles.musicEditBox}>
          <Text style={styles.author}>Editar trecho: {pickedMusicTrack.title}</Text>
          <Text style={styles.date}>Início {_formatMusicTime(musicTrimStartMs)} · Fim {_formatMusicTime(musicTrimEndMs)}</Text>
          <View style={styles.musicAdjustRow}><Text style={styles.musicAdjustLabel}>Início</Text><Pressable style={styles.musicAdjustButton} onPress={() => adjustMusicTrim('start',-5000)}><Text>− 5s</Text></Pressable><Pressable style={styles.musicAdjustButton} onPress={() => adjustMusicTrim('start',5000)}><Text>+ 5s</Text></Pressable></View>
          <View style={styles.musicAdjustRow}><Text style={styles.musicAdjustLabel}>Fim</Text><Pressable style={styles.musicAdjustButton} onPress={() => adjustMusicTrim('end',-5000)}><Text>− 5s</Text></Pressable><Pressable style={styles.musicAdjustButton} onPress={() => adjustMusicTrim('end',5000)}><Text>+ 5s</Text></Pressable></View>
          <View style={styles.musicAdjustRow}><Text style={styles.musicAdjustLabel}>Volume {Math.round(musicVolume*100)}%</Text><Pressable style={styles.musicAdjustButton} onPress={() => changeMusicVolume(-0.1)}><Text>−</Text></Pressable><Pressable style={styles.musicAdjustButton} onPress={() => changeMusicVolume(0.1)}><Text>+</Text></Pressable></View>
          <Pressable style={styles.musicPreviewButton} onPress={() => openMusicTrack(pickedMusicTrack,{startMs:musicTrimStartMs,endMs:musicTrimEndMs,volume:musicVolume})}><View style={{flexDirection:'row',alignItems:'center',gap:7}}><Play size={16} color={COLORS.white}/><Text style={styles.musicPreviewText}>Ouvir trecho selecionado</Text></View></Pressable>
          <Pressable style={styles.createPublishButton} onPress={() => {setTab('Criar');}}><Text style={styles.createPublishText}>Usar esta música na publicação</Text></Pressable>
        </View> : null}
      </View>}
      {tab === 'Publicar Ideia' && <NativeIdeaComposer supabase={supabase} userId={session?.user?.id} onBack={() => setTab('Início')} onPublished={() => { setTab('Explorar'); }} />}
      {tab === 'Publicar Livro' && <NativeBookComposer supabase={supabase} userId={session?.user?.id} onBack={() => setTab('Biblioteca')} onPublished={() => { setTab('Biblioteca'); loadBooks(''); }} />}
      {tab === 'Biblioteca' && <View style={styles.page}>
        {selectedChapter ? <>
          <View style={styles.feedHeader}><Pressable onPress={() => setSelectedChapter(null)} style={{flexDirection:'row',alignItems:'center'}}><ChevronLeft size={18} color={COLORS.primary}/><Text style={styles.refresh}>Capítulos</Text></Pressable><Text style={styles.date}>Capítulo {selectedChapter.chapter_number || ''}</Text></View>
          <Text style={styles.sectionTitle}>{selectedChapter.title}</Text>
          <FlatList data={[selectedChapter]} keyExtractor={x => x.id} renderItem={({item}) => <Text style={styles.chapterText}>{item.content || 'Este capítulo ainda não tem texto.'}</Text>} />
        </> : selectedBook ? <>
          <View style={styles.feedHeader}><Pressable onPress={() => setSelectedBook(null)} style={{flexDirection:'row',alignItems:'center'}}><ChevronLeft size={18} color={COLORS.primary}/><Text style={styles.refresh}>Biblioteca</Text></Pressable><Text style={styles.date}>{selectedBook.genre || 'Livro'}</Text></View>
          <Text style={styles.sectionTitle}>{selectedBook.title}</Text>
          {selectedBook.subtitle ? <Text style={styles.bookSubtitle}>{selectedBook.subtitle}</Text> : null}
          <Text style={styles.bookSynopsis}>{selectedBook.synopsis || 'Sem sinopse disponível.'}</Text>
          <Text style={styles.date}>Autor: {selectedBook.author?.display_name || selectedBook.author?.username || 'Autor KONECTA'}</Text>
          <Text style={styles.commentsTitle}>Capítulos</Text>
          <FlatList data={selectedBook.book_chapters || []} keyExtractor={x => x.id} ListEmptyComponent={<Text style={styles.empty}>Este livro ainda não tem capítulos publicados.</Text>} renderItem={({item}) => <Pressable style={styles.personRow} onPress={() => setSelectedChapter(item)}><View style={{flex:1}}><Text style={styles.author}>{item.chapter_number ? item.chapter_number + '. ' : ''}{item.title}</Text><Text style={styles.date}>Ler capítulo</Text></View><Text style={styles.refresh}>Ler</Text></Pressable>}/>
          {selectedBook.pdf_url ? <Pressable style={styles.videoOpen} onPress={() => { setPdfReaderPage(1); setPdfReaderBook(selectedBook); }}><Text style={styles.videoOpenText}>Ler PDF dentro da KONECTA</Text></Pressable> : null}
          <NativeBookReviews supabase={supabase} userId={session?.user?.id} book={selectedBook} />
        </> : <>
          <View style={styles.feedHeader}><Pressable onPress={() => setTab('Mais')} accessibilityRole="button" accessibilityLabel="Voltar" style={{flexDirection:'row',alignItems:'center',gap:4,paddingVertical:7,paddingRight:8}}><ChevronLeft size={21} color={COLORS.primary}/><Text style={styles.refresh}>Voltar</Text></Pressable><Text style={[styles.sectionTitle,{flex:1}]}>Biblioteca de livros</Text><Pressable onPress={() => loadBooks()}><Text style={styles.refresh}>Atualizar</Text></Pressable></View>
          <View style={styles.searchRow}><TextInput style={[styles.input,styles.searchInput]} value={bookSearch} onChangeText={setBookSearch} placeholder="Pesquisar livros, autores ou género" placeholderTextColor={COLORS.muted} onSubmitEditing={() => loadBooks()}/><Pressable style={styles.searchButton} onPress={() => loadBooks()}><Text style={styles.searchButtonText}>Pesquisar</Text></Pressable></View>
          {booksLoading ? <ActivityIndicator color={COLORS.navy} style={{marginTop:24}}/> : <FlatList data={books} keyExtractor={b => b.id} numColumns={2} columnWrapperStyle={{gap:12}} contentContainerStyle={{paddingBottom:24}} ListEmptyComponent={<Text style={styles.empty}>Ainda não há livros disponíveis.</Text>} renderItem={({item}) => <Pressable style={styles.bookGridTile} onPress={() => openBook(item)}>{item.cover_url ? <Image source={{uri:item.cover_url}} style={styles.bookGridCover} resizeMode="cover"/> : <View style={styles.bookGridCoverFallback}><BookOpen size={42} color={COLORS.primary} style={{marginBottom:12}}/><Text style={styles.bookGridFallbackTitle} numberOfLines={3}>{item.title}</Text></View>}<Text style={styles.bookGridTitle} numberOfLines={2}>{item.title}</Text><Text style={styles.bookGridAuthor} numberOfLines={1}>{item.author?.display_name || item.author?.username || 'Autor KONECTA'}</Text><Text style={styles.bookGridMeta}>{item.book_chapters?.length || 0} capítulos</Text></Pressable>}/>}
        </>}
      </View>}
      {tab === 'Perfil' && <ScrollView style={styles.profilePage} showsVerticalScrollIndicator={false} onScroll={handleMainScroll} scrollEventThrottle={16} contentContainerStyle={{paddingBottom:24}}>
        <View style={styles.profileIdentity}>
          <Pressable onPress={changeAvatar} disabled={avatarSaving} style={styles.profileAvatarWrap}>
            {myProfile?.avatar_url ? <Image source={{uri:myProfile.avatar_url}} style={styles.profileAvatar}/> : <View style={styles.profileAvatarFallback}><Text style={styles.profileAvatarInitial}>{(myProfile?.display_name || myProfile?.username || session.user.email || 'K').slice(0,1).toUpperCase()}</Text></View>}
            <View style={styles.profileAvatarEdit}><Plus size={22} color={COLORS.white}/></View>
          </Pressable>
          <View style={styles.profileIdentityText}>
            <View style={{flexDirection:'row',alignItems:'center',gap:5}}><Text style={styles.profileName}>{myProfile?.display_name || 'Membro KONECTA'}</Text>{myProfile?.is_verified === true ? <BadgeCheck size={16} color={COLORS.primary} fill={COLORS.primary}/> : null}</View>
            <Text style={styles.profileUsername}>{myProfile?.username ? '@'+myProfile.username : session.user.email}</Text>
            <Text style={styles.profileBio}>A tua presença na comunidade KONECTA.</Text>
            {avatarSaving ? <Text style={styles.profileHint}>A atualizar fotografia…</Text> : null}
          </View>
        </View>
        <View style={styles.profileStats}>
          <View style={styles.profileStat}><Text style={styles.profileStatNumber}>{profileStats.posts}</Text><Text style={styles.profileStatLabel}>Publicações</Text></View>
          <Pressable style={styles.profileStat} onPress={() => {setTab('Explorar');loadPeople('');}}><Text style={styles.profileStatNumber}>{profileStats.followers}</Text><Text style={styles.profileStatLabel}>Seguidores</Text></Pressable>
          <Pressable style={styles.profileStat} onPress={() => {setTab('Explorar');loadPeople('');}}><Text style={styles.profileStatNumber}>{profileStats.following}</Text><Text style={styles.profileStatLabel}>A seguir</Text></Pressable>
        </View>
        <View style={styles.profileButtons}>
          <Pressable style={styles.profileEditButton} onPress={() => setProfileTab(profileTab==='Mais'?'Posts':'Mais')}><Text style={styles.profileEditText}>Editar perfil</Text></Pressable>
          <Pressable style={styles.profileMessageButton} onPress={() => setTab('Definições')}><Text style={styles.profileMessageText}>Definições</Text></Pressable>
        </View>
        {profileTab==='Mais' ? <View style={styles.profileEditForm}>
          <Text style={styles.profileFormTitle}>Editar informações</Text>
          <TextInput style={styles.input} value={profileNameDraft} onChangeText={setProfileNameDraft} placeholder="Nome de apresentação" placeholderTextColor={COLORS.muted}/>
          <TextInput style={styles.input} value={profileUsernameDraft} onChangeText={setProfileUsernameDraft} placeholder="Nome de utilizador" placeholderTextColor={COLORS.muted} autoCapitalize="none"/>
          <Action title={profileSaving?'A guardar…':'Guardar perfil'} disabled={profileSaving} onPress={saveProfile}/>
          <Pressable onPress={loadMyProfile}><Text style={styles.refresh}>Atualizar perfil</Text></Pressable>
          <Pressable style={{paddingVertical:12}} onPress={() => supabase.auth.signOut()}><Text style={{color:COLORS.danger,fontWeight:'700'}}>Terminar sessão</Text></Pressable>
        </View> : <>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.profileTabs}>
            {['Posts','Videos','Ideias','Projectos','Eventos','Mais'].map(label=><Pressable key={label} onPress={()=>setProfileTab(label)} style={[styles.profileTab,profileTab===label&&styles.profileTabActive]}><Text style={[styles.profileTabText,profileTab===label&&styles.profileTabTextActive]}>{label}</Text></Pressable>)}
          </ScrollView>
          {profileTab==='Posts' || profileTab==='Videos' || profileTab==='Ideias' || profileTab==='Mais' ?
            <View style={styles.profileGrid}>
              {profilePosts.filter(p=>profileTab==='Posts'||profileTab==='Mais'||(profileTab==='Videos'&&p.video)||(profileTab==='Ideias'&&!p.video&&!p.image_url)).map(p=>
                <Pressable key={p.id} style={styles.profileGridTile} onPress={()=>{const snapshot={...p,author_id:session.user.id,video_url:p.video?.video_url||null};void loadPostComments(p.id,{post:snapshot});}}>
                  {p.image_url ? <Image source={{uri:p.image_url}} style={styles.profileGridImage}/> : p.video?.thumbnail_url ? <Image source={{uri:p.video.thumbnail_url}} style={styles.profileGridImage}/> : <View style={styles.profileGridText}><Text style={styles.profileGridTextBody} numberOfLines={5}>{p.body || 'Publicação KONECTA'}</Text>{p.video ? <View style={{flexDirection:'row',alignItems:'center',gap:4}}><Play size={13} color={COLORS.white}/><Text style={styles.profileGridVideo}>Vídeo</Text></View> : null}</View>}
                </Pressable>)}
              {!profilePosts.length ? <Text style={styles.empty}>Ainda não tens publicações publicadas.</Text> : null}
            </View> : profileTab==='Projectos' ?
            <View style={styles.profileList}>{projects.filter(p=>p.owner_id===session.user.id).map(p=><Pressable key={p.id} style={styles.profileListRow} onPress={()=>{setSelectedEntity({kind:'project',id:p.id,returnTab:'Perfil'});setTab('Detalhes');}}><Text style={styles.author}>{p.title}</Text><Text style={styles.date}>{p.description || 'Projeto KONECTA'}</Text></Pressable>)}{!projects.some(p=>p.owner_id===session.user.id)?<Text style={styles.empty}>Os teus projetos aparecerão aqui.</Text>:null}</View> :
            <View style={styles.profileList}><Text style={styles.empty}>Os teus eventos aparecerão aqui quando forem carregados.</Text></View>}
          <Text style={styles.profileFooter}>KONECTA · {profileTab}</Text>
        </>}
      </ScrollView>}
      {tab === 'Centro de políticas' && <NativePolicyCenterScreen onBack={() => setTab('Mais')} />}
      {tab === 'Planos' && <NativePlansScreen supabase={supabase} userId={session.user.id} onBack={() => setTab('Mais')} />}
      {tab === 'Desafios' && <NativeChallengesScreen supabase={supabase} userId={session.user.id} onBack={() => setTab('Mais')} />}
      {tab === 'Definições' && <NativeSettingsScreen supabase={supabase} userId={session.user.id} email={session.user.email} onPushToggle={async enabled => enabled ? await activateNativePush(false) : await deactivateNativePush()} onBack={() => setTab('Mais')} onSignOut={() => Alert.alert('Terminar sessão?','Vais sair da tua conta KONECTA.',[{text:'Cancelar',style:'cancel'},{text:'Sair',style:'destructive',onPress:()=>supabase.auth.signOut()}])} />}
      {tab === 'Notificações' && <NativeNotificationsScreen notifications={notifications} loading={notificationsLoading} onRefresh={loadNotifications} onRead={openNotification} onMarkAllRead={markAllNotificationsRead} onActivatePush={()=>activateNativePush(false)} pushBusy={pushBusy} pushStatus={pushStatus} onBack={() => setTab('Mais')} />}
      {tab === 'Verificação' && <NativeVerificationScreen supabase={supabase} userId={session.user.id} onBack={() => setTab('Mais')} />}
      {tab === 'Destaques' && <DestaqueScreen supabase={supabase} userId={session.user.id} onBack={() => setTab('Mais')} onPlayMusic={track=>openMusicTrack(track)} onOpenAuthor={authorId=>openPublicProfile(authorId)} onLike={togglePostLike} onComment={item=>{const postId=item.post_id||item.content_id;if(postId)loadPostComments(postId,{post:{id:postId,body:item.title||item.summary||'',author_id:item.author_id||null,created_at:item.created_at||null,media:item.display_image_url?[{media_type:'image',media_url:item.display_image_url}]:[]}});}} onShare={item=>openInternalShare({type:'post',id:item.post_id||item.content_id,title:item.title||'Conteúdo em destaque'})} onOpenPin={async item=>{
        if(item.video_id){
          const {data,error}=await supabase.from('videos').select('id,post_id,author_id,video_url,thumbnail_url,music_track_id,created_at,status').eq('id',item.video_id).maybeSingle();
          if(error||!data){console.warn('[KONECTA Destaques] vídeo indisponível:',error?.message||'sem registo');return;}
          const [postRes,trackRes,authorRes]=await Promise.all([
            data.post_id?supabase.from('posts').select('id,body,music_track_id').eq('id',data.post_id).maybeSingle():Promise.resolve({data:null}),
            data.music_track_id?supabase.from('music_tracks').select('id,title,artist,audio_url,cover_url').eq('id',data.music_track_id).maybeSingle():Promise.resolve({data:null}),
            data.author_id?supabase.from('profiles').select('user_id,display_name,username,avatar_url, is_verified').eq('user_id',data.author_id).maybeSingle():Promise.resolve({data:null})
          ]);
          setSelectedVideo({...data,caption:postRes.data?.body||'',music_track:trackRes.data||null,author:authorRes.data||{}});setTab('Vídeos');return;
        }
        const pinnedPostId=item.post_id||item.content_id;
        if(pinnedPostId){
          const {data:post,error}=await supabase.from('posts').select('id,body,author_id,music_track_id').eq('id',pinnedPostId).maybeSingle();
          if(error||!post){console.warn('[KONECTA Destaques] publicação indisponível:',error?.message||'sem registo');return;}
          const [mediaRes,videoRes,trackRes,authorRes]=await Promise.all([
            supabase.from('post_media').select('post_id,media_url,media_type,position').eq('post_id',post.id).order('position',{ascending:true}),
            supabase.from('videos').select('id,post_id,author_id,video_url,thumbnail_url,music_track_id,created_at,status').eq('post_id',post.id).eq('status','published').maybeSingle(),
            post.music_track_id?supabase.from('music_tracks').select('id,title,artist,audio_url,cover_url').eq('id',post.music_track_id).maybeSingle():Promise.resolve({data:null}),
            post.author_id?supabase.from('profiles').select('user_id,display_name,username,avatar_url, is_verified').eq('user_id',post.author_id).maybeSingle():Promise.resolve({data:null})
          ]);
          if(videoRes.data){setSelectedVideo({...videoRes.data,caption:post.body||'',music_track:trackRes.data||null,author:authorRes.data||{}});setTab('Vídeos');return;}
          const image=mediaRes.data?.find(m=>m.media_type==='image')?.media_url||item.image_url||item.media_url;
          if(image){setSelectedPostImage(image);return;}
        }
        if(item.video_url){setSelectedVideo({...item,author:{}});setTab('Vídeos');return;}
        if(item.image_url||item.media_url){setSelectedPostImage(item.image_url||item.media_url);return;}
        if(item.link_url){Linking.openURL(item.link_url).catch(()=>Alert.alert('Destaques','Não foi possível abrir o conteúdo.'));return;}
        Alert.alert('Destaques','Este destaque ainda não tem uma publicação ou vídeo associado.');
      }} />}
      {tab === 'AdminVerificação' && isAdmin && <NativeVerificationAdminScreen supabase={supabase}/>}
      {tab === 'AdminStickers' && isAdmin && <NativeStickerStudio supabase={supabase} userId={session?.user?.id} isAdmin={isAdmin} onBack={()=>setTab('Admin')}/>}
      {tab === 'Stickers' && <NativeStickerStore
        supabase={supabase}
        userId={session?.user?.id}
        onBack={() => setTab('Mensagens')}
        onSendSticker={async sticker => {
          if (!activeConversation?.id || !session?.user?.id) {
            Alert.alert('Enviar sticker', 'Abre primeiro uma conversa para enviar stickers.');
            return;
          }
          try {
            const { data, error } = await supabase.from('messages').insert({
              conversation_id: activeConversation.id,
              sender_id: session.user.id,
              // A constraint atual de messages não aceita o valor "sticker".
              // Guardamos como imagem e identificamos o sticker em media_metadata.
              body: '',
              attachment_url: sticker.image_url,
              message_type: 'image',
              expires_at: null,
              media_metadata: { sticker_id: sticker.id, is_sticker: true, storage_provider: 'supabase' }
            }).select('id,conversation_id,sender_id,body,attachment_url,message_type,media_metadata,created_at').single();
            if (error) throw error;
            setMessages(current => [...current, data]);
            await supabase.from('conversations').update({ updated_at: new Date().toISOString() }).eq('id', activeConversation.id);
            setTab('Mensagens');
          } catch (error) { Alert.alert('Enviar sticker', error?.message || 'Não foi possível enviar.'); }
        }}
      />}
      {tab === 'Ajuda e suporte' && <NativeSupportScreen supabase={supabase} userId={session.user.id} onBack={() => setTab('Mais')} />}
      {tab === 'Mais' && (
        <NativeMenuScreen
          user={session?.user}
          isAdmin={isAdmin}
          onBack={() => setTab('Início')}
          onOpenAuth={() => Alert.alert('Sessão necessária', 'Inicia sessão para continuares.')}
          onNavigate={(target, menuId) => {
            setTab(target);
            if (target === 'Mensagens') {
              setActiveConversation(null);
              setConversationMenuOpen(false);
              loadConversations();
            }
            if (target === 'Explorar') {
              const category = menuId === 'ideas' ? 'Ideias' : menuId === 'profiles' ? 'Pessoas' : exploreCategory;
              setExploreCategory(category);
            }
          }}
          onSignOut={() => supabase.auth.signOut()}
        />
      )}
      <NativeCreateSheet
        visible={createMenuOpen}
        onClose={() => setCreateMenuOpen(false)}
        onSelectAction={(action) => {
          setCreateMenuOpen(false);
          if (!session?.user?.id) {
            setTab('login');
            return;
          }
          if (action === 'post') setTab('Criar');
          else if (action === 'story') setTab('Histórias');
          else if (action === 'project') setTab('Projetos');
          else if (action === 'event') setTab('Eventos');
          else if (action === 'idea') setTab('Publicar Ideia');
          else if (action === 'book') setTab('Publicar Livro');
        }}
      />
      <Modal visible={commentStickerPickerOpen} transparent animationType="slide" onRequestClose={()=>setCommentStickerPickerOpen(false)}>
        <View style={{flex:1,backgroundColor:'rgba(10,20,35,.48)',justifyContent:'flex-end'}}>
          <View style={{backgroundColor:COLORS.white,borderTopLeftRadius:20,borderTopRightRadius:20,padding:16,maxHeight:'72%'}}>
            <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginBottom:12}}><View><Text style={{fontSize:17,fontWeight:'900',color:COLORS.navy}}>Loja de Stickers</Text><Text style={{fontSize:11,color:COLORS.muted,marginTop:3}}>Escolhe um sticker para comentar.</Text></View><Pressable onPress={()=>setCommentStickerPickerOpen(false)} style={{width:40,height:40,borderRadius:20,backgroundColor:COLORS.primarySoft,alignItems:'center',justifyContent:'center'}}><Text style={{fontSize:22,color:COLORS.navy}}>×</Text></Pressable></View>
            {commentStickersLoading?<ActivityIndicator color={COLORS.primary} style={{margin:25}}/>:commentStickers.length?<FlatList data={commentStickers} numColumns={3} keyExtractor={item=>String(item.id)} columnWrapperStyle={{gap:8}} contentContainerStyle={{paddingBottom:20}} renderItem={({item})=><Pressable onPress={()=>{setSelectedCommentSticker(item);setCommentStickerPickerOpen(false);}} style={{flex:1,marginBottom:9,padding:8,borderRadius:12,borderWidth:1,borderColor:COLORS.primarySoft,alignItems:'center',backgroundColor:'#F8FBFF'}}>{String(item.image_url||'').startsWith('data:image/svg+xml')?<SvgXml xml={decodeURIComponent(String(item.image_url).split(',').slice(1).join(','))} width={76} height={76}/>:<Image source={{uri:item.image_url}} style={{width:76,height:76,resizeMode:'contain'}}/>}<Text numberOfLines={1} style={{fontSize:10,color:COLORS.navy,fontWeight:'800',marginTop:5}}>{item.name}</Text><Text numberOfLines={1} style={{fontSize:9,color:COLORS.muted}}>{item.pack_name}</Text></Pressable>}/>:<Text style={styles.empty}>Ainda não há stickers publicados. A administração pode criar packs no Sticker Studio.</Text>}
          </View>
        </View>
      </Modal>
      <Modal visible={!!shareItem} transparent animationType="slide" onRequestClose={()=>setShareItem(null)}><View style={{flex:1,backgroundColor:'rgba(7,29,73,.48)',justifyContent:'flex-end'}}><View style={{backgroundColor:COLORS.white,borderTopLeftRadius:24,borderTopRightRadius:24,padding:18,maxHeight:'72%'}}><View style={styles.feedHeader}><Text style={styles.sectionTitle}>Partilhar na KONECTA</Text><Pressable onPress={()=>setShareItem(null)}><Text style={styles.refresh}>Fechar ×</Text></Pressable></View><Text style={styles.date}>Escolhe uma conversa para enviar: {shareItem?.title||'Conteúdo'}</Text><FlatList data={conversations} keyExtractor={item=>item.id} ListEmptyComponent={<Text style={styles.empty}>Ainda não tens conversas. Inicia uma conversa em Explorar.</Text>} renderItem={({item})=><Pressable disabled={shareSending} onPress={()=>sendInternalShare(item)} style={styles.personRow}><View style={styles.avatar}>{item.person?.avatar_url?<Image source={{uri:item.person.avatar_url}} style={styles.avatar}/>:<Text style={styles.avatarText}>{(item.person?.display_name||'K').slice(0,1).toUpperCase()}</Text>}</View><View style={{flex:1}}><Text style={styles.author}>{item.person?.display_name||item.person?.username||'Conversa KONECTA'}</Text><Text style={styles.date} numberOfLines={1}>{item.lastText||'Enviar conteúdo'}</Text></View><Text style={styles.refresh}>{shareSending?'A enviar…':'Enviar ›'}</Text></Pressable>}/></View></View></Modal>
      <Modal visible={!!selectedPostImage} transparent animationType="fade" onRequestClose={() => setSelectedPostImage(null)}>
        <Pressable style={{flex:1,backgroundColor:COLORS.black,justifyContent:'center',alignItems:'center'}} onPress={() => setSelectedPostImage(null)}>
          <Pressable onPress={() => {}} style={{width:'100%',height:'82%',justifyContent:'center'}}>
            {selectedPostImage ? <Image source={{uri:selectedPostImage}} resizeMode="contain" style={{width:'100%',height:'100%'}} /> : null}
          </Pressable>
          <Pressable onPress={() => setSelectedPostImage(null)} style={{position:'absolute',top:48,right:20,width:42,height:42,borderRadius:21,backgroundColor:COLORS.text,alignItems:'center',justifyContent:'center'}}><X size={22} color={COLORS.white}/></Pressable>
          <Text style={{position:'absolute',bottom:30,color:COLORS.white,fontSize:12}}>Toca fora da imagem para fechar</Text>
        </Pressable>
      </Modal>
      <Modal visible={!!internalBrowserUrl} animationType="slide" onRequestClose={() => {
        if (canBrowserGoBack) internalBrowserRef.current?.goBack();
        else setInternalBrowserUrl(null);
      }}>
        <SafeAreaView style={{flex:1,backgroundColor:COLORS.white}}>
          <View style={{height:54,paddingHorizontal:14,flexDirection:'row',alignItems:'center',gap:12,borderBottomWidth:1,borderBottomColor:COLORS.line}}>
            <Pressable onPress={() => {
              if (canBrowserGoBack) internalBrowserRef.current?.goBack();
              else setInternalBrowserUrl(null);
            }} style={{width:38,height:38,alignItems:'center',justifyContent:'center'}}>
              <ChevronLeft size={23} color={COLORS.text}/>
            </Pressable>
            <View style={{flex:1}}>
              <Text style={{fontSize:14,fontWeight:'800',color:COLORS.text}}>Navegador KONECTA</Text>
              <Text numberOfLines={1} style={{fontSize:10,color:COLORS.muted}}>{internalBrowserUrl || ''}</Text>
            </View>
            <Pressable onPress={() => internalBrowserUrl && Linking.openURL(internalBrowserUrl).catch(() => Alert.alert('Link','Não foi possível abrir externamente.'))} style={{width:38,height:38,alignItems:'center',justifyContent:'center'}}>
              <Globe size={19} color={COLORS.text}/>
            </Pressable>
            <Pressable onPress={() => setInternalBrowserUrl(null)} style={{width:34,height:38,alignItems:'center',justifyContent:'center'}}>
              <X size={20} color={COLORS.text}/>
            </Pressable>
          </View>
          {internalBrowserUrl ? <WebView
            ref={internalBrowserRef}
            source={{uri:internalBrowserUrl}}
            style={{flex:1,backgroundColor:COLORS.white}}
            javaScriptEnabled
            domStorageEnabled
            sharedCookiesEnabled={false}
            setSupportMultipleWindows={false}
            startInLoadingState
            onNavigationStateChange={state => setCanBrowserGoBack(!!state.canGoBack)}
            onShouldStartLoadWithRequest={request => {
              const target=String(request.url||'');
              const scheme=target.split(':')[0].toLowerCase();
              if(scheme==='https')return true;
              if(['mailto','tel','sms'].includes(scheme)){
                Linking.openURL(target).catch(()=>Alert.alert('Link','Não foi possível abrir esta ligação.'));
                return false;
              }
              return false;
            }}
            renderLoading={() => <View style={{flex:1,alignItems:'center',justifyContent:'center'}}><ActivityIndicator color={COLORS.primary}/><Text style={{fontSize:12,color:COLORS.muted,marginTop:10}}>A abrir página…</Text></View>}
          /> : null}
        </SafeAreaView>
      </Modal>
      <NativePostOptionsModal
        visible={!!postOptionsPost}
        post={postOptionsPost}
        userId={session?.user?.id}
        isAdmin={isAdmin}
        supabase={supabase}
        onClose={()=>setPostOptionsPost(null)}
        onCompleted={async()=>{setPostOptionsPost(null);await loadFeed(true);}}
      />
      <CriarPostPreview
        visible={videoPreviewVisible && pickedMedia?.kind === 'video'}
        videoUri={pickedMedia?.uri}
        videoDurationMs={Math.max(0, Math.round(Number(pickedMedia?.duration || 0) * 1000))}
        musicTrack={pickedMusicTrack}
        initialVideoStartMs={videoTrimStartMs}
        initialVideoEndMs={videoTrimEndMs || Math.round(Number(pickedMedia?.duration || 0) * 1000)}
        initialMusicStartMs={musicTrimStartMs}
        initialMusicEndMs={musicTrimEndMs}
        initialVideoVolume={originalAudioVolume}
        initialMusicVolume={musicVolume}
        onCancel={() => setVideoPreviewVisible(false)}
        onConfirm={settings => { setVideoTrimStartMs(settings.videoStartMs); setVideoTrimEndMs(settings.videoEndMs); setMusicTrimStartMs(settings.musicStartMs); setMusicTrimEndMs(settings.musicEndMs); setOriginalAudioVolume(settings.originalVolume); setMusicVolume(settings.musicVolume); setVideoPreviewVisible(false); void publishPost(true, settings); }}
      />
      <NativeCallManagerLoader userId={session?.user?.id} />
      {!keyboardVisible && ['Início', 'Feed', 'Explorar', 'Perfil'].includes(tab) && (
        <NativeBottomNav
          current={tab === 'Início' ? 'home' : tab === 'Feed' ? 'community' : tab === 'Explorar' ? 'explore' : tab === 'Perfil' ? 'profile' : ''}
          user={session?.user}
          unread={notifications.filter(item => !item.read_at).length}
          unreadMessages={unreadMessagesCount}
          onSelect={(id) => {
            const target = { home: 'Início', community: 'Feed', explore: 'Explorar', profile: 'Perfil' }[id];
            if (target) setTab(target);
          }}
          onOpenAuth={() => { setAuthMode('login'); setSession(null); }}
          onOpenCreateMenu={() => setCreateMenuOpen(true)}
        />
      )}
    </SafeAreaView>
  );
}


class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null, componentStack: '', showDetails: false, attempt: 0 };
  }
  static getDerivedStateFromError(error) {
    return { error };
  }
  componentDidCatch(error, info) {
    console.error('[KONECTA ErrorBoundary]', error?.message, '\n', error?.stack, '\n', info?.componentStack);
    this.setState({ componentStack: info?.componentStack || '' });
  }
  reset = () => this.setState(state => ({
    error: null,
    componentStack: '',
    showDetails: false,
    attempt: state.attempt + 1
  }));
  render() {
    const { error, componentStack, showDetails, attempt } = this.state;
    if (!error) return <React.Fragment key={attempt}>{this.props.children}</React.Fragment>;
    return (
      <View style={{flex:1,backgroundColor:'#F4F7FC',alignItems:'center',justifyContent:'center',padding:28}}>
        <NativeText style={{fontSize:25,fontWeight:'900',color:'#4267B2'}}>KONECTA</NativeText>
        <NativeText style={{fontSize:16,fontWeight:'800',color:'#102D57',marginTop:14,textAlign:'center'}}>Ocorreu um erro nesta página.</NativeText>
        <NativeText style={{fontSize:13,color:'#667085',marginTop:8,textAlign:'center',lineHeight:20}}>A aplicação continua aberta. Podes tentar carregar novamente esta área.</NativeText>
        <Pressable onPress={this.reset} style={{marginTop:20,backgroundColor:'#4267B2',paddingHorizontal:22,paddingVertical:12,borderRadius:12}}>
          <NativeText style={{color:'#FFFFFF',fontWeight:'800'}}>Tentar novamente</NativeText>
        </Pressable>
        <Pressable onPress={() => this.setState(state => ({showDetails: !state.showDetails}))} hitSlop={12}>
          <NativeText style={{color:'#4267B2',fontWeight:'700',marginTop:18}}>{showDetails ? 'Ocultar detalhes' : 'Ver detalhes do erro'}</NativeText>
        </Pressable>
        {showDetails ? (
          <ScrollView style={{maxHeight:220,alignSelf:'stretch',marginTop:12,backgroundColor:'#FFFFFF',borderRadius:12}} contentContainerStyle={{padding:12}}>
            <NativeText selectable style={{fontFamily:Platform.OS==='ios'?'Menlo':'monospace',fontSize:11,color:'#344054',marginBottom:8}}>{String(error?.message || error)}</NativeText>
            <NativeText selectable style={{fontFamily:Platform.OS==='ios'?'Menlo':'monospace',fontSize:11,color:'#344054',marginBottom:8}}>{String(error?.stack || '').split('\\n').slice(0,8).join('\\n')}</NativeText>
            <NativeText selectable style={{fontFamily:Platform.OS==='ios'?'Menlo':'monospace',fontSize:11,color:'#344054'}}>{String(componentStack || '').split('\\n').slice(0,8).join('\\n')}</NativeText>
            <NativeText selectable style={{fontFamily:Platform.OS==='ios'?'Menlo':'monospace',fontSize:11,color:'#344054'}}>{String(componentStack || '').split('\n').slice(0,8).join('\n')}</NativeText>
          </ScrollView>
        ) : null}
      </View>
    );
  }
}
const KONECTA_SPLASH_MARK = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><path fill="#FFFFFF" d="M34 14c-7 0-12 5-12 12v68c0 7 5 12 12 12s12-5 12-12V26c0-7-5-12-12-12Z"/><path fill="#FFFFFF" d="M84 16c5-5 13-5 18 0s5 13 0 18L75 60l27 26c5 5 5 13 0 18s-13 5-18 0L48 68c-4-4-4-12 0-16Z"/></svg>`;

function KonectaBrandSplash() {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => setVisible(false), 2300);
    return () => clearTimeout(timer);
  }, []);
  if (!visible) return null;
  return (
    <View pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 99999, elevation: 999, backgroundColor: '#0B4CCB', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
      <View style={{ position: 'absolute', top: -110, left: -80, width: 420, height: 260, borderRadius: 220, backgroundColor: '#1265E8', opacity: 0.5, transform: [{ rotate: '-14deg' }] }} />
      <View style={{ position: 'absolute', bottom: -170, left: -100, width: 560, height: 300, borderRadius: 280, backgroundColor: '#1877F2', opacity: 0.72, transform: [{ rotate: '-12deg' }] }} />
      <View style={{ position: 'absolute', bottom: -205, left: -120, width: 600, height: 300, borderRadius: 300, borderWidth: 18, borderColor: '#063A9D', opacity: 0.7 }} />
      <View style={{ alignItems: 'center', justifyContent: 'center', marginTop: -24 }}>
        <SvgXml xml={KONECTA_SPLASH_MARK} width={112} height={112} />
        <NativeText style={{ color: '#FFFFFF', fontSize: 37, fontWeight: '800', letterSpacing: 3.2, marginTop: 18 }}>KONECTA</NativeText>
        <NativeText style={{ color: '#FFFFFF', fontSize: 16, lineHeight: 26, textAlign: 'center', marginTop: 54, paddingHorizontal: 34 }}>Conecte-se. Compartilhe. Faça{"\n"}parte desta rede.</NativeText>
      </View>
    </View>
  );
}

export default function App() {
  return <AppErrorBoundary><View style={{ flex: 1 }}><AppContent /><KonectaBrandSplash /></View></AppErrorBoundary>;
}

const styles = StyleSheet.create({
  chatCircle:{width:42,height:42,borderRadius:21,backgroundColor:COLORS.primarySoft,alignItems:'center',justifyContent:'center'},
  chatHeaderGlyph:{fontSize:21,color:COLORS.text,fontWeight:'700'},
  chatAvatar:{width:46,height:46,borderRadius:23,backgroundColor:COLORS.primarySoft,alignItems:'center',justifyContent:'center',overflow:'hidden'},
  chatAvatarImage:{width:46,height:46,borderRadius:23},
  chatAvatarInitial:{fontSize:19,fontWeight:'900',color:COLORS.primary},
  chatName:{fontSize:15,fontWeight:'800',color:COLORS.text},
  chatHandle:{fontSize:12,color:COLORS.muted,marginTop:3},
  chatMenu:{position:'absolute',top:68,right:12,width:235,zIndex:20,elevation:8,backgroundColor:COLORS.white,borderWidth:1,borderColor:COLORS.surfaceSoft,borderRadius:14,padding:7},
  chatMenuItem:{paddingVertical:13,paddingHorizontal:12},
  chatMenuText:{fontSize:13,fontWeight:'700',color:COLORS.text},
  chatToday:{alignSelf:'center',backgroundColor:COLORS.primarySoft,paddingHorizontal:14,paddingVertical:5,borderRadius:14,marginVertical:12},
  chatTodayText:{color:COLORS.text,fontSize:12,fontWeight:'700'},
  chatComposer:{flexDirection:'row',alignItems:'center',gap:9,paddingVertical:10},
  chatInputBox:{flex:1,flexDirection:'row',alignItems:'center',gap:8,borderWidth:1,borderColor:COLORS.primarySoft,borderRadius:28,paddingHorizontal:9,paddingVertical:4,backgroundColor:COLORS.white},
  chatTool:{width:32,height:38,alignItems:'center',justifyContent:'center'},
  chatToolGlyph:{fontSize:22,color:COLORS.text},
  chatTextInput:{flex:1,fontSize:15,paddingVertical:9,color:COLORS.navy},
  chatSendButton:{width:46,height:46,borderRadius:23,backgroundColor:COLORS.primary,alignItems:'center',justifyContent:'center'},
  chatSendGlyph:{fontSize:20,color:COLORS.white,fontWeight:'900'},
  chatFilter:{backgroundColor:COLORS.surfaceSoft,paddingHorizontal:15,paddingVertical:9,borderRadius:20},
  chatFilterActive:{backgroundColor:COLORS.primary},
  chatFilterText:{fontSize:12,fontWeight:'700',color:COLORS.text},
  callHistoryRow:{flexDirection:'row',alignItems:'center',gap:12,paddingVertical:14,borderBottomWidth:1,borderBottomColor:COLORS.primarySoft},
  safe:{flex:1,backgroundColor:COLORS.statusBar}, aiAttachmentBar:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',paddingHorizontal:10,paddingVertical:7,backgroundColor:COLORS.primarySoft,borderRadius:8,marginBottom:8},attachButton:{width:42,height:42,borderRadius:21,backgroundColor:COLORS.primarySoft,alignItems:'center',justifyContent:'center'},attachButtonText:{fontSize:26,fontWeight:'700',color:COLORS.navy}, musicTrackRow:{flexDirection:'row',alignItems:'center',gap:12,paddingVertical:12,borderBottomWidth:1,borderBottomColor:COLORS.line},musicCover:{width:54,height:54,borderRadius:8,backgroundColor:COLORS.primarySoft},musicCoverPlaceholder:{width:54,height:54,borderRadius:8,backgroundColor:COLORS.primarySoft,alignItems:'center',justifyContent:'center'},musicDuration:{fontSize:11,color:COLORS.muted,marginTop:3},categoryChip:{paddingHorizontal:14,paddingVertical:8,borderRadius:18,backgroundColor:COLORS.primarySoft,marginRight:8},categoryChipActive:{backgroundColor:COLORS.primary},categoryChipText:{fontSize:12,fontWeight:'700',color:COLORS.muted},categoryChipTextActive:{color:COLORS.white}, callHeaderActions:{flexDirection:'row',alignItems:'center',gap:12},callHeaderIcon:{fontSize:20,color:COLORS.navy,fontWeight:'900'}, center:{flex:1,alignItems:'center',justifyContent:'center',gap:12,backgroundColor:COLORS.bg}, muted:{color:COLORS.muted,marginTop:8},
  authScreen:{flex:1,backgroundColor:COLORS.white},authHeader:{height:72,flexDirection:'row',alignItems:'center',paddingHorizontal:20,borderBottomWidth:1,borderBottomColor:COLORS.primarySoft,gap:12},authBrandMark:{width:43,height:43,borderRadius:22,backgroundColor:COLORS.primary,alignItems:'center',justifyContent:'center'},authBrandMarkText:{fontSize:27,fontWeight:'900',color:COLORS.white},authBrandTitle:{fontSize:22,fontWeight:'900',color:COLORS.primary,letterSpacing:-.5},authBrandSub:{fontSize:11,color:COLORS.muted,marginTop:2},backButton:{padding:9},backButtonText:{fontSize:13,color:COLORS.muted,fontWeight:'600'},authContent:{flexGrow:1,justifyContent:'center',width:'100%',maxWidth:500,alignSelf:'center',paddingHorizontal:24,paddingVertical:34},authIntro:{marginBottom:26},authEyebrow:{fontSize:13,fontWeight:'700',color:COLORS.primary,marginBottom:8},authTitle:{fontSize:30,fontWeight:'800',color:COLORS.navy,letterSpacing:-.5},authDescription:{fontSize:15,color:COLORS.muted,lineHeight:22,marginTop:8},authForm:{backgroundColor:COLORS.white},fieldLabel:{fontSize:13,fontWeight:'700',color:COLORS.navy,marginBottom:7,marginTop:8},authInput:{backgroundColor:COLORS.white,borderWidth:1,borderColor:COLORS.primarySoft,borderRadius:10,paddingHorizontal:15,paddingVertical:14,fontSize:15,color:COLORS.navy,marginBottom:12},sectionTitle:{fontSize:19,fontWeight:'900',color:COLORS.navy,marginBottom:13,letterSpacing:-.35},input:{backgroundColor:COLORS.white,borderWidth:1,borderColor:COLORS.primarySoft,borderRadius:11,paddingHorizontal:14,paddingVertical:12,fontSize:15,color:COLORS.navy,marginBottom:12},action:{backgroundColor:COLORS.primary,padding:16,borderRadius:10,alignItems:'center',marginTop:12},actionSecondary:{backgroundColor:COLORS.primarySoft},actionText:{color:COLORS.white,fontWeight:'800',fontSize:15},actionTextSecondary:{color:COLORS.primary},switchText:{textAlign:'center',color:COLORS.primary,fontWeight:'700',marginTop:22},footer:{textAlign:'center',color:COLORS.primary,marginTop:'auto',marginBottom:18,fontSize:12},
  topbar:{height:58,backgroundColor:COLORS.white,flexDirection:'row',alignItems:'center',paddingHorizontal:16,gap:10,borderBottomWidth:1,borderBottomColor:COLORS.primarySoft},topLogo:{fontSize:22,fontWeight:'900',color:COLORS.primary,letterSpacing:-.6},topTag:{fontSize:9,color:COLORS.primary,letterSpacing:2,flex:1,fontWeight:'800'},logout:{color:COLORS.primary,fontWeight:'800',fontSize:12,paddingHorizontal:9,paddingVertical:8},
  page:{flex:1,paddingHorizontal:16,paddingTop:12,backgroundColor:COLORS.bg},homeShortcuts:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',backgroundColor:COLORS.white,paddingVertical:13,paddingHorizontal:7,borderRadius:15,marginBottom:14,borderWidth:1,borderColor:COLORS.primarySoft},homeShortcut:{alignItems:'center',justifyContent:'center',flex:1,gap:4},homeShortcutIcon:{width:43,height:43,borderRadius:22,backgroundColor:COLORS.primarySoft,alignItems:'center',justifyContent:'center'},homeShortcutGlyph:{fontSize:22,color:COLORS.primaryDark,fontWeight:'900'},homeShortcutLabel:{fontSize:10,color:COLORS.primaryDark,fontWeight:'600'},composerAvatar:{width:34,height:34,borderRadius:18,backgroundColor:COLORS.primary,alignItems:'center',justifyContent:'center',marginRight:9},composerAvatarText:{fontSize:20,color:COLORS.white,fontWeight:'900'},createQuickActions:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginTop:-8,marginBottom:16,paddingHorizontal:3},quickAction:{alignItems:'center',gap:3},quickActionIcon:{fontSize:23,color:COLORS.primary},quickActionLabel:{fontSize:10,color:COLORS.primaryDark},quickPublish:{backgroundColor:COLORS.primary,borderRadius:9,paddingHorizontal:15,paddingVertical:9},quickPublishText:{color:COLORS.white,fontWeight:'800',fontSize:12},storyStripHeader:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginBottom:9},homePageContent:{paddingBottom:34},homePost:{backgroundColor:'#FFFFFF',paddingHorizontal:12,paddingTop:13,paddingBottom:11,marginHorizontal:0,marginBottom:9,borderRadius:0,borderWidth:0,borderBottomWidth:1,borderColor:'#E4E6EB',overflow:'hidden'},homeAvatarRing:{borderWidth:2,borderColor:'#4267B2',padding:1},homeFeedImage:{width:'100%',aspectRatio:1.25,borderRadius:8,marginVertical:10,backgroundColor:'#F0F2F5'},homePageWithOverlayHeader:{paddingTop:58},nativeHeaderOverlay:{position:'absolute',top:0,left:0,right:0,zIndex:999,elevation:12},homeStories:{gap:8,paddingBottom:12},homeStoryCompact:{width:74,alignItems:'center',gap:6},homeStoryAvatarWrap:{width:66,height:66,borderRadius:33,padding:2,borderWidth:2,borderColor:'#4267B2',backgroundColor:COLORS.white,overflow:'hidden',alignItems:'center',justifyContent:'center'},homeStoryAvatar:{width:'100%',height:'100%',borderRadius:30,backgroundColor:COLORS.primarySoft},homeStoryAvatarCreate:{width:68,height:68,borderRadius:34,backgroundColor:COLORS.primarySoft,borderWidth:1,borderColor:COLORS.border,alignItems:'center',justifyContent:'center'},homeStoryPlus:{fontSize:30,color:COLORS.primary,fontWeight:'400'},homeStoryCompactName:{fontSize:11,color:COLORS.text,fontWeight:'600',textAlign:'center',paddingHorizontal:2,maxWidth:72},homeFeedHeader:{marginTop:5,marginBottom:2},welcome:{marginBottom:16},welcomeTitle:{fontSize:23,fontWeight:'900',color:COLORS.navy,letterSpacing:-.5},welcomeSub:{color:COLORS.primary,marginTop:5,fontSize:13},composer:{backgroundColor:COLORS.white,borderRadius:30,paddingHorizontal:13,paddingVertical:9,flexDirection:'row',alignItems:'center',borderWidth:1,borderColor:COLORS.border,marginBottom:15,minHeight:58},composerText:{color:COLORS.muted,flex:1},plus:{fontSize:24,color:COLORS.navy,fontWeight:'700'},feedHeader:{flexDirection:'row',alignItems:'center',justifyContent:'space-between'},refresh:{color:COLORS.navy,fontWeight:'700'},post:{backgroundColor:COLORS.white,borderRadius:0,borderWidth:0,borderBottomWidth:1,borderBottomColor:COLORS.border,paddingVertical:14,paddingHorizontal:0,marginBottom:8,overflow:'hidden'},postHead:{flexDirection:'row',alignItems:'center',gap:10,marginBottom:9},avatar:{width:40,height:40,borderRadius:20,backgroundColor:COLORS.primarySoft,alignItems:'center',justifyContent:'center'},avatarText:{fontWeight:'900',color:COLORS.navy},author:{fontWeight:'700',color:COLORS.text,fontSize:14},date:{fontSize:11,color:COLORS.muted,marginTop:2},postBody:{fontSize:15,lineHeight:22,color:COLORS.text,letterSpacing:0},mediaNote:{color:COLORS.muted,fontSize:12,marginTop:10},empty:{color:COLORS.muted,textAlign:'center',lineHeight:22,marginTop:30,paddingHorizontal:18},draft:{minHeight:180,textAlignVertical:'top',paddingTop:14},bottom:{height:72,backgroundColor:COLORS.white,borderTopWidth:1,borderColor:COLORS.primarySoft,flexDirection:'row',justifyContent:'space-between',alignItems:'center',paddingHorizontal:3,elevation:14},navScroll:{alignItems:'center',paddingHorizontal:4,gap:2},navItem:{flex:1,minWidth:0,alignItems:'center',justifyContent:'center',gap:3,paddingVertical:5},navIcon:{fontSize:20,color:COLORS.primaryDark},navLabel:{fontSize:9,color:COLORS.primaryDark,fontWeight:'700',letterSpacing:-0.2},pushPanel:{backgroundColor:COLORS.white,borderRadius:12,padding:12,marginBottom:12,borderWidth:1,borderColor:COLORS.line},notification:{backgroundColor:COLORS.white,borderRadius:12,padding:14,marginBottom:9,borderWidth:1,borderColor:COLORS.primarySoft,flexDirection:'row',alignItems:'flex-start',gap:10},notificationUnread:{borderColor:COLORS.warning,backgroundColor:COLORS.warningSoft},notificationDot:{width:28,height:28,borderRadius:14,backgroundColor:COLORS.primarySoft,alignItems:'center',justifyContent:'center'},notificationDotText:{fontSize:18,color:COLORS.navy,fontWeight:'900'},notificationTitle:{fontSize:14,fontWeight:'800',color:COLORS.ink},notificationBody:{fontSize:13,color:COLORS.ink,marginTop:4,lineHeight:19},unreadLabel:{fontSize:9,color:COLORS.warning,fontWeight:'900'},navActive:{color:COLORS.primaryDark,fontWeight:'900'},aiBubble:{maxWidth:'90%',padding:12,borderRadius:14,marginBottom:9},aiNotice:{backgroundColor:COLORS.warningSoft,color:COLORS.warning,padding:10,borderRadius:10,marginBottom:10},aiError:{color:COLORS.danger,fontSize:12,marginBottom:8},personActions:{alignItems:'flex-end',gap:8},feedImage:{width:'100%',aspectRatio:1.12,borderRadius:12,marginVertical:10,marginHorizontal:-16,backgroundColor:COLORS.primarySoft},bookGridTile:{flex:1,minWidth:0,marginBottom:18},bookGridCover:{width:'100%',aspectRatio:0.70,borderRadius:12,backgroundColor:'#F0F2F5'},bookGridCoverFallback:{width:'100%',aspectRatio:0.70,borderRadius:12,backgroundColor:'#E7F3FF',alignItems:'center',justifyContent:'center',padding:12},bookGridGlyph:{fontSize:42,color:'#4267B2',marginBottom:12},bookGridFallbackTitle:{fontSize:14,fontWeight:'800',color:'#123B83',textAlign:'center'},bookGridTitle:{fontSize:13,fontWeight:'800',color:'#1C1E21',marginTop:8},bookGridAuthor:{fontSize:11,color:'#65676B',marginTop:3},bookGridMeta:{fontSize:10,color:'#4267B2',marginTop:3},inlineVideo:{height:130,backgroundColor:COLORS.navy,borderRadius:12,alignItems:'center',justifyContent:'center',marginVertical:9},inlineVideoText:{color:COLORS.white,fontWeight:'800',marginTop:5},videoCard:{backgroundColor:'transparent',borderRadius:0,padding:0,marginBottom:18,borderBottomWidth:1,borderBottomColor:COLORS.primarySoft,paddingBottom:16},messageImage:{width:190,height:150,borderRadius:10,marginTop:7},messageTools:{flexDirection:'row',gap:16,marginBottom:6},adminCard:{backgroundColor:COLORS.white,borderRadius:14,padding:14,marginBottom:12,borderWidth:1,borderColor:COLORS.line},storyViewer:{flex:1,backgroundColor:COLORS.black,borderRadius:0,padding:12,alignItems:'center',justifyContent:'center',width:'100%',minHeight:'100%'},storyClose:{alignSelf:'flex-start',padding:10,minHeight:44,justifyContent:'center',zIndex:20},storyCloseText:{color:COLORS.white,fontWeight:'800'},storyImage:{width:'100%',flex:1,minHeight:320},storyCaption:{color:COLORS.white,fontSize:16,fontWeight:'700',marginTop:10,textAlign:'center'},storyPicker:{padding:12,backgroundColor:COLORS.bg,borderRadius:10,marginVertical:8,alignItems:'center'},storyRow:{flexDirection:'row',alignItems:'center',gap:12,backgroundColor:COLORS.white,borderRadius:12,padding:10,marginBottom:9},storyThumb:{width:58,height:70,borderRadius:9,backgroundColor:COLORS.bg},communityCard:{backgroundColor:COLORS.white,borderRadius:14,padding:14,marginBottom:10,borderWidth:1,borderColor:COLORS.line},createCommunityBox:{backgroundColor:COLORS.white,borderRadius:14,padding:14,marginVertical:12,borderWidth:1,borderColor:COLORS.line},communityDescription:{minHeight:70,textAlignVertical:'top'},pickedMedia:{backgroundColor:COLORS.white,borderRadius:12,padding:12,marginBottom:10,borderWidth:1,borderColor:COLORS.line},removeMedia:{color:COLORS.danger,fontWeight:'700',marginTop:8},mediaActions:{flexDirection:'row',gap:10,marginBottom:10},videoPreview:{height:170,backgroundColor:COLORS.navy,borderRadius:12,alignItems:'center',justifyContent:'center',marginBottom:12},videoPlay:{fontSize:38,color:COLORS.gold},videoPreviewLabel:{fontSize:10,fontWeight:'900',letterSpacing:2,color:COLORS.white,marginTop:5},videoOpen:{backgroundColor:COLORS.navy,borderRadius:10,padding:12,alignItems:'center',marginTop:10,marginBottom:7},chapterText:{fontSize:16,color:COLORS.ink,lineHeight:28,paddingBottom:30},bookCard:{backgroundColor:COLORS.white,borderRadius:13,padding:14,marginBottom:10,borderWidth:1,borderColor:COLORS.primarySoft},bookTitle:{fontSize:16,fontWeight:'900',color:COLORS.ink},bookSubtitle:{fontSize:13,color:COLORS.muted,marginTop:4},bookSynopsis:{fontSize:13,color:COLORS.ink,lineHeight:20,marginVertical:9},postActions:{flexDirection:'row',justifyContent:'space-around',gap:12,borderTopWidth:1,borderColor:COLORS.border,marginTop:10,paddingTop:9},postActionText:{fontSize:12,fontWeight:'600',color:COLORS.muted,paddingVertical:4},likedText:{color:COLORS.danger},commentsBox:{marginTop:12,backgroundColor:COLORS.primarySoft,borderRadius:10,padding:11},commentsTitle:{fontSize:13,fontWeight:'900',color:COLORS.ink,marginBottom:8},commentItem:{paddingVertical:7,borderBottomWidth:1,borderColor:COLORS.line},commentText:{fontSize:13,color:COLORS.ink},commentComposer:{flexDirection:'row',gap:7,alignItems:'center',marginTop:10},commentInput:{flex:1,marginBottom:0,paddingVertical:10},bubble:{maxWidth:'82%',padding:12,borderRadius:15,marginBottom:9},myBubble:{alignSelf:'flex-end',backgroundColor:COLORS.navy,borderBottomRightRadius:4},theirBubble:{alignSelf:'flex-start',backgroundColor:COLORS.white,borderWidth:1,borderColor:COLORS.line,borderBottomLeftRadius:4},bubbleText:{fontSize:14,color:COLORS.ink,lineHeight:20},bubbleTime:{fontSize:9,color:COLORS.muted,marginTop:5,textAlign:'right'},messageComposer:{flexDirection:'row',alignItems:'center',gap:8,paddingTop:9,paddingBottom:4},messageInput:{flex:1,marginBottom:0},sendButton:{backgroundColor:COLORS.primaryDark,paddingHorizontal:16,paddingVertical:13,borderRadius:11},sendButtonText:{color:COLORS.white,fontWeight:'800'},searchRow:{flexDirection:'row',gap:8,alignItems:'center'},searchInput:{flex:1,marginBottom:12},searchButton:{backgroundColor:COLORS.navy,borderRadius:12,paddingHorizontal:14,paddingVertical:14,marginBottom:12},searchButtonText:{color:COLORS.white,fontWeight:'800',fontSize:12},personRow:{backgroundColor:COLORS.white,padding:13,borderRadius:14,marginBottom:9,borderWidth:1,borderColor:COLORS.line,flexDirection:'row',alignItems:'center',gap:12},profileCard:{backgroundColor:COLORS.white,padding:22,borderRadius:15,alignItems:'center',marginBottom:18,borderWidth:1,borderColor:COLORS.primarySoft},avatarLarge:{width:70,height:70,borderRadius:35,backgroundColor:COLORS.primarySoft,alignItems:'center',justifyContent:'center',marginBottom:12},avatarLargeText:{fontSize:28,fontWeight:'900',color:COLORS.navy},
  safe:{flex:1,backgroundColor:COLORS.statusBar},topbar:{height:62,backgroundColor:COLORS.white,flexDirection:'row',alignItems:'center',paddingHorizontal:18,gap:10,borderBottomWidth:1,borderBottomColor:COLORS.primarySoft},topLogo:{fontSize:23,fontWeight:'900',color:COLORS.primaryDark,letterSpacing:-.8},topTag:{fontSize:9,color:COLORS.primary,letterSpacing:2,flex:1,fontWeight:'900'},logout:{color:COLORS.primaryDark,fontWeight:'800',fontSize:12,paddingHorizontal:10,paddingVertical:9,backgroundColor:COLORS.primarySoft,borderRadius:10,overflow:'hidden'},
  page:{flex:1,paddingHorizontal:18,paddingTop:20,backgroundColor:COLORS.bg},sectionTitle:{fontSize:22,fontWeight:'900',color:COLORS.navy,marginBottom:14,letterSpacing:-.6},input:{backgroundColor:COLORS.white,borderWidth:1,borderColor:COLORS.primarySoft,borderRadius:13,paddingHorizontal:15,paddingVertical:14,fontSize:15,color:COLORS.navy,marginBottom:12},action:{backgroundColor:COLORS.primaryDark,padding:15,borderRadius:13,alignItems:'center',marginTop:12},actionSecondary:{backgroundColor:COLORS.primarySoft},actionText:{color:COLORS.white,fontWeight:'800',fontSize:14},actionTextSecondary:{color:COLORS.primaryDark},
  composer:{backgroundColor:COLORS.white,borderRadius:15,padding:14,flexDirection:'row',alignItems:'center',borderWidth:1,borderColor:COLORS.primarySoft,marginBottom:16,minHeight:62},homeShortcuts:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',backgroundColor:COLORS.white,paddingVertical:14,paddingHorizontal:8,borderRadius:16,marginBottom:15,borderWidth:1,borderColor:COLORS.primarySoft},homeShortcutIcon:{width:42,height:42,borderRadius:15,backgroundColor:COLORS.primarySoft,alignItems:'center',justifyContent:'center'},homeShortcutGlyph:{fontSize:21,color:COLORS.primaryDark,fontWeight:'900'},homeStoryAvatarWrap:{width:58,height:58,borderRadius:29,padding:3,borderWidth:2,borderColor:COLORS.primaryDark,backgroundColor:COLORS.white},homeStoryAvatar:{width:'100%',height:'100%',borderRadius:25,backgroundColor:COLORS.primarySoft},homeStoryAvatarCreate:{width:58,height:58,borderRadius:29,backgroundColor:COLORS.primarySoft,borderWidth:1,borderColor:COLORS.primarySoft,alignItems:'center',justifyContent:'center'},
  post:{backgroundColor:COLORS.white,borderRadius:12,borderWidth:1,borderColor:COLORS.border,paddingVertical:12,paddingHorizontal:12,marginBottom:8,overflow:'hidden'},feedImage:{width:'100%',aspectRatio:1.18,borderRadius:12,marginVertical:12,backgroundColor:COLORS.primarySoft},postActions:{flexDirection:'row',gap:26,borderTopWidth:1,borderColor:COLORS.primarySoft,marginTop:14,paddingTop:13},personRow:{backgroundColor:COLORS.white,padding:14,borderRadius:15,marginBottom:10,borderWidth:1,borderColor:COLORS.primarySoft,flexDirection:'row',alignItems:'center',gap:12},notification:{backgroundColor:COLORS.white,borderRadius:15,padding:15,marginBottom:10,borderWidth:1,borderColor:COLORS.primarySoft,flexDirection:'row',alignItems:'flex-start',gap:11},pushPanel:{backgroundColor:COLORS.white,borderRadius:15,padding:15,marginBottom:14,borderWidth:1,borderColor:COLORS.primarySoft},profileCard:{backgroundColor:COLORS.white,padding:22,borderRadius:18,alignItems:'center',marginBottom:18,borderWidth:1,borderColor:COLORS.primarySoft},bookCard:{backgroundColor:COLORS.white,borderRadius:16,padding:16,marginBottom:12,borderWidth:1,borderColor:COLORS.primarySoft},communityCard:{backgroundColor:COLORS.white,borderRadius:16,padding:16,marginBottom:12,borderWidth:1,borderColor:COLORS.primarySoft},createCommunityBox:{backgroundColor:COLORS.white,borderRadius:16,padding:16,marginVertical:12,borderWidth:1,borderColor:COLORS.primarySoft},adminCard:{backgroundColor:COLORS.white,borderRadius:16,padding:16,marginBottom:12,borderWidth:1,borderColor:COLORS.primarySoft},
  bottom:{height:72,backgroundColor:COLORS.white,borderTopWidth:1,borderColor:COLORS.primarySoft,flexDirection:'row',justifyContent:'space-around',alignItems:'center',paddingHorizontal:8,elevation:14},navItem:{flex:1,alignItems:'center',justifyContent:'center',gap:4,paddingVertical:7},navIcon:{fontSize:21,color:COLORS.primary},navLabel:{fontSize:10,color:COLORS.primary,fontWeight:'700'},navActive:{color:COLORS.primaryDark,fontWeight:'900'},
  morePage:{paddingBottom:30},moreIntro:{fontSize:13,color:COLORS.primary,marginTop:-7,marginBottom:18,lineHeight:19},moreGroup:{backgroundColor:COLORS.white,borderRadius:17,paddingHorizontal:14,paddingTop:15,paddingBottom:5,marginBottom:14,borderWidth:1,borderColor:COLORS.primarySoft},moreGroupTitle:{fontSize:12,fontWeight:'900',color:COLORS.primary,letterSpacing:1,marginBottom:7},moreRow:{minHeight:56,flexDirection:'row',alignItems:'center',borderBottomWidth:1,borderBottomColor:COLORS.primarySoft,gap:12},moreIcon:{width:36,height:36,borderRadius:12,backgroundColor:COLORS.primarySoft,alignItems:'center',justifyContent:'center'},moreIconText:{fontSize:19,color:COLORS.primaryDark,fontWeight:'800'},moreLabel:{flex:1,fontSize:14,fontWeight:'700',color:COLORS.navy},moreArrow:{fontSize:25,color:COLORS.primary},moreSignOut:{padding:15,alignItems:'center',marginTop:4},moreSignOutText:{fontSize:13,fontWeight:'800',color:COLORS.danger},
  headerBrand:{flexDirection:'row',alignItems:'center',gap:9,flex:1},headerMark:{width:39,height:39,borderRadius:22,backgroundColor:COLORS.primaryDark,alignItems:'center',justifyContent:'center'},headerMarkText:{fontSize:26,fontWeight:'900',color:COLORS.white},headerActions:{flexDirection:'row',alignItems:'center',gap:7},headerIconButton:{width:39,height:39,borderRadius:22,backgroundColor:COLORS.primarySoft,alignItems:'center',justifyContent:'center'},headerIcon:{fontSize:21,color:COLORS.navy,fontWeight:'700'},
  feedFilters:{gap:8,paddingVertical:10,paddingBottom:14},feedFilter:{paddingHorizontal:17,paddingVertical:9,borderRadius:22,backgroundColor:COLORS.primarySoft},feedFilterActive:{backgroundColor:COLORS.primaryDark},feedFilterText:{fontSize:12,fontWeight:'700',color:COLORS.navy},feedFilterTextActive:{color:COLORS.white},
  safe:{flex:1,backgroundColor:COLORS.statusBar},
  topbar:{height:62,backgroundColor:COLORS.white,flexDirection:'row',alignItems:'center',paddingHorizontal:14,gap:10,borderBottomWidth:1,borderBottomColor:COLORS.primarySoft},
  page:{flex:1,paddingHorizontal:14,paddingTop:10,backgroundColor:COLORS.bg},
  homePageContent:{paddingBottom:24},
  homeStories:{gap:12,paddingBottom:12},
  homeStoryCompact:{width:62,alignItems:'center',gap:5},
  homeStoryAvatarWrap:{width:58,height:58,borderRadius:29,padding:3,borderWidth:2,borderColor:COLORS.primaryDark,backgroundColor:COLORS.white},
  homeStoryAvatar:{width:'100%',height:'100%',borderRadius:26,backgroundColor:COLORS.primarySoft},
  homeStoryAvatarCreate:{width:58,height:58,borderRadius:29,backgroundColor:COLORS.primaryDark,borderWidth:1,borderColor:COLORS.primarySoft,alignItems:'center',justifyContent:'center'},
  homeStoryPlus:{fontSize:30,color:COLORS.white,fontWeight:'400'},
  homeStoryCompactName:{fontSize:10,color:COLORS.text,fontWeight:'600',textAlign:'center'},
  feedFilters:{gap:7,paddingVertical:9,paddingBottom:12},
  feedFilter:{paddingHorizontal:15,paddingVertical:8,borderRadius:22,backgroundColor:COLORS.primarySoft},
  feedFilterActive:{backgroundColor:COLORS.primaryDark},
  feedFilterText:{fontSize:12,fontWeight:'700',color:COLORS.navy},
  feedFilterTextActive:{color:COLORS.white},
  composer:{backgroundColor:COLORS.primarySoft,borderRadius:26,padding:10,flexDirection:'row',alignItems:'center',borderWidth:0,marginBottom:13,minHeight:52},
  composerAvatar:{width:36,height:36,borderRadius:18,backgroundColor:COLORS.primaryDark,alignItems:'center',justifyContent:'center',marginRight:9},
  composerAvatarText:{fontSize:21,color:COLORS.white,fontWeight:'900'},
  composerText:{color:COLORS.primaryDark,flex:1,fontSize:14},
  plus:{fontSize:22,color:COLORS.primaryDark,fontWeight:'700',paddingHorizontal:5},
  post:{backgroundColor:COLORS.white,borderRadius:12,borderWidth:1,borderColor:COLORS.border,paddingVertical:12,paddingHorizontal:12,marginBottom:8,overflow:'hidden'},
  postHead:{flexDirection:'row',alignItems:'center',gap:10,marginBottom:10},
  avatar:{width:40,height:40,borderRadius:20,backgroundColor:COLORS.primarySoft,alignItems:'center',justifyContent:'center'},
  feedImage:{width:'100%',aspectRatio:1.18,borderRadius:7,marginVertical:10,backgroundColor:COLORS.primarySoft},
  postActions:{flexDirection:'row',justifyContent:'space-between',gap:12,borderTopWidth:1,borderColor:COLORS.primarySoft,marginTop:12,paddingTop:11},
  postActionText:{fontSize:12,fontWeight:'700',color:COLORS.muted},
  postMore:{fontSize:18,color:COLORS.primaryDark,paddingHorizontal:4},
  sectionTitle:{fontSize:19,fontWeight:'900',color:COLORS.navy,marginBottom:10,letterSpacing:-.4},
  bottom:{height:68,backgroundColor:COLORS.white,borderTopWidth:1,borderColor:COLORS.primarySoft,flexDirection:'row',justifyContent:'space-around',alignItems:'center',paddingHorizontal:6,elevation:12},
  navItem:{flex:1,alignItems:'center',justifyContent:'center',gap:3,paddingVertical:5},
  navIcon:{fontSize:22,color:COLORS.primaryDark},
  navLabel:{fontSize:10,color:COLORS.primaryDark,fontWeight:'700'},
  navActive:{color:COLORS.primaryDark,fontWeight:'900'},
  videoGridRow:{justifyContent:'space-between',gap:10},videoTile:{width:'48.5%',marginBottom:16},videoTileMedia:{height:220,borderRadius:12,overflow:'hidden',backgroundColor:COLORS.primarySoft,justifyContent:'center',alignItems:'center'},videoTileImage:{width:'100%',height:'100%',position:'absolute'},videoTilePlaceholder:{width:'100%',height:'100%',backgroundColor:COLORS.primarySoft},videoTilePlay:{width:48,height:48,borderRadius:24,backgroundColor:'rgba(0,35,85,0.72)',alignItems:'center',justifyContent:'center'},videoTilePlayText:{fontSize:20,color:COLORS.white,marginLeft:3},videoTileAuthor:{fontSize:12,fontWeight:'800',color:COLORS.navy,marginTop:8},videoTileCaption:{fontSize:11,color:COLORS.primaryDark,marginTop:3,lineHeight:15},selectedVideoView:{flex:1,gap:12},
  topbar:{height:66,backgroundColor:COLORS.white,flexDirection:'row',alignItems:'center',paddingHorizontal:14,gap:10,borderBottomWidth:1,borderBottomColor:COLORS.primarySoft},topLogo:{fontSize:24,fontWeight:'900',color:COLORS.primaryDark,letterSpacing:-.7},page:{flex:1,paddingHorizontal:15,paddingTop:13,backgroundColor:COLORS.bg},bottom:{height:72,backgroundColor:COLORS.white,borderTopWidth:1,borderColor:COLORS.primarySoft,flexDirection:'row',justifyContent:'space-between',alignItems:'center',paddingHorizontal:3,elevation:14},navItem:{flex:1,minWidth:0,alignItems:'center',justifyContent:'center',gap:3,paddingVertical:5},navIcon:{fontSize:21,color:COLORS.primaryDark},navLabel:{fontSize:9,color:COLORS.primaryDark,fontWeight:'700',letterSpacing:-0.2},navActive:{color:COLORS.primaryDark,fontWeight:'900'},post:{backgroundColor:COLORS.white,borderRadius:12,borderWidth:1,borderColor:COLORS.border,paddingVertical:12,paddingHorizontal:12,marginBottom:8,overflow:'hidden'},feedImage:{width:'100%',aspectRatio:1.18,borderRadius:8,marginVertical:11,backgroundColor:COLORS.primarySoft},composer:{backgroundColor:COLORS.primarySoft,borderRadius:28,padding:11,flexDirection:'row',alignItems:'center',borderWidth:1,borderColor:COLORS.primarySoft,marginBottom:13,minHeight:54},homeShortcuts:{backgroundColor:'transparent',borderWidth:0,paddingHorizontal:0,paddingVertical:5},homeStoryAvatarWrap:{width:60,height:60,borderRadius:30,padding:3,borderWidth:2,borderColor:COLORS.primaryDark,backgroundColor:COLORS.white},homeStoryAvatarCreate:{width:60,height:60,borderRadius:30,backgroundColor:COLORS.primarySoft,borderWidth:1,borderColor:COLORS.primarySoft,alignItems:'center',justifyContent:'center'},sectionTitle:{fontSize:20,fontWeight:'900',color:COLORS.navy,marginBottom:12,letterSpacing:-.45},action:{backgroundColor:COLORS.primaryDark,padding:14,borderRadius:24,alignItems:'center',marginTop:12},actionSecondary:{backgroundColor:COLORS.primarySoft},actionTextSecondary:{color:COLORS.primaryDark},input:{backgroundColor:COLORS.primarySoft,borderWidth:1,borderColor:COLORS.primarySoft,borderRadius:12,paddingHorizontal:14,paddingVertical:12,fontSize:15,color:COLORS.navy,marginBottom:12}
  ,menuButton:{width:44,height:44,borderRadius:12,backgroundColor:COLORS.surfaceSoft,alignItems:'center',justifyContent:'center'}
  ,menuGlyph:{fontSize:23,color:COLORS.muted}
  ,homeIconRow:{flexDirection:'row',alignItems:'center',gap:12,paddingHorizontal:16,paddingVertical:13,backgroundColor:COLORS.white}
  ,homeRoundIcon:{width:46,height:46,borderRadius:23,backgroundColor:COLORS.surfaceSoft,alignItems:'center',justifyContent:'center',position:'relative'}
  ,homeIconGlyph:{fontSize:24,color:COLORS.text,fontWeight:'600'}
  ,homeBadge:{position:'absolute',top:-2,right:-3,backgroundColor:COLORS.danger,borderRadius:10,paddingHorizontal:5,paddingVertical:1}
  ,homeBadgeText:{fontSize:10,color:COLORS.white,fontWeight:'800'}
  ,homeStarButton:{width:46,height:46,borderRadius:23,backgroundColor:COLORS.warningSoft,alignItems:'center',justifyContent:'center',marginLeft:'auto'}
  ,homeStarGlyph:{fontSize:25,color:COLORS.warning}
  ,createStoryRow:{flexDirection:'row',alignItems:'center',gap:12,marginTop:6,marginBottom:8,paddingHorizontal:2}
  ,createStoryAvatarWrap:{width:52,height:52,position:'relative'}
  ,createStoryAvatar:{width:48,height:48,borderRadius:24}
  ,createStoryAvatarFallback:{width:'100%',height:'100%',borderRadius:13,backgroundColor:COLORS.primarySoft,alignItems:'center',justifyContent:'center'}
  ,createStoryInitial:{fontSize:21,fontWeight:'900',color:COLORS.primary}
  ,createStoryPlusBadge:{position:'absolute',right:39,bottom:0,width:27,height:27,borderRadius:14,backgroundColor:COLORS.primary,borderWidth:2,borderColor:COLORS.white,alignItems:'center',justifyContent:'center'}
  ,createStoryPlusGlyph:{fontSize:14,color:COLORS.white,fontWeight:'900',lineHeight:17}
  ,createStoryCopy:{gap:3}
  ,createStoryTitle:{fontSize:15,fontWeight:'800',color:COLORS.navy}
  ,createStorySubtitle:{fontSize:12,color:COLORS.muted}

  ,aiTopbar:{flexDirection:'row',alignItems:'center',gap:11,paddingVertical:10,borderBottomWidth:1,borderBottomColor:COLORS.primarySoft}
  ,aiBack:{width:38,height:38,borderRadius:19,backgroundColor:COLORS.surfaceSoft,alignItems:'center',justifyContent:'center'}
  ,aiBackText:{fontSize:29,color:COLORS.text,lineHeight:32}
  ,aiLogo:{width:46,height:46,borderRadius:23,backgroundColor:COLORS.primary,alignItems:'center',justifyContent:'center'}
  ,aiLogoText:{fontSize:24,fontWeight:'900',color:COLORS.white}
  ,aiTitle:{fontSize:17,fontWeight:'900',color:COLORS.primaryDark}
  ,aiSubtitle:{fontSize:11,color:COLORS.success,marginTop:2}
  ,aiPaymentFooter:{marginTop:6,paddingHorizontal:9,paddingVertical:7,borderRadius:9,backgroundColor:'#F1F6FF',borderWidth:1,borderColor:'#DFEAF8'}
  ,aiPaymentTitle:{fontSize:10,fontWeight:'900',color:COLORS.primaryDark,textAlign:'center'}
  ,aiPaymentText:{fontSize:10,color:COLORS.text,textAlign:'center',marginTop:3}
  ,aiFeeBox:{marginTop:10,borderWidth:1,borderColor:COLORS.primarySoft,backgroundColor:COLORS.primarySoft,borderRadius:14,padding:12}
  ,aiFeeTitle:{fontSize:14,fontWeight:'900',color:COLORS.primary}
  ,aiFeeText:{fontSize:12,color:COLORS.text,marginTop:4}
  ,aiWelcomeLogo:{width:76,height:76,borderRadius:38,backgroundColor:COLORS.primarySoft,borderWidth:2,borderColor:COLORS.primarySoft,alignItems:'center',justifyContent:'center'}
  ,aiWelcomeK:{fontSize:38,fontWeight:'900',color:COLORS.primary}
  ,aiWelcomeTitle:{fontSize:22,fontWeight:'900',color:COLORS.navy,marginTop:15,textAlign:'center'}
  ,aiWelcomeText:{fontSize:15,color:COLORS.muted,marginTop:5,textAlign:'center'}
  ,aiLearnButton:{backgroundColor:COLORS.primary,borderRadius:24,paddingHorizontal:20,paddingVertical:13,marginTop:17,marginBottom:18}
  ,aiLearnText:{fontSize:13,fontWeight:'800',color:COLORS.white}
  ,createPage:{flex:1,backgroundColor:COLORS.white,paddingHorizontal:20,paddingTop:26}
  ,createTitle:{fontSize:27,fontWeight:'900',color:COLORS.navy,marginBottom:20}
  ,createComposerBox:{height:240,padding:16,backgroundColor:COLORS.primarySoft,borderRadius:20,borderWidth:1,borderColor:COLORS.primarySoft}
  ,createDraft:{flex:1,fontSize:15,color:COLORS.navy,textAlignVertical:'top'}
  ,createSelected:{paddingVertical:8,borderTopWidth:1,borderTopColor:COLORS.primarySoft}
  ,createChips:{flexDirection:'row',alignItems:'center',gap:8}
  ,createChip:{backgroundColor:COLORS.primarySoft,borderRadius:25,paddingHorizontal:11,paddingVertical:9}
  ,createChipText:{fontSize:12,fontWeight:'700',color:COLORS.primary}
  ,createPublishButton:{height:52,backgroundColor:COLORS.primary,borderRadius:28,alignItems:'center',justifyContent:'center',marginTop:20}
  ,createPublishText:{fontSize:16,fontWeight:'900',color:COLORS.white}
  ,processingPage:{flex:1,backgroundColor:COLORS.white,paddingHorizontal:24,paddingTop:38,alignItems:'center'}
  ,processingCircle:{width:190,height:190,borderRadius:95,borderWidth:9,borderColor:COLORS.primarySoft,alignItems:'center',justifyContent:'center'}
  ,processingPercent:{fontSize:26,fontWeight:'900',color:COLORS.navy,marginTop:12}
  ,processingTitle:{fontSize:25,fontWeight:'900',color:COLORS.navy,marginTop:24}
  ,processingCopy:{fontSize:14,color:COLORS.muted,textAlign:'center',lineHeight:21,marginTop:8}
  ,processingNotice:{flexDirection:'row',gap:12,alignItems:'flex-start',backgroundColor:COLORS.primarySoft,borderRadius:17,padding:16,marginTop:28,width:'100%'}
  ,processingShield:{fontSize:28,color:COLORS.primary}
  ,processingNoticeTitle:{fontSize:15,fontWeight:'900',color:COLORS.navy,marginBottom:5}
  ,musicPage:{flex:1,backgroundColor:COLORS.white,paddingHorizontal:17,paddingTop:18}
  ,musicHeader:{flexDirection:'row',alignItems:'center',justifyContent:'space-between'}
  ,musicTitle:{fontSize:23,fontWeight:'900',color:COLORS.navy}
  ,musicSearch:{backgroundColor:COLORS.primarySoft,borderRadius:28,paddingHorizontal:17,paddingVertical:12,fontSize:14,color:COLORS.navy,marginTop:13,marginBottom:10}
  ,musicTabs:{flexDirection:'row',gap:25,marginBottom:12}
  ,musicTab:{alignItems:'center',paddingVertical:7}
  ,musicTabText:{fontSize:14,fontWeight:'700',color:COLORS.muted}
  ,musicTabTextActive:{color:COLORS.navy}
  ,musicTabUnderline:{height:3,width:30,backgroundColor:COLORS.primary,borderRadius:2,marginTop:6}
  ,musicNow:{paddingVertical:12,borderBottomWidth:1,borderBottomColor:COLORS.primarySoft,marginBottom:8}
  ,musicNowLabel:{fontSize:10,fontWeight:'900',color:COLORS.primary,letterSpacing:1,marginBottom:5}
  ,musicPlaybackRow:{flexDirection:'row',alignItems:'center',gap:12,marginTop:8}
  ,musicPlayButton:{backgroundColor:COLORS.primary,paddingHorizontal:16,paddingVertical:9,borderRadius:22}
  ,musicPlayText:{fontSize:12,fontWeight:'900',color:COLORS.white}
  ,musicSmallButton:{width:36,height:36,borderRadius:18,backgroundColor:COLORS.primarySoft,alignItems:'center',justifyContent:'center',marginLeft:6}
  ,musicSmallButtonText:{fontSize:17,color:COLORS.primary}
  ,musicUseButton:{backgroundColor:COLORS.primary,borderRadius:20,paddingHorizontal:13,paddingVertical:9,marginLeft:6}
  ,musicUseText:{fontSize:12,fontWeight:'900',color:COLORS.white}
  ,musicEditBox:{padding:14,borderRadius:16,borderWidth:1,borderColor:COLORS.primarySoft,backgroundColor:COLORS.primarySoft,marginBottom:14}
  ,musicAdjustRow:{flexDirection:'row',alignItems:'center',gap:9,marginTop:10}
  ,musicAdjustLabel:{flex:1,fontSize:13,fontWeight:'800',color:COLORS.navy}
  ,musicAdjustButton:{backgroundColor:COLORS.primarySoft,paddingHorizontal:13,paddingVertical:8,borderRadius:18}
  ,postMusic:{flexDirection:'row',alignItems:'center',gap:10,backgroundColor:COLORS.primarySoft,padding:10,borderRadius:10,marginTop:10}
  ,postMusicIcon:{fontSize:20,color:COLORS.primary}
  ,postMusicTitle:{fontSize:13,fontWeight:'800',color:COLORS.navy}

  ,musicPreviewButton:{borderWidth:1,borderColor:COLORS.primary,borderRadius:24,alignItems:'center',justifyContent:'center',paddingVertical:12,marginTop:15}
  ,musicPreviewText:{fontSize:13,fontWeight:'800',color:COLORS.primary}

  ,musicFavoriteButton:{width:32,height:36,alignItems:'center',justifyContent:'center'}
  ,musicFavoriteText:{fontSize:21,color:COLORS.danger}

  // Design de perfil, navegação e vídeos recuperado dos estilos enviados anteriormente.
  ,profilePage:{flex:1,backgroundColor:COLORS.white,paddingHorizontal:16}
  ,profileIdentity:{flexDirection:'row',alignItems:'center',gap:16,marginTop:20,marginBottom:18}
  ,profileAvatarWrap:{width:88,height:88,position:'relative'}
  ,profileAvatar:{width:84,height:84,borderRadius:42}
  ,profileAvatarFallback:{width:84,height:84,borderRadius:42,backgroundColor:COLORS.primarySoft,alignItems:'center',justifyContent:'center'}
  ,profileAvatarInitial:{fontSize:32,fontWeight:'900',color:COLORS.primary}
  ,profileAvatarEdit:{position:'absolute',right:0,bottom:0,width:25,height:25,borderRadius:13,backgroundColor:COLORS.primary,borderWidth:2,borderColor:COLORS.white,alignItems:'center',justifyContent:'center'}
  ,profileAvatarEditText:{color:COLORS.white,fontSize:17,fontWeight:'800',lineHeight:20}
  ,profileIdentityText:{flex:1}
  ,profileName:{fontSize:18,fontWeight:'800',color:COLORS.navy}
  ,profileUsername:{fontSize:13,color:COLORS.muted,marginTop:3}
  ,profileBio:{fontSize:13,color:COLORS.text,marginTop:5}
  ,profileHint:{fontSize:11,color:COLORS.primary,marginTop:4}
  ,profileStats:{flexDirection:'row',justifyContent:'space-around',marginTop:4,marginBottom:17}
  ,profileStat:{alignItems:'center',minWidth:82}
  ,profileStatNumber:{fontSize:17,fontWeight:'800',color:COLORS.navy}
  ,profileStatLabel:{fontSize:12,color:COLORS.muted,marginTop:2}
  ,profileButtons:{flexDirection:'row',gap:12,marginBottom:18}
  ,profileEditButton:{flex:1,backgroundColor:COLORS.primary,borderRadius:24,paddingVertical:12,alignItems:'center'}
  ,profileEditText:{color:COLORS.white,fontWeight:'700'}
  ,profileMessageButton:{flex:1,borderWidth:1,borderColor:COLORS.surfaceSoft,borderRadius:24,paddingVertical:12,alignItems:'center'}
  ,profileMessageText:{color:COLORS.navy,fontWeight:'700'}
  ,profileTabs:{gap:8,paddingBottom:12}
  ,profileTab:{backgroundColor:COLORS.surfaceSoft,paddingHorizontal:14,paddingVertical:9,borderRadius:20}
  ,profileTabActive:{backgroundColor:COLORS.primary}
  ,profileTabText:{fontWeight:'600',color:COLORS.text,fontSize:12}
  ,profileTabTextActive:{color:COLORS.white}
  ,profileGrid:{flexDirection:'row',flexWrap:'wrap',gap:4}
  ,profileGridTile:{width:'32%',aspectRatio:1,backgroundColor:COLORS.primarySoft}
  ,profileGridImage:{width:'100%',height:'100%'}
  ,profileGridText:{flex:1,padding:7,justifyContent:'center'}
  ,profileGridTextBody:{fontSize:10,color:COLORS.navy,lineHeight:14}
  ,profileGridVideo:{fontSize:10,color:COLORS.primary,fontWeight:'800',marginTop:5}
  ,profileList:{paddingTop:8}
  ,profileListRow:{paddingVertical:13,borderBottomWidth:1,borderBottomColor:COLORS.primarySoft}
  ,profileEditForm:{paddingTop:8}
  ,profileFormTitle:{fontSize:16,fontWeight:'800',color:COLORS.navy,marginBottom:12}
  ,profileFooter:{textAlign:'center',color:COLORS.muted,marginVertical:20,fontSize:11}
  ,navIconGlyph:{fontSize:22,color:COLORS.text,fontWeight:'600'}
  ,navIconGlyphActive:{color:COLORS.primary}
  ,navCreateCircle:{position:'absolute',top:0,width:52,height:52,borderRadius:26,borderWidth:2,borderColor:COLORS.primary,backgroundColor:COLORS.white,justifyContent:'center',alignItems:'center'}
  ,navCreatePlus:{fontSize:27,color:COLORS.primary,lineHeight:31}
  ,videoPage:{flex:1,backgroundColor:COLORS.white,paddingHorizontal:15,paddingTop:12}
  ,videoSubheading:{fontSize:12,color:COLORS.primary,marginTop:-6,marginBottom:10}
  ,videoFilters:{gap:8,paddingVertical:10,paddingBottom:14}
  ,videoFilter:{backgroundColor:COLORS.surfaceSoft,paddingHorizontal:14,paddingVertical:9,borderRadius:20}
  ,videoFilterActive:{backgroundColor:COLORS.primary}
  ,videoFilterText:{fontSize:12,fontWeight:'700',color:COLORS.text}
  ,videoFilterTextActive:{color:COLORS.white}
  ,videoFeedItem:{paddingBottom:16,marginBottom:15,borderBottomWidth:1,borderBottomColor:COLORS.primarySoft}
  ,videoFeedAuthor:{flexDirection:'row',alignItems:'center',gap:10,marginBottom:11}
  ,videoAuthorName:{fontSize:14,fontWeight:'800',color:COLORS.navy}
  ,videoAuthorHandle:{fontSize:11,color:COLORS.muted,marginTop:3}
  ,videoMore:{fontSize:19,color:COLORS.text,paddingHorizontal:7}
  ,videoThumbWrap:{width:'100%',height:205,position:'relative',backgroundColor:COLORS.primarySoft,overflow:'hidden'}
  ,videoThumb:{width:'100%',height:'100%'}
  ,videoThumbPlaceholder:{flex:1,alignItems:'center',justifyContent:'center',backgroundColor:COLORS.primarySoft}
  ,videoThumbPlaceholderText:{fontSize:13,fontWeight:'900',color:COLORS.primary,letterSpacing:1}
  ,videoPlayCircle:{position:'absolute',top:'38%',left:'42%',width:56,height:56,borderRadius:28,backgroundColor:COLORS.white,alignItems:'center',justifyContent:'center'}
  ,videoPlayGlyph:{fontSize:25,color:COLORS.primary,marginLeft:3}
  ,videoTitle:{fontSize:16,fontWeight:'800',color:COLORS.navy,marginTop:11,lineHeight:21}
  ,videoViews:{fontSize:12,color:COLORS.muted,marginTop:4}
  ,videoActions:{flexDirection:'row',alignItems:'center',gap:25,marginTop:12}
  ,videoAction:{flexDirection:'row',alignItems:'center',gap:6}
  ,videoActionIcon:{fontSize:20,color:COLORS.text}
  ,videoActionText:{fontSize:12,fontWeight:'700',color:COLORS.text}
  ,videoLiked:{color:COLORS.danger}
  ,videoBack:{paddingVertical:10}
  ,videoDetailAuthor:{flexDirection:'row',alignItems:'center',gap:10,marginTop:13}
  ,videoDetailCaption:{fontSize:15,color:COLORS.navy,lineHeight:22,marginTop:13},


  // KONECTA Premium Blue — camada visual aplicada sobre os componentes nativos existentes.
  safe:{flex:1,backgroundColor:COLORS.statusBar},
  topbar:{minHeight:58,backgroundColor:COLORS.white,paddingHorizontal:17,flexDirection:'row',alignItems:'center',justifyContent:'space-between',borderBottomWidth:1,borderBottomColor:COLORS.primarySoft},
  headerBrand:{flexDirection:'row',alignItems:'center',gap:9},
  headerMark:{width:34,height:34,borderRadius:12,backgroundColor:COLORS.primary,alignItems:'center',justifyContent:'center'},
  headerMarkText:{fontSize:20,fontWeight:'900',color:COLORS.white},
  topLogo:{fontSize:21,fontWeight:'900',letterSpacing:-.7,color:COLORS.navy},
  menuButton:{width:40,height:40,borderRadius:20,backgroundColor:COLORS.primarySoft,alignItems:'center',justifyContent:'center'},
  menuGlyph:{fontSize:21,color:COLORS.navy},
  page:{flex:1,paddingHorizontal:16,paddingTop:12,backgroundColor:COLORS.bg},
  homeIconRow:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:8,paddingHorizontal:15,paddingVertical:9,backgroundColor:COLORS.white,borderBottomWidth:1,borderBottomColor:COLORS.primarySoft},
  homeRoundIcon:{width:39,height:39,borderRadius:20,backgroundColor:COLORS.primarySoft,alignItems:'center',justifyContent:'center'},
  homeIconGlyph:{fontSize:20,color:COLORS.primaryDark,fontWeight:'700'},
  homeShortcuts:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',backgroundColor:COLORS.white,paddingVertical:12,paddingHorizontal:8,borderRadius:18,marginBottom:13,borderWidth:1,borderColor:COLORS.primarySoft},
  composer:{backgroundColor:COLORS.white,borderRadius:18,padding:13,flexDirection:'row',alignItems:'center',borderWidth:1,borderColor:COLORS.primarySoft,marginBottom:15,minHeight:60},
  composerAvatar:{width:36,height:36,borderRadius:18,backgroundColor:COLORS.primarySoft,alignItems:'center',justifyContent:'center'},
  composerAvatarText:{fontSize:16,fontWeight:'900',color:COLORS.primaryDark},
  composerText:{flex:1,fontSize:14,color:COLORS.primary,marginLeft:10},
  feedFilter:{backgroundColor:COLORS.primarySoft,paddingHorizontal:15,paddingVertical:9,borderRadius:22,marginRight:7},
  feedFilterActive:{backgroundColor:COLORS.primary},
  feedFilterText:{fontSize:12,fontWeight:'700',color:COLORS.primaryDark},
  feedFilterTextActive:{color:COLORS.white},
  feedHeader:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginTop:5,marginBottom:4},
  sectionTitle:{fontSize:20,fontWeight:'900',color:COLORS.navy,marginBottom:10,letterSpacing:-.45},
  post:{backgroundColor:COLORS.white,borderRadius:12,borderWidth:1,borderColor:COLORS.border,paddingVertical:12,paddingHorizontal:12,marginBottom:8,overflow:'hidden'},
  postHead:{flexDirection:'row',alignItems:'center',gap:10,marginBottom:10},
  avatar:{width:42,height:42,borderRadius:21,backgroundColor:COLORS.primarySoft,alignItems:'center',justifyContent:'center',overflow:'hidden'},
  avatarText:{fontSize:17,fontWeight:'900',color:COLORS.primaryDark},
  postBody:{fontSize:15,color:COLORS.text,lineHeight:23,marginTop:2},
  postActions:{flexDirection:'row',gap:25,borderTopWidth:0,borderColor:'transparent',marginTop:13,paddingTop:4},
  bottom:{height:70,backgroundColor:COLORS.white,borderTopWidth:1,borderColor:COLORS.primarySoft,flexDirection:'row',justifyContent:'space-around',alignItems:'center',paddingHorizontal:3,elevation:12},
  navItem:{flex:1,minWidth:0,alignItems:'center',justifyContent:'center',gap:3,paddingVertical:5},
  navIconGlyph:{fontSize:21,color:COLORS.primary,fontWeight:'600'},
  navIconGlyphActive:{color:COLORS.primary},
  navLabel:{fontSize:9,color:COLORS.primary,fontWeight:'700',letterSpacing:-.2},
  navActive:{color:COLORS.primaryDark,fontWeight:'900'},
  navCreateCircle:{position:'absolute',top:-1,width:43,height:43,borderRadius:22,borderWidth:0,backgroundColor:COLORS.primary,justifyContent:'center',alignItems:'center',elevation:4},
  navCreatePlus:{fontSize:25,color:COLORS.white,lineHeight:30},
  chatCircle:{width:42,height:42,borderRadius:21,backgroundColor:COLORS.primarySoft,alignItems:'center',justifyContent:'center'},
  chatHeaderGlyph:{fontSize:21,color:COLORS.primaryDark,fontWeight:'800'},
  chatAvatar:{width:46,height:46,borderRadius:23,backgroundColor:COLORS.primarySoft,alignItems:'center',justifyContent:'center',overflow:'hidden'},
  chatAvatarInitial:{fontSize:19,fontWeight:'900',color:COLORS.primaryDark},
  chatInputBox:{flex:1,flexDirection:'row',alignItems:'center',gap:8,borderWidth:1,borderColor:COLORS.primarySoft,borderRadius:26,paddingHorizontal:10,paddingVertical:4,backgroundColor:COLORS.white},
  chatSendButton:{width:44,height:44,borderRadius:22,backgroundColor:COLORS.primary,alignItems:'center',justifyContent:'center'},
  musicPage:{flex:1,backgroundColor:COLORS.primarySoft,paddingHorizontal:17,paddingTop:18},
  musicTitle:{fontSize:23,fontWeight:'900',color:COLORS.navy},
  profilePage:{flex:1,backgroundColor:COLORS.primarySoft,paddingHorizontal:16},
  videoPage:{flex:1,backgroundColor:COLORS.primarySoft,paddingHorizontal:16,paddingTop:13},

  // KONECTA native UI — final overrides. Feed posts deliberately remain cardless.
  safe:{flex:1,backgroundColor:COLORS.statusBar},
  topbar:{height:62,backgroundColor:COLORS.white,flexDirection:'row',alignItems:'center',justifyContent:'space-between',paddingHorizontal:18,borderBottomWidth:1,borderBottomColor:COLORS.primarySoft},
  headerBrand:{flexDirection:'row',alignItems:'center',gap:10,flex:1},
  headerMark:{width:38,height:38,borderRadius:12,backgroundColor:COLORS.primary,alignItems:'center',justifyContent:'center'},
  headerMarkText:{fontSize:24,fontWeight:'900',color:COLORS.white},
  topLogo:{fontSize:23,fontWeight:'900',letterSpacing:-0.6,color:COLORS.navy},
  menuButton:{width:42,height:42,borderRadius:13,backgroundColor:COLORS.primarySoft,alignItems:'center',justifyContent:'center'},
  menuGlyph:{fontSize:23,color:COLORS.navy},
  page:{flex:1,paddingHorizontal:17,paddingTop:14,backgroundColor:COLORS.bg},
  homeIconRow:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:9,paddingHorizontal:17,paddingVertical:11,backgroundColor:COLORS.white,borderBottomWidth:1,borderBottomColor:COLORS.primarySoft},
  homeRoundIcon:{width:42,height:42,borderRadius:21,backgroundColor:COLORS.primarySoft,alignItems:'center',justifyContent:'center'},
  homeIconGlyph:{fontSize:22,color:COLORS.primaryDark,fontWeight:'700'},
  homeBadge:{position:'absolute',top:-3,right:-4,backgroundColor:COLORS.danger,borderRadius:11,minWidth:19,height:19,paddingHorizontal:4,alignItems:'center',justifyContent:'center'},
  homeBadgeText:{fontSize:10,color:COLORS.white,fontWeight:'900'},
  homeStarButton:{width:42,height:42,borderRadius:21,backgroundColor:COLORS.warningSoft,alignItems:'center',justifyContent:'center'},
  homeStarGlyph:{fontSize:23,color:COLORS.warning},
  homePageContent:{paddingBottom:28},
  createStoryRow:{flexDirection:'row',alignItems:'center',gap:12,marginTop:8,marginBottom:5,paddingHorizontal:2},
  createStoryAvatarWrap:{width:54,height:54,position:'relative'},
  createStoryAvatar:{width:50,height:50,borderRadius:25},
  createStoryAvatarFallback:{width:50,height:50,borderRadius:25,backgroundColor:COLORS.primarySoft,alignItems:'center',justifyContent:'center'},
  createStoryInitial:{fontSize:21,fontWeight:'900',color:COLORS.primaryDark},
  createStoryPlusBadge:{position:'absolute',right:0,bottom:0,width:20,height:20,borderRadius:10,backgroundColor:COLORS.primary,borderWidth:2,borderColor:COLORS.white,alignItems:'center',justifyContent:'center'},
  createStoryRing:{borderColor:COLORS.border},
  createStoryPlusGlyph:{fontSize:13,color:COLORS.white,fontWeight:'900'},
  createStoryCopy:{gap:3},
  createStoryTitle:{fontSize:16,fontWeight:'800',color:COLORS.navy},
  createStorySubtitle:{fontSize:12,color:COLORS.primary},
  homeStories:{gap:13,paddingBottom:12},
  homeStoryCompact:{width:66,alignItems:'center',gap:6},
  homeStoryAvatarWrap:{width:58,height:58,borderRadius:29,padding:3,borderWidth:2,borderColor:COLORS.primary,backgroundColor:COLORS.white},
  homeStoryAvatar:{width:'100%',height:'100%',borderRadius:26,backgroundColor:COLORS.primarySoft},
  homeStoryCompactName:{fontSize:10,color:COLORS.text,fontWeight:'700',textAlign:'center'},
  feedFilters:{gap:8,paddingVertical:10,paddingBottom:14},
  feedFilter:{paddingHorizontal:16,paddingVertical:9,borderRadius:24,backgroundColor:COLORS.primarySoft,marginRight:0},
  feedFilterActive:{backgroundColor:COLORS.primary},
  feedFilterText:{fontSize:12,fontWeight:'800',color:COLORS.primary},
  feedFilterTextActive:{color:COLORS.white},
  feedHeader:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginTop:5,marginBottom:5},
  sectionTitle:{fontSize:21,fontWeight:'900',color:COLORS.navy,marginBottom:11,letterSpacing:-0.4},
  composer:{backgroundColor:COLORS.white,borderRadius:17,padding:12,flexDirection:'row',alignItems:'center',borderWidth:1,borderColor:COLORS.primarySoft,marginBottom:14,minHeight:58},
  composerAvatar:{width:37,height:37,borderRadius:19,backgroundColor:COLORS.primarySoft,alignItems:'center',justifyContent:'center',marginRight:10},
  composerAvatarText:{fontSize:18,fontWeight:'900',color:COLORS.primaryDark},
  composerText:{flex:1,fontSize:14,color:COLORS.primary,marginLeft:0},
  plus:{fontSize:22,color:COLORS.primary,fontWeight:'800',paddingHorizontal:5},
  post:{backgroundColor:COLORS.white,borderRadius:12,borderWidth:1,borderColor:COLORS.border,paddingVertical:12,paddingHorizontal:12,marginBottom:8,overflow:'hidden'},
  postHead:{flexDirection:'row',alignItems:'center',gap:10,marginBottom:9},
  avatar:{width:42,height:42,borderRadius:21,backgroundColor:COLORS.primarySoft,alignItems:'center',justifyContent:'center',overflow:'hidden'},
  avatarText:{fontSize:16,fontWeight:'900',color:COLORS.primaryDark},
  author:{fontSize:14,fontWeight:'800',color:COLORS.text},
  date:{fontSize:11,color:COLORS.primary,marginTop:3},
  postBody:{fontSize:15,color:COLORS.text,lineHeight:23,marginTop:2},
  feedImage:{width:'100%',aspectRatio:1.2,borderRadius:13,marginVertical:11,backgroundColor:COLORS.primarySoft},
  postActions:{flexDirection:'row',justifyContent:'space-between',gap:14,borderTopWidth:0,borderColor:'transparent',marginTop:12,paddingTop:5},
  postActionText:{fontSize:12,fontWeight:'800',color:COLORS.muted},
  likedText:{color:COLORS.danger},
  inlineVideo:{height:150,backgroundColor:COLORS.navy,borderRadius:14,alignItems:'center',justifyContent:'center',marginVertical:10,padding:14},
  inlineVideoText:{fontSize:14,fontWeight:'900',color:COLORS.white},
  empty:{fontSize:14,color:COLORS.primary,textAlign:'center',lineHeight:22,marginTop:32,paddingHorizontal:20},
  refresh:{fontSize:12,fontWeight:'800',color:COLORS.primaryDark},
  bottom:{height:70,backgroundColor:COLORS.white,borderTopWidth:1,borderColor:COLORS.primarySoft,flexDirection:'row',justifyContent:'space-around',alignItems:'center',paddingHorizontal:3,elevation:10},
  navItem:{flex:1,minWidth:0,alignItems:'center',justifyContent:'center',gap:3,paddingVertical:5},
  navIconGlyph:{fontSize:21,color:COLORS.primary,fontWeight:'700'},
  navIconGlyphActive:{color:COLORS.primary},
  navLabel:{fontSize:9,color:COLORS.primary,fontWeight:'700',letterSpacing:-0.2},
  navActive:{color:COLORS.primaryDark,fontWeight:'900'},
  navCreateCircle:{position:'absolute',top:-1,width:43,height:43,borderRadius:22,borderWidth:0,backgroundColor:COLORS.primary,justifyContent:'center',alignItems:'center',elevation:4},
  navCreatePlus:{fontSize:25,color:COLORS.white,lineHeight:30},
  input:{backgroundColor:COLORS.white,borderWidth:1,borderColor:COLORS.primarySoft,borderRadius:13,paddingHorizontal:14,paddingVertical:12,fontSize:14,color:COLORS.navy,marginBottom:12},
  action:{backgroundColor:COLORS.primary,padding:15,borderRadius:24,alignItems:'center',justifyContent:'center',marginTop:12},
  actionText:{color:COLORS.white,fontWeight:'900',fontSize:14},
  actionSecondary:{backgroundColor:COLORS.primarySoft},
  actionTextSecondary:{color:COLORS.primaryDark},
  authScreen:{flex:1,backgroundColor:COLORS.white},
  authHeader:{height:72,flexDirection:'row',alignItems:'center',paddingHorizontal:20,borderBottomWidth:1,borderBottomColor:COLORS.primarySoft,gap:12},
  authBrandMark:{width:44,height:44,borderRadius:14,backgroundColor:COLORS.primary,alignItems:'center',justifyContent:'center'},
  authBrandMarkText:{fontSize:27,fontWeight:'900',color:COLORS.white},
  authBrandTitle:{fontSize:22,fontWeight:'900',color:COLORS.primary},
  authBrandSub:{fontSize:11,color:COLORS.primary,marginTop:3},
  authContent:{flexGrow:1,justifyContent:'center',width:'100%',maxWidth:500,alignSelf:'center',paddingHorizontal:24,paddingVertical:32},
  authIntro:{marginBottom:25},
  authEyebrow:{fontSize:12,fontWeight:'900',color:COLORS.primary,marginBottom:8},
  authTitle:{fontSize:29,fontWeight:'900',color:COLORS.navy},
  authDescription:{fontSize:14,color:COLORS.primary,lineHeight:22,marginTop:8},
  authInput:{backgroundColor:COLORS.white,borderWidth:1,borderColor:COLORS.primarySoft,borderRadius:13,paddingHorizontal:15,paddingVertical:14,fontSize:15,color:COLORS.navy,marginBottom:12},
  registrationSummary:{backgroundColor:COLORS.white,borderWidth:1,borderColor:COLORS.primarySoft,borderRadius:15,padding:14,marginTop:14},
  registrationSummaryRow:{flexDirection:'row',justifyContent:'space-between',gap:12,paddingVertical:8,borderBottomWidth:1,borderBottomColor:COLORS.primarySoft},
  registrationSummaryLabel:{fontSize:12,color:COLORS.muted},registrationSummaryValue:{fontSize:12,fontWeight:'800',color:COLORS.navy,flexShrink:1,textAlign:'right'},
  languageChoice:{padding:16,borderRadius:14,borderWidth:1,borderColor:COLORS.primarySoft,marginTop:12,backgroundColor:COLORS.white},
  languageChoiceActive:{backgroundColor:COLORS.primary,borderColor:COLORS.primary},languageChoiceText:{fontSize:15,fontWeight:'900',color:COLORS.navy},languageChoiceHint:{fontSize:11,color:COLORS.muted,marginTop:4},
  fieldLabel:{fontSize:12,fontWeight:'800',color:COLORS.primaryDark,marginBottom:7,marginTop:8},
  switchText:{textAlign:'center',color:COLORS.primaryDark,fontWeight:'800',marginTop:20},
  footer:{textAlign:'center',color:COLORS.primary,marginTop:'auto',marginBottom:18,fontSize:11},
  personRow:{backgroundColor:COLORS.white,padding:13,borderRadius:15,marginBottom:9,borderWidth:1,borderColor:COLORS.primarySoft,flexDirection:'row',alignItems:'center',gap:11},
  exploreVideoTile:{flex:1,maxWidth:'33.1%',marginBottom:4,backgroundColor:COLORS.white,overflow:'hidden'},
  personActions:{alignItems:'flex-end',gap:8},
  searchRow:{flexDirection:'row',gap:8,alignItems:'center'},
  searchInput:{flex:1,marginBottom:12},
  searchButton:{backgroundColor:COLORS.primary,borderRadius:13,paddingHorizontal:14,paddingVertical:13,marginBottom:12},
  searchButtonText:{color:COLORS.white,fontWeight:'900',fontSize:12},
  notification:{backgroundColor:COLORS.white,borderRadius:14,padding:14,marginBottom:9,borderWidth:1,borderColor:COLORS.primarySoft,flexDirection:'row',alignItems:'flex-start',gap:10},
  notificationUnread:{borderColor:COLORS.primarySoft,backgroundColor:COLORS.primarySoft},
  notificationTitle:{fontSize:14,fontWeight:'900',color:COLORS.navy},
  notificationBody:{fontSize:13,color:COLORS.primaryDark,marginTop:4,lineHeight:19},
  pushPanel:{backgroundColor:COLORS.white,borderRadius:15,padding:14,marginBottom:12,borderWidth:1,borderColor:COLORS.primarySoft},
  chatCircle:{width:42,height:42,borderRadius:21,backgroundColor:COLORS.primarySoft,alignItems:'center',justifyContent:'center'},
  chatHeaderGlyph:{fontSize:21,color:COLORS.primaryDark,fontWeight:'900'},
  chatAvatar:{width:46,height:46,borderRadius:23,backgroundColor:COLORS.primarySoft,alignItems:'center',justifyContent:'center',overflow:'hidden'},
  chatAvatarImage:{width:46,height:46,borderRadius:23},
  chatAvatarInitial:{fontSize:19,fontWeight:'900',color:COLORS.primaryDark},
  chatName:{fontSize:15,fontWeight:'900',color:COLORS.text},
  chatHandle:{fontSize:11,color:COLORS.primary,marginTop:3},
  chatMenu:{position:'absolute',top:68,right:12,width:235,zIndex:20,elevation:8,backgroundColor:COLORS.white,borderWidth:1,borderColor:COLORS.primarySoft,borderRadius:14,padding:7},
  chatMenuItem:{paddingVertical:12,paddingHorizontal:12},
  chatMenuText:{fontSize:13,fontWeight:'800',color:COLORS.primaryDark},
  chatComposer:{flexDirection:'row',alignItems:'center',gap:8,paddingVertical:10},
  chatInputBox:{flex:1,flexDirection:'row',alignItems:'center',gap:8,borderWidth:1,borderColor:COLORS.primarySoft,borderRadius:26,paddingHorizontal:10,paddingVertical:4,backgroundColor:COLORS.white},
  chatTextInput:{flex:1,fontSize:14,paddingVertical:9,color:COLORS.navy},
  chatSendButton:{width:44,height:44,borderRadius:22,backgroundColor:COLORS.primary,alignItems:'center',justifyContent:'center'},
  chatSendGlyph:{fontSize:20,color:COLORS.white,fontWeight:'900'},
  chatFilter:{backgroundColor:COLORS.primarySoft,paddingHorizontal:15,paddingVertical:9,borderRadius:20},
  chatFilterActive:{backgroundColor:COLORS.primary},
  chatFilterText:{fontSize:12,fontWeight:'800',color:COLORS.primaryDark},
  bubble:{maxWidth:'82%',padding:12,borderRadius:16,marginBottom:9},
  myBubble:{alignSelf:'flex-end',backgroundColor:COLORS.primary,borderBottomRightRadius:4},
  theirBubble:{alignSelf:'flex-start',backgroundColor:COLORS.white,borderWidth:1,borderColor:COLORS.primarySoft,borderBottomLeftRadius:4},
  bubbleText:{fontSize:14,color:COLORS.navy,lineHeight:20},
  bubbleTime:{fontSize:9,color:COLORS.primary,marginTop:5,textAlign:'right'},
  createPage:{flex:1,backgroundColor:COLORS.primarySoft,paddingHorizontal:18,paddingTop:22},
  createTitle:{fontSize:26,fontWeight:'900',color:COLORS.navy,marginBottom:17},
  createComposerBox:{minHeight:210,padding:15,backgroundColor:COLORS.white,borderRadius:18,borderWidth:1,borderColor:COLORS.primarySoft},
  createDraft:{flex:1,fontSize:15,color:COLORS.navy,textAlignVertical:'top',minHeight:100},
  createSelected:{paddingVertical:9,borderTopWidth:1,borderTopColor:COLORS.primarySoft},
  createChips:{flexDirection:'row',alignItems:'center',gap:8,flexWrap:'wrap'},
  createChip:{backgroundColor:COLORS.primarySoft,borderRadius:24,paddingHorizontal:13,paddingVertical:10},
  createChipText:{fontSize:12,fontWeight:'900',color:COLORS.primaryDark},
  createPublishButton:{height:52,backgroundColor:COLORS.primary,borderRadius:25,alignItems:'center',justifyContent:'center',marginTop:18},
  createPublishText:{fontSize:15,fontWeight:'900',color:COLORS.white},
  processingPage:{flex:1,backgroundColor:COLORS.primarySoft,paddingHorizontal:22,paddingTop:32,alignItems:'center'},
  processingCircle:{width:170,height:170,borderRadius:85,borderWidth:8,borderColor:COLORS.primarySoft,alignItems:'center',justifyContent:'center'},
  processingPercent:{fontSize:25,fontWeight:'900',color:COLORS.navy,marginTop:12},
  processingTitle:{fontSize:23,fontWeight:'900',color:COLORS.navy,marginTop:22},
  processingCopy:{fontSize:13,color:COLORS.primary,textAlign:'center',lineHeight:21,marginTop:8},
  processingNotice:{flexDirection:'row',gap:11,alignItems:'flex-start',backgroundColor:COLORS.primarySoft,borderRadius:16,padding:14,marginTop:24,width:'100%'},
  processingShield:{fontSize:26,color:COLORS.primary},
  processingNoticeTitle:{fontSize:14,fontWeight:'900',color:COLORS.navy,marginBottom:5},
  musicPage:{flex:1,backgroundColor:COLORS.primarySoft,paddingHorizontal:17,paddingTop:18},
  musicTitle:{fontSize:22,fontWeight:'900',color:COLORS.navy},
  musicSearch:{backgroundColor:COLORS.white,borderWidth:1,borderColor:COLORS.primarySoft,borderRadius:24,paddingHorizontal:15,paddingVertical:11,fontSize:14,color:COLORS.navy,marginTop:13,marginBottom:10},
  musicTabs:{flexDirection:'row',gap:22,marginBottom:12},
  musicTab:{alignItems:'center',paddingVertical:8},
  musicTabText:{fontSize:13,fontWeight:'800',color:COLORS.primary},
  musicTabTextActive:{color:COLORS.navy},
  musicTabUnderline:{height:3,width:30,backgroundColor:COLORS.primary,borderRadius:2,marginTop:5},
  musicNow:{paddingVertical:12,borderBottomWidth:1,borderBottomColor:COLORS.primarySoft,marginBottom:8},
  musicNowLabel:{fontSize:10,fontWeight:'900',color:COLORS.primary,letterSpacing:1,marginBottom:5},
  musicPlaybackRow:{flexDirection:'row',alignItems:'center',gap:10,marginTop:8},
  musicPlayButton:{backgroundColor:COLORS.primary,paddingHorizontal:16,paddingVertical:10,borderRadius:22},
  musicPlayText:{fontSize:12,fontWeight:'900',color:COLORS.white},
  musicSmallButton:{width:36,height:36,borderRadius:18,backgroundColor:COLORS.primarySoft,alignItems:'center',justifyContent:'center',marginLeft:5},
  musicSmallButtonText:{fontSize:17,color:COLORS.primaryDark},
  musicUseButton:{backgroundColor:COLORS.primary,borderRadius:20,paddingHorizontal:13,paddingVertical:9,marginLeft:6},
  musicUseText:{fontSize:12,fontWeight:'900',color:COLORS.white},
  musicEditBox:{padding:14,borderRadius:16,borderWidth:1,borderColor:COLORS.primarySoft,backgroundColor:COLORS.white,marginBottom:14},
  musicAdjustRow:{flexDirection:'row',alignItems:'center',gap:9,marginTop:10},
  musicAdjustLabel:{flex:1,fontSize:13,fontWeight:'800',color:COLORS.primaryDark},
  musicAdjustButton:{backgroundColor:COLORS.primarySoft,paddingHorizontal:13,paddingVertical:8,borderRadius:18},
  musicTrackRow:{flexDirection:'row',alignItems:'center',gap:12,paddingVertical:12,borderBottomWidth:1,borderBottomColor:COLORS.primarySoft},
  musicCover:{width:54,height:54,borderRadius:10,backgroundColor:COLORS.primarySoft},
  musicCoverPlaceholder:{width:54,height:54,borderRadius:10,backgroundColor:COLORS.primarySoft,alignItems:'center',justifyContent:'center'},
  musicDuration:{fontSize:11,color:COLORS.primary,marginTop:3},
  categoryChip:{paddingHorizontal:14,paddingVertical:8,borderRadius:18,backgroundColor:COLORS.primarySoft,marginRight:8},
  categoryChipActive:{backgroundColor:COLORS.primary},
  categoryChipText:{fontSize:12,fontWeight:'800',color:COLORS.primary},
  categoryChipTextActive:{color:COLORS.white},
  profilePage:{flex:1,backgroundColor:COLORS.primarySoft,paddingHorizontal:17},
  profileIdentity:{flexDirection:'row',alignItems:'center',gap:13,marginTop:18,marginBottom:16},
  profileAvatarWrap:{width:88,height:88,position:'relative'},
  profileAvatar:{width:84,height:84,borderRadius:42},
  profileAvatarFallback:{width:84,height:84,borderRadius:42,backgroundColor:COLORS.primarySoft,alignItems:'center',justifyContent:'center'},
  profileAvatarInitial:{fontSize:31,fontWeight:'900',color:COLORS.primaryDark},
  profileAvatarEdit:{position:'absolute',right:0,bottom:0,width:25,height:25,borderRadius:13,backgroundColor:COLORS.primary,borderWidth:2,borderColor:COLORS.white,alignItems:'center',justifyContent:'center'},
  profileAvatarEditText:{color:COLORS.white,fontSize:16,fontWeight:'900'},
  profileIdentityText:{flex:1},
  profileName:{fontSize:18,fontWeight:'900',color:COLORS.navy},
  profileUsername:{fontSize:12,color:COLORS.primary,marginTop:4},
  profileBio:{fontSize:13,color:COLORS.primaryDark,marginTop:6,lineHeight:19},
  profileHint:{fontSize:11,color:COLORS.primaryDark,marginTop:4},
  profileStats:{flexDirection:'row',justifyContent:'space-around',marginTop:6,marginBottom:17},
  profileStat:{alignItems:'center',minWidth:78},
  profileStatNumber:{fontSize:18,fontWeight:'900',color:COLORS.navy},
  profileStatLabel:{fontSize:11,color:COLORS.primary,marginTop:3},
  profileButtons:{flexDirection:'row',gap:10,marginBottom:17},
  profileEditButton:{flex:1,backgroundColor:COLORS.primary,borderRadius:23,paddingVertical:12,alignItems:'center'},
  profileEditText:{color:COLORS.white,fontWeight:'900'},
  profileMessageButton:{flex:1,borderWidth:1,borderColor:COLORS.primarySoft,borderRadius:23,paddingVertical:12,alignItems:'center',backgroundColor:COLORS.white},
  profileMessageText:{color:COLORS.navy,fontWeight:'800'},
  profileTabs:{gap:8,paddingBottom:12},
  profileTab:{backgroundColor:COLORS.primarySoft,paddingHorizontal:14,paddingVertical:9,borderRadius:20},
  profileTabActive:{backgroundColor:COLORS.primary},
  profileTabText:{fontWeight:'800',color:COLORS.primaryDark,fontSize:12},
  profileTabTextActive:{color:COLORS.white},
  profileGrid:{flexDirection:'row',flexWrap:'wrap',gap:4},
  profileGridTile:{width:'32%',aspectRatio:1,backgroundColor:COLORS.primarySoft},
  profileGridImage:{width:'100%',height:'100%'},
  profileGridText:{flex:1,padding:7,justifyContent:'center'},
  profileGridTextBody:{fontSize:10,color:COLORS.primaryDark,lineHeight:14},
  profileGridVideo:{fontSize:10,color:COLORS.primary,fontWeight:'900',marginTop:5},
  profileList:{paddingTop:8},
  profileListRow:{paddingVertical:13,borderBottomWidth:1,borderBottomColor:COLORS.primarySoft},
  profileEditForm:{paddingTop:8},
  profileFormTitle:{fontSize:15,fontWeight:'900',color:COLORS.navy,marginBottom:11},
  profileFooter:{textAlign:'center',color:COLORS.primary,marginVertical:18,fontSize:11},
  videoSubheading:{fontSize:12,color:COLORS.primary,marginTop:-5,marginBottom:11},
  videoFilters:{gap:8,paddingVertical:9,paddingBottom:13},
  videoFilter:{backgroundColor:COLORS.primarySoft,paddingHorizontal:14,paddingVertical:9,borderRadius:21},
  videoFilterActive:{backgroundColor:COLORS.primary},
  videoFilterText:{fontSize:12,fontWeight:'800',color:COLORS.primaryDark},
  videoFilterTextActive:{color:COLORS.white},
  videoFeedItem:{padding:12,marginBottom:18,backgroundColor:COLORS.white,borderRadius:19,borderWidth:1,borderColor:'#E5EDF8',elevation:2,shadowColor:'#123B83',shadowOpacity:0.06,shadowRadius:10,shadowOffset:{width:0,height:4}},
  videoFeedAuthor:{flexDirection:'row',alignItems:'center',gap:10,marginBottom:10},
  videoAuthorName:{fontSize:14,fontWeight:'900',color:COLORS.navy},
  videoAuthorHandle:{fontSize:11,color:COLORS.primary,marginTop:3},
  videoThumbWrap:{width:'100%',aspectRatio:0.92,position:'relative',backgroundColor:'#DCEBFF',overflow:'hidden',borderRadius:15},
  videoThumb:{width:'100%',height:'100%'},
  videoThumbPlaceholder:{flex:1,alignItems:'center',justifyContent:'center',backgroundColor:COLORS.primarySoft},
  videoThumbPlaceholderText:{fontSize:13,fontWeight:'900',color:COLORS.primary,letterSpacing:1},
  videoPlayCircle:{position:'absolute',top:'42%',left:'42%',width:58,height:58,borderRadius:29,backgroundColor:'rgba(24,119,242,0.94)',alignItems:'center',justifyContent:'center',borderWidth:2,borderColor:'rgba(255,255,255,0.92)',elevation:6},
  videoPlayGlyph:{fontSize:25,color:COLORS.primary,marginLeft:3},
  videoTitle:{fontSize:16,fontWeight:'900',color:COLORS.navy,marginTop:12,marginBottom:4,lineHeight:23},
  videoViews:{fontSize:11,color:COLORS.primary,marginTop:4},
  videoActions:{flexDirection:'row',alignItems:'center',gap:23,marginTop:12},
  videoAction:{flexDirection:'row',alignItems:'center',gap:6},
  videoActionIcon:{fontSize:19,color:COLORS.primaryDark},
  videoActionText:{fontSize:12,fontWeight:'800',color:COLORS.primaryDark},
  videoLiked:{color:COLORS.danger},
  videoBack:{paddingVertical:10},
  videoDetailAuthor:{flexDirection:'row',alignItems:'center',gap:10,marginTop:13},
  videoDetailCaption:{fontSize:15,color:COLORS.navy,lineHeight:22,marginTop:13},
  videoOpen:{backgroundColor:COLORS.primary,borderRadius:22,padding:12,alignItems:'center',justifyContent:'center',marginTop:10,marginBottom:7},
  videoOpenText:{fontSize:13,fontWeight:'900',color:COLORS.white},
  brand:{flexDirection:'row',alignItems:'center',gap:8},
  brandText:{fontSize:20,fontWeight:'900',color:COLORS.primary},
  brandSub:{fontSize:11,color:COLORS.primary},
  adminCard:{backgroundColor:COLORS.white,borderRadius:14,padding:14,marginBottom:10,borderWidth:1,borderColor:COLORS.primarySoft},
  bookCard:{backgroundColor:COLORS.white,borderRadius:14,padding:14,marginBottom:10,borderWidth:1,borderColor:COLORS.primarySoft},
  bookTitle:{fontSize:15,fontWeight:'900',color:COLORS.navy},
  bookSubtitle:{fontSize:12,color:COLORS.primary,marginTop:4},
  bookSynopsis:{fontSize:13,color:COLORS.primaryDark,lineHeight:19,marginVertical:8},
  communityCard:{backgroundColor:COLORS.white,borderRadius:14,padding:14,marginBottom:10,borderWidth:1,borderColor:COLORS.primarySoft},
  createCommunityBox:{backgroundColor:COLORS.white,borderRadius:14,padding:14,marginVertical:10,borderWidth:1,borderColor:COLORS.primarySoft},
  moreGroup:{backgroundColor:COLORS.white,borderRadius:16,paddingHorizontal:14,paddingTop:14,paddingBottom:5,marginBottom:12,borderWidth:1,borderColor:COLORS.primarySoft},
  moreGroupTitle:{fontSize:11,fontWeight:'900',color:COLORS.primary,letterSpacing:1,marginBottom:7},
  moreRow:{minHeight:54,flexDirection:'row',alignItems:'center',borderBottomWidth:1,borderBottomColor:COLORS.primarySoft,gap:11},
  moreIcon:{width:36,height:36,borderRadius:11,backgroundColor:COLORS.primarySoft,alignItems:'center',justifyContent:'center'},
  moreIconText:{fontSize:18,color:COLORS.primaryDark,fontWeight:'900'},
  moreLabel:{flex:1,fontSize:14,fontWeight:'800',color:COLORS.primaryDark},
  moreArrow:{fontSize:24,color:COLORS.primary},
  moreIntro:{fontSize:13,color:COLORS.primary,marginTop:-6,marginBottom:17,lineHeight:19},
  moreSignOut:{padding:14,alignItems:'center',marginTop:4},
  moreSignOutText:{fontSize:13,fontWeight:'900',color:COLORS.danger},
});
