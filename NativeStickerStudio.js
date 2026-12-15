import React,{useCallback,useEffect,useState} from 'react';
import {ActivityIndicator,Alert,Image,Pressable,ScrollView,StyleSheet,Text,TextInput,View} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import KonectaIcon from './NativeIcon';
import { KONECTA_STICKER_CATALOG } from './KONECTAStickerCatalog';

const BLUE='#1877F2';
const CATS=['Amor e carinho','Humor','Reações','Apoio','Atitude','Festa','Expressões angolanas','Identidade KONECTA','Amizade','Emoções'];
export default function NativeStickerStudio({supabase,userId,isAdmin=false,onBack}){
 const [allowed,setAllowed]=useState(false),[checking,setChecking]=useState(true),[packs,setPacks]=useState([]),[loading,setLoading]=useState(true);
 const [name,setName]=useState(''),[description,setDescription]=useState(''),[category,setCategory]=useState(CATS[0]),[premium,setPremium]=useState(false),[cover,setCover]=useState(null),[selected,setSelected]=useState(null),[stickerName,setStickerName]=useState(''),[stickerFile,setStickerFile]=useState(null),[busy,setBusy]=useState(false);
 const load=useCallback(async()=>{
  setLoading(true);
  const {data,error}=await supabase.from('sticker_packs').select('*,stickers(id,name,image_url)').order('sort_order',{ascending:true}).order('created_at',{ascending:false});
  if(error)Alert.alert('Sticker Studio',error.message);else setPacks(data||[]);
  setLoading(false);
 },[supabase]);
 useEffect(()=>{setAllowed(isAdmin===true);setChecking(false);},[isAdmin]);
 useEffect(()=>{if(allowed)load();},[allowed,load]);
 const pick=async(kind)=>{const permission=await ImagePicker.requestMediaLibraryPermissionsAsync();if(!permission.granted)return Alert.alert('Permissão necessária','Autoriza o acesso à galeria.');const r=await ImagePicker.launchImageLibraryAsync({mediaTypes:['images'],quality:.9});if(r.canceled||!r.assets?.[0])return;kind==='cover'?setCover(r.assets[0]):setStickerFile(r.assets[0]);};
 const upload=async(asset,folder)=>{
  const fileName=asset.fileName||'sticker.png';
  const ext=(fileName.split('.').pop()||'png').toLowerCase().replace(/[^a-z0-9]/g,'');
  const mimeMap={png:'image/png',webp:'image/webp',gif:'image/gif',jpg:'image/jpeg',jpeg:'image/jpeg'};
  const allowed=['image/png','image/webp','image/gif','image/jpeg'];
  const supplied=String(asset.mimeType||'').toLowerCase().split(';')[0].trim();
  const mime=allowed.includes(supplied)?supplied:(mimeMap[ext]||null);
  if(!mime)throw new Error('Formato de sticker não suportado. Usa PNG, WebP, GIF ou JPG.');
  const response=await fetch(asset.uri);
  if(!response.ok)throw new Error('Não foi possível ler a imagem selecionada.');
  const bytes=await response.arrayBuffer();
  if(!bytes||!bytes.byteLength)throw new Error('A imagem selecionada está vazia.');
  if(bytes.byteLength>5*1024*1024)throw new Error('O sticker excede o limite de 5 MB.');
  const safeExt=mimeMap[ext]===mime?ext:(mime==='image/png'?'png':mime==='image/webp'?'webp':mime==='image/gif'?'gif':'jpg');
  const path=userId+'/'+folder+'/'+Date.now()+'-'+Math.random().toString(36).slice(2)+'.'+safeExt;
  const {data,error}=await supabase.storage.from('konecta-stickers').upload(path,bytes,{contentType:mime,upsert:false});
  if(error)throw error;
  return supabase.storage.from('konecta-stickers').getPublicUrl(data.path).data.publicUrl;
 };
 const createPack=async()=>{
  if(!name.trim())return Alert.alert('Pack','Indica o nome da coleção.');
  setBusy(true);
  try{const coverUrl=cover?await upload(cover,'covers'):null;const {data,error}=await supabase.from('sticker_packs').insert({name:name.trim(),description:description.trim()||null,category,cover_url:coverUrl,is_premium:premium,is_published:false,created_by:userId}).select().single();if(error)throw error;setSelected(data);setName('');setDescription('');setCover(null);await load();Alert.alert('Coleção criada','Agora adiciona stickers e publica quando estiver pronta.');}
  catch(e){Alert.alert('Sticker Studio',e.message||'Não foi possível criar o pack.');}finally{setBusy(false);}
 };
 const addSticker=async()=>{
  if(!selected||!stickerFile)return Alert.alert('Sticker','Escolhe uma imagem primeiro.');
  setBusy(true);
  try{const url=await upload(stickerFile,'packs/'+selected.id);const pickedName=String(stickerFile.fileName||'').toLowerCase();const pickedExt=pickedName.includes('.')?pickedName.split('.').pop():'';const suppliedMime=String(stickerFile.mimeType||'').toLowerCase();const format=suppliedMime.startsWith('image/')?suppliedMime.split('/').pop():(pickedExt||'png');const {error}=await supabase.from('stickers').insert({pack_id:selected.id,name:stickerName.trim()||'Sticker',image_url:url,format});if(error)throw error;setStickerFile(null);setStickerName('');await load();Alert.alert('Sticker adicionado','Sticker adicionado à coleção. GIF animado mantém a animação quando suportado pelo dispositivo.');}
  catch(e){Alert.alert('Sticker Studio',e.message||'Não foi possível adicionar.');}finally{setBusy(false);}
 };
 const importKonectaCollection=async()=>{
  if(!allowed||!userId)return Alert.alert('Sticker Studio','Apenas um administrador autenticado pode importar a coleção.');
  setBusy(true);
  try{
   const packName='KONECTA 39 · Expressões e Comunidade';
   let {data:pack,error:packError}=await supabase.from('sticker_packs').select('id,name').eq('name',packName).maybeSingle();
   if(packError)throw packError;
   if(!pack){
    const created=await supabase.from('sticker_packs').insert({name:packName,description:'39 stickers vetoriais originais para expressar emoções, amizade, humor e identidade angolana.',category:'KONECTA',is_premium:false,is_published:false,created_by:userId}).select('id,name').single();
    if(created.error)throw created.error;pack=created.data;
   }
   const existing=await supabase.from('stickers').select('name').eq('pack_id',pack.id);
   if(existing.error)throw existing.error;
   const known=new Set((existing.data||[]).map(row=>row.name));
   const missing=KONECTA_STICKER_CATALOG.filter(item=>!known.has(item.name));
   if(missing.length){
    const rows=missing.map(item=>({pack_id:pack.id,name:item.name,image_url:'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(item.svg),format:'svg',sort_order:KONECTA_STICKER_CATALOG.findIndex(x=>x.name===item.name)}));
    const inserted=await supabase.from('stickers').insert(rows);
    if(inserted.error)throw inserted.error;
   }
   await load();
   const refreshed=await supabase.from('sticker_packs').select('*,stickers(id,name,image_url,format)').eq('id',pack.id).single();
   if(!refreshed.error)setSelected(refreshed.data);
   Alert.alert('Coleção preparada',missing.length+' stickers adicionados. Revê a coleção e usa Publicar para disponibilizá-la a todos.');
  }catch(error){Alert.alert('Importação KONECTA',error?.message||'Não foi possível importar a coleção.');}
  finally{setBusy(false);}
 };
 const publish=async pack=>{setBusy(true);const {error}=await supabase.from('sticker_packs').update({is_published:!pack.is_published,updated_at:new Date().toISOString()}).eq('id',pack.id);setBusy(false);if(error)Alert.alert('Publicação',error.message);else load();};
 if(checking)return <View style={s.center}><ActivityIndicator color={BLUE}/></View>;
 if(!allowed)return <View style={s.center}><Text style={s.title}>Acesso restrito</Text><Text style={s.muted}>O Sticker Studio está disponível apenas para administradores.</Text><Pressable onPress={onBack} style={s.btn}><Text style={s.btnText}>Voltar</Text></Pressable></View>;
 return <View style={s.page}>
  <View style={s.header}><Pressable onPress={onBack} style={s.back}><KonectaIcon name="back" color={BLUE}/></Pressable><View style={{flex:1}}><Text style={s.title}>KONECTA Sticker Studio</Text><Text style={s.muted}>Criar, organizar e publicar coleções</Text></View><Pressable onPress={load}><KonectaIcon name="refresh" color={BLUE}/></Pressable></View>
  <ScrollView contentContainerStyle={{paddingBottom:30}} keyboardShouldPersistTaps="handled">
   <View style={s.card}><Text style={s.heading}>Coleção oficial KONECTA</Text><Text style={s.muted}>39 stickers vetoriais originais, organizados por expressão e categoria.</Text><Pressable disabled={busy} onPress={importKonectaCollection} style={[s.btn,{backgroundColor:'#123D78'}]}><Text style={s.btnText}>{busy?'A preparar coleção…':'Importar os 39 stickers KONECTA'}</Text></Pressable></View>
   <View style={s.card}><Text style={s.heading}>Nova coleção</Text><TextInput value={name} onChangeText={setName} placeholder="Nome do pack" style={s.input}/><TextInput value={description} onChangeText={setDescription} placeholder="Descrição da coleção" multiline style={[s.input,{minHeight:68}]}/>
    <ScrollView horizontal showsHorizontalScrollIndicator={false}>{CATS.map(x=><Pressable key={x} onPress={()=>setCategory(x)} style={[s.chip,category===x&&s.chipOn]}><Text style={[s.chipText,category===x&&{color:'#fff'}]}>{x}</Text></Pressable>)}</ScrollView>
    <Pressable onPress={()=>setPremium(v=>!v)} style={s.toggle}><Text style={s.muted}>Coleção premium</Text><Text style={s.heading}>{premium?'Sim':'Não'}</Text></Pressable>
    <Pressable onPress={()=>pick('cover')} style={s.pick}>{cover?<Image source={{uri:cover.uri}} style={s.cover}/>:<Text style={s.blue}>＋ Escolher capa da coleção</Text>}</Pressable>
    <Pressable disabled={busy} onPress={createPack} style={s.btn}><Text style={s.btnText}>{busy?'A guardar…':'Criar coleção'}</Text></Pressable>
   </View>
   {selected?<View style={s.card}><Text style={s.heading}>Adicionar stickers · {selected.name}</Text><TextInput value={stickerName} onChangeText={setStickerName} placeholder="Nome do sticker" style={s.input}/><Pressable onPress={()=>pick('sticker')} style={s.pick}>{stickerFile?<Image source={{uri:stickerFile.uri}} style={{width:100,height:100,resizeMode:'contain'}}/>:<Text style={s.blue}>＋ Escolher sticker PNG, JPG, WebP ou GIF animado</Text>}</Pressable><Pressable onPress={addSticker} disabled={busy||!stickerFile} style={[s.btn,(!stickerFile||busy)&&{opacity:.5}]}><Text style={s.btnText}>Adicionar sticker</Text></Pressable></View>:null}
   <Text style={s.heading}>Coleções existentes</Text>
   {loading?<ActivityIndicator color={BLUE}/>:packs.map(pack=><View key={pack.id} style={s.pack}><View style={{flex:1}}><Text style={s.packName}>{pack.name}</Text><Text style={s.muted}>{pack.category} · {pack.stickers?.length||0} stickers · {pack.is_premium?'Premium':'Gratuito'}</Text><Text style={[s.muted,{color:pack.is_published?'#16834A':'#B7791F'}]}>{pack.is_published?'Publicado':'Rascunho'}</Text></View><Pressable onPress={()=>setSelected(pack)} style={s.small}><Text style={s.blue}>Editar</Text></Pressable><Pressable onPress={()=>publish(pack)} disabled={busy} style={[s.small,{backgroundColor:pack.is_published?'#FFF0F0':'#EAF3FF'}]}><Text style={{color:pack.is_published?'#B42318':BLUE,fontWeight:'800'}}>{pack.is_published?'Ocultar':'Publicar'}</Text></Pressable></View>)}
  </ScrollView>
 </View>;
}
const s=StyleSheet.create({page:{flex:1,backgroundColor:'#F5F8FC',padding:14},center:{flex:1,alignItems:'center',justifyContent:'center',padding:25,backgroundColor:'#fff'},header:{flexDirection:'row',alignItems:'center',gap:10,marginBottom:14},back:{width:38,height:38,borderRadius:20,backgroundColor:'#EAF3FF',alignItems:'center',justifyContent:'center'},title:{fontSize:18,fontWeight:'900',color:'#17385F'},muted:{fontSize:11,color:'#718096',marginTop:3},card:{backgroundColor:'#fff',borderRadius:14,padding:14,marginBottom:15,borderWidth:1,borderColor:'#E1EAF5'},heading:{fontSize:14,fontWeight:'900',color:'#17385F',marginBottom:10},input:{backgroundColor:'#F7F9FC',borderWidth:1,borderColor:'#E1EAF5',borderRadius:9,padding:11,color:'#17385F',marginBottom:9},chip:{paddingHorizontal:11,paddingVertical:8,borderRadius:18,backgroundColor:'#F0F4F9',marginRight:7,marginBottom:9},chipOn:{backgroundColor:BLUE},chipText:{fontSize:10,color:'#53657C',fontWeight:'700'},toggle:{flexDirection:'row',justifyContent:'space-between',paddingVertical:8},pick:{minHeight:68,borderWidth:1,borderStyle:'dashed',borderColor:'#AFC8E8',borderRadius:10,alignItems:'center',justifyContent:'center',marginVertical:8,padding:8},cover:{width:90,height:70,resizeMode:'cover',borderRadius:8},blue:{fontSize:12,color:BLUE,fontWeight:'800'},btn:{backgroundColor:BLUE,padding:13,borderRadius:10,alignItems:'center',marginTop:7},btnText:{color:'#fff',fontSize:12,fontWeight:'900'},pack:{backgroundColor:'#fff',borderRadius:12,padding:12,marginBottom:8,flexDirection:'row',alignItems:'center',gap:7,borderWidth:1,borderColor:'#E1EAF5'},packName:{fontSize:13,fontWeight:'900',color:'#17385F'},small:{paddingHorizontal:9,paddingVertical:9,borderRadius:8,backgroundColor:'#EAF3FF'}});
