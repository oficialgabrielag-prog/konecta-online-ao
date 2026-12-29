import React, { useEffect, useState } from 'react';
import NativePostHighlightActions from './NativePostHighlightActions';
import { ProfileSectionScreens } from './ProfileSectionScreens';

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
    loadProfileOverview,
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
    let refreshTimer=null;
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
    const uid=session?.user?.id;
    let channel=null;
    if(uid){
      const refresh=()=>{if(refreshTimer)clearTimeout(refreshTimer);refreshTimer=setTimeout(()=>{if(active){void loadOwnedEntities();void loadProfileOverview?.();}},350);};
      channel=supabase.channel('konecta-profile-sync-'+uid)
        .on('postgres_changes',{event:'*',schema:'public',table:'posts',filter:'author_id=eq.'+uid},refresh)
        .on('postgres_changes',{event:'*',schema:'public',table:'videos',filter:'author_id=eq.'+uid},refresh)
        .on('postgres_changes',{event:'*',schema:'public',table:'post_media'},refresh)
        .on('postgres_changes',{event:'*',schema:'public',table:'post_reactions'},refresh)
        .on('postgres_changes',{event:'*',schema:'public',table:'follows'},refresh)
        .on('postgres_changes',{event:'*',schema:'public',table:'ideas',filter:'author_id=eq.'+uid},refresh)
        .on('postgres_changes',{event:'*',schema:'public',table:'projects',filter:'owner_id=eq.'+uid},refresh)
        .on('postgres_changes',{event:'*',schema:'public',table:'events',filter:'organizer_id=eq.'+uid},refresh)
        .on('postgres_changes',{event:'*',schema:'public',table:'organizations',filter:'owner_id=eq.'+uid},refresh)
        .on('postgres_changes',{event:'*',schema:'public',table:'communities',filter:'owner_id=eq.'+uid},refresh)
        .subscribe();
    }
    return ()=>{active=false;if(refreshTimer)clearTimeout(refreshTimer);if(channel)supabase.removeChannel(channel);};
  },[supabase,session?.user?.id]);
  return (
        <ScrollView style={styles.profilePage} showsVerticalScrollIndicator={false} onScroll={handleMainScroll} scrollEventThrottle={16} contentContainerStyle={{paddingBottom:32}}>
            <View style={{height:184,backgroundColor:'#0A66F0',overflow:'hidden',borderBottomLeftRadius:22,borderBottomRightRadius:22}}>
              {myProfile?.cover_url ? <Image source={{uri:myProfile.cover_url}} style={{width:'100%',height:'100%',position:'absolute'}} resizeMode="cover"/> : null}
              <View style={{position:'absolute',left:20,top:22,right:118}}><Text style={{fontSize:11,fontWeight:'900',letterSpacing:2,color:'#DCEBFF'}}>KONECTA · PERFIL</Text><Text style={{fontSize:24,fontWeight:'900',color:'#FFFFFF',marginTop:7}}>A tua presença.</Text><Text style={{fontSize:12,color:'#EAF2FF',marginTop:3}}>Mostra à comunidade quem és.</Text></View>
              <Pressable onPress={changeCover} disabled={avatarSaving} style={{position:'absolute',right:14,top:18,backgroundColor:'rgba(255,255,255,0.20)',borderWidth:1,borderColor:'rgba(255,255,255,0.55)',borderRadius:12,paddingHorizontal:11,paddingVertical:9}}><Text style={{fontSize:11,fontWeight:'900',color:'#FFFFFF'}}>{avatarSaving?'A guardar…':'Editar capa'}</Text></Pressable>
              <View style={{position:'absolute',right:-24,bottom:-54,width:170,height:170,borderRadius:85,borderWidth:25,borderColor:'rgba(255,255,255,0.12)'}}/>
            </View>
            <View style={{paddingHorizontal:16,marginTop:-52}}>
            <View style={[styles.profileIdentity,{backgroundColor:'#FFFFFF',borderRadius:18,padding:15,borderWidth:1,borderColor:'#E8EEF6',shadowColor:'#102B50',shadowOpacity:0.07,shadowRadius:16,shadowOffset:{width:0,height:5},elevation:3}]}>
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
            <View style={[styles.profileStats,{marginTop:14,backgroundColor:'#FFFFFF',borderRadius:16,paddingVertical:16,borderWidth:1,borderColor:'#E8EEF6'}]}>
              <View style={styles.profileStat}><Text style={styles.profileStatNumber}>{profileStats.posts}</Text><Text style={styles.profileStatLabel}>Publicações</Text></View>
              <Pressable style={styles.profileStat} onPress={() => {setTab('Explorar');loadPeople('');}}><Text style={styles.profileStatNumber}>{profileStats.followers}</Text><Text style={styles.profileStatLabel}>Seguidores</Text></Pressable>
              <Pressable style={styles.profileStat} onPress={() => {setTab('Explorar');loadPeople('');}}><Text style={styles.profileStatNumber}>{profileStats.following}</Text><Text style={styles.profileStatLabel}>A seguir</Text></Pressable>
            </View>
            <View style={{marginTop:10,paddingHorizontal:14,paddingVertical:13,borderRadius:13,backgroundColor:'#F4F7FC',borderWidth:1,borderColor:'#E8EEF6',flexDirection:'row',alignItems:'center',justifyContent:'space-between'}}><Text style={{fontSize:12,fontWeight:'800',color:'#23436F'}}>Visitas ao teu perfil</Text><Text style={{fontSize:15,fontWeight:'900',color:'#0866FF'}}>{profileStats.views||0}</Text></View>
            <View style={[styles.profileButtons,{marginTop:13,gap:9}]}>
              <Pressable style={[styles.profileEditButton,{borderRadius:13}]} onPress={() => setProfileTab(profileTab==='Editar perfil'?'Posts':'Editar perfil')}><Text style={styles.profileEditText}>Editar perfil</Text></Pressable>
              <Pressable style={[styles.profileMessageButton,{borderRadius:13}]} onPress={() => setTab('Definições')}><Text style={styles.profileMessageText}>Definições</Text></Pressable>
            </View>
            {profileTab==='Editar perfil' ? <View style={styles.profileEditForm}>
              <Text style={styles.profileFormTitle}>Editar informações</Text>
              <TextInput style={styles.input} value={profileNameDraft} onChangeText={setProfileNameDraft} placeholder="Nome de apresentação" placeholderTextColor={COLORS.muted}/>
              <TextInput style={styles.input} value={profileUsernameDraft} onChangeText={setProfileUsernameDraft} placeholder="Nome de utilizador" placeholderTextColor={COLORS.muted} autoCapitalize="none"/>
              <Action title={profileSaving?'A guardar…':'Guardar perfil'} disabled={profileSaving} onPress={saveProfile}/>
              <Pressable onPress={loadMyProfile}><Text style={styles.refresh}>Actualizar perfil</Text></Pressable>
              <Pressable style={{paddingVertical:12}} onPress={() => supabase.auth.signOut()}><Text style={{color:COLORS.danger,fontWeight:'700'}}>Terminar sessão</Text></Pressable>
            </View> : <>
              <View style={{marginTop:20,marginBottom:7}}><Text style={{fontSize:16,fontWeight:'900',color:'#172B4D'}}>O teu espaço</Text><Text style={{fontSize:11,color:'#74839A',marginTop:3}}>20 experiências próprias ligadas aos teus dados.</Text></View>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={[styles.profileTabs,{paddingVertical:11}]}>
                {['Posts','Vídeos','Fotografias','Destaques','Mais populares','Ideias','Projectos','Eventos','Organizações','Comunidades','Actividade','Estatísticas','Portefólio','Colecções','Interacções','Seguidores','A seguir','Sobre','Identidade','Editar perfil'].map(label=><Pressable key={label} onPress={()=>setProfileTab(label)} style={[styles.profileTab,profileTab===label&&styles.profileTabActive]}><Text style={[styles.profileTabText,profileTab===label&&styles.profileTabTextActive]}>{label}</Text></Pressable>)}
              </ScrollView>
              <ProfileSectionScreens
                section={profileTab}
                posts={profilePosts}
                ideas={profileIdeas}
                projects={profileProjects}
                events={profileEvents}
                organizations={profileOrganizations}
                communities={profileCommunities}
                stats={profileStats}
                profile={myProfile}
                setSection={setProfileTab}
                setTab={setTab}
                onOpenPost={post=>{if(post.video?.video_url){setSelectedVideo?.({...post.video,author_id:session.user.id});setTab('Vídeos');return;}void loadPostComments(post.id,{post:{...post,author_id:session.user.id,video_url:null}});}}
                onOpenEntity={(kind,id)=>{setSelectedEntity({kind,id,returnTab:'Perfil'});setTab('Detalhes');}}
              />
              {(profileTab==='Posts'||profileTab==='Vídeos') ? <NativePostHighlightActions supabase={supabase} session={session} posts={profilePosts.filter(p=>p.status==='published'||!p.status)}/> : null}
              <Text style={styles.profileFooter}>KONECTA · {profileTab}</Text>
            </>}
            </View>
          </ScrollView>
  );
}
