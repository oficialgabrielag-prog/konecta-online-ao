import React, { useEffect, useState } from 'react';
import { theme } from './src/theme/theme';
import { ActivityIndicator, Alert, DeviceEventEmitter, Image, Linking, Modal, Pressable, ScrollView, Share, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { VideoView, useVideoPlayer } from 'expo-video';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import KonectaIcon from './NativeIcon';

const ChevronLeft = props => <KonectaIcon name="back" {...props} />;
const Play = props => <KonectaIcon name="play" {...props} />;
const Heart = props => <KonectaIcon name="heart" {...props} />;
const MessageCircle = props => <KonectaIcon name="messages" {...props} />;
const Bell = props => <KonectaIcon name="notifications" {...props} />;
const ChevronRight = props => <KonectaIcon name="forward" {...props} />;
const Share2 = props => <KonectaIcon name="share" {...props} />;
const CheckCircle2 = props => <KonectaIcon name="verified" {...props} />;
const Circle = props => <KonectaIcon name="circle" {...props} />;

const C = { ...theme.colors, blue:theme.colors.primary, ink:theme.colors.text, line:theme.colors.border, soft:theme.colors.surfaceSoft };
function VerifiedBadge({size=17}) { return <View accessibilityLabel="Conta verificada" style={{width:size,height:size,borderRadius:size/2,backgroundColor:C.blue,alignItems:'center',justifyContent:'center'}}><KonectaIcon name="check" size={size*0.66} color="#FFFFFF" strokeWidth={3}/></View>; }

function ProfileLinkText({children,style}) {
  const parts=String(children||'').split(/((?:https?:\/\/|www\.)[^\s]+|[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,})/gi);
  return <Text style={style}>{parts.map((part,index)=>{
    const clean=part.replace(/[),.!?;:]+$/,'');
    const isWeb=/^(https?:\/\/|www\.)/i.test(clean);
    const isEmail=/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(clean);
    if(!isWeb&&!isEmail)return part;
    const url=isEmail?'mailto:'+clean:(clean.startsWith('www.')?'https://'+clean:clean);
    return <Text key={String(index)} onPress={()=>{
      if(isWeb&&url.startsWith('https://'))DeviceEventEmitter.emit('konecta:open-internal-link',url);
      else Linking.openURL(url).catch(()=>Alert.alert('Link','Não foi possível abrir este endereço.'));
    }} style={{color:C.blue,textDecorationLine:'underline'}}>{part}</Text>;
  })}</Text>;
}

function EntityInlineVideo({uri}) {
  const player=useVideoPlayer(uri,p=>{p.loop=false;});
  return <Pressable onPress={()=>player.play()} style={{width:'100%',height:210,backgroundColor:'#111',borderRadius:10,overflow:'hidden',marginTop:9}}><VideoView player={player} style={{width:'100%',height:'100%'}} contentFit="contain" nativeControls/><Play size={20} color="#fff" fill="#fff" style={{position:'absolute',right:10,bottom:8}}/></Pressable>;
}

function Header({ title, subtitle, onBack }) {
  return <View style={s.header}>
    <Pressable onPress={onBack} style={[s.back,{flexDirection:'row',alignItems:'center',gap:3}]}><ChevronLeft size={17} color={C.blue}/><Text style={s.backText}>Voltar</Text></Pressable>
    <Text style={s.title}>{title}</Text>
    {!!subtitle && <Text style={s.subtitle}>{subtitle}</Text>}
  </View>;
}
function Section({ title, children }) {
  return <View style={s.section}><Text style={s.sectionTitle}>{title}</Text>{children}</View>;
}
function Line({ label, description, value, onValueChange, disabled }) {
  return <View style={s.line}>
    <View style={s.lineCopy}><Text style={s.lineTitle}>{label}</Text>{!!description && <Text style={s.lineDescription}>{description}</Text>}</View>
    <Switch value={!!value} onValueChange={onValueChange} disabled={disabled} trackColor={{false:C.primarySoft,true:C.primary}} thumbColor={value ? C.blue : C.white}/>
  </View>;
}
function Field({ label, value, onChangeText, placeholder, multiline=false }) {
  return <View style={s.field}><Text style={s.fieldLabel}>{label}</Text><TextInput value={value} onChangeText={onChangeText} placeholder={placeholder} placeholderTextColor={C.muted} multiline={multiline} style={[s.input,multiline && s.multiline]}/></View>;
}
function Button({ title, onPress, disabled }) {
  return <Pressable onPress={onPress} disabled={disabled} style={[s.button,disabled && {opacity:.5}]}><Text style={s.buttonText}>{title}</Text></Pressable>;
}

export function NativeSettingsScreen({ supabase, userId, email, onBack, onSignOut, onPushToggle }) {
  const [settings,setSettings] = useState({language:'pt',timezone:'Africa/Luanda',email_notifications:true,push_notifications:true});
  const [visibility,setVisibility] = useState('public');
  const [profile,setProfile] = useState({display_name:'',username:'',bio:''});
  const [password,setPassword] = useState('');
  const [loading,setLoading] = useState(true);
  const [saving,setSaving] = useState(false);
  const [passwordBusy,setPasswordBusy] = useState(false);
  useEffect(() => { let alive=true; (async()=>{
    const [a,b,p] = await Promise.all([
      supabase.from('user_settings').select('language,timezone,email_notifications,push_notifications').eq('user_id',userId).maybeSingle(),
      supabase.from('profiles').select('visibility').eq('user_id',userId).maybeSingle(),
      supabase.from('profiles').select('display_name,username,bio').eq('user_id',userId).maybeSingle()
    ]);
    if(!alive)return;
    if(a.data)setSettings(v=>({...v,...a.data}));
    if(b.data?.visibility)setVisibility(b.data.visibility);
    if(p.data)setProfile({display_name:p.data.display_name||'',username:p.data.username||'',bio:p.data.bio||''});
    setLoading(false);
  })(); return ()=>{alive=false;}; },[supabase,userId]);
  const saveSettings = async (patch) => {
    const next={...settings,...patch}; setSettings(next); setSaving(true);
    const {error}=await supabase.from('user_settings').upsert({user_id:userId,...next,updated_at:new Date().toISOString()},{onConflict:'user_id'});
    setSaving(false); if(error)Alert.alert('Não foi possível guardar',error.message);
  };
  const saveVisibility = async (value) => {
    const previous=visibility; setVisibility(value);
    const {error}=await supabase.from('profiles').update({visibility:value,updated_at:new Date().toISOString()}).eq('user_id',userId);
    if(error){setVisibility(previous);Alert.alert('Privacidade',error.message);}
  };
  const saveProfile = async () => {
    const display_name=profile.display_name.trim();
    const username=profile.username.trim().replace(/^@/,'').toLowerCase();
    if(!display_name)return Alert.alert('Perfil','Indica o teu nome.');
    if(username&&!/^[a-z0-9._]{3,30}$/.test(username))return Alert.alert('Perfil','O nome de utilizador deve ter 3 a 30 caracteres: letras, números, ponto ou underscore.');
    setSaving(true);
    const {error}=await supabase.from('profiles').update({display_name,username:username||null,bio:profile.bio.trim()||null}).eq('user_id',userId);
    setSaving(false);
    if(error)return Alert.alert('Perfil',error.message);
    setProfile({display_name,username,bio:profile.bio.trim()});Alert.alert('Perfil','As informações do perfil foram atualizadas.');
  };
  const changePassword = async () => {
    if(password.length<8)return Alert.alert('Segurança','A nova palavra-passe deve ter pelo menos 8 caracteres.');
    setPasswordBusy(true);
    const {error}=await supabase.auth.updateUser({password});
    setPasswordBusy(false);
    if(error)return Alert.alert('Segurança',error.message);
    setPassword('');Alert.alert('Segurança','Palavra-passe atualizada com sucesso.');
  };
  return <ScrollView style={s.page} contentContainerStyle={s.content}>
    <Header title="Configurações" subtitle="Controla a tua conta e as tuas preferências." onBack={onBack}/>
    {loading?<ActivityIndicator color={C.blue}/>:<>
      <Section title="O teu perfil">
        <Field label="Nome" value={profile.display_name} onChangeText={v=>setProfile(p=>({...p,display_name:v}))} placeholder="O teu nome"/>
        <Field label="Nome de utilizador" value={profile.username} onChangeText={v=>setProfile(p=>({...p,username:v}))} placeholder="nome.utilizador"/>
        <Field label="Bio" value={profile.bio} onChangeText={v=>setProfile(p=>({...p,bio:v}))} placeholder="Conta um pouco sobre ti" multiline/>
        <Text style={s.note}>A fotografia de perfil pode ser alterada na página Perfil.</Text>
        <Button title={saving?'A guardar…':'Guardar perfil'} onPress={saveProfile} disabled={saving}/>
      </Section>
      <Section title="Conta">
        <Text style={s.lineTitle}>Email de acesso</Text><Text style={s.note}>{email||'Email não disponível'}</Text>
        <Text style={[s.note,{marginTop:8}]}>O endereço de email é gerido pela autenticação segura da tua conta.</Text>
      </Section>
      <Section title="Privacidade">
        <Line label="Perfil público" description="Quando desligado, o perfil fica privado." value={visibility==='public'} onValueChange={v=>saveVisibility(v?'public':'private')}/>
      </Section>
      <Section title="Notificações">
        <Line label="Notificações push" description="Recebe alertas neste telemóvel." value={settings.push_notifications} onValueChange={async v=>{if(onPushToggle){const ok=await onPushToggle(v);if(!ok)return;}await saveSettings({push_notifications:v});}}/>
        <Line label="Notificações por e-mail" description="Recebe comunicados importantes por e-mail." value={settings.email_notifications} onValueChange={v=>saveSettings({email_notifications:v})}/>
      </Section>
      <Section title="Segurança">
        <Field label="Nova palavra-passe" value={password} onChangeText={setPassword} placeholder="Mínimo de 8 caracteres"/>
        <Button title={passwordBusy?'A atualizar…':'Atualizar palavra-passe'} onPress={changePassword} disabled={passwordBusy||!password}/>
        <Text style={[s.note,{marginTop:10}]}>As sessões são protegidas pela autenticação da KONECTA. A autenticação de dois fatores só deve ser apresentada quando estiver efetivamente configurada na conta.</Text>
      </Section>
      <Section title="Idioma e região">
        <Text style={s.note}>Idioma: Português</Text><Text style={s.note}>Fuso horário: África/Luanda</Text>
      </Section>
      <Section title="Ajuda e sessão">
        <Text style={s.note}>Precisas de ajuda? Abre Ajuda e suporte no menu Mais.</Text>
        <Pressable onPress={onSignOut} style={[s.button,{backgroundColor:C.dangerSoft,marginTop:12}]}><Text style={[s.buttonText,{color:C.danger}]}>Terminar sessão</Text></Pressable>
      </Section>
      <Text style={s.status}>{saving?'A guardar alterações…':'As alterações compatíveis são guardadas na tua conta.'}</Text>
    </>}
  </ScrollView>;
}

