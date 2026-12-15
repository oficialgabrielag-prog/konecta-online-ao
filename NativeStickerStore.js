import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { fonts, theme } from './src/theme/theme';
import KonectaIcon from './NativeIcon';

const C = theme.colors;
const CATEGORIES = ['Todos', 'Amor', 'Humor', 'Reações', 'Apoio', 'Angola', 'KONECTA'];

export default function NativeStickerStore({ supabase, userId, onBack, onSendSticker }) {
  const [packs, setPacks] = useState([]);
  const [installed, setInstalled] = useState([]);
  const [activeCategory, setActiveCategory] = useState('Todos');
  const [loading, setLoading] = useState(true);
  const [installing, setInstalling] = useState(null);
  const [selectedPack, setSelectedPack] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const [{ data: rows, error }, { data: mine, error: mineError }] = await Promise.all([
        supabase.from('sticker_packs').select('id,name,description,category,cover_url,is_premium,stickers(id,name,image_url,format,sort_order)').eq('is_published', true).order('sort_order').order('created_at', { ascending: false }),
        supabase.from('user_sticker_packs').select('pack_id').eq('user_id', userId),
      ]);
      if (error) throw error;
      if (mineError) throw mineError;
      setPacks((rows || []).map(p => ({ ...p, stickers: [...(p.stickers || [])].sort((a,b) => a.sort_order-b.sort_order) })));
      setInstalled((mine || []).map(x => x.pack_id));
    } catch (e) {
      Alert.alert('KONECTA Stickers', e?.message || 'Não foi possível carregar a loja.');
    } finally { setLoading(false); }
  };
  useEffect(() => { if (userId) load(); }, [userId]);
  const visible = useMemo(() => activeCategory === 'Todos' ? packs : packs.filter(p => String(p.category || '').toLowerCase().includes(activeCategory.toLowerCase())), [packs, activeCategory]);

  const install = async pack => {
    if (pack.is_premium) { Alert.alert('Pack premium', 'Este pack estará disponível numa próxima fase.'); return; }
    setInstalling(pack.id);
    try {
      const { error } = await supabase.from('user_sticker_packs').upsert({ user_id: userId, pack_id: pack.id }, { onConflict: 'user_id,pack_id' });
      if (error) throw error;
      setInstalled(current => current.includes(pack.id) ? current : [...current, pack.id]);
    } catch (e) { Alert.alert('Instalar pack', e?.message || 'Não foi possível instalar.'); }
    finally { setInstalling(null); }
  };

  return <View style={s.page}>
    <View style={s.header}>
      <Pressable onPress={selectedPack ? () => setSelectedPack(null) : onBack} style={s.back}><KonectaIcon name="back" size={21} color={C.primary}/></Pressable>
      <View style={{flex:1}}><Text style={s.title}>{selectedPack ? selectedPack.name : 'KONECTA Stickers'}</Text><Text style={s.subtitle}>{selectedPack ? 'Escolhe um sticker para enviar' : 'Expressa-te de uma forma mais divertida'}</Text></View>
      <Pressable onPress={load} style={s.refresh}><KonectaIcon name="refresh" size={18} color={C.primary}/></Pressable>
    </View>
    {!selectedPack ? <>
      <View style={s.hero}><View style={{flex:1}}><Text style={s.heroEyebrow}>A TUA EXPRESSÃO, AO TEU ESTILO</Text><Text style={s.heroTitle}>Diz mais com stickers.</Text><Text style={s.heroCopy}>Coleções para conversas mais vivas.</Text></View><Text style={{fontSize:43}}>💬</Text></View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.categories}>{CATEGORIES.map(c => <Pressable key={c} onPress={() => setActiveCategory(c)} style={[s.chip,activeCategory===c&&s.chipActive]}><Text style={[s.chipText,activeCategory===c&&s.chipTextActive]}>{c}</Text></Pressable>)}</ScrollView>
      {loading ? <ActivityIndicator color={C.primary} style={{marginTop:35}}/> : <FlatList data={visible} keyExtractor={p=>p.id} contentContainerStyle={s.list} ListEmptyComponent={<View style={s.empty}><Text style={s.emptyTitle}>Novas coleções a caminho</Text><Text style={s.emptyCopy}>Ainda não existem packs publicados. A equipa poderá adicionar coleções oficiais aqui.</Text></View>} renderItem={({item})=><Pressable style={s.pack} onPress={() => setSelectedPack(item)}>
        <View style={s.cover}>{item.cover_url ? <Image source={{uri:item.cover_url}} style={s.coverImage}/> : <Text style={{fontSize:35}}>✨</Text>}</View>
        <View style={{flex:1}}><Text style={s.packName}>{item.name}</Text><Text style={s.packMeta}>{item.category} · {item.stickers?.length || 0} stickers</Text><Text numberOfLines={2} style={s.packDesc}>{item.description || 'Coleção oficial KONECTA.'}</Text></View>
        <Pressable onPress={(e)=>{e.stopPropagation();install(item);}} disabled={installing===item.id} style={s.install}>{installing===item.id?<ActivityIndicator size="small" color="#fff"/>:<Text style={s.installText}>{installed.includes(item.id)?'Adicionado':item.is_premium?'Premium':'Adicionar'}</Text>}</Pressable>
      </Pressable>}/>}
    </> : <FlatList data={selectedPack.stickers || []} keyExtractor={x=>x.id} numColumns={3} contentContainerStyle={s.stickerGrid} ListEmptyComponent={<Text style={s.emptyCopy}>Este pack ainda não tem stickers.</Text>} renderItem={({item})=><Pressable style={s.stickerTile} onPress={() => onSendSticker?.(item)}><Image source={{uri:item.image_url}} style={s.stickerImage} resizeMode="contain"/><Text numberOfLines={1} style={s.stickerName}>{item.name}</Text></Pressable>}/>}
  </View>;
}

