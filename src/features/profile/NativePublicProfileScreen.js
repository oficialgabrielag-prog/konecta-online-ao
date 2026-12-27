import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  DeviceEventEmitter,
  Image,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View
} from 'react-native';
import KonectaIcon from '../../../NativeIcon';
import { theme } from '../../theme/theme';

const C = {
  ...theme.colors,
  blue: theme.colors.primary,
  ink: theme.colors.text,
  line: theme.colors.border,
  soft: theme.colors.surfaceSoft
};

const ChevronLeft = props => <KonectaIcon name="back" {...props} />;
const Play = props => <KonectaIcon name="play" {...props} />;
const Heart = props => <KonectaIcon name="heart" {...props} />;
const MessageCircle = props => <KonectaIcon name="messages" {...props} />;
const Share2 = props => <KonectaIcon name="share" {...props} />;

function VerifiedBadge({ size = 17 }) {
  return (
    <View
      accessibilityLabel="Conta verificada"
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: C.blue,
        alignItems: 'center',
        justifyContent: 'center'
      }}
    >
      <KonectaIcon name="check" size={size * 0.66} color={C.white} strokeWidth={3} />
    </View>
  );
}

function ProfileLinkText({ children, style }) {
  const parts = String(children || '').split(/(\s+)/);
  return (
    <Text style={style}>
      {parts.map((part, index) => {
        const clean = part.replace(/[),.!?;:]+$/, '');
        const isWeb = clean.startsWith('https://') || clean.startsWith('http://') || clean.startsWith('www.');
        const isEmail = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+[.][A-Z]{2,}$/i.test(clean);
        if (!isWeb && !isEmail) return part;
        const url = isEmail ? 'mailto:' + clean : (clean.startsWith('www.') ? 'https://' + clean : clean);
        return (
          <Text
            key={String(index)}
            onPress={() => {
              if (isWeb && url.startsWith('https://')) DeviceEventEmitter.emit('konecta:open-internal-link', url);
              else Linking.openURL(url).catch(() => Alert.alert('Link', 'Não foi possível abrir este endereço.'));
            }}
            style={{ color: C.blue, textDecorationLine: 'underline' }}
          >
            {part}
          </Text>
        );
      })}
    </Text>
  );
}

function Header({ title, subtitle, onBack }) {
  return (
    <View style={s.header}>
      <Pressable onPress={onBack} style={[s.back, { flexDirection: 'row', alignItems: 'center', gap: 3 }]}>
        <ChevronLeft size={17} color={C.blue} />
        <Text style={s.backText}>Voltar</Text>
      </Pressable>
      <Text style={s.title}>{title}</Text>
      {!!subtitle && <Text style={s.subtitle}>{subtitle}</Text>}
    </View>
  );
}

function Section({ title, children }) {
  return <View style={s.section}><Text style={s.sectionTitle}>{title}</Text>{children}</View>;
}

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: C.white },
  content: { paddingHorizontal: 18, paddingTop: 8, paddingBottom: 36 },
  header: { paddingBottom: 18, borderBottomWidth: 1, borderBottomColor: C.line, marginBottom: 18 },
  back: { alignSelf: 'flex-start', paddingVertical: 8, paddingRight: 16 },
  backText: { color: C.blue, fontWeight: '800', fontSize: 14 },
  title: { fontSize: 25, fontWeight: '900', color: C.ink, letterSpacing: -0.5 },
  subtitle: { fontSize: 13, color: C.muted, marginTop: 5, lineHeight: 19 },
  section: { paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: C.line },
  sectionTitle: { fontSize: 16, fontWeight: '900', color: C.ink, marginBottom: 12 },
  lineTitle: { fontSize: 14, fontWeight: '800', color: C.ink },
  lineDescription: { fontSize: 12, color: C.muted, marginTop: 3, lineHeight: 17 },
  button: { backgroundColor: C.blue, borderRadius: 10, padding: 14, alignItems: 'center', marginTop: 4 },
  buttonText: { color: C.white, fontSize: 14, fontWeight: '900' },
  note: { fontSize: 13, color: C.muted, lineHeight: 20, marginBottom: 6 },
  status: { fontSize: 12, color: C.muted, paddingTop: 14 },
  listRow: { paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: C.line },
  category: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 18, backgroundColor: C.soft },
  categoryActive: { backgroundColor: C.blue },
  categoryText: { fontSize: 11, fontWeight: '800', color: C.muted }
});

