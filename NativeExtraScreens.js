import React, { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { theme } from './src/theme/theme';
import { Text, TextInput } from './src/components/native/NativeTypography';
import { NATIVE_LANGUAGES } from './src/i18n/nativeI18n';
import { updateNativePreferences, setNativeAppLanguage, triggerNativeHaptic } from './src/settings/nativePreferences';
import { ActivityIndicator, Alert, DeviceEventEmitter, Dimensions, Image, Linking, Modal, Pressable, ScrollView, Share, StyleSheet, Switch, View } from 'react-native';
import { VideoView, useVideoPlayer } from 'expo-video';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import KonectaIcon from './NativeIcon';
export { NativePublicProfileScreen } from './src/features/profile/NativePublicProfileScreen';

const ChevronLeft = props => <KonectaIcon name="back" {...props} />;
const Play = props => <KonectaIcon name="play" {...props} />;
const Heart = props => <KonectaIcon name="heart" {...props} />;
const MessageCircle = props => <KonectaIcon name="messages" {...props} />;
const Bell = props => <KonectaIcon name="notifications" {...props} />;
const ChevronRight = props => <KonectaIcon name="forward" {...props} />;
const Share2 = props => <KonectaIcon name="share" {...props} />;
const CheckCircle2 = props => <KonectaIcon name="verified" {...props} />;
const Circle = props => <KonectaIcon name="circle" {...props} />;

let C = { ...theme.colors, blue:theme.colors.primary, ink:theme.colors.text, line:theme.colors.border, soft:theme.colors.surfaceSoft };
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
    <Switch value={!!value} onValueChange={next=>{triggerNativeHaptic();onValueChange?.(next);}} disabled={disabled} trackColor={{false:C.primarySoft,true:C.primary}} thumbColor={value ? C.blue : C.white}/>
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
  const [notificationPrefs,setNotificationPrefs] = useState({likes:true,comments:true,follows:true,friend_requests:true,messages:true,community_updates:true,event_updates:true,friend_suggestions:true});
  const [deletionRequest,setDeletionRequest] = useState(null);
  const [localPrefs,setLocalPrefs] = useState({quiet_hours:false,quiet_start:'22:00',quiet_end:'07:00',vibration:true,autoplay_videos:true});
  const [blockedUsers,setBlockedUsers] = useState([]);
  const [blockedLoading,setBlockedLoading] = useState(false);
  const [showAdvanced,setShowAdvanced] = useState(false);
  const localKey='konecta:settings:v1:'+userId;
  useEffect(() => { let alive=true; (async()=>{
    try {
      const [a,b,p,n,local] = await Promise.all([
        supabase.from('user_settings').select('language,timezone,email_notifications,push_notifications,privacy_settings').eq('user_id',userId).maybeSingle(),
        supabase.from('profiles').select('visibility').eq('user_id',userId).maybeSingle(),
        supabase.from('profiles').select('display_name,username,bio').eq('user_id',userId).maybeSingle(),
        supabase.from('notification_preferences').select('likes,comments,follows,friend_requests,messages,community_updates,event_updates,friend_suggestions').eq('user_id',userId).maybeSingle(),
        AsyncStorage.getItem(localKey)
      ]);
      if(!alive)return;
      const failed=[a,b,p,n].find(result=>result.error);
      if(failed) throw failed.error;
      if(a.data){setSettings(v=>({...v,...a.data}));if(a.data.language)setNativeAppLanguage(a.data.language);}
      if(b.data?.visibility)setVisibility(b.data.visibility);
      if(p.data)setProfile({display_name:p.data.display_name||'',username:p.data.username||'',bio:p.data.bio||''});
      if(n.data)setNotificationPrefs(v=>({...v,...n.data}));
      supabase.from('account_deletion_requests').select('id,status,requested_at').eq('user_id',userId).eq('status','pending').order('requested_at',{ascending:false}).limit(1).maybeSingle().then(({data})=>{if(alive&&data)setDeletionRequest(data);}).catch(()=>{});
      if(local){try{const parsed=JSON.parse(local);delete parsed.theme;setLocalPrefs(v=>({...v,...parsed}));updateNativePreferences(parsed);await AsyncStorage.setItem(localKey,JSON.stringify(parsed));}catch{}}else if(a.data?.privacy_settings?.device_preferences){const parsed={...a.data.privacy_settings.device_preferences};delete parsed.theme;setLocalPrefs(v=>({...v,...parsed}));updateNativePreferences(parsed);}
    } catch(error) {
      if(alive) Alert.alert('Configurações','Não foi possível carregar todas as preferências. Verifica a ligação e tenta novamente.');
    } finally { if(alive)setLoading(false); }
  })(); return ()=>{alive=false;}; },[supabase,userId]);
  const saveSettings = async (patch) => {
    if(saving)return false;
    const previous=settings; const next={...settings,...patch}; setSettings(next); setSaving(true);
    try {
      const {error}=await supabase.from('user_settings').upsert({user_id:userId,...next,updated_at:new Date().toISOString()},{onConflict:'user_id'});
      if(error)throw error; if(patch.language){setNativeAppLanguage(patch.language);await AsyncStorage.setItem('konecta:language',patch.language);} return true;
    } catch(error) {
      setSettings(previous); Alert.alert('Não foi possível guardar','As preferências não foram gravadas. '+(error?.message||'Tenta novamente.')); return false;
    } finally {setSaving(false);}
  };
  const saveVisibility = async value => {
    if(saving)return; const previous=visibility; setVisibility(value); setSaving(true);
    try {const {error}=await supabase.from('profiles').update({visibility:value,updated_at:new Date().toISOString()}).eq('user_id',userId); if(error)throw error;}
    catch(error){setVisibility(previous);Alert.alert('Privacidade','Não foi possível guardar esta alteração. '+(error?.message||'Tenta novamente.'));}
    finally{setSaving(false);}
  };
  const saveProfile = async () => {
    const display_name=profile.display_name.trim(), username=profile.username.trim().replace(/^@/,'').toLowerCase();
    if(!display_name)return Alert.alert('Perfil','Indica o teu nome.');
    if(username&&!/^[a-z0-9._]{3,30}$/.test(username))return Alert.alert('Perfil','O nome de utilizador deve ter 3 a 30 caracteres: letras, números, ponto ou underscore.');
    setSaving(true);
    try {const {error}=await supabase.from('profiles').update({display_name,username:username||null,bio:profile.bio.trim()||null,updated_at:new Date().toISOString()}).eq('user_id',userId);if(error)throw error;
      setProfile({display_name,username,bio:profile.bio.trim()});Alert.alert('Perfil','As informações do perfil foram atualizadas.');
    }catch(error){Alert.alert('Perfil','Não foi possível guardar: '+(error?.message||'tenta novamente.'));}
    finally{setSaving(false);}
  };
  const saveNotification = async (key,value) => {
    const previous=notificationPrefs; const next={...previous,[key]:value}; setNotificationPrefs(next); setSaving(true);
    try {const {error}=await supabase.from('notification_preferences').upsert({user_id:userId,...next,updated_at:new Date().toISOString()},{onConflict:'user_id'});if(error)throw error;}
    catch(error){setNotificationPrefs(previous);Alert.alert('Notificações','Não foi possível guardar esta preferência. '+(error?.message||''));}
    finally{setSaving(false);}
  };
  const saveLocal = async patch => {
    const next={...localPrefs,...patch};delete next.theme;setLocalPrefs(next);updateNativePreferences(next);
    try {
      await AsyncStorage.setItem(localKey,JSON.stringify(next));
      const {data:current,error:readError}=await supabase.from('user_settings').select('privacy_settings').eq('user_id',userId).maybeSingle();
      if(readError)throw readError;
      const privacy={...(current?.privacy_settings||{}),device_preferences:next};
      const {error}=await supabase.from('user_settings').upsert({user_id:userId,privacy_settings:privacy,updated_at:new Date().toISOString()},{onConflict:'user_id'});
      if(error)throw error;
    } catch(error) {
      Alert.alert('Preferências','A preferência continua guardada neste telemóvel, mas não foi possível sincronizá-la com o servidor. '+(error?.message||''));
    }
  };
  const changePassword = async () => {
    if(password.length<8)return Alert.alert('Segurança','A nova palavra-passe deve ter pelo menos 8 caracteres.');
    setPasswordBusy(true);
    try{const {error}=await supabase.auth.updateUser({password});if(error)throw error;setPassword('');Alert.alert('Segurança','Palavra-passe atualizada com sucesso.');}
    catch(error){Alert.alert('Segurança',error?.message||'Não foi possível atualizar a palavra-passe.');}
    finally{setPasswordBusy(false);}
  };
  const loadBlocked = async () => {
    setBlockedLoading(true);
    try {const {data,error}=await supabase.from('user_blocks').select('blocked_id,created_at').eq('blocker_id',userId);if(error)throw error;setBlockedUsers(data||[]);}
    catch(error){Alert.alert('Bloqueios','Não foi possível carregar a lista de bloqueados. '+(error?.message||''));}
    finally{setBlockedLoading(false);}
  };
  const unblockUser = async blockedId => {
    try {const {error}=await supabase.from('user_blocks').delete().eq('blocker_id',userId).eq('blocked_id',blockedId);if(error)throw error;setBlockedUsers(items=>items.filter(item=>item.blocked_id!==blockedId));}
    catch(error){Alert.alert('Bloqueios','Não foi possível desbloquear este utilizador. '+(error?.message||''));}
  };
  const requestAccountDeletion = () => {
    if(deletionRequest)return Alert.alert('Pedido já registado','Já existe um pedido de eliminação pendente. A equipa KONECTA terá de o validar antes de qualquer ação.');
    Alert.alert('Confirmar pedido de eliminação','Isto não elimina a conta imediatamente. Vai criar um pedido pendente para validação pela equipa KONECTA.',[
      {text:'Cancelar',style:'cancel'},
      {text:'Enviar pedido',style:'destructive',onPress:async()=>{
        try{const {data,error}=await supabase.from('account_deletion_requests').insert({user_id:userId,reason:'Pedido iniciado nas definições da aplicação.',status:'pending'}).select('id,status,requested_at').single();if(error)throw error;setDeletionRequest(data);Alert.alert('Pedido enviado','O teu pedido foi registado e aguarda validação. A conta continua ativa até à conclusão do processo.');}
        catch(error){Alert.alert('Pedido não enviado','Não foi possível registar o pedido. '+(error?.message||'Contacta o suporte KONECTA.'));}
      }}
    ]);
  };
  const exportSettings = async () => {
    try {
      const payload={exported_at:new Date().toISOString(),account:{email:email||null,user_id:userId},profile,settings,privacy:{visibility},notification_preferences:notificationPrefs,device_preferences:localPrefs};
      await Share.share({title:'Dados e preferências KONECTA',message:JSON.stringify(payload,null,2)});
    } catch(error){Alert.alert('Exportação','Não foi possível preparar o ficheiro de preferências.');}
  };
  const requestAccountHelp = () => Alert.alert('Gestão da conta','Para solicitar a eliminação da conta ou uma cópia integral dos teus dados, contacta o suporte KONECTA. A eliminação não é executada sem validação de identidade.',[{text:'Cancelar',style:'cancel'},{text:'Abrir suporte',onPress:()=>Linking.openURL('https://wa.me/244976848444').catch(()=>Alert.alert('Suporte','Não foi possível abrir o WhatsApp.'))}]);
  return <ScrollView style={s.page} contentContainerStyle={s.content}>
    <Header title="Centro de Controlo" subtitle="A tua conta, privacidade e experiência KONECTA." onBack={onBack}/>
    {loading?<ActivityIndicator color={C.blue}/>:<>
      <Section title="Perfil e identidade">
        <Field label="Nome de exibição" value={profile.display_name} onChangeText={v=>setProfile(p=>({...p,display_name:v}))} placeholder="O teu nome"/>
        <Field label="Nome de utilizador" value={profile.username} onChangeText={v=>setProfile(p=>({...p,username:v}))} placeholder="nome.utilizador"/>
        <Field label="Biografia" value={profile.bio} onChangeText={v=>setProfile(p=>({...p,bio:v}))} placeholder="Conta um pouco sobre ti" multiline/>
        <Text style={s.note}>A fotografia e a capa continuam disponíveis na edição do Perfil.</Text>
        <Button title={saving?'A guardar…':'Guardar perfil'} onPress={saveProfile} disabled={saving}/>
      </Section>
      <Section title="Conta e acesso">
        <Text style={s.lineTitle}>Email de acesso</Text><Text style={s.note}>{email||'Email não disponível'}</Text>
        <Text style={[s.note,{marginTop:8}]}>O endereço é gerido pelo serviço de autenticação da KONECTA. Para o alterar, será necessária uma confirmação por email.</Text>
        <Button title="Exportar resumo dos meus dados" onPress={exportSettings}/>
      </Section>
      <Section title="Privacidade e descoberta">
        <Line label="Perfil público" description="Permite que outras pessoas encontrem e consultem o teu perfil." value={visibility==='public'} onValueChange={v=>saveVisibility(v?'public':'private')} disabled={saving}/>
        <Text style={s.note}>A opção de perfil privado depende das regras de acesso e visibilidade aplicadas às publicações.</Text>
        <Button title="Consultar utilizadores bloqueados" onPress={()=>{setShowAdvanced(v=>!v);if(!showAdvanced)loadBlocked();}} disabled={blockedLoading}/>
        {showAdvanced&&<>{blockedLoading?<ActivityIndicator color={C.blue}/>:blockedUsers.length?blockedUsers.map(item=><View key={item.blocked_id} style={[s.listRow,{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:10}]}><View style={{flex:1}}><Text style={s.lineTitle}>Utilizador bloqueado</Text><Text style={s.note}>{item.blocked_id}</Text></View><Pressable accessibilityRole="button" accessibilityLabel="Desbloquear utilizador" onPress={()=>Alert.alert('Desbloquear utilizador','Esta pessoa poderá voltar a encontrar-te e interagir contigo, conforme a tua privacidade.',[{text:'Cancelar',style:'cancel'},{text:'Desbloquear',onPress:()=>unblockUser(item.blocked_id)}])} style={{paddingHorizontal:12,paddingVertical:9,borderRadius:9,backgroundColor:C.primarySoft}}><Text style={{color:C.blue,fontWeight:'800',fontSize:12}}>Desbloquear</Text></Pressable></View>):<Text style={s.note}>Não foram encontrados bloqueios ou a lista não está disponível.</Text>}</>}
      </Section>
      <Section title="Notificações">
        <Line label="Notificações push" description="Recebe alertas neste telemóvel." value={settings.push_notifications} onValueChange={async v=>{if(onPushToggle){const ok=await onPushToggle(v);if(!ok)return;}await saveSettings({push_notifications:v});}} disabled={saving}/>
        <Line label="Notificações por email" description="Recebe comunicados importantes por email." value={settings.email_notifications} onValueChange={v=>saveSettings({email_notifications:v})} disabled={saving}/>
        <Line label="Gostos" value={notificationPrefs.likes} onValueChange={v=>saveNotification('likes',v)} disabled={saving}/>
        <Line label="Comentários" value={notificationPrefs.comments} onValueChange={v=>saveNotification('comments',v)} disabled={saving}/>
        <Line label="Novos seguidores" value={notificationPrefs.follows} onValueChange={v=>saveNotification('follows',v)} disabled={saving}/>
        <Line label="Pedidos de amizade" value={notificationPrefs.friend_requests} onValueChange={v=>saveNotification('friend_requests',v)} disabled={saving}/>
        <Line label="Mensagens" value={notificationPrefs.messages} onValueChange={v=>saveNotification('messages',v)} disabled={saving}/>
        <Line label="Comunidades" value={notificationPrefs.community_updates} onValueChange={v=>saveNotification('community_updates',v)} disabled={saving}/>
        <Line label="Eventos e oportunidades" value={notificationPrefs.event_updates} onValueChange={v=>saveNotification('event_updates',v)} disabled={saving}/>
        <Line label="Sugestões de amizade" description="Controla os avisos de sugestões personalizadas." value={notificationPrefs.friend_suggestions} onValueChange={v=>saveNotification('friend_suggestions',v)} disabled={saving}/>
      </Section>
      <Section title="Experiência neste dispositivo">
        <Line label="Horário silencioso" description={'Silencia notificações push e alertas entre '+localPrefs.quiet_start+' e '+localPrefs.quiet_end+', inclusive quando a aplicação está fechada.'} value={localPrefs.quiet_hours} onValueChange={v=>saveLocal({quiet_hours:v})}/>
        <View style={s.categoryRow}>
          {[{start:'20:00',end:'06:00',label:'20:00 – 06:00'},{start:'22:00',end:'07:00',label:'22:00 – 07:00'},{start:'23:00',end:'08:00',label:'23:00 – 08:00'}].map(slot=>{
            const selected=localPrefs.quiet_start===slot.start&&localPrefs.quiet_end===slot.end;
            return <Pressable key={slot.start} onPress={()=>saveLocal({quiet_start:slot.start,quiet_end:slot.end})} style={[s.category,selected&&s.categoryActive]}><Text style={[s.categoryText,selected&&{color:C.white}]}>{slot.label}</Text></Pressable>;
          })}
        </View>
        <Line label="Vibração" value={localPrefs.vibration} onValueChange={v=>saveLocal({vibration:v})}/>
        <Line label="Reprodução automática de vídeos" value={localPrefs.autoplay_videos} onValueChange={v=>saveLocal({autoplay_videos:v})}/>
      </Section>
      <Section title="Idioma e região">
        <Text style={s.lineTitle}>Idioma</Text>
        <View style={s.categoryRow}>{NATIVE_LANGUAGES.map(item=><Pressable key={item.code} onPress={()=>saveSettings({language:item.code})} style={[s.category,settings.language===item.code&&s.categoryActive]}><Text style={[s.categoryText,settings.language===item.code&&{color:C.white}]}>{item.nativeLabel}</Text></Pressable>)}</View>
        <Text style={s.lineTitle}>Fuso horário</Text>
        <Text style={s.note}>África/Luanda (UTC+1)</Text>
        <Text style={s.note}>A interface traduz os controlos e textos nativos cobertos pelo dicionário. Conteúdos escritos por membros e algumas áreas podem permanecer no idioma original.</Text>
      </Section>
      <Section title="Segurança">
        <Field label="Nova palavra-passe" value={password} onChangeText={setPassword} placeholder="Mínimo de 8 caracteres"/>
        <Button title={passwordBusy?'A atualizar…':'Atualizar palavra-passe'} onPress={changePassword} disabled={passwordBusy||!password}/>
        <Button title="Terminar sessão em todos os dispositivos" onPress={()=>Alert.alert('Terminar sessões','Isto vai terminar a tua sessão em todos os dispositivos.',[{text:'Cancelar',style:'cancel'},{text:'Continuar',style:'destructive',onPress:async()=>{const {error}=await supabase.auth.signOut({scope:'global'});if(error)Alert.alert('Segurança',error.message);else onSignOut?.();}}])}/>
        <Text style={s.note}>A autenticação de dois fatores só será apresentada como disponível quando estiver configurada no projeto Supabase Auth.</Text>
      </Section>
      <Section title="Dados e encerramento da conta">
        <Text style={s.note}>A exportação acima contém o resumo das preferências e dados básicos disponíveis neste ecrã; não é uma cópia integral de publicações, mensagens ou ficheiros.</Text>
        {deletionRequest&&<Text style={s.note}>Pedido de eliminação registado · estado: {deletionRequest.status}. A conta permanece ativa até à validação.</Text>}
        <Button title={deletionRequest?'Pedido de eliminação pendente':'Solicitar eliminação da conta'} onPress={requestAccountDeletion} disabled={!!deletionRequest}/>
        <Button title="Solicitar cópia integral dos dados" onPress={requestAccountHelp}/>
      </Section>
      <Section title="Ajuda e sessão">
        <Text style={s.note}>Precisas de ajuda? Contacta a equipa KONECTA pelo suporte oficial.</Text>
        <Pressable onPress={onSignOut} style={[s.button,{backgroundColor:C.dangerSoft,marginTop:12}]}><Text style={[s.buttonText,{color:C.danger}]}>Terminar sessão neste dispositivo</Text></Pressable>
      </Section>
      <Text style={s.status}>{saving?'A guardar alterações…':'As preferências disponíveis foram carregadas.'}</Text>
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
      <View style={{width:44,height:44,borderRadius:22,backgroundColor:item.read_at?C.soft:C.primarySoft,alignItems:'center',justifyContent:'center',overflow:'hidden',borderWidth:item.actor_avatar_url?2:0,borderColor:C.blue}}>{item.actor_avatar_url?<Image source={{uri:item.actor_avatar_url}} style={{width:40,height:40,borderRadius:20}}/>:String(item.notification_type||'').toLowerCase().includes('like')?<Heart size={18} color={C.blue}/>:String(item.notification_type||'').toLowerCase().includes('comment')?<MessageCircle size={18} color={C.blue}/>:<Bell size={18} color={C.blue}/>}</View>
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

const createExtraStyles = () => StyleSheet.create({
  page:{flex:1,backgroundColor:C.surface},content:{paddingHorizontal:18,paddingTop:8,paddingBottom:36},
  header:{paddingBottom:18,borderBottomWidth:1,borderBottomColor:C.line,marginBottom:18},
  back:{alignSelf:'flex-start',paddingVertical:8,paddingRight:16},backText:{color:C.blue,fontWeight:'800',fontSize:14},
  title:{fontSize:25,fontWeight:'900',color:C.ink,letterSpacing:-.5},subtitle:{fontSize:13,color:C.muted,marginTop:5,lineHeight:19},
  section:{paddingVertical:15,borderBottomWidth:1,borderBottomColor:C.line},sectionTitle:{fontSize:16,fontWeight:'900',color:C.ink,marginBottom:12},
  line:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',paddingVertical:11,gap:14},
  lineCopy:{flex:1},lineTitle:{fontSize:14,fontWeight:'800',color:C.ink},lineDescription:{fontSize:12,color:C.muted,marginTop:3,lineHeight:17},
  field:{marginBottom:12},fieldLabel:{fontSize:12,fontWeight:'800',color:C.ink,marginBottom:6},input:{borderWidth:1,borderColor:C.line,borderRadius:10,padding:12,color:C.ink,fontSize:14,backgroundColor:C.surface},
  multiline:{minHeight:96,textAlignVertical:'top'},button:{backgroundColor:C.blue,borderRadius:10,padding:14,alignItems:'center',marginTop:4},buttonText:{color:C.white,fontSize:14,fontWeight:'900'},
  note:{fontSize:13,color:C.muted,lineHeight:20,marginBottom:6},status:{fontSize:12,color:C.muted,paddingTop:14},
  listRow:{paddingVertical:12,borderBottomWidth:1,borderBottomColor:C.line},highlight:{paddingVertical:16,borderBottomWidth:1,borderBottomColor:C.line},highlightCard:{backgroundColor:C.surface,borderRadius:16,padding:13,marginBottom:14,borderWidth:1,borderColor:C.line},highlightMeta:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginBottom:8},highlightPriority:{fontSize:9,fontWeight:'900',color:C.blue,letterSpacing:1},highlightImage:{width:'100%',aspectRatio:16/9,borderRadius:12,marginBottom:10,backgroundColor:C.soft},highlightPlaceholder:{width:'100%',aspectRatio:16/9,borderRadius:12,marginBottom:10,backgroundColor:C.soft,alignItems:'center',justifyContent:'center'},highlightPlaceholderText:{fontSize:14,fontWeight:'800',color:C.blue},highlightOpen:{fontSize:12,fontWeight:'900',color:C.blue,marginTop:8},highlightActions:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:8,borderTopWidth:1,borderTopColor:C.line,marginTop:12,paddingTop:12},highlightAction:{flexDirection:'row',alignItems:'center',gap:5,paddingVertical:5},highlightActionText:{fontSize:11,fontWeight:'800',color:C.muted},highlightCategory:{paddingHorizontal:13,paddingVertical:9,borderRadius:22,backgroundColor:C.soft},highlightCategoryActive:{backgroundColor:C.blue},tag:{fontSize:10,fontWeight:'900',color:C.blue,letterSpacing:1,marginBottom:6},
  categoryRow:{flexDirection:'row',gap:7,flexWrap:'wrap',marginBottom:10},category:{paddingHorizontal:12,paddingVertical:8,borderRadius:18,backgroundColor:C.soft},categoryActive:{backgroundColor:C.blue},categoryText:{fontSize:11,fontWeight:'800',color:C.muted}
});
let s = createExtraStyles();

