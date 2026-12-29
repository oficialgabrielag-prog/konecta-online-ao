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
            <View style={{paddingHorizontal:16,paddingTop:14}}>
              <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',paddingBottom:14,borderBottomWidth:1,borderBottomColor:'#E8EDF3'}}>
                <View><Text style={{fontSize:25,fontWeight:'900',letterSpacing:-0.6,color:'#17212F'}}>Perfil</Text><Text style={{fontSize:12,letterSpacing:1.8,color:'#7C8795',marginTop:3}}>KONECTA</Text></View>
                <Pressable onPress={changeCover} disabled={avatarSaving} style={{paddingHorizontal:12,paddingVertical:9,borderRadius:10,backgroundColor:'#F2F6FC'}}><Text style={{fontSize:11,fontWeight:'800',color:'#0A66F0'}}>Editar capa</Text></Pressable>
              </View>
              <View style={{flexDirection:'row',alignItems:'center',gap:14,paddingTop:16,paddingBottom:12}}>
                <Pressable onPress={changeAvatar} disabled={avatarSaving} style={{width:108,height:108,borderRadius:54,borderWidth:2,borderColor:'#D8DDE5',padding:4,backgroundColor:'#FFFFFF'}}>
                  {myProfile?.avatar_url ? <Image source={{uri:myProfile.avatar_url}} style={{width:'100%',height:'100%',borderRadius:46}}/> : <View style={[styles.profileAvatarFallback,{width:'100%',height:'100%',borderRadius:46}]}><Text style={styles.profileAvatarInitial}>{(myProfile?.display_name || myProfile?.username || session.user.email || 'K').slice(0,1).toUpperCase()}</Text></View>}
                </Pressable>
                <View style={{flex:1,flexDirection:'row',justifyContent:'space-between',alignItems:'center'}}>
                  {[['posts',profileStats.posts||0,'Publicações'],['followers',profileStats.followers||0,'Seguidores'],['following',profileStats.following||0,'A seguir'],['videos',profilePosts.filter(p=>p.video?.video_url||p.video_url).length,'Vídeos']].map(([key,value,label])=><Pressable key={key} onPress={()=>{if(key==='followers'||key==='following'){setTab('Explorar');loadPeople('');}else if(key==='videos')setProfileTab('Vídeos');else setProfileTab('Posts');}} style={{flex:1,alignItems:'center'}}>
                    <Text style={{fontSize:19,fontWeight:'900',color:'#17212F'}}>{value}</Text><Text numberOfLines={1} style={{fontSize:10.5,color:'#303B49',marginTop:3}}>{label}</Text>
                  </Pressable>)}
                </View>
              </View>
              <View style={{paddingBottom:12}}>
                <View style={{flexDirection:'row',alignItems:'center',gap:5}}><Text style={{fontSize:23,fontWeight:'900',color:'#17212F'}}>{myProfile?.display_name || 'Membro KONECTA'}</Text>{myProfile?.is_verified===true?<BadgeCheck size={18} color="#0A66F0" fill="#0A66F0"/>:null}</View>
                <Text style={{fontSize:14,color:'#707B89',marginTop:2}}>{myProfile?.username?'@'+myProfile.username:session.user.email}</Text>
                {!!(myProfile?.municipality||myProfile?.province)?<Text style={{fontSize:13,color:'#303B49',marginTop:6}}>⌖ {[myProfile?.municipality,myProfile?.province].filter(Boolean).join(' · ')}</Text>:null}
                <Text style={{fontSize:14,color:'#263241',lineHeight:20,marginTop:7}}>{myProfile?.bio||'A tua presença na comunidade KONECTA.'}</Text>
                {avatarSaving?<Text style={styles.profileHint}>A actualizar fotografia…</Text>:null}
              </View>
              <View style={{flexDirection:'row',gap:9,marginTop:2,marginBottom:14}}>
                <Pressable style={[styles.profileEditButton,{flex:1,borderRadius:12,minHeight:46}]} onPress={()=>setProfileTab(profileTab==='Editar perfil'?'Posts':'Editar perfil')}><Text style={styles.profileEditText}>Editar perfil</Text></Pressable>
                <Pressable style={[styles.profileMessageButton,{flex:1,borderRadius:12,minHeight:46}]} onPress={()=>setTab('Definições')}><Text style={styles.profileMessageText}>Definições</Text></Pressable>
              </View>
              <View style={{paddingHorizontal:1,paddingVertical:5}}><Text style={{fontSize:11,color:'#718096'}}>Visitas ao perfil · <Text style={{fontWeight:'900',color:'#0A66F0'}}>{profileStats.views||0}</Text></Text></View>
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
