import React, { useEffect, useRef, useState } from 'react';
import { Alert, Animated, DeviceEventEmitter, Linking, Text as NativeText, Pressable, View } from 'react-native';
import { Text } from './NativeTypography';
import { Image } from './NativeImage';
import { Mic } from '../../app/nativeAppConstants';
import NativeVideoPlayerActive from '../../features/videos/NativeVideoPlayerActive';
import { theme } from '../../theme/theme';
import { createNativeStyles } from '../../theme/nativeStyles';

const COLORS = { ...theme.colors, navy: theme.colors.navy, gold: theme.colors.primaryDark, bg: theme.colors.background, ink: theme.colors.text, line: theme.colors.border };
const styles = createNativeStyles(COLORS);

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


function NativeVideoPlayer({ uri, autoPlay = false }) {
  if (!uri) return <View style={styles.inlineVideo}><Text style={styles.inlineVideoText}>Vídeo indisponível</Text></View>;
  return <NativeVideoPlayerActive uri={uri} autoPlay={autoPlay} backgroundColor={COLORS.navy}/>;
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

function NativeMessageMediaPreview({ media }) {
  if (!media?.uri) return null;
  if (media.kind === 'image') return <Image source={{uri:media.uri}} style={{width:190,height:150,borderRadius:12,backgroundColor:COLORS.surfaceSoft}} resizeMode="cover"/>;
  if (media.kind === 'video') return <View style={{width:190,height:125,borderRadius:12,overflow:'hidden',backgroundColor:COLORS.black,alignItems:'center',justifyContent:'center'}}><NativeVideoPlayer uri={media.uri}/></View>;
  return <View style={{padding:12,borderRadius:12,backgroundColor:COLORS.primarySoft,flexDirection:'row',alignItems:'center',gap:8}}><Mic size={18} color={COLORS.primary}/><Text style={{fontSize:12,fontWeight:'700',color:COLORS.navy}}>Mensagem de voz pronta</Text></View>;
}





function Brand() {
  return <View style={styles.brand}><Text style={styles.brandText}>KONECTA<Text style={{color:COLORS.gold}}>.</Text></Text><Text style={styles.brandSub}>A tua comunidade, no teu bolso.</Text></View>;
}

function Action({ title, onPress, secondary=false, disabled=false }) {
  return <Pressable disabled={disabled} onPress={onPress} style={[styles.action, secondary && styles.actionSecondary, disabled && {opacity:.55}]}><Text style={[styles.actionText, secondary && styles.actionTextSecondary]}>{title}</Text></Pressable>;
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

export { LinkifiedText, NativeVideoPlayer, ExpandablePostText, NativeMessageMediaPreview, Brand, Action, DonationTicker };
