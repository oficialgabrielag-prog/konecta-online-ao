import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { fonts, theme } from './src/theme/theme';
import KonectaIcon from './NativeIcon';
import { SvgXml } from 'react-native-svg';

const C = theme.colors;
const BLUE = C.primary || '#1877F2';
const CATEGORIES = ['Todos', 'Amor', 'Humor', 'Reações', 'Apoio', 'Angola', 'KONECTA'];

export default function NativeStickerStore({ supabase, userId, onBack, onSendSticker }) {
  const [packs, setPacks] = useState([]);
  const [installed, setInstalled] = useState([]);
  const [activeCategory, setActiveCategory] = useState('Todos');
  const [query, setQuery] = useState('');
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
      setPacks((rows || []).map(p => ({ ...p, stickers: [...(p.stickers || [])].sort((a,b) => (a.sort_order || 0)-(b.sort_order || 0)) })));
      setInstalled((mine || []).map(x => x.pack_id));
    } catch (e) {
      Alert.alert('KONECTA Stickers', e?.message || 'Não foi possível carregar a loja.');
    } finally { setLoading(false); }
  };
  useEffect(() => { if (userId) load(); }, [userId]);
  const visible = useMemo(() => {
    const term = query.trim().toLocaleLowerCase();
    return packs.filter(p => {
      const categoryMatch = activeCategory === 'Todos' || String(p.category || '').toLocaleLowerCase().includes(activeCategory.toLocaleLowerCase());
      const textMatch = !term || [p.name, p.description, p.category].some(v => String(v || '').toLocaleLowerCase().includes(term));
      return categoryMatch && textMatch;
    });
  }, [packs, activeCategory, query]);

  const install = async pack => {
    if (installed.includes(pack.id)) return;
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
      <Pressable onPress={selectedPack ? () => setSelectedPack(null) : onBack} style={s.back}><KonectaIcon name="back" size={20} color={BLUE}/></Pressable>
      <View style={{flex:1}}><Text style={s.title}>{selectedPack ? selectedPack.name : 'Loja de Stickers'}</Text><Text style={s.subtitle}>{selectedPack ? 'Escolhe um sticker para partilhar' : 'Pequenas imagens. Grandes expressões.'}</Text></View>
      <Pressable onPress={load} style={s.iconButton}><KonectaIcon name="refresh" size={18} color={BLUE}/></Pressable>
    </View>
    {!selectedPack ? <>
      <View style={s.hero}>
        <View style={s.heroOrb}><Text style={{fontSize:30}}>✨</Text></View>
        <View style={{flex:1}}><Text style={s.eyebrow}>EXPRESSA-TE LIVREMENTE</Text><Text style={s.heroTitle}>A conversa ganha vida.</Text><Text style={s.heroCopy}>Descobre coleções e adiciona os teus favoritos.</Text></View>
      </View>
      <View style={s.search}><KonectaIcon name="search" size={17} color="#71839A"/><TextInput value={query} onChangeText={setQuery} placeholder="Pesquisar stickers ou coleções" placeholderTextColor="#91A0B2" style={s.searchInput}/>{query ? <Pressable onPress={()=>setQuery('')}><KonectaIcon name="close" size={16} color="#71839A"/></Pressable> : null}</View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.categories}>{CATEGORIES.map(c => <Pressable key={c} onPress={() => setActiveCategory(c)} style={[s.chip,activeCategory===c&&s.chipActive]}><Text style={[s.chipText,activeCategory===c&&s.chipTextActive]}>{c}</Text></Pressable>)}</ScrollView>
      <View style={s.sectionHead}><View><Text style={s.sectionTitle}>Coleções em destaque</Text><Text style={s.sectionSub}>{loading ? 'A carregar coleções…' : visible.length+' coleção(ões) disponíveis'}</Text></View><View style={s.countPill}><Text style={s.countText}>{installed.length} adicionadas</Text></View></View>
      {loading ? <ActivityIndicator color={BLUE} style={{marginTop:35}}/> : <FlatList data={visible} keyExtractor={p=>p.id} contentContainerStyle={s.list} ListEmptyComponent={<View style={s.empty}><Text style={{fontSize:30}}>🖼️</Text><Text style={s.emptyTitle}>Ainda não há coleções aqui</Text><Text style={s.emptyCopy}>Experimenta outra categoria ou volta mais tarde para descobrir novidades.</Text></View>} renderItem={({item})=><Pressable style={s.pack} onPress={() => setSelectedPack(item)}>
        <View style={s.cover}>{item.cover_url ? <Image source={{uri:item.cover_url}} style={s.coverImage}/> : <Text style={{fontSize:31}}>💬</Text>}</View>
        <View style={s.packInfo}><View style={s.packTitleRow}><Text numberOfLines={1} style={s.packName}>{item.name}</Text>{item.is_premium ? <Text style={s.premium}>PREMIUM</Text> : null}</View><Text style={s.packMeta}>{item.category || 'KONECTA'} · {item.stickers?.length || 0} stickers</Text><Text numberOfLines={2} style={s.packDesc}>{item.description || 'Uma coleção para dar mais personalidade às tuas conversas.'}</Text><View style={s.packActions}><Text style={s.previewLink}>Ver coleção <Text style={{fontSize:13}}>›</Text></Text><Pressable onPress={(e)=>{e.stopPropagation();install(item);}} disabled={installing===item.id||installed.includes(item.id)} style={[s.install,installed.includes(item.id)&&s.installed,installing===item.id&&{opacity:.7}]}>{installing===item.id?<ActivityIndicator size="small" color="#fff"/>:<Text style={[s.installText,installed.includes(item.id)&&s.installedText]}>{installed.includes(item.id)?'✓ Adicionado':item.is_premium?'Premium':'+ Adicionar'}</Text>}</Pressable></View></View>
      </Pressable>}/>}
    </> : <><View style={s.packDetailHero}><Text style={s.detailEyebrow}>{selectedPack.category || 'COLEÇÃO KONECTA'}</Text><Text style={s.detailTitle}>{selectedPack.name}</Text><Text style={s.detailCopy}>{selectedPack.description || 'Escolhe um sticker e envia-o numa conversa ou comentário.'}</Text><Text style={s.detailCount}>{selectedPack.stickers?.length || 0} stickers nesta coleção</Text></View><FlatList data={selectedPack.stickers || []} keyExtractor={x=>x.id} numColumns={3} contentContainerStyle={s.stickerGrid} ListEmptyComponent={<Text style={s.emptyCopy}>Esta coleção ainda não tem stickers.</Text>} renderItem={({item})=><Pressable style={s.stickerTile} onPress={() => onSendSticker?.(item)}>{String(item.image_url||'').startsWith('data:image/svg+xml')?<SvgXml xml={decodeURIComponent(String(item.image_url).split(',').slice(1).join(','))} width={83} height={83}/>:<Image source={{uri:item.image_url}} style={s.stickerImage} resizeMode="contain"/>}<Text numberOfLines={1} style={s.stickerName}>{item.name}</Text><Text style={s.sendHint}>Tocar para enviar</Text></Pressable>}/></>}
  </View>;
}

