import React,{useCallback,useEffect,useState} from 'react';
import {ActivityIndicator,Alert,Image,Pressable,ScrollView,StyleSheet,Text,TextInput,View,Linking} from 'react-native';
import KonectaIcon from './NativeIcon';

const BLUE='#1877F2';
export default function NativeVerificationAdminScreen({supabase}){
 const [items,setItems]=useState([]),[loading,setLoading]=useState(true),[busy,setBusy]=useState(null),[message,setMessage]=useState('');
 const load=useCallback(async()=>{
  setLoading(true);
  const expiry=await supabase.rpc('konecta_admin_expire_verifications');
  if(expiry.error) console.warn('[KONECTA verification expiry]',expiry.error.message);
  const {data,error}=await supabase.from('profile_verification_requests').select('id,user_id,requested_name,status,created_at,review_note,expires_at,evidence_url,documentation_urls,explanation').order('created_at',{ascending:false}).limit(100);
  if(error){Alert.alert('Selo azul',error.message);setItems([]);setLoading(false);return;}
  const ids=[...new Set((data||[]).map(x=>x.user_id).filter(Boolean))];
  const profiles=ids.length?await supabase.from('profiles').select('user_id,display_name,username,avatar_url,is_verified,verified_until').in('user_id',ids):{data:[]};
  const map={};(profiles.data||[]).forEach(p=>map[p.user_id]=p);
  const prepared=await Promise.all((data||[]).map(async x=>{
   const paths=Array.isArray(x.documentation_urls)?x.documentation_urls:(x.proof_path?[x.proof_path]:[]);
   const documents=await Promise.all(paths.map(async path=>{
    if(/^https?:\/\//i.test(path))return {path,url:path};
    const {data:signed}=await supabase.storage.from('konecta-verification-documents').createSignedUrl(path,3600);
    return {path,url:signed?.signedUrl||null};
   }));
   return {...x,profile:map[x.user_id]||{},documents:documents.filter(d=>d.url)};
  }));
  setItems(prepared);
  setLoading(false);
 },[supabase]);
 useEffect(()=>{load();},[load]);
 const decide=async(item,action)=>{
  if(action==='deactivate'&&!message.trim())return Alert.alert('Mensagem obrigatória','Escreve a mensagem que o utilizador receberá ao desativar o selo.');
  setBusy(item.id);
  const {data,error}=await supabase.rpc('konecta_admin_review_verification',{p_request_id:item.id,p_action:action,p_message:message.trim()||null});
  setBusy(null);
  if(error)return Alert.alert('Não foi possível atualizar',error.message);
  setMessage('');
  Alert.alert('Verificação',action==='approve'?'Selo ativado por 30 dias.':action==='reject'?'Pedido rejeitado.':'Selo desativado e mensagem registada.');
  await load();
 };
 const card=item=><View key={item.id} style={s.card}>
  <View style={s.row}><View style={{flex:1}}><Text style={s.name}>{item.profile.display_name||item.profile.username||'Utilizador KONECTA'}</Text><Text style={s.muted}>@{item.profile.username||'sem-utilizador'} · {item.requested_name}</Text></View><Text style={[s.status,{color:item.status==='approved'?'#16834A':item.status==='pending'?'#B7791F':'#64748B'}]}>{item.status}</Text></View>
  <Text style={s.body}>{item.explanation||'Sem justificação.'}</Text>
  {item.documents?.length?<View style={{marginTop:9,flexDirection:'row',flexWrap:'wrap',gap:8}}>{item.documents.map((doc,i)=><Pressable key={doc.path} onPress={()=>Linking.openURL(doc.url).catch(()=>Alert.alert('Documento','Não foi possível abrir este ficheiro.'))} style={{width:116,padding:7,borderRadius:9,backgroundColor:'#F2F7FF',borderWidth:1,borderColor:'#D8E8FF'}}>{/\.(jpe?g|png|webp)$/i.test(doc.path)?<Image source={{uri:doc.url}} style={{width:'100%',height:76,borderRadius:6}} resizeMode="cover"/>:<View style={{height:76,alignItems:'center',justifyContent:'center'}}><Text style={{fontWeight:'900',color:BLUE}}>PDF</Text></View>}<Text style={s.link}>Ver documento {i+1} ↗</Text></Pressable>)}</View>:null}
  <Text style={s.muted}>Recebido: {new Date(item.created_at).toLocaleString('pt-PT')} {item.expires_at?'· Válido até '+new Date(item.expires_at).toLocaleDateString('pt-PT'):''}</Text>
  {item.review_note?<Text style={s.note}>{item.review_note}</Text>:null}
  <View style={s.actions}>
   <Pressable disabled={!!busy} onPress={()=>decide(item,'approve')} style={[s.button,{backgroundColor:BLUE}]}><Text style={s.buttonText}>Aprovar · 30 dias</Text></Pressable>
   <Pressable disabled={!!busy} onPress={()=>decide(item,'reject')} style={[s.button,{backgroundColor:'#EEF2F7'}]}><Text style={[s.buttonText,{color:'#334155'}]}>Rejeitar</Text></Pressable>
   {item.profile.is_verified?<Pressable disabled={!!busy} onPress={()=>decide(item,'deactivate')} style={[s.button,{backgroundColor:'#FEECEC'}]}><Text style={[s.buttonText,{color:'#B42318'}]}>Desativar selo</Text></Pressable>:null}
  </View>
  {busy===item.id?<ActivityIndicator color={BLUE}/>:null}
 </View>;
 return <View style={s.page}>
  <View style={s.header}><View style={{flex:1}}><Text style={s.title}>Gestão do selo azul</Text><Text style={s.muted}>8.000 Kz / 30 dias · Aprovação manual</Text></View><Pressable onPress={load} style={s.refresh}><KonectaIcon name="refresh" size={19} color={BLUE}/></Pressable></View>
  <TextInput value={message} onChangeText={setMessage} placeholder="Mensagem ao utilizador (obrigatória ao desativar)" placeholderTextColor="#8A94A6" multiline style={s.input}/>
  {loading?<ActivityIndicator color={BLUE} style={{margin:30}}/>:<ScrollView contentContainerStyle={{paddingBottom:28}}>{items.length?items.map(card):<Text style={s.empty}>Ainda não existem pedidos de verificação.</Text>}</ScrollView>}
 </View>;
}
const s=StyleSheet.create({page:{flex:1,backgroundColor:'#F6F8FC',padding:14},header:{flexDirection:'row',alignItems:'center',marginBottom:12},title:{fontSize:19,fontWeight:'900',color:'#183354'},muted:{fontSize:11,color:'#718096',marginTop:3},refresh:{padding:10,backgroundColor:'#EAF3FF',borderRadius:20},input:{minHeight:52,maxHeight:100,backgroundColor:'#fff',borderWidth:1,borderColor:'#DCE5F0',borderRadius:12,padding:12,color:'#183354',marginBottom:12},card:{backgroundColor:'#fff',borderRadius:14,borderWidth:1,borderColor:'#E4EAF2',padding:13,marginBottom:10},row:{flexDirection:'row',alignItems:'center',gap:8},name:{fontSize:14,fontWeight:'900',color:'#183354'},status:{fontSize:10,fontWeight:'900'},body:{fontSize:12,color:'#42536A',lineHeight:18,marginTop:10,marginBottom:8},link:{fontSize:11,color:BLUE,marginBottom:5},note:{fontSize:11,color:'#B45309',marginTop:7},actions:{flexDirection:'row',flexWrap:'wrap',gap:7,marginTop:12},button:{paddingHorizontal:12,paddingVertical:10,borderRadius:9},buttonText:{fontSize:11,fontWeight:'900',color:'#fff'},empty:{textAlign:'center',color:'#718096',padding:30}});
