import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Modal, Pressable, ScrollView, View } from 'react-native';
import { VideoView, useVideoPlayer } from 'expo-video';
import { Text, TextInput } from './NativeTypography';
import { Image } from './NativeImage';

function NativePostOptionsVideo({uri}) {
  const player=useVideoPlayer(uri, instance=>{instance.loop=true;instance.muted=false;});
  return <VideoView player={player} style={{width:'100%',height:190,backgroundColor:'#101828',borderRadius:12}} nativeControls contentFit="contain"/>;
}

function NativePostOptionsModal({visible,post,userId,isAdmin,supabase,onClose,onCompleted}) {
  const [stage,setStage]=useState('menu');
  const [draft,setDraft]=useState('');
  const [reason,setReason]=useState('Conteúdo impróprio');
  const [details,setDetails]=useState('');
  const [busy,setBusy]=useState(false);
  const [promotionLevels,setPromotionLevels]=useState([]);
  const owns=!!userId&&post?.author_id===userId;
  const canManage=owns||isAdmin;
  useEffect(()=>{if(visible){setStage('menu');setDraft(String(post?.body||''));setDetails('');setReason('Conteúdo impróprio');}},[visible,post?.id]);
  useEffect(()=>{let active=true;if(visible&&isAdmin){supabase.from('promotion_levels').select('id,name,description,duration_hours,price_amount,currency,priority,badge_label').eq('is_active',true).order('sort_order',{ascending:true}).then(({data,error})=>{if(active){if(error)console.warn('[KONECTA promotion levels]',error.message);setPromotionLevels(data||[]);}});}return()=>{active=false;};},[visible,isAdmin,supabase]);
  const run=async(fn,title)=>{
    if(busy)return;setBusy(true);
    try{const {error}=await fn();if(error)throw error;await onCompleted?.();Alert.alert(title,'A operação foi concluída.');}
    catch(error){
      const message=String(error?.message||'');
      if(message.includes('Já está em Destaque.')) Alert.alert(title,'Já está em Destaque.');
      else { console.warn('[KONECTA post action] '+title+':',message||error); Alert.alert(title,'Não foi possível concluir a operação. Tenta novamente.'); }
    }
    finally{setBusy(false);}
  };
  if(!visible||!post)return null;
  const actionButton=(label,onPress,color='#4267B2')=><Pressable disabled={busy} onPress={onPress} style={{minHeight:48,justifyContent:'center',paddingHorizontal:14,borderRadius:10,backgroundColor:'#F3F6FB',marginBottom:8}}><Text style={{fontSize:14,fontWeight:'700',color}}>{label}</Text></Pressable>;
  return <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
    <View style={{flex:1,backgroundColor:'rgba(10,20,35,0.48)',justifyContent:'flex-end'}}>
      <View style={{backgroundColor:'#FFFFFF',borderTopLeftRadius:20,borderTopRightRadius:20,padding:18,maxHeight:'88%'}}>
        <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginBottom:14}}>
          <Text style={{fontSize:18,fontWeight:'800',color:'#163A70'}}>{stage==='pin'?'Fixar na página Destaque':stage==='edit'?'Editar publicação':stage==='report'?'Denunciar publicação':'Opções da publicação'}</Text>
          <Pressable onPress={stage==='menu'?onClose:()=>setStage('menu')} style={{minWidth:44,minHeight:44,alignItems:'center',justifyContent:'center'}}><Text style={{fontSize:22,color:'#667085'}}>×</Text></Pressable>
        </View>
        <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          {stage==='menu'&&<>
            {actionButton('Denunciar publicação',()=>setStage('report'),'#B42318')}
            {canManage&&actionButton('Editar publicação',()=>setStage('edit'))}
            {canManage&&actionButton('Eliminar publicação',()=>Alert.alert('Eliminar publicação','A publicação será removida do feed, mantendo o registo para auditoria.',[{text:'Cancelar',style:'cancel'},{text:'Eliminar',style:'destructive',onPress:()=>void run(()=>supabase.rpc('konecta_native_remove_post',{p_post_id:post.id}),'Eliminar publicação')}]),'#B42318')}
            {isAdmin&&actionButton('Fixar na página Destaque',()=>setStage('pin'))}
            {isAdmin&&actionButton('Retirar da página Destaque',()=>Alert.alert('Retirar destaque','A publicação continuará no feed. Apenas a fixação será removida.',[{text:'Cancelar',style:'cancel'},{text:'Retirar',style:'destructive',onPress:()=>void run(()=>supabase.rpc('konecta_native_unpin_post',{p_post_id:post.id}),'Retirar destaque')}]),'#B42318')}
          </>}
          {stage==='edit'&&<>
            <Text style={{fontSize:12,color:'#667085',marginBottom:7}}>Texto da publicação</Text>
            <TextInput multiline value={draft} onChangeText={setDraft} maxLength={5000} textAlignVertical="top" style={{minHeight:130,borderWidth:1,borderColor:'#D0D5DD',borderRadius:12,padding:12,color:'#101828',fontSize:14,marginBottom:12}}/>
            {actionButton(busy?'A guardar…':'Guardar alterações',()=>void run(()=>supabase.rpc('konecta_native_update_post',{p_post_id:post.id,p_body:draft}),'Editar publicação'))}
          </>}
          {stage==='report'&&<>
            <Text style={{fontSize:12,color:'#667085',marginBottom:7}}>Motivo da denúncia</Text>
            {['Conteúdo impróprio','Assédio ou discurso de ódio','Spam ou fraude','Violência ou conteúdo perigoso','Informação falsa','Outro'].map(item=>actionButton((reason===item?'✓ ':'')+item,()=>setReason(item)))}
            <TextInput value={details} onChangeText={setDetails} placeholder="Detalhes adicionais (opcional)" multiline maxLength={1000} style={{borderWidth:1,borderColor:'#D0D5DD',borderRadius:10,padding:11,color:'#101828',marginBottom:10,minHeight:70}}/>
            {actionButton(busy?'A enviar…':'Enviar denúncia',()=>void run(()=>supabase.rpc('konecta_native_report_post',{p_post_id:post.id,p_reason:reason,p_details:details.trim()||null}),'Denúncia'),'#B42318')}
          </>}
          {stage==='pin'&&<>
            <Text style={{fontSize:12,color:'#667085',marginBottom:10}}>Pré-visualização do conteúdo que ficará em Destaque</Text>
            {!!post.image_url&&<Image source={{uri:post.image_url}} resizeMode="cover" style={{width:'100%',height:180,borderRadius:12,marginBottom:10,backgroundColor:'#EEF2F6'}}/>}
            {!!post.video_url&&<View style={{marginBottom:10}}><NativePostOptionsVideo uri={post.video_url}/></View>}
            {!!post.body&&<Text numberOfLines={4} style={{fontSize:13,color:'#344054',marginBottom:12}}>{post.body}</Text>}
            <Text style={{fontSize:12,color:'#667085',marginBottom:10}}>Escolhe o nível de promoção. A duração e a prioridade são aplicadas automaticamente.</Text>
            {promotionLevels.length?promotionLevels.map(level=>actionButton(level.name+' · '+Number(level.price_amount).toLocaleString('pt-AO')+' Kz · '+(level.duration_hours>=720?Math.round(level.duration_hours/720)+' meses':level.duration_hours/24+' dias'),()=>void run(()=>supabase.rpc('konecta_native_pin_post',{p_post_id:post.id,p_promotion_level_id:level.id}),'Fixar publicação'))):<Text style={{fontSize:12,color:'#B42318',padding:10}}>Não foi possível carregar os níveis de promoção.</Text>}
          </>}
        </ScrollView>
        {busy?<ActivityIndicator color="#4267B2" style={{marginTop:8}}/>:null}
      </View>
    </View>
  </Modal>;
}

export default NativePostOptionsModal;
