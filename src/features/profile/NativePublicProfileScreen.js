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
import { resolveNativeVideoPlaybackUrl } from '../videos/nativeVideosService';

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

export function NativePublicProfileScreen({ supabase, userId, profileUserId, onBack, onMessage, onShare, onOpenProfile, onOpenVideo, onOpenPost, onOpenEntity }) {
  const [profile,setProfile]=useState(null);
  const [posts,setPosts]=useState([]);
  const [postMetrics,setPostMetrics]=useState({});
  const [featuredPostIds,setFeaturedPostIds]=useState([]);
  const [videos,setVideos]=useState([]);
  const [projects,setProjects]=useState([]);
  const [ideas,setIdeas]=useState([]);
  const [events,setEvents]=useState([]);
  const [organizations,setOrganizations]=useState([]);
  const [communities,setCommunities]=useState([]);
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
        setPosts([]);setVideos([]);setProjects([]);setIdeas([]);setEvents([]);setOrganizations([]);setCommunities([]);setPostMetrics({});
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
        const [postRes,videoRes,projectRes,featuredRes,ideaRes,eventRes,organizationRes,communityRes]=await Promise.all([
          supabase.from('posts').select('id,body,author_id,created_at,status,music_track_id').eq('author_id',profileUserId).eq('status','published').order('created_at',{ascending:false}).limit(30),
          supabase.from('videos').select('id,post_id,author_id,video_url,thumbnail_url,storage_provider,storage_key,created_at,status').eq('author_id',profileUserId).eq('status','published').order('created_at',{ascending:false}).limit(50),
          supabase.from('projects').select('id,title,description,category,status,cover_url,created_at').eq('owner_id',profileUserId).order('created_at',{ascending:false}).limit(30),
          supabase.from('profile_featured_posts').select('post_id,position').eq('user_id',profileUserId).order('position',{ascending:true}),
          supabase.from('ideas').select('id,author_id,title,summary,category,status,cover_url,created_at').eq('author_id',profileUserId).order('created_at',{ascending:false}).limit(30),
          supabase.from('events').select('id,organizer_id,title,event_type,starts_at,status,venue,cover_photo_url').eq('organizer_id',profileUserId).order('starts_at',{ascending:true}).limit(30),
          supabase.from('organizations').select('id,owner_id,name,category,verification_status,logo_url').eq('owner_id',profileUserId).order('created_at',{ascending:false}).limit(30),
          supabase.from('communities').select('id,owner_id,name,description,avatar_url').eq('owner_id',profileUserId).order('created_at',{ascending:false}).limit(30)
        ]);
        if(!isCurrent())return;
        if(postRes.error)throw postRes.error;
        if(featuredRes.error)console.warn('[KONECTA Public Profile] featured posts:',featuredRes.error.message);
        setFeaturedPostIds((featuredRes.data||[]).map(row=>String(row.post_id)));
        if(videoRes.error)throw videoRes.error;
        const postIds=(postRes.data||[]).map(row=>row.id);
        const [mediaRes,postVideoRes,reactionsRes,commentsRes]=await Promise.all([
          postIds.length?supabase.from('post_media').select('post_id,media_url,media_type,position').in('post_id',postIds).order('position',{ascending:true}):Promise.resolve({data:[],error:null}),
          postIds.length?supabase.from('videos').select('id,post_id,author_id,video_url,thumbnail_url,storage_provider,storage_key,created_at,status').in('post_id',postIds).eq('author_id',profileUserId).eq('status','published'):Promise.resolve({data:[],error:null}),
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
        (postVideoRes.data||[]).forEach(video=>videoByPost[video.post_id]={...video,video_url:resolveNativeVideoPlaybackUrl(video)});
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
            video_url:resolveNativeVideoPlaybackUrl(video),
            caption:captionByPost[String(video.post_id)]||''
          });
        });
        const profileVideos=[...profileVideosById.values()].sort((a,b)=>new Date(b.created_at||0)-new Date(a.created_at||0));
        setVideos(profileVideos);
        setProfileSection(profileVideos.length?'Vídeos':'Publicações');
        setProjects(projectRes.error?[]:projectRes.data||[]);
        setIdeas(ideaRes.error?[]:ideaRes.data||[]);
        setEvents(eventRes.error?[]:eventRes.data||[]);
        setOrganizations(organizationRes.error?[]:organizationRes.data||[]);
        setCommunities(communityRes.error?[]:communityRes.data||[]);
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

  return <ScrollView style={s.page} contentContainerStyle={{paddingHorizontal:16,paddingTop:0,paddingBottom:38}}>
    <Header title="Perfil" subtitle="KONECTA" onBack={onBack}/>
    {loading?<ActivityIndicator color={C.blue} style={{marginTop:24}}/>:!profile?<Text style={s.note}>Este perfil não está disponível.</Text>:<>
      <View style={{flexDirection:'row',alignItems:'center',gap:14,paddingTop:4,paddingBottom:15}}>
        <View style={{width:108,height:108,borderRadius:54,borderWidth:2,borderColor:'#C9CCD1',padding:4,backgroundColor:C.white}}>
          {profile.avatar_url?<Image source={{uri:profile.avatar_url}} style={{width:'100%',height:'100%',borderRadius:42,backgroundColor:C.soft}}/>:<View style={{flex:1,borderRadius:42,backgroundColor:C.soft,alignItems:'center',justifyContent:'center'}}><Text style={{fontSize:29,fontWeight:'900',color:C.blue}}>{(profile.display_name||profile.username||'K').slice(0,1).toUpperCase()}</Text></View>}
        </View>
        <View style={{flex:1,flexDirection:'row',justifyContent:'space-between',alignItems:'center',gap:4}}>
          {[['posts','Publicações'],['followers','Seguidores'],['following','A seguir'],['videos','Vídeos']].map(([key,label])=><Pressable key={key} onPress={()=>key==='followers'?showPeople('followers'):key==='following'?showPeople('following'):setProfileSection(key==='videos'?'Vídeos':'Publicações')} style={{flex:1,alignItems:'center'}}>
            <Text style={{fontSize:19,fontWeight:'900',color:C.ink}}>{stats[key]||0}</Text><Text numberOfLines={1} style={{fontSize:11,color:C.ink,marginTop:4}}>{label}</Text>
          </Pressable>)}
        </View>
      </View>
      <View style={{paddingBottom:10}}>
        <View style={{flexDirection:'row',alignItems:'center',gap:5}}>
          <Text numberOfLines={1} style={{fontSize:23,fontWeight:'900',color:C.ink}}>{profile.display_name||profile.username||'Membro KONECTA'}</Text>
          {profile.is_verified===true?<VerifiedBadge size={18}/>:null}
        </View>
        <Text style={{fontSize:15,color:C.muted,marginTop:3}}>@{profile.username||'membro'}</Text>
        {!!(profile.municipality||profile.province)&&<View style={{flexDirection:'row',alignItems:'center',gap:5,marginTop:6}}><Text style={{fontSize:14,color:C.ink}}>⌖</Text><Text style={{fontSize:13,color:C.ink}}>{[profile.municipality,profile.province].filter(Boolean).join(' · ')}</Text></View>}
        {!!profile.bio&&<Text style={{fontSize:15,color:C.ink,marginTop:8,lineHeight:22}}>{profile.bio}</Text>}
      </View>
      {userId!==profileUserId?<View style={{flexDirection:'row',gap:10,marginTop:8,marginBottom:16}}>
        <Pressable disabled={busy} onPress={toggleFollow} style={{flex:1,minHeight:50,borderRadius:13,backgroundColor:following?C.soft:C.blue,alignItems:'center',justifyContent:'center'}}><Text style={{fontSize:16,fontWeight:'800',color:following?C.ink:C.white}}>{busy?'A atualizar…':following?'A seguir':'Seguir'}</Text></Pressable>
        <Pressable onPress={onMessage} style={{flex:1,minHeight:44,borderRadius:12,backgroundColor:C.soft,alignItems:'center',justifyContent:'center'}}><Text style={{fontSize:16,fontWeight:'800',color:C.ink}}>Mensagem</Text></Pressable>
        <Pressable onPress={onShare} style={{width:52,minHeight:50,borderRadius:12,backgroundColor:C.blue,alignItems:'center',justifyContent:'center'}}><Share2 size={19} color={C.white}/></Pressable>
      </View>:null}
      {peopleMode?<Section title={peopleMode==='followers'?'Seguidores':'A seguir'}>
        <Pressable onPress={()=>setPeopleMode(null)} style={[s.back,{flexDirection:'row',alignItems:'center',gap:3}]}><ChevronLeft size={17} color={C.blue}/><Text style={s.backText}>Voltar aos conteúdos</Text></Pressable>
        {!people.length?<Text style={s.note}>Não há membros para mostrar.</Text>:people.map(person=><Pressable key={person.user_id} style={[s.listRow,{flexDirection:'row',alignItems:'center'}]} onPress={()=>{setPeopleMode(null);onOpenProfile?.(person.user_id);}}>
          {person.avatar_url?<Image source={{uri:person.avatar_url}} style={{width:38,height:38,borderRadius:19,backgroundColor:C.soft}}/>:<View style={{width:38,height:38,borderRadius:19,backgroundColor:C.soft,alignItems:'center',justifyContent:'center'}}><Text style={s.backText}>K</Text></View>}
          <View style={{flex:1,marginLeft:10}}><Text style={s.lineTitle}>{person.display_name||person.username||'Membro KONECTA'}</Text><Text style={s.lineDescription}>@{person.username||'membro'}</Text></View><Text style={s.backText}>Ver</Text>
        </Pressable>)}
      </Section>:<View style={{marginTop:12}}>
        <Text style={{fontSize:22,fontWeight:'900',color:C.ink,marginBottom:8}}>Conteúdos</Text>
        {!canViewPrivateContent?<Text style={s.note}>Este perfil é privado. Segue este membro para veres os conteúdos.</Text>:<>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:8,paddingVertical:9}}>
            {['Publicações','Vídeos','Destaques','Mais destacados','Ideias','Projetos','Eventos','Organizações','Comunidades'].map(label=><Pressable key={label} onPress={()=>setProfileSection(label)} style={{paddingHorizontal:18,paddingVertical:12,borderRadius:25,backgroundColor:profileSection===label?C.blue:C.soft}}><Text style={{fontSize:14,fontWeight:'700',color:profileSection===label?C.white:C.muted}}>{label}</Text></Pressable>)}
          </ScrollView>
          {profileSection==='Publicações'?(posts.length?<View style={{flexDirection:'row',flexWrap:'wrap',gap:5,paddingTop:4}}>
            {posts.map(post=>{const media=post.media?.find(item=>item.media_type==='image')?.media_url||post.video?.thumbnail_url;return <Pressable key={post.id} onPress={()=>onOpenPost?.(post)} style={{width:'32%',aspectRatio:0.56,borderRadius:10,overflow:'hidden',backgroundColor:C.soft,alignItems:'center',justifyContent:'center'}}>
              {media?<Image source={{uri:media}} resizeMode="cover" style={{position:'absolute',width:'100%',height:'100%'}}/>:null}
              {post.video?.video_url?<View style={{position:'absolute',top:7,right:7}}><Play size={17} color={C.white} fill={C.white}/></View>:null}
              {!media?<Text numberOfLines={5} style={{padding:7,fontSize:10,color:C.ink}}>{post.body||'Publicação KONECTA'}</Text>:null}
              <Text numberOfLines={2} style={{position:'absolute',left:6,right:6,bottom:5,fontSize:11,fontWeight:'800',lineHeight:14,color:C.white,textShadowColor:'#000',textShadowRadius:5}}>{post.body||'Publicação'}</Text>
            </Pressable>;})}
          </View>:<Text style={s.note}>Ainda não existem publicações.</Text>):null}
          {profileSection==='Vídeos'?(videos.length?<View style={{flexDirection:'row',flexWrap:'wrap',gap:5,paddingTop:4}}>
            {videos.map(video=><Pressable key={video.id} onPress={()=>onOpenVideo?.({...video,author_id:profileUserId,author:profile})} style={{width:'32.3%',aspectRatio:0.82,borderRadius:9,overflow:'hidden',backgroundColor:C.soft,alignItems:'center',justifyContent:'center'}}>
              {video.thumbnail_url?<Image source={{uri:video.thumbnail_url}} resizeMode="cover" style={{position:'absolute',width:'100%',height:'100%'}}/>:null}
              <View style={{position:'absolute',top:7,right:7}}><Play size={18} color={C.white} fill={C.white}/></View>
              <View style={{position:'absolute',left:0,right:0,bottom:0,paddingHorizontal:7,paddingVertical:7,backgroundColor:'rgba(0,0,0,0.22)'}}>
                <Text numberOfLines={1} style={{color:C.white,fontSize:10,fontWeight:'800',textShadowColor:'#000',textShadowRadius:4}}>{Number(video.views_count||video.view_count||0).toLocaleString('pt-AO')} visualizações</Text>
              </View>
            </Pressable>)}
          </View>:<Text style={s.note}>Ainda não existem vídeos.</Text>):null}
          {profileSection==='Ideias'?(ideas.length?<View style={{gap:8,paddingTop:4}}>
            {ideas.map(item=><Pressable key={item.id} onPress={()=>onOpenEntity?.({kind:'idea',id:item.id})} style={s.listRow}>
              <Text style={s.lineTitle}>{item.title}</Text><Text style={s.lineDescription}>{item.category||'Ideia'} · {item.status||'Submetida'}</Text><Text style={s.note}>{item.summary||'Proposta publicada na KONECTA.'}</Text>
            </Pressable>)}
          </View>:<Text style={s.note}>Ainda não existem ideias públicas.</Text>):null}
          {profileSection==='Projetos'?(projects.length?<View style={{gap:8,paddingTop:4}}>
            {projects.map(item=><Pressable key={item.id} onPress={()=>onOpenEntity?.({kind:'project',id:item.id})} style={s.listRow}>
              <Text style={s.lineTitle}>{item.title}</Text><Text style={s.lineDescription}>{item.category||'Projeto'} · {item.status||'Ativo'}</Text><Text style={s.note}>{item.description||'Projeto KONECTA.'}</Text>
            </Pressable>)}
          </View>:<Text style={s.note}>Ainda não existem projetos públicos.</Text>):null}
          {profileSection==='Eventos'?(events.length?<View style={{gap:8,paddingTop:4}}>
            {events.map(item=><Pressable key={item.id} onPress={()=>onOpenEntity?.({kind:item.event_type==='workshop'?'workshop':'event',id:item.id})} style={s.listRow}>
              <Text style={s.lineTitle}>{item.title}</Text><Text style={s.lineDescription}>{item.event_type==='workshop'?'Workshop':'Evento'} · {item.starts_at?new Date(item.starts_at).toLocaleString('pt-AO'):'Data a definir'}</Text><Text style={s.note}>{item.venue||'Angola'} · {item.status||'Agendado'}</Text>
            </Pressable>)}
          </View>:<Text style={s.note}>Ainda não existem eventos ou workshops públicos.</Text>):null}
          {profileSection==='Organizações'?(organizations.length?<View style={{gap:8,paddingTop:4}}>
            {organizations.map(item=><Pressable key={item.id} onPress={()=>onOpenEntity?.({kind:'organization',id:item.id})} style={s.listRow}>
              <Text style={s.lineTitle}>{item.name}</Text><Text style={s.lineDescription}>{item.category||'Organização'} · {item.verification_status==='verified'?'Verificada':'Por verificar'}</Text>
            </Pressable>)}
          </View>:<Text style={s.note}>Ainda não existem organizações públicas.</Text>):null}
          {profileSection==='Comunidades'?(communities.length?<View style={{gap:8,paddingTop:4}}>
            {communities.map(item=><Pressable key={item.id} onPress={()=>onOpenEntity?.({kind:'community',id:item.id})} style={s.listRow}>
              <Text style={s.lineTitle}>{item.name}</Text><Text style={s.note}>{item.description||'Comunidade KONECTA.'}</Text>
            </Pressable>)}
          </View>:<Text style={s.note}>Ainda não existem comunidades públicas.</Text>):null}
          {profileSection==='Destaques'||profileSection==='Mais destacados'?((profileSection==='Destaques'?posts.filter(post=>featuredPostIds.includes(String(post.id))).sort((a,b)=>featuredPostIds.indexOf(String(a.id))-featuredPostIds.indexOf(String(b.id))).slice(0,3):[...posts].sort((a,b)=>(postMetrics[b.id]?.likes||0)-(postMetrics[a.id]?.likes||0)).slice(0,3)).length?
            <View style={{flexDirection:'row',flexWrap:'wrap',gap:5,paddingTop:4}}>
              {(profileSection==='Destaques'?posts.filter(post=>featuredPostIds.includes(String(post.id))).sort((a,b)=>featuredPostIds.indexOf(String(a.id))-featuredPostIds.indexOf(String(b.id))).slice(0,3):[...posts].sort((a,b)=>(postMetrics[b.id]?.likes||0)-(postMetrics[a.id]?.likes||0)).slice(0,3)).map(post=><Pressable key={post.id} onPress={()=>onOpenPost?.(post)} style={{width:'32.3%',aspectRatio:0.78,borderRadius:8,overflow:'hidden',backgroundColor:C.soft,justifyContent:'center'}}>
                {post.media?.[0]?.media_url?<Image source={{uri:post.media[0].media_url}} resizeMode="cover" style={{position:'absolute',width:'100%',height:'100%'}}/>:null}
                <Text numberOfLines={3} style={{position:'absolute',left:6,right:6,bottom:6,color:C.white,fontSize:10,fontWeight:'800',textShadowColor:'#000',textShadowRadius:4}}>{post.body||'Publicação KONECTA'}</Text>
              </Pressable>)}
            </View>:<Text style={s.note}>Ainda não existem conteúdos para destacar.</Text>):null}
        </>}
      </View>}
    </>}
  </ScrollView>;
}
