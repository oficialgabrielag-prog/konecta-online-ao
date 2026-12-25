import React from 'react';
import { Text } from '../../components/native/NativeTypography';

const ORGANIZATION_TYPES=[
  ['Igrejas','church'],
  ['Partidos Políticos','political_party'],
  ['Movimentos Cívicos','civic_movement'],
  ['Escritores e Poetas','writer_poet'],
  ['Associações','association'],
  ['ONGs','ngo'],
  ['Escolas e Universidades','school_university'],
  ['Outras Instituições','other']
];
const ANGOLA_PROVINCES=['Luanda','Bengo','Benguela','Bié','Cabinda','Cuando','Cubango','Cuanza Norte','Cuanza Sul','Cunene','Huambo','Huíla','Icolo e Bengo','Lunda Norte','Lunda Sul','Malanje','Moxico','Moxico Leste','Namibe','Uíge','Zaire'];

export default function NativeCreateOrganizationScreen({
  state,
  styles,
  COLORS,
  Action,
  Image,
  ChevronLeft,
  ActivityIndicator,
  Pressable,
  ScrollView,
  TextInput,
  View,
  setTab,
  chooseOrganizationAsset,
  createOrganization
}) {
  const {
    organizationName,setOrganizationName,
    organizationCategory,setOrganizationCategory,
    organizationSubcategory,setOrganizationSubcategory,
    organizationDescription,setOrganizationDescription,
    organizationMission,setOrganizationMission,
    organizationWebsite,setOrganizationWebsite,
    organizationEmail,setOrganizationEmail,
    organizationPhone,setOrganizationPhone,
    organizationAddress,setOrganizationAddress,
    organizationMunicipality,setOrganizationMunicipality,
    organizationLogoUrl,organizationCoverUrl,
    organizationProvince,setOrganizationProvince,
    organizationBusy,organizationMediaBusy
  }=state;

  return (
    <ScrollView style={styles.page} contentContainerStyle={{paddingBottom:30}}>
      <Pressable onPress={()=>setTab('Organizações')} style={{paddingVertical:8}}>
        <View style={{flexDirection:'row',alignItems:'center'}}>
          <ChevronLeft size={18} color={COLORS.primary}/>
          <Text style={styles.refresh}>Voltar às organizações</Text>
        </View>
      </Pressable>
      <Text style={[styles.sectionTitle,{fontSize:25}]}>Criar Organização</Text>
      <Text style={{fontSize:13,color:COLORS.muted,lineHeight:20,marginBottom:16}}>
        Regista uma igreja, partido, movimento, associação, ONG, escola, autor ou outra instituição na KONECTA.
      </Text>
      <Text style={styles.fieldLabel}>Nome da organização</Text>
      <TextInput style={styles.input} value={organizationName} onChangeText={setOrganizationName} placeholder="Nome oficial" placeholderTextColor={COLORS.muted}/>
      <Text style={styles.fieldLabel}>Tipo de organização</Text>
      <View style={{flexDirection:'row',flexWrap:'wrap',gap:8,marginBottom:14}}>
        {ORGANIZATION_TYPES.map(([label,value])=>
          <Pressable key={value} onPress={()=>setOrganizationCategory(value)} style={[styles.chatFilter,organizationCategory===value&&styles.chatFilterActive]}>
            <Text style={[styles.chatFilterText,organizationCategory===value&&{color:COLORS.white}]}>{label}</Text>
          </Pressable>
        )}
      </View>
      <Text style={styles.fieldLabel}>Província</Text>
      <View style={{flexDirection:'row',flexWrap:'wrap',gap:8,marginBottom:14}}>
        {ANGOLA_PROVINCES.map(province=>
          <Pressable key={province} onPress={()=>setOrganizationProvince(province)} style={[styles.chatFilter,organizationProvince===province&&styles.chatFilterActive]}>
            <Text style={[styles.chatFilterText,organizationProvince===province&&{color:COLORS.white}]}>{province}</Text>
          </Pressable>
        )}
      </View>
      <Text style={styles.fieldLabel}>Logótipo e imagem de capa</Text>
      <View style={{flexDirection:'row',gap:8,marginBottom:12}}>
        <Pressable style={[styles.chatFilter,{flex:1,alignItems:'center'}]} onPress={()=>chooseOrganizationAsset('logo')} disabled={organizationMediaBusy}>
          <Text style={styles.chatFilterText}>{organizationLogoUrl?'Logótipo carregado':'＋ Carregar logótipo'}</Text>
        </Pressable>
        <Pressable style={[styles.chatFilter,{flex:1,alignItems:'center'}]} onPress={()=>chooseOrganizationAsset('cover')} disabled={organizationMediaBusy}>
          <Text style={styles.chatFilterText}>{organizationCoverUrl?'Capa carregada':'＋ Carregar capa'}</Text>
        </Pressable>
      </View>
      {organizationMediaBusy?<ActivityIndicator color={COLORS.primary} style={{marginBottom:10}}/>:null}
      {organizationLogoUrl||organizationCoverUrl?
        <View style={{flexDirection:'row',gap:10,marginBottom:12,alignItems:'center'}}>
          {organizationLogoUrl?<Image source={{uri:organizationLogoUrl}} style={{width:62,height:62,borderRadius:12,backgroundColor:COLORS.primarySoft}}/>:null}
          {organizationCoverUrl?<Image source={{uri:organizationCoverUrl}} style={{flex:1,height:78,borderRadius:12,backgroundColor:COLORS.primarySoft}} resizeMode="cover"/>:null}
        </View>:null}
      <Text style={styles.fieldLabel}>Subcategoria / área específica (opcional)</Text>
      <TextInput style={styles.input} value={organizationSubcategory} onChangeText={setOrganizationSubcategory} placeholder="Ex.: juventude, ensino superior, literatura…" placeholderTextColor={COLORS.muted}/>
      <Text style={styles.fieldLabel}>Descrição</Text>
      <TextInput style={[styles.input,{minHeight:85,textAlignVertical:'top'}]} value={organizationDescription} onChangeText={setOrganizationDescription} multiline placeholder="Apresenta a organização…" placeholderTextColor={COLORS.muted}/>
      <Text style={styles.fieldLabel}>Missão e objetivos</Text>
      <TextInput style={[styles.input,{minHeight:75,textAlignVertical:'top'}]} value={organizationMission} onChangeText={setOrganizationMission} multiline placeholder="Qual é a missão da organização?" placeholderTextColor={COLORS.muted}/>
      <Text style={styles.fieldLabel}>Contactos e localização</Text>
      <TextInput style={styles.input} value={organizationWebsite} onChangeText={setOrganizationWebsite} autoCapitalize="none" placeholder="Website (opcional)" placeholderTextColor={COLORS.muted}/>
      <TextInput style={styles.input} value={organizationEmail} onChangeText={setOrganizationEmail} autoCapitalize="none" keyboardType="email-address" placeholder="E-mail institucional" placeholderTextColor={COLORS.muted}/>
      <TextInput style={styles.input} value={organizationPhone} onChangeText={setOrganizationPhone} keyboardType="phone-pad" placeholder="Telefone" placeholderTextColor={COLORS.muted}/>
      <TextInput style={styles.input} value={organizationAddress} onChangeText={setOrganizationAddress} placeholder="Morada / endereço" placeholderTextColor={COLORS.muted}/>
      <TextInput style={styles.input} value={organizationMunicipality} onChangeText={setOrganizationMunicipality} placeholder="Município" placeholderTextColor={COLORS.muted}/>
      <Text style={styles.date}>A organização será criada como não verificada. O selo de verificação depende de análise própria.</Text>
      <Action title={organizationBusy?'A criar…':'Criar Organização'} onPress={createOrganization} disabled={organizationBusy||organizationMediaBusy||organizationName.trim().length<2}/>
    </ScrollView>
  );
}
