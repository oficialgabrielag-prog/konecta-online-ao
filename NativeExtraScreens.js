import React, { useEffect, useState } from 'react';
import { theme } from './src/theme/theme';
import { ActivityIndicator, Alert, Image, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';

const C = { ...theme.colors, blue:theme.colors.primary, ink:theme.colors.text, line:theme.colors.border, soft:theme.colors.surfaceSoft };

function Header({ title, subtitle, onBack }) {
  return <View style={s.header}>
    <Pressable onPress={onBack} style={s.back}><Text style={s.backText}>‹ Voltar</Text></Pressable>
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

export function NativeSettingsScreen({ supabase, userId, email, onBack, onSignOut }) {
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
        <Line label="Notificações push" description="Recebe alertas neste telemóvel." value={settings.push_notifications} onValueChange={v=>saveSettings({push_notifications:v})}/>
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

export function NativeNotificationsScreen({ notifications=[], loading=false, onRefresh, onRead, onMarkAllRead, onBack }) {
  const [filter,setFilter]=useState('Todas');
  const unread=notifications.filter(n=>!n.read_at).length;
  const visible=notifications.filter(n=>filter==='Todas'||!n.read_at);
  const dateLabel=value=>{if(!value)return '';const d=new Date(value);return Number.isNaN(d.getTime())?'':d.toLocaleString('pt-PT',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'});};
  return <ScrollView style={s.page} contentContainerStyle={s.content}>
    <Header title="Notificações" subtitle={unread?unread+' por ler':'Estás em dia com as tuas notificações.'} onBack={onBack}/>
    <View style={{flexDirection:'row',gap:8,marginBottom:12}}>
      {['Todas','Não lidas'].map(item=><Pressable key={item} onPress={()=>setFilter(item)} style={{paddingHorizontal:15,paddingVertical:9,borderRadius:22,backgroundColor:filter===item?C.blue:C.soft}}><Text style={{fontSize:12,fontWeight:'800',color:filter===item?C.white:C.ink}}>{item}</Text></Pressable>)}
      <View style={{flex:1}}/>
      <Pressable onPress={onRefresh}><Text style={{color:C.blue,fontWeight:'800',padding:8}}>Atualizar</Text></Pressable>
    </View>
    {!!unread&&<Pressable onPress={onMarkAllRead} style={{alignSelf:'flex-end',paddingVertical:8}}><Text style={{color:C.blue,fontWeight:'700'}}>Marcar todas como lidas</Text></Pressable>}
    {loading?<ActivityIndicator color={C.blue} style={{marginTop:24}}/>:visible.length?visible.map(item=><Pressable key={String(item.id)} onPress={()=>onRead?.(item)} style={{paddingVertical:15,borderBottomWidth:1,borderBottomColor:C.line,flexDirection:'row',gap:11,alignItems:'flex-start'}}>
      <View style={{width:40,height:40,borderRadius:20,backgroundColor:item.read_at?C.soft:C.primarySoft,alignItems:'center',justifyContent:'center'}}><Text style={{fontSize:18,color:C.blue}}>{String(item.notification_type||'').toLowerCase().includes('like')?'♡':String(item.notification_type||'').toLowerCase().includes('comment')?'▤':'♧'}</Text></View>
      <View style={{flex:1}}>
        <Text style={{fontSize:14,fontWeight:item.read_at?'600':'800',color:C.ink}}>{item.title||'Notificação KONECTA'}</Text>
        {!!item.body&&<Text style={{fontSize:13,color:C.muted,lineHeight:19,marginTop:3}}>{item.body}</Text>}
        <Text style={{fontSize:11,color:C.muted,marginTop:5}}>{dateLabel(item.created_at)} · {item.notification_type||'KONECTA'}</Text>
      </View>
      {!item.read_at&&<View style={{width:8,height:8,borderRadius:4,backgroundColor:C.blue,marginTop:6}}/>}
      <Text style={{color:C.muted,fontSize:22}}>›</Text>
    </Pressable>):<View style={{alignItems:'center',paddingVertical:45}}><Text style={{fontSize:34,color:C.muted}}>♧</Text><Text style={{fontWeight:'800',color:C.ink,marginTop:10}}>Sem notificações</Text><Text style={{color:C.muted,fontSize:12,marginTop:4}}>Quando houver novidades, aparecerão aqui.</Text></View>}
  </ScrollView>;
}

export function NativeVerificationScreen({ supabase, userId, onBack }) {
  const [requests,setRequests]=useState([]); const [pricing,setPricing]=useState(null);
  const [name,setName]=useState(''); const [evidence,setEvidence]=useState(''); const [explanation,setExplanation]=useState('');
  const [loading,setLoading]=useState(true); const [sending,setSending]=useState(false);
  const load=async()=>{
    const [r,p]=await Promise.all([
      supabase.from('profile_verification_requests').select('id,requested_name,status,created_at,review_note,expires_at').eq('user_id',userId).order('created_at',{ascending:false}).limit(10),
      supabase.from('verification_pricing').select('price_amount,currency,duration_days').eq('account_type','profile').eq('is_active',true).maybeSingle()
    ]);
    if(r.error)Alert.alert('Verificação',r.error.message);
    setRequests(r.data||[]);setPricing(p.data||null);setLoading(false);
  };
  useEffect(()=>{load();},[userId]);
  const submit=async()=>{
    if(!name.trim()||!explanation.trim()){Alert.alert('Faltam dados','Indica o nome público e explica por que solicitas a verificação.');return;}
    setSending(true);
    const {error}=await supabase.from('profile_verification_requests').insert({user_id:userId,requested_name:name.trim(),evidence_url:evidence.trim()||null,explanation:explanation.trim()});
    setSending(false);
    if(error){Alert.alert('Não foi possível enviar',error.message);return;}
    setName('');setEvidence('');setExplanation('');Alert.alert('Pedido enviado','O pedido ficou registado para análise.');setLoading(true);load();
  };
  return <ScrollView style={s.page} contentContainerStyle={s.content}>
    <Header title="Verificação" subtitle="Solicita a confirmação da autenticidade do teu perfil." onBack={onBack}/>
    {loading?<ActivityIndicator color={C.blue}/>:<>
      <Section title="Plano de verificação"><Text style={s.note}>{pricing?pricing.price_amount+' '+pricing.currency+' · '+pricing.duration_days+' dias':'Consulta o painel para conhecer as condições atuais.'}</Text><Text style={s.note}>O envio do pedido não garante aprovação. A equipa KONECTA fará a análise.</Text></Section>
      <Section title="Novo pedido"><Field label="Nome público" value={name} onChangeText={setName} placeholder="Nome que aparece no perfil"/><Field label="Ligação para prova (opcional)" value={evidence} onChangeText={setEvidence} placeholder="https://…"/><Field label="Justificação" value={explanation} onChangeText={setExplanation} placeholder="Explica a tua identidade pública…" multiline/><Button title={sending?'A enviar…':'Enviar pedido'} onPress={submit} disabled={sending}/></Section>
      <Section title="Os meus pedidos">{requests.length?requests.map(item=><View key={item.id} style={s.listRow}><Text style={s.lineTitle}>{item.requested_name}</Text><Text style={s.note}>Estado: {item.status} · {new Date(item.created_at).toLocaleDateString('pt-PT')}</Text>{!!item.review_note&&<Text style={s.note}>{item.review_note}</Text>}</View>):<Text style={s.note}>Ainda não tens pedidos de verificação.</Text>}</Section>
    </>}
  </ScrollView>;
}

export function NativeHighlightsScreen({ supabase, onBack }) {
  const [items,setItems]=useState([]); const [loading,setLoading]=useState(true);
  useEffect(()=>{let alive=true;(async()=>{
    const now=new Date().toISOString();
    const {data,error}=await supabase.from('platform_pins').select('id,title,summary,tag,route,link_url,starts_at,expires_at').eq('is_active',true).lte('starts_at',now).or('expires_at.is.null,expires_at.gt.'+now).order('priority',{ascending:false}).limit(40);
    if(!alive)return;if(error)Alert.alert('Destaques',error.message);setItems(data||[]);setLoading(false);
  })();return()=>{alive=false;};},[supabase]);
  return <ScrollView style={s.page} contentContainerStyle={s.content}><Header title="Destaques" subtitle="Conteúdos e espaços em evidência na KONECTA." onBack={onBack}/>{loading?<ActivityIndicator color={C.blue}/>:items.length?items.map(item=><View key={item.id} style={s.highlight}><Text style={s.tag}>{item.tag||'EM DESTAQUE'}</Text><Text style={s.lineTitle}>{item.title}</Text>{!!item.summary&&<Text style={s.note}>{item.summary}</Text>}</View>):<Text style={s.note}>Ainda não existem destaques ativos.</Text>}</ScrollView>;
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
  listRow:{paddingVertical:12,borderBottomWidth:1,borderBottomColor:C.line},highlight:{paddingVertical:16,borderBottomWidth:1,borderBottomColor:C.line},tag:{fontSize:10,fontWeight:'900',color:C.blue,letterSpacing:1,marginBottom:6},
  categoryRow:{flexDirection:'row',gap:7,flexWrap:'wrap',marginBottom:10},category:{paddingHorizontal:12,paddingVertical:8,borderRadius:18,backgroundColor:C.soft},categoryActive:{backgroundColor:C.blue},categoryText:{fontSize:11,fontWeight:'800',color:C.muted}
});


// Native detail views for entities already exposed by the KONECTA web app.
export function NativeEntityDetailScreen({supabase,kind,entityId,userId,onBack}) {
  const [entity,setEntity]=useState(null),[members,setMembers]=useState([]),[loading,setLoading]=useState(true),[busy,setBusy]=useState(false);
  const config={community:{table:'communities',member:'community_members',fk:'community_id',action:'Participar'},organization:{table:'organizations',member:'organization_followers',fk:'organization_id',action:'Seguir'},project:{table:'projects',member:'project_members',fk:'project_id',action:'Aderir'}}[kind];
  const load=async()=>{setLoading(true);try{const {data,error}=await supabase.from(config.table).select('*').eq('id',entityId).maybeSingle();if(error)throw error;setEntity(data);const m=await supabase.from(config.member).select('user_id').eq(config.fk,entityId);setMembers(m.data||[]);}catch(e){Alert.alert('Detalhes',e.message||'Não foi possível carregar.');}finally{setLoading(false);}};
  useEffect(()=>{if(entityId)load();},[entityId,kind]);
  const isMember=members.some(m=>m.user_id===userId);
  const toggle=async()=>{setBusy(true);try{const result=isMember?await supabase.from(config.member).delete().match({[config.fk]:entityId,user_id:userId}):await supabase.from(config.member).insert({[config.fk]:entityId,user_id:userId,...(kind==='community'?{joined_at:new Date().toISOString()}:{})});if(result.error&&result.error.code!=='23505')throw result.error;await load();}catch(e){Alert.alert('Ação não concluída',e.message||'Verifica as permissões.');}finally{setBusy(false);}};
  return <ScrollView style={s.page} contentContainerStyle={s.content}><Header title={kind==='community'?'Comunidade':kind==='organization'?'Organização':'Projeto'} subtitle="KONECTA" onBack={onBack}/>{loading?<ActivityIndicator color={C.blue}/>:!entity?<Text style={s.note}>Este registo não está disponível.</Text>:<><Section title={entity.name||entity.title||'Detalhes'}><Text style={s.note}>{entity.description||entity.summary||'Sem descrição.'}</Text><Text style={s.status}>{entity.category||entity.status||'KONECTA'}{entity.province?' · '+entity.province:''}</Text><Text style={s.status}>{members.length} membros/seguidores</Text><Pressable style={s.button} disabled={busy} onPress={toggle}><Text style={s.buttonText}>{busy?'A processar…':isMember?'Deixar de '+config.action.toLowerCase():config.action}</Text></Pressable></Section><Section title="Informações"><Text style={s.note}>Criado em: {entity.created_at?new Date(entity.created_at).toLocaleDateString('pt-PT'):'—'}</Text><Text style={s.note}>Visibilidade: {entity.visibility||'Pública'}</Text><Text style={s.note}>Identificador: {entity.slug||entity.id}</Text></Section></>}</ScrollView>;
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
            {(Array.isArray(plan.benefits) ? plan.benefits : []).map((benefit, index) => <View key={String(index)} style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8 }}><Text style={{ color: c.success, fontWeight: '900' }}>✓</Text><Text style={{ flex: 1, color: c.text, fontSize: 12, lineHeight: 17 }}>{String(benefit)}</Text></View>)}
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
export function NativePublicProfileScreen({ supabase, userId, profileUserId, onBack, onMessage, onShare, onOpenProfile }) {
  const [profile,setProfile]=useState(null);
  const [posts,setPosts]=useState([]);
  const [stats,setStats]=useState({posts:0,followers:0,following:0});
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
        .select('user_id,display_name,username,bio,avatar_url,cover_url,province,municipality,visibility,created_at')
        .eq('user_id',profileUserId).maybeSingle();
      if(pRes.error)throw pRes.error;
      const currentProfile=pRes.data||null;
      setProfile(currentProfile);
      if(!currentProfile){setPosts([]);setStats({posts:0,followers:0,following:0});return;}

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
        const postRes=await supabase.from('posts').select('id,body,created_at,status')
          .eq('author_id',profileUserId).eq('status','published')
          .order('created_at',{ascending:false}).limit(30);
        if(postRes.error)throw postRes.error;
        setPosts(postRes.data||[]);
        setStats(s=>({...s,posts:postRes.data?.length||0}));
      }else{
        setPosts([]);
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
      {profile.cover_url?<Image source={{uri:profile.cover_url}} style={{width:'100%',height:130,borderRadius:14,backgroundColor:C.soft,marginBottom:12}}/>:null}
      <View style={{flexDirection:'row',alignItems:'center',gap:13,marginBottom:14}}>
        {profile.avatar_url?<Image source={{uri:profile.avatar_url}} style={{width:76,height:76,borderRadius:38,backgroundColor:C.soft}}/>:<View style={{width:76,height:76,borderRadius:38,backgroundColor:C.soft,alignItems:'center',justifyContent:'center'}}><Text style={{fontSize:28,fontWeight:'900',color:C.blue}}>{(profile.display_name||profile.username||'K').slice(0,1).toUpperCase()}</Text></View>}
        <View style={{flex:1,minWidth:0}}><Text style={s.lineTitle}>{profile.display_name||profile.username||'Membro KONECTA'}</Text><Text style={s.lineDescription}>@{profile.username||'membro'}</Text><Text style={s.lineDescription}>{[profile.municipality,profile.province].filter(Boolean).join(' · ')}</Text></View>
      </View>
      {profile.bio?<Text style={s.note}>{profile.bio}</Text>:null}
      <View style={{flexDirection:'row',justifyContent:'space-around',paddingVertical:14,borderTopWidth:1,borderBottomWidth:1,borderColor:C.line,marginVertical:10}}>
        <View style={{alignItems:'center'}}><Text style={s.lineTitle}>{stats.posts}</Text><Text style={s.lineDescription}>Publicações</Text></View>
        <Pressable onPress={()=>showPeople('followers')} style={{alignItems:'center'}}><Text style={s.lineTitle}>{stats.followers}</Text><Text style={s.lineDescription}>Seguidores</Text></Pressable>
        <Pressable onPress={()=>showPeople('following')} style={{alignItems:'center'}}><Text style={s.lineTitle}>{stats.following}</Text><Text style={s.lineDescription}>A seguir</Text></Pressable>
      </View>
      {userId!==profileUserId?<View style={{flexDirection:'row',gap:9,marginBottom:14}}>
        <Pressable disabled={busy} onPress={toggleFollow} style={[s.button,{flex:1,marginTop:0}]}><Text style={s.buttonText}>{busy?'A atualizar…':following?'A seguir':'Seguir'}</Text></Pressable>
        <Pressable onPress={onMessage} style={[s.button,{flex:1,marginTop:0,backgroundColor:C.soft}]}><Text style={[s.buttonText,{color:C.ink}]}>Mensagem</Text></Pressable>
        <Pressable onPress={onShare} style={[s.button,{marginTop:0,paddingHorizontal:14}]}><Text style={s.buttonText}>↗</Text></Pressable>
      </View>:null}
      {peopleMode?<Section title={peopleMode==='followers'?'Seguidores':'A seguir'}>
        <Pressable onPress={()=>setPeopleMode(null)} style={s.back}><Text style={s.backText}>‹ Voltar às publicações</Text></Pressable>
        {!people.length?<Text style={s.note}>Não há membros para mostrar.</Text>:people.map(person=><Pressable key={person.user_id} style={s.listRow} onPress={()=>{setPeopleMode(null);onOpenProfile?.(person.user_id);}}>
          {person.avatar_url?<Image source={{uri:person.avatar_url}} style={{width:38,height:38,borderRadius:19,backgroundColor:C.soft}}/>:<View style={{width:38,height:38,borderRadius:19,backgroundColor:C.soft,alignItems:'center',justifyContent:'center'}}><Text style={s.backText}>K</Text></View>}
          <View style={{flex:1,marginLeft:10}}><Text style={s.lineTitle}>{person.display_name||person.username||'Membro KONECTA'}</Text><Text style={s.lineDescription}>@{person.username||'membro'}</Text></View>
          <Text style={s.backText}>Ver ›</Text>
        </Pressable>)}
      </Section>:<Section title="Publicações">
        {!canViewPrivateContent?<Text style={s.note}>Este perfil é privado. Segue este membro para veres as publicações.</Text>:!posts.length?<Text style={s.note}>Ainda não existem publicações públicas.</Text>:posts.map(post=><View key={post.id} style={{paddingVertical:13,borderBottomWidth:1,borderBottomColor:C.line}}>
          <Text style={{fontSize:14,color:C.ink,lineHeight:21}}>{post.body||''}</Text><Text style={s.status}>{post.created_at?new Date(post.created_at).toLocaleString('pt-PT'):''}</Text>
        </View>)}
      </Section>}
    </>}
  </ScrollView>;
}
