import React from 'react';
import { Bookmark, Play, UserRound } from 'lucide-react-native';
import { ActivityIndicator, Alert, Animated, Modal, Platform, Pressable, ScrollView, Share, StatusBar, View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import KonectaIcon from '../../../NativeIcon';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text, TextInput } from '../../components/native/NativeTypography';
import { Image } from '../../components/native/NativeImage';
import { FloatingVideoComment, FloatingVideoHeart, VerifiedBadge } from '../../components/native/NativeFeedComponents';
import NativePostOptionsModal from '../../components/native/NativePostOptionsModal';
import VideoFeedList from './VideoFeedList';

export default function NativeVideosScreen(props) {
  const {
  COLORS,
  VIDEO_BOTTOM_GRADIENT,
  styles,
  ActivityIndicator,
  Animated,
  Bell,
  ChevronLeft,
  ChevronRight,
  FloatingVideoComment,
  FloatingVideoHeart,
  Heart,
  Image,
  LinkifiedText,
  MessageCircle,
  MoreHorizontal,
  Music2,
  NativePostOptionsModal,
  NativeBottomNav,
  openAuth,
  openCreateMenu,
  Plus,
  Search,
  Share2,
  VerifiedBadge,
  Video,
  VideoFeedList,
  X,
  closeVideoExperience,
  commentDraft,
  commentReplyTo,
  filteredVideos,
  followingIds,
  following,
  musicPlayer = null,
  isAdmin,
  loadPostComments,
  loadVideos,
  notifications,
  openCommentStickerPicker,
  openInternalShare,
  openMusicTrack,
  chooseMusicForPost,
  openPublicProfile,
  postComments,
  publishComment,
  selectVideoFilter,
  selectedCommentSticker,
  selectedVideo,
  session,
  setCommentDraft,
  setCommentReplyTo,
  setSelectedCommentSticker,
  setSelectedVideo,
  setTab,
  setVideoCommentsVisible,
  setVideoFilter,
  setVideoHeartBurst,
  setVideoOptionsOpen,
  setVideoSearch,
  setVideoSearchVisible,
  supabase,
  toggleFollow,
  togglePostLike,
  videoCommentsVisible,
  videoFilter,
  videoHeartBurst,
  videoInlineComments,
  videoLoadingMore,
  videoMetrics,
  videoMusicDiscRotate,
  videoOptionsOpen,
  videoSearch,
  videoSearchVisible,
  videos,
  videosLoading,
  videoHasMore,
  autoplayVideos = true
  } = props;
  const [videoEngagement, setVideoEngagement] = React.useState({ saves: 0, shares: 0, saved: false, saving: false });
  const [videoViewCounts, setVideoViewCounts] = React.useState({});
  const trackNeuralFeedback = React.useCallback(async (videoId, eventType, watchMs = 0) => {
    if (!videoId || !session?.user?.id) return;
    try {
      const { error } = await supabase.functions.invoke('neuralfeed', {
        body: { action: 'feedback', video_id: String(videoId), event_type: eventType, watch_ms: Math.max(0, Math.round(Number(watchMs) || 0)) }
      });
      if (error) console.warn('[KONECTA NeuralFeed] feedback:', error.message || error);
    } catch (error) {
      console.warn('[KONECTA NeuralFeed] feedback:', error?.message || error);
    }
  }, [supabase, session?.user?.id]);
  React.useEffect(() => {
    const videoId = selectedVideo?.id;
    if (!videoId || !session?.user?.id) return undefined;
    const startedAt = Date.now();
    return () => {
      const watchMs = Math.max(0, Date.now() - startedAt);
      if (watchMs >= 3000) {
        void trackNeuralFeedback(videoId, 'watch', watchMs);
        // Só conta após 3 segundos; o servidor valida a publicação e evita duplicados.
        void supabase.rpc('record_video_view', { p_video_id: String(videoId) })
          .then(({ data, error }) => {
            if (error) throw error;
            setVideoViewCounts(current => ({ ...current, [videoId]: Number(data || 0) }));
          })
          .catch(error => console.warn('[KONECTA Video] view count:', error?.message || error));
      } else {
        void trackNeuralFeedback(videoId, 'skip', watchMs);
      }
    };
  }, [selectedVideo?.id, session?.user?.id, trackNeuralFeedback, supabase]);
  const [creatorAvatarFailed, setCreatorAvatarFailed] = React.useState(false);
  React.useEffect(() => { setCreatorAvatarFailed(false); }, [selectedVideo?.author_id, selectedVideo?.author?.avatar_url]);
  React.useEffect(() => {
    let active = true;
    const loadEngagement = async () => {
      if (!selectedVideo?.id || !session?.user?.id) {
        if (active) setVideoEngagement({ saves: 0, shares: 0, saved: false, saving: false });
        return;
      }
      try {
      const [metricsRes, savedRes] = await Promise.all([
          supabase.from('video_engagement_counts').select('saves_count,shares_count').eq('video_id', selectedVideo.id).maybeSingle(),
          supabase.from('video_saves').select('video_id').eq('video_id', selectedVideo.id).eq('user_id', session.user.id).maybeSingle()
        ]);
        if (metricsRes.error) throw metricsRes.error;
        if (savedRes.error) throw savedRes.error;
        if (active) setVideoEngagement({
          saves: Number(metricsRes.data?.saves_count || 0),
          shares: Number(metricsRes.data?.shares_count || 0),
          saved: !!savedRes.data,
          saving: false
        });
      } catch (error) {
        console.warn('[KONECTA Video] engagement metrics:', error?.message || error);
      }
    };
    void loadEngagement();
    return () => { active = false; };
  }, [selectedVideo?.id, session?.user?.id, supabase]);

  const toggleVideoSave = async () => {
    const videoId = selectedVideo?.id;
    const userId = session?.user?.id;
    if (!videoId || !userId) {
      openAuth?.();
      return;
    }
    if (videoEngagement.saving) return;
    setVideoEngagement(current => ({ ...current, saving: true }));
    try {
      const existing = await supabase.from('video_saves').select('video_id')
        .eq('video_id', videoId).eq('user_id', userId).maybeSingle();
      if (existing.error) throw existing.error;
      if (existing.data) {
        const removed = await supabase.from('video_saves').delete()
          .eq('video_id', videoId).eq('user_id', userId);
        if (removed.error) throw removed.error;
      } else {
        const added = await supabase.from('video_saves').insert({ video_id: videoId, user_id: userId });
        if (added.error) throw added.error;
      }
      if (!existing.data) void trackNeuralFeedback(videoId, 'save');
      const [metricsRes, savedRes] = await Promise.all([
        supabase.from('video_engagement_counts').select('saves_count,shares_count').eq('video_id', videoId).maybeSingle(),
        supabase.from('video_saves').select('video_id').eq('video_id', videoId).eq('user_id', userId).maybeSingle()
      ]);
      if (metricsRes.error) throw metricsRes.error;
      if (savedRes.error) throw savedRes.error;
      setVideoEngagement({
        saves: Number(metricsRes.data?.saves_count || 0),
        shares: Number(metricsRes.data?.shares_count || 0),
        saved: !!savedRes.data,
        saving: false
      });
    } catch (error) {
      setVideoEngagement(current => ({ ...current, saving: false }));
      Alert.alert('Guardar vídeo', error?.message || 'Não foi possível guardar este vídeo.');
    }
  };
  // Facebook Reels reference layout: compact icon scale, safe header, creator footer, overflow menu and comment field.
  const formatVideoCount = value => Number(value || 0).toLocaleString('pt-AO');
  const renderVideoCaption = caption => String(caption || '').split(/(#[A-Za-z0-9_À-ÿ]+)/g).map((part, index) => {
    if (!/^#[A-Za-z0-9_À-ÿ]+$/.test(part)) return part;
    return <Text
      key={part + ':' + index}
      accessibilityRole="button"
      accessibilityLabel={'Pesquisar ' + part}
      onPress={() => {
        setVideoFilter('Para ti');
        setVideoSearchVisible(true);
        setVideoSearch(part);
      }}
      style={{ color: '#79B8FF', fontWeight: '900' }}
    >{part}</Text>;
  });
  const insets = useSafeAreaInsets();
  const navBottom = Math.max(insets.bottom, 8) + 66;
  // Compact rail spacing matches the supplied full-screen KONECTA reference.
  const actionRailBottom = navBottom + 10;
  const inlineCommentBottom = navBottom + 116;
  const safeFollowing = Array.isArray(following) ? following : (Array.isArray(followingIds) ? followingIds : []);
  const safeMusicPlayer = musicPlayer || null;
  // Keep the feed order stable while the active item changes during vertical swipes.
  // Prepending selectedVideo on every change reorders the FlatList and can make it
  // jump back to the first item, hiding videos from other creators.
  const videoFeedItems = React.useMemo(() => {
    if (!selectedVideo) return filteredVideos;
    const alreadyInFeed = filteredVideos.some(video => String(video.id) === String(selectedVideo.id));
    return alreadyInFeed ? filteredVideos : [selectedVideo, ...filteredVideos];
  }, [filteredVideos, selectedVideo?.id]);
  return (
    <View style={{flex:1,backgroundColor:'#05070B'}}>
            {videosLoading && !videos.length ? (
              <View style={{flex:1,alignItems:'center',justifyContent:'center',backgroundColor:'#05070B'}}>
                <ActivityIndicator size="large" color="#FFFFFF"/>
                <Text style={{color:'#D7E0EE',fontSize:13,fontWeight:'700',marginTop:14}}>A preparar os vídeos…</Text>
              </View>
            ) : null}
            {!videosLoading && !filteredVideos.length ? (
              <View style={{flex:1,alignItems:'center',justifyContent:'center',padding:28}}>
                <View style={{width:76,height:76,borderRadius:26,backgroundColor:COLORS.primary,alignItems:'center',justifyContent:'center'}}>
                  <Play size={28} color="#FFFFFF"/>
                </View>
                <Text style={{fontSize:19,fontWeight:'900',color:'#FFFFFF',marginTop:18}}>{videoFilter==='Seguindo'?'Ainda não há vídeos de quem segues':videoSearch?'Nenhum vídeo encontrado':'Ainda não há vídeos'}</Text>
                <Text style={{fontSize:13,color:'#AAB7C9',textAlign:'center',lineHeight:20,marginTop:8}}>{videoFilter==='Seguindo'?'Segue alguns criadores para veres os vídeos deles aqui.':videoSearch?'Experimenta outro nome ou termo de pesquisa.':'Quando a comunidade publicar vídeos, vais encontrá-los aqui em formato vertical.'}</Text>
                <Pressable onPress={()=>{setVideoSearch('');setVideoFilter('Para ti');setSelectedVideo(videos[0]||null);if(!videos.length)loadVideos();}} style={{marginTop:20,paddingHorizontal:20,paddingVertical:12,borderRadius:22,backgroundColor:COLORS.primary}}>
                  <Text style={{color:'#FFFFFF',fontSize:13,fontWeight:'800'}}>Ver vídeos Para ti</Text>
                </Pressable>
              </View>
            ) : null}
            <Modal visible={!!selectedVideo} animationType="fade" presentationStyle="fullScreen" statusBarTranslucent={false} onRequestClose={closeVideoExperience}>
              <StatusBar hidden={false} barStyle="light-content" backgroundColor="#000000" translucent={false} />
              {selectedVideo ? <View style={{flex:1,backgroundColor:'#05070B'}}>
                <View style={{position:'absolute',top:0,left:0,right:0,bottom:0,backgroundColor:'#000000'}}>
                  <VideoFeedList
                    videos={videoFeedItems}
                    selectedVideoId={selectedVideo?.id}
                    autoPlay={autoplayVideos}
                    audioPlayer={safeMusicPlayer}
                    onActiveVideoChange={video => setSelectedVideo(current => String(current?.id) === String(video.id) ? current : video)}
                    onEndReached={() => { void loadVideos(true); }}
                    loadingMore={videoLoadingMore}
                    hasMore={videoHasMore}
                  />
                </View>
                <View style={{position:'absolute',top:0,left:0,right:0,paddingTop:Math.max(insets.top,StatusBar.currentHeight||0),paddingHorizontal:22,paddingBottom:3,backgroundColor:'transparent',zIndex:5}}>
                  <View style={{height:58,flexDirection:'row',alignItems:'center',justifyContent:'space-between'}}>
                    <View style={{flexDirection:'row',alignItems:'center',flex:1,gap:18}}>
                      <Pressable onPress={closeVideoExperience} accessibilityRole="button" accessibilityLabel="Voltar" hitSlop={10} style={{width:30,height:46,alignItems:'center',justifyContent:'center'}}>
                        <ChevronLeft size={20} color="#FFFFFF" strokeWidth={2.4}/>
                      </Pressable>
                      <Text style={{fontSize:27,fontWeight:'800',letterSpacing:-0.5,color:'#FFFFFF'}}>Reels</Text>
                    </View>
                    <View style={{flexDirection:'row',alignItems:'center',gap:17}}>
                      <Pressable onPress={()=>setVideoSearchVisible(value=>!value)} accessibilityRole="button" accessibilityLabel="Pesquisar vídeos" hitSlop={8} style={{width:38,height:46,alignItems:'center',justifyContent:'center'}}>
                        <Search size={20} color="#FFFFFF" strokeWidth={1.8}/>
                      </Pressable>
                      <Pressable onPress={()=>{setSelectedVideo(null);setTab('Perfil');}} accessibilityRole="button" accessibilityLabel="Abrir perfil" hitSlop={8} style={{width:38,height:46,alignItems:'center',justifyContent:'center'}}>
                        <UserRound size={20} color="#FFFFFF" strokeWidth={1.8}/>
                      </Pressable>
                    </View>
                  </View>
                  {videoSearchVisible ? <View style={{height:44,marginBottom:8,flexDirection:'row',alignItems:'center',paddingHorizontal:13,borderRadius:24,backgroundColor:'#222222'}}>
                    <Search size={15} color="#FFFFFF"/><TextInput autoFocus style={{flex:1,color:'#FFFFFF',fontSize:14,paddingVertical:0,paddingHorizontal:10}} value={videoSearch} onChangeText={setVideoSearch} placeholder="Pesquisar vídeos ou criadores" placeholderTextColor="rgba(255,255,255,0.62)" returnKeyType="search" onSubmitEditing={()=>selectVideoFilter(videoFilter)}/>
                    {videoSearch ? <Pressable onPress={()=>{setVideoSearch('');setVideoFilter('Para ti');setSelectedVideo(videos[0]||null);}}><X size={15} color="#FFFFFF"/></Pressable> : null}
                  </View> : null}
                </View>
                <View pointerEvents="none" style={{position:'absolute',left:0,right:0,bottom:0,height:340,zIndex:1}}>
                  <SvgXml xml={VIDEO_BOTTOM_GRADIENT} width="100%" height="100%"/>
                </View>
                <View style={{position:'absolute',right:16,bottom:insets.bottom+128,alignItems:'center',gap:13,zIndex:8}}>
                  <Pressable onPress={()=>{const liked=!!videoMetrics[selectedVideo.post_id]?.liked;if(!liked)setVideoHeartBurst(value=>value+1);if(selectedVideo.post_id){togglePostLike(selectedVideo.post_id);if(!liked)void trackNeuralFeedback(selectedVideo.id,'like');}}} style={{minWidth:48,alignItems:'center',justifyContent:'center',gap:3}} accessibilityRole="button" accessibilityLabel="Gostar do vídeo">
                    <Heart size={23} color="#0A66F0" fill={videoMetrics[selectedVideo.post_id]?.liked?"#0A66F0":"none"} strokeWidth={1.8}/>
                    <Text style={{fontSize:14,fontWeight:'800',color:'#FFFFFF'}}>{formatVideoCount(videoMetrics[selectedVideo.post_id]?.likes||0)}</Text>
                  </Pressable>
                  <Pressable onPress={()=>{const id=selectedVideo.post_id;if(id){setVideoCommentsVisible(true);loadPostComments(id,{keepTab:true});}}} style={{minWidth:48,alignItems:'center',justifyContent:'center',gap:3}} accessibilityRole="button" accessibilityLabel="Ver comentários">
                    <MessageCircle size={23} color="#0A66F0" strokeWidth={1.8}/>
                    <Text style={{fontSize:14,fontWeight:'800',color:'#FFFFFF'}}>{formatVideoCount(videoMetrics[selectedVideo.post_id]?.comments||0)}</Text>
                  </Pressable>
                  <Pressable onPress={()=>{
                    void trackNeuralFeedback(selectedVideo.id,'share');
                    Alert.alert('Partilhar vídeo','Escolhe onde queres partilhar este vídeo.',[
                      {text:'Cancelar',style:'cancel'},
                      {text:'Na KONECTA',onPress:()=>openInternalShare({type:'video',id:selectedVideo.id,title:selectedVideo.caption||'Vídeo KONECTA'})},
                      {text:'Outras aplicações',onPress:()=>Share.share({
                        // Nunca partilhar o URL direto do Cloudinary: pode expor host,
                        // identificadores internos e detalhes de armazenamento no preview.
                        // Partilhar apenas a ligação pública da página KONECTA.
                        title:'Vídeo na KONECTA',
                        message:[selectedVideo.caption||'Vê este vídeo na KONECTA',`Assiste na KONECTA: https://www.konectaangola.online/v/${encodeURIComponent(String(selectedVideo.id))}`].filter(Boolean).join('\n\n')
                      }).catch(()=>{})}
                    ]);
                  }} style={{minWidth:48,alignItems:'center',justifyContent:'center',gap:3}} accessibilityRole="button" accessibilityLabel="Partilhar vídeo" hitSlop={8}>
                    <KonectaIcon name="share" size={23} color="#0A66F0"/>
                    <Text style={{fontSize:14,fontWeight:'800',color:'#FFFFFF'}}>{formatVideoCount(videoEngagement.shares)}</Text>
                  </Pressable>
                  <Pressable onPress={toggleVideoSave} style={{minWidth:48,alignItems:'center',justifyContent:'center',gap:3}} accessibilityRole="button" accessibilityLabel={videoEngagement.saved?'Retirar vídeo guardado':'Guardar vídeo'} hitSlop={8}>
                    <Bookmark size={23} color="#0A66F0" fill={videoEngagement.saved?"#0A66F0":"none"} strokeWidth={1.8}/>
                    <Text style={{fontSize:12,fontWeight:'800',color:'#FFFFFF'}}>{formatVideoCount(videoEngagement.saves)}</Text>
                  </Pressable>
                </View>
                <View style={{position:'absolute',left:14,right:82,bottom:insets.bottom+116,paddingTop:8,paddingBottom:8,backgroundColor:'transparent',zIndex:10}}>
                  <View style={{flexDirection:'row',alignItems:'center',gap:10}}>
                    <Pressable onPress={()=>openPublicProfile(selectedVideo.author_id)} accessibilityRole="button" accessibilityLabel="Abrir perfil do criador" style={{width:44,height:44,borderRadius:22,borderWidth:2,borderColor:'#FFFFFF',backgroundColor:COLORS.primary,overflow:'hidden',alignItems:'center',justifyContent:'center'}}>
                      {selectedVideo.author?.avatar_url && !creatorAvatarFailed?<Image source={{uri:selectedVideo.author.avatar_url}} onError={()=>setCreatorAvatarFailed(true)} style={{width:40,height:40,borderRadius:20}}/>:<Text style={{fontSize:16,fontWeight:'900',color:'#FFFFFF'}}>{(selectedVideo.author?.display_name||selectedVideo.author?.username||'K').slice(0,1).toUpperCase()}</Text>}
                    </Pressable>
                    <View style={{flex:1,minWidth:0}}>
                      <View style={{flexDirection:'row',alignItems:'center',gap:6}}>
                        <Text numberOfLines={1} style={{fontSize:15,fontWeight:'900',color:'#FFFFFF',flexShrink:1}}>{selectedVideo.author?.display_name||selectedVideo.author?.username||'Criador KONECTA'}</Text>
                        {selectedVideo.author?.is_verified===true?<VerifiedBadge size={15}/>:null}
                      </View>
                      <Text numberOfLines={1} style={{fontSize:11,color:'#FFFFFF',marginTop:1}}>@{selectedVideo.author?.username||'membro.konecta'}</Text>
                    </View>
                    {selectedVideo.author_id!==session?.user?.id?<Pressable onPress={()=>toggleFollow(selectedVideo.author_id)} accessibilityRole="button" accessibilityLabel={safeFollowing.includes(selectedVideo.author_id)?'Deixar de seguir':'Seguir criador'} style={{paddingHorizontal:12,paddingVertical:6,borderRadius:7,borderWidth:1.2,borderColor:'rgba(255,255,255,0.72)',backgroundColor:'rgba(0,0,0,0.18)'}}>
                      <Text style={{fontSize:13,fontWeight:'800',color:'#FFFFFF'}}>{safeFollowing.includes(selectedVideo.author_id)?'A seguir':'Assinar'}</Text>
                    </Pressable>:null}
                  </View>
                  {!!selectedVideo.caption?<Text numberOfLines={3} style={{fontSize:13,lineHeight:18,color:'#FFFFFF',marginTop:7}}>{renderVideoCaption(selectedVideo.caption)}</Text>:null}
                  <View style={{flexDirection:'row',alignItems:'center',gap:6,marginTop:7}}>
                    <Text style={{fontSize:11,color:'rgba(255,255,255,0.9)',fontWeight:'700'}}>▶ {formatVideoCount(videoViewCounts[selectedVideo.id] ?? selectedVideo.view_count ?? selectedVideo.views_count ?? selectedVideo.views ?? 0)} visualizações</Text>
                    {selectedVideo.music_track?.audio_url ? <Text numberOfLines={1} style={{fontSize:10,color:'rgba(255,255,255,0.72)',flex:1}}>· Áudio original e música</Text> : null}
                  </View>
                  {selectedVideo.music_track?.audio_url ? <View style={{flexDirection:'row',alignItems:'center',gap:8,marginTop:8,maxWidth:'100%'}}>
                    <Animated.View style={{width:28,height:28,borderRadius:14,overflow:'hidden',borderWidth:1,borderColor:'rgba(255,255,255,0.8)',alignItems:'center',justifyContent:'center',backgroundColor:'#161B26',transform:[{rotate:videoMusicDiscRotate||'0deg'}]}}>
                      {selectedVideo.music_track.cover_url
                        ? <Image source={{uri:selectedVideo.music_track.cover_url}} style={{width:26,height:26,borderRadius:13}} />
                        : <Text style={{fontSize:14,color:'#FFFFFF'}}>♫</Text>}
                    </Animated.View>
                    <View style={{flex:1,minWidth:0}}>
                      <Text numberOfLines={1} style={{fontSize:11,color:'#FFFFFF',fontWeight:'800'}}>{selectedVideo.music_track.title||selectedVideo.music_track.name||'Música do vídeo'}</Text>
                      {!!(selectedVideo.music_track.artist||selectedVideo.music_track.artist_name) ? <Text numberOfLines={1} style={{fontSize:10,color:'rgba(255,255,255,0.72)',marginTop:1}}>{selectedVideo.music_track.artist||selectedVideo.music_track.artist_name}</Text> : null}
                    </View>
                    <Pressable onPress={()=>{
                      const track=selectedVideo.music_track;
                      if(track.id && chooseMusicForPost) chooseMusicForPost(track);
                      else openMusicTrack?.(track);
                    }} accessibilityRole="button" accessibilityLabel="Usar esta música numa publicação" style={{paddingHorizontal:10,paddingVertical:7,borderRadius:16,backgroundColor:'rgba(10,102,240,0.92)',maxWidth:112}}>
                      <Text numberOfLines={1} style={{fontSize:10,color:'#FFFFFF',fontWeight:'900'}}>Usar áudio</Text>
                    </Pressable>
                  </View> : null}
                </View>
                <Pressable onPress={()=>setVideoOptionsOpen(true)} accessibilityRole="button" accessibilityLabel="Mais opções do vídeo" hitSlop={12} style={{position:'absolute',right:22,bottom:insets.bottom+79,width:38,height:38,alignItems:'center',justifyContent:'center',zIndex:12}}>
                  <MoreHorizontal size={19} color="#0A66F0" strokeWidth={2.2}/>
                </Pressable>
                {videoInlineComments.length ? <View pointerEvents="none" style={{position:'absolute',left:14,bottom:inlineCommentBottom,maxWidth:'70%',gap:6}}>{videoInlineComments.slice(-1).map(comment=><FloatingVideoComment key={comment.id} colors={COLORS} VerifiedBadgeComponent={VerifiedBadge} TextComponent={Text} comment={comment}/>)}</View> : null}
                <FloatingVideoHeart colors={COLORS} HeartIcon={Heart} trigger={videoHeartBurst}/>
                <View style={{position:'absolute',left:0,right:0,bottom:0,zIndex:30,elevation:30,backgroundColor:'transparent',paddingHorizontal:12,paddingTop:7,paddingBottom:Math.max(insets.bottom,6)+4}}>
                  <View style={{height:40,borderRadius:24,backgroundColor:'#252525',flexDirection:'row',alignItems:'center',paddingHorizontal:16}}>
                    <TextInput value={commentDraft} onChangeText={setCommentDraft} placeholder="Adicione um comentário..." placeholderTextColor="#A7A7A7" style={{flex:1,color:'#FFFFFF',fontSize:15,paddingVertical:0}} returnKeyType="send" onSubmitEditing={()=>{if(commentDraft.trim())publishComment();}}/>
                    {!!commentDraft.trim()?<Pressable onPress={publishComment} accessibilityRole="button" accessibilityLabel="Enviar comentário" style={{paddingLeft:10}}><Text style={{fontSize:15,fontWeight:'800',color:'#FFFFFF'}}>Enviar</Text></Pressable>:null}
                  </View>
                </View>
              </View> : null}
            </Modal>
            <NativePostOptionsModal visible={videoOptionsOpen} post={selectedVideo?.post_id?{id:selectedVideo.post_id,author_id:selectedVideo.author_id,body:selectedVideo.caption||'',video_url:selectedVideo.video_url}:null} userId={session?.user?.id} isAdmin={isAdmin} supabase={supabase} onClose={()=>setVideoOptionsOpen(false)} onCompleted={async()=>{setVideoOptionsOpen(false);await loadVideos();if(selectedVideo?.post_id){const refreshed=videos.find(v=>v.post_id===selectedVideo.post_id);if(refreshed)setSelectedVideo(refreshed);else setSelectedVideo(null);}}}/>
            <Modal visible={videoCommentsVisible} transparent animationType="slide" onRequestClose={()=>setVideoCommentsVisible(false)}>
              <View style={{flex:1,justifyContent:'flex-end',backgroundColor:'rgba(0,0,0,0.48)'}}><View style={{height:'78%',backgroundColor:COLORS.white,borderTopLeftRadius:22,borderTopRightRadius:22,paddingTop:14,paddingHorizontal:16,paddingBottom:Platform.OS==='ios'?24:12}}>
                <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',paddingBottom:12,borderBottomWidth:1,borderBottomColor:COLORS.border}}><Text style={{fontSize:18,fontWeight:'900',color:COLORS.navy}}>Comentários e respostas</Text><Pressable onPress={()=>setVideoCommentsVisible(false)} style={styles.chatCircle}><X size={19} color={COLORS.text}/></Pressable></View>
                <ScrollView style={{flex:1}} contentContainerStyle={{paddingVertical:12}} keyboardShouldPersistTaps="handled">{postComments.filter(comment=>!comment.parent_comment_id||!postComments.some(parent=>parent.id===comment.parent_comment_id)).map(comment=>{const replies=postComments.filter(reply=>reply.parent_comment_id===comment.id);return <View key={comment.id} style={styles.commentItem}><Pressable onPress={()=>openPublicProfile(comment.author_id)} style={{flexDirection:'row',alignItems:'center',gap:5,alignSelf:'flex-start'}}><Text style={[styles.author,{fontSize:12}]}>{comment.profiles?.display_name||comment.profiles?.username||'Membro KONECTA'}</Text>{comment.profiles?.is_verified===true?<VerifiedBadge size={14}/>:null}</Pressable><Text style={styles.commentText}>{comment.body}</Text>{comment.sticker?.image_url?(String(comment.sticker.image_url).startsWith('data:image/svg+xml')?<SvgXml xml={decodeURIComponent(String(comment.sticker.image_url).split(',').slice(1).join(','))} width={104} height={104}/>:<Image source={{uri:comment.sticker.image_url}} style={{width:104,height:104,resizeMode:'contain',marginTop:6}}/>):null}<View style={{flexDirection:'row',gap:18,marginTop:7}}><Pressable onPress={()=>{setCommentReplyTo(comment);setCommentDraft('');}}><Text style={styles.refresh}>Responder</Text></Pressable><Text style={styles.date}>{replies.length} respostas</Text></View>{replies.map(reply=><View key={reply.id} style={{marginLeft:20,marginTop:10,paddingLeft:10,borderLeftWidth:2,borderLeftColor:COLORS.primarySoft}}><Pressable onPress={()=>openPublicProfile(reply.author_id)} style={{flexDirection:'row',alignItems:'center',gap:5,alignSelf:'flex-start'}}><Text style={[styles.author,{fontSize:12}]}>{reply.profiles?.display_name||reply.profiles?.username||'Membro KONECTA'}</Text>{reply.profiles?.is_verified===true?<VerifiedBadge size={14}/>:null}</Pressable><Text style={styles.commentText}>{reply.body}</Text>{reply.sticker?.image_url?(String(reply.sticker.image_url).startsWith('data:image/svg+xml')?<SvgXml xml={decodeURIComponent(String(reply.sticker.image_url).split(',').slice(1).join(','))} width={88} height={88}/>:<Image source={{uri:reply.sticker.image_url}} style={{width:88,height:88,resizeMode:'contain',marginTop:5}}/>):null}<Pressable onPress={()=>{setCommentReplyTo(comment);setCommentDraft('');}}><Text style={styles.refresh}>Responder</Text></Pressable></View>)}</View>;})}{!postComments.length?<Text style={styles.empty}>Ainda não há comentários. Sê o primeiro a comentar.</Text>:null}</ScrollView>
                <View style={styles.commentComposer}>
                  <Pressable onPress={openCommentStickerPicker} accessibilityRole="button" accessibilityLabel="Abrir loja de stickers" style={{width:42,height:42,borderRadius:21,backgroundColor:COLORS.primarySoft,alignItems:'center',justifyContent:'center',marginRight:7}}><Text style={{fontSize:20}}>☺</Text></Pressable>
                  <View style={{flex:1}}>
                    {commentReplyTo?<View style={{flexDirection:'row',justifyContent:'space-between',paddingBottom:4}}><Text style={styles.date}>A responder a {commentReplyTo.profiles?.display_name||'este comentário'}</Text><Pressable onPress={()=>setCommentReplyTo(null)}><Text style={styles.refresh}>Cancelar</Text></Pressable></View>:null}
                    {selectedCommentSticker?<View style={{flexDirection:'row',alignItems:'center',gap:7,marginBottom:5}}>{String(selectedCommentSticker.image_url||'').startsWith('data:image/svg+xml')?<SvgXml xml={decodeURIComponent(String(selectedCommentSticker.image_url).split(',').slice(1).join(','))} width={42} height={42}/>:<Image source={{uri:selectedCommentSticker.image_url}} style={{width:42,height:42,resizeMode:'contain'}}/>}<Text numberOfLines={1} style={{fontSize:10,color:COLORS.primary,fontWeight:'800',flex:1}}>{selectedCommentSticker.name}</Text><Pressable onPress={()=>setSelectedCommentSticker(null)}><X size={16} color={COLORS.muted}/></Pressable></View>:null}
                    <TextInput style={[styles.input,styles.commentInput]} value={commentDraft} onChangeText={setCommentDraft} placeholder={commentReplyTo?'Escreve uma resposta…':'Escreve um comentário…'} placeholderTextColor={COLORS.muted}/>
                  </View>
                  <Pressable style={styles.sendButton} onPress={publishComment}><Text style={styles.sendButtonText}>Enviar</Text></Pressable>
                </View>
              </View></View>
            </Modal>
          </View>
  );
}
