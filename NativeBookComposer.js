import React, { useState } from 'react';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import { Alert, ActivityIndicator, Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { fonts, theme } from './src/theme/theme';
import KonectaIcon from './NativeIcon';

const C = theme.colors;
const GENRES = ['Literatura','Poesia','Ensaio','História de Angola','Ficção','Romance','Desenvolvimento Pessoal','Ciência e Tecnologia','Crónica','Conto','Material educativo'];

export default function NativeBookComposer({ supabase, userId, onBack, onPublished }) {
  const [title,setTitle] = useState('');
  const [subtitle,setSubtitle] = useState('');
  const [synopsis,setSynopsis] = useState('');
  const [genre,setGenre] = useState('Literatura');
  const [language,setLanguage] = useState('Português');
  const [pdfUrl,setPdfUrl] = useState('');
  const [pdfAsset,setPdfAsset] = useState(null);
  const [coverUrl,setCoverUrl] = useState('');
  const [coverAsset,setCoverAsset] = useState(null);
  const [coverBusy,setCoverBusy] = useState(false);
  const [copyright,setCopyright] = useState('Todos os direitos reservados');
  const [busy,setBusy] = useState(false);

  const choosePdf = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({ type: 'application/pdf', copyToCacheDirectory: true, multiple: false });
      if (!result.canceled && result.assets?.[0]) {
        const asset = result.assets[0];
        if (asset.size && asset.size > 50 * 1024 * 1024) return Alert.alert('PDF demasiado grande', 'O limite por ficheiro nesta versão é 50 MB.');
        setPdfAsset(asset);
        setPdfUrl('');
      }
    } catch (e) { Alert.alert('Seletor de ficheiros', e?.message || 'Não foi possível abrir os documentos do telemóvel.'); }
  };

  const chooseCover = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) return Alert.alert('Permissão necessária', 'Autoriza o acesso à galeria para escolher a capa.');
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [3, 4], quality: 0.82 });
      if (!result.canceled && result.assets?.[0]) {
        setCoverAsset(result.assets[0]);
        setCoverUrl('');
      }
    } catch (error) {
      Alert.alert('Capa do livro', error?.message || 'Não foi possível abrir a galeria.');
    }
  };

  const publish = async () => {
    if (!userId) return Alert.alert('Sessão necessária','Inicia sessão para publicar na Biblioteca.');
    if (!title.trim() || !synopsis.trim()) return Alert.alert('Dados em falta','Preenche o título e a sinopse.');
    if (pdfUrl.trim() && !/^https:\/\//i.test(pdfUrl.trim())) return Alert.alert('PDF','O endereço do PDF deve começar por https://.');
    if (coverUrl.trim() && !/^https:\/\//i.test(coverUrl.trim())) return Alert.alert('Capa','O endereço da capa deve começar por https://.');
    setBusy(true);
    try {
      const { data, error } = await supabase.auth.getUser();
      if (error || !data?.user?.id || data.user.id !== userId) throw error || new Error('Sessão inválida.');
      const clean = title.trim();
      const slugBase = clean.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,'') || 'livro';
      let finalPdfUrl = pdfUrl.trim() || null;
      if (pdfAsset) {
        const response = await fetch(pdfAsset.uri);
        if (!response.ok) throw new Error('Não foi possível ler o PDF selecionado.');
        const blob = await response.blob();
        const safeName = (pdfAsset.name || 'livro.pdf').replace(/[^a-zA-Z0-9._-]/g, '_');
        const storagePath = `${userId}/${slugBase}-${Date.now()}/pdf_${safeName}`;
        const { data: uploaded, error: uploadError } = await supabase.storage.from('konecta-author-books').upload(storagePath, blob, { contentType: 'application/pdf', upsert: false });
        if (uploadError) throw uploadError;
        const { data: publicData } = supabase.storage.from('konecta-author-books').getPublicUrl(uploaded.path);
        finalPdfUrl = publicData?.publicUrl || null;
        if (!finalPdfUrl) throw new Error('O PDF foi carregado, mas não foi possível obter o endereço público.');
      }
      let finalCoverUrl = coverUrl.trim() || null;
      if (coverAsset) {
        setCoverBusy(true);
        const form = new FormData();
        form.append('file', { uri: coverAsset.uri, name: coverAsset.fileName || 'book-cover.jpg', type: coverAsset.mimeType || 'image/jpeg' });
        form.append('upload_preset', 'konecta_imagens');
        form.append('folder', 'konecta/books/covers');
        const response = await fetch('https://api.cloudinary.com/v1_1/qe3ptsoj/image/upload', { method: 'POST', body: form });
        const payload = await response.json();
        setCoverBusy(false);
        if (!response.ok || !payload.secure_url) throw new Error(payload?.error?.message || 'Não foi possível carregar a capa.');
        finalCoverUrl = payload.secure_url;
      }
      const { error: insertError } = await supabase.from('author_books').insert({
        author_id:userId, title:clean, slug:slugBase+'-'+Date.now().toString(36),
        subtitle:subtitle.trim()||null, synopsis:synopsis.trim(), genre, language,
        copyright_notice:copyright.trim()||'Todos os direitos reservados',
        pdf_url:finalPdfUrl, cover_url:finalCoverUrl,
        publication_status:'published', published_at:new Date().toISOString(),
        created_at:new Date().toISOString(), updated_at:new Date().toISOString()
      });
      if (insertError) throw insertError;
      Alert.alert('Publicado','A obra foi publicada na Biblioteca KONECTA.');
      onPublished?.();
    } catch (e) {
      setCoverBusy(false);
      Alert.alert('Não foi possível publicar',e?.message||'Tenta novamente.');
    } finally { setBusy(false); }
  };

  const field=(label,value,set,placeholder,multiline=false,keyboardType='default') => <View style={s.field}>
    <Text style={s.label}>{label}</Text>
    <TextInput value={value} onChangeText={set} placeholder={placeholder} placeholderTextColor={C.muted} multiline={multiline} keyboardType={keyboardType} autoCapitalize={keyboardType==='url'?'none':'sentences'} style={[s.input,multiline&&s.multiline]}/>
  </View>;

  return <KeyboardAvoidingView style={s.page} behavior={Platform.OS==='ios'?'padding':undefined}>
    <ScrollView contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
      <View style={s.header}>
        <Pressable onPress={onBack} style={s.back}><KonectaIcon name="back" size={20} color={C.primary}/></Pressable>
        <View style={{flex:1}}><Text style={s.title}>Publicar livro ou PDF</Text><Text style={s.subtitle}>Partilha conhecimento com Angola.</Text></View>
      </View>
      {field('Título *',title,setTitle,'Título da obra')}
      {field('Subtítulo',subtitle,setSubtitle,'Subtítulo (opcional)')}
      {field('Sinopse *',synopsis,setSynopsis,'Apresenta a obra aos leitores',true)}
      <Text style={s.label}>Categoria</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:8,paddingVertical:10}}>
        {GENRES.map(g=><Pressable key={g} onPress={()=>setGenre(g)} style={[s.chip,genre===g&&s.chipActive]}><Text style={[s.chipText,genre===g&&s.chipTextActive]}>{g}</Text></Pressable>)}
      </ScrollView>
      {field('Idioma',language,setLanguage,'Português')}
      <View style={s.field}><Text style={s.label}>Ficheiro PDF</Text><Pressable onPress={choosePdf} style={s.fileButton}><KonectaIcon name="book" size={19} color={C.primary}/><Text style={s.fileButtonText}>{pdfAsset?.name || 'Escolher PDF do telemóvel'}</Text></Pressable><Text style={s.hint}>PDF até 50 MB. O ficheiro é enviado para o bucket existente da Biblioteca KONECTA.</Text></View>
      {field('Ou link externo do PDF (https://)',pdfUrl,setPdfUrl,'https://...',false,'url')}
      <View style={s.field}>
        <Text style={s.label}>Capa da obra</Text>
        <Pressable onPress={chooseCover} style={s.fileButton}><KonectaIcon name="image" size={19} color={C.primary}/><Text style={s.fileButtonText}>{coverAsset?.fileName || 'Selecionar foto da galeria'}</Text></Pressable>
        {coverAsset?.uri ? <Image source={{ uri: coverAsset.uri }} style={s.coverPreview} resizeMode="cover"/> : null}
        {field('Ou link externo da capa (https://)',coverUrl,setCoverUrl,'https://...',false,'url')}
      </View>
      {field('Direitos de autor',copyright,setCopyright,'Todos os direitos reservados')}
      <Text style={s.hint}>O PDF selecionado é enviado diretamente para o armazenamento existente da Biblioteca. Também podes indicar um endereço HTTPS externo.</Text>
      <Pressable onPress={publish} disabled={busy} style={[s.publish,busy&&{opacity:.65}]}>{busy||coverBusy?<ActivityIndicator color="#fff"/>:<Text style={s.publishText}>Publicar na Biblioteca</Text>}</Pressable>
      <Pressable onPress={onBack} style={s.cancel}><Text style={s.cancelText}>Cancelar</Text></Pressable>
    </ScrollView>
  </KeyboardAvoidingView>;
}

