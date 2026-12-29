import React,{useCallback,useEffect,useRef,useState}from'react';
import{ActivityIndicator,Alert,Pressable,ScrollView,Text,View}from'react-native';
import{ArrowLeft,RefreshCw,ChevronRight}from'lucide-react-native';
import{COMMUNITY_VIVA_ROUTES}from'./communityVivaRoutes';
import{COMMUNITY_VIVA_PAGES}from'./communityVivaPages';
import CommunityVivaPageScreen from'./CommunityVivaPageScreen';
import{loadCommunityViva,runCommunityAssistant}from'./communityVivaService';
const BLUE='#0A66F0',INK='#17202B',MUTED='#667085',SOFT='#F5F7FA',BORDER='#E6EAF0';
export default function NativeCommunityVivaScreen({supabase,communityId,userId,onBack}){
 const[area,setArea]=useState(null),[pageId,setPageId]=useState(null),[data,setData]=useState({radar:[],missions:[],talents:[],assembly:[],impact:[],resources:[],tasks:[],requests:[]}),[loading,setLoading]=useState(true),[assistant,setAssistant]=useState(null),[agentBusy,setAgentBusy]=useState(false),agentLock=useRef(false);
 const refresh=useCallback(async()=>{setLoading(true);try{setData(await loadCommunityViva(supabase,communityId));}catch(e){Alert.alert('Comunidade Viva',e.message||'Não foi possível atualizar os dados.');}finally{setLoading(false);}},[supabase,communityId]);
 const runAgent=useCallback(async(force=false)=>{if(agentLock.current)return;agentLock.current=true;setAgentBusy(true);try{const result=await runCommunityAssistant(supabase,communityId,force);setAssistant(result?.output||result);}catch(e){if(force)Alert.alert('Agente KONECTA',e.message||'Agente indisponível.');}finally{agentLock.current=false;setAgentBusy(false);}},[supabase,communityId]);
 useEffect(()=>{refresh();runAgent(false);},[refresh,runAgent]);
 useEffect(()=>{const channel=supabase.channel('community-viva-navigation:'+communityId).on('postgres_changes',{event:'*',schema:'public',table:'community_needs',filter:'community_id=eq.'+communityId},refresh).on('postgres_changes',{event:'*',schema:'public',table:'community_missions',filter:'community_id=eq.'+communityId},refresh).on('postgres_changes',{event:'*',schema:'public',table:'community_proposals',filter:'community_id=eq.'+communityId},refresh).on('postgres_changes',{event:'*',schema:'public',table:'community_resources',filter:'community_id=eq.'+communityId},refresh).on('postgres_changes',{event:'*',schema:'public',table:'community_talents',filter:'community_id=eq.'+communityId},refresh).on('postgres_changes',{event:'*',schema:'public',table:'community_impact_records',filter:'community_id=eq.'+communityId},refresh).subscribe();return()=>supabase.removeChannel(channel);},[supabase,communityId,refresh]);
 const selectedArea=COMMUNITY_VIVA_ROUTES.find(x=>x.key===area),pages=COMMUNITY_VIVA_PAGES.filter(x=>x.area===area);
 const back=()=>{if(pageId)setPageId(null);else if(area)setArea(null);else onBack?.();};
 const tile=(item,selected=false,onPress)=>{const Icon=item.Icon;return <Pressable key={item.key||item.id} onPress={onPress} accessibilityRole="button" style={{flex:1,minWidth:'46%',padding:16,minHeight:112,borderRadius:17,borderWidth:1,borderColor:selected?'#B8D2FF':BORDER,backgroundColor:'#fff',gap:10}}><View style={{width:42,height:42,borderRadius:13,backgroundColor:'#EAF2FF',alignItems:'center',justifyContent:'center'}}>{Icon?<Icon size={21} color={BLUE}/>:null}</View><View style={{flexDirection:'row',alignItems:'center',gap:5}}><Text style={{flex:1,color:INK,fontSize:15,fontWeight:'900'}}>{item.label||item.title}</Text><ChevronRight size={16} color={BLUE}/></View>{item.subtitle?<Text style={{fontSize:11,color:MUTED}}>{item.subtitle}</Text>:item.description?<Text style={{fontSize:11,color:MUTED}}>{item.description}</Text>:null}</Pressable>};
 return <View style={{flex:1,backgroundColor:'#fff'}}>
  <View style={{height:62,paddingHorizontal:15,borderBottomWidth:1,borderColor:BORDER,flexDirection:'row',alignItems:'center',gap:12}}>
   <Pressable onPress={back} accessibilityRole="button" accessibilityLabel="Voltar" style={{width:40,height:40,borderRadius:20,backgroundColor:SOFT,alignItems:'center',justifyContent:'center'}}><ArrowLeft size={20} color={INK}/></Pressable>
   <View style={{flex:1}}><Text style={{fontSize:17,fontWeight:'900',color:INK}}>{pageId?COMMUNITY_VIVA_PAGES.find(x=>x.id===pageId)?.title:area?selectedArea?.label:'Comunidades Vivas'}</Text><Text style={{fontSize:11,color:MUTED}}>{pageId?'Funcionalidade independente':area?'Área · '+pages.length+' telas próprias':'Participação, colaboração e impacto'}</Text></View>
   <Pressable onPress={refresh} accessibilityRole="button" accessibilityLabel="Atualizar" style={{width:40,height:40,borderRadius:20,backgroundColor:SOFT,alignItems:'center',justifyContent:'center'}}><RefreshCw size={18} color={BLUE}/></Pressable>
  </View>
  {pageId?<CommunityVivaPageScreen pageId={pageId} data={data} assistant={assistant} onBack={()=>setPageId(null)} onOpenArea={next=>{setPageId(null);setArea(next);}} onRefresh={refresh} onRunAgent={()=>runAgent(true)} agentBusy={agentBusy}/>:
   area?<ScrollView contentContainerStyle={{padding:16,paddingBottom:36,gap:15}}>
    <View style={{padding:17,borderRadius:18,backgroundColor:'#F4F8FF',gap:5}}><Text style={{fontSize:21,fontWeight:'900',color:INK}}>{selectedArea?.label}</Text><Text style={{fontSize:13,color:MUTED}}>{selectedArea?.subtitle}</Text><Text style={{fontSize:11,color:BLUE,fontWeight:'800'}}>{pages.length} funcionalidades independentes</Text></View>
    <View style={{flexDirection:'row',flexWrap:'wrap',gap:10}}>{pages.map(p=>tile(p,false,()=>setPageId(p.id)))}</View>
   </ScrollView>:
   <ScrollView contentContainerStyle={{padding:16,paddingBottom:40,gap:16}}>
    <View style={{padding:18,borderRadius:19,backgroundColor:BLUE,gap:6}}><Text style={{fontSize:22,fontWeight:'900',color:'#fff'}}>Comunidades Vivas</Text><Text style={{fontSize:13,lineHeight:20,color:'#EAF2FF'}}>Um espaço para transformar necessidades em iniciativas, colaboração e resultados.</Text><Text style={{fontSize:11,color:'#DCEAFF',fontWeight:'800'}}>7 áreas · 30 funcionalidades</Text></View>
    {loading?<ActivityIndicator color={BLUE} size="large" style={{marginTop:20}}/>:<View style={{flexDirection:'row',flexWrap:'wrap',gap:10}}>{COMMUNITY_VIVA_ROUTES.map(item=>tile(item,false,()=>setArea(item.key)))}</View>}
    <Pressable onPress={()=>runAgent(true)} disabled={agentBusy} style={{padding:15,borderRadius:16,borderWidth:1,borderColor:'#B8D2FF',backgroundColor:'#F7FAFF',flexDirection:'row',alignItems:'center',gap:12,opacity:agentBusy?.6:1}}><View style={{width:42,height:42,borderRadius:13,backgroundColor:'#EAF2FF',alignItems:'center',justifyContent:'center'}}><Text style={{fontSize:20}}>✦</Text></View><View style={{flex:1}}><Text style={{fontWeight:'900',color:INK}}>Agente autónomo KONECTA</Text><Text style={{fontSize:11,color:MUTED}}>{agentBusy?'A analisar a comunidade…':assistant?.summary||'Analisar necessidades, missões e oportunidades'}</Text></View><ChevronRight size={18} color={BLUE}/></Pressable>
   </ScrollView>}
 </View>;
}