// Native detail views for entities already exposed by the KONECTA web app.
// These views use the same public tables and field contracts used by src/lib/d1Client.ts.
export function NativeEntityDetailScreen({supabase,kind,entityId,userId,onBack,onOpenProfile,onOpenEntity,onOpenCommunityViva,onOpenEmployment}) {
  const [entity,setEntity]=useState(null);
  const [members,setMembers]=useState([]);
  const [followers,setFollowers]=useState([]);
  const [projectFollowers,setProjectFollowers]=useState([]);
  const [posts,setPosts]=useState([]);
  const [postMetrics,setPostMetrics]=useState({});
  const [communityPosts,setCommunityPosts]=useState([]);
  const [communityEvents,setCommunityEvents]=useState([]);
  const [pendingCommunityPosts,setPendingCommunityPosts]=useState([]);
  const [communityFeedFilter,setCommunityFeedFilter]=useState('Publicações');
  const [organizationResponses,setOrganizationResponses]=useState([]);
  const [communityResponses,setCommunityResponses]=useState([]);
  const [eventResponses,setEventResponses]=useState([]);
  const [ideaResponses,setIdeaResponses]=useState([]);
  const [ideaVotes,setIdeaVotes]=useState([]);
  const [ideaAttachments,setIdeaAttachments]=useState([]);
  const [entityResponseDraft,setEntityResponseDraft]=useState('');
  const [entityResponseTarget,setEntityResponseTarget]=useState(null);
  const [entityResponseBusy,setEntityResponseBusy]=useState(false);
  const [documents,setDocuments]=useState([]);
  const [employmentJobs,setEmploymentJobs]=useState([]);
  const [tasks,setTasks]=useState([]);
  const [milestones,setMilestones]=useState([]);
  const [updates,setUpdates]=useState([]);
  const [discussions,setDiscussions]=useState([]);
  const [attachments,setAttachments]=useState([]);
  const [applications,setApplications]=useState([]);
  const [loading,setLoading]=useState(true);
  const [busy,setBusy]=useState(false);
  const [visibilityBusy,setVisibilityBusy]=useState(false);
  const [activeSection,setActiveSection]=useState('Visão geral');
  const [taskTitle,setTaskTitle]=useState('');
  const [milestoneTitle,setMilestoneTitle]=useState('');
  const [updateTitle,setUpdateTitle]=useState('');
  const [updateBody,setUpdateBody]=useState('');
  const [discussionBody,setDiscussionBody]=useState('');
  const [applicationMessage,setApplicationMessage]=useState('');
  const [communityDraft,setCommunityDraft]=useState('');
  const [communityComposerMode,setCommunityComposerMode]=useState('Normal');  const [organizationPostTitle,setOrganizationPostTitle]=useState('');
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
    project:{table:'projects',member:'project_members',fk:'project_id',action:'Participar no projeto'},
    event:{table:'events',member:'event_attendees',fk:'event_id',action:'Participar no evento'},
    workshop:{table:'events',member:'event_attendees',fk:'event_id',action:'Inscrever-me no workshop'},
    idea:{table:'ideas',member:'idea_collaborators',fk:'idea_id',action:'Colaborar na ideia'}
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
        const orgPostIds=postRows.map(row=>row.id).filter(Boolean);
        const responseRows=orgPostIds.length?await readRows(supabase.from('organization_post_comments').select('id,organization_post_id,author_id,parent_comment_id,body,created_at,status').in('organization_post_id',orgPostIds).eq('status','published').order('created_at',{ascending:true}).limit(300),'respostas da organização'):[];
        setPosts(postRows.filter(row=>row.status!=='removed'));
        setDocuments(docRows);
        const jobRows=await readRows(supabase.from('employment_jobs').select('id,title,description,location,work_mode,employment_type,positions,salary_min,salary_max,application_deadline,status,created_at').eq('organization_id',entityId).eq('status','published').order('created_at',{ascending:false}).limit(50),'vagas da organização');
        setEmploymentJobs(jobRows);
        setFollowers(followerRows);
        const ids=[...new Set([...teamRows.map(row=>row.user_id),...postRows.map(row=>row.author_id),...responseRows.map(row=>row.author_id)].filter(Boolean))];
        const profileRows=ids.length?await readRows(supabase.from('profiles').select('user_id,display_name,username,avatar_url').in('user_id',ids),'perfis da organização'):[];
        const profileMap={};profileRows.forEach(profile=>{profileMap[profile.user_id]=profile;});
        setMembers(teamRows.filter(row=>!row.membership_status||row.membership_status==='active').map(row=>({...row,profile:profileMap[row.user_id]||null})));
        setPosts(current=>current.map(row=>({...row,profile:profileMap[row.author_id]||null})));
        setOrganizationResponses(responseRows.map(row=>({...row,profile:profileMap[row.author_id]||null})));
        setCommunityResponses([]);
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
      } else if(kind==='event'||kind==='workshop'){
        const [attendeeRows,commentRows]=await Promise.all([
          readRows(supabase.from('event_attendees').select('event_id,user_id,response,responded_at').eq('event_id',entityId),'participantes do evento'),
          readRows(supabase.from('event_comments').select('id,event_id,author_id,parent_comment_id,body,created_at,status').eq('event_id',entityId).eq('status','published').order('created_at',{ascending:true}).limit(300),'discussão do evento')
        ]);
        const ids=[...new Set([data.organizer_id,...attendeeRows.map(row=>row.user_id),...commentRows.map(row=>row.author_id)].filter(Boolean))];
        const profileRows=ids.length?await readRows(supabase.from('profiles').select('user_id,display_name,username,avatar_url').in('user_id',ids),'perfis do evento'):[];
        const profileMap={};profileRows.forEach(profile=>{profileMap[profile.user_id]=profile;});
        setMembers(attendeeRows.filter(row=>row.response==='going').map(row=>({...row,status:'active',profile:profileMap[row.user_id]||null})));
        setEventResponses(commentRows.map(row=>({...row,profile:profileMap[row.author_id]||null})));
        setOrganizationResponses([]);setCommunityResponses([]);setIdeaResponses([]);
        setEntity({...data,owner_id:data.organizer_id,ownerProfile:profileMap[data.organizer_id]||null});
      } else if(kind==='idea'){
        const [collaboratorRows,commentRows,voteRows,attachmentRows]=await Promise.all([
          readRows(supabase.from('idea_collaborators').select('idea_id,user_id,collaborator_role,status,joined_at').eq('idea_id',entityId).eq('status','active'),'colaboradores da ideia'),
          readRows(supabase.from('idea_comments').select('id,idea_id,author_id,parent_comment_id,body,created_at').eq('idea_id',entityId).order('created_at',{ascending:true}).limit(300),'discussão da ideia'),
          readRows(supabase.from('idea_votes').select('idea_id,user_id,vote,created_at').eq('idea_id',entityId),'votações da ideia'),
          readRows(supabase.from('idea_attachments').select('id,idea_id,uploaded_by,file_url,file_name,mime_type,file_size,created_at').eq('idea_id',entityId).order('created_at',{ascending:false}),'anexos da ideia')
        ]);
        const ids=[...new Set([data.author_id,...collaboratorRows.map(row=>row.user_id),...commentRows.map(row=>row.author_id)].filter(Boolean))];
        const profileRows=ids.length?await readRows(supabase.from('profiles').select('user_id,display_name,username,avatar_url').in('user_id',ids),'perfis da ideia'):[];
        const profileMap={};profileRows.forEach(profile=>{profileMap[profile.user_id]=profile;});
        setMembers(collaboratorRows.map(row=>({...row,profile:profileMap[row.user_id]||null})));
        setDiscussions(commentRows.map(row=>({...row,profile:profileMap[row.author_id]||null})));
        setIdeaVotes(voteRows);setIdeaAttachments(attachmentRows);
        setIdeaResponses(commentRows.map(row=>({...row,profile:profileMap[row.author_id]||null})));
        setEntity({...data,owner_id:data.author_id,ownerProfile:profileMap[data.author_id]||null});
        setOrganizationResponses([]);setCommunityResponses([]);setEventResponses([]);
      } else {
        const [memberRows,communityPostRows,eventRows,pendingRows]=await Promise.all([
          readRows(supabase.from(config.member).select('*').eq(config.fk,entityId),'membros'),
          readRows(supabase.from('posts').select('id,body,author_id,created_at,status,is_anonymous').eq('community_id',entityId).eq('status','published').order('created_at',{ascending:false}).limit(60),'publicações da comunidade'),
          readRows(supabase.from('events').select('id,title,event_type,starts_at,venue,cover_photo_url,status').eq('community_id',entityId).neq('status','cancelled').order('starts_at',{ascending:true}).limit(30),'eventos da comunidade'),
          isLeader?readRows(supabase.from('posts').select('id,body,author_id,created_at').eq('community_id',entityId).eq('status','review').order('created_at',{ascending:false}).limit(50),'publicações pendentes'):Promise.resolve([])
        ]);
        const communityPostIds=communityPostRows.map(row=>row.id).filter(Boolean);
        const [communityMediaResult,communityVideoResult,communityResponseRows]=await Promise.all([
          communityPostIds.length?readRows(supabase.from('post_media').select('post_id,media_url,media_type,position').in('post_id',communityPostIds).order('position',{ascending:true}),'imagens da comunidade'):[],
          communityPostIds.length?readRows(supabase.from('videos').select('post_id,video_url,thumbnail_url').in('post_id',communityPostIds).eq('status','published'),'vídeos da comunidade'):[],
          communityPostIds.length?readRows(supabase.from('post_comments').select('id,post_id,author_id,parent_comment_id,body,created_at,status').in('post_id',communityPostIds).eq('status','published').order('created_at',{ascending:true}).limit(300),'respostas da comunidade'):[]
        ]);
        const communityMediaMap={};communityMediaResult.forEach(media=>{if(!communityMediaMap[media.post_id])communityMediaMap[media.post_id]=[];communityMediaMap[media.post_id].push(media);});
        const communityVideoMap={};communityVideoResult.forEach(video=>{communityVideoMap[video.post_id]=video;});
        const ids=[...new Set([...memberRows.map(row=>row.user_id),...communityPostRows.map(row=>row.author_id),...communityResponseRows.map(row=>row.author_id)].filter(Boolean))];
        const profileRows=ids.length?await readRows(supabase.from('profiles').select('user_id,display_name,username,avatar_url').in('user_id',ids),'perfis da comunidade'):[];
        const profileMap={};profileRows.forEach(profile=>{profileMap[profile.user_id]=profile;});
        setMembers(memberRows.map(row=>({...row,profile:profileMap[row.user_id]||null})));
        setCommunityEvents(eventRows);
        setPendingCommunityPosts(pendingRows);
        setCommunityPosts(communityPostRows.map(row=>({...row,profile:profileMap[row.author_id]||null,media:communityMediaMap[row.id]||[],video:communityVideoMap[row.id]||null})));
        setCommunityResponses(communityResponseRows.map(row=>({...row,profile:profileMap[row.author_id]||null})));
        setOrganizationResponses([]);
      }
    } catch(error) {
      Alert.alert('Detalhes',error?.message||'Não foi possível carregar este conteúdo.');
      setEntity(null);
    } finally {setLoading(false);}
  };

  useEffect(()=>{if(entityId){setActiveSection(kind==='community'?'Feed':'Visão geral');setEntityResponseTarget(null);setEntityResponseDraft('');setOrganizationResponses([]);setCommunityResponses([]);setEventResponses([]);setIdeaResponses([]);load();}},[entityId,kind]);

  const isLeader=entity?.owner_id===userId||entity?.organizer_id===userId||entity?.author_id===userId||members.some(row=>row.user_id===userId&&(row.status==='active'||row.membership_status==='active'||(!row.status&&!row.membership_status))&&['owner','admin','manager','moderator'].includes(row.member_role||row.membership_role));
  const isMember=kind==='organization'
    ? followers.some(row=>row.user_id===userId)
    : members.some(row=>row.user_id===userId&&(!row.status||row.status==='active')&&(kind!=='event'&&kind!=='workshop'||row.response==='going'));
  const isProjectFollowing=projectFollowers.some(row=>row.user_id===userId);
  const myApplication=applications.find(row=>row.applicant_id===userId)||null;
  const dateLabel=value=>{if(!value)return '—';const date=new Date(value);return Number.isNaN(date.getTime())?'—':date.toLocaleDateString('pt-PT');};
  const profileName=profile=>profile?.display_name||profile?.username||'Membro KONECTA';
  const tabs=(kind==='event'||kind==='workshop')
    ? ['Visão geral','Discussão','Respostas','Participantes','Agenda','Definições']
    : kind==='idea'
      ? ['Visão geral','Discussão','Respostas','Votações','Colaboradores','Anexos','Definições']
      : kind==='organization'
        ? ['Visão geral','Feed','Empregos','Respostas','Documentos','Equipa','Definições']
        : kind==='project'
          ? ['Visão geral','Feed','Tarefas','Marcos','Discussão','Respostas','Equipa','Candidaturas','Anexos','Definições']
          : ['Visão geral','Feed','Respostas','Membros','Definições'];
  const entityVisibilityOptions=(kind==='event'||kind==='workshop')
    ? [{value:'public',label:'Público'},{value:'followers',label:'Seguidores'},{value:'community',label:'Comunidade'},{value:'private',label:'Privado'}]
    : [{value:'public',label:'Público'},{value:'private',label:'Privado'}];
  const updateEntityVisibility=async(value)=>{
    if(!isLeader||visibilityBusy)return;
    if(value==='community'&&!entity?.community_id)return Alert.alert('Visibilidade','Associa este evento a uma comunidade antes de escolher esta opção.');
    setVisibilityBusy(true);
    const {data,error}=await supabase.from(config.table).update({visibility:value,updated_at:new Date().toISOString()}).eq('id',entityId).select('id,visibility').maybeSingle();
    setVisibilityBusy(false);
    if(error)return Alert.alert('Definições',error.message||'Não foi possível guardar a visibilidade.');
    if(data)setEntity(current=>({...current,visibility:data.visibility}));
    Alert.alert('Definições','A visibilidade foi atualizada.');
  };
  const toggleIdeaVoting=async()=>{
    if(!isLeader||visibilityBusy)return;
    setVisibilityBusy(true);
    const next=!entity.voting_enabled;
    const {error}=await supabase.from('ideas').update({voting_enabled:next,updated_at:new Date().toISOString()}).eq('id',entityId);
    setVisibilityBusy(false);
    if(error)return Alert.alert('Votação',error.message||'Não foi possível alterar a votação.');
    setEntity(current=>({...current,voting_enabled:next}));
  };

  const togglePrimary=async()=>{
    if(!userId)return Alert.alert('Inicia sessão','É necessário iniciar sessão para continuar.');
    if(busy)return;
    if(kind==='project'&&!isMember&&!isLeader){setActiveSection('Visão geral');return;}
    setBusy(true);
    try{
      let result;
      if(kind==='event'||kind==='workshop'){
        if(!isMember&&entity?.status==='cancelled')throw new Error('Este evento foi cancelado.');
        if(!isMember&&entity?.capacity&&members.length>=Number(entity.capacity))throw new Error('Este evento já atingiu a capacidade.');
        result=isMember
          ? await supabase.from('event_attendees').delete().match({event_id:entityId,user_id:userId})
          : await supabase.from('event_attendees').upsert({event_id:entityId,user_id:userId,response:'going',responded_at:new Date().toISOString()},{onConflict:'event_id,user_id'});
      }else if(kind==='idea'){
        result=isMember
          ? await supabase.from('idea_collaborators').delete().match({idea_id:entityId,user_id:userId})
          : await supabase.from('idea_collaborators').upsert({idea_id:entityId,user_id:userId,collaborator_role:'contributor',status:'active',joined_at:new Date().toISOString()},{onConflict:'idea_id,user_id'});
      }else if(kind==='organization'){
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

  const toggleIdeaVote=async()=>{
    if(!userId)return Alert.alert('Votação','Inicia sessão para votar.');
    if(!entity?.voting_enabled)return Alert.alert('Votação','A votação está encerrada nesta ideia.');
    const current=ideaVotes.find(row=>row.user_id===userId);
    const result=current?.vote==='up'
      ? await supabase.from('idea_votes').delete().match({idea_id:entityId,user_id:userId})
      : await supabase.from('idea_votes').upsert({idea_id:entityId,user_id:userId,vote:'up',updated_at:new Date().toISOString()},{onConflict:'idea_id,user_id'});
    if(result.error)return Alert.alert('Votação',result.error.message);
    await load();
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
    const {error}=await supabase.from('posts').insert({author_id:userId,community_id:entityId,body,status:'review',visibility:'public',is_anonymous:communityComposerMode==='Anónimo',created_at:now,updated_at:now});
    setBusy(false);
    if(error)return Alert.alert('Publicação',error.message);
    setCommunityDraft('');setCommunityComposerMode('Normal');
    Alert.alert('Enviado para análise','A publicação ficará visível na comunidade depois da aprovação da moderação.');
    await load();
  };
  const approveCommunityPost=async(post)=>{
    if(!isLeader||!post?.id)return;
    const {error}=await supabase.from('posts').update({status:'published',updated_at:new Date().toISOString()}).eq('id',post.id).eq('community_id',entityId);
    if(error)return Alert.alert('Moderação',error.message||'Não foi possível aprovar a publicação.');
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

  const openPostResponses=(scope,postId,context)=>{
    setEntityResponseTarget({scope,postId,parentCommentId:null,context:context||'Publicação'});
    setEntityResponseDraft('');
    setActiveSection('Respostas');
  };
  const openReplyToResponse=(scope,postId,response)=>{
    setEntityResponseTarget({scope,postId,parentCommentId:response.id,context:'Resposta a '+profileName(response.profile)});
    setEntityResponseDraft('@'+profileName(response.profile)+' ');
  };
  const sendEntityResponse=async()=>{
    const body=entityResponseDraft.trim();
    const target=entityResponseTarget;
    if(!body||!target||entityResponseBusy)return;
    if(!userId)return Alert.alert('Respostas','Inicia sessão para responder.');
    if(target.scope==='community'&&!isMember&&!isLeader)return Alert.alert('Comunidade','Participa na comunidade para responder.');
    if(target.scope==='project'&&!isMember&&!isLeader)return Alert.alert('Projeto','Só os membros do projeto podem responder nesta discussão.');
    setEntityResponseBusy(true);
    try{
      const tableMap={organization:'organization_post_comments',community:'post_comments',event:'event_comments',idea:'idea_comments',project:'project_comments'};
      const fkMap={organization:'organization_post_id',community:'post_id',event:'event_id',idea:'idea_id',project:'project_id'};
      const table=tableMap[target.scope];
      if(!table)throw new Error('Tipo de conversa não suportado.');
      const payload={[fkMap[target.scope]]:target.postId,author_id:userId,parent_comment_id:target.parentCommentId||null,body,...(['organization','community','event'].includes(target.scope)?{status:'published'}:{})};
      const {error}=await supabase.from(table).insert(payload);
      if(error)throw error;
      setEntityResponseDraft('');
      setEntityResponseTarget(null);
      await load();
      Alert.alert('Resposta enviada','A tua resposta já está no feed.');
    }catch(error){Alert.alert('Resposta',error?.message||'Não foi possível enviar a resposta.');}
    finally{setEntityResponseBusy(false);}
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

  const entityTitle=kind==='community'?'Comunidade':kind==='organization'?'Organização':kind==='project'?'Projeto':kind==='idea'?'Ideia':kind==='workshop'?'Workshop':'Evento';
  const feedViewportHeight=Math.max(420,Dimensions.get('window').height-250);
  return <ScrollView style={s.page} contentContainerStyle={kind==='community'?{paddingBottom:34}:s.content}>
    {kind==='community'&&entity?<View style={{height:54,backgroundColor:C.surface,flexDirection:'row',alignItems:'center',paddingHorizontal:16,borderBottomWidth:1,borderBottomColor:'#E5E7EB'}}><Pressable onPress={onBack} style={{width:42}}><ChevronLeft size={25} color="#111111"/></Pressable><Text numberOfLines={1} style={{flex:1,textAlign:'center',fontSize:17,fontWeight:'900',color:C.ink}}>{entity.name}</Text><Pressable onPress={()=>setActiveSection('Definições')} style={{width:42,alignItems:'center'}}><Text style={{fontSize:24,fontWeight:'900',color:'#111111'}}>•••</Text></Pressable><Pressable onPress={()=>setCommunityFeedFilter('Pesquisar')} style={{width:32,alignItems:'flex-end'}}><Text style={{fontSize:23,color:'#111111'}}>⌕</Text></Pressable></View>:<Header title={entityTitle} subtitle="KONECTA" onBack={onBack}/>}
    {loading?<ActivityIndicator color={C.blue} style={{marginTop:24}}/>:!entity?<Text style={s.note}>Este registo não está disponível ou não tens permissão para o consultar.</Text>:<>
      {kind==='community'?<>
        <Image source={{uri:entity.cover_url||entity.banner_url||entity.cover_photo_url||entity.avatar_url||'https://konectaangola.online/og-image.png'}} resizeMode="cover" style={{width:'100%',height:190,backgroundColor:'#DCE5EF'}}/>
        <View style={{paddingHorizontal:18,paddingTop:17,paddingBottom:14,backgroundColor:C.surface}}>
          <Text style={{fontSize:27,fontWeight:'900',color:C.ink}}>{entity.name||'Comunidade'}</Text>
          <Text style={{fontSize:15,color:'#6B7280',marginTop:4}}>{entity.visibility==='private'?'🔒 Grupo privado':'🌐 Grupo público'} · <Text style={{fontWeight:'900',color:C.ink}}>{members.length.toLocaleString('pt-AO')}</Text> membros</Text>
          <View style={{flexDirection:'row',alignItems:'center',marginTop:15}}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{flex:1}} contentContainerStyle={{alignItems:'center',paddingRight:8}}>{members.slice(0,7).map((member,index)=><Pressable key={member.user_id||index} onPress={()=>onOpenProfile?.(member.user_id)} style={{width:47,height:47,borderRadius:24,borderWidth:2,borderColor:'#FFFFFF',marginLeft:index?-7:0,backgroundColor:'#E5E7EB',alignItems:'center',justifyContent:'center',overflow:'hidden'}}>{member.profile?.avatar_url?<Image source={{uri:member.profile.avatar_url}} style={{width:'100%',height:'100%'}}/>:<Text style={{fontWeight:'900',color:C.blue}}>{profileName(member.profile).slice(0,1).toUpperCase()}</Text>}</Pressable>)}{members.length>7?<View style={{width:43,height:43,borderRadius:22,backgroundColor:'#6B7280',alignItems:'center',justifyContent:'center',marginLeft:-5}}><Text style={{color:'#FFFFFF',fontWeight:'900'}}>+{members.length-7}</Text></View>:null}</ScrollView>
            <Pressable onPress={()=>Share.share({message:'Junta-te à comunidade '+(entity.name||'KONECTA')+': https://konectaangola.online/comunidades/'+encodeURIComponent(entity.slug||entity.id)}).catch(()=>Alert.alert('Convite','Não foi possível abrir a partilha.'))} style={{backgroundColor:'#0866FF',borderRadius:13,paddingHorizontal:17,paddingVertical:13,flexDirection:'row',alignItems:'center',gap:7}}><Text style={{fontSize:16,color:'#FFFFFF',fontWeight:'900'}}>{isMember?'Convidar':'＋ Convidar'}</Text></Pressable>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:10,paddingTop:16}}>{['Vídeos','Fotos','Eventos'].map(label=><Pressable key={label} onPress={()=>{setCommunityFeedFilter(label);setActiveSection(label==='Eventos'?'Eventos':'Feed');}} style={{paddingHorizontal:18,paddingVertical:12,borderRadius:24,backgroundColor:communityFeedFilter===label?'#DCE2E8':'#E5E7EB'}}><Text style={{fontSize:15,color:C.ink,fontWeight:'600'}}>{label}</Text></Pressable>)}</ScrollView>
          <Pressable
            onPress={onOpenCommunityViva}
            accessibilityRole="button"
            accessibilityLabel="Abrir Comunidade Viva: radar, missões, talentos, assembleia, impacto e recursos"
            style={{ marginTop: 16, minHeight: 86, borderRadius: 17, padding: 14, backgroundColor: '#EAF3FF', borderWidth: 1, borderColor: '#C9DDF7', flexDirection: 'row', alignItems: 'center', gap: 12 }}
          >
            <View style={{ width: 48, height: 48, borderRadius: 15, backgroundColor: '#0866F0', alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ color: '#FFFFFF', fontSize: 25, fontWeight: '900' }}>✦</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ color: '#12315A', fontSize: 16, fontWeight: '900' }}>Comunidade Viva</Text>
              <Text style={{ color: '#486581', fontSize: 12, lineHeight: 17, marginTop: 3 }}>Necessidades, missões, talentos, votações e impacto comunitário.</Text>
            </View>
            <View style={{ paddingHorizontal: 12, paddingVertical: 10, borderRadius: 12, backgroundColor: '#0866F0' }}>
              <Text style={{ color: '#FFFFFF', fontSize: 12, fontWeight: '900' }}>Abrir ›</Text>
            </View>
          </Pressable>
        </View>
      </>:<>
      {kind==='organization'?(
        <View style={{backgroundColor:'#FFFFFF',borderRadius:20,overflow:'hidden',borderWidth:1,borderColor:'#E4EAF2',marginBottom:14}}>
          <View style={{height:154,backgroundColor:'#0A66F0'}}>
            {(entity.cover_url||entity.banner_url||entity.cover_photo_url)?<Image source={{uri:entity.cover_url||entity.banner_url||entity.cover_photo_url}} resizeMode="cover" style={{width:'100%',height:'100%'}}/>:<View style={{flex:1,justifyContent:'flex-end',padding:17}}><Text style={{fontSize:10,fontWeight:'900',letterSpacing:2,color:'#DCEBFF'}}>KONECTA · ORGANIZAÇÕES</Text><Text style={{fontSize:23,fontWeight:'900',color:'#FFFFFF',marginTop:6}}>Presença institucional</Text></View>}
          </View>
          <View style={{padding:16}}>
            <View style={{flexDirection:'row',alignItems:'flex-end',gap:12,marginTop:-48,marginBottom:13}}>
              <View style={{width:82,height:82,borderRadius:22,borderWidth:4,borderColor:'#FFFFFF',backgroundColor:'#EAF2FF',overflow:'hidden',alignItems:'center',justifyContent:'center'}}>
                {entity.logo_url?<Image source={{uri:entity.logo_url}} style={{width:'100%',height:'100%'}}/>:<Text style={{fontSize:32,fontWeight:'900',color:'#0A66F0'}}>{(entity.name||'O').slice(0,1).toUpperCase()}</Text>}
              </View>
              <View style={{flex:1,paddingBottom:4}}>
                <Text style={{fontSize:10,fontWeight:'900',color:'#0A66F0',letterSpacing:1}}>{entity.category||'ORGANIZAÇÃO'}</Text>
                <Text style={{fontSize:21,fontWeight:'900',color:'#172033'}}>{entity.name||'Organização'}</Text>
                <Text style={{fontSize:12,color:'#66758A',marginTop:3}}>{[entity.province,entity.municipality].filter(Boolean).join(' · ')||'Angola'}</Text>
              </View>
              {(entity.verification_status==='verified'||entity.verified)?<View style={{paddingHorizontal:9,paddingVertical:6,borderRadius:20,backgroundColor:'#EAF2FF'}}><Text style={{fontSize:10,fontWeight:'900',color:'#0A66F0'}}>✓ Verificada</Text></View>:null}
            </View>
            <Text style={{fontSize:14,lineHeight:21,color:'#526176'}}>{entity.description||entity.summary||'Esta organização ainda não adicionou uma descrição.'}</Text>
            {entity.mission?<View style={{marginTop:12,padding:12,borderRadius:13,backgroundColor:'#F4F7FB'}}><Text style={{fontSize:10,fontWeight:'900',letterSpacing:1,color:'#0A66F0'}}>MISSÃO</Text><Text style={{fontSize:13,lineHeight:19,color:'#526176',marginTop:5}}>{entity.mission}</Text></View>:null}
            <View style={{flexDirection:'row',gap:10,marginTop:16,paddingVertical:13,borderTopWidth:1,borderBottomWidth:1,borderColor:'#EDF1F6'}}>
              <View style={{flex:1}}><Text style={{fontSize:19,fontWeight:'900',color:'#172033'}}>{followers.length}</Text><Text style={{fontSize:11,color:'#778499'}}>Seguidores</Text></View>
              <View style={{flex:1}}><Text style={{fontSize:19,fontWeight:'900',color:'#172033'}}>{members.length}</Text><Text style={{fontSize:11,color:'#778499'}}>Equipa</Text></View>
              <View style={{flex:1}}><Text style={{fontSize:19,fontWeight:'900',color:'#172033'}}>{employmentJobs.length}</Text><Text style={{fontSize:11,color:'#778499'}}>Vagas abertas</Text></View>
            </View>
            <View style={{flexDirection:'row',gap:9,marginTop:14}}>
              <Pressable accessibilityRole="button" onPress={togglePrimary} disabled={busy} style={{flex:1,minHeight:45,borderRadius:13,backgroundColor:'#0A66F0',alignItems:'center',justifyContent:'center',paddingHorizontal:10}}><Text style={{fontSize:12,fontWeight:'900',color:'#FFFFFF'}}>{busy?'A processar…':isMember?'A seguir · Deixar de seguir':'＋ Seguir organização'}</Text></Pressable>
              {isLeader?<Pressable accessibilityRole="button" onPress={()=>setActiveSection('Definições')} style={{minHeight:45,paddingHorizontal:14,borderRadius:13,backgroundColor:'#EAF2FF',alignItems:'center',justifyContent:'center'}}><Text style={{fontSize:12,fontWeight:'900',color:'#0A66F0'}}>Gerir</Text></Pressable>:null}
            </View>
            {entity.website_url?<Pressable onPress={()=>openExternal(/^https?:\/\//i.test(entity.website_url)?entity.website_url:'https://'+entity.website_url)} style={{paddingTop:12}}><Text style={{fontSize:12,fontWeight:'900',color:'#0A66F0'}}>Visitar website ›</Text></Pressable>:null}
          </View>
        </View>
      ):(
        <>
          {(entity.cover_url||entity.banner_url||entity.cover_photo_url)?<Image source={{uri:entity.cover_url||entity.banner_url||entity.cover_photo_url}} resizeMode="cover" style={{width:'100%',height:150,borderRadius:13,backgroundColor:C.soft,marginBottom:12}}/>:null}
          <Section title={entity.name||entity.title||'Detalhes'}>
            <View style={{flexDirection:'row',alignItems:'center',gap:12,marginBottom:9}}>
              {(kind==='idea')&&(entity.logo_url||entity.cover_url)?<Image source={{uri:entity.logo_url||entity.cover_url}} style={{width:58,height:58,borderRadius:13,backgroundColor:C.soft}}/>:null}
              <View style={{flex:1}}>
                <Text style={s.lineTitle}>{entity.name||entity.title}</Text>
                <Text style={s.lineDescription}>{[entity.category,entity.subcategory,entity.province,entity.municipality].filter(Boolean).join(' · ')||entity.status||'KONECTA'}</Text>
              </View>
            </View>
            <Text style={s.note}>{entity.description||entity.summary||'Sem descrição.'}</Text>
            {entity.mission?<Text style={s.note}>Missão: {entity.mission}</Text>:null}
            {['project','idea','event','workshop'].includes(kind)&&entity.ownerProfile?<Pressable onPress={()=>onOpenProfile?.(entity.owner_id)} style={{paddingVertical:7}}><Text style={s.lineDescription}>Responsável: {profileName(entity.ownerProfile)} · Ver perfil</Text></Pressable>:null}
            <View style={{flexDirection:'row',flexWrap:'wrap',gap:16,paddingVertical:12}}>
              <View><Text style={s.lineTitle}>{isMember||isLeader?members.length:'—'}</Text><Text style={s.lineDescription}>Membros ativos</Text></View>
              {(kind==='event'||kind==='workshop')?<View><Text style={s.lineTitle}>{members.length}</Text><Text style={s.lineDescription}>Participantes</Text></View>:null}
              {kind==='idea'?<><View><Text style={s.lineTitle}>{ideaVotes.filter(row=>row.vote==='up').length}</Text><Text style={s.lineDescription}>Apoios</Text></View><View><Text style={s.lineTitle}>{members.length}</Text><Text style={s.lineDescription}>Colaboradores</Text></View></>:null}
              {kind==='project'?<><View><Text style={s.lineTitle}>{tasks.length}</Text><Text style={s.lineDescription}>Tarefas</Text></View><View><Text style={s.lineTitle}>{milestones.length}</Text><Text style={s.lineDescription}>Marcos</Text></View><View><Text style={s.lineTitle}>{updates.length}</Text><Text style={s.lineDescription}>Atualizações</Text></View></>:null}
              <View><Text style={s.lineTitle}>{dateLabel(entity.created_at)}</Text><Text style={s.lineDescription}>Criado em</Text></View>
            </View>
            <View style={{flexDirection:'row',gap:8,flexWrap:'wrap'}}>
              <Pressable style={[s.button,{flexGrow:1}]} disabled={busy||(kind==='project'&&(isLeader||(!isMember&&!!myApplication)))||((kind==='idea'||kind==='event'||kind==='workshop')&&isLeader)} onPress={kind==='project'&&!isMember&&!isLeader?applyToProject:togglePrimary}><Text style={s.buttonText}>{busy?'A processar…':kind==='project'?(isLeader?'Responsável':isMember?'Participas · Sair':myApplication?'Candidatura enviada':'Candidatar-me'):kind==='idea'?(isLeader?'Autor da ideia':isMember?'Colaboras · Sair':'Quero colaborar'):(kind==='event'||kind==='workshop')?(isLeader?'Organizador':isMember?'Inscrito · Cancelar inscrição':kind==='workshop'?'Inscrever-me no workshop':'Participar no evento'):(isMember?'A seguir':'Seguir')}</Text></Pressable>
              {kind==='project'?<Pressable style={[s.button,{flexGrow:1,backgroundColor:C.soft}]} disabled={busy} onPress={toggleProjectFollow}><Text style={[s.buttonText,{color:C.ink}]}>{isProjectFollowing?'A seguir · Deixar':'Seguir projeto'}</Text></Pressable>:null}
            </View>
          </Section>
        </>
      )}
      </>}

      {kind!=='community'?<ScrollView horizontal showsHorizontalScrollIndicator={false} style={{marginVertical:12}} contentContainerStyle={{gap:8}}>
        {tabs.map(tab=><Pressable key={tab} onPress={()=>setActiveSection(tab)} style={[s.category,activeSection===tab&&s.categoryActive]}><Text style={[s.categoryText,activeSection===tab&&{color:C.white}]}>{tab}</Text></Pressable>)}
      </ScrollView>:null}

      {kind==='organization'&&activeSection==='Visão geral'?<>
        <Section title="Sobre a organização"><Text style={s.note}>Categoria: {entity.category||'—'}</Text><Text style={s.note}>Subcategoria: {entity.subcategory||'Não indicada'}</Text><Text style={s.note}>Localização: {[entity.municipality,entity.province,entity.address].filter(Boolean).join(' · ')||'Não indicada'}</Text><Text style={s.note}>Verificação: {entity.verification_status==='verified'?'Verificada':'Ainda não verificada'}</Text><Text style={s.note}>Contactos: {[entity.contact_email,entity.contact_phone].filter(Boolean).join(' · ')||'Não indicados'}</Text></Section>
        <Section title="Atividade"><Text style={s.note}>{posts.length} publicações visíveis · {documents.length} documentos · {members.length} membros na equipa.</Text></Section>
      </>:null}
      {kind==='organization'&&activeSection==='Empregos'?<Section title="Empregos & recrutamento">
        <Text style={s.note}>Oportunidades publicadas por esta organização. As candidaturas e os dados dos candidatos são tratados no painel seguro de recrutamento.</Text>
        {employmentJobs.length?employmentJobs.map(job=><View key={job.id} style={s.listRow}>
          <Text style={s.lineTitle}>{job.title}</Text>
          <Text style={s.lineDescription}>{[job.location,job.work_mode==='remote'?'Remoto':job.work_mode==='hybrid'?'Híbrido':'Presencial',job.employment_type==='internship'?'Estágio':job.employment_type==='part_time'?'Tempo parcial':job.employment_type==='contract'?'Contrato':job.employment_type==='freelance'?'Freelance':'Tempo inteiro'].join(' · ')}</Text>
          <Text style={s.note}>{job.description||''}</Text>
          {job.application_deadline?<Text style={s.lineDescription}>Candidaturas até {dateLabel(job.application_deadline)}</Text>:null}
        </View>):<Text style={s.note}>Esta organização ainda não tem vagas publicadas.</Text>}
        {isLeader?<View style={{marginTop:12,padding:13,borderRadius:13,backgroundColor:'#EAF3FF'}}>
          <Text style={s.lineTitle}>A tua equipa está a recrutar?</Text>
          <Text style={s.lineDescription}>Cria e publica vagas diretamente nesta organização. Depois recebe CVs, aplica testes e acompanha entrevistas num único painel.</Text>
          <Pressable style={[s.button,{marginTop:10}]} onPress={()=>onOpenEmployment?.('employer',true)}><Text style={s.buttonText}>＋ Criar e publicar vaga</Text></Pressable><Pressable style={[s.button,{marginTop:8,backgroundColor:'#FFFFFF',borderWidth:1,borderColor:'#0A66F0'}]} onPress={()=>onOpenEmployment?.('employer',false)}><Text style={[s.buttonText,{color:'#0A66F0'}]}>Gerir recrutamento ›</Text></Pressable>
        </View>:null}
      </Section>:null}
      {kind==='organization' && activeSection==='Feed' ? (
        <Section title="Publicações da organização">
          {isLeader ? (
            <View style={{gap:9,marginBottom:14}}>
              <Field label="Título (opcional)" value={organizationPostTitle} onChangeText={setOrganizationPostTitle} placeholder="Título da publicação"/>
              <Field label="Nova publicação" value={organizationPostBody} onChangeText={setOrganizationPostBody} placeholder="Comunicado, notícia ou atualização da organização…" multiline/>
              <Button title={busy?'A publicar…':'Publicar como organização'} onPress={publishOrganizationPost} disabled={busy||!organizationPostBody.trim()}/>
            </View>
          ) : null}
          {posts.length === 0 ? (
            <Text style={s.note}>Ainda não existem publicações disponíveis.</Text>
          ) : (
            <ScrollView style={{height:feedViewportHeight}} nestedScrollEnabled pagingEnabled showsVerticalScrollIndicator={false} decelerationRate="fast">
              {posts.map(post => (
                <View key={post.id} style={{minHeight:500,paddingVertical:13,borderBottomWidth:1,borderBottomColor:C.line,justifyContent:'center'}}>
                  <Text style={s.lineTitle}>{post.title||'Publicação'}</Text>
                  <Text style={[s.note,{marginTop:5}]}>{post.content||post.body||''}</Text>
                  {post.video_url ? <EntityInlineVideo uri={post.video_url}/> : null}
                  {(Array.isArray(post.media)?post.media:Array.isArray(post.media_urls)?post.media_urls:[]).map((media,index)=>{
                    const uri=media.url||media.media_url||media.secure_url;
                    return uri && String(media.media_type||media.type||'image').toLowerCase().includes('image')
                      ? <Image key={media.id||index} source={{uri}} resizeMode="cover" style={{width:'100%',height:220,borderRadius:10,marginTop:9,backgroundColor:C.soft}}/>
                      : null;
                  })}
                  {(post.image_url||post.media_url)&&!post.media?.length ? <Image source={{uri:post.image_url||post.media_url}} resizeMode="cover" style={{width:'100%',height:220,borderRadius:10,marginTop:9,backgroundColor:C.soft}}/> : null}
                  <Text style={s.status}>{profileName(post.profile)} · {dateLabel(post.created_at)}</Text>
                  <Pressable onPress={()=>openPostResponses('organization',post.id,post.title||'Publicação da organização')} style={{alignSelf:'flex-start',paddingHorizontal:14,paddingVertical:10,borderRadius:18,backgroundColor:'#EAF3FF',marginTop:12}}>
                    <Text style={{color:C.blue,fontWeight:'900'}}>Ver respostas e comentar</Text>
                  </Pressable>
                </View>
              ))}
            </ScrollView>
          )}
        </Section>
      ) : null}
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
      {kind==='project'&&activeSection==='Feed'?<Section title="Feed do projeto">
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
          <Button title="Abrir respostas encadeadas" onPress={()=>openPostResponses('project',entityId,'Discussão do projeto')}/>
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

      {(kind==='event'||kind==='workshop')&&activeSection==='Visão geral'?<Section title={kind==='workshop'?'Informações do workshop':'Informações do evento'}>
        <Text style={s.note}>Data: {entity.starts_at?new Date(entity.starts_at).toLocaleString('pt-AO'):'A definir'}</Text>
        <Text style={s.note}>Termina: {entity.ends_at?new Date(entity.ends_at).toLocaleString('pt-AO'):'Não indicado'}</Text>
        <Text style={s.note}>Local: {entity.venue||'A definir'} · {entity.format||'Presencial'}</Text>
        <Text style={s.note}>Categoria: {entity.category||'Geral'} · Estado: {entity.status||'Agendado'}</Text>
        <Text style={s.note}>Vagas: {entity.capacity?String(members.length)+' / '+String(entity.capacity):String(members.length)+' participantes'}</Text>
        {entity.requirements?<Text style={s.note}>Requisitos: {entity.requirements}</Text>:null}
        {entity.certificate_available?<Text style={s.note}>Certificado de participação disponível.</Text>:null}
      </Section>:null}
      {(kind==='event'||kind==='workshop')&&activeSection==='Discussão'?<Section title="Discussão do evento">
        <Text style={s.note}>Perguntas, respostas e avisos ficam nesta conversa, ligados a este evento.</Text>
        <Button title="Abrir conversa e responder" onPress={()=>openPostResponses('event',entityId,'Discussão do evento')}/>
        {!eventResponses.length?<Text style={[s.note,{marginTop:10}]}>Ainda não existem mensagens nesta discussão.</Text>:eventResponses.map(row=><View key={row.id} style={s.listRow}><Text style={s.lineTitle}>{profileName(row.profile)}</Text><Text style={s.note}>{row.body}</Text><Text style={s.status}>{dateLabel(row.created_at)}</Text></View>)}
      </Section>:null}
      {(kind==='event'||kind==='workshop')&&activeSection==='Participantes'?<Section title="Participantes confirmados">
        {!members.length?<Text style={s.note}>Ainda não existem inscrições confirmadas.</Text>:members.map(row=>renderProfileRow(row.profile,row.user_id,'Participante'))}
      </Section>:null}
      {(kind==='event'||kind==='workshop')&&activeSection==='Agenda'?<Section title="Agenda e acesso">
        <Text style={s.note}>{entity.agenda||'A organização ainda não publicou uma agenda.'}</Text>
        {entity.online_url?<Pressable onPress={()=>openExternal(/^https?:\/\//i.test(entity.online_url)?entity.online_url:'https://'+entity.online_url)} style={{paddingVertical:12}}><Text style={s.backText}>Abrir sala / ligação online ›</Text></Pressable>:null}
      </Section>:null}

      {kind==='idea'&&activeSection==='Visão geral'?<Section title="Proposta e estado">
        <Text style={s.note}>Categoria: {entity.category||'Geral'}</Text>
        <Text style={s.note}>Estado: {entity.status||'Submetida'}</Text>
        <Text style={s.note}>Visibilidade: {entity.visibility||'Pública'}</Text>
        <Text style={s.note}>Votação: {entity.voting_enabled?'Aberta':'Encerrada'}</Text>
        {entity.tags?.length?<Text style={s.note}>Temas: {entity.tags.join(' · ')}</Text>:null}
        {entity.summary?<Text style={s.note}>{entity.summary}</Text>:null}
        {entity.description?<Text style={s.note}>{entity.description}</Text>:null}
        {entity.ownerProfile?<Pressable onPress={()=>onOpenProfile?.(entity.author_id)} style={{paddingVertical:7}}><Text style={s.backText}>Proposta de {profileName(entity.ownerProfile)} · Ver perfil</Text></Pressable>:null}
      </Section>:null}
      {kind==='idea'&&activeSection==='Discussão'?<Section title="Discussão da ideia">
        <Text style={s.note}>Conversa própria da proposta, com respostas ligadas ao comentário original.</Text>
        <Button title="Abrir conversa e responder" onPress={()=>openPostResponses('idea',entityId,'Discussão da ideia')}/>
        {!discussions.length?<Text style={[s.note,{marginTop:10}]}>Ainda não existem comentários nesta ideia.</Text>:discussions.map(row=><View key={row.id} style={s.listRow}><Text style={s.lineTitle}>{profileName(row.profile)}</Text><Text style={s.note}>{row.body}</Text><Text style={s.status}>{dateLabel(row.created_at)}</Text><Pressable onPress={()=>openReplyToResponse('idea',entityId,row)} style={{alignSelf:'flex-start',paddingVertical:6}}><Text style={s.backText}>Responder</Text></Pressable></View>)}
      </Section>:null}
      {kind==='idea'&&activeSection==='Votações'?<Section title="Votação da comunidade">
        <Text style={s.note}>{ideaVotes.filter(row=>row.vote==='up').length} apoios · {ideaVotes.filter(row=>row.vote==='down').length} votos contra</Text>
        <Button title={ideaVotes.some(row=>row.user_id===userId&&row.vote==='up')?'Retirar o meu apoio':'Apoiar esta ideia'} onPress={toggleIdeaVote} disabled={!entity.voting_enabled}/>
        {!entity.voting_enabled?<Text style={s.status}>A votação foi encerrada pelo autor ou pela administração.</Text>:null}
      </Section>:null}
      {kind==='idea'&&activeSection==='Colaboradores'?<Section title="Colaboradores">
        <Text style={s.note}>Participa nesta ideia para aparecer como colaborador.</Text>
        {!members.length?<Text style={s.note}>Ainda não existem colaboradores registados.</Text>:members.map(row=>renderProfileRow(row.profile,row.user_id,row.collaborator_role||'Contribuidor'))}
      </Section>:null}
      {kind==='idea'&&activeSection==='Anexos'?<Section title="Ficheiros da ideia">
        {!ideaAttachments.length?<Text style={s.note}>Ainda não existem anexos.</Text>:ideaAttachments.map(item=><Pressable key={item.id} style={s.listRow} onPress={()=>openExternal(item.file_url)}><Text style={s.lineTitle}>{item.file_name||'Anexo da ideia'}</Text><Text style={s.lineDescription}>{item.mime_type||'Ficheiro'} · {dateLabel(item.created_at)}</Text><Text style={s.backText}>Abrir anexo ›</Text></Pressable>)}
      </Section>:null}

      {kind==='community'&&activeSection==='Visão geral'?<Section title="Sobre a comunidade"><Text style={s.note}>{entity.description||entity.summary||'Sem descrição.'}</Text><Text style={s.status}>{members.length} membros · {communityPosts.length} publicações recentes</Text></Section>:null}
      {kind==='community' && activeSection==='Feed' ? (
        <View style={{backgroundColor:C.surface}}>
          {(isMember||isLeader)?<View style={{paddingHorizontal:18,paddingTop:16,paddingBottom:13,borderBottomWidth:1,borderBottomColor:'#E5E7EB'}}>
            <View style={{flexDirection:'row',alignItems:'center',gap:10}}>
              <View style={{width:44,height:44,borderRadius:22,backgroundColor:'#E5E7EB',overflow:'hidden',alignItems:'center',justifyContent:'center'}}><Text style={{fontWeight:'900',color:C.blue}}>K</Text></View>
              <TextInput value={communityDraft} onChangeText={setCommunityDraft} placeholder="Escreva algo..." placeholderTextColor="#737780" multiline style={{flex:1,minHeight:46,maxHeight:100,backgroundColor:C.surfaceSoft,borderRadius:28,paddingHorizontal:17,paddingVertical:10,fontSize:17,color:C.ink}}/>
              <Pressable onPress={()=>Alert.alert('Adicionar foto','Usa a opção de publicação com imagem no compositor principal da KONECTA.')} style={{alignItems:'center',paddingHorizontal:5}}><Text style={{fontSize:24,color:'#43B65D'}}>▣</Text><Text style={{fontSize:11,color:C.ink}}>Foto</Text></Pressable>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:9,paddingTop:12}}>
              <Pressable onPress={()=>setCommunityComposerMode(communityComposerMode==='Anónimo'?'Normal':'Anónimo')} style={{paddingHorizontal:14,paddingVertical:10,borderRadius:24,backgroundColor:communityComposerMode==='Anónimo'?'#DCEBFF':'#F4F5F7'}}><Text style={{fontSize:14,color:communityComposerMode==='Anónimo'?C.blue:'#111827'}}>◉ Post anónimo</Text></Pressable>
              <Pressable onPress={()=>setCommunityDraft(value=>value+' 😊')} style={{paddingHorizontal:14,paddingVertical:10,borderRadius:24,backgroundColor:C.surfaceSoft}}><Text style={{fontSize:14,color:C.ink}}>☺ Sentimento</Text></Pressable>
              <Pressable onPress={()=>Alert.alert('Enquete','As enquetes ainda não estão disponíveis neste compositor.')} style={{paddingHorizontal:14,paddingVertical:10,borderRadius:24,backgroundColor:C.surfaceSoft}}><Text style={{fontSize:14,color:C.ink}}>◉ Enquete</Text></Pressable>
            </ScrollView>
            {!!communityDraft.trim()?<Button title={busy?'A enviar…':'Publicar na comunidade'} onPress={publishCommunityPost} disabled={busy}/>:null}
          </View>:<View style={{padding:18}}><Text style={s.note}>Participa na comunidade para poderes publicar e comentar.</Text></View>}
          {isLeader&&pendingCommunityPosts.length>0?<View style={{marginTop:10,padding:18,borderTopWidth:7,borderBottomWidth:7,borderColor:'#B8BCC2',backgroundColor:C.surface}}>
            <View style={{flexDirection:'row',alignItems:'center',gap:12}}><View style={{width:58,height:58,borderRadius:30,backgroundColor:'#E5E7EB',alignItems:'center',justifyContent:'center'}}><Text style={{fontSize:23,color:C.ink}}>▤</Text></View><View style={{flex:1}}><Text style={{fontSize:17,fontWeight:'900',color:C.ink}}>Aguardando aprovação do administrador</Text><Text style={{fontSize:17,color:'#737780',marginTop:5}}>{pendingCommunityPosts.length} posts</Text></View></View>
            <View style={{flexDirection:'row',gap:9,marginTop:14}}><Pressable onPress={()=>setCommunityFeedFilter('Aguardando aprovação')} style={{flex:1,backgroundColor:'#DCEBFF',borderRadius:12,paddingVertical:12,alignItems:'center'}}><Text style={{fontWeight:'900',fontSize:15,color:'#0866CC'}}>Gerenciar posts</Text></Pressable><Pressable onPress={()=>Alert.alert('Moderação da comunidade','As publicações aguardam aprovação antes de aparecer no feed. Aprova cada publicação abaixo para a tornar visível.')} style={{flex:1,backgroundColor:'#E5E7EB',borderRadius:12,paddingVertical:12,alignItems:'center'}}><Text style={{fontWeight:'900',fontSize:15,color:C.ink}}>Saiba mais</Text></Pressable></View>
          </View>:null}
          <View style={{paddingHorizontal:18,paddingVertical:15,borderBottomWidth:7,borderColor:'#B8BCC2'}}><Text style={{fontSize:18,fontWeight:'900',color:C.ink}}>De Notificações</Text></View>
          {communityPosts.filter(post=>communityFeedFilter==='Aguardando aprovação'?false:communityFeedFilter==='Vídeos'?!!post.video?.video_url:communityFeedFilter==='Fotos'?(post.media||[]).some(media=>String(media.media_type||'').toLowerCase()==='image'):true).map(post=>(
            <View key={post.id} style={{paddingHorizontal:18,paddingTop:15,paddingBottom:18,borderBottomWidth:7,borderBottomColor:'#E5E7EB',backgroundColor:C.surface}}>
              <Pressable onPress={()=>!post.is_anonymous&&onOpenProfile?.(post.author_id)} style={{flexDirection:'row',alignItems:'center',gap:10,marginBottom:12}}>
                {post.is_anonymous?<View style={{width:48,height:48,borderRadius:24,backgroundColor:'#E5E7EB',alignItems:'center',justifyContent:'center'}}><Text style={{fontSize:20}}>◉</Text></View>:post.profile?.avatar_url?<Image source={{uri:post.profile.avatar_url}} style={{width:48,height:48,borderRadius:24,borderWidth:2,borderColor:C.blue}}/>:<View style={{width:48,height:48,borderRadius:24,backgroundColor:'#E5E7EB'}}/>}
                <View style={{flex:1}}><Text style={{fontSize:16,fontWeight:'900',color:C.ink}}>{post.is_anonymous?'Membro anónimo':profileName(post.profile)}</Text><Text style={{fontSize:12,color:'#6B7280'}}>{post.is_anonymous?'Identidade protegida':'@'+(post.profile?.username||'membro')} · {dateLabel(post.created_at)} · 🌐</Text></View>
                <Text style={{fontSize:22,color:'#6B7280'}}>•••</Text>
              </Pressable>
              <Text style={{fontSize:16,color:C.ink,lineHeight:24}}>{post.body||''}</Text>
              {(post.media||[]).filter(media=>String(media.media_type||'').toLowerCase()==='image').map((media,index)=><Image key={media.post_id+'-'+index} source={{uri:media.media_url}} resizeMode="cover" style={{width:'100%',height:260,marginTop:12,backgroundColor:C.soft}}/>)}
              {post.video?.video_url?<EntityInlineVideo uri={post.video.video_url}/>:null}
              <View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center',paddingTop:14,borderTopWidth:1,borderTopColor:'#E5E7EB',marginTop:12}}>
                <Pressable onPress={()=>openPostResponses('community',post.id,'Publicação da comunidade')}><Text style={s.backText}>♡  Comentar</Text></Pressable>
                <Pressable onPress={()=>shareCommunityPost(post)}><Text style={s.backText}>↗  Partilhar</Text></Pressable>
              </View>
            </View>
          ))}
          {communityFeedFilter==='Aguardando aprovação'?pendingCommunityPosts.map(post=><View key={post.id} style={{padding:16,borderBottomWidth:1,borderColor:C.line}}><Text style={s.lineTitle}>{post.body||'Publicação sem texto'}</Text><Text style={s.lineDescription}>{dateLabel(post.created_at)}</Text><Button title="Aprovar publicação" onPress={()=>approveCommunityPost(post)}/></View>):null}
        </View>
      ) : null}
      {kind==='community'&&activeSection==='Eventos'?<View style={{backgroundColor:C.surface,padding:18}}>
        <Text style={{fontSize:19,fontWeight:'900',color:C.ink,marginBottom:12}}>Eventos da comunidade</Text>
        {!communityEvents.length?<Text style={s.note}>Ainda não existem eventos associados a esta comunidade.</Text>:communityEvents.map(item=><Pressable key={item.id} onPress={()=>onOpenEntity?.({kind:item.event_type==='workshop'?'workshop':'event',id:item.id,returnTab:'Detalhes'})} style={{paddingVertical:12,borderBottomWidth:1,borderBottomColor:'#E5E7EB'}}>{item.cover_photo_url?<Image source={{uri:item.cover_photo_url}} style={{width:'100%',height:145,borderRadius:12,marginBottom:8}}/>:null}<Text style={s.lineTitle}>{item.title}</Text><Text style={s.lineDescription}>{item.event_type==='workshop'?'Workshop':'Evento'} · {item.starts_at?new Date(item.starts_at).toLocaleString('pt-AO'):'Data a definir'} · {item.venue||'Local a definir'}</Text></Pressable>)}
      </View>:null}
      {(['organization','community','event','workshop','idea','project'].includes(kind)) && activeSection==='Respostas' ? (
        <Section title={kind==='organization'?'Respostas da organização':kind==='community'?'Respostas da comunidade':kind==='idea'?'Respostas da ideia':kind==='project'?'Respostas do projeto':'Respostas do evento'}>
          <Text style={s.note}>Conversa independente, com respostas encadeadas e navegação vertical. Cada resposta permanece ligada ao seu contexto.</Text>
          {(() => {
            const scope=kind==='organization'?'organization':kind==='community'?'community':kind==='idea'?'idea':kind==='project'?'project':'event';
            const rows=scope==='organization'?organizationResponses:scope==='community'?communityResponses:scope==='idea'?ideaResponses:scope==='project'?discussions:eventResponses;
            const ordered=[];
            const seen=new Set();
            const appendThread=(parent,depth=0)=>{
              if(seen.has(parent.id))return;
              seen.add(parent.id);
              ordered.push({...parent,_depth:depth});
              rows.filter(row=>row.parent_comment_id===parent.id).forEach(child=>appendThread(child,depth+1));
            };
            rows.filter(row=>!row.parent_comment_id).forEach(root=>appendThread(root));
            return (
              <>
                {rows.length===0 ? (
                  <Text style={[s.note,{marginTop:12}]}>Ainda não existem respostas. Abre uma publicação no Feed para iniciar a conversa.</Text>
                ) : (
                  <ScrollView style={{height:Math.min(feedViewportHeight,520)}} nestedScrollEnabled showsVerticalScrollIndicator={false}>
                    {ordered.map(row=>{
                      const postId=scope==='organization'?row.organization_post_id:scope==='community'?row.post_id:scope==='idea'?row.idea_id:scope==='project'?row.project_id:row.event_id;
                      const parent=Boolean(row.parent_comment_id);
                      return (
                        <View key={row.id} style={{marginLeft:Math.min(Number(row._depth||0)*14,56),paddingVertical:13,paddingHorizontal:12,borderBottomWidth:1,borderBottomColor:C.line,backgroundColor:parent?'#F7FAFF':'#FFFFFF'}}>
                          <Text style={s.lineTitle}>{profileName(row.profile)}</Text>
                          <Text style={[s.note,{marginTop:5}]}>{row.body}</Text>
                          <Text style={s.status}>{dateLabel(row.created_at)}{parent?' · Resposta':''}</Text>
                          <Pressable onPress={()=>openReplyToResponse(scope,postId,row)} style={{alignSelf:'flex-start',paddingVertical:7}}>
                            <Text style={s.backText}>Responder</Text>
                          </Pressable>
                        </View>
                      );
                    })}
                  </ScrollView>
                )}
                <View style={{marginTop:13,padding:12,borderRadius:14,backgroundColor:C.surfaceBlue,borderWidth:1,borderColor:C.line}}>
                  <Text style={s.lineTitle}>{entityResponseTarget?.context||'Nova resposta'}</Text>
                  <TextInput value={entityResponseDraft} onChangeText={setEntityResponseDraft} placeholder="Escreve uma resposta…" placeholderTextColor={C.muted} multiline style={[s.input,{minHeight:74,textAlignVertical:'top',marginTop:8}]}/>
                  <View style={{flexDirection:'row',justifyContent:'flex-end',marginTop:6}}>
                    <Button title={entityResponseBusy?'A enviar…':'Enviar resposta'} onPress={sendEntityResponse} disabled={entityResponseBusy||!entityResponseDraft.trim()||!entityResponseTarget}/>
                  </View>
                </View>
              </>
            );
          })()}
        </Section>
      ) : null}
      {activeSection==='Definições'?<Section title="Definições desta área">
        {!isLeader?<Text style={s.note}>Só o proprietário ou um administrador autorizado pode alterar estas definições.</Text>:<>
          <Text style={s.lineTitle}>Quem pode encontrar e consultar?</Text>
          <Text style={[s.note,{marginTop:4}]}>A alteração é aplicada à entidade na base de dados e respeita as políticas de acesso.</Text>
          <View style={{flexDirection:'row',flexWrap:'wrap',gap:8,marginTop:9}}>
            {entityVisibilityOptions.map(option=>{
              const selected=(entity.visibility||'public')===option.value;
              const unavailable=option.value==='community'&&!entity?.community_id;
              return <Pressable key={option.value} disabled={visibilityBusy||unavailable} onPress={()=>updateEntityVisibility(option.value)} style={{paddingHorizontal:13,paddingVertical:10,borderRadius:20,backgroundColor:selected?C.blue:C.soft,borderWidth:1,borderColor:selected?C.blue:C.line,opacity:unavailable ? 0.45 : 1}}>
                <Text style={{fontSize:12,fontWeight:'900',color:selected?C.white:C.ink}}>{option.label}</Text>
              </Pressable>;
            })}
          </View>
          {visibilityBusy?<ActivityIndicator color={C.blue} style={{marginTop:12}}/>:null}
          {(kind==='idea')?<View style={{marginTop:18,paddingTop:14,borderTopWidth:1,borderTopColor:C.line}}>
            <Text style={s.lineTitle}>Votação da ideia</Text>
            <Text style={s.note}>Controla se os membros podem apoiar esta proposta.</Text>
            <Button title={entity.voting_enabled?'Encerrar votação':'Reabrir votação'} onPress={toggleIdeaVoting} disabled={visibilityBusy}/>
          </View>:null}
          {(kind==='event'||kind==='workshop')?<View style={{marginTop:18,paddingTop:14,borderTopWidth:1,borderTopColor:C.line}}>
            <Text style={s.lineTitle}>Acesso do evento</Text>
            <Text style={s.note}>Estado: {entity.status||'scheduled'} · Capacidade: {entity.capacity||'Sem limite indicado'} · Formato: {entity.format||'presencial'}</Text>
            <Text style={s.note}>Para alterar datas, capacidade, agenda ou cancelamento, usa a edição do evento no painel próprio.</Text>
          </View>:null}
        </>}
      </Section>:null}
      {kind==='community'&&activeSection==='Membros'?<Section title="Membros da comunidade">
        {!members.length?<Text style={s.note}>Ainda não existem membros disponíveis.</Text>:members.map(row=>renderProfileRow(row.profile,row.user_id,row.member_role||'Membro'))}
      </Section>:null}
    </>}
          <Modal visible={entityStickerPickerOpen} transparent animationType="slide" onRequestClose={()=>setEntityStickerPickerOpen(false)}>
        <View style={{flex:1,backgroundColor:'rgba(10,20,35,.48)',justifyContent:'flex-end'}}><View style={{backgroundColor:C.surface,borderTopLeftRadius:18,borderTopRightRadius:18,padding:15,maxHeight:'70%'}}>
          <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginBottom:12}}><View><Text style={s.sectionTitle}>Loja de Stickers</Text><Text style={s.note}>Seleciona um sticker para a conversa.</Text></View><Pressable onPress={()=>setEntityStickerPickerOpen(false)}><Text style={{fontSize:23,color:C.blue}}>×</Text></Pressable></View>
          <ScrollView contentContainerStyle={{flexDirection:'row',flexWrap:'wrap',gap:8}}>{entityStickers.map(item=><Pressable key={item.id} onPress={()=>{setSelectedEntitySticker(item);setEntityStickerPickerOpen(false);}} style={{width:'30%',padding:7,borderRadius:10,borderWidth:1,borderColor:C.line,alignItems:'center'}}><Image source={{uri:item.image_url}} style={{width:70,height:70,resizeMode:'contain'}}/><Text numberOfLines={1} style={{fontSize:10,color:C.ink,fontWeight:'800'}}>{item.name}</Text></Pressable>)}</ScrollView>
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


