import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import KonectaIcon from './NativeIcon';
import { fonts, theme } from './src/theme/theme';
const { colors }=theme;

export default function NativeHeader({scrolled=false,menuActive=false,unreadNotifications=0,unreadMessages=0,onHome,onMenu,onHighlights,onVideos,onMessages,onNotifications,onSearch}) {
 const round=(icon,label,onPress,badge=0,active=false)=> <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={[styles.roundButton,active&&styles.activeButton]}>
  <KonectaIcon name={icon} size={19} color={active?colors.primary:colors.text}/>
  {badge>0?<View style={styles.badge}><Text style={styles.badgeText}>{badge>9?'9+':badge}</Text></View>:null}
 </Pressable>;
 return <View style={[styles.container,{backgroundColor:colors.surface,borderBottomColor:colors.border}]}>
  <View style={styles.topRow}>
   <Pressable onPress={onHome} accessibilityRole="button" accessibilityLabel="Início" style={styles.brand}>
    <Text style={styles.logo}>KONECTA</Text><View style={styles.brandDot}/>
   </Pressable>
   <View style={styles.topActions}>
    {round('menu','Menu',onMenu,0,menuActive)}
    {round('star','Destaques',onHighlights)}
    {round('videos','Vídeos',onVideos)}
    {round('search','Pesquisar',onSearch)}
    {round('messages','Mensagens',onMessages,unreadMessages)}
    {round('notifications','Notificações',onNotifications,unreadNotifications)}
   </View>
  </View>
 </View>;
}
const styles=StyleSheet.create({
 container:{backgroundColor:colors.surface,borderBottomWidth:1,borderBottomColor:colors.border},
 topRow:{minHeight:58,flexDirection:'row',alignItems:'center',justifyContent:'space-between',paddingHorizontal:9},
 brand:{flexDirection:'row',alignItems:'center'},
 logo:{color:colors.primary,fontFamily:fonts.extrabold,fontSize:23,letterSpacing:-1.1},
 brandDot:{width:5,height:5,borderRadius:3,marginLeft:1,marginTop:13,backgroundColor:colors.primaryDark},
 topActions:{flexDirection:'row',alignItems:'center',gap:3},
 roundButton:{width:34,height:36,borderRadius:18,alignItems:'center',justifyContent:'center',position:'relative'},
 activeButton:{backgroundColor:colors.primarySoft},
 badge:{position:'absolute',top:-2,right:-2,minWidth:16,height:16,paddingHorizontal:3,borderRadius:9,alignItems:'center',justifyContent:'center',backgroundColor:colors.danger,borderWidth:1,borderColor:colors.surface},
 badgeText:{color:colors.white,fontSize:9,fontFamily:fonts.bold}
});