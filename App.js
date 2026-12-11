import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator, Alert, FlatList, KeyboardAvoidingView, Platform,
  Pressable, RefreshControl, SafeAreaView, StatusBar, StyleSheet,
  Text, TextInput, View
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://rrczdshxyuamtomuswmv.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJyY3pkc2h4eXVhbXRvbXVzd212Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTMzNjkzODEsImV4cCI6MjEwODk0NTM4MX0.kNAHRVs4J5Z43ehGfutE6C9J0DmFzleoOxS2bi3ItCw';

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: { storage: AsyncStorage, autoRefreshToken: true, persistSession: true, detectSessionInUrl: false }
});

const COLORS = { navy: '#071D49', gold: '#E5B94B', bg: '#F3F6FB', ink: '#17243B', muted: '#718096', white: '#FFFFFF', line: '#E5EAF2' };

function Brand() {
  return <View style={styles.brand}><Text style={styles.brandText}>KONECTA<Text style={{color:COLORS.gold}}>.</Text></Text><Text style={styles.brandSub}>A tua comunidade, no teu bolso.</Text></View>;
}

function Action({ title, onPress, secondary=false, disabled=false }) {
  return <Pressable disabled={disabled} onPress={onPress} style={[styles.action, secondary && styles.actionSecondary, disabled && {opacity:.55}]}><Text style={[styles.actionText, secondary && styles.actionTextSecondary]}>{title}</Text></Pressable>;
}

