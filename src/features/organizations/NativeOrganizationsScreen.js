import React from 'react';
import { Pressable, ScrollView, TextInput, View } from 'react-native';
import { Text } from '../../components/native/NativeTypography';

const PROVINCES=['Todas as Províncias','Luanda','Bengo','Benguela','Bié','Cabinda','Cuando','Cubango','Cuanza Norte','Cuanza Sul','Cunene','Huambo','Huíla','Icolo e Bengo','Lunda Norte','Lunda Sul','Malanje','Moxico','Moxico Leste','Namibe','Uíge','Zaire'];
const CATEGORIES=[['Todas','Todas'],['Igrejas','church'],['Partidos Políticos','political_party'],['Movimentos Cívicos','civic_movement'],['Escritores e Poetas','writer_poet'],['Associações','association'],['ONGs','ngo'],['Escolas e Universidades','school_university'],['Outras Instituições','other']];
const CATEGORY_MAP=Object.fromEntries(CATEGORIES.filter(([label])=>label!=='Todas'));
const BLUE='#0A66F0';

export default function NativeOrganizationsScreen({state,styles,COLORS,Action,Image,BookOpen,CheckSquare,Square,BadgeCheck,setTab,setSelectedEntity,toggleOrganizationFollow}) {
 const {organizations,organizationSearch,setOrganizationSearch,organizationCategoryFilter,setOrganizationCategoryFilter,organizationProvinceFilter,setOrganizationProvinceFilter,organizationMineOnly,setOrganizationMineOnly,organizationVerifiedOnly,setOrganizationVerifiedOnly,organizationsLoading,session}=state;
 const filteredOrganizations=organizations.filter(org=>{
  const matchesCategory=organizationCategoryFilter==='Todas'||org.category===CATEGORY_MAP[organizationCategoryFilter];
  const matchesProvince=organizationProvinceFilter==='Todas as Províncias'||(org.province||'').toLocaleLowerCase('pt').includes(organizationProvinceFilter.toLocaleLowerCase('pt'));
  const matchesMine=!organizationMineOnly||org.owner_id===session?.user?.id;
  const matchesVerified=!organizationVerifiedOnly||org.verification_status==='verified';
  const searchText=[org.name,org.category,org.description,org.province].filter(Boolean).join(' ');
  return matchesCategory&&matchesProvince&&matchesMine&&matchesVerified&&searchText.toLocaleLowerCase('pt').includes(organizationSearch.trim().toLocaleLowerCase('pt'));
 });
 const verifiedCount=organizations.filter(o=>o.verification_status==='verified').length;
 const myCount=organizations.filter(o=>o.owner_id===session?.user?.id).length;
 const chip=(label,active,onPress)=> <Pressable key={label} onPress={onPress} accessibilityRole="button" style={{paddingHorizontal:13,paddingVertical:9,minHeight:38,justifyContent:'center',borderRadius:22,backgroundColor:active?BLUE:'#F0F4FA',borderWidth:1,borderColor:active?BLUE:'#E4EAF2'}}><Text style={{fontSize:12,fontWeight:'800',color:active?'#FFFFFF':'#526176'}}>{label}</Text></Pressable>;
 return <ScrollView style={[styles.page,{backgroundColor:'#F7F9FC'}]} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{paddingBottom:34}}>
  <View style={{paddingHorizontal:18,paddingTop:12}}>
   <Pressable onPress={()=>setTab('Explorar')} accessibilityRole="button" style={{minHeight:40,justifyContent:'center',alignSelf:'flex-start',paddingRight:12,marginBottom:8}}><Text style={{fontSize:13,fontWeight:'800',color:BLUE}}>‹  Explorar</Text></Pressable>
   <View style={{backgroundColor:'#0A66F0',borderRadius:24,padding:20,marginBottom:17,overflow:'hidden'}}>
    <Text style={{fontSize:10,fontWeight:'900',letterSpacing:1.5,color:'#DCEBFF'}}>KONECTA · ECOSSISTEMA</Text>
    <Text style={{fontSize:27,lineHeight:33,fontWeight:'900',color:'#FFFFFF',marginTop:8}}>Organizações que fazem acontecer.</Text>
    <Text style={{fontSize:14,lineHeight:21,color:'#EAF2FF',marginTop:8}}>Descobre empresas, instituições, associações, escolas, autores e projetos de impacto em Angola.</Text>
    <View style={{flexDirection:'row',gap:18,marginTop:19}}>
     <View><Text style={{fontSize:21,fontWeight:'900',color:'#FFFFFF'}}>{organizations.length}</Text><Text style={{fontSize:11,color:'#DCEBFF'}}>Organizações</Text></View>
     <View><Text style={{fontSize:21,fontWeight:'900',color:'#FFFFFF'}}>{verifiedCount}</Text><Text style={{fontSize:11,color:'#DCEBFF'}}>Verificadas</Text></View>
     <View><Text style={{fontSize:21,fontWeight:'900',color:'#FFFFFF'}}>{myCount}</Text><Text style={{fontSize:11,color:'#DCEBFF'}}>Minhas</Text></View>
    </View>
   </View>
   <View style={{flexDirection:'row',gap:8,marginBottom:14}}>
    <Pressable onPress={()=>setTab('Criar Organização')} accessibilityRole="button" style={{flex:1,minHeight:48,borderRadius:14,backgroundColor:BLUE,alignItems:'center',justifyContent:'center',paddingHorizontal:9}}><Text style={{fontSize:12,fontWeight:'900',color:'#FFFFFF'}}>＋ Criar organização</Text></Pressable>
    <Pressable onPress={()=>setTab('Empregos')} accessibilityRole="button" style={{minHeight:48,borderRadius:14,backgroundColor:'#EAF2FF',alignItems:'center',justifyContent:'center',paddingHorizontal:12}}><Text style={{fontSize:12,fontWeight:'900',color:BLUE}}>Empregos</Text></Pressable>
    <Pressable onPress={()=>setTab('Biblioteca')} accessibilityRole="button" style={{minHeight:48,borderRadius:14,backgroundColor:'#F1F4F8',alignItems:'center',justifyContent:'center',paddingHorizontal:12}}><Text style={{fontSize:12,fontWeight:'900',color:'#526176'}}>Biblioteca</Text></Pressable>
   </View>
   <View style={{backgroundColor:'#FFFFFF',borderRadius:15,borderWidth:1,borderColor:'#E5EAF2',paddingHorizontal:14,marginBottom:15,flexDirection:'row',alignItems:'center'}}>
    <Text style={{fontSize:18,color:'#8090A5',marginRight:9}}>⌕</Text>
    <TextInput style={{flex:1,minHeight:50,fontSize:14,color:'#172033'}} value={organizationSearch} onChangeText={setOrganizationSearch} placeholder="Pesquisar organizações, áreas ou locais…" placeholderTextColor="#98A2B3"/>
   </View>
   <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:8,paddingBottom:13}}>
    {chip('Todas',!organizationMineOnly,()=>setOrganizationMineOnly(false))}
    {chip('Minhas organizações',organizationMineOnly,()=>setOrganizationMineOnly(true))}
    {chip('Verificadas',organizationVerifiedOnly,()=>setOrganizationVerifiedOnly(v=>!v))}
   </ScrollView>
   <Text style={{fontSize:12,fontWeight:'900',letterSpacing:1,color:'#66758A',marginBottom:9}}>CATEGORIAS</Text>
   <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:8,paddingBottom:15}}>
    {CATEGORIES.map(([label])=>chip(label,organizationCategoryFilter===label,()=>setOrganizationCategoryFilter(label)))}
   </ScrollView>
   <Text style={{fontSize:12,fontWeight:'900',letterSpacing:1,color:'#66758A',marginBottom:9}}>PROVÍNCIA</Text>
   <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:8,paddingBottom:15}}>
    {PROVINCES.map(province=>chip(province,organizationProvinceFilter===province,()=>setOrganizationProvinceFilter(province)))}
   </ScrollView>
   <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginBottom:11}}>
    <Text style={{fontSize:19,fontWeight:'900',color:'#172033'}}>Explorar organizações</Text>
    <Text style={{fontSize:12,color:'#7A8798'}}>{filteredOrganizations.length} resultados</Text>
   </View>
   {organizationsLoading?<View style={{padding:28,alignItems:'center'}}><Text style={{fontSize:13,color:'#667085'}}>A carregar organizações…</Text></View>:filteredOrganizations.length?filteredOrganizations.map(org=>
    <View key={org.id} style={{backgroundColor:'#FFFFFF',borderBottomWidth:1,borderColor:'#E8EDF4',paddingVertical:15}}>
     <Pressable onPress={()=>{setSelectedEntity({kind:'organization',id:org.id,returnTab:'Organizações'});setTab('Detalhes');}} accessibilityRole="button" style={{flexDirection:'row',alignItems:'center',gap:13}}>
      {org.logo_url?<Image source={{uri:org.logo_url}} style={{width:62,height:62,borderRadius:18,backgroundColor:'#EAF2FF'}}/>:<View style={{width:62,height:62,borderRadius:18,backgroundColor:'#EAF2FF',alignItems:'center',justifyContent:'center'}}><Text style={{fontSize:26,fontWeight:'900',color:BLUE}}>{(org.name||'K').slice(0,1).toUpperCase()}</Text></View>}
      <View style={{flex:1}}>
       <View style={{flexDirection:'row',alignItems:'center',gap:5,flexWrap:'wrap'}}><Text style={{fontSize:15,fontWeight:'900',color:'#172033'}}>{org.name}</Text>{org.verification_status==='verified'?<BadgeCheck size={15} color={BLUE}/>:null}</View>
       <Text style={{fontSize:12,color:'#66758A',marginTop:4}}>{org.category||'Organização'} · {org.province||'Angola'}</Text>
       <Text style={{fontSize:11,color:'#8A96A7',marginTop:3}}>{org.followers_count||0} seguidores{org.verification_status==='verified'?' · Verificada':''}</Text>
      </View>
      <Text style={{fontSize:22,color:'#91A0B3'}}>›</Text>
     </Pressable>
     {org.description?<Text style={{fontSize:13,lineHeight:19,color:'#526176',marginTop:10}} numberOfLines={2}>{org.description}</Text>:null}
     <View style={{flexDirection:'row',alignItems:'center',gap:16,marginTop:11}}>
      <Pressable onPress={()=>toggleOrganizationFollow(org)} accessibilityRole="button" style={{minHeight:38,minWidth:100,paddingHorizontal:15,borderRadius:20,backgroundColor:org.followed?'#EAF2FF':BLUE,alignItems:'center',justifyContent:'center'}}><Text style={{fontSize:12,fontWeight:'900',color:org.followed?BLUE:'#FFFFFF'}}>{org.followed?'A seguir':'＋ Seguir'}</Text></Pressable>
      <Pressable onPress={()=>{setSelectedEntity({kind:'organization',id:org.id,returnTab:'Organizações'});setTab('Detalhes');}} accessibilityRole="button" style={{minHeight:38,justifyContent:'center'}}><Text style={{fontSize:12,fontWeight:'900',color:BLUE}}>Ver organização</Text></Pressable>
     </View>
    </View>
   ):<View style={{backgroundColor:'#FFFFFF',borderRadius:18,padding:22,alignItems:'center',marginTop:8}}><Text style={{fontSize:16,fontWeight:'900',color:'#172033'}}>Nenhuma organização encontrada</Text><Text style={{fontSize:13,color:'#667085',textAlign:'center',marginTop:7,lineHeight:19}}>Experimenta alterar a pesquisa ou os filtros selecionados.</Text></View>}
  </View>
 </ScrollView>;
}
