import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import KonectaIcon from './NativeIcon';
import { fonts, theme } from './src/theme/theme';
const { colors }=theme;

export default function NativeHeader({scrolled=false,menuActive=false,unreadNotifications=0,unreadMessages=0,onHome,onMenu,onHighlights,onVideos,onMessages,onNotifications,onSearch}) {
 const shortcuts=[
  {key:'highlights',icon:'star',label:'Destaque',action:onHighlights},
  {key:'videos',icon:'videos',label:'Vídeos',action:onVideos},
  {key:'messages',icon:'messages',label:'Mensagens',action:onMessages,badge:unreadMessages},
  {key:'notifications',icon:'notifications',label:'Notificações',action:onNotifications,badge:unreadNotifications},
  {key:'search',icon:'search',label:'Pesquisa',action:onSearch}
 ];
 return <View style={[styles.container,{backgroundColor:colors.surface,borderBottomColor:colors.border}]}>
  <View style={styles.topRow}>
   <Pressable onPress={onHome} accessibilityRole="button" accessibilityLabel="Início" style={styles.brand}>
    <Text style={styles.logo}>KONECTA</Text><View style={styles.brandDot}/>
   </Pressable>
   <Pressable onPress={onMenu} accessibilityRole="button" accessibilityLabel="Menu" style={[styles.menuButton,menuActive&&styles.activeButton]}>
    <KonectaIcon name="menu" size={25} color={colors.text}/>
   </Pressable>
  </View>
  <View style={styles.shortcutRow}>
   {shortcuts.map(item=><Pressable key={item.key} onPress={item.action} accessibilityRole="button" accessibilityLabel={item.label} style={styles.shortcut}>
    <View style={styles.shortcutIconWrap}>
     <KonectaIcon name={item.icon} size={25} color={colors.primary}/>
     {item.badge>0?<View style={styles.badge}><Text style={styles.badgeText}>{item.badge>9?'9+':item.badge}</Text></View>:null}
    </View>
    <Text numberOfLines={1} style={styles.shortcutLabel}>{item.label}</Text>
   </Pressable>)}
  </View>
 </View>;
}
const styles=StyleSheet.create({
 container:{backgroundColor:colors.surface,borderBottomWidth:1,borderBottomColor:colors.border},
 topRow:{height:54,flexDirection:'row',alignItems:'center',justifyContent:'space-between',paddingHorizontal:16},
 brand:{flexDirection:'row',alignItems:'center'},
 logo:{color:colors.primary,fontFamily:fonts.extrabold,fontSize:25,letterSpacing:-1.1},
 brandDot:{width:5,height:5,borderRadius:3,marginLeft:1,marginTop:13,backgroundColor:colors.primaryDark},
 menuButton:{width:40,height:40,borderRadius:20,alignItems:'center',justifyContent:'center'},
 activeButton:{backgroundColor:colors.primarySoft},
 shortcutRow:{height:70,flexDirection:'row',alignItems:'center',justifyContent:'space-around',paddingHorizontal:5},
 shortcut:{flex:1,minWidth:0,alignItems:'center',justifyContent:'center',gap:4,paddingVertical:5},
 shortcutIconWrap:{width:38,height:34,alignItems:'center',justifyContent:'center',position:'relative'},
 shortcutLabel:{fontSize:10,color:colors.primary,fontFamily:fonts.semibold,textAlign:'center'},
 badge:{position:'absolute',top:-2,right:1,minWidth:16,height:16,paddingHorizontal:3,borderRadius:9,alignItems:'center',justifyContent:'center',backgroundColor:colors.danger,borderWidth:1,borderColor:colors.surface},
 badgeText:{color:colors.white,fontSize:9,fontFamily:fonts.bold}
});