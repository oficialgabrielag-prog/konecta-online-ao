import React, { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import KonectaIcon from './NativeIcon';
import { theme } from './src/theme/theme';

const C = theme.colors;
const CATEGORIES = ['Tecnologia','Inovação','Agricultura','Educação','Saúde','Energia','Social','Negócios'];

export default function NativeIdeaComposer({ supabase, userId, onBack, onPublished }) {
  const [title,setTitle] = useState('');
  const [description,setDescription] = useState('');
  const [category,setCategory] = useState('Tecnologia');
  const [busy,setBusy] = useState(false);

  const publish = async () => {
    const cleanTitle = title.trim();
    const cleanDescription = description.trim();
    if (!cleanTitle || !cleanDescription) {
      Alert.alert('Publicar ideia','Preenche o título e a descrição da tua ideia.');
      return;
    }
    if (cleanTitle.length > 120 || cleanDescription.length > 8000) {
      Alert.alert('Publicar ideia','O título deve ter até 120 caracteres e a descrição até 8.000.');
      return;
    }
    if (busy) return;
    setBusy(true);
    try {
      const slugBase = cleanTitle.toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,'') || 'ideia';
      const slug = slugBase + '-' + Math.random().toString(36).slice(2,8);
      const { error } = await supabase.from('ideas').insert({
        author_id: userId,
        title: cleanTitle,
        slug,
        summary: cleanDescription.slice(0,300),
        description: cleanDescription,
        category,
        status: 'submitted',
        visibility: 'public'
      });
      if (error) throw error;
      Alert.alert('Ideia enviada','A tua ideia foi enviada para a comunidade.');
      setTitle('');
      setDescription('');
      onPublished?.();
    } catch (error) {
      Alert.alert('Não foi possível publicar',error?.message || 'Tenta novamente.');
    } finally {
      setBusy(false);
    }
  };

  return <ScrollView style={s.page} contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
    <Pressable onPress={onBack} style={s.back}><KonectaIcon name="back" size={18} color={C.primary}/><Text style={s.backText}>Voltar</Text></Pressable>
    <Text style={s.kicker}>INOVAÇÃO ANGOLANA</Text>
    <Text style={s.title}>Publicar uma ideia</Text>
    <Text style={s.subtitle}>Partilha uma solução, proposta ou iniciativa com a comunidade KONECTA.</Text>
    <Text style={s.label}>Título da ideia</Text>
    <TextInput value={title} onChangeText={setTitle} placeholder="Dá um nome à tua ideia" placeholderTextColor={C.muted} maxLength={120} style={s.input}/>
    <Text style={s.label}>Categoria</Text>
    <View style={s.chips}>{CATEGORIES.map(item=><Pressable key={item} onPress={()=>setCategory(item)} style={[s.chip,category===item&&s.chipActive]}><Text style={[s.chipText,category===item&&s.chipTextActive]}>{item}</Text></Pressable>)}</View>
    <Text style={s.label}>Descrição detalhada</Text>
    <TextInput value={description} onChangeText={setDescription} placeholder="Explica o problema, a tua solução e o impacto esperado…" placeholderTextColor={C.muted} multiline textAlignVertical="top" maxLength={8000} style={[s.input,s.multiline]}/>
    <Text style={s.counter}>{description.length}/8000</Text>
    <Pressable onPress={publish} disabled={busy} style={[s.publish,busy&&{opacity:.65}]}>
      {busy?<ActivityIndicator color="#fff"/>:<KonectaIcon name="forward" size={18} color="#fff"/>}
      <Text style={s.publishText}>{busy?'A publicar…':'Enviar ideia'}</Text>
    </Pressable>
    <Text style={s.note}>A ideia será registada no sistema existente e seguirá o fluxo de moderação da plataforma.</Text>
  </ScrollView>;
}

const s=StyleSheet.create({
  page:{flex:1,backgroundColor:C.background},content:{padding:18,paddingBottom:36},
  back:{flexDirection:'row',alignItems:'center',gap:6,paddingVertical:10,marginBottom:18},backText:{fontSize:13,fontWeight:'700',color:C.primary},
  kicker:{fontSize:10,fontWeight:'900',letterSpacing:1.2,color:C.primary,marginBottom:6},
  title:{fontSize:25,fontWeight:'900',color:C.text},subtitle:{fontSize:13,lineHeight:20,color:C.muted,marginTop:7,marginBottom:24},
  label:{fontSize:12,fontWeight:'800',color:C.text,marginBottom:8,marginTop:12},
  input:{backgroundColor:C.surface,borderWidth:1,borderColor:C.border,borderRadius:13,paddingHorizontal:14,paddingVertical:13,fontSize:14,color:C.text},
  multiline:{minHeight:170,textAlignVertical:'top'},chips:{flexDirection:'row',flexWrap:'wrap',gap:8},
  chip:{borderWidth:1,borderColor:C.border,borderRadius:18,paddingHorizontal:12,paddingVertical:8,backgroundColor:C.surface},
  chipActive:{backgroundColor:C.primary,borderColor:C.primary},chipText:{fontSize:11,fontWeight:'700',color:C.text},chipTextActive:{color:'#fff'},
  counter:{textAlign:'right',fontSize:10,color:C.muted,marginTop:5},
  publish:{marginTop:22,minHeight:50,borderRadius:14,backgroundColor:C.primary,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:9},
  publishText:{fontSize:14,fontWeight:'900',color:'#fff'},note:{fontSize:11,lineHeight:17,color:C.muted,marginTop:12}
});