const s = StyleSheet.create({
 page:{flex:1,backgroundColor:'#F7F9FC'},header:{flexDirection:'row',alignItems:'center',gap:11,paddingHorizontal:16,paddingTop:13,paddingBottom:15,backgroundColor:'#fff',borderBottomWidth:1,borderBottomColor:'#E8EEF6'},back:{width:38,height:38,borderRadius:19,backgroundColor:'#EAF2FF',alignItems:'center',justifyContent:'center'},refresh:{padding:10},title:{fontFamily:fonts.bold,fontSize:19,color:'#142B4D'},subtitle:{fontFamily:fonts.regular,fontSize:11,color:'#718096',marginTop:2},hero:{margin:15,padding:17,borderRadius:18,backgroundColor:'#EAF3FF',flexDirection:'row',alignItems:'center'},heroEyebrow:{fontFamily:fonts.bold,fontSize:9,color:'#1877F2',letterSpacing:1},heroTitle:{fontFamily:fonts.extrabold,fontSize:21,color:'#14345F',marginTop:7},heroCopy:{fontFamily:fonts.regular,fontSize:11,color:'#526782',marginTop:4},categories:{paddingHorizontal:14,paddingBottom:10,gap:8},chip:{paddingHorizontal:14,paddingVertical:8,borderRadius:20,backgroundColor:'#fff',borderWidth:1,borderColor:'#E2EAF4'},chipActive:{backgroundColor:'#1877F2',borderColor:'#1877F2'},chipText:{fontFamily:fonts.semibold,fontSize:11,color:'#526782'},chipTextActive:{color:'#fff'},list:{padding:14,paddingTop:4,gap:10,paddingBottom:30},pack:{backgroundColor:'#fff',borderRadius:15,padding:11,flexDirection:'row',alignItems:'center',gap:11,borderWidth:1,borderColor:'#E9EEF5'},cover:{width:67,height:67,borderRadius:13,backgroundColor:'#F0F5FC',alignItems:'center',justifyContent:'center',overflow:'hidden'},coverImage:{width:'100%',height:'100%'},packName:{fontFamily:fonts.bold,fontSize:13,color:'#183354'},packMeta:{fontFamily:fonts.semibold,fontSize:10,color:'#1877F2',marginTop:3},packDesc:{fontFamily:fonts.regular,fontSize:10,color:'#77869A',marginTop:4},install:{backgroundColor:'#1877F2',borderRadius:18,paddingHorizontal:11,paddingVertical:9},installText:{fontFamily:fonts.bold,fontSize:10,color:'#fff'},empty:{alignItems:'center',padding:32,marginTop:10,backgroundColor:'#fff',borderRadius:16},emptyTitle:{fontFamily:fonts.bold,fontSize:15,color:'#183354'},emptyCopy:{fontFamily:fonts.regular,fontSize:12,color:'#77869A',textAlign:'center',marginTop:8,lineHeight:18},stickerGrid:{padding:12},stickerTile:{flex:1,minHeight:120,margin:5,borderRadius:14,backgroundColor:'#fff',alignItems:'center',justifyContent:'center',padding:8},stickerImage:{width:85,height:85},stickerName:{fontFamily:fonts.medium,fontSize:10,color:'#526782',marginTop:5}
});