export default function App() {
  const [session, setSession] = useState(null);
  const [booting, setBooting] = useState(true);
  const [tab, setTab] = useState('Início');
  const [posts, setPosts] = useState([]);
  const [profiles, setProfiles] = useState({});
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authMode, setAuthMode] = useState('login');
  const [draft, setDraft] = useState('');
  const [notifications, setNotifications] = useState([]);
  const [notificationsLoading, setNotificationsLoading] = useState(false);
  const [exploreQuery, setExploreQuery] = useState('');
  const [people, setPeople] = useState([]);
  const [peopleLoading, setPeopleLoading] = useState(false);
  const [myProfile, setMyProfile] = useState(null);

  useEffect(() => {
    supabase.auth.getSession().then(({data}) => { setSession(data.session); setBooting(false); });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, next) => setSession(next));
    return () => listener.subscription.unsubscribe();
  }, []);

  const loadFeed = async () => {
    setLoading(true);
    const { data, error } = await supabase.from('posts')
      .select('id, body, image_url, video_url, author_id, created_at, status')
      .eq('status', 'published')
      .order('created_at', { ascending: false })
      .limit(30);
    if (error) {
      Alert.alert('Não foi possível carregar o feed', error.message);
      setPosts([]);
    } else {
      const rows = data || [];
      setPosts(rows);
      const ids = [...new Set(rows.map(p => p.author_id).filter(Boolean))];
      if (ids.length) {
        const result = await supabase.from('profiles').select('user_id, display_name, username, avatar_url').in('user_id', ids);
        const map = {};
        (result.data || []).forEach(p => { map[p.user_id] = p; });
        setProfiles(map);
      }
    }
    setLoading(false);
  };

  useEffect(() => { if (session) { loadFeed(); loadMyProfile(); } }, [session]);

  const loadMyProfile = async () => {
    if (!session?.user?.id) return;
    const { data, error } = await supabase.from('profiles')
      .select('user_id, display_name, username, avatar_url')
      .eq('user_id', session.user.id).maybeSingle();
    if (!error) setMyProfile(data || null);
  };

  const loadPeople = async (term = exploreQuery) => {
    setPeopleLoading(true);
    let query = supabase.from('profiles')
      .select('user_id, display_name, username, avatar_url')
      .neq('user_id', session.user.id)
      .order('display_name', { ascending: true })
      .limit(40);
    const clean = term.trim().replace(/[%,()]/g, '');
    if (clean) query = query.or('display_name.ilike.%' + clean + '%,username.ilike.%' + clean + '%');
    const { data, error } = await query;
    if (error) Alert.alert('Explorar', error.message);
    else setPeople(data || []);
    setPeopleLoading(false);
  };

  useEffect(() => { if (session && tab === 'Explorar') loadPeople(''); }, [session, tab]);

  const loadNotifications = async () => {
    if (!session?.user?.id) return;
    setNotificationsLoading(true);
    const [normal, admin] = await Promise.all([
      supabase.from('notifications').select('id, title, body, actor_id, target_type, target_id, action_url, read_at, notification_type, created_at')
        .eq('user_id', session.user.id).order('created_at', { ascending: false }).limit(80),
      supabase.from('admin_message_recipients')
        .select('id, message_id, notification_id, read_at, created_at, admin_messages(id, sender_id, title, body, category, action_url, created_at)')
        .eq('recipient_id', session.user.id).order('created_at', { ascending: false }).limit(40)
    ]);
    const items = normal.data || [];
    const seen = new Set(items.map(n => n.id));
    const adminItems = [];
    (admin.data || []).forEach(rec => {
      const msg = Array.isArray(rec.admin_messages) ? rec.admin_messages[0] : rec.admin_messages;
      if (!msg || (rec.notification_id && seen.has(rec.notification_id))) return;
      adminItems.push({
        id: 'adm_' + rec.id, title: msg.title || 'Comunicado KONECTA',
        body: msg.body || '', read_at: rec.read_at, created_at: msg.created_at || rec.created_at,
        action_url: msg.action_url || null, notification_type: msg.category || 'admin_message'
      });
    });
    setNotifications([...items, ...adminItems].sort((a,b) => new Date(b.created_at || 0) - new Date(a.created_at || 0)));
    setNotificationsLoading(false);
  };

  const markNotificationRead = async (item) => {
    const now = new Date().toISOString();
    const isAdmin = String(item.id).startsWith('adm_');
    const query = isAdmin
      ? supabase.from('admin_message_recipients').update({ read_at: now }).eq('id', String(item.id).slice(4))
      : supabase.from('notifications').update({ read_at: now }).eq('id', item.id).eq('user_id', session.user.id);
    const { error } = await query;
    if (error) Alert.alert('Notificação', error.message);
    else setNotifications(current => current.map(n => n.id === item.id ? { ...n, read_at: now } : n));
  };

  useEffect(() => { if (session && tab === 'Notificações') loadNotifications(); }, [session, tab]);

  const signIn = async () => {
    if (!email.trim() || !password) return Alert.alert('Preenche os campos', 'Indica o email e a palavra-passe.');
    const result = authMode === 'login'
      ? await supabase.auth.signInWithPassword({ email: email.trim(), password })
      : await supabase.auth.signUp({ email: email.trim(), password });
    if (result.error) Alert.alert('Autenticação', result.error.message);
    else if (authMode === 'register' && !result.data.session) Alert.alert('Confirma o email', 'Enviámos um link de confirmação para o teu email.');
  };

  const publishPost = async () => {
    const body = draft.trim();
    if (!body) return;
    if (!session?.user?.id) return Alert.alert('Sessão necessária', 'Inicia sessão para publicar.');
    const { error } = await supabase.from('posts').insert({ body, author_id: session.user.id, status: 'published' });
    if (error) Alert.alert('Não foi possível publicar', error.message);
    else { setDraft(''); setTab('Início'); loadFeed(); Alert.alert('Publicado', 'A tua publicação foi enviada.'); }
  };

  if (booting) return <View style={styles.center}><ActivityIndicator size="large" color={COLORS.gold}/><Text style={styles.muted}>A preparar a KONECTA…</Text></View>;

  if (!session) return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.navy}/>
      <View style={styles.authHero}><Brand/><Text style={styles.heroTitle}>Liga-te ao que importa.</Text><Text style={styles.heroCopy}>Partilha ideias, acompanha a comunidade e descobre conteúdos.</Text></View>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.authCard}>
        <Text style={styles.sectionTitle}>{authMode === 'login' ? 'Entrar na KONECTA' : 'Criar conta'}</Text>
        <TextInput style={styles.input} value={email} onChangeText={setEmail} placeholder="Email" placeholderTextColor={COLORS.muted} autoCapitalize="none" keyboardType="email-address"/>
        <TextInput style={styles.input} value={password} onChangeText={setPassword} placeholder="Palavra-passe" placeholderTextColor={COLORS.muted} secureTextEntry/>
        <Action title={authMode === 'login' ? 'Entrar' : 'Criar conta'} onPress={signIn}/>
        <Pressable onPress={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}><Text style={styles.switchText}>{authMode === 'login' ? 'Ainda não tens conta? Criar conta' : 'Já tens conta? Entrar'}</Text></Pressable>
      </KeyboardAvoidingView>
      <Text style={styles.footer}>KONECTA · Feita em Angola</Text>
    </SafeAreaView>
  );

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.navy}/>
      <View style={styles.topbar}><Text style={styles.topLogo}>KONECTA<Text style={{color:COLORS.gold}}>.</Text></Text><Text style={styles.topTag}>ANGOLA</Text><Pressable onPress={() => setTab('Notificações')}><Text style={styles.logout}>Avisos</Text></Pressable><Pressable onPress={() => supabase.auth.signOut()}><Text style={styles.logout}>Sair</Text></Pressable></View>
      {tab === 'Início' && <View style={styles.page}>
        <View style={styles.welcome}><Text style={styles.welcomeTitle}>Olá, {session.user.email?.split('@')[0] || 'membro'} 👋</Text><Text style={styles.welcomeSub}>O que está a acontecer na comunidade?</Text></View>
        <Pressable style={styles.composer} onPress={() => setTab('Criar')}><Text style={styles.composerText}>Partilha uma ideia com a comunidade…</Text><Text style={styles.plus}>＋</Text></Pressable>
        <View style={styles.feedHeader}><Text style={styles.sectionTitle}>Feed da comunidade</Text><Pressable onPress={loadFeed}><Text style={styles.refresh}>Atualizar</Text></Pressable></View>
        {loading && posts.length === 0 ? <ActivityIndicator color={COLORS.navy} style={{marginTop:30}}/> : <FlatList data={posts} keyExtractor={item => String(item.id)} refreshControl={<RefreshControl refreshing={loading} onRefresh={loadFeed}/>} contentContainerStyle={{paddingBottom:24}} ListEmptyComponent={<Text style={styles.empty}>Ainda não há publicações disponíveis.</Text>} renderItem={({item}) => {
          const profile = profiles[item.author_id] || {};
          return <View style={styles.post}><View style={styles.postHead}><View style={styles.avatar}><Text style={styles.avatarText}>{(profile.display_name || profile.username || 'K').slice(0,1).toUpperCase()}</Text></View><View style={{flex:1}}><Text style={styles.author}>{profile.display_name || profile.username || 'Membro KONECTA'}</Text><Text style={styles.date}>{item.created_at ? new Date(item.created_at).toLocaleString() : ''}</Text></View></View><Text style={styles.postBody}>{item.body || 'Publicação multimédia'}</Text>{item.image_url ? <Text style={styles.mediaNote}>Imagem disponível na publicação original</Text> : null}{item.video_url ? <Text style={styles.mediaNote}>Vídeo disponível na publicação original</Text> : null}</View>;
        }}/>}
      </View>}
      {tab === 'Explorar' && <View style={styles.page}>
        <Text style={styles.sectionTitle}>Explorar pessoas</Text>
        <View style={styles.searchRow}><TextInput style={[styles.input,styles.searchInput]} value={exploreQuery} onChangeText={setExploreQuery} placeholder="Pesquisar nome ou @utilizador" placeholderTextColor={COLORS.muted} autoCapitalize="none" onSubmitEditing={() => loadPeople()}/><Pressable style={styles.searchButton} onPress={() => loadPeople()}><Text style={styles.searchButtonText}>Pesquisar</Text></Pressable></View>
        {peopleLoading ? <ActivityIndicator color={COLORS.navy} style={{marginTop:24}}/> :
          <FlatList data={people} keyExtractor={p => p.user_id} contentContainerStyle={{paddingBottom:24}}
            ListEmptyComponent={<Text style={styles.empty}>Não foram encontrados membros.</Text>}
            renderItem={({item}) => <View style={styles.personRow}><View style={styles.avatar}><Text style={styles.avatarText}>{(item.display_name || item.username || 'K').slice(0,1).toUpperCase()}</Text></View><View style={{flex:1}}><Text style={styles.author}>{item.display_name || 'Membro KONECTA'}</Text><Text style={styles.date}>{item.username ? '@' + item.username : 'Membro da comunidade'}</Text></View></View>}
          />}
      </View>}
      {tab === 'Criar' && <View style={styles.page}><Text style={styles.sectionTitle}>Criar publicação</Text><TextInput style={[styles.input,styles.draft]} multiline value={draft} onChangeText={setDraft} placeholder="O que queres partilhar?" placeholderTextColor={COLORS.muted}/><Action title="Publicar" onPress={publishPost} disabled={!draft.trim()}/></View>}
      {tab === 'Notificações' && <View style={styles.page}>
        <View style={styles.feedHeader}><Text style={styles.sectionTitle}>Notificações</Text><Pressable onPress={loadNotifications}><Text style={styles.refresh}>Atualizar</Text></Pressable></View>
        {notificationsLoading ? <ActivityIndicator color={COLORS.navy} style={{marginTop:24}}/> :
          <FlatList data={notifications} keyExtractor={item => String(item.id)} contentContainerStyle={{paddingBottom:24}}
            ListEmptyComponent={<Text style={styles.empty}>Não tens notificações neste momento.</Text>}
            renderItem={({item}) => <Pressable onPress={() => markNotificationRead(item)} style={[styles.notification, !item.read_at && styles.notificationUnread]}>
              <View style={styles.notificationDot}><Text style={styles.notificationDotText}>{item.read_at ? '✓' : '•'}</Text></View>
              <View style={{flex:1}}><Text style={styles.notificationTitle}>{item.title || 'Notificação KONECTA'}</Text><Text style={styles.notificationBody}>{item.body || 'Tens uma nova atualização.'}</Text><Text style={styles.date}>{item.created_at ? new Date(item.created_at).toLocaleString() : ''}</Text></View>
              {!item.read_at ? <Text style={styles.unreadLabel}>NOVA</Text> : null}
            </Pressable>}
          />}
      </View>}
      {tab === 'Mensagens' && <View style={styles.page}><Text style={styles.sectionTitle}>Mensagens</Text><Text style={styles.empty}>A interface nativa de mensagens e tempo real será integrada na próxima etapa.</Text></View>}
      {tab === 'Perfil' && <View style={styles.page}><Text style={styles.sectionTitle}>O meu perfil</Text><View style={styles.profileCard}><View style={styles.avatarLarge}><Text style={styles.avatarLargeText}>{(myProfile?.display_name || myProfile?.username || session.user.email || 'K').slice(0,1).toUpperCase()}</Text></View><Text style={styles.author}>{myProfile?.display_name || 'Membro KONECTA'}</Text><Text style={styles.date}>{myProfile?.username ? '@' + myProfile.username : session.user.email}</Text><Text style={styles.date}>{session.user.email}</Text><Pressable onPress={loadMyProfile}><Text style={styles.refresh}>Atualizar perfil</Text></Pressable></View><Action title="Terminar sessão" secondary onPress={() => supabase.auth.signOut()}/></View>}
      <View style={styles.bottom}>{['Início','Explorar','Criar','Mensagens','Avisos','Perfil'].map((name, i) => <Pressable key={name} onPress={() => setTab(name === 'Avisos' ? 'Notificações' : name)} style={styles.navItem}><Text style={[styles.navIcon, (tab === name || (name === 'Avisos' && tab === 'Notificações')) && styles.navActive]}>{['⌂','⌕','＋','✉','♧','◉'][i]}</Text><Text style={[styles.navLabel, tab === name && styles.navActive]}>{name}</Text></Pressable>)}</View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:{flex:1,backgroundColor:COLORS.bg}, center:{flex:1,alignItems:'center',justifyContent:'center',gap:12,backgroundColor:COLORS.bg}, muted:{color:COLORS.muted,marginTop:8},
  authHero:{backgroundColor:COLORS.navy,paddingHorizontal:26,paddingTop:34,paddingBottom:42,borderBottomLeftRadius:28,borderBottomRightRadius:28},brand:{marginBottom:34},brandText:{fontSize:29,fontWeight:'900',letterSpacing:1,color:'#fff'},brandSub:{fontSize:12,color:'#CFD8E8',marginTop:4},heroTitle:{fontSize:27,fontWeight:'800',color:'#fff'},heroCopy:{fontSize:14,color:'#D4DCEC',marginTop:8,lineHeight:21},
  authCard:{margin:20,marginTop:-18,backgroundColor:'#fff',borderRadius:20,padding:20,elevation:3},sectionTitle:{fontSize:19,fontWeight:'800',color:COLORS.ink,marginBottom:14},input:{backgroundColor:'#F7F9FC',borderWidth:1,borderColor:COLORS.line,borderRadius:12,paddingHorizontal:14,paddingVertical:13,fontSize:15,color:COLORS.ink,marginBottom:12},action:{backgroundColor:COLORS.navy,padding:15,borderRadius:12,alignItems:'center',marginTop:4},actionSecondary:{backgroundColor:'#E9EEF7'},actionText:{color:'#fff',fontWeight:'800',fontSize:15},actionTextSecondary:{color:COLORS.navy},switchText:{textAlign:'center',color:COLORS.navy,fontWeight:'700',marginTop:18},footer:{textAlign:'center',color:COLORS.muted,marginTop:'auto',marginBottom:20,fontSize:12},
  topbar:{height:58,backgroundColor:COLORS.navy,flexDirection:'row',alignItems:'center',paddingHorizontal:18,gap:12},topLogo:{fontSize:20,fontWeight:'900',color:'#fff',letterSpacing:.5},topTag:{fontSize:9,color:'#CFD8E8',letterSpacing:2,flex:1},logout:{color:'#fff',fontWeight:'700',padding:8},
  page:{flex:1,paddingHorizontal:16,paddingTop:18},welcome:{marginBottom:16},welcomeTitle:{fontSize:22,fontWeight:'900',color:COLORS.ink},welcomeSub:{color:COLORS.muted,marginTop:4,fontSize:13},composer:{backgroundColor:'#fff',borderRadius:14,padding:16,flexDirection:'row',alignItems:'center',borderWidth:1,borderColor:COLORS.line,marginBottom:20},composerText:{color:COLORS.muted,flex:1},plus:{fontSize:24,color:COLORS.navy,fontWeight:'700'},feedHeader:{flexDirection:'row',alignItems:'center',justifyContent:'space-between'},refresh:{color:COLORS.navy,fontWeight:'700'},post:{backgroundColor:'#fff',padding:15,borderRadius:16,marginBottom:12,borderWidth:1,borderColor:COLORS.line},postHead:{flexDirection:'row',alignItems:'center',gap:10,marginBottom:12},avatar:{width:38,height:38,borderRadius:19,backgroundColor:'#E8EEF8',alignItems:'center',justifyContent:'center'},avatarText:{fontWeight:'900',color:COLORS.navy},author:{fontWeight:'800',color:COLORS.ink,fontSize:14},date:{fontSize:11,color:COLORS.muted,marginTop:3},postBody:{fontSize:15,lineHeight:22,color:COLORS.ink},mediaNote:{color:COLORS.muted,fontSize:12,marginTop:10},empty:{color:COLORS.muted,textAlign:'center',lineHeight:22,marginTop:30,paddingHorizontal:18},draft:{minHeight:180,textAlignVertical:'top',paddingTop:14},bottom:{height:66,backgroundColor:'#fff',borderTopWidth:1,borderColor:COLORS.line,flexDirection:'row',justifyContent:'space-around',alignItems:'center'},navItem:{flex:1,alignItems:'center',justifyContent:'center',gap:2},navIcon:{fontSize:20,color:'#8793A6'},navLabel:{fontSize:10,color:'#8793A6'},notification:{backgroundColor:'#fff',borderRadius:14,padding:14,marginBottom:10,borderWidth:1,borderColor:COLORS.line,flexDirection:'row',alignItems:'flex-start',gap:10},notificationUnread:{borderColor:'#D9B85B',backgroundColor:'#FFFCF3'},notificationDot:{width:28,height:28,borderRadius:14,backgroundColor:'#E8EEF8',alignItems:'center',justifyContent:'center'},notificationDotText:{fontSize:18,color:COLORS.navy,fontWeight:'900'},notificationTitle:{fontSize:14,fontWeight:'800',color:COLORS.ink},notificationBody:{fontSize:13,color:COLORS.ink,marginTop:4,lineHeight:19},unreadLabel:{fontSize:9,color:'#9A7419',fontWeight:'900'},navActive:{color:COLORS.navy,fontWeight:'900'},searchRow:{flexDirection:'row',gap:8,alignItems:'center'},searchInput:{flex:1,marginBottom:12},searchButton:{backgroundColor:COLORS.navy,borderRadius:12,paddingHorizontal:14,paddingVertical:14,marginBottom:12},searchButtonText:{color:'#fff',fontWeight:'800',fontSize:12},personRow:{backgroundColor:'#fff',padding:13,borderRadius:14,marginBottom:9,borderWidth:1,borderColor:COLORS.line,flexDirection:'row',alignItems:'center',gap:12},profileCard:{backgroundColor:'#fff',padding:22,borderRadius:16,alignItems:'center',marginBottom:18,borderWidth:1,borderColor:COLORS.line},avatarLarge:{width:70,height:70,borderRadius:35,backgroundColor:'#E8EEF8',alignItems:'center',justifyContent:'center',marginBottom:12},avatarLargeText:{fontSize:28,fontWeight:'900',color:COLORS.navy}
});
