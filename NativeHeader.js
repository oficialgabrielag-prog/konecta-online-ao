import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import KonectaIcon from './NativeIcon';
import { fonts, theme } from './src/theme/theme';
const { colors }=theme;

export default function NativeHeader({scrolled=false,menuActive=false,unreadNotifications=0,unreadMessages=0,onHome,onHighlights,onVideos,onMessages,onNotifications,onSearch,onMenu,onCreate}) {
 const actions=[
  {id:'home',label:'Início',icon:'home',onPress:onHome},
  {id:'people',label:'Pessoas',icon:'profile',onPress:onHighlights},
  {id:'messages',label:'Mensagens',icon:'messages',onPress:onMessages,badge:unreadMessages},
  {id:'videos',label:'Vídeos',icon:'videos',onPress:onVideos},
  {id:'notifications',label:'Notificações',icon:'notifications',onPress:onNotifications,badge:unreadNotifications},
  {id:'highlights',label:'Destaques',icon:'verified',onPress:onHighlights}
 ];
 const round=(icon,label,onPress)=> <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={styles.roundButton}><KonectaIcon name={icon} size={23} color={colors.text}/></Pressable>;
 return <View style={[styles.container,{backgroundColor:colors.surface,borderBottomColor:colors.border}]}>
  <View style={styles.topRow}>
   <Pressable onPress={onHome} accessibilityRole="button" accessibilityLabel="Início" style={styles.brand}>
    <Text style={styles.logo}>KONECTA</Text><View style={styles.brandDot}/>
   </Pressable>
   <View style={styles.topActions}>
    {round('create','Criar publicação',onCreate)}
    {round('search','Pesquisar',onSearch)}
    <Pressable onPress={onMenu} accessibilityRole="button" accessibilityLabel="Menu" style={[styles.roundButton,menuActive&&styles.menuButtonActive]}><KonectaIcon name="menu" size={25} color={menuActive?colors.primary:colors.text}/></Pressable>
   </View>
  </View>
  <View style={styles.actionRow}>
   {actions.map(({id,label,icon,onPress,badge=0})=><Pressable key={id} onPress={onPress} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{selected:id==='home'&& !scrolled}} style={styles.action} hitSlop={3}>
    <View style={styles.actionIcon}><KonectaIcon name={icon} size={23} color={id==='home'&&!scrolled?colors.primary:colors.text}/>{badge>0?<View style={styles.badge}><Text style={styles.badgeText}>{badge>9?'9+':badge}</Text></View>:null}</View>
   </Pressable>)}
  </View>
 </View>;
}
const styles=StyleSheet.create({
 container:{backgroundColor:colors.surface,borderBottomWidth:1,borderBottomColor:colors.border},
 topRow:{minHeight:62,flexDirection:'row',alignItems:'center',justifyContent:'space-between',paddingHorizontal:16},
 brand:{flexDirection:'row',alignItems:'center'},
 logo:{color:colors.primary,fontFamily:fonts.extrabold,fontSize:27,letterSpacing:-1.1},
 brandDot:{width:6,height:6,borderRadius:3,marginLeft:2,marginTop:15,backgroundColor:colors.primaryDark},
 topActions:{flexDirection:'row',alignItems:'center',gap:10},
 roundButton:{width:42,height:42,borderRadius:22,backgroundColor:'#EEF0F4',alignItems:'center',justifyContent:'center'},
 menuButtonActive:{backgroundColor:colors.primarySoft},
 actionRow:{height:49,flexDirection:'row',alignItems:'center',paddingHorizontal:5},
 action:{flex:1,minWidth:0,height:47,alignItems:'center',justifyContent:'center'},
 actionIcon:{position:'relative',alignItems:'center',justifyContent:'center'},
 badge:{position:'absolute',top:-7,right:-10,minWidth:17,height:17,paddingHorizontal:3,borderRadius:9,alignItems:'center',justifyContent:'center',backgroundColor:colors.danger,borderWidth:1,borderColor:colors.surface},
 badgeText:{color:colors.white,fontSize:9,fontFamily:fonts.bold}
});