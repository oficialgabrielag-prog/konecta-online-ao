import React, { useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import Pdf from 'react-native-pdf';
import KonectaIcon from './NativeIcon';

export default function NativePdfReader({uri,page=1,onPageChanged}) {
  const [pages,setPages]=useState(0);
  const [error,setError]=useState('');
  const [loading,setLoading]=useState(true);
  return <View style={{flex:1,backgroundColor:'#F0F2F5'}}>
    <View style={{height:48,backgroundColor:'#fff',flexDirection:'row',alignItems:'center',justifyContent:'space-between',paddingHorizontal:14,borderBottomWidth:1,borderColor:'#E4E6EB'}}>
      <Pressable onPress={()=>onPageChanged?.(Math.max(1,page-1))} disabled={page<=1}><View style={{flexDirection:'row',alignItems:'center',gap:4}}><KonectaIcon name="back" size={17} color={page<=1?'#B8BCC2':'#1877F2'}/><Text style={{color:page<=1?'#B8BCC2':'#1877F2',fontWeight:'800'}}>Anterior</Text></View></Pressable>
      <Text style={{color:'#1C1E21',fontWeight:'700'}}>{page}{pages?' / '+pages:''}</Text>
      <Pressable onPress={()=>onPageChanged?.(Math.min(pages||page+1,page+1))} disabled={!!pages&&page>=pages}><View style={{flexDirection:'row',alignItems:'center',gap:4}}><Text style={{color:pages&&page>=pages?'#B8BCC2':'#1877F2',fontWeight:'800'}}>Próxima</Text><KonectaIcon name="forward" size={17} color={pages&&page>=pages?'#B8BCC2':'#1877F2'}/></View></Pressable>
    </View>
    {error?<View style={{flex:1,alignItems:'center',justifyContent:'center',padding:24}}><Text style={{color:'#1C1E21',fontWeight:'800',textAlign:'center'}}>Não foi possível abrir este PDF.</Text><Text style={{color:'#65676B',textAlign:'center',marginTop:8}}>{error}</Text></View>:<Pdf source={{uri,cache:true}} page={page} enablePaging horizontal={false} trustAllCerts={false} onLoadComplete={n=>{setPages(n);setLoading(false);}} onPageChanged={(p,n)=>{onPageChanged?.(p);setPages(n);}} onError={e=>{setLoading(false);setError(String(e?.message||e));}} style={{flex:1,width:'100%',backgroundColor:'#F0F2F5'}}/>}
    {loading&&!error?<View pointerEvents="none" style={{position:'absolute',left:0,right:0,top:48,bottom:0,alignItems:'center',justifyContent:'center'}}><ActivityIndicator size="large" color="#1877F2"/><Text style={{color:'#65676B',marginTop:10}}>A carregar páginas…</Text></View>:null}
  </View>;
}
