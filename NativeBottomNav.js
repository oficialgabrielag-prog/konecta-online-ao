import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import KonectaIcon from './NativeIcon';
import { fonts, theme } from './src/theme/theme';
const { colors } = theme;
const left=[{id:'home',label:'Início',icon:'home'},{id:'community',label:'Feed',icon:'feed'}];
const right=[{id:'explore',label:'Explorar',icon:'search'},{id:'profile',label:'Perfil',icon:'profile',requiresAuth:true}];
export default function NativeBottomNav({current,user,unread=0,onSelect,onOpenAuth,onOpenCreateMenu}) {
 const insets=useSafeAreaInsets();
 const renderTab=t=>{const active=current===t.id;const color=active?colors.primary:colors.muted;return <Pressable key={t.id} style={styles.tab} onPress={()=>{if(t.requiresAuth&&!user)return onOpenAuth?.();onSelect?.(t.id)}} accessibilityRole="button" accessibilityLabel={t.label} accessibilityState={{selected:active}}>{active?<View style={styles.activeBar}/>:null}<View style={styles.iconWrap}><KonectaIcon name={t.icon} size={23} color={color}/>{t.id==='home'&&unread>0?<View style={styles.unreadDot}/>:null}</View><Text numberOfLines={1} style={[styles.label,{color,fontFamily:active?fonts.bold:fonts.medium}]}>{t.label}</Text></Pressable>};
 return <View style={[styles.container,{paddingBottom:Math.max(insets.bottom,0)}]}><View style={styles.row}>{left.map(renderTab)}<View style={styles.center}><Pressable onPress={onOpenCreateMenu} style={styles.createButton} accessibilityRole="button" accessibilityLabel="Criar"><KonectaIcon name="create" size={23} color={colors.white}/></Pressable></View>{right.map(renderTab)}</View></View>;
}
const styles=StyleSheet.create({container:{backgroundColor:colors.surface,borderTopWidth:1,borderTopColor:colors.border},row:{height:58,flexDirection:'row',alignItems:'center',paddingHorizontal:4},tab:{flex:1,minWidth:0,height:58,alignItems:'center',justifyContent:'center',gap:2},activeBar:{position:'absolute',top:0,left:12,right:12,height:2.5,backgroundColor:colors.primary,borderBottomLeftRadius:4,borderBottomRightRadius:4},iconWrap:{position:'relative',alignItems:'center',justifyContent:'center'},unreadDot:{position:'absolute',top:-2,right:-4,width:8,height:8,borderRadius:4,backgroundColor:colors.danger,borderWidth:2,borderColor:colors.white},label:{fontSize:11,maxWidth:68,textAlign:'center'},center:{flex:1,alignItems:'center',justifyContent:'center',height:58},createButton:{width:40,height:40,borderRadius:20,backgroundColor:colors.primary,alignItems:'center',justifyContent:'center'}});