const s = StyleSheet.create({
 page:{flex:1,backgroundColor:'#F5F8FD'},header:{flexDirection:'row',alignItems:'center',gap:11,paddingHorizontal:16,paddingTop:13,paddingBottom:13,backgroundColor:'#fff',borderBottomWidth:1,borderBottomColor:'#E7EDF5'},back:{width:38,height:38,borderRadius:13,backgroundColor:'#EAF2FF',alignItems:'center',justifyContent:'center'},iconButton:{width:38,height:38,borderRadius:13,backgroundColor:'#F3F7FC',alignItems:'center',justifyContent:'center'},title:{fontFamily:fonts.bold,fontSize:18,color:'#142B4D'},subtitle:{fontFamily:fonts.regular,fontSize:11,color:'#74849A',marginTop:3},hero:{marginHorizontal:15,marginTop:14,marginBottom:12,padding:16,borderRadius:20,backgroundColor:'#E9F2FF',flexDirection:'row',alignItems:'center',gap:13},heroOrb:{width:62,height:62,borderRadius:20,backgroundColor:'#fff',alignItems:'center',justifyContent:'center'},eyebrow:{fontFamily:fonts.bold,fontSize:9,color:'#1877F2',letterSpacing:1},heroTitle:{fontFamily:fonts.extrabold,fontSize:19,color:'#17385F',marginTop:5},heroCopy:{fontFamily:fonts.regular,fontSize:11,color:'#5F7189',marginTop:4,lineHeight:16},search:{marginHorizontal:15,marginBottom:11,height:44,paddingHorizontal:12,borderRadius:13,backgroundColor:'#fff',borderWidth:1,borderColor:'#E5ECF5',flexDirection:'row',alignItems:'center',gap:9},searchInput:{flex:1,fontFamily:fonts.regular,fontSize:12,color:'#183354',paddingVertical:0},categories:{paddingHorizontal:14,paddingBottom:13,gap:8},chip:{paddingHorizontal:14,paddingVertical:8,borderRadius:20,backgroundColor:'#fff',borderWidth:1,borderColor:'#E2EAF4'},chipActive:{backgroundColor:'#1877F2',borderColor:'#1877F2'},chipText:{fontFamily:fonts.semibold,fontSize:11,color:'#526782'},chipTextActive:{color:'#fff'},sectionHead:{paddingHorizontal:16,paddingBottom:9,flexDirection:'row',alignItems:'center',justifyContent:'space-between'},sectionTitle:{fontFamily:fonts.bold,fontSize:14,color:'#183354'},sectionSub:{fontFamily:fonts.regular,fontSize:10,color:'#8795A8',marginTop:3},countPill:{backgroundColor:'#EAF3FF',paddingHorizontal:9,paddingVertical:6,borderRadius:12},countText:{fontFamily:fonts.bold,fontSize:9,color:'#1877F2'},list:{paddingHorizontal:14,paddingBottom:28,gap:10},pack:{backgroundColor:'#fff',borderRadius:17,padding:11,flexDirection:'row',alignItems:'flex-start',gap:11,borderWidth:1,borderColor:'#E8EEF6'},cover:{width:76,height:76,borderRadius:14,backgroundColor:'#EFF5FD',alignItems:'center',justifyContent:'center',overflow:'hidden'},coverImage:{width:'100%',height:'100%'},packInfo:{flex:1,minWidth:0},packTitleRow:{flexDirection:'row',alignItems:'center',gap:6},packName:{flex:1,fontFamily:fonts.bold,fontSize:13,color:'#183354'},premium:{fontFamily:fonts.bold,fontSize:8,color:'#A66A13',backgroundColor:'#FFF4DD',paddingHorizontal:6,paddingVertical:4,borderRadius:6},packMeta:{fontFamily:fonts.semibold,fontSize:10,color:'#1877F2',marginTop:4},packDesc:{fontFamily:fonts.regular,fontSize:10,color:'#78879B',marginTop:4,lineHeight:15},packActions:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginTop:8},previewLink:{fontFamily:fonts.bold,fontSize:10,color:'#1877F2'},install:{backgroundColor:'#1877F2',borderRadius:10,paddingHorizontal:11,paddingVertical:8,minWidth:82,alignItems:'center'},installText:{fontFamily:fonts.bold,fontSize:10,color:'#fff'},installed:{backgroundColor:'#E9F7EF'},installedText:{color:'#16834A'},empty:{alignItems:'center',padding:28,marginTop:12,backgroundColor:'#fff',borderRadius:16},emptyTitle:{fontFamily:fonts.bold,fontSize:14,color:'#183354',marginTop:8},emptyCopy:{fontFamily:fonts.regular,fontSize:11,color:'#78879B',textAlign:'center',marginTop:7,lineHeight:17},packDetailHero:{margin:14,padding:17,borderRadius:17,backgroundColor:'#EAF3FF'},detailEyebrow:{fontFamily:fonts.bold,fontSize:9,color:'#1877F2',letterSpacing:1},detailTitle:{fontFamily:fonts.extrabold,fontSize:20,color:'#17385F',marginTop:5},detailCopy:{fontFamily:fonts.regular,fontSize:11,color:'#5F7189',marginTop:5,lineHeight:17},detailCount:{fontFamily:fonts.bold,fontSize:10,color:'#1877F2',marginTop:9},stickerGrid:{paddingHorizontal:9,paddingBottom:25},stickerTile:{flex:1,minHeight:139,margin:5,borderRadius:15,backgroundColor:'#fff',alignItems:'center',justifyContent:'center',padding:9,borderWidth:1,borderColor:'#E9EEF5'},stickerImage:{width:83,height:83},stickerName:{fontFamily:fonts.medium,fontSize:10,color:'#526782',marginTop:5},sendHint:{fontFamily:fonts.regular,fontSize:8,color:'#1877F2',marginTop:3}
});
