import React from 'react';

export default function NativeProfileScreen(props) {
  const {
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
    setTab,
    signOut,
    styles,
    supabase
  } = props;

  // O componente também funciona quando o controlador ainda não fornece
  // profilePosts/profileStats: usa apenas publicações reais do utilizador.
  const profilePosts = Array.isArray(props.profilePosts)
    ? props.profilePosts
    : (Array.isArray(posts) ? posts.filter(post => post?.author_id === session?.user?.id) : []);
  const countValue = value => Array.isArray(value) ? value.length : (Number(value) || 0);
  const profileStats = {
    posts: profilePosts.length,
    followers: countValue(props.profileStats?.followers ?? followers),
    following: countValue(props.profileStats?.following ?? following)
  };

  return (
    <ScrollView style={styles.profilePage} showsVerticalScrollIndicator={false} onScroll={handleMainScroll} scrollEventThrottle={16} contentContainerStyle={{paddingBottom:24}}>
      <View style={styles.profileIdentity}>
        <Pressable onPress={changeAvatar} disabled={avatarSaving} style={styles.profileAvatarWrap}>
          {myProfile?.avatar_url
            ? <Image source={{uri:myProfile.avatar_url}} style={styles.profileAvatar}/>
            : <View style={styles.profileAvatarFallback}><Text style={styles.profileAvatarInitial}>{(myProfile?.display_name || myProfile?.username || session?.user?.email || 'K').slice(0,1).toUpperCase()}</Text></View>}
          <View style={styles.profileAvatarEdit}><Plus size={22} color={COLORS.white}/></View>
        </Pressable>
        <View style={styles.profileIdentityText}>
          <View style={{flexDirection:'row',alignItems:'center',gap:5}}>
            <Text style={styles.profileName}>{myProfile?.display_name || 'Membro KONECTA'}</Text>
            {myProfile?.is_verified === true ? <BadgeCheck size={16} color={COLORS.primary} fill={COLORS.primary}/> : null}
          </View>
          <Text style={styles.profileUsername}>{myProfile?.username ? '@'+myProfile.username : session?.user?.email}</Text>
          <Text style={styles.profileBio}>A tua presença na comunidade KONECTA.</Text>
          {avatarSaving ? <Text style={styles.profileHint}>A atualizar fotografia…</Text> : null}
        </View>
      </View>

      <View style={styles.profileStats}>
        <View style={styles.profileStat}><Text style={styles.profileStatNumber}>{profileStats.posts}</Text><Text style={styles.profileStatLabel}>Publicações</Text></View>
        <Pressable style={styles.profileStat} onPress={() => {setTab('Explorar');loadPeople('');}}>
          <Text style={styles.profileStatNumber}>{profileStats.followers}</Text><Text style={styles.profileStatLabel}>Seguidores</Text>
        </Pressable>
        <Pressable style={styles.profileStat} onPress={() => {setTab('Explorar');loadPeople('');}}>
          <Text style={styles.profileStatNumber}>{profileStats.following}</Text><Text style={styles.profileStatLabel}>A seguir</Text>
        </Pressable>
      </View>

      <View style={styles.profileButtons}>
        <Pressable style={styles.profileEditButton} onPress={() => setProfileTab(profileTab==='Mais'?'Posts':'Mais')}>
          <Text style={styles.profileEditText}>Editar perfil</Text>
        </Pressable>
        <Pressable style={styles.profileMessageButton} onPress={() => setTab('Definições')}>
          <Text style={styles.profileMessageText}>Definições</Text>
        </Pressable>
      </View>

      {profileTab==='Mais' ? (
        <View style={styles.profileEditForm}>
          <Text style={styles.profileFormTitle}>Editar informações</Text>
          <TextInput style={styles.input} value={profileNameDraft} onChangeText={setProfileNameDraft} placeholder="Nome de apresentação" placeholderTextColor={COLORS.muted}/>
          <TextInput style={styles.input} value={profileUsernameDraft} onChangeText={setProfileUsernameDraft} placeholder="Nome de utilizador" placeholderTextColor={COLORS.muted} autoCapitalize="none"/>
          <Pressable
            disabled={profileSaving}
            onPress={saveProfile}
            style={[styles.action, profileSaving && {opacity:0.6}]}
          >
            <Text style={styles.actionText}>{profileSaving?'A guardar…':'Guardar perfil'}</Text>
          </Pressable>
          <Pressable onPress={loadMyProfile}><Text style={styles.refresh}>Atualizar perfil</Text></Pressable>
          <Pressable style={{paddingVertical:12}} onPress={() => (signOut ? signOut() : supabase?.auth?.signOut?.())}>
            <Text style={{color:COLORS.danger,fontWeight:'700'}}>Terminar sessão</Text>
          </Pressable>
        </View>
      ) : (
        <>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.profileTabs}>
            {['Posts','Videos','Ideias','Projectos','Eventos','Mais'].map(label => (
              <Pressable key={label} onPress={() => setProfileTab(label)} style={[styles.profileTab,profileTab===label&&styles.profileTabActive]}>
                <Text style={[styles.profileTabText,profileTab===label&&styles.profileTabTextActive]}>{label}</Text>
              </Pressable>
            ))}
          </ScrollView>
          {profileTab==='Posts' || profileTab==='Videos' || profileTab==='Ideias' || profileTab==='Mais' ? (
            <View style={styles.profileGrid}>
              {profilePosts
                .filter(post => profileTab==='Posts' || profileTab==='Mais' || (profileTab==='Videos' && post.video) || (profileTab==='Ideias' && !post.video && !post.image_url))
                .map(post => (
                  <Pressable key={post.id} style={styles.profileGridTile} onPress={() => {
                    const snapshot={...post,author_id:session.user.id,video_url:post.video?.video_url||null};
                    void loadPostComments(post.id,{post:snapshot});
                  }}>
                    {post.image_url
                      ? <Image source={{uri:post.image_url}} style={styles.profileGridImage}/>
                      : post.video?.thumbnail_url
                        ? <Image source={{uri:post.video.thumbnail_url}} style={styles.profileGridImage}/>
                        : <View style={styles.profileGridText}>
                            <Text style={styles.profileGridTextBody} numberOfLines={5}>{post.body || 'Publicação KONECTA'}</Text>
                            {post.video ? <View style={{flexDirection:'row',alignItems:'center',gap:4}}><Play size={13} color={COLORS.white}/><Text style={styles.profileGridVideo}>Vídeo</Text></View> : null}
                          </View>}
                  </Pressable>
                ))}
              {!profilePosts.length ? <Text style={styles.empty}>Ainda não tens publicações publicadas.</Text> : null}
            </View>
          ) : profileTab==='Projectos' ? (
            <View style={styles.profileList}>
              {(Array.isArray(projects) ? projects : []).filter(project => project.owner_id===session.user.id).map(project => (
                <Pressable key={project.id} style={styles.profileListRow} onPress={() => {
                  setSelectedEntity({kind:'project',id:project.id,returnTab:'Perfil'});
                  setTab('Detalhes');
                }}>
                  <Text style={styles.author}>{project.title}</Text>
                  <Text style={styles.date}>{project.description || 'Projeto KONECTA'}</Text>
                </Pressable>
              ))}
              {!(Array.isArray(projects) ? projects : []).some(project => project.owner_id===session.user.id) ? <Text style={styles.empty}>Os teus projetos aparecerão aqui.</Text> : null}
            </View>
          ) : (
            <View style={styles.profileList}><Text style={styles.empty}>Os teus eventos aparecerão aqui quando forem carregados.</Text></View>
          )}
          <Text style={styles.profileFooter}>KONECTA · {profileTab}</Text>
        </>
      )}
    </ScrollView>
  );
}