const s=StyleSheet.create({
 page:{flex:1,backgroundColor:C.background},content:{padding:18,paddingBottom:40},
 header:{flexDirection:'row',alignItems:'center',gap:12,marginBottom:22},
 back:{width:42,height:42,borderRadius:21,backgroundColor:C.surface,alignItems:'center',justifyContent:'center'},
 title:{fontFamily:fonts.bold,fontSize:20,color:C.text},subtitle:{fontFamily:fonts.regular,fontSize:12,color:C.muted,marginTop:3},
 field:{marginBottom:14},label:{fontFamily:fonts.semibold,fontSize:12,color:C.text,marginBottom:7},
 input:{minHeight:48,borderWidth:1,borderColor:C.border,borderRadius:12,paddingHorizontal:13,paddingVertical:11,backgroundColor:C.surface,color:C.text,fontFamily:fonts.regular,fontSize:13},
 multiline:{minHeight:110,textAlignVertical:'top'},
 chip:{paddingHorizontal:12,paddingVertical:9,borderRadius:18,backgroundColor:C.surface,borderWidth:1,borderColor:C.border},
 chipActive:{backgroundColor:C.primary,borderColor:C.primary},chipText:{fontFamily:fonts.medium,fontSize:11,color:C.text},chipTextActive:{color:'#fff'},
 hint:{fontFamily:fonts.regular,fontSize:11,color:C.muted,lineHeight:17,marginTop:4,marginBottom:18},
 publish:{minHeight:50,borderRadius:13,backgroundColor:C.primary,alignItems:'center',justifyContent:'center'},publishText:{fontFamily:fonts.bold,fontSize:13,color:'#fff'},
 fileButton:{minHeight:48,borderWidth:1,borderColor:C.border,borderRadius:12,backgroundColor:C.surface,flexDirection:'row',alignItems:'center',gap:9,paddingHorizontal:13},fileButtonText:{fontFamily:fonts.medium,fontSize:13,color:C.text},coverPreview:{width:120,height:160,borderRadius:12,marginTop:10,backgroundColor:C.surface},
 cancel:{alignItems:'center',padding:14},cancelText:{fontFamily:fonts.semibold,fontSize:12,color:C.muted}
});