export function NativePublicProfileScreen({ supabase, userId, profileUserId, onBack, onMessage, onShare, onOpenProfile, onOpenVideo, onOpenPost }) {
  const [profile,setProfile]=useState(null);
  const [posts,setPosts]=useState([]);
  const [postMetrics,setPostMetrics]=useState({});
  const [featuredPostIds,setFeaturedPostIds]=useState([]);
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
  const loadRequestRef=useRef(0);

  const load=async()=>{
    const requestId=++loadRequestRef.current;
    const isCurrent=()=>loadRequestRef.current===requestId;
    if(!profileUserId){setLoading(false);return;}
    setLoading(true);setBusy(false);
    try{
      const pRes=await supabase.from('profiles')
        .select('user_id,display_name,username,bio,avatar_url,cover_url,province,municipality,visibility,created_at,is_verified')
        .eq('user_id',profileUserId).maybeSingle();
      if(!isCurrent())return;
      if(pRes.error)throw pRes.error;
      const currentProfile=pRes.data||null;
      setProfile(currentProfile);
      setFeaturedPostIds([]);
      if(userId && userId!==profileUserId){
        const today=new Date();today.setHours(0,0,0,0);
        const {data:seen}=await supabase.from('profile_views').select('id').eq('profile_id',profileUserId).eq('viewer_id',userId).gte('viewed_at',today.toISOString()).limit(1);
        if(!seen?.length) await supabase.from('profile_views').insert({profile_id:profileUserId,viewer_id:userId});
      }
      if(!currentProfile){
        setPosts([]);setVideos([]);setProjects([]);setPostMetrics({});
        setFollowing(false);setCanViewPrivateContent(false);setPeople([]);
        setStats({posts:0,followers:0,following:0,videos:0,projects:0});
        return;
      }

      const [followersRes,followingRes,followRes]=await Promise.all([
        supabase.from('follows').select('follower_id',{count:'exact',head:true}).eq('following_id',profileUserId),
        supabase.from('follows').select('following_id',{count:'exact',head:true}).eq('follower_id',profileUserId),
        userId&&userId!==profileUserId
          ?supabase.from('follows').select('follower_id').eq('follower_id',userId).eq('following_id',profileUserId).maybeSingle()
          :Promise.resolve({data:null,error:null})
      ]);
      if(!isCurrent())return;
      if(followersRes.error)throw followersRes.error;
      if(followingRes.error)throw followingRes.error;
      if(followRes.error)throw followRes.error;
      const isFollowing=!!followRes.data;
      const canView=currentProfile.visibility!=='private'||userId===profileUserId||isFollowing;
      setFollowing(isFollowing);
      setCanViewPrivateContent(canView);
      setPeopleMode(null);setPeople([]);
      setStats({posts:0,followers:followersRes.count||0,following:followingRes.count||0,videos:0,projects:0});

      if(canView){
        const [postRes,videoRes,projectRes,featuredRes]=await Promise.all([
          supabase.from('posts').select('id,body,author_id,created_at,status,music_track_id').eq('author_id',profileUserId).eq('status','published').order('created_at',{ascending:false}).limit(30),
          supabase.from('videos').select('id,post_id,author_id,video_url,thumbnail_url,created_at,status').eq('author_id',profileUserId).eq('status','published').order('created_at',{ascending:false}).limit(50),
          supabase.from('projects').select('id,title,description,category,status,cover_url,created_at').eq('owner_id',profileUserId).order('created_at',{ascending:false}).limit(30),
          supabase.from('profile_featured_posts').select('post_id,position').eq('user_id',profileUserId).order('position',{ascending:true})
        ]);
        if(!isCurrent())return;
        if(postRes.error)throw postRes.error;
        if(featuredRes.error)console.warn('[KONECTA Public Profile] featured posts:',featuredRes.error.message);
        setFeaturedPostIds((featuredRes.data||[]).map(row=>String(row.post_id)));
        if(videoRes.error)throw videoRes.error;
        const postIds=(postRes.data||[]).map(row=>row.id);
        const [mediaRes,postVideoRes,reactionsRes,commentsRes]=await Promise.all([
          postIds.length?supabase.from('post_media').select('post_id,media_url,media_type,position').in('post_id',postIds).order('position',{ascending:true}):Promise.resolve({data:[],error:null}),
          postIds.length?supabase.from('videos').select('id,post_id,author_id,video_url,thumbnail_url,created_at,status').in('post_id',postIds).eq('author_id',profileUserId).eq('status','published'):Promise.resolve({data:[],error:null}),
          postIds.length?supabase.from('post_reactions').select('post_id,user_id').in('post_id',postIds):Promise.resolve({data:[],error:null}),
          postIds.length?supabase.from('post_comments').select('post_id').in('post_id',postIds).eq('status','published'):Promise.resolve({data:[],error:null})
        ]);
        const allVideoPostIds=[...new Set([...(videoRes.data||[]),...(postVideoRes.data||[])].map(video=>video.post_id).filter(Boolean))];
        const videoCaptionRes=allVideoPostIds.length
          ?await supabase.from('posts').select('id,body').in('id',allVideoPostIds)
          :{data:[],error:null};
        if(videoCaptionRes.error)throw videoCaptionRes.error;
        const captionByPost={};
        (videoCaptionRes.data||[]).forEach(post=>{captionByPost[String(post.id)]=post.body||'';});
        if(!isCurrent())return;
        if(postVideoRes.error)throw postVideoRes.error;
        if(mediaRes.error)console.warn('[KONECTA Public Profile] media:',mediaRes.error.message);
        if(reactionsRes.error)console.warn('[KONECTA Public Profile] reactions:',reactionsRes.error.message);
        if(commentsRes.error)console.warn('[KONECTA Public Profile] comments:',commentsRes.error.message);

        const mediaByPost={};
        (mediaRes.data||[]).forEach(media=>{if(!mediaByPost[media.post_id])mediaByPost[media.post_id]=[];mediaByPost[media.post_id].push(media);});
        const videoByPost={};
        (postVideoRes.data||[]).forEach(video=>videoByPost[video.post_id]=video);
        setPosts((postRes.data||[]).map(post=>({...post,media:mediaByPost[post.id]||[],video:videoByPost[post.id]||null})));

        const metrics={};postIds.forEach(id=>{metrics[id]={likes:0,comments:0,liked:false};});
        (reactionsRes.data||[]).forEach(row=>{if(metrics[row.post_id]){metrics[row.post_id].likes++;if(row.user_id===userId)metrics[row.post_id].liked=true;}});
        (commentsRes.data||[]).forEach(row=>{if(metrics[row.post_id])metrics[row.post_id].comments++;});
        setPostMetrics(metrics);

        // Include direct videos and videos linked to the member's posts.
        const profileVideosById=new Map();
        [...(videoRes.data||[]),...(postVideoRes.data||[])].forEach(video=>{
          if(video?.id&&video.video_url&&String(video.author_id)===String(profileUserId))profileVideosById.set(String(video.id),{
            ...video,
            caption:captionByPost[String(video.post_id)]||''
          });
        });
        const profileVideos=[...profileVideosById.values()].sort((a,b)=>new Date(b.created_at||0)-new Date(a.created_at||0));
        setVideos(profileVideos);
        setProfileSection(profileVideos.length?'Vídeos':'Publicações');
        setProjects(projectRes.error?[]:projectRes.data||[]);
        setStats(s=>({...s,posts:postRes.data?.length||0,videos:profileVideos.length,projects:projectRes.error?0:projectRes.data?.length||0}));
      }else{
        setPosts([]);setVideos([]);setProjects([]);setPostMetrics({});
      }
    }catch(e){
      if(isCurrent())Alert.alert('Perfil',e.message||'Não foi possível carregar este perfil.');
    }finally{
      if(isCurrent())setLoading(false);
    }
  };
  useEffect(()=>{
    void load();
    return ()=>{loadRequestRef.current+=1;};
  },[profileUserId,userId]);

  const toggleFollow=async()=>{
    if(!userId)return Alert.alert('Seguir','Inicia sessão para seguir este membro.');
    if(!profileUserId||userId===profileUserId||busy)return;
    const requestId=loadRequestRef.current;
    const targetProfileId=profileUserId;
    const previous=following;
    setFollowing(!previous);setBusy(true);
    const result=previous
      ? await supabase.from('follows').delete().match({follower_id:userId,following_id:targetProfileId})
      : await supabase.from('follows').insert({follower_id:userId,following_id:targetProfileId});
    if(requestId!==loadRequestRef.current)return;
    setBusy(false);
    if(result.error&&result.error.code!=='23505'){setFollowing(previous);Alert.alert('Seguir',result.error.message);}
    else setStats(s=>({...s,followers:Math.max(0,s.followers+(previous?-1:1))}));
  };

  const toggleProfilePostLike=async(postId)=>{
    if(!userId)return Alert.alert('Gostos','Inicia sessão para gostar desta publicação.');
    const requestId=loadRequestRef.current;
    const current=postMetrics[postId]||{likes:0,comments:0,liked:false};
    const result=current.liked
      ?await supabase.from('post_reactions').delete().match({post_id:postId,user_id:userId})
      :await supabase.from('post_reactions').insert({post_id:postId,user_id:userId,reaction:'like'});
    if(requestId!==loadRequestRef.current)return;
    if(result.error)return Alert.alert('Gostos',result.error.message);
    setPostMetrics(map=>({...map,[postId]:{...current,likes:Math.max(0,current.likes+(current.liked?-1:1)),liked:!current.liked}}));
  };

  const showPeople=async(mode)=>{
    const requestId=loadRequestRef.current;
    const targetProfileId=profileUserId;
    setPeopleMode(mode);setPeople([]);
    const field=mode==='followers'?'follower_id':'following_id';
    const {data,error}=await supabase.from('follows').select(field).eq(mode==='followers'?'following_id':'follower_id',targetProfileId).limit(100);
    if(requestId!==loadRequestRef.current)return;
    if(error){Alert.alert('Rede',error.message);setPeople([]);return;}
    const ids=(data||[]).map(row=>row[field]).filter(Boolean);
    if(!ids.length){setPeople([]);return;}
    const result=await supabase.from('profiles').select('user_id,display_name,username,avatar_url').in('user_id',ids);
    if(requestId!==loadRequestRef.current)return;
    if(result.error){Alert.alert('Rede',result.error.message);setPeople([]);return;}
    setPeople(result.data||[]);
  };

  return <ScrollView style={s.page} contentContainerStyle={s.content}>
    <Header title="Perfil" subtitle="KONECTA" onBack={onBack}/>
    {loading?<ActivityIndicator color={C.blue} style={{marginTop:24}}/>:!profile?<Text style={s.note}>Este perfil não está disponível.</Text>:<>
      <View style={{height:164,borderRadius:22,overflow:'hidden',backgroundColor:C.blue,marginBottom:0}}>
        {profile.cover_url?<Image source={{uri:profile.cover_url}} style={{position:'absolute',width:'100%',height:'100%'}} resizeMode="cover"/>:null}
        <View style={{position:'absolute',left:18,top:18}}><Text style={{fontSize:10,fontWeight:'900',letterSpacing:2,color:'#DDEBFF'}}>KONECTA · COMUNIDADE</Text><Text style={{fontSize:22,fontWeight:'900',color:C.white,marginTop:7}}>Conhece esta pessoa.</Text></View>
        <View style={{position:'absolute',right:-30,bottom:-65,width:170,height:170,borderRadius:85,borderWidth:24,borderColor:'rgba(255,255,255,0.14)'}}/>
      </View>
      <View style={{flexDirection:'row',alignItems:'center',gap:12,marginTop:-36,marginHorizontal:10,marginBottom:12,padding:12,paddingTop:42,borderRadius:18,backgroundColor:C.white,borderWidth:1,borderColor:C.line,elevation:2}}>
        <View style={{position:'absolute',left:14,top:-38,width:78,height:78,borderRadius:39,borderWidth:3,borderColor:C.white,padding:2,backgroundColor:C.white}}>
          {profile.avatar_url?<Image source={{uri:profile.avatar_url}} style={{width:68,height:68,borderRadius:34,backgroundColor:C.soft}}/>:<View style={{width:68,height:68,borderRadius:34,backgroundColor:C.primarySoft,alignItems:'center',justifyContent:'center'}}><Text style={{fontSize:26,fontWeight:'900',color:C.blue}}>{(profile.display_name||profile.username||'K').slice(0,1).toUpperCase()}</Text></View>}
        </View>
        <View style={{flex:1,minWidth:0}}>
          <View style={{flexDirection:'row',alignItems:'center',gap:5,flexWrap:'wrap'}}><Text numberOfLines={1} style={[s.lineTitle,{fontSize:18,flexShrink:1}]}>{profile.display_name||profile.username||'Membro KONECTA'}</Text>{profile.is_verified===true?<VerifiedBadge size={18}/>:null}</View>
          <Text style={s.lineDescription}>@{profile.username||'membro'}</Text>
          {!!(profile.municipality||profile.province)&&<Text style={s.lineDescription}>{[profile.municipality,profile.province].filter(Boolean).join(' · ')}</Text>}
        </View>
      </View>
      {profile.bio?<Text style={[s.note,{marginHorizontal:10,marginBottom:6}]}>{profile.bio}</Text>:null}
      <View style={{flexDirection:'row',justifyContent:'space-around',paddingVertical:14,borderTopWidth:1,borderBottomWidth:1,borderColor:C.line,marginVertical:10,backgroundColor:C.white}}>
        <Pressable onPress={()=>setProfileSection('Publicações')} style={{alignItems:'center',flex:1}}><Text style={s.lineTitle}>{stats.posts}</Text><Text style={s.lineDescription}>Publicações</Text></Pressable>
        <Pressable onPress={()=>showPeople('followers')} style={{alignItems:'center',flex:1}}><Text style={s.lineTitle}>{stats.followers}</Text><Text style={s.lineDescription}>Seguidores</Text></Pressable>
        <Pressable onPress={()=>showPeople('following')} style={{alignItems:'center',flex:1}}><Text style={s.lineTitle}>{stats.following}</Text><Text style={s.lineDescription}>A seguir</Text></Pressable>
        <Pressable onPress={()=>{setPeopleMode(null);setProfileSection('Vídeos');}} style={{alignItems:'center',flex:1}}><Text style={s.lineTitle}>{stats.videos}</Text><Text style={s.lineDescription}>Vídeos</Text></Pressable>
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
            {['Publicações','Vídeos','Destaques','Mais destacados','Projetos'].map(label=><Pressable key={label} onPress={()=>setProfileSection(label)} style={[s.category,profileSection===label&&s.categoryActive,{paddingHorizontal:14,paddingVertical:10}]}><Text style={[s.categoryText,profileSection===label&&{color:C.white}]}>{label}</Text></Pressable>)}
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
          {profileSection==='Destaques'||profileSection==='Mais destacados'?((profileSection==='Destaques'?posts.filter(post=>featuredPostIds.includes(String(post.id))).sort((a,b)=>featuredPostIds.indexOf(String(a.id))-featuredPostIds.indexOf(String(b.id))).slice(0,3):[...posts].sort((a,b)=>(postMetrics[b.id]?.likes||0)-(postMetrics[a.id]?.likes||0)).slice(0,3)).length?
            <View style={{gap:12,paddingTop:8}}>
              <Text style={{fontSize:12,fontWeight:'800',color:C.muted}}>{profileSection==='Destaques'?'Conteúdos recentes em evidência':'Publicações com mais gostos'}</Text>
              {(profileSection==='Destaques'?posts.filter(post=>featuredPostIds.includes(String(post.id))).sort((a,b)=>featuredPostIds.indexOf(String(a.id))-featuredPostIds.indexOf(String(b.id))).slice(0,3):[...posts].sort((a,b)=>(postMetrics[b.id]?.likes||0)-(postMetrics[a.id]?.likes||0)).slice(0,3)).map((post,index)=><Pressable key={post.id} onPress={()=>onOpenPost?.(post)} style={{borderRadius:15,overflow:'hidden',backgroundColor:C.soft,borderWidth:1,borderColor:C.line}}>
                {post.media?.[0]?.media_url?<Image source={{uri:post.media[0].media_url}} style={{width:'100%',height:150}} resizeMode="cover"/>:null}
                <View style={{padding:12}}><Text numberOfLines={2} style={{fontSize:13,fontWeight:'800',color:C.ink}}>{post.body||'Publicação KONECTA'}</Text><Text style={{fontSize:11,color:C.muted,marginTop:5}}>★ {postMetrics[post.id]?.likes||0} gostos · {postMetrics[post.id]?.comments||0} comentários</Text></View>
              </Pressable>)}
            </View>:<Text style={s.note}>Ainda não existem conteúdos para destacar.</Text>):null}
          {profileSection==='Projetos'?(projects.length?projects.map(project=><View key={project.id} style={s.listRow}>{project.cover_url?<Image source={{uri:project.cover_url}} style={{width:'100%',height:110,borderRadius:10,marginBottom:8}}/>:null}<Text style={s.lineTitle}>{project.title}</Text><Text style={s.lineDescription}>{project.category||'Projeto'} · {project.status||'Ativo'}</Text>{project.description?<Text style={s.note}>{project.description}</Text>:null}</View>):<Text style={s.note}>Ainda não existem projetos.</Text>):null}
        </>}
      </Section>}
    </>}
  </ScrollView>;
}
