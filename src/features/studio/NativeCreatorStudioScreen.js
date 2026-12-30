import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, RefreshControl, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { VideoView, useVideoPlayer } from 'expo-video';
import { ArrowLeft, BarChart3, Camera, Check, ChevronRight, Clapperboard, Clock3, FileText, FlipHorizontal, Image as ImageIcon, ListVideo, Play, RefreshCw, RotateCcw, Upload, Video, X } from 'lucide-react-native';
import { Text } from '../../components/native/NativeTypography';

const BLUE = '#0866FF';
const INK = '#17263B';
const MUTED = '#77869A';
const LINE = '#E8EDF4';
const VIDEO_CLOUD = process.env.EXPO_PUBLIC_CLOUDINARY_VIDEO_CLOUD_NAME || 'r1m5euoh';
const VIDEO_PRESET = process.env.EXPO_PUBLIC_CLOUDINARY_VIDEO_UPLOAD_PRESET || 'konecta_videos';
const MAX_VIDEO_BYTES = 20 * 1024 * 1024;

function Preview({ uri }) {
  const player = useVideoPlayer(uri, p => { p.loop = true; p.play(); });
  return <VideoView player={player} style={styles.previewVideo} contentFit="contain" nativeControls />;
}

function ToolButton({ icon: Icon, title, onPress, disabled }) {
  return <Pressable disabled={disabled} onPress={onPress} style={({pressed})=>[styles.toolButton,pressed&&{opacity:.75},disabled&&{opacity:.45}]}>
    <View style={styles.toolIcon}><Icon size={21} color={BLUE}/></View><Text style={styles.toolTitle}>{title}</Text>
  </Pressable>;
}

function SectionTab({active,icon:Icon,label,onPress}) {
  return <Pressable onPress={onPress} style={[styles.tab,active&&styles.tabActive]}><Icon size={15} color={active?'#fff':MUTED}/><Text style={[styles.tabText,active&&styles.tabTextActive]}>{label}</Text></Pressable>;
}

