import React from 'react';
import { Pressable, ScrollView, TextInput, View } from 'react-native';
import { Text } from '../../components/native/NativeTypography';

const PROVINCES=['Todas as Províncias','Luanda','Bengo','Benguela','Bié','Cabinda','Cuando','Cubango','Cuanza Norte','Cuanza Sul','Cunene','Huambo','Huíla','Icolo e Bengo','Lunda Norte','Lunda Sul','Malanje','Moxico','Moxico Leste','Namibe','Uíge','Zaire'];
const CATEGORIES=[
  ['Todas','Todas'],
  ['Igrejas','church'],
  ['Partidos Políticos','political_party'],
  ['Movimentos Cívicos','civic_movement'],
  ['Escritores e Poetas','writer_poet'],
  ['Associações','association'],
  ['ONGs','ngo'],
  ['Escolas e Universidades','school_university'],
  ['Outras Instituições','other']
];
const CATEGORY_MAP=Object.fromEntries(CATEGORIES.filter(([label])=>label!=='Todas'));

export default function NativeOrganizationsScreen({
  state,
  styles,
  COLORS,
  Action,
  Image,
  BookOpen,
  CheckSquare,
  Square,
  BadgeCheck,
  setTab,
  setSelectedEntity,
  toggleOrganizationFollow
}) {
  const {
    organizations,
    organizationSearch,
    setOrganizationSearch,
    organizationCategoryFilter,
    setOrganizationCategoryFilter,
    organizationProvinceFilter,
    setOrganizationProvinceFilter,
    organizationMineOnly,
    setOrganizationMineOnly,
    organizationVerifiedOnly,
    setOrganizationVerifiedOnly,
    organizationsLoading,
    session
  } = state;

  const filteredOrganizations=organizations.filter(org=>{
    const matchesCategory=organizationCategoryFilter==='Todas'||org.category===CATEGORY_MAP[organizationCategoryFilter];
    const matchesProvince=organizationProvinceFilter==='Todas as Províncias'||(org.province||'').toLocaleLowerCase('pt').includes(organizationProvinceFilter.toLocaleLowerCase('pt'));
    const matchesMine=!organizationMineOnly||org.owner_id===session?.user?.id;
    const matchesVerified=!organizationVerifiedOnly||org.verification_status==='verified';
    const searchText=(org.name||'')+' '+(org.category||'')+' '+(org.description||'')+' '+(org.province||'');
    return matchesCategory&&matchesProvince&&matchesMine&&matchesVerified&&searchText.toLocaleLowerCase('pt').includes(organizationSearch.trim().toLocaleLowerCase('pt'));
  });

  return (
    <ScrollView style={styles.page} showsVerticalScrollIndicator={false} contentContainerStyle={{paddingBottom:28}}>
      <Pressable onPress={()=>setTab('Explorar')} accessibilityRole="button" accessibilityLabel="Voltar a Explorar" style={{minHeight:38,justifyContent:'center',alignSelf:'flex-start',paddingHorizontal:2,marginBottom:7}}>
        <Text style={{fontSize:12,fontWeight:'800',color:COLORS.primary}}>←  Explorar</Text>
      </Pressable>
      <View style={{padding:16,marginBottom:14,borderRadius:18,backgroundColor:COLORS.surfaceBlue,borderWidth:1,borderColor:COLORS.border}}>
        <Text style={{fontSize:11,fontWeight:'900',letterSpacing:1.2,color:COLORS.primary}}>ECOSSISTEMA INSTITUCIONAL</Text>
        <Text style={[styles.sectionTitle,{fontSize:26,marginTop:6,marginBottom:7,color:COLORS.text}]}>Organizações & Autores</Text>
        <Text style={{fontSize:13,lineHeight:20,color:COLORS.muted}}>Igrejas, partidos, movimentos, escritores, associações, ONGs, escolas e universidades no KONECTA Angola.</Text>
      </View>
      <Pressable onPress={()=>setTab('Biblioteca')} style={{flexDirection:'row',alignItems:'center',padding:13,borderRadius:16,backgroundColor:COLORS.surfaceSoft,marginBottom:12}}>
        <BookOpen size={23} color={COLORS.primary} style={{marginRight:12}}/>
        <View style={{flex:1}}>
          <Text style={styles.author}>Biblioteca Digital & Autores</Text>
          <Text style={styles.date}>Livros, escritores e poetas</Text>
        </View>
        <Text style={styles.refresh}>›</Text>
      </Pressable>
      <Action title="Criar Organização" onPress={()=>setTab('Criar Organização')}/>
      <View style={{flexDirection:'row',gap:8,marginTop:14,marginBottom:10}}>
        <Pressable onPress={()=>setOrganizationMineOnly(false)} style={[styles.chatFilter,!organizationMineOnly&&styles.chatFilterActive]}>
          <Text style={[styles.chatFilterText,!organizationMineOnly&&{color:COLORS.white}]}>Todas</Text>
        </Pressable>
        <Pressable onPress={()=>setOrganizationMineOnly(true)} style={[styles.chatFilter,organizationMineOnly&&styles.chatFilterActive]}>
          <Text style={[styles.chatFilterText,organizationMineOnly&&{color:COLORS.white}]}>Minhas Organizações</Text>
        </Pressable>
      </View>
      <Pressable onPress={()=>setOrganizationVerifiedOnly(value=>!value)} style={{flexDirection:'row',alignItems:'center',paddingVertical:8}}>
        {organizationVerifiedOnly?<CheckSquare size={18} color={COLORS.primary} style={{marginRight:9}}/>:<Square size={18} color={COLORS.muted} style={{marginRight:9}}/>}
        <Text style={{fontSize:13,color:COLORS.ink}}>Apenas verificadas</Text>
      </Pressable>
      <Text style={styles.fieldLabel}>Província</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:7,paddingBottom:12}}>
        {PROVINCES.map(province=>
          <Pressable key={province} onPress={()=>setOrganizationProvinceFilter(province)} style={[styles.chatFilter,organizationProvinceFilter===province&&styles.chatFilterActive]}>
            <Text style={[styles.chatFilterText,organizationProvinceFilter===province&&{color:COLORS.white}]}>{province}</Text>
          </Pressable>
        )}
      </ScrollView>
      <Text style={styles.fieldLabel}>Categorias</Text>
      <View style={{flexDirection:'row',flexWrap:'wrap',gap:8,marginBottom:14}}>
        {CATEGORIES.map(([label])=>
          <Pressable key={label} onPress={()=>setOrganizationCategoryFilter(label)} style={[styles.chatFilter,organizationCategoryFilter===label&&styles.chatFilterActive]}>
            <Text style={[styles.chatFilterText,organizationCategoryFilter===label&&{color:COLORS.white}]}>{label}</Text>
          </Pressable>
        )}
      </View>
      <TextInput style={styles.input} value={organizationSearch} onChangeText={setOrganizationSearch} placeholder="Pesquisar igrejas, partidos, escritores, ONGs…" placeholderTextColor={COLORS.muted}/>
      {organizationsLoading?<Text style={styles.empty}>A carregar organizações…</Text>:filteredOrganizations.length?
        filteredOrganizations.map(org=>
          <View key={org.id} style={{padding:13,marginBottom:10,borderRadius:16,backgroundColor:COLORS.surface,borderWidth:1,borderColor:COLORS.border}}>
            <Pressable onPress={()=>{setSelectedEntity({kind:'organization',id:org.id,returnTab:'Organizações'});setTab('Detalhes');}} style={{flexDirection:'row',alignItems:'center',gap:12}}>
              {org.logo_url?<Image source={{uri:org.logo_url}} style={{width:60,height:60,borderRadius:16,backgroundColor:COLORS.primarySoft}}/>:
                <View style={{width:58,height:58,borderRadius:12,backgroundColor:COLORS.primarySoft,alignItems:'center',justifyContent:'center'}}>
                  <Text style={{fontSize:25,fontWeight:'900',color:COLORS.primary}}>{(org.name||'K').slice(0,1).toUpperCase()}</Text>
                </View>}
              <View style={{flex:1}}>
                <Text style={styles.author}>{org.name}</Text>
                <Text style={styles.date}>{org.category||'Organização'} · {org.followers_count||0} seguidores · {org.province||'Angola'}</Text>
                {org.verification_status==='verified'?<View style={{flexDirection:'row',alignItems:'center',gap:4,marginTop:4}}><BadgeCheck size={13} color={COLORS.primary}/><Text style={{fontSize:11,color:COLORS.primary,fontWeight:'800'}}>Verificada</Text></View>:null}
              </View>
              <Text style={styles.refresh}>›</Text>
            </Pressable>
            {org.description?<Text style={[styles.postBody,{marginTop:9}]} numberOfLines={3}>{org.description}</Text>:null}
            <View style={{flexDirection:'row',gap:10,marginTop:10}}>
              <Pressable onPress={()=>toggleOrganizationFollow(org)} style={{paddingVertical:7,paddingHorizontal:13,borderRadius:20,backgroundColor:org.followed?COLORS.primarySoft:COLORS.primary}}>
                <Text style={{fontSize:12,fontWeight:'800',color:org.followed?COLORS.primary:COLORS.white}}>{org.followed?'A seguir':'Seguir'}</Text>
              </Pressable>
              <Pressable onPress={()=>{setSelectedEntity({kind:'organization',id:org.id,returnTab:'Organizações'});setTab('Detalhes');}} style={{paddingVertical:7,paddingHorizontal:13}}>
                <Text style={{fontSize:12,fontWeight:'800',color:COLORS.primary}}>Ver perfil</Text>
              </Pressable>
            </View>
          </View>
        ):
        <Text style={styles.empty}>Nenhuma organização encontrada com estes filtros.</Text>
      }
    </ScrollView>
  );
}
