import React, { useState } from 'react';
import * as ImagePicker from 'expo-image-picker';
import { ActivityIndicator, Alert, Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import KonectaIcon from './NativeIcon';
import { theme } from './src/theme/theme';

const C = theme.colors;
const CATEGORIES = ['Tecnologia','Inovação','Agricultura','Educação','Saúde','Energia','Social','Negócios'];

export default function NativeIdeaComposer({ supabase, userId, onBack, onPublished }) {
  const [title,setTitle] = useState('');
  const [description,setDescription] = useState('');
  const [category,setCategory] = useState('Tecnologia');
  const [coverAsset,setCoverAsset] = useState(null);
  const [busy,setBusy] = useState(false);

  const chooseCover = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) return Alert.alert('Permissão necessária', 'Autoriza o acesso à galeria para escolher a imagem da ideia.');
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [16, 9], quality: 0.8 });
      if (!result.canceled && result.assets?.[0]) setCoverAsset(result.assets[0]);
    } catch (error) {
      Alert.alert('Imagem da ideia', error?.message || 'Não foi possível abrir a galeria.');
    }
  };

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
      let imageUrl = null;
      if (coverAsset) {
        const form = new FormData();
        form.append('file', { uri: coverAsset.uri, name: coverAsset.fileName || 'idea-cover.jpg', type: coverAsset.mimeType || 'image/jpeg' });
        form.append('upload_preset', 'konecta_imagens');
        form.append('folder', 'konecta/ideas/covers');
        const response = await fetch('https://api.cloudinary.com/v1_1/qe3ptsoj/image/upload', { method: 'POST', body: form });
        const payload = await response.json();
        if (!response.ok || !payload.secure_url) throw new Error(payload?.error?.message || 'Não foi possível carregar a imagem da ideia.');
        imageUrl = payload.secure_url;
      }
      const { error } = await supabase.from('ideas').insert({
        author_id: userId,
        title: cleanTitle,
        slug,
        summary: cleanDescription.slice(0,300),
        description: cleanDescription,
        category,
        image_url: imageUrl,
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

  return <KeyboardAvoidingView style={s.page} behavior={Platform.OS==='ios'?'padding':undefined}><ScrollView contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
    <Pressable onPress={onBack} style={s.back}><KonectaIcon name="back" size={18} color={C.primary}/><Text style={s.backText}>Voltar</Text></Pressable>
    <Text style={s.kicker}>INOVAÇÃO ANGOLANA</Text>
    <Text style={s.title}>Publicar uma ideia</Text>
    <Text style={s.subtitle}>Partilha uma solução, proposta ou iniciativa com a comunidade KONECTA.</Text>
    <Text style={s.label}>Título da ideia</Text>
    <TextInput value={title} onChangeText={setTitle} placeholder="Dá um nome à tua ideia" placeholderTextColor={C.muted} maxLength={120} style={s.input}/>
    <Text style={s.label}>Imagem de capa (opcional)</Text>
    <Pressable onPress={chooseCover} style={s.coverButton}><KonectaIcon name="image" size={18} color={C.primary}/><Text style={s.coverButtonText}>{coverAsset?.fileName || 'Selecionar foto da galeria'}</Text></Pressable>
    {coverAsset?.uri ? <Image source={{uri:coverAsset.uri}} style={s.coverPreview} resizeMode="cover"/> : null}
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
  </ScrollView></KeyboardAvoidingView>;
}

const s=StyleSheet.create({
  page:{flex:1,backgroundColor:C.background},content:{padding:18,paddingBottom:36},
  back:{flexDirection:'row',alignItems:'center',gap:6,paddingVertical:10,marginBottom:18},backText:{fontSize:13,fontWeight:'700',color:C.primary},
  kicker:{fontSize:10,fontWeight:'900',letterSpacing:1.2,color:C.primary,marginBottom:6},
  title:{fontSize:25,fontWeight:'900',color:C.text},subtitle:{fontSize:13,lineHeight:20,color:C.muted,marginTop:7,marginBottom:24},
  label:{fontSize:12,fontWeight:'800',color:C.text,marginBottom:8,marginTop:12},
  coverButton:{minHeight:46,borderWidth:1,borderColor:C.border,borderRadius:12,backgroundColor:C.surface,flexDirection:'row',alignItems:'center',gap:8,paddingHorizontal:13},coverButtonText:{fontSize:12,fontWeight:'700',color:C.text},coverPreview:{width:'100%',height:170,borderRadius:13,marginTop:9,backgroundColor:C.surface},
  input:{backgroundColor:C.surface,borderWidth:1,borderColor:C.border,borderRadius:13,paddingHorizontal:14,paddingVertical:13,fontSize:14,color:C.text},
  multiline:{minHeight:170,textAlignVertical:'top'},chips:{flexDirection:'row',flexWrap:'wrap',gap:8},
  chip:{borderWidth:1,borderColor:C.border,borderRadius:18,paddingHorizontal:12,paddingVertical:8,backgroundColor:C.surface},
  chipActive:{backgroundColor:C.primary,borderColor:C.primary},chipText:{fontSize:11,fontWeight:'700',color:C.text},chipTextActive:{color:'#fff'},
  counter:{textAlign:'right',fontSize:10,color:C.muted,marginTop:5},
  publish:{marginTop:22,minHeight:50,borderRadius:14,backgroundColor:C.primary,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:9},
  publishText:{fontSize:14,fontWeight:'900',color:'#fff'},note:{fontSize:11,lineHeight:17,color:C.muted,marginTop:12}
});