export default function NativeCreatorStudioScreen({ supabase, userId, setTab }) {
  const [section,setSection]=useState('studio');
  const [items,setItems]=useState([]);
  const [loading,setLoading]=useState(true);
  const [refreshing,setRefreshing]=useState(false);
  const [error,setError]=useState('');
  const [asset,setAsset]=useState(null);
  const [caption,setCaption]=useState('');
  const [trimStart,setTrimStart]=useState(0);
  const [trimEnd,setTrimEnd]=useState(0);
  const [uploading,setUploading]=useState(false);
  const [progress,setProgress]=useState(0);
  const [facing,setFacing]=useState('back');

  const load=useCallback(async(quiet=false)=>{
    if(!userId){setItems([]);setLoading(false);return;}
    if(!quiet)setLoading(true);
    setError('');
    try{
      const {data,error:queryError}=await supabase.from('posts').select('id,status,created_at').eq('author_id',userId).order('created_at',{ascending:false}).limit(100);
      if(queryError)throw queryError;
      setItems(Array.isArray(data)?data:[]);
    }catch(e){setError(e?.message||'Não foi possível carregar os conteúdos.');}
    finally{setLoading(false);setRefreshing(false);}
  },[supabase,userId]);
  useEffect(()=>{void load();},[load]);

  const stats=useMemo(()=>{
    const published=items.filter(x=>String(x.status||'').toLowerCase()==='published').length;
    const pending=items.filter(x=>['review','pending'].includes(String(x.status||'').toLowerCase())).length;
    return {total:items.length,published,pending};
  },[items]);

  const chooseVideo=async(fromCamera)=>{
    try{
      const permission=fromCamera?await ImagePicker.requestCameraPermissionsAsync():await ImagePicker.requestMediaLibraryPermissionsAsync();
      if(!permission.granted){Alert.alert('Permissão necessária',fromCamera?'Autoriza a câmara para gravares um vídeo.':'Autoriza a galeria para escolheres um vídeo.');return;}
      const options={mediaTypes:['videos'],allowsEditing:false,quality:0.65,videoMaxDuration:600};
      const result=fromCamera?await ImagePicker.launchCameraAsync({...options,cameraType:facing==='front'?'front':'back'}):await ImagePicker.launchImageLibraryAsync(options);
      if(result.canceled||!result.assets?.[0])return;
      const selected=result.assets[0];
      if(selected.fileSize&&selected.fileSize>MAX_VIDEO_BYTES){Alert.alert('Vídeo demasiado grande','O limite de envio é 20 MB. Escolhe um ficheiro mais leve.');return;}
      setAsset(selected);setTrimStart(0);setTrimEnd(Math.max(0,Math.round((selected.duration||0)/1000)));setCaption('');setSection('edit');
    }catch(e){Alert.alert('Câmara',e?.message||'Não foi possível abrir a câmara ou galeria.');}
  };

  const uploadVideo=async()=>{
    if(!asset?.uri||!userId||uploading)return;
    if(asset.fileSize&&asset.fileSize>MAX_VIDEO_BYTES){Alert.alert('Vídeo demasiado grande','O limite é 20 MB.');return;}
    if(!caption.trim()){Alert.alert('Descrição do vídeo','Escreve uma legenda antes de publicar.');return;}
    setUploading(true);setProgress(5);
    let postId=null;
    try{
      const ext=String(asset.fileName||asset.uri).toLowerCase().match(/\.([a-z0-9]{2,5})(?:[?#].*)?$/)?.[1]||'mp4';
      const mime=String(asset.mimeType||'video/mp4');
      const form=new FormData();
      form.append('file',{uri:asset.uri,name:'konecta-video.'+ext,type:mime});
      form.append('upload_preset',VIDEO_PRESET);
      form.append('folder','konecta/videos');
      form.append('tags','konecta,video,user_'+userId);
      const payload=await new Promise((resolve,reject)=>{
        const xhr=new XMLHttpRequest();
        xhr.open('POST','https://api.cloudinary.com/v1_1/'+VIDEO_CLOUD+'/video/upload');
        xhr.timeout=180000;
        xhr.upload.onprogress=e=>{if(e.lengthComputable)setProgress(Math.min(92,8+Math.round(e.loaded/e.total*84)));};
        xhr.onload=()=>{let body={};try{body=JSON.parse(xhr.responseText||'{}');}catch{} if(xhr.status>=200&&xhr.status<300&&body.secure_url&&body.public_id)resolve(body);else reject(new Error(body?.error?.message||'O Cloudinary não aceitou o vídeo (HTTP '+xhr.status+').'));};
        xhr.onerror=()=>reject(new Error('Falha de rede durante o envio.'));
        xhr.ontimeout=()=>reject(new Error('O envio demorou demasiado. Tenta novamente.'));
        xhr.send(form);
      });
      setProgress(94);
      postId='xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,c=>{const r=Math.random()*16|0;return(c==='x'?r:(r&3|8)).toString(16);});
      const now=new Date().toISOString();
      const {error:postError}=await supabase.from('posts').insert({id:postId,body:caption.trim(),author_id:userId,status:'review',visibility:'public',created_at:now,updated_at:now});
      if(postError)throw postError;
      const {error:videoError}=await supabase.from('videos').insert({
        post_id:postId,author_id:userId,video_url:payload.secure_url,
        thumbnail_url:payload.secure_url.replace('/video/upload/','/video/upload/so_0/').replace(/\.(mp4|mov|webm|m4v|mkv)(\?.*)?$/i,'.jpg'),
        original_file_name:asset.fileName||null,mime_type:mime,file_size_bytes:asset.fileSize||null,
        duration_ms:asset.duration?Math.round(asset.duration):null,width:asset.width||null,height:asset.height||null,
        status:'review',storage_provider:'cloudinary',storage_key:payload.public_id,
        video_start_ms:trimStart*1000,video_end_ms:trimEnd?trimEnd*1000:null,original_audio_volume:1,video_volume:1
      });
      if(videoError)throw videoError;
      setProgress(100);setAsset(null);setCaption('');setSection('studio');await load(true);
      Alert.alert('Vídeo enviado','O teu vídeo foi enviado para análise. Será publicado depois da aprovação.');
    }catch(e){
      Alert.alert('Não foi possível publicar',e?.message||'Tenta novamente.');
    }finally{setUploading(false);setProgress(0);}
  };

  const clearAsset=()=>{if(uploading)return;setAsset(null);setCaption('');setSection('studio');};

  return <ScrollView style={styles.page} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}
    refreshControl={<RefreshControl refreshing={refreshing} onRefresh={()=>{setRefreshing(true);void load(true);}} tintColor={BLUE}/>}>
    <View style={styles.header}>
      <View style={styles.brand}><Text style={styles.brandK}>K</Text></View>
      <View style={{flex:1}}><Text style={styles.headerTitle}>Studio</Text><Text style={styles.headerSub}>Grava. Edita. Publica.</Text></View>
      <Pressable onPress={()=>load(true)} style={styles.refresh}><RefreshCw size={18} color={BLUE}/></Pressable>
    </View>

    {section==='studio'?<>
      <View style={styles.tabs}>
        <SectionTab active icon={Clapperboard} label="Criar vídeo" onPress={()=>setSection('studio')}/>
        <SectionTab active={false} icon={ListVideo} label="Conteúdos" onPress={()=>setSection('content')}/>
        <SectionTab active={false} icon={BarChart3} label="Resumo" onPress={()=>setSection('analytics')}/>
      </View>
      <View style={styles.cameraStage}>
        <View style={styles.stageTop}><View style={styles.liveDot}/><Text style={styles.stageLabel}>PRONTO PARA GRAVAR</Text><View style={{flex:1}}/><Pressable onPress={()=>setFacing(v=>v==='back'?'front':'back')} style={styles.flip}><FlipHorizontal size={18} color="#fff"/></Pressable></View>
        <View style={styles.stageCenter}><View style={styles.cameraGlyph}><Camera size={39} color="#fff" strokeWidth={1.5}/></View><Text style={styles.stageTitle}>A tua próxima história começa aqui.</Text><Text style={styles.stageCopy}>Grava um vídeo ou escolhe um da galeria para começares a editar.</Text></View>
        <View style={styles.captureRow}><Pressable onPress={()=>chooseVideo(true)} style={styles.recordButton}><View style={styles.recordInner}/></Pressable><Pressable onPress={()=>chooseVideo(false)} style={styles.galleryButton}><ImageIcon size={20} color="#fff"/><Text style={styles.galleryText}>Galeria</Text></Pressable></View>
      </View>
      <View style={styles.quickTools}><ToolButton icon={Camera} title="Gravar vídeo" onPress={()=>chooseVideo(true)}/><ToolButton icon={ImageIcon} title="Importar" onPress={()=>chooseVideo(false)}/><ToolButton icon={FlipHorizontal} title="Câmara frontal" onPress={()=>setFacing(v=>v==='back'?'front':'back')}/></View>
      <View style={styles.sectionHeading}><Text style={styles.sectionTitle}>O teu espaço</Text><Text style={styles.sectionHint}>Sem rascunhos. Só o que decides publicar.</Text></View>
      <View style={styles.metrics}><Metric value={loading?'—':stats.total} label="Conteúdos"/><Metric value={loading?'—':stats.published} label="Publicados"/><Metric value={loading?'—':stats.pending} label="Em análise"/></View>
      <Pressable onPress={()=>setTab?.('Vídeos')} style={styles.feedLink}><Play size={17} color={BLUE}/><Text style={styles.feedLinkText}>Ver vídeos na KONECTA</Text><ChevronRight size={18} color={MUTED}/></Pressable>
      {error?<Text style={styles.error}>{error}</Text>:null}
    </>:null}

    {section==='edit'?<>
      <View style={styles.subHeader}><Pressable onPress={clearAsset} style={styles.back}><ArrowLeft size={19} color={INK}/></Pressable><View style={{flex:1}}><Text style={styles.subTitle}>Editar vídeo</Text><Text style={styles.subCopy}>Revê e prepara antes de publicar.</Text></View><Pressable onPress={clearAsset} style={styles.close}><X size={18} color={MUTED}/></Pressable></View>
      {asset?.uri?<View style={styles.previewWrap}><Preview uri={asset.uri}/></View>:null}
      <View style={styles.editorMeta}><Text style={styles.editorTitle}>Corte do vídeo</Text><Text style={styles.editorHint}>Ajusta o início e o fim do trecho.</Text></View>
      <View style={styles.trimPanel}>
        <View style={styles.trimLine}><Text style={styles.trimLabel}>Início</Text><View style={styles.trimControls}><Pressable onPress={()=>setTrimStart(v=>Math.max(0,v-1))} style={styles.trimButton}><Text style={styles.trimButtonText}>−</Text></Pressable><Text style={styles.trimValue}>{trimStart}s</Text><Pressable onPress={()=>setTrimStart(v=>Math.min(Math.max(0,trimEnd-1),v+1))} style={styles.trimButton}><Text style={styles.trimButtonText}>+</Text></Pressable></View></View>
        <View style={styles.trimLine}><Text style={styles.trimLabel}>Fim</Text><View style={styles.trimControls}><Pressable onPress={()=>setTrimEnd(v=>Math.max(trimStart+1,v-1))} style={styles.trimButton}><Text style={styles.trimButtonText}>−</Text></Pressable><Text style={styles.trimValue}>{trimEnd||'—'}s</Text><Pressable onPress={()=>setTrimEnd(v=>Math.min(Math.max(trimEnd,Math.round((asset?.duration||0)/1000)),v+1))} style={styles.trimButton}><Text style={styles.trimButtonText}>+</Text></Pressable></View></View>
        <Text style={styles.trimNote}>O corte é guardado como intervalo de reprodução na publicação. O ficheiro original permanece no Cloudinary.</Text>
      </View>
      <Text style={styles.inputLabel}>Legenda</Text><TextInput value={caption} onChangeText={setCaption} placeholder="Conta à comunidade o que está a acontecer…" placeholderTextColor="#98A4B3" multiline maxLength={2200} style={styles.captionInput}/>
      <Text style={styles.charCount}>{caption.length}/2200</Text>
      {uploading?<View style={styles.progressTrack}><View style={[styles.progressFill,{width:progress+'%'}]}/><Text style={styles.progressText}>A enviar · {progress}%</Text></View>:null}
      <Pressable disabled={uploading} onPress={uploadVideo} style={[styles.publishButton,uploading&&{opacity:.6}]}>{uploading?<ActivityIndicator color="#fff"/>:<><Upload size={18} color="#fff"/><Text style={styles.publishText}>Publicar vídeo</Text></>}</Pressable>
      <Text style={styles.reviewNote}>O vídeo será enviado para análise antes de aparecer no feed.</Text>
    </>:null}

    {section==='content'?<>
      <View style={styles.tabs}><SectionTab active={false} icon={Clapperboard} label="Criar vídeo" onPress={()=>setSection('studio')}/><SectionTab active icon={ListVideo} label="Conteúdos" onPress={()=>setSection('content')}/><SectionTab active={false} icon={BarChart3} label="Resumo" onPress={()=>setSection('analytics')}/></View>
      <Text style={styles.sectionTitle}>As tuas publicações</Text><Text style={styles.sectionHint}>Estado real dos conteúdos enviados.</Text>
      {loading?<ActivityIndicator color={BLUE} style={{marginTop:28}}/>:items.length?items.map((item,index)=><View key={String(item.id)} style={styles.contentRow}><View style={styles.contentIcon}><Video size={18} color={BLUE}/></View><View style={{flex:1}}><Text style={styles.contentName}>Publicação</Text><Text style={styles.contentDate}>{item.created_at?new Date(item.created_at).toLocaleDateString('pt-AO'):'Data indisponível'}</Text></View><Text style={[styles.contentStatus,{color:String(item.status).toLowerCase()==='published'?'#16834A':BLUE}]}>{String(item.status).toLowerCase()==='published'?'Publicada':String(item.status).toLowerCase()==='rejected'?'Não aprovada':'Em análise'}</Text></View>):<Text style={styles.empty}>Ainda não tens publicações.</Text>}
      {error?<Text style={styles.error}>{error}</Text>:null}
    </>:null}

    {section==='analytics'?<>
      <View style={styles.tabs}><SectionTab active={false} icon={Clapperboard} label="Criar vídeo" onPress={()=>setSection('studio')}/><SectionTab active={false} icon={ListVideo} label="Conteúdos" onPress={()=>setSection('content')}/><SectionTab active icon={BarChart3} label="Resumo" onPress={()=>setSection('analytics')}/></View>
      <Text style={styles.sectionTitle}>O teu percurso</Text><Text style={styles.sectionHint}>Números obtidos das tuas publicações.</Text>
      <View style={styles.metrics}><Metric value={loading?'—':stats.total} label="Conteúdos"/><Metric value={loading?'—':stats.published} label="Publicados"/><Metric value={loading?'—':stats.pending} label="Em análise"/></View>
      <Text style={styles.disclaimer}>Visualizações, alcance e retenção não são apresentados enquanto esses dados não estiverem ligados a esta área.</Text>
    </>:null}
  </ScrollView>;
}

function Metric({value,label}){return <View style={styles.metric}><Text style={styles.metricValue}>{value}</Text><Text style={styles.metricLabel}>{label}</Text></View>;}

const styles=StyleSheet.create({
 page:{flex:1,backgroundColor:'#fff'},content:{paddingHorizontal:17,paddingTop:12,paddingBottom:42},
 header:{height:58,flexDirection:'row',alignItems:'center',gap:11,marginBottom:14},brand:{width:39,height:39,borderRadius:13,backgroundColor:BLUE,alignItems:'center',justifyContent:'center'},brandK:{fontSize:25,fontWeight:'900',color:'#fff',lineHeight:29},headerTitle:{fontSize:18,fontWeight:'900',letterSpacing:-.4,color:INK},headerSub:{fontSize:10,color:MUTED,marginTop:2},refresh:{width:38,height:38,borderRadius:13,backgroundColor:'#F2F6FC',alignItems:'center',justifyContent:'center'},
 tabs:{flexDirection:'row',gap:7,marginBottom:17},tab:{flex:1,minHeight:38,borderRadius:12,backgroundColor:'#F3F6FA',flexDirection:'row',alignItems:'center',justifyContent:'center',gap:5},tabActive:{backgroundColor:BLUE},tabText:{fontSize:9,fontWeight:'800',color:MUTED},tabTextActive:{color:'#fff'},
 cameraStage:{height:390,backgroundColor:'#101D30',borderRadius:25,padding:16,overflow:'hidden',justifyContent:'space-between'},stageTop:{flexDirection:'row',alignItems:'center',gap:8},liveDot:{width:7,height:7,borderRadius:4,backgroundColor:'#4DE0A2'},stageLabel:{fontSize:9,fontWeight:'900',letterSpacing:1.1,color:'#EAF2FF'},flip:{width:36,height:36,borderRadius:12,backgroundColor:'rgba(255,255,255,.13)',alignItems:'center',justifyContent:'center'},stageCenter:{alignItems:'center',paddingHorizontal:12},cameraGlyph:{width:76,height:76,borderRadius:25,backgroundColor:'rgba(255,255,255,.11)',alignItems:'center',justifyContent:'center',marginBottom:18},stageTitle:{fontSize:19,fontWeight:'900',color:'#fff',textAlign:'center',letterSpacing:-.5},stageCopy:{fontSize:11,lineHeight:18,color:'#C3CDDA',textAlign:'center',marginTop:8,maxWidth:260},captureRow:{height:64,flexDirection:'row',alignItems:'center',justifyContent:'center'},recordButton:{width:62,height:62,borderRadius:31,borderWidth:4,borderColor:'#fff',alignItems:'center',justifyContent:'center'},recordInner:{width:43,height:43,borderRadius:22,backgroundColor:'#FF4D64'},galleryButton:{position:'absolute',right:8,flexDirection:'row',alignItems:'center',gap:7,padding:10},galleryText:{fontSize:10,fontWeight:'800',color:'#fff'},
 quickTools:{flexDirection:'row',justifyContent:'space-around',paddingVertical:18,borderBottomWidth:1,borderBottomColor:LINE},toolButton:{alignItems:'center',gap:7,minWidth:80},toolIcon:{width:43,height:43,borderRadius:15,backgroundColor:'#EEF4FF',alignItems:'center',justifyContent:'center'},toolTitle:{fontSize:9,fontWeight:'800',color:INK},
 sectionHeading:{marginTop:22,marginBottom:12},sectionTitle:{fontSize:16,fontWeight:'900',color:INK,letterSpacing:-.3},sectionHint:{fontSize:10,color:MUTED,marginTop:4},metrics:{flexDirection:'row',borderWidth:1,borderColor:LINE,borderRadius:17,paddingVertical:15,marginBottom:17},metric:{flex:1,alignItems:'center',borderRightWidth:1,borderRightColor:LINE},metricValue:{fontSize:22,fontWeight:'900',color:INK},metricLabel:{fontSize:9,color:MUTED,marginTop:4},feedLink:{height:53,flexDirection:'row',alignItems:'center',gap:10,borderTopWidth:1,borderBottomWidth:1,borderColor:LINE},feedLinkText:{flex:1,fontSize:12,fontWeight:'800',color:INK},error:{fontSize:11,color:'#B4233A',marginTop:12},
 subHeader:{flexDirection:'row',alignItems:'center',gap:10,marginBottom:14},back:{width:38,height:38,borderRadius:13,backgroundColor:'#F1F4F8',alignItems:'center',justifyContent:'center'},subTitle:{fontSize:17,fontWeight:'900',color:INK},subCopy:{fontSize:10,color:MUTED,marginTop:2},close:{width:34,height:34,alignItems:'center',justifyContent:'center'},previewWrap:{height:370,backgroundColor:'#0D1522',borderRadius:20,overflow:'hidden'},previewVideo:{width:'100%',height:'100%'},editorMeta:{marginTop:19,marginBottom:10},editorTitle:{fontSize:14,fontWeight:'900',color:INK},editorHint:{fontSize:10,color:MUTED,marginTop:4},trimPanel:{padding:14,borderWidth:1,borderColor:LINE,borderRadius:16,marginBottom:17},trimLine:{height:42,flexDirection:'row',alignItems:'center',justifyContent:'space-between'},trimLabel:{fontSize:11,fontWeight:'800',color:INK},trimControls:{flexDirection:'row',alignItems:'center',gap:12},trimButton:{width:28,height:28,borderRadius:9,backgroundColor:'#EEF4FF',alignItems:'center',justifyContent:'center'},trimButtonText:{fontSize:18,fontWeight:'700',color:BLUE},trimValue:{minWidth:34,textAlign:'center',fontSize:11,fontWeight:'900',color:INK},trimNote:{fontSize:9,lineHeight:15,color:MUTED,marginTop:7},inputLabel:{fontSize:12,fontWeight:'900',color:INK,marginBottom:7},captionInput:{minHeight:100,maxHeight:150,borderWidth:1,borderColor:LINE,borderRadius:15,padding:13,fontSize:12,color:INK,textAlignVertical:'top'},charCount:{fontSize:9,color:MUTED,textAlign:'right',marginTop:5},progressTrack:{height:31,backgroundColor:'#EDF3FC',borderRadius:9,marginTop:14,overflow:'hidden',justifyContent:'center'},progressFill:{position:'absolute',left:0,top:0,bottom:0,backgroundColor:'#D8E7FF'},progressText:{fontSize:10,fontWeight:'800',color:BLUE,textAlign:'center'},publishButton:{height:52,backgroundColor:BLUE,borderRadius:15,marginTop:15,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:9},publishText:{fontSize:13,fontWeight:'900',color:'#fff'},reviewNote:{fontSize:9,color:MUTED,textAlign:'center',marginTop:10},
 contentRow:{minHeight:67,flexDirection:'row',alignItems:'center',gap:11,borderBottomWidth:1,borderBottomColor:LINE},contentIcon:{width:38,height:38,borderRadius:12,backgroundColor:'#EEF4FF',alignItems:'center',justifyContent:'center'},contentName:{fontSize:11,fontWeight:'800',color:INK},contentDate:{fontSize:9,color:MUTED,marginTop:3},contentStatus:{fontSize:9,fontWeight:'800'},empty:{fontSize:11,color:MUTED,marginTop:20,textAlign:'center'},disclaimer:{fontSize:10,lineHeight:17,color:MUTED,marginTop:15}
});