export function NativeNotificationsScreen({ notifications=[], loading=false, onRefresh, onRead, onMarkAllRead, onActivatePush, pushBusy=false, pushStatus='', onBack }) {
  const [filter,setFilter]=useState('Todas');
  const unread=notifications.filter(n=>!n.read_at).length;
  const visible=notifications.filter(n=>filter==='Todas'||(filter==='Não lidas'&&!n.read_at)||(filter==='Lidas'&&!!n.read_at));
  const dateLabel=value=>{if(!value)return '';const d=new Date(value);return Number.isNaN(d.getTime())?'':d.toLocaleString('pt-PT',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'});};
  return <ScrollView style={s.page} contentContainerStyle={s.content}>
    <Header title="Notificações" subtitle={unread?unread+' por ler':'Estás em dia com as tuas notificações.'} onBack={onBack}/>
    <View style={{flexDirection:'row',gap:8,marginBottom:12}}>
      {['Todas','Não lidas','Lidas'].map(item=><Pressable key={item} onPress={()=>setFilter(item)} style={{paddingHorizontal:13,paddingVertical:9,borderRadius:22,backgroundColor:filter===item?C.blue:C.soft}}><Text style={{fontSize:12,fontWeight:'800',color:filter===item?C.white:C.ink}}>{item}</Text></Pressable>)}
      <View style={{flex:1}}/>
      <Pressable onPress={onActivatePush} disabled={pushBusy} accessibilityRole="button" accessibilityLabel="Ativar notificações push" style={{width:40,height:40,borderRadius:20,backgroundColor:C.primarySoft,alignItems:'center',justifyContent:'center',opacity:pushBusy?0.55:1}}><Bell size={19} color={C.blue}/></Pressable>
      <Pressable onPress={onRefresh}><Text style={{color:C.blue,fontWeight:'800',padding:8}}>Atualizar</Text></Pressable>
    </View>
    {!!pushStatus&&<Text style={{fontSize:11,color:C.muted,marginBottom:8}}>{pushStatus}</Text>}
    {!!unread&&<Pressable onPress={onMarkAllRead} style={{alignSelf:'flex-end',paddingVertical:8}}><Text style={{color:C.blue,fontWeight:'700'}}>Marcar todas como lidas</Text></Pressable>}
    {loading?<ActivityIndicator color={C.blue} style={{marginTop:24}}/>:visible.length?visible.map(item=><Pressable key={String(item.id)} onPress={()=>onRead?.(item)} style={{paddingVertical:15,borderBottomWidth:1,borderBottomColor:C.line,flexDirection:'row',gap:11,alignItems:'flex-start'}}>
      <View style={{width:40,height:40,borderRadius:20,backgroundColor:item.read_at?C.soft:C.primarySoft,alignItems:'center',justifyContent:'center'}}>{String(item.notification_type||'').toLowerCase().includes('like')?<Heart size={18} color={C.blue}/>:String(item.notification_type||'').toLowerCase().includes('comment')?<MessageCircle size={18} color={C.blue}/>:<Bell size={18} color={C.blue}/> }</View>
      <View style={{flex:1}}>
        <Text style={{fontSize:14,fontWeight:item.read_at?'600':'800',color:C.ink}}>{item.title||'Notificação KONECTA'}</Text>
        {!!item.body&&<Text style={{fontSize:13,color:C.muted,lineHeight:19,marginTop:3}}>{item.body}</Text>}
        <Text style={{fontSize:11,color:C.muted,marginTop:5}}>{dateLabel(item.created_at)} · {item.notification_type||'KONECTA'}</Text>
      </View>
      {!item.read_at&&<View style={{width:8,height:8,borderRadius:4,backgroundColor:C.blue,marginTop:6}}/>}
      <ChevronRight size={19} color={C.muted}/>
    </Pressable>):<View style={{alignItems:'center',paddingVertical:45}}><Bell size={34} color={C.muted}/><Text style={{fontWeight:'800',color:C.ink,marginTop:10}}>Sem notificações</Text><Text style={{color:C.muted,fontSize:12,marginTop:4}}>Quando houver novidades, aparecerão aqui.</Text></View>}
  </ScrollView>;
}

export function NativeVerificationScreen({ supabase, userId, onBack }) {
  const [requests,setRequests]=useState([]); const [pricing,setPricing]=useState(null);
  const [name,setName]=useState(''); const [evidenceFiles,setEvidenceFiles]=useState([]); const [uploadingDocs,setUploadingDocs]=useState(false); const [explanation,setExplanation]=useState('');
  const [loading,setLoading]=useState(true); const [sending,setSending]=useState(false);
  const load=async()=>{
    const [r,p]=await Promise.all([
      supabase.from('profile_verification_requests').select('id,requested_name,status,created_at,review_note,expires_at').eq('user_id',userId).order('created_at',{ascending:false}).limit(10),
      supabase.from('verification_pricing').select('price_amount,currency,duration_days').eq('account_type','personal').eq('is_active',true).maybeSingle()
    ]);
    if(r.error)Alert.alert('Verificação',r.error.message);
    setRequests(r.data||[]);setPricing(p.data||null);setLoading(false);
  };
  useEffect(()=>{load();},[userId]);
  const chooseGalleryDocuments=async()=>{
    const permission=await ImagePicker.requestMediaLibraryPermissionsAsync();
    if(!permission.granted){Alert.alert('Permissão necessária','Autoriza o acesso à galeria para anexar documentos.');return;}
    const result=await ImagePicker.launchImageLibraryAsync({mediaTypes:['images'],allowsMultipleSelection:true,quality:0.9,selectionLimit:8});
    if(!result.canceled&&result.assets?.length)setEvidenceFiles(current=>[...current,...result.assets].slice(0,10));
  };
  const choosePdfDocuments=async()=>{
    const result=await DocumentPicker.getDocumentAsync({type:'application/pdf',multiple:true,copyToCacheDirectory:true});
    if(!result.canceled&&result.assets?.length)setEvidenceFiles(current=>[...current,...result.assets].slice(0,10));
  };
  const submit=async()=>{
    if(!name.trim()||!explanation.trim()){Alert.alert('Faltam dados','Indica o nome público e explica por que solicitas a verificação.');return;}
    if(!evidenceFiles.length){Alert.alert('Documentação necessária','Anexa pelo menos um documento ou comprovativo pela galeria ou em PDF.');return;}
    if(!pricing||!Number.isFinite(Number(pricing.price_amount))||Number(pricing.price_amount)<=0||!pricing.currency||!Number.isFinite(Number(pricing.duration_days))||Number(pricing.duration_days)<=0){
      Alert.alert('Plano indisponível','Não foi possível confirmar o plano de verificação ativo. Atualiza a página e tenta novamente.');
      return;
    }
    setSending(true);setUploadingDocs(true);
    const uploadedPaths=[];
    try{
      for(const asset of evidenceFiles){
        const fileName=asset.name||asset.fileName||'documento';
        const extension=(fileName.split('.').pop()||'').toLowerCase().replace(/[^a-z0-9]/g,'');
        const mimeByExtension={pdf:'application/pdf',jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',webp:'image/webp'};
        const allowedMime=['application/pdf','image/jpeg','image/png','image/webp'];
        const candidateMime=String(asset.mimeType||'').toLowerCase().split(';')[0].trim();
        const mime=allowedMime.includes(candidateMime)?candidateMime:(mimeByExtension[extension]||null);
        if(!mime)throw new Error('Formato não suportado: '+fileName+'. Envia PDF, JPG, PNG ou WebP.');
        const response=await fetch(asset.uri);
        if(!response.ok)throw new Error('Não foi possível ler '+fileName+'.');
        const bytes=await response.arrayBuffer();
        if(!bytes||bytes.byteLength===0)throw new Error('O ficheiro '+fileName+' está vazio ou não pôde ser lido.');
        if(bytes.byteLength>15*1024*1024)throw new Error(fileName+' excede o limite de 15 MB.');
        const safeExtension=extension&&mimeByExtension[extension]===mime?extension:(mime==='application/pdf'?'pdf':mime==='image/png'?'png':mime==='image/webp'?'webp':'jpg');
        const path=userId+'/verification-'+Date.now()+'-'+Math.random().toString(36).slice(2)+'.'+safeExtension;
        const {data,error}=await supabase.storage.from('konecta-verification-documents').upload(path,bytes,{contentType:mime,upsert:false,cacheControl:'3600'});
        if(error)throw new Error('Falha ao guardar '+fileName+': '+error.message);
        uploadedPaths.push(data.path);
      }
      const {error}=await supabase.from('profile_verification_requests').insert({
        user_id:userId,
        requested_name:name.trim(),
        status:'pending',
        price_amount:Number(pricing.price_amount),
        currency:String(pricing.currency).trim().toUpperCase(),
        duration_days:Number(pricing.duration_days),
        evidence_url:null,
        proof_path:uploadedPaths[0]||null,
        documentation_urls:uploadedPaths,
        explanation:explanation.trim()
      });
      if(error)throw error;
      setName('');setEvidenceFiles([]);setExplanation('');
      Alert.alert('Pedido enviado','Os documentos foram guardados em área privada e enviados à equipa administradora para análise.');
      setLoading(true);await load();
    }catch(error){
      Alert.alert('Não foi possível enviar',error?.message||'Falha ao carregar os documentos.');
    }finally{setSending(false);setUploadingDocs(false);}
  };
  return <ScrollView style={s.page} contentContainerStyle={s.content}>
    <Header title="Verificação" subtitle="Solicita a confirmação da autenticidade do teu perfil." onBack={onBack}/>
    {loading?<ActivityIndicator color={C.blue}/>:<>
      <Section title="Plano de verificação"><Text style={s.note}>{pricing?Number(pricing.price_amount).toLocaleString('pt-AO')+' '+(pricing.currency==='AOA'?'Kz':pricing.currency)+' · '+pricing.duration_days+' dias':'Consulta o painel para conhecer as condições atuais.'}</Text><Text style={s.note}>O envio do pedido não garante aprovação. A equipa KONECTA fará a análise.</Text></Section>
      <Section title="Novo pedido"><Field label="Nome público" value={name} onChangeText={setName} placeholder="Nome que aparece no perfil"/>
        <Text style={s.fieldLabel}>Documentos de identificação e comprovativos</Text>
        <View style={{flexDirection:'row',gap:8,marginBottom:10}}>
          <Pressable onPress={chooseGalleryDocuments} style={[s.button,{flex:1,backgroundColor:'#EAF3FF'}]}><Text style={[s.buttonText,{color:C.blue}]}>＋ Galeria</Text></Pressable>
          <Pressable onPress={choosePdfDocuments} style={[s.button,{flex:1,backgroundColor:'#EAF3FF'}]}><Text style={[s.buttonText,{color:C.blue}]}>＋ PDF / ficheiro</Text></Pressable>
        </View>
        {evidenceFiles.map((file,index)=><View key={file.uri+index} style={{flexDirection:'row',alignItems:'center',gap:9,padding:8,borderWidth:1,borderColor:C.line,borderRadius:10,marginBottom:6}}>
          {file.mimeType?.startsWith('image/')||file.type==='image'?<Image source={{uri:file.uri}} style={{width:46,height:46,borderRadius:7}}/>:<View style={{width:46,height:46,borderRadius:7,backgroundColor:C.soft,alignItems:'center',justifyContent:'center'}}><Text style={{fontWeight:'900',color:C.blue}}>PDF</Text></View>}
          <Text numberOfLines={1} style={{flex:1,fontSize:11,color:C.ink}}>{file.name||file.fileName||'Documento anexado'}</Text>
          <Pressable onPress={()=>setEvidenceFiles(current=>current.filter((_,i)=>i!==index))}><Text style={{color:'#B42318',fontWeight:'900'}}>×</Text></Pressable>
        </View>)}
        <Text style={s.note}>Até 10 ficheiros. Imagens e PDFs são enviados para um espaço privado, acessível apenas a ti e aos administradores autorizados.</Text>
        <Field label="Justificação" value={explanation} onChangeText={setExplanation} placeholder="Explica a tua identidade pública…" multiline/>
        <View style={{backgroundColor:'#EAF3FF',borderWidth:1,borderColor:'#CFE1FA',borderRadius:13,padding:13,marginTop:10,marginBottom:12}}>
          <Text style={{fontSize:13,fontWeight:'900',color:'#17385F',marginBottom:7}}>Dados para pagamento</Text>
          <Text style={{fontSize:11,color:'#42536A',marginBottom:5}}>Valor: {pricing?Number(pricing.price_amount).toLocaleString('pt-AO')+' '+(pricing.currency==='AOA'?'Kz':pricing.currency)+' · '+pricing.duration_days+' dias':'A confirmar com a KONECTA'}</Text>
          <Text style={{fontSize:11,color:'#42536A'}}>Titular: António M. J. Ndala</Text>
          <Text style={{fontSize:11,color:'#42536A'}}>Banco: BAI</Text>
          <Text style={{fontSize:11,color:'#42536A'}}>Conta / IBAN: 0040 0000 9802 0995 1012 6</Text>
          <Text style={{fontSize:11,color:'#42536A'}}>Express: +244 976 848 444</Text>
          <Text style={{fontSize:10,color:'#61748D',marginTop:8,lineHeight:15}}>Confirma o pagamento antes de enviar o pedido. O envio não activa automaticamente o selo; a equipa KONECTA valida o pagamento e analisa a documentação.</Text>
        </View>
        <Button title={sending?(uploadingDocs?'A enviar documentos…':'A enviar pedido…'):'Enviar pedido com documentos'} onPress={submit} disabled={sending}/></Section>
      <Section title="Os meus pedidos">{requests.length?requests.map(item=><View key={item.id} style={s.listRow}><Text style={s.lineTitle}>{item.requested_name}</Text><Text style={s.note}>Estado: {item.status} · {new Date(item.created_at).toLocaleDateString('pt-PT')}</Text>{!!item.review_note&&<Text style={s.note}>{item.review_note}</Text>}</View>):<Text style={s.note}>Ainda não tens pedidos de verificação.</Text>}</Section>
    </>}
  </ScrollView>;
}



export function NativeSupportScreen({ supabase, userId, onBack }) {
  const [tickets,setTickets]=useState([]);const [subject,setSubject]=useState('');const [message,setMessage]=useState('');const [category,setCategory]=useState('geral');const [loading,setLoading]=useState(true);const [sending,setSending]=useState(false);
  const load=async()=>{const {data,error}=await supabase.from('support_tickets').select('id,subject,category,status,priority,created_at').eq('user_id',userId).order('created_at',{ascending:false}).limit(20);if(error)Alert.alert('Suporte',error.message);setTickets(data||[]);setLoading(false);};
  useEffect(()=>{load();},[userId]);
  const submit=async()=>{if(!subject.trim()||!message.trim()){Alert.alert('Preenche os campos','Indica o assunto e a mensagem.');return;}setSending(true);const {data,error}=await supabase.from('support_tickets').insert({user_id:userId,subject:subject.trim(),category,status:'open',priority:2}).select('id').single();if(error){setSending(false);Alert.alert('Não foi possível criar o pedido',error.message);return;}const reply=await supabase.from('support_messages').insert({ticket_id:data.id,sender_id:userId,body:message.trim(),is_staff:false});setSending(false);if(reply.error){Alert.alert('Pedido criado, mensagem não enviada',reply.error.message);}else{setSubject('');setMessage('');Alert.alert('Pedido enviado','A equipa de suporte recebeu a tua mensagem.');}setLoading(true);load();};
  return <ScrollView style={s.page} contentContainerStyle={s.content}><Header title="Ajuda e suporte" subtitle="Fala com a equipa KONECTA." onBack={onBack}/><Section title="Novo pedido"><Field label="Assunto" value={subject} onChangeText={setSubject} placeholder="Como podemos ajudar?"/><Field label="Mensagem" value={message} onChangeText={setMessage} placeholder="Descreve o que aconteceu…" multiline/><View style={s.categoryRow}>{['geral','conta','tecnico','denuncia'].map(v=><Pressable key={v} onPress={()=>setCategory(v)} style={[s.category,category===v&&s.categoryActive]}><Text style={[s.categoryText,category===v&&{color:C.white}]}>{v}</Text></Pressable>)}</View><Button title={sending?'A enviar…':'Enviar pedido'} onPress={submit} disabled={sending}/></Section><Section title="Os meus pedidos">{loading?<ActivityIndicator color={C.blue}/>:tickets.length?tickets.map(t=><View key={t.id} style={s.listRow}><Text style={s.lineTitle}>{t.subject}</Text><Text style={s.note}>{t.category} · {t.status} · {new Date(t.created_at).toLocaleDateString('pt-PT')}</Text></View>):<Text style={s.note}>Ainda não tens pedidos de suporte.</Text>}</Section></ScrollView>;
}


export function NativeChallengesScreen({ supabase, userId, onBack }) {
  const [items,setItems]=useState([]);const [loading,setLoading]=useState(true);
  const [title,setTitle]=useState('');const [description,setDescription]=useState('');const [deadline,setDeadline]=useState(new Date(Date.now()+7*86400000).toISOString().slice(0,16));const [busy,setBusy]=useState(false);
  const load=async()=>{
    const {data,error}=await supabase.from('events').select('id,title,description,starts_at,organizer_id,event_attendees(event_id,user_id,response)').order('starts_at',{ascending:true}).limit(100);
    if(error)Alert.alert('Desafios',error.message);
    setItems((data||[]).map(item=>({...item,participants:(item.event_attendees||[]).filter(a=>a.response==='going').length,joined:(item.event_attendees||[]).some(a=>a.user_id===userId&&a.response==='going')})));
    setLoading(false);
  };
  useEffect(()=>{load();},[userId]);
  const join=async(item)=>{
    const {error}=await supabase.from('event_attendees').upsert({event_id:item.id,user_id:userId,response:item.joined?'not_going':'going',responded_at:new Date().toISOString()},{onConflict:'event_id,user_id'});
    if(error)Alert.alert('Desafios',error.message);else load();
  };
  const create=async()=>{
    if(title.trim().length<2||!description.trim()){Alert.alert('Novo desafio','Preenche o título e a descrição.');return;}
    const starts=new Date(deadline);if(Number.isNaN(starts.getTime())){Alert.alert('Data inválida','Verifica a data limite.');return;}
    setBusy(true);const now=new Date().toISOString();
    const {data,error}=await supabase.from('events').insert({organizer_id:userId,title:title.trim(),description:description.trim(),starts_at:starts.toISOString(),ends_at:starts.toISOString(),venue:'Online',format:'online',online_url:null,event_type:'challenge',category:'Inovação',visibility:'public',status:'scheduled',created_at:now,updated_at:now}).select('id').single();
    if(!error&&data){await supabase.from('event_attendees').upsert({event_id:data.id,user_id:userId,response:'going',responded_at:now},{onConflict:'event_id,user_id'});setTitle('');setDescription('');Alert.alert('Desafio criado','O desafio foi publicado.');await load();}
    else Alert.alert('Desafios',error?.message||'Não foi possível criar o desafio.');
    setBusy(false);
  };
  return <ScrollView style={s.page} contentContainerStyle={s.content}>
    <Header title="Desafios de inovação" subtitle="Problemas reais, ideias e participação da comunidade." onBack={onBack}/>
    <Section title="Propor um desafio"><Field label="Título" value={title} onChangeText={setTitle} placeholder="Que problema devemos resolver?"/><Field label="Descrição" value={description} onChangeText={setDescription} placeholder="Explica o desafio…" multiline/><Field label="Data limite (AAAA-MM-DD HH:MM)" value={deadline} onChangeText={setDeadline} placeholder="2026-12-20T18:00"/><Button title={busy?'A publicar…':'Publicar desafio'} onPress={create} disabled={busy}/></Section>
    <Section title="Desafios da comunidade">{loading?<ActivityIndicator color={C.blue}/>:items.length?items.map(item=><View key={item.id} style={s.listRow}><Text style={s.tag}>INOVAÇÃO</Text><Text style={s.lineTitle}>{item.title}</Text><Text style={s.note}>{item.description||'Sem descrição.'}</Text><Text style={s.note}>{item.participants} participantes · Limite: {new Date(item.starts_at).toLocaleDateString('pt-PT')}</Text><Button title={item.joined?'Deixar de participar':'Participar'} onPress={()=>join(item)}/></View>):<Text style={s.note}>Ainda não existem desafios publicados.</Text>}</Section>
  </ScrollView>;
}

const s=StyleSheet.create({
  page:{flex:1,backgroundColor:C.white},content:{paddingHorizontal:18,paddingTop:8,paddingBottom:36},
  header:{paddingBottom:18,borderBottomWidth:1,borderBottomColor:C.line,marginBottom:18},
  back:{alignSelf:'flex-start',paddingVertical:8,paddingRight:16},backText:{color:C.blue,fontWeight:'800',fontSize:14},
  title:{fontSize:25,fontWeight:'900',color:C.ink,letterSpacing:-.5},subtitle:{fontSize:13,color:C.muted,marginTop:5,lineHeight:19},
  section:{paddingVertical:15,borderBottomWidth:1,borderBottomColor:C.line},sectionTitle:{fontSize:16,fontWeight:'900',color:C.ink,marginBottom:12},
  line:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',paddingVertical:11,gap:14},
  lineCopy:{flex:1},lineTitle:{fontSize:14,fontWeight:'800',color:C.ink},lineDescription:{fontSize:12,color:C.muted,marginTop:3,lineHeight:17},
  field:{marginBottom:12},fieldLabel:{fontSize:12,fontWeight:'800',color:C.ink,marginBottom:6},input:{borderWidth:1,borderColor:C.line,borderRadius:10,padding:12,color:C.ink,fontSize:14,backgroundColor:C.white},
  multiline:{minHeight:96,textAlignVertical:'top'},button:{backgroundColor:C.blue,borderRadius:10,padding:14,alignItems:'center',marginTop:4},buttonText:{color:C.white,fontSize:14,fontWeight:'900'},
  note:{fontSize:13,color:C.muted,lineHeight:20,marginBottom:6},status:{fontSize:12,color:C.muted,paddingTop:14},
  listRow:{paddingVertical:12,borderBottomWidth:1,borderBottomColor:C.line},highlight:{paddingVertical:16,borderBottomWidth:1,borderBottomColor:C.line},highlightCard:{backgroundColor:C.white,borderRadius:16,padding:13,marginBottom:14,borderWidth:1,borderColor:C.line},highlightMeta:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginBottom:8},highlightPriority:{fontSize:9,fontWeight:'900',color:C.blue,letterSpacing:1},highlightImage:{width:'100%',aspectRatio:16/9,borderRadius:12,marginBottom:10,backgroundColor:C.soft},highlightPlaceholder:{width:'100%',aspectRatio:16/9,borderRadius:12,marginBottom:10,backgroundColor:C.soft,alignItems:'center',justifyContent:'center'},highlightPlaceholderText:{fontSize:14,fontWeight:'800',color:C.blue},highlightOpen:{fontSize:12,fontWeight:'900',color:C.blue,marginTop:8},highlightActions:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:8,borderTopWidth:1,borderTopColor:C.line,marginTop:12,paddingTop:12},highlightAction:{flexDirection:'row',alignItems:'center',gap:5,paddingVertical:5},highlightActionText:{fontSize:11,fontWeight:'800',color:C.muted},highlightCategory:{paddingHorizontal:13,paddingVertical:9,borderRadius:22,backgroundColor:C.soft},highlightCategoryActive:{backgroundColor:C.blue},tag:{fontSize:10,fontWeight:'900',color:C.blue,letterSpacing:1,marginBottom:6},
  categoryRow:{flexDirection:'row',gap:7,flexWrap:'wrap',marginBottom:10},category:{paddingHorizontal:12,paddingVertical:8,borderRadius:18,backgroundColor:C.soft},categoryActive:{backgroundColor:C.blue},categoryText:{fontSize:11,fontWeight:'800',color:C.muted}
});


// Native detail views for entities already exposed by the KONECTA web app.
// These views use the same public tables and field contracts used by src/lib/d1Client.ts.
export function NativeEntityDetailScreen({supabase,kind,entityId,userId,onBack,onOpenProfile}) {
  const [entity,setEntity]=useState(null);
  const [members,setMembers]=useState([]);
  const [followers,setFollowers]=useState([]);
  const [projectFollowers,setProjectFollowers]=useState([]);
  const [posts,setPosts]=useState([]);
  const [postMetrics,setPostMetrics]=useState({});
  const [communityPosts,setCommunityPosts]=useState([]);
  const [documents,setDocuments]=useState([]);
  const [tasks,setTasks]=useState([]);
  const [milestones,setMilestones]=useState([]);
  const [updates,setUpdates]=useState([]);
  const [discussions,setDiscussions]=useState([]);
  const [attachments,setAttachments]=useState([]);
  const [applications,setApplications]=useState([]);
  const [loading,setLoading]=useState(true);
  const [busy,setBusy]=useState(false);
  const [activeSection,setActiveSection]=useState('Visão geral');
  const [taskTitle,setTaskTitle]=useState('');
  const [milestoneTitle,setMilestoneTitle]=useState('');
  const [updateTitle,setUpdateTitle]=useState('');
  const [updateBody,setUpdateBody]=useState('');
  const [discussionBody,setDiscussionBody]=useState('');
  const [applicationMessage,setApplicationMessage]=useState('');
  const [communityDraft,setCommunityDraft]=useState('');  const [organizationPostTitle,setOrganizationPostTitle]=useState('');
  const [organizationPostBody,setOrganizationPostBody]=useState('');
  const [communityCommentDraft,setCommunityCommentDraft]=useState('');
  const [communityCommentTarget,setCommunityCommentTarget]=useState(null);
  const [communityCommentBusy,setCommunityCommentBusy]=useState(false);
  const [entityStickers,setEntityStickers]=useState([]);
  const [entityStickerPickerOpen,setEntityStickerPickerOpen]=useState(false);
  const [selectedEntitySticker,setSelectedEntitySticker]=useState(null);
  const [entityStickerContext,setEntityStickerContext]=useState('project');


  const config={
    community:{table:'communities',member:'community_members',fk:'community_id',action:'Participar'},
    organization:{table:'organizations',member:'organization_followers',fk:'organization_id',action:'Seguir organização'},
    project:{table:'projects',member:'project_members',fk:'project_id',action:'Participar no projeto'}
  }[kind] || {table:'communities',member:'community_members',fk:'community_id',action:'Participar'};

  const readRows=async(query,label)=>{
    const {data,error}=await query;
    if(error)console.warn('KONECTA '+label+':',error.message);
    return data||[];
  };
  const load=async()=>{
    setLoading(true);
    try {
      const {data,error}=await supabase.from(config.table).select('*').eq('id',entityId).maybeSingle();
      if(error)throw error;
      setEntity(data||null);
      if(!data){setLoading(false);return;}

      if(kind==='organization'){
        const [postRows,docRows,teamRows,followerRows]=await Promise.all([
          readRows(supabase.from('organization_posts').select('*').eq('organization_id',entityId).order('created_at',{ascending:false}).limit(60),'publicações da organização'),
          readRows(supabase.from('organization_documents').select('*').eq('organization_id',entityId).order('created_at',{ascending:false}).limit(60),'documentos da organização'),
          readRows(supabase.from('organization_members').select('*').eq('organization_id',entityId),'equipa da organização'),
          readRows(supabase.from('organization_followers').select('user_id').eq('organization_id',entityId),'seguidores da organização')
        ]);
        setPosts(postRows.filter(row=>row.status!=='removed'));
        setDocuments(docRows);
        setFollowers(followerRows);
        const ids=[...new Set([...teamRows.map(row=>row.user_id),...postRows.map(row=>row.author_id)].filter(Boolean))];
        const profileRows=ids.length?await readRows(supabase.from('profiles').select('user_id,display_name,username,avatar_url').in('user_id',ids),'perfis da organização'):[];
        const profileMap={};profileRows.forEach(profile=>{profileMap[profile.user_id]=profile;});
        setMembers(teamRows.filter(row=>!row.membership_status||row.membership_status==='active').map(row=>({...row,profile:profileMap[row.user_id]||null})));
        setPosts(current=>current.map(row=>({...row,profile:profileMap[row.author_id]||null})));
      } else if(kind==='project'){
        const [memberRows,taskRows,milestoneRows,updateRows,discussionRows,attachmentRows,applicationRows,projectFollowerRows]=await Promise.all([
          readRows(supabase.from('project_members').select('*').eq('project_id',entityId),'membros do projeto'),
          readRows(supabase.from('project_tasks').select('*').eq('project_id',entityId).order('created_at',{ascending:true}),'tarefas do projeto'),
          readRows(supabase.from('project_milestones').select('*').eq('project_id',entityId).order('created_at',{ascending:true}),'marcos do projeto'),
          readRows(supabase.from('project_updates').select('*').eq('project_id',entityId).order('created_at',{ascending:false}),'atualizações do projeto'),
          readRows(supabase.from('project_comments').select('*').eq('project_id',entityId).order('created_at',{ascending:true}),'discussões do projeto'),
          readRows(supabase.from('project_attachments').select('*').eq('project_id',entityId).order('created_at',{ascending:false}),'anexos do projeto'),
          readRows(supabase.from('project_applications').select('*').eq('project_id',entityId).order('created_at',{ascending:false}),'candidaturas do projeto'),
          readRows(supabase.from('project_followers').select('user_id').eq('project_id',entityId),'seguidores do projeto')
        ]);
        setTasks(taskRows);setMilestones(milestoneRows);setAttachments(attachmentRows);setProjectFollowers(projectFollowerRows);
        const discussionIds=discussionRows.map(row=>row.id).filter(Boolean);
        const discussionStickerRows=discussionIds.length?await readRows(supabase.from('comment_sticker_attachments').select('comment_id,stickers(id,name,image_url)').eq('comment_type','project').in('comment_id',discussionIds),'stickers da discussão'):[];
        const discussionStickerMap={};discussionStickerRows.forEach(row=>{discussionStickerMap[row.comment_id]=row.stickers;});
        const ids=[...new Set([data.owner_id,...memberRows.map(row=>row.user_id),...updateRows.map(row=>row.author_id),...discussionRows.map(row=>row.author_id),...applicationRows.map(row=>row.applicant_id)].filter(Boolean))];
        const profileRows=ids.length?await readRows(supabase.from('profiles').select('user_id,display_name,username,avatar_url').in('user_id',ids),'perfis do projeto'):[];
        const profileMap={};profileRows.forEach(profile=>{profileMap[profile.user_id]=profile;});
        setMembers(memberRows.filter(row=>!row.status||row.status==='active').map(row=>({...row,profile:profileMap[row.user_id]||null})));
        setUpdates(updateRows.map(row=>({...row,profile:profileMap[row.author_id]||null})));
        setDiscussions(discussionRows.map(row=>({...row,profile:profileMap[row.author_id]||null,sticker:discussionStickerMap[row.id]||null})));
        setApplications(applicationRows.map(row=>({...row,profile:profileMap[row.applicant_id]||null})));
        setEntity({...data,ownerProfile:profileMap[data.owner_id]||null});
      } else {
        const [memberRows,communityPostRows]=await Promise.all([
          readRows(supabase.from(config.member).select('*').eq(config.fk,entityId),'membros'),
          readRows(supabase.from('posts').select('id,body,author_id,created_at,status').eq('community_id',entityId).eq('status','published').order('created_at',{ascending:false}).limit(40),'publicações da comunidade')
        ]);
        const communityPostIds=communityPostRows.map(row=>row.id).filter(Boolean);
        const [communityMediaResult,communityVideoResult]=await Promise.all([
          communityPostIds.length?readRows(supabase.from('post_media').select('post_id,media_url,media_type,position').in('post_id',communityPostIds).order('position',{ascending:true}),'imagens da comunidade'):[],
          communityPostIds.length?readRows(supabase.from('videos').select('post_id,video_url,thumbnail_url').in('post_id',communityPostIds).eq('status','published'),'vídeos da comunidade'):[]
        ]);
        const communityMediaMap={};communityMediaResult.forEach(media=>{if(!communityMediaMap[media.post_id])communityMediaMap[media.post_id]=[];communityMediaMap[media.post_id].push(media);});
        const communityVideoMap={};communityVideoResult.forEach(video=>{communityVideoMap[video.post_id]=video;});
        const ids=[...new Set([...memberRows.map(row=>row.user_id),...communityPostRows.map(row=>row.author_id)].filter(Boolean))];
        const profileRows=ids.length?await readRows(supabase.from('profiles').select('user_id,display_name,username,avatar_url').in('user_id',ids),'perfis da comunidade'):[];
        const profileMap={};profileRows.forEach(profile=>{profileMap[profile.user_id]=profile;});
        setMembers(memberRows.map(row=>({...row,profile:profileMap[row.user_id]||null})));
        setCommunityPosts(communityPostRows.map(row=>({...row,profile:profileMap[row.author_id]||null,media:communityMediaMap[row.id]||[],video:communityVideoMap[row.id]||null})));
      }
    } catch(error) {
      Alert.alert('Detalhes',error?.message||'Não foi possível carregar este conteúdo.');
      setEntity(null);
    } finally {setLoading(false);}
  };

  useEffect(()=>{if(entityId)load();},[entityId,kind]);

  const isLeader=entity?.owner_id===userId||members.some(row=>row.user_id===userId&&row.status==='active'&&['owner','admin'].includes(row.member_role));
  const isMember=kind==='organization'
    ? followers.some(row=>row.user_id===userId)
    : members.some(row=>row.user_id===userId&&(!row.status||row.status==='active'));
  const isProjectFollowing=projectFollowers.some(row=>row.user_id===userId);
  const myApplication=applications.find(row=>row.applicant_id===userId)||null;
  const dateLabel=value=>{if(!value)return '—';const date=new Date(value);return Number.isNaN(date.getTime())?'—':date.toLocaleDateString('pt-PT');};
  const profileName=profile=>profile?.display_name||profile?.username||'Membro KONECTA';
  const tabs=kind==='organization'
    ? ['Visão geral','Publicações','Documentos','Equipa']
    : kind==='project'
      ? ['Visão geral','Tarefas','Marcos','Atualizações','Discussão','Equipa','Candidaturas','Anexos']
      : ['Visão geral','Publicações','Membros'];

  const togglePrimary=async()=>{
    if(!userId)return Alert.alert('Inicia sessão','É necessário iniciar sessão para continuar.');
    if(busy)return;
    if(kind==='project'&&!isMember&&!isLeader){setActiveSection('Visão geral');return;}
    setBusy(true);
    try{
      let result;
      if(kind==='organization'){
        result=isMember
          ? await supabase.from('organization_followers').delete().match({organization_id:entityId,user_id:userId})
          : await supabase.from('organization_followers').insert({organization_id:entityId,user_id:userId,created_at:new Date().toISOString()});
      }else if(kind==='project'){
        result=await supabase.from('project_members').delete().match({project_id:entityId,user_id:userId});
      }else{
        result=isMember
          ? await supabase.from(config.member).delete().match({[config.fk]:entityId,user_id:userId})
          : await supabase.from(config.member).insert({[config.fk]:entityId,user_id:userId,joined_at:new Date().toISOString()});
      }
      if(result.error&&result.error.code!=='23505')throw result.error;
      await load();
    }catch(error){Alert.alert('Ação não concluída',error?.message||'Verifica as permissões da tua conta.');}
    finally{setBusy(false);}
  };

  const toggleProjectFollow=async()=>{
    if(!userId)return Alert.alert('Inicia sessão','É necessário iniciar sessão para continuar.');
    setBusy(true);
    try{
      const result=isProjectFollowing
        ? await supabase.from('project_followers').delete().match({project_id:entityId,user_id:userId})
        : await supabase.from('project_followers').insert({project_id:entityId,user_id:userId,created_at:new Date().toISOString()});
      if(result.error&&result.error.code!=='23505')throw result.error;
      await load();
    }catch(error){Alert.alert('Seguimento',error?.message||'Não foi possível atualizar.');}
    finally{setBusy(false);}
  };

  const createTask=async()=>{
    if(!taskTitle.trim())return Alert.alert('Tarefa','Indica o título da tarefa.');
    setBusy(true);
    const now=new Date().toISOString();
    const {error}=await supabase.from('project_tasks').insert({project_id:entityId,created_by:userId,title:taskTitle.trim(),description:'',status:'todo',priority:'medium',position:tasks.length,created_at:now,updated_at:now});
    setBusy(false);
    if(error)return Alert.alert('Tarefa',error.message);
    setTaskTitle('');load();
  };
  const toggleTask=async(task)=>{
    const next=task.status==='done'?'todo':'done';
    const {error}=await supabase.from('project_tasks').update({status:next,updated_at:new Date().toISOString()}).eq('id',task.id);
    if(error)Alert.alert('Tarefa',error.message);else setTasks(rows=>rows.map(row=>row.id===task.id?{...row,status:next}:row));
  };
  const createMilestone=async()=>{
    if(!isLeader)return Alert.alert('Marcos','Só o responsável pelo projeto pode criar marcos.');
    if(!milestoneTitle.trim())return Alert.alert('Marco','Indica o título do marco.');
    setBusy(true);const now=new Date().toISOString();
    const {error}=await supabase.from('project_milestones').insert({project_id:entityId,created_by:userId,title:milestoneTitle.trim(),description:'',due_date:null,status:'pending',position:milestones.length,created_at:now,updated_at:now});
    setBusy(false);if(error)return Alert.alert('Marco',error.message);setMilestoneTitle('');load();
  };
  const toggleMilestone=async(item)=>{
    if(!isLeader)return;
    const next=item.status==='completed'?'pending':'completed';
    const {error}=await supabase.from('project_milestones').update({status:next,updated_at:new Date().toISOString()}).eq('id',item.id);
    if(error)Alert.alert('Marco',error.message);else setMilestones(rows=>rows.map(row=>row.id===item.id?{...row,status:next}:row));
  };
  const publishUpdate=async()=>{
    if(!updateTitle.trim()||!updateBody.trim())return Alert.alert('Atualização','Preenche o título e o texto.');
    setBusy(true);const now=new Date().toISOString();
    const {error}=await supabase.from('project_updates').insert({project_id:entityId,author_id:userId,title:updateTitle.trim(),body:updateBody.trim(),created_at:now,updated_at:now});
    setBusy(false);if(error)return Alert.alert('Atualização',error.message);setUpdateTitle('');setUpdateBody('');load();
  };
  const openEntityStickerPicker=async(context)=>{
    setEntityStickerContext(context);setSelectedEntitySticker(null);setEntityStickerPickerOpen(true);
    const {data,error}=await supabase.from('sticker_packs').select('id,name,stickers(id,name,image_url,format)').eq('is_published',true).order('sort_order',{ascending:true});
    if(error){Alert.alert('Stickers',error.message);setEntityStickers([]);return;}
    setEntityStickers((data||[]).flatMap(pack=>(pack.stickers||[]).map(sticker=>({...sticker,pack_name:pack.name}))));
  };
  const addDiscussion=async()=>{
    if(!userId)return Alert.alert('Inicia sessão','É necessário iniciar sessão para participar.');
    if(!isMember&&!isLeader)return Alert.alert('Acesso reservado','A discussão é exclusiva dos membros aprovados do projeto.');
    if(!discussionBody.trim()&&!selectedEntitySticker)return Alert.alert('Discussão','Escreve uma mensagem ou escolhe um sticker.');
    setBusy(true);
    const {data,error}=await supabase.from('project_comments').insert({project_id:entityId,author_id:userId,body:discussionBody.trim()||('Sticker: '+selectedEntitySticker.name),created_at:new Date().toISOString()}).select('id').single();
    if(!error&&selectedEntitySticker){const {error:stickerError}=await supabase.from('comment_sticker_attachments').insert({comment_type:'project',comment_id:data.id,sticker_id:selectedEntitySticker.id,author_id:userId});if(stickerError)console.warn('[KONECTA project sticker]',stickerError.message);}
    setBusy(false);if(error)return Alert.alert('Discussão',error.message);setDiscussionBody('');setSelectedEntitySticker(null);load();
  };
  const applyToProject=async()=>{
    if(applicationMessage.trim().length<8)return Alert.alert('Candidatura','Escreve uma apresentação com pelo menos 8 caracteres.');
    setBusy(true);const now=new Date().toISOString();
    const {error}=await supabase.from('project_applications').insert({project_id:entityId,applicant_id:userId,message:applicationMessage.trim(),skills:[],status:'pending',created_at:now,updated_at:now});
    setBusy(false);
    if(error)return Alert.alert('Candidatura',error.code==='23505'?'Já existe uma candidatura tua para este projeto.':error.message);
    setApplicationMessage('');Alert.alert('Candidatura enviada','O responsável pelo projeto poderá analisar o teu pedido.');load();
  };
  const reviewApplication=async(application,status)=>{
    if(!isLeader)return;
    const now=new Date().toISOString();
    const {error}=await supabase.from('project_applications').update({status,reviewed_by:userId,reviewed_at:now,updated_at:now}).eq('id',application.id);
    if(error)Alert.alert('Candidatura',error.message);else load();
  };
  const publishOrganizationPost=async()=>{
    if(kind!=='organization'||!isLeader)return Alert.alert('Organização','Só o proprietário ou um administrador da organização pode publicar.');
    const body=organizationPostBody.trim();
    if(!body)return Alert.alert('Publicação','Escreve o conteúdo da publicação.');
    setBusy(true);
    const now=new Date().toISOString();
    const {error}=await supabase.from('organization_posts').insert({
      organization_id:entityId,
      author_id:userId,
      title:organizationPostTitle.trim()||entity?.name||'Publicação da organização',
      content:body,
      media:[],
      status:'review',
      post_type:'announcement',
      created_at:now
    });
    setBusy(false);
    if(error)return Alert.alert('Publicação da organização',error.message);
    setOrganizationPostTitle('');
    setOrganizationPostBody('');
    Alert.alert('Publicação enviada','A publicação foi registada para a organização.');
    await load();
  };
  const publishCommunityPost=async()=>{
    if(kind!=='community'||(!isMember&&!isLeader))return Alert.alert('Comunidade','Tens de participar na comunidade para publicar.');
    const body=communityDraft.trim();
    if(!body)return Alert.alert('Publicação','Escreve algo antes de publicar.');
    setBusy(true);
    const now=new Date().toISOString();
    const {error}=await supabase.from('posts').insert({author_id:userId,community_id:entityId,body,status:'review',visibility:'public',created_at:now,updated_at:now});
    setBusy(false);
    if(error)return Alert.alert('Publicação',error.message);
    setCommunityDraft('');
    Alert.alert('Enviado para análise','A publicação ficará visível na comunidade depois da aprovação da moderação.');
    await load();
  };
  const publishCommunityComment=async(post)=>{
    const body=communityCommentDraft.trim();
    if((!body&&!selectedEntitySticker)||!post?.id||communityCommentBusy)return;
    if(!isMember&&!isLeader)return Alert.alert('Comunidade','Participa na comunidade para comentar.');
    setCommunityCommentBusy(true);
    const {data,error}=await supabase.from('post_comments').insert({post_id:post.id,author_id:userId,body:body||('Sticker: '+selectedEntitySticker.name),status:'published'}).select('id').single();
    if(!error&&selectedEntitySticker){const {error:stickerError}=await supabase.from('comment_sticker_attachments').insert({comment_type:'post',comment_id:data.id,sticker_id:selectedEntitySticker.id,author_id:userId});if(stickerError)console.warn('[KONECTA community sticker]',stickerError.message);}
    setCommunityCommentBusy(false);
    if(error)return Alert.alert('Comentário',error.message);
    setCommunityCommentDraft('');setCommunityCommentTarget(null);setSelectedEntitySticker(null);
    Alert.alert('Comentário publicado','A tua resposta foi adicionada à publicação.');
  };
  const shareCommunityPost=async(post)=>{
    const url='https://konectaangola.online/p/'+encodeURIComponent(String(post.id));
    try{await Share.share({message:[post.body||'Publicação da comunidade KONECTA',url].join('\\n')});}
    catch(error){Alert.alert('Partilhar',error?.message||'Não foi possível partilhar.');}
  };

  const openExternal=async(url)=>{
    if(!url)return;
    try{await Linking.openURL(url);}catch(error){Alert.alert('Ligação','Não foi possível abrir esta ligação.');}
  };

  const renderProfileRow=(profile,id,role)=>{
    if(!profile)return null;
    return <Pressable key={id} onPress={()=>onOpenProfile?.(id)} style={{flexDirection:'row',alignItems:'center',paddingVertical:11,borderBottomWidth:1,borderBottomColor:C.line,gap:10}}>
      {profile.avatar_url?<Image source={{uri:profile.avatar_url}} style={{width:40,height:40,borderRadius:20,backgroundColor:C.soft}}/>:<View style={{width:40,height:40,borderRadius:20,backgroundColor:C.soft,alignItems:'center',justifyContent:'center'}}><Text style={{fontWeight:'900',color:C.blue}}>{profileName(profile).slice(0,1).toUpperCase()}</Text></View>}
      <View style={{flex:1,minWidth:0}}><Text style={s.lineTitle}>{profileName(profile)}</Text><Text style={s.lineDescription}>@{profile.username||'membro'}{role?' · '+role:''}</Text></View>
      <Text style={s.backText}>Ver</Text>
    </Pressable>;
  };

  return <ScrollView style={s.page} contentContainerStyle={s.content}>
    <Header title={kind==='community'?'Comunidade':kind==='organization'?'Organização':'Projeto'} subtitle="KONECTA" onBack={onBack}/>
    {loading?<ActivityIndicator color={C.blue} style={{marginTop:24}}/>:!entity?<Text style={s.note}>Este registo não está disponível ou não tens permissão para o consultar.</Text>:<>
      {(entity.cover_url||entity.banner_url)?<Image source={{uri:entity.cover_url||entity.banner_url}} resizeMode="cover" style={{width:'100%',height:150,borderRadius:13,backgroundColor:C.soft,marginBottom:12}}/>:null}
      <Section title={entity.name||entity.title||'Detalhes'}>
        <View style={{flexDirection:'row',alignItems:'center',gap:12,marginBottom:9}}>
          {kind==='organization'&&entity.logo_url?<Image source={{uri:entity.logo_url}} style={{width:58,height:58,borderRadius:13,backgroundColor:C.soft}}/>:null}
          <View style={{flex:1}}>
            <Text style={s.lineTitle}>{entity.name||entity.title}</Text>
            <Text style={s.lineDescription}>{[entity.category,entity.subcategory,entity.province,entity.municipality].filter(Boolean).join(' · ')||entity.status||'KONECTA'}</Text>
          </View>
        </View>
        <Text style={s.note}>{entity.description||entity.summary||'Sem descrição.'}</Text>
        {entity.mission?<Text style={s.note}>Missão: {entity.mission}</Text>:null}
        {kind==='project'&&entity.ownerProfile?<Pressable onPress={()=>onOpenProfile?.(entity.owner_id)} style={{paddingVertical:7}}><Text style={s.lineDescription}>Responsável: {profileName(entity.ownerProfile)} · Ver perfil</Text></Pressable>:null}
        <View style={{flexDirection:'row',flexWrap:'wrap',gap:16,paddingVertical:12}}>
          <View><Text style={s.lineTitle}>{kind==='organization'?(isMember?'Sim':'Não'):(isMember||isLeader?members.length:'—')}</Text><Text style={s.lineDescription}>{kind==='organization'?'Segues esta organização':'Membros ativos'}</Text></View>
          {kind==='organization'?<View><Text style={s.lineTitle}>{members.length}</Text><Text style={s.lineDescription}>Equipa</Text></View>:null}
          {kind==='project'?<><View><Text style={s.lineTitle}>{tasks.length}</Text><Text style={s.lineDescription}>Tarefas</Text></View><View><Text style={s.lineTitle}>{milestones.length}</Text><Text style={s.lineDescription}>Marcos</Text></View><View><Text style={s.lineTitle}>{updates.length}</Text><Text style={s.lineDescription}>Atualizações</Text></View></>:null}
          <View><Text style={s.lineTitle}>{dateLabel(entity.created_at)}</Text><Text style={s.lineDescription}>Criado em</Text></View>
        </View>
        <View style={{flexDirection:'row',gap:8,flexWrap:'wrap'}}>
          <Pressable style={[s.button,{flexGrow:1}]} disabled={busy||(kind==='project'&&(isLeader||(!isMember&&!!myApplication)))} onPress={togglePrimary}><Text style={s.buttonText}>{busy?'A processar…':kind==='project'?(isLeader?'Responsável':isMember?'Participas · Sair':myApplication?'Candidatura enviada':'Candidatar-me'):kind==='community'?(isMember?'Já participas · Sair':'Participar na comunidade'):(isMember?'A seguir':'Seguir organização')}</Text></Pressable>
          {kind==='project'?<Pressable style={[s.button,{flexGrow:1,backgroundColor:C.soft}]} disabled={busy} onPress={toggleProjectFollow}><Text style={[s.buttonText,{color:C.ink}]}>{isProjectFollowing?'A seguir · Deixar':'Seguir projeto'}</Text></Pressable>:null}
        </View>
        {kind==='organization'&&entity.website_url?<Pressable onPress={()=>openExternal(/^https?:\/\//i.test(entity.website_url)?entity.website_url:'https://'+entity.website_url)} style={{paddingTop:12}}><Text style={s.backText}>Visitar website</Text></Pressable>:null}
      </Section>

      {<ScrollView horizontal showsHorizontalScrollIndicator={false} style={{marginVertical:12}} contentContainerStyle={{gap:8}}>
        {tabs.map(tab=><Pressable key={tab} onPress={()=>setActiveSection(tab)} style={[s.category,activeSection===tab&&s.categoryActive]}><Text style={[s.categoryText,activeSection===tab&&{color:C.white}]}>{tab}</Text></Pressable>)}
      </ScrollView>}

      {kind==='organization'&&activeSection==='Visão geral'?<>
        <Section title="Sobre a organização"><Text style={s.note}>Categoria: {entity.category||'—'}</Text><Text style={s.note}>Subcategoria: {entity.subcategory||'Não indicada'}</Text><Text style={s.note}>Localização: {[entity.municipality,entity.province,entity.address].filter(Boolean).join(' · ')||'Não indicada'}</Text><Text style={s.note}>Verificação: {entity.verification_status==='verified'?'Verificada':'Ainda não verificada'}</Text><Text style={s.note}>Contactos: {[entity.contact_email,entity.contact_phone].filter(Boolean).join(' · ')||'Não indicados'}</Text></Section>
        <Section title="Atividade"><Text style={s.note}>{posts.length} publicações visíveis · {documents.length} documentos · {members.length} membros na equipa.</Text></Section>
      </>:null}
      {kind==='organization'&&activeSection==='Publicações'?<Section title="Publicações da organização">
        {isLeader?<View style={{gap:9,marginBottom:14}}>
          <Field label="Título (opcional)" value={organizationPostTitle} onChangeText={setOrganizationPostTitle} placeholder="Título da publicação"/>
          <Field label="Nova publicação" value={organizationPostBody} onChangeText={setOrganizationPostBody} placeholder="Comunicado, notícia ou atualização da organização…" multiline/>
          <Button title={busy?'A publicar…':'Publicar como organização'} onPress={publishOrganizationPost} disabled={busy||!organizationPostBody.trim()}/>
        </View>:null}
        {!posts.length?<Text style={s.note}>Ainda não existem publicações disponíveis.</Text>:posts.map(post=><View key={post.id} style={{paddingVertical:13,borderBottomWidth:1,borderBottomColor:C.line}}>
          <Text style={s.lineTitle}>{post.title||'Publicação'}</Text><Text style={[s.note,{marginTop:5}]}>{post.content||post.body||''}</Text>
          {post.video_url?<EntityInlineVideo uri={post.video_url}/>:null}
          {(Array.isArray(post.media)?post.media:Array.isArray(post.media_urls)?post.media_urls:[]).map((media,index)=>{const uri=media.url||media.media_url||media.secure_url;return uri&&String(media.media_type||media.type||'image').toLowerCase().includes('image')?<Image key={media.id||index} source={{uri}} resizeMode="cover" style={{width:'100%',height:220,borderRadius:10,marginTop:9,backgroundColor:C.soft}}/>:null;})}
          {(post.image_url||post.media_url)&&!post.media?.length?<Image source={{uri:post.image_url||post.media_url}} resizeMode="cover" style={{width:'100%',height:220,borderRadius:10,marginTop:9,backgroundColor:C.soft}}/>:null}
          <Text style={s.status}>{profileName(post.profile)} · {dateLabel(post.created_at)}</Text>
        </View>)}
      </Section>:null}
      {kind==='organization'&&activeSection==='Documentos'?<Section title="Biblioteca de documentos">
        {!documents.length?<Text style={s.note}>Ainda não existem documentos disponibilizados.</Text>:documents.map(doc=><Pressable key={doc.id} onPress={()=>openExternal(doc.document_url||doc.file_url)} style={s.listRow}><Text style={s.lineTitle}>{doc.title||'Documento'}</Text><Text style={s.lineDescription}>{doc.document_category||doc.category||'Documento'} · {doc.visibility||'Público'} · {dateLabel(doc.created_at)}</Text><Text style={s.backText}>Abrir ficheiro ›</Text></Pressable>)}
      </Section>:null}
      {kind==='organization'&&activeSection==='Equipa'?<Section title="Membros da organização">
        {entity.owner_id!==userId?<Text style={s.note}>A lista completa da equipa é privada. Apenas o proprietário pode consultar todos os membros.</Text>:!members.length?<Text style={s.note}>A equipa ainda não foi apresentada.</Text>:members.map(row=>renderProfileRow(row.profile,row.user_id,row.member_role||row.role||'Membro'))}
      </Section>:null}

      {kind==='project'&&activeSection==='Visão geral'?<>
        <Section title="Resumo do projeto"><Text style={s.note}>Categoria: {entity.category||'Geral'}</Text><Text style={s.note}>Subcategoria: {entity.subcategory||'Não indicada'}</Text><Text style={s.note}>Estado: {entity.status||'Ativo'}</Text><Text style={s.note}>Visibilidade: {entity.visibility||'Pública'}</Text><Text style={s.note}>Candidaturas: {isLeader?applications.length:myApplication?'Tens uma candidatura':'—'}</Text></Section>
        {!isLeader&&!isMember&&!myApplication?<Section title="Candidatar-me">
          <Field label="Apresentação" value={applicationMessage} onChangeText={setApplicationMessage} placeholder="Conta ao responsável porque queres participar… " multiline/>
          <Button title={busy?'A enviar…':'Enviar candidatura'} onPress={applyToProject} disabled={busy}/>
        </Section>:!isLeader&&!isMember&&myApplication?<Section title="Candidatura submetida"><Text style={s.note}>A tua candidatura está com o estado: {myApplication.status}. Não precisas de enviar outro pedido.</Text></Section>:null}
        {isLeader?<Section title="Gestão do projeto"><Text style={s.note}>És responsável por este projeto. Podes organizar tarefas, definir marcos, publicar atualizações e analisar candidaturas.</Text></Section>:null}
      </>:null}
      {kind==='project'&&activeSection==='Tarefas'?<Section title="Quadro de tarefas">
        {!isMember&&!isLeader?<Text style={s.note}>As tarefas são uma área interna do projeto. Envia uma candidatura e aguarda aprovação para consultares e colaborares.</Text>:<>
          <Field label="Nova tarefa" value={taskTitle} onChangeText={setTaskTitle} placeholder="Ex.: Preparar plano de execução"/>
          <Button title={busy?'A guardar…':'Adicionar tarefa'} onPress={createTask} disabled={busy||!taskTitle.trim()}/>
          {!tasks.length?<Text style={[s.note,{marginTop:12}]}>Ainda não existem tarefas.</Text>:tasks.map(task=><Pressable key={task.id} onPress={()=>toggleTask(task)} style={s.listRow}><View style={{flexDirection:'row',alignItems:'center',gap:7}}>{task.status==='done'?<CheckCircle2 size={16} color={C.success}/>:<Circle size={16} color={C.muted}/>}<Text style={s.lineTitle}>{task.title}</Text></View><Text style={s.lineDescription}>{task.status==='done'?'Concluída':'Por concluir'}{task.description?' · '+task.description:''}</Text></Pressable>)}
        </>}
      </Section>:null}
      {kind==='project'&&activeSection==='Marcos'?<Section title="Marcos e etapas">
        {!isMember&&!isLeader?<Text style={s.note}>Os marcos são internos. Envia uma candidatura e aguarda aprovação para consultar as etapas do projeto.</Text>:<>
          {isLeader?<><Field label="Novo marco" value={milestoneTitle} onChangeText={setMilestoneTitle} placeholder="Ex.: Concluir primeira etapa"/><Button title={busy?'A guardar…':'Criar marco'} onPress={createMilestone} disabled={busy||!milestoneTitle.trim()}/></>:<Text style={s.note}>Os marcos são geridos pelo responsável do projeto.</Text>}
          {!milestones.length?<Text style={[s.note,{marginTop:12}]}>Ainda não foram definidos marcos.</Text>:milestones.map(item=><Pressable key={item.id} disabled={!isLeader} onPress={()=>toggleMilestone(item)} style={s.listRow}><View style={{flexDirection:'row',alignItems:'center',gap:7}}>{item.status==='completed'?<CheckCircle2 size={16} color={C.success}/>:<Circle size={16} color={C.muted}/>}<Text style={s.lineTitle}>{item.title}</Text></View><Text style={s.lineDescription}>{item.status==='completed'?'Concluído':'Pendente'}{item.due_date?' · Prazo: '+dateLabel(item.due_date):''}</Text></Pressable>)}
        </>}
      </Section>:null}
      {kind==='project'&&activeSection==='Atualizações'?<Section title="Diário do projeto">
        {isMember||isLeader?<>
          <Field label="Título" value={updateTitle} onChangeText={setUpdateTitle} placeholder="Título da atualização"/>
          <Field label="Descrição" value={updateBody} onChangeText={setUpdateBody} placeholder="Partilha o progresso do projeto…" multiline/>
          <Button title={busy?'A publicar…':'Publicar atualização'} onPress={publishUpdate} disabled={busy||!updateTitle.trim()||!updateBody.trim()}/>
        </>:<Text style={s.note}>Só os membros aprovados podem publicar atualizações. Podes consultar as atualizações públicas abaixo.</Text>}
        {!updates.length?<Text style={[s.note,{marginTop:12}]}>Ainda não existem atualizações.</Text>:updates.map(item=><View key={item.id} style={s.listRow}><Text style={s.lineTitle}>{item.title}</Text><Text style={s.note}>{item.body}</Text><Text style={s.status}>{profileName(item.profile)} · {dateLabel(item.created_at)}</Text></View>)}
      </Section>:null}
      {kind==='project'&&activeSection==='Discussão'?<Section title="Discussão da equipa">
        {!isMember&&!isLeader?<Text style={s.note}>Esta discussão é exclusiva dos membros aprovados. Envia uma candidatura na visão geral para pedir acesso.</Text>:<>
          <Field label="Nova mensagem" value={discussionBody} onChangeText={setDiscussionBody} placeholder="Escreve uma mensagem para a equipa…" multiline/>
          {selectedEntitySticker&&entityStickerContext==='project'?<Text style={s.note}>Sticker selecionado: {selectedEntitySticker.name}</Text>:null}
          <View style={{flexDirection:'row',alignItems:'center',gap:8}}><Pressable onPress={()=>openEntityStickerPicker('project')} style={[s.button,{backgroundColor:'#EAF3FF',marginTop:0}]}><Text style={[s.buttonText,{color:C.blue}]}>☺ Stickers</Text></Pressable><View style={{flex:1}}/><Button title={busy?'A enviar…':'Enviar mensagem'} onPress={addDiscussion} disabled={busy||(!discussionBody.trim()&&!selectedEntitySticker)}/></View>
          {!discussions.length?<Text style={[s.note,{marginTop:12}]}>Ainda não existem mensagens na discussão.</Text>:discussions.map(item=><View key={item.id} style={s.listRow}><Text style={s.lineTitle}>{profileName(item.profile)}</Text><Text style={s.note}>{item.body}</Text>{item.sticker?.image_url?<Image source={{uri:item.sticker.image_url}} style={{width:100,height:100,resizeMode:'contain',marginTop:5}}/>:null}<Text style={s.status}>{dateLabel(item.created_at)}</Text></View>)}
        </>}
      </Section>:null}
      {kind==='project'&&activeSection==='Equipa'?<Section title="Membros do projeto">
        {!isMember&&!isLeader?<Text style={s.note}>A equipa é visível apenas aos membros aprovados do projeto.</Text>:!members.length?<Text style={s.note}>Ainda não existem membros disponíveis.</Text>:members.map(row=>renderProfileRow(row.profile,row.user_id,row.member_role||row.role||'Membro'))}
      </Section>:null}
      {kind==='project'&&activeSection==='Candidaturas'?<Section title="Candidaturas">
        {!isLeader?(myApplication?<View style={s.listRow}><Text style={s.lineTitle}>A tua candidatura</Text><Text style={s.lineDescription}>Estado: {myApplication.status}</Text><Text style={s.note}>{myApplication.message}</Text></View>:<Text style={s.note}>Ainda não enviaste uma candidatura. Usa a área de visão geral para te candidatares.</Text>):!applications.length?<Text style={s.note}>Ainda não existem candidaturas.</Text>:applications.map(item=><View key={item.id} style={s.listRow}>
          {renderProfileRow(item.profile,item.applicant_id,'Candidato')}
          <Text style={s.note}>{item.message}</Text><Text style={s.lineDescription}>Estado: {item.status}</Text>
          {item.status==='pending'?<View style={{flexDirection:'row',gap:10,marginTop:8}}><Pressable onPress={()=>reviewApplication(item,'accepted')}><Text style={s.backText}>Aceitar</Text></Pressable><Pressable onPress={()=>reviewApplication(item,'rejected')}><Text style={{color:C.danger,fontWeight:'800'}}>Rejeitar</Text></Pressable></View>:null}
        </View>)}
      </Section>:null}
      {kind==='project'&&activeSection==='Anexos'?<Section title="Ficheiros do projeto">
        {!attachments.length?<Text style={s.note}>Ainda não existem anexos.</Text>:attachments.map(item=><Pressable key={item.id} style={s.listRow} onPress={()=>openExternal(item.file_url)}><Text style={s.lineTitle}>Ficheiro do projeto</Text><Text style={s.lineDescription}>{dateLabel(item.created_at)}</Text><Text style={s.backText}>Abrir anexo ›</Text></Pressable>)}
      </Section>:null}

      {kind==='community'&&activeSection==='Visão geral'?<Section title="Sobre a comunidade"><Text style={s.note}>{entity.description||entity.summary||'Sem descrição.'}</Text><Text style={s.status}>{members.length} membros · {communityPosts.length} publicações recentes</Text></Section>:null}
      {kind==='community'&&activeSection==='Publicações'?<Section title="Publicações da comunidade">
        {isMember||isLeader?<><Field label="Nova publicação" value={communityDraft} onChangeText={setCommunityDraft} placeholder="Partilha uma ideia com a comunidade…" multiline/><Button title={busy?'A enviar…':'Publicar na comunidade'} onPress={publishCommunityPost} disabled={busy||!communityDraft.trim()}/></>:<Text style={s.note}>Participa na comunidade para poderes publicar e comentar.</Text>}
        {!communityPosts.length?<Text style={s.note}>Ainda não existem publicações públicas nesta comunidade.</Text>:communityPosts.map(post=><View key={post.id} style={{paddingVertical:13,borderBottomWidth:1,borderBottomColor:C.line}}>
          <Pressable onPress={()=>onOpenProfile?.(post.author_id)} style={{flexDirection:'row',alignItems:'center',gap:9,marginBottom:7}}>
            {post.profile?.avatar_url?<Image source={{uri:post.profile.avatar_url}} style={{width:32,height:32,borderRadius:16,backgroundColor:C.soft}}/>:null}
            <View style={{flex:1}}><Text style={s.lineTitle}>{profileName(post.profile)}</Text><Text style={s.lineDescription}>@{post.profile?.username||'membro'} · {dateLabel(post.created_at)}</Text></View>
          </Pressable>
          <Text style={s.note}>{post.body||''}</Text>
          {(post.media||[]).filter(media=>String(media.media_type||'').toLowerCase()==='image').map((media,index)=><Image key={media.post_id+'-'+index} source={{uri:media.media_url}} resizeMode="cover" style={{width:'100%',height:220,borderRadius:10,marginTop:9,backgroundColor:C.soft}}/>)}
          {post.video?.video_url?<EntityInlineVideo uri={post.video.video_url}/>:null}
          <View style={{flexDirection:'row',gap:18,alignItems:'center',paddingTop:10}}>
            <Pressable onPress={()=>setCommunityCommentTarget(communityCommentTarget===post.id?null:post.id)}><Text style={s.backText}>Comentar</Text></Pressable>
            <Pressable onPress={()=>shareCommunityPost(post)}><Text style={s.backText}>Partilhar</Text></Pressable>
          </View>
          {communityCommentTarget===post.id?<View style={{marginTop:9}}>{selectedEntitySticker&&entityStickerContext==='community'?<Text style={s.note}>Sticker selecionado: {selectedEntitySticker.name}</Text>:null}<View style={{flexDirection:'row',gap:8,alignItems:'center'}}><Pressable onPress={()=>openEntityStickerPicker('community')} style={[s.button,{marginTop:0,paddingHorizontal:12,backgroundColor:'#EAF3FF'}]}><Text style={[s.buttonText,{color:C.blue}]}>☺</Text></Pressable><TextInput value={communityCommentDraft} onChangeText={setCommunityCommentDraft} placeholder="Escreve um comentário…" placeholderTextColor={C.muted} style={[s.input,{flex:1,marginBottom:0}]}/><Pressable disabled={communityCommentBusy||(!communityCommentDraft.trim()&&!selectedEntitySticker)} onPress={()=>publishCommunityComment(post)} style={[s.button,{marginTop:0,paddingHorizontal:13,opacity:communityCommentBusy?.5:1}]}><Text style={s.buttonText}>Enviar</Text></Pressable></View></View>:null}
        </View>)}
      </Section>:null}
      {kind==='community'&&activeSection==='Membros'?<Section title="Membros da comunidade">
        {!members.length?<Text style={s.note}>Ainda não existem membros disponíveis.</Text>:members.map(row=>renderProfileRow(row.profile,row.user_id,row.member_role||'Membro'))}
      </Section>:null}
    </>}
          <Modal visible={entityStickerPickerOpen} transparent animationType="slide" onRequestClose={()=>setEntityStickerPickerOpen(false)}>
        <View style={{flex:1,backgroundColor:'rgba(10,20,35,.48)',justifyContent:'flex-end'}}><View style={{backgroundColor:'#fff',borderTopLeftRadius:18,borderTopRightRadius:18,padding:15,maxHeight:'70%'}}>
          <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginBottom:12}}><View><Text style={s.sectionTitle}>Loja de Stickers</Text><Text style={s.note}>Seleciona um sticker para a conversa.</Text></View><Pressable onPress={()=>setEntityStickerPickerOpen(false)}><Text style={{fontSize:23,color:C.blue}}>×</Text></Pressable></View>
          <ScrollView contentContainerStyle={{flexDirection:'row',flexWrap:'wrap',gap:8}}>{entityStickers.map(item=><Pressable key={item.id} onPress={()=>{setSelectedEntitySticker(item);setEntityStickerPickerOpen(false);}} style={{width:'30%',padding:7,borderRadius:10,borderWidth:1,borderColor:'#DCE8F7',alignItems:'center'}}><Image source={{uri:item.image_url}} style={{width:70,height:70,resizeMode:'contain'}}/><Text numberOfLines={1} style={{fontSize:10,color:'#183354',fontWeight:'800'}}>{item.name}</Text></Pressable>)}</ScrollView>
        </View></View>
      </Modal>
  </ScrollView>;
}


export function NativePolicyCenterScreen({onBack}) {
  const [query,setQuery]=useState(''),[selected,setSelected]=useState(null);
  const docs=[
    ['01','Termos de Utilização','Geral','Condições gerais, direitos e obrigações dos utilizadores da KONECTA.'],
    ['02','Política de Privacidade','Dados','Como os dados pessoais são tratados e protegidos na plataforma.'],
    ['03','Política de Cookies','Dados','Cookies e tecnologias de armazenamento local.'],
    ['04','Regras da Comunidade','Conduta','Padrões de respeito e civilidade em todas as interações.'],
    ['05','Política de Mensagens','Conduta','Privacidade nas conversas e prevenção de spam e assédio.'],
    ['06','Política de Segurança','Segurança','Proteção de credenciais e boas práticas de segurança digital.'],
    ['07','Política de Conteúdos e Publicações','Conteúdo','Diretrizes para feed, ideias, projetos e vídeos.'],
    ['08','Protecção de Menores','Segurança','Salvaguardas e proteções acrescidas para menores.'],
    ['09','Direitos de Autor','Legal','Propriedade intelectual de obras, imagens, vídeos e criações.'],
    ['10','Denúncias e Recursos','Segurança','Como denunciar conteúdos e contestar decisões de moderação.'],
    ['11','Eliminação de Conta','Dados','Procedimentos para encerrar a conta e remover dados associados.']
  ];
  const filtered=docs.filter(d=>d.join(' ').toLowerCase().includes(query.toLowerCase()));
  return <ScrollView style={s.page} contentContainerStyle={s.content}><Header title="Centro de Termos e Políticas" subtitle="Transparência, direitos e normas da KONECTA Angola" onBack={onBack}/>
    {!selected?<><Field label="Pesquisar documento" value={query} onChangeText={setQuery} placeholder="Pesquisar política, termo ou assunto…"/>{filtered.map(d=><Pressable key={d[0]} style={s.listRow} onPress={()=>setSelected(d)}><Text style={s.tag}>DOCUMENTO N.º {d[0]} · {d[2]}</Text><Text style={s.lineTitle}>{d[1]}</Text><Text style={s.note}>{d[3]}</Text><Text style={s.backText}>Ler documento completo ›</Text></Pressable>)}</>:<><Pressable onPress={()=>setSelected(null)} style={s.back}><Text style={s.backText}>‹ Voltar à lista</Text></Pressable><Section title={selected[1]}><Text style={s.tag}>DOCUMENTO OFICIAL N.º {selected[0]} · {selected[2]}</Text><Text style={s.status}>Entrada em vigor: 01 de Novembro de 2026 · Atualização: 01 de Novembro de 2026</Text><Text style={s.lineTitle}>Capítulo 1.º — Âmbito, objeto e enquadramento</Text><Text style={s.note}>O presente documento estabelece as diretrizes normativas oficiais referentes a {selected[1].toLowerCase()} no ecossistema da rede social KONECTA Angola. A utilização dos serviços pressupõe a leitura, compreensão e aceitação dos padrões aqui definidos. Este regulamento fundamenta-se nos princípios constitucionais e legais em vigor na República de Angola.</Text><Text style={s.lineTitle}>Capítulo 2.º — Direitos e deveres dos membros</Text><Text style={s.note}>Todos os utilizadores registados têm direito a um ambiente digital seguro, construtivo e livre de assédio. Cada membro deve abster-se de publicar conteúdos falsos, difamatórios, ofensivos ou de ódio e respeitar a privacidade e integridade de terceiros.</Text><Text style={s.lineTitle}>Capítulo 3.º — Normas operacionais específicas</Text><Text style={s.note}>A KONECTA aplica monitorização de conformidade, moderação automatizada e análise de denúncias. Em caso de infração podem ser aplicadas advertências, suspensão temporária ou encerramento definitivo da conta. É salvaguardado o direito de recurso junto do suporte oficial.</Text><Text style={s.lineTitle}>Capítulo 4.º — Assistência e suporte oficial</Text><Text style={s.note}>Para dúvidas, denúncias ou recursos, contacta a assistência oficial pelo WhatsApp +244 976 848 444.</Text></Section>{docs.filter(d=>d[0]!==selected[0]).slice(0,6).map(d=><Pressable key={d[0]} style={s.listRow} onPress={()=>setSelected(d)}><Text style={s.lineTitle}>{d[1]} ›</Text></Pressable>)}</>}
    <Text style={s.status}>Os documentos completos e a versão oficial estão disponíveis no Centro de Políticas da KONECTA. Para apoio: WhatsApp +244 976 848 444.</Text>
  </ScrollView>;
}


export function NativePlansScreen({ supabase, userId, onBack }) {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState('');
  const [notice, setNotice] = useState('');
  useEffect(() => {
    let active = true;
    supabase.from('subscription_plans')
      .select('id, name, description, price_amount, currency, duration_days, benefits, is_active, is_recommended')
      .eq('is_active', true).order('price_amount', { ascending: true })
      .then(({ data, error }) => {
        if (!active) return;
        if (error) setNotice(error.message || 'Não foi possível carregar os planos.');
        else setPlans(data || []);
        setLoading(false);
      });
    return () => { active = false; };
  }, [supabase]);
  const requestPlan = async (plan) => {
    if (!userId || submitting) return;
    setSubmitting(plan.id);
    setNotice('');
    const { error } = await supabase.from('subscription_requests').insert({
      user_id: userId,
      plan_id: plan.id,
      status: 'awaiting_proof',
      currency: plan.currency || 'Kz',
      created_at: new Date().toISOString()
    });
    if (error) setNotice(error.message || 'Não foi possível registar o pedido.');
    else setNotice('Pedido registado. A equipa KONECTA fará a análise e a ativação manual através do painel de administração. Não foi iniciado qualquer pagamento automático.');
    setSubmitting('');
  };
  const c = theme.colors;
  return (
    <ScrollView style={{ flex: 1, backgroundColor: c.background }} contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
        <View style={{ flex: 1 }}>
          <Text style={{ color: c.text, fontSize: 23, fontWeight: '900' }}>Planos KONECTA</Text>
          <Text style={{ color: c.muted, fontSize: 12, marginTop: 4 }}>Planos publicados e geridos pela administração.</Text>
        </View>
        <Pressable onPress={onBack} style={{ padding: 10 }}><Text style={{ color: c.primary, fontSize: 15, fontWeight: '800' }}>Voltar</Text></Pressable>
      </View>
      {loading ? <ActivityIndicator color={c.primary} style={{ marginTop: 28 }} /> : plans.length === 0 ? <Text style={{ color: c.muted, textAlign: 'center', marginTop: 28 }}>Não existem planos ativos neste momento.</Text> : plans.map(plan => (
        <View key={plan.id} style={{ backgroundColor: c.surface, borderRadius: 16, borderWidth: 1, borderColor: plan.is_recommended ? c.primary : c.border, padding: 16, marginBottom: 13 }}>
          {plan.is_recommended ? <Text style={{ color: c.primary, fontSize: 10, fontWeight: '900', letterSpacing: 1 }}>RECOMENDADO</Text> : null}
          <Text style={{ color: c.text, fontSize: 19, fontWeight: '900', marginTop: 5 }}>{plan.name}</Text>
          {plan.description ? <Text style={{ color: c.muted, fontSize: 12, lineHeight: 18, marginTop: 5 }}>{plan.description}</Text> : null}
          <Text style={{ color: c.navy, fontSize: 24, fontWeight: '900', marginTop: 13 }}>{Number(plan.price_amount || 0).toLocaleString('pt-AO')} {plan.currency || 'Kz'}<Text style={{ color: c.muted, fontSize: 11, fontWeight: '500' }}> / {plan.duration_days || 30} dias</Text></Text>
          <View style={{ marginTop: 13, gap: 8 }}>
            {(Array.isArray(plan.benefits) ? plan.benefits : []).map((benefit, index) => <View key={String(index)} style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8 }}><CheckCircle2 size={15} color={c.success}/><Text style={{ flex: 1, color: c.text, fontSize: 12, lineHeight: 17 }}>{String(benefit)}</Text></View>)}
          </View>
          <Pressable onPress={() => requestPlan(plan)} disabled={!!submitting} style={{ marginTop: 16, paddingVertical: 13, borderRadius: 10, alignItems: 'center', backgroundColor: c.primary }}>
            {submitting === plan.id ? <ActivityIndicator color={c.white} /> : <Text style={{ color: c.white, fontWeight: '900', fontSize: 12 }}>Solicitar este plano</Text>}
          </Pressable>
        </View>
      ))}
      {notice ? <View style={{ padding: 13, borderRadius: 11, backgroundColor: c.primarySoft, marginTop: 3 }}><Text style={{ color: c.text, fontSize: 12, lineHeight: 18 }}>{notice}</Text></View> : null}
      <Text style={{ color: c.muted, fontSize: 11, lineHeight: 17, marginTop: 12 }}>Os pedidos são encaminhados para análise administrativa. A ativação é manual; esta aplicação não efetua pagamentos automáticos.</Text>
    </ScrollView>
  );
}


