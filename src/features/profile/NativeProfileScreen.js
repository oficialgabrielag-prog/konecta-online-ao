import React, { useEffect, useState } from 'react';
import NativePostHighlightActions from './NativePostHighlightActions';

export default function NativeProfileScreen(props) {
  const [profileIdeas,setProfileIdeas]=useState([]);
  const [profileEvents,setProfileEvents]=useState([]);
  const [profileOrganizations,setProfileOrganizations]=useState([]);
  const [profileCommunities,setProfileCommunities]=useState([]);
  const [profileProjects,setProfileProjects]=useState([]);
  const {
    Action,
    profileStats = { posts: 0, followers: 0, following: 0 },
    profilePosts = [],
    BadgeCheck,
    COLORS,
    Image,
    Play,
    Plus,
    Pressable,
    ScrollView,
    Text,
    TextInput,
    View,
    avatarSaving,
    changeAvatar,
    changeCover,
    following,
    followers,
    handleMainScroll,
    loadMyProfile,
    loadPeople,
    loadPostComments,
    myProfile,
    posts,
    profileNameDraft,
    profileSaving,
    profileTab,
    profileUsernameDraft,
    projects,
    saveProfile,
    session,
    setProfileNameDraft,
    setProfileTab,
    setProfileUsernameDraft,
    setSelectedEntity,
    setSelectedVideo,
    setTab,
    styles,
    supabase
  } = props;
  useEffect(()=>{
    let active=true;
    const loadOwnedEntities=async()=>{
      if(!session?.user?.id)return;
      const uid=session.user.id;
      const [ideasResult,eventsResult,organizationsResult,communitiesResult,projectsResult]=await Promise.all([
        supabase.from('ideas').select('id,title,summary,category,status,created_at').eq('author_id',uid).order('created_at',{ascending:false}).limit(40),
        supabase.from('events').select('id,title,event_type,starts_at,status,venue,cover_photo_url').eq('organizer_id',uid).order('starts_at',{ascending:true}).limit(40),
        supabase.from('organizations').select('id,name,category,verification_status').eq('owner_id',uid).order('created_at',{ascending:false}).limit(40),
        supabase.from('communities').select('id,name,description').eq('owner_id',uid).order('created_at',{ascending:false}).limit(40),
        supabase.from('projects').select('id,owner_id,title,description,category,status').eq('owner_id',uid).order('created_at',{ascending:false}).limit(40)
      ]);
      if(!active)return;
      if(!ideasResult.error)setProfileIdeas(ideasResult.data||[]);
      if(!eventsResult.error)setProfileEvents(eventsResult.data||[]);
      if(!organizationsResult.error)setProfileOrganizations(organizationsResult.data||[]);
      if(!communitiesResult.error)setProfileCommunities(communitiesResult.data||[]);
      if(!projectsResult.error)setProfileProjects(projectsResult.data||[]);
    };
    void loadOwnedEntities();
    return ()=>{active=false;};
  },[supabase,session?.user?.id]);
  return (
        <ScrollView style={styles.profilePage} showsVerticalScrollIndicator={false} onScroll={handleMainScroll} scrollEventThrottle={16} contentContainerStyle={{paddingBottom:32}}>
            <View style={{height:174,backgroundColor:'#0866FF',overflow:'hidden',borderBottomLeftRadius:24,borderBottomRightRadius:24}}>
              {myProfile?.cover_url ? <Image source={{uri:myProfile.cover_url}} style={{width:'100%',height:'100%',position:'absolute'}} resizeMode="cover"/> : null}
              <View style={{position:'absolute',left:20,top:22,right:118}}><Text style={{fontSize:11,fontWeight:'900',letterSpacing:2,color:'#DCEBFF'}}>KONECTA · PERFIL</Text><Text style={{fontSize:24,fontWeight:'900',color:'#FFFFFF',marginTop:7}}>A tua presença.</Text><Text style={{fontSize:12,color:'#EAF2FF',marginTop:3}}>Mostra à comunidade quem és.</Text></View>
              <Pressable onPress={changeCover} disabled={avatarSaving} style={{position:'absolute',right:14,top:18,backgroundColor:'rgba(255,255,255,0.20)',borderWidth:1,borderColor:'rgba(255,255,255,0.55)',borderRadius:12,paddingHorizontal:11,paddingVertical:9}}><Text style={{fontSize:11,fontWeight:'900',color:'#FFFFFF'}}>{avatarSaving?'A guardar…':'Editar capa'}</Text></Pressable>
              <View style={{position:'absolute',right:-24,bottom:-54,width:170,height:170,borderRadius:85,borderWidth:25,borderColor:'rgba(255,255,255,0.12)'}}/>
            </View>
            <View style={{paddingHorizontal:16,marginTop:-48}}>
            <View style={[styles.profileIdentity,{backgroundColor:'#FFFFFF',borderRadius:20,padding:13,shadowColor:'#0B3D91',shadowOpacity:0.10,shadowRadius:14,elevation:3}]}>
              <Pressable onPress={changeAvatar} disabled={avatarSaving} style={styles.profileAvatarWrap}>
                {myProfile?.avatar_url ? <Image source={{uri:myProfile.avatar_url}} style={styles.profileAvatar}/> : <View style={styles.profileAvatarFallback}><Text style={styles.profileAvatarInitial}>{(myProfile?.display_name || myProfile?.username || session.user.email || 'K').slice(0,1).toUpperCase()}</Text></View>}
                <View style={styles.profileAvatarEdit}><Plus size={22} color={COLORS.white}/></View>
              </Pressable>
              <View style={styles.profileIdentityText}>
                <View style={{flexDirection:'row',alignItems:'center',gap:5}}><Text style={styles.profileName}>{myProfile?.display_name || 'Membro KONECTA'}</Text>{myProfile?.is_verified === true ? <BadgeCheck size={17} color={COLORS.primary} fill={COLORS.primary}/> : null}</View>
                <Text style={styles.profileUsername}>{myProfile?.username ? '@'+myProfile.username : session.user.email}</Text>
                {myProfile?.bio ? <Text style={styles.profileBio}>{myProfile.bio}</Text> : <Text style={styles.profileBio}>A tua presença na comunidade KONECTA.</Text>}
                {avatarSaving ? <Text style={styles.profileHint}>A atualizar fotografia…</Text> : null}
              </View>
            </View>
            <View style={[styles.profileStats,{marginTop:14,backgroundColor:'#F2F6FF',borderRadius:16,paddingVertical:15}]}>
              <View style={styles.profileStat}><Text style={styles.profileStatNumber}>{profileStats.posts}</Text><Text style={styles.profileStatLabel}>Publicações</Text></View>
              <Pressable style={styles.profileStat} onPress={() => {setTab('Explorar');loadPeople('');}}><Text style={styles.profileStatNumber}>{profileStats.followers}</Text><Text style={styles.profileStatLabel}>Seguidores</Text></Pressable>
              <Pressable style={styles.profileStat} onPress={() => {setTab('Explorar');loadPeople('');}}><Text style={styles.profileStatNumber}>{profileStats.following}</Text><Text style={styles.profileStatLabel}>A seguir</Text></Pressable>
            </View>
            <View style={{marginTop:9,paddingHorizontal:13,paddingVertical:11,borderRadius:13,backgroundColor:'#EAF2FF',flexDirection:'row',alignItems:'center',justifyContent:'space-between'}}><Text style={{fontSize:12,fontWeight:'800',color:'#23436F'}}>Visitas ao teu perfil</Text><Text style={{fontSize:15,fontWeight:'900',color:'#0866FF'}}>{profileStats.views||0}</Text></View>
            <View style={[styles.profileButtons,{marginTop:13,gap:9}]}>
              <Pressable style={[styles.profileEditButton,{borderRadius:13}]} onPress={() => setProfileTab(profileTab==='Mais'?'Posts':'Mais')}><Text style={styles.profileEditText}>Editar perfil</Text></Pressable>
              <Pressable style={[styles.profileMessageButton,{borderRadius:13}]} onPress={() => setTab('Definições')}><Text style={styles.profileMessageText}>Definições</Text></Pressable>
            </View>
            {profileTab==='Mais' ? <View style={styles.profileEditForm}>
              <Text style={styles.profileFormTitle}>Editar informações</Text>
              <TextInput style={styles.input} value={profileNameDraft} onChangeText={setProfileNameDraft} placeholder="Nome de apresentação" placeholderTextColor={COLORS.muted}/>
              <TextInput style={styles.input} value={profileUsernameDraft} onChangeText={setProfileUsernameDraft} placeholder="Nome de utilizador" placeholderTextColor={COLORS.muted} autoCapitalize="none"/>
              <Action title={profileSaving?'A guardar…':'Guardar perfil'} disabled={profileSaving} onPress={saveProfile}/>
              <Pressable onPress={loadMyProfile}><Text style={styles.refresh}>Atualizar perfil</Text></Pressable>
              <Pressable style={{paddingVertical:12}} onPress={() => supabase.auth.signOut()}><Text style={{color:COLORS.danger,fontWeight:'700'}}>Terminar sessão</Text></Pressable>
            </View> : <>
              <View style={{marginTop:16,marginBottom:5}}><Text style={{fontSize:16,fontWeight:'900',color:'#172B4D'}}>O teu conteúdo</Text><Text style={{fontSize:11,color:'#74839A',marginTop:3}}>Publicações, vídeos e projetos num só lugar.</Text></View>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={[styles.profileTabs,{paddingVertical:10}]}>
                {['Posts','Vídeos','Destaques','Mais destacados','Ideias','Projectos','Eventos','Organizações','Comunidades','Mais'].map(label=><Pressable key={label} onPress={()=>setProfileTab(label)} style={[styles.profileTab,profileTab===label&&styles.profileTabActive]}><Text style={[styles.profileTabText,profileTab===label&&styles.profileTabTextActive]}>{label}</Text></Pressable>)}
              </ScrollView>
              {profileTab==='Posts' || profileTab==='Vídeos' || profileTab==='Destaques' || profileTab==='Mais destacados' || profileTab==='Mais' ?
                <>
                <View style={styles.profileGrid}>
                  {(profileTab==='Destaques'?profilePosts.filter(p=>!p.video).slice(0,3):profileTab==='Mais destacados'?[...profilePosts].sort((a,b)=>(Number(b.likes_count)||0)-(Number(a.likes_count)||0)).slice(0,3):profilePosts.filter(p=>profileTab==='Posts'||profileTab==='Mais'||(profileTab==='Vídeos'&&p.video))).map(p=>
                    <Pressable key={p.id} style={styles.profileGridTile} onPress={()=>{if(p.video?.video_url){setSelectedVideo?.({...p.video,author_id:session.user.id});setTab('Vídeos');return;}const snapshot={...p,author_id:session.user.id,video_url:null};void loadPostComments(p.id,{post:snapshot});}}>
                      {p.image_url ? <Image source={{uri:p.image_url}} style={styles.profileGridImage}/> : p.video?.thumbnail_url ? <Image source={{uri:p.video.thumbnail_url}} style={styles.profileGridImage}/> : <View style={styles.profileGridText}><Text style={styles.profileGridTextBody} numberOfLines={5}>{p.body || 'Publicação KONECTA'}</Text>{p.video ? <View style={{flexDirection:'row',alignItems:'center',gap:4}}><Play size={13} color={COLORS.white}/><Text style={styles.profileGridVideo}>Vídeo</Text></View> : null}</View>}
                    </Pressable>)}
                  {!profilePosts.length ? <Text style={styles.empty}>Ainda não tens publicações publicadas.</Text> : null}
                </View>
                {(profileTab==='Posts' || profileTab==='Vídeos') ? <NativePostHighlightActions supabase={supabase} session={session} posts={profilePosts.filter(p => p.status === 'published' || !p.status)} /> : null}
                </> : profileTab==='Projectos' ?
                <View style={styles.profileList}>{profileProjects.map(p=><Pressable key={p.id} style={styles.profileListRow} onPress={()=>{setSelectedEntity({kind:'project',id:p.id,returnTab:'Perfil'});setTab('Detalhes');}}><Text style={styles.author}>{p.title}</Text><Text style={styles.date}>{p.description || 'Projeto KONECTA'}</Text></Pressable>)}{!profileProjects.length?<Text style={styles.empty}>Os teus projetos aparecerão aqui.</Text>:null}</View> : profileTab==='Ideias' ?
                <View style={styles.profileList}>{profileIdeas.map(item=><Pressable key={item.id} style={styles.profileListRow} onPress={()=>{setSelectedEntity({kind:'idea',id:item.id,returnTab:'Perfil'});setTab('Detalhes');}}><Text style={styles.author}>{item.title}</Text><Text style={styles.date}>{item.category||'Ideia'} · {item.status||'Submetida'}</Text><Text style={styles.date}>{item.summary||'Proposta publicada na KONECTA.'}</Text></Pressable>)}{!profileIdeas.length?<Text style={styles.empty}>Ainda não publicaste ideias.</Text>:null}</View> : profileTab==='Eventos' ?
                <View style={styles.profileList}>{profileEvents.map(item=><Pressable key={item.id} style={styles.profileListRow} onPress={()=>{setSelectedEntity({kind:item.event_type==='workshop'?'workshop':'event',id:item.id,returnTab:'Perfil'});setTab('Detalhes');}}><Text style={styles.author}>{item.title}</Text><Text style={styles.date}>{item.event_type==='workshop'?'Workshop':'Evento'} · {item.starts_at?new Date(item.starts_at).toLocaleString('pt-AO'):'Data a definir'}</Text><Text style={styles.date}>{item.venue||'Angola'} · {item.status||'Agendado'}</Text></Pressable>)}{!profileEvents.length?<Text style={styles.empty}>Ainda não organizaste eventos ou workshops.</Text>:null}</View> : profileTab==='Organizações' ?
                <View style={styles.profileList}>{profileOrganizations.map(item=><Pressable key={item.id} style={styles.profileListRow} onPress={()=>{setSelectedEntity({kind:'organization',id:item.id,returnTab:'Perfil'});setTab('Detalhes');}}><Text style={styles.author}>{item.name}</Text><Text style={styles.date}>{item.category||'Organização'} · {item.verification_status==='verified'?'Verificada':'Por verificar'}</Text></Pressable>)}{!profileOrganizations.length?<Text style={styles.empty}>Ainda não criaste organizações.</Text>:null}</View> : profileTab==='Comunidades' ?
                <View style={styles.profileList}>{profileCommunities.map(item=><Pressable key={item.id} style={styles.profileListRow} onPress={()=>{setSelectedEntity({kind:'community',id:item.id,returnTab:'Perfil'});setTab('Detalhes');}}><Text style={styles.author}>{item.name}</Text><Text style={styles.date}>{item.description||'Comunidade KONECTA'}</Text></Pressable>)}{!profileCommunities.length?<Text style={styles.empty}>Ainda não criaste comunidades.</Text>:null}</View> :
                <View style={styles.profileList}><Text style={styles.empty}>Seleciona uma secção para ver o teu conteúdo.</Text></View>}
              <Text style={styles.profileFooter}>KONECTA · {profileTab}</Text>
            </>}
            </View>
          </ScrollView>
  );
}
