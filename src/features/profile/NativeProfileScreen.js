import React from 'react';

export default function NativeProfileScreen(props) {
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
    signOut,
    styles,
    supabase
  } = props;
  return (
        <ScrollView style={styles.profilePage} showsVerticalScrollIndicator={false} onScroll={handleMainScroll} scrollEventThrottle={16} contentContainerStyle={{paddingBottom:24}}>
            {myProfile?.cover_url ? <Image source={{uri:myProfile.cover_url}} style={styles.profileCover} resizeMode="cover"/> : null}
            <View style={styles.profileIdentity}>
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
            <View style={styles.profileStats}>
              <View style={styles.profileStat}><Text style={styles.profileStatNumber}>{profileStats.posts}</Text><Text style={styles.profileStatLabel}>Publicações</Text></View>
              <Pressable style={styles.profileStat} onPress={() => {setTab('Explorar');loadPeople('');}}><Text style={styles.profileStatNumber}>{profileStats.followers}</Text><Text style={styles.profileStatLabel}>Seguidores</Text></Pressable>
              <Pressable style={styles.profileStat} onPress={() => {setTab('Explorar');loadPeople('');}}><Text style={styles.profileStatNumber}>{profileStats.following}</Text><Text style={styles.profileStatLabel}>A seguir</Text></Pressable>
            </View>
            <View style={styles.profileButtons}>
              <Pressable style={styles.profileEditButton} onPress={() => setProfileTab(profileTab==='Mais'?'Posts':'Mais')}><Text style={styles.profileEditText}>Editar perfil</Text></Pressable>
              <Pressable style={styles.profileMessageButton} onPress={() => setTab('Definições')}><Text style={styles.profileMessageText}>Definições</Text></Pressable>
            </View>
            {profileTab==='Mais' ? <View style={styles.profileEditForm}>
              <Text style={styles.profileFormTitle}>Editar informações</Text>
              <TextInput style={styles.input} value={profileNameDraft} onChangeText={setProfileNameDraft} placeholder="Nome de apresentação" placeholderTextColor={COLORS.muted}/>
              <TextInput style={styles.input} value={profileUsernameDraft} onChangeText={setProfileUsernameDraft} placeholder="Nome de utilizador" placeholderTextColor={COLORS.muted} autoCapitalize="none"/>
              <Action title={profileSaving?'A guardar…':'Guardar perfil'} disabled={profileSaving} onPress={saveProfile}/>
              <Pressable onPress={loadMyProfile}><Text style={styles.refresh}>Atualizar perfil</Text></Pressable>
              <Pressable style={{paddingVertical:12}} onPress={() => supabase.auth.signOut()}><Text style={{color:COLORS.danger,fontWeight:'700'}}>Terminar sessão</Text></Pressable>
            </View> : <>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.profileTabs}>
                {['Posts','Videos','Ideias','Projectos','Eventos','Mais'].map(label=><Pressable key={label} onPress={()=>setProfileTab(label)} style={[styles.profileTab,profileTab===label&&styles.profileTabActive]}><Text style={[styles.profileTabText,profileTab===label&&styles.profileTabTextActive]}>{label}</Text></Pressable>)}
              </ScrollView>
              {profileTab==='Posts' || profileTab==='Videos' || profileTab==='Ideias' || profileTab==='Mais' ?
                <View style={styles.profileGrid}>
                  {profilePosts.filter(p=>profileTab==='Posts'||profileTab==='Mais'||(profileTab==='Videos'&&p.video)||(profileTab==='Ideias'&&!p.video&&!p.image_url)).map(p=>
                    <Pressable key={p.id} style={styles.profileGridTile} onPress={()=>{if(p.video?.video_url){setSelectedVideo?.({...p.video,author_id:session.user.id});setTab('Vídeos');return;}const snapshot={...p,author_id:session.user.id,video_url:null};void loadPostComments(p.id,{post:snapshot});}}>
                      {p.image_url ? <Image source={{uri:p.image_url}} style={styles.profileGridImage}/> : p.video?.thumbnail_url ? <Image source={{uri:p.video.thumbnail_url}} style={styles.profileGridImage}/> : <View style={styles.profileGridText}><Text style={styles.profileGridTextBody} numberOfLines={5}>{p.body || 'Publicação KONECTA'}</Text>{p.video ? <View style={{flexDirection:'row',alignItems:'center',gap:4}}><Play size={13} color={COLORS.white}/><Text style={styles.profileGridVideo}>Vídeo</Text></View> : null}</View>}
                    </Pressable>)}
                  {!profilePosts.length ? <Text style={styles.empty}>Ainda não tens publicações publicadas.</Text> : null}
                </View> : profileTab==='Projectos' ?
                <View style={styles.profileList}>{projects.filter(p=>p.owner_id===session.user.id).map(p=><Pressable key={p.id} style={styles.profileListRow} onPress={()=>{setSelectedEntity({kind:'project',id:p.id,returnTab:'Perfil'});setTab('Detalhes');}}><Text style={styles.author}>{p.title}</Text><Text style={styles.date}>{p.description || 'Projeto KONECTA'}</Text></Pressable>)}{!projects.some(p=>p.owner_id===session.user.id)?<Text style={styles.empty}>Os teus projetos aparecerão aqui.</Text>:null}</View> :
                <View style={styles.profileList}><Text style={styles.empty}>Os teus eventos aparecerão aqui quando forem carregados.</Text></View>}
              <Text style={styles.profileFooter}>KONECTA · {profileTab}</Text>
            </>}
          </ScrollView>
  );
}