// Perfil público nativo, sincronizado com profiles/posts/follows do Supabase.
export function NativePublicProfileScreen({ supabase, userId, profileUserId, onBack, onMessage, onShare, onOpenProfile, onOpenVideo, onOpenPost }) {
  const [profile,setProfile]=useState(null);
  const [posts,setPosts]=useState([]);
  const [postMetrics,setPostMetrics]=useState({});
  const [videos,setVideos]=useState([]);
  const [projects,setProjects]=useState([]);
  const [profileSection,setProfileSection]=useState('Publicações');
  const [stats,setStats]=useState({posts:0,followers:0,following:0,videos:0,projects:0});
  const [following,setFollowing]=useState(false);
  const [peopleMode,setPeopleMode]=useState(null);
  const [people,setPeople]=useState([]);
  const [loading,setLoading]=useState(true);
  const [busy,setBusy]=useState(false);
  const [canViewPrivateContent,setCanViewPrivateContent]=useState(true);

  const load=async()=>{
    if(!profileUserId)return;
    setLoading(true);
    try{
      const pRes=await supabase.from('profiles')
        .select('user_id,display_name,username,bio,avatar_url,cover_url,province,municipality,visibility,created_at,is_verified')
        .eq('user_id',profileUserId).maybeSingle();
      if(pRes.error)throw pRes.error;
      const currentProfile=pRes.data||null;
      setProfile(currentProfile);
      if(!currentProfile){setPosts([]);setVideos([]);setProjects([]);setStats({posts:0,followers:0,following:0,videos:0,projects:0});return;}

      const [followersRes,followingRes,followRes]=await Promise.all([
        supabase.from('follows').select('follower_id',{count:'exact',head:true}).eq('following_id',profileUserId),
        supabase.from('follows').select('following_id',{count:'exact',head:true}).eq('follower_id',profileUserId),
        userId&&userId!==profileUserId
          ?supabase.from('follows').select('follower_id').eq('follower_id',userId).eq('following_id',profileUserId).maybeSingle()
          :Promise.resolve({data:null,error:null})
      ]);
      const isFollowing=!!followRes.data;
      const canView=currentProfile.visibility!=='private'||userId===profileUserId||isFollowing;
      setFollowing(isFollowing);
      setCanViewPrivateContent(canView);
      setStats({posts:0,followers:followersRes.count||0,following:followingRes.count||0});

      if(canView){
        const [postRes,videoRes,projectRes]=await Promise.all([
          supabase.from('posts').select('id,body,author_id,created_at,status,music_track_id').eq('author_id',profileUserId).eq('status','published').order('created_at',{ascending:false}).limit(30),
          supabase.from('videos').select('id,post_id,author_id,video_url,thumbnail_url,caption,created_at,status').eq('author_id',profileUserId).eq('status','published').order('created_at',{ascending:false}).limit(50),
          supabase.from('projects').select('id,title,description,category,status,cover_url,created_at').eq('owner_id',profileUserId).order('created_at',{ascending:false}).limit(30)
        ]);
        if(postRes.error)throw postRes.error;
        const postIds=(postRes.data||[]).map(row=>row.id);
        const [mediaRes,postVideoRes,reactionsRes,commentsRes]=await Promise.all([
          postIds.length?supabase.from('post_media').select('post_id,media_url,media_type,position').in('post_id',postIds).order('position',{ascending:true}):Promise.resolve({data:[]}),
          postIds.length?supabase.from('videos').select('id,post_id,author_id,video_url,thumbnail_url,caption,created_at,status').in('post_id',postIds).eq('status','published'):Promise.resolve({data:[]}),
          postIds.length?supabase.from('post_reactions').select('post_id,user_id').in('post_id',postIds):Promise.resolve({data:[]}),
          postIds.length?supabase.from('post_comments').select('post_id').in('post_id',postIds).eq('status','published'):Promise.resolve({data:[]})
        ]);
        const mediaByPost={};(mediaRes.data||[]).forEach(media=>{if(!mediaByPost[media.post_id])mediaByPost[media.post_id]=[];mediaByPost[media.post_id].push(media);});
        const videoByPost={};(postVideoRes.data||[]).forEach(video=>videoByPost[video.post_id]=video);
        setPosts((postRes.data||[]).map(post=>({...post,media:mediaByPost[post.id]||[],video:videoByPost[post.id]||null})));
        const metrics={};postIds.forEach(id=>{metrics[id]={likes:0,comments:0,liked:false};});
        (reactionsRes.data||[]).forEach(row=>{if(metrics[row.post_id]){metrics[row.post_id].likes++;if(row.user_id===userId)metrics[row.post_id].liked=true;}});
        (commentsRes.data||[]).forEach(row=>{if(metrics[row.post_id])metrics[row.post_id].comments++;});
        setPostMetrics(metrics);
        // Reúne vídeos publicados pelo autor e vídeos ligados às publicações dele.
        // Alguns registos antigos podem ter post_id correto, mas author_id vazio/desatualizado.
        const profileVideosById=new Map();
        [...(videoRes.data||[]),...(postVideoRes.data||[])].forEach(video=>{
          if(video?.id&&video.video_url)profileVideosById.set(String(video.id),video);
        });
        const profileVideos=[...profileVideosById.values()].sort((a,b)=>new Date(b.created_at||0)-new Date(a.created_at||0));
        setVideos(profileVideos);
        setProfileSection(profileVideos.length ? 'Vídeos' : 'Publicações');
        setProjects(projectRes.error?[]:projectRes.data||[]);
        setStats(s=>({...s,posts:postRes.data?.length||0,videos:profileVideos.length,projects:projectRes.data?.length||0}));
      }else{
        setPosts([]);setVideos([]);setProjects([]);
      }
    }catch(e){Alert.alert('Perfil',e.message||'Não foi possível carregar este perfil.');}
    finally{setLoading(false);}
  };
  useEffect(()=>{load();},[profileUserId,userId]);

  const toggleFollow=async()=>{
    if(!userId)return Alert.alert('Seguir','Inicia sessão para seguir este membro.');
    if(!profileUserId||userId===profileUserId||busy)return;
    const previous=following;
    setFollowing(!previous);setBusy(true);
    const result=previous
      ? await supabase.from('follows').delete().match({follower_id:userId,following_id:profileUserId})
      : await supabase.from('follows').insert({follower_id:userId,following_id:profileUserId});
    setBusy(false);
    if(result.error&&result.error.code!=='23505'){setFollowing(previous);Alert.alert('Seguir',result.error.message);}
    else setStats(s=>({...s,followers:Math.max(0,s.followers+(previous?-1:1))}));
  };

  const toggleProfilePostLike=async(postId)=>{
    if(!userId)return Alert.alert('Gostos','Inicia sessão para gostar desta publicação.');
    const current=postMetrics[postId]||{likes:0,comments:0,liked:false};
    const result=current.liked
      ?await supabase.from('post_reactions').delete().match({post_id:postId,user_id:userId})
      :await supabase.from('post_reactions').insert({post_id:postId,user_id:userId,reaction:'like'});
    if(result.error)return Alert.alert('Gostos',result.error.message);
    setPostMetrics(map=>({...map,[postId]:{...current,likes:Math.max(0,current.likes+(current.liked?-1:1)),liked:!current.liked}}));
  };

  const showPeople=async(mode)=>{
    setPeopleMode(mode);
    const field=mode==='followers'?'follower_id':'following_id';
    const {data,error}=await supabase.from('follows').select(field).eq(mode==='followers'?'following_id':'follower_id',profileUserId).limit(100);
    if(error){Alert.alert('Rede',error.message);setPeople([]);return;}
    const ids=(data||[]).map(row=>row[field]).filter(Boolean);
    if(!ids.length){setPeople([]);return;}
    const result=await supabase.from('profiles').select('user_id,display_name,username,avatar_url').in('user_id',ids);
    setPeople(result.data||[]);
  };

  return <ScrollView style={s.page} contentContainerStyle={s.content}>
    <Header title="Perfil" subtitle="KONECTA" onBack={onBack}/>
    {loading?<ActivityIndicator color={C.blue} style={{marginTop:24}}/>:!profile?<Text style={s.note}>Este perfil não está disponível.</Text>:<>
      {profile.cover_url?<Image source={{uri:profile.cover_url}} style={{width:'100%',height:142,borderRadius:18,backgroundColor:C.soft,marginBottom:12}}/>:null}
      <View style={{flexDirection:'row',alignItems:'center',gap:13,marginBottom:14,padding:13,borderRadius:18,backgroundColor:C.primarySoft}}>
        <View style={{width:88,height:88,borderRadius:44,borderWidth:2.5,borderColor:C.blue,padding:2,alignItems:'center',justifyContent:'center',backgroundColor:C.white}}>
          {profile.avatar_url?<Image source={{uri:profile.avatar_url}} style={{width:78,height:78,borderRadius:39,backgroundColor:C.soft}}/>:<View style={{width:78,height:78,borderRadius:39,backgroundColor:C.white,alignItems:'center',justifyContent:'center'}}><Text style={{fontSize:28,fontWeight:'900',color:C.blue}}>{(profile.display_name||profile.username||'K').slice(0,1).toUpperCase()}</Text></View>}
        </View>
        <View style={{flex:1,minWidth:0}}><View style={{flexDirection:'row',alignItems:'center',gap:5,flexWrap:'wrap'}}><Text style={[s.lineTitle,{fontSize:17}]}>{profile.display_name||profile.username||'Membro KONECTA'}</Text>{profile.is_verified===true?<VerifiedBadge size={18}/>:null}</View><Text style={s.lineDescription}>@{profile.username||'membro'}</Text><Text style={s.lineDescription}>{[profile.municipality,profile.province].filter(Boolean).join(' · ')}</Text></View>
      </View>
      {profile.bio?<Text style={s.note}>{profile.bio}</Text>:null}
      <View style={{flexDirection:'row',justifyContent:'space-around',paddingVertical:14,borderTopWidth:1,borderBottomWidth:1,borderColor:C.line,marginVertical:10,backgroundColor:C.white}}>
        <View style={{alignItems:'center'}}><Text style={s.lineTitle}>{stats.posts}</Text><Text style={s.lineDescription}>Publicações</Text></View>
        <Pressable onPress={()=>showPeople('followers')} style={{alignItems:'center'}}><Text style={s.lineTitle}>{stats.followers}</Text><Text style={s.lineDescription}>Seguidores</Text></Pressable>
        <Pressable onPress={()=>showPeople('following')} style={{alignItems:'center'}}><Text style={s.lineTitle}>{stats.following}</Text><Text style={s.lineDescription}>A seguir</Text></Pressable>
      </View>
      {userId!==profileUserId?<View style={{flexDirection:'row',gap:9,marginBottom:14}}>
        <Pressable disabled={busy} onPress={toggleFollow} style={[s.button,{flex:1,marginTop:0}]}><Text style={s.buttonText}>{busy?'A atualizar…':following?'A seguir':'Seguir'}</Text></Pressable>
        <Pressable onPress={onMessage} style={[s.button,{flex:1,marginTop:0,backgroundColor:C.soft}]}><Text style={[s.buttonText,{color:C.ink}]}>Mensagem</Text></Pressable>
        <Pressable onPress={onShare} style={[s.button,{marginTop:0,paddingHorizontal:14}]}><Share2 size={18} color={C.white}/></Pressable>
      </View>:null}
      {peopleMode?<Section title={peopleMode==='followers'?'Seguidores':'A seguir'}>
        <Pressable onPress={()=>setPeopleMode(null)} style={[s.back,{flexDirection:'row',alignItems:'center',gap:3}]}><ChevronLeft size={17} color={C.blue}/><Text style={s.backText}>Voltar às publicações</Text></Pressable>
        {!people.length?<Text style={s.note}>Não há membros para mostrar.</Text>:people.map(person=><Pressable key={person.user_id} style={s.listRow} onPress={()=>{setPeopleMode(null);onOpenProfile?.(person.user_id);}}>
          {person.avatar_url?<Image source={{uri:person.avatar_url}} style={{width:38,height:38,borderRadius:19,backgroundColor:C.soft}}/>:<View style={{width:38,height:38,borderRadius:19,backgroundColor:C.soft,alignItems:'center',justifyContent:'center'}}><Text style={s.backText}>K</Text></View>}
          <View style={{flex:1,marginLeft:10}}><Text style={s.lineTitle}>{person.display_name||person.username||'Membro KONECTA'}</Text><Text style={s.lineDescription}>@{person.username||'membro'}</Text></View>
          <Text style={s.backText}>Ver</Text>
        </Pressable>)}
      </Section>:<Section title="Conteúdos">
        {!canViewPrivateContent?<Text style={s.note}>Este perfil é privado. Segue este membro para veres os conteúdos.</Text>:<>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:8,paddingVertical:9}}>
            {['Publicações','Vídeos','Projetos'].map(label=><Pressable key={label} onPress={()=>setProfileSection(label)} style={[s.category,profileSection===label&&s.categoryActive]}><Text style={[s.categoryText,profileSection===label&&{color:C.white}]}>{label}</Text></Pressable>)}
          </ScrollView>
          {profileSection==='Publicações'?(posts.length?posts.map(post=><View key={post.id} style={{paddingVertical:13,borderBottomWidth:1,borderBottomColor:C.line}}>
            {!!post.body&&<ProfileLinkText style={{fontSize:14,color:C.ink,lineHeight:21,marginBottom:8}}>{post.body}</ProfileLinkText>}
            {post.media?.map((media,index)=>media.media_type==='image'?<Image key={media.post_id+'-'+index} source={{uri:media.media_url}} resizeMode="cover" style={{width:'100%',height:230,borderRadius:10,marginBottom:7,backgroundColor:C.soft}}/>:null)}
            {post.video?.video_url?<Pressable onPress={()=>onOpenVideo?.({...post.video,author_id:profileUserId,caption:post.body})} style={{height:190,borderRadius:10,backgroundColor:'#071d49',alignItems:'center',justifyContent:'center',marginBottom:7}}>{post.video.thumbnail_url?<Image source={{uri:post.video.thumbnail_url}} style={{position:'absolute',width:'100%',height:'100%',borderRadius:10}}/>:null}<Play size={34} color={C.white} fill={C.white}/></Pressable>:null}
            <Text style={s.status}>{post.created_at?new Date(post.created_at).toLocaleString('pt-PT'):''}</Text>
            <View style={{flexDirection:'row',alignItems:'center',gap:22,marginTop:10}}>
              <Pressable onPress={()=>toggleProfilePostLike(post.id)} style={{flexDirection:'row',alignItems:'center',gap:6}}>
                <Heart size={18} color={postMetrics[post.id]?.liked?C.danger:C.muted} fill={postMetrics[post.id]?.liked?C.danger:'none'}/>
                <Text style={s.lineDescription}>{postMetrics[post.id]?.likes||0} Gostos</Text>
              </Pressable>
              <Pressable onPress={()=>onOpenPost?.(post)} style={{flexDirection:'row',alignItems:'center',gap:6}}>
                <MessageCircle size={17} color={C.muted}/>
                <Text style={s.lineDescription}>{postMetrics[post.id]?.comments||0} Comentários · Responder</Text>
              </Pressable>
            </View>
          </View>):<Text style={s.note}>Ainda não existem publicações.</Text>):null}
          {profileSection==='Vídeos'?(videos.length?<View style={{flexDirection:'row',flexWrap:'wrap',gap:7,paddingTop:8}}>
            {videos.map(video=><Pressable key={video.id} onPress={()=>onOpenVideo?.({...video,author_id:profileUserId,author:profile})} style={{width:'31.8%',aspectRatio:0.72,borderRadius:12,overflow:'hidden',backgroundColor:C.blue,alignItems:'center',justifyContent:'center'}}>
              {video.thumbnail_url?<Image source={{uri:video.thumbnail_url}} resizeMode="cover" style={{position:'absolute',width:'100%',height:'100%'}}/>:null}
              <View style={{width:34,height:34,borderRadius:17,backgroundColor:'rgba(0,0,0,0.45)',alignItems:'center',justifyContent:'center'}}><Play size={17} color={C.white} fill={C.white}/></View>
              <Text numberOfLines={2} style={{position:'absolute',left:6,right:6,bottom:6,color:C.white,fontSize:10,fontWeight:'800',textShadowColor:'#000',textShadowRadius:4}}>{video.caption||'Vídeo'}</Text>
            </Pressable>)}
          </View>:<Text style={s.note}>Ainda não existem vídeos.</Text>):null}
          {profileSection==='Projetos'?(projects.length?projects.map(project=><View key={project.id} style={s.listRow}>{project.cover_url?<Image source={{uri:project.cover_url}} style={{width:'100%',height:110,borderRadius:10,marginBottom:8}}/>:null}<Text style={s.lineTitle}>{project.title}</Text><Text style={s.lineDescription}>{project.category||'Projeto'} · {project.status||'Ativo'}</Text>{project.description?<Text style={s.note}>{project.description}</Text>:null}</View>):<Text style={s.note}>Ainda não existem projetos.</Text>):null}
        </>}
      </Section>}
    </>}
  </ScrollView>;
}
