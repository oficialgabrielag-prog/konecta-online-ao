import React from 'react';
import { Bookmark, Play } from 'lucide-react-native';
import { ActivityIndicator, Alert, Animated, Modal, Platform, Pressable, ScrollView, StatusBar, View } from 'react-native';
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
  videoHasMore
  } = props;
  const [videoEngagement, setVideoEngagement] = React.useState({ saves: 0, shares: 0, saved: false, saving: false });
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
  const formatVideoCount = value => Number(value || 0).toLocaleString('pt-AO');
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
                  <Play size={38} color="#FFFFFF"/>
                </View>
                <Text style={{fontSize:19,fontWeight:'900',color:'#FFFFFF',marginTop:18}}>{videoFilter==='Seguindo'?'Ainda não há vídeos de quem segues':videoSearch?'Nenhum vídeo encontrado':'Ainda não há vídeos'}</Text>
                <Text style={{fontSize:13,color:'#AAB7C9',textAlign:'center',lineHeight:20,marginTop:8}}>{videoFilter==='Seguindo'?'Segue alguns criadores para veres os vídeos deles aqui.':videoSearch?'Experimenta outro nome ou termo de pesquisa.':'Quando a comunidade publicar vídeos, vais encontrá-los aqui em formato vertical.'}</Text>
                <Pressable onPress={()=>{setVideoSearch('');setVideoFilter('Para ti');setSelectedVideo(videos[0]||null);if(!videos.length)loadVideos();}} style={{marginTop:20,paddingHorizontal:20,paddingVertical:12,borderRadius:22,backgroundColor:COLORS.primary}}>
                  <Text style={{color:'#FFFFFF',fontSize:13,fontWeight:'800'}}>Ver vídeos Para ti</Text>
                </Pressable>
              </View>
            ) : null}
            <Modal visible={!!selectedVideo} animationType="fade" presentationStyle="fullScreen" statusBarTranslucent onRequestClose={closeVideoExperience}>
              <StatusBar hidden barStyle="light-content" backgroundColor="transparent" translucent />
              {selectedVideo ? <View style={{flex:1,backgroundColor:'#05070B'}}>
                <View style={{position:'absolute',top:0,left:0,right:0,bottom:0,backgroundColor:'#000000'}}>
                  <VideoFeedList
                    videos={videoFeedItems}
                    selectedVideoId={selectedVideo?.id}
                    audioPlayer={safeMusicPlayer}
                    onActiveVideoChange={video => setSelectedVideo(current => String(current?.id) === String(video.id) ? current : video)}
                    onEndReached={() => { void loadVideos(true); }}
                    loadingMore={videoLoadingMore}
                    hasMore={videoHasMore}
                  />
                </View>
                <View style={{position:'absolute',top:0,left:0,right:0,paddingTop:Math.max(insets.top, Platform.OS==='android'?(StatusBar.currentHeight||0):0)+2,paddingHorizontal:18,paddingBottom:6,backgroundColor:'transparent',borderBottomWidth:0}}>
                  <View style={{height:64,flexDirection:'row',alignItems:'center',justifyContent:'space-between'}}>
                    <View style={{flexDirection:'row',alignItems:'center',gap:8,flex:1}}>
                      <View style={{flexDirection:'row',alignItems:'center',gap:0,flex:1}}>
                        <SvgXml xml={'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" fill="none"><path d="M16 9V71" stroke="#0B6BF0" stroke-width="13" stroke-linecap="round"/><path d="M21 40L63 9" stroke="#0B6BF0" stroke-width="13" stroke-linecap="round"/><path d="M21 40L63 71" stroke="#0B6BF0" stroke-width="13" stroke-linecap="round"/><circle cx="22" cy="40" r="6" fill="#18B9FF"/><circle cx="63" cy="9" r="5" fill="#18B9FF"/><circle cx="63" cy="71" r="5" fill="#0B6BF0"/></svg>'} width={62} height={62}/>
                        <Text style={{fontSize:34,fontWeight:'900',letterSpacing:-1.5,color:'#FFFFFF',marginLeft:-7}}>onecta</Text>
                      </View>
                    </View>
                    <View style={{flexDirection:'row',alignItems:'center',gap:12}}>
                      <Pressable onPress={()=>setVideoSearchVisible(value=>!value)} accessibilityRole="button" accessibilityLabel="Pesquisar vídeos" hitSlop={8} style={{width:54,height:54,alignItems:'center',justifyContent:'center',backgroundColor:'transparent'}}><Search size={40} color="#FFFFFF" strokeWidth={1.9}/></Pressable>
                      <Pressable onPress={()=>{setSelectedVideo(null);setTab('Notificações');}} accessibilityRole="button" accessibilityLabel="Notificações" hitSlop={8} style={{width:54,height:54,alignItems:'center',justifyContent:'center',backgroundColor:'transparent'}}>
                        <Bell size={37} color="#FFFFFF" strokeWidth={1.9}/>
                        {notifications.some(item=>!item.read_at)?<View style={{position:'absolute',top:7,right:7,width:10,height:10,borderRadius:5,backgroundColor:'#18B9FF',borderWidth:1.5,borderColor:'#05070B'}}/>:null}
                      </Pressable>
                    </View>
                  </View>
                  {videoSearchVisible ? <View style={{height:43,marginTop:11,flexDirection:'row',alignItems:'center',paddingHorizontal:13,borderRadius:22,backgroundColor:'rgba(13,20,34,0.96)',borderWidth:1,borderColor:'rgba(255,255,255,0.2)'}}>
                    <Search size={17} color="#FFFFFF"/><TextInput autoFocus style={{flex:1,color:'#FFFFFF',fontSize:13,paddingVertical:0,paddingHorizontal:10}} value={videoSearch} onChangeText={setVideoSearch} placeholder="Pesquisar vídeos ou criadores" placeholderTextColor="rgba(255,255,255,0.62)" returnKeyType="search" onSubmitEditing={()=>selectVideoFilter(videoFilter)}/>
                    {videoSearch ? <Pressable onPress={()=>{setVideoSearch('');setVideoFilter('Para ti');setSelectedVideo(videos[0]||null);}}><X size={17} color="#FFFFFF"/></Pressable> : null}
                  </View> : null}
                </View>
                <View pointerEvents="none" style={{position:'absolute',left:0,right:0,bottom:0,height:340,zIndex:1}}>
                  <SvgXml xml={VIDEO_BOTTOM_GRADIENT} width="100%" height="100%"/>
                </View>
                <View style={{position:'absolute',right:10,bottom:actionRailBottom,alignItems:'center',gap:10}}>
                  <View style={{width:64,height:64,alignItems:'center',justifyContent:'flex-start'}}>
                    <Pressable onPress={()=>{setSelectedVideo(null);openPublicProfile(selectedVideo.author_id);}} accessibilityRole="button" accessibilityLabel="Abrir perfil do criador" style={{width:60,height:60,borderRadius:30,borderWidth:2.5,borderColor:'#FFFFFF',backgroundColor:COLORS.primary,overflow:'hidden',alignItems:'center',justifyContent:'center'}}>
                      {selectedVideo.author?.avatar_url && !creatorAvatarFailed?<Image source={{uri:selectedVideo.author.avatar_url}} onError={()=>setCreatorAvatarFailed(true)} style={{width:56,height:56,borderRadius:28}}/>:<Text style={{fontSize:20,fontWeight:'900',color:'#FFFFFF'}}>{(selectedVideo.author?.display_name||selectedVideo.author?.username||'K').slice(0,1).toUpperCase()}</Text>}
                    </Pressable>
                    {selectedVideo.author_id!==session?.user?.id?<Pressable onPress={()=>toggleFollow(selectedVideo.author_id)} accessibilityRole="button" accessibilityLabel={safeFollowing.includes(selectedVideo.author_id)?'Deixar de seguir':'Seguir criador'} style={{position:'absolute',bottom:-1,right:0,width:25,height:25,borderRadius:13,backgroundColor:COLORS.primary,borderWidth:1.5,borderColor:'#FFFFFF',alignItems:'center',justifyContent:'center'}}><Plus size={13} color="#FFFFFF"/></Pressable>:null}
                  </View>
                  <Pressable onPress={()=>{const liked=!!videoMetrics[selectedVideo.post_id]?.liked;if(!liked)setVideoHeartBurst(value=>value+1);if(selectedVideo.post_id)togglePostLike(selectedVideo.post_id);}} style={{minWidth:58,minHeight:48,alignItems:'center',justifyContent:'center',gap:2}} accessibilityRole="button" accessibilityLabel="Gostar do vídeo"><Heart size={36} color={videoMetrics[selectedVideo.post_id]?.liked?'#FF2D55':'#FFFFFF'} fill={videoMetrics[selectedVideo.post_id]?.liked?'#FF2D55':'none'}/><Text style={{fontSize:12,fontWeight:'900',color:'#FFFFFF'}}>{videoMetrics[selectedVideo.post_id]?.likes||0}</Text></Pressable>
                  <Pressable onPress={()=>{const id=selectedVideo.post_id;if(id){setVideoCommentsVisible(true);loadPostComments(id,{keepTab:true});}}} style={{minWidth:58,minHeight:48,alignItems:'center',justifyContent:'center',gap:2}} accessibilityRole="button" accessibilityLabel="Ver comentários"><MessageCircle size={36} color="#FFFFFF"/><Text style={{fontSize:12,fontWeight:'900',color:'#FFFFFF'}}>{videoMetrics[selectedVideo.post_id]?.comments||0}</Text></Pressable>
                  <Pressable onPress={()=>openInternalShare({type:'video',id:selectedVideo.id,title:selectedVideo.caption||'Vídeo KONECTA'})} style={{minWidth:58,minHeight:48,alignItems:'center',justifyContent:'center',gap:2}} accessibilityRole="button" accessibilityLabel="Partilhar vídeo" hitSlop={8}><KonectaIcon name="share" size={36} color="#FFFFFF"/><Text style={{fontSize:12,fontWeight:'900',color:'#FFFFFF'}}>{formatVideoCount(videoEngagement.shares)}</Text></Pressable>
                  <Pressable onPress={toggleVideoSave} disabled={videoEngagement.saving} style={{minWidth:58,minHeight:48,alignItems:'center',justifyContent:'center',gap:2}} accessibilityRole="button" accessibilityLabel={videoEngagement.saved?'Remover vídeo dos guardados':'Guardar vídeo'} hitSlop={8}><Bookmark size={34} color="#FFFFFF" fill={videoEngagement.saved?'#FFFFFF':'none'}/><Text style={{fontSize:12,fontWeight:'900',color:'#FFFFFF'}}>{formatVideoCount(videoEngagement.saves)}</Text></Pressable>
                  <Pressable onPress={()=>setVideoOptionsOpen(true)} style={{width:50,height:36,alignItems:'center',justifyContent:'center'}} accessibilityRole="button" accessibilityLabel="Mais opções do vídeo" hitSlop={8}><MoreHorizontal size={27} color="#FFFFFF"/></Pressable>
                  <Pressable onPress={()=>selectedVideo.music_track&&openMusicTrack(selectedVideo.music_track)} accessibilityRole="button" accessibilityLabel={selectedVideo.music_track?'Abrir música deste vídeo':'Áudio original do vídeo'} style={{width:52,height:48,alignItems:'center',justifyContent:'center',overflow:'visible'}}>
                    <Animated.View style={{width:48,height:48,borderRadius:24,borderWidth:2,borderColor:'#FFFFFF',backgroundColor:'#111827',overflow:'hidden',alignItems:'center',justifyContent:'center',transform:[{rotate:videoMusicDiscRotate}]}}>
                      {selectedVideo.music_track?.cover_url ? <Image source={{uri:selectedVideo.music_track.cover_url}} style={{width:44,height:44,borderRadius:22}}/> : <View style={{width:20,height:20,borderRadius:10,backgroundColor:'#FFFFFF',alignItems:'center',justifyContent:'center'}}><View style={{width:6,height:6,borderRadius:3,backgroundColor:'#111827'}}/></View>}
                    </Animated.View>
                    <Music2 size={17} color="#FFFFFF" style={{position:'absolute',top:-24,right:1}}/>
                    <Music2 size={14} color="#FFFFFF" style={{position:'absolute',top:-11,left:-3}}/>
                  </Pressable>
                </View>
                <View style={{position:'absolute',left:12,right:86,bottom:navBottom+20,paddingTop:8,paddingBottom:8,paddingHorizontal:2,backgroundColor:'transparent',zIndex:20}}>
                  <Pressable onPress={()=>openPublicProfile(selectedVideo.author_id)} style={{flexDirection:'row',alignItems:'center',gap:6,alignSelf:'flex-start',maxWidth:'100%'}}>
                    <Text numberOfLines={1} style={{fontSize:22,fontWeight:'900',color:'#FFFFFF',flexShrink:1}}>@{selectedVideo.author?.username||'membro.konecta'}</Text>
                    {selectedVideo.author?.is_verified===true?<VerifiedBadge size={17}/>:null}
                  </Pressable>
                  {!!selectedVideo.caption ? <LinkifiedText style={{fontSize:17,lineHeight:25,color:'#FFFFFF',marginTop:9}}>{selectedVideo.caption}</LinkifiedText> : null}
                  {selectedVideo.music_track ? <Pressable onPress={()=>openMusicTrack(selectedVideo.music_track)} style={{height:30,flexDirection:'row',alignItems:'center',gap:8,marginTop:8,paddingHorizontal:1}}>
                    <Music2 size={17} color="#FFFFFF"/>
                    <Text numberOfLines={1} style={{fontSize:12,fontWeight:'700',color:'#FFFFFF',flex:1}}>{selectedVideo.music_track.title||'Som deste vídeo'} · {selectedVideo.music_track.artist||'KONECTA Music'}</Text>
                  </Pressable> : <View style={{height:30,flexDirection:'row',alignItems:'center',gap:8,marginTop:8,paddingHorizontal:1}}><Music2 size={17} color="#FFFFFF"/><Text numberOfLines={1} style={{fontSize:12,fontWeight:'700',color:'#FFFFFF',flex:1}}>Som original · @{selectedVideo.author?.username||'membro.konecta'}</Text></View>}
                </View>
                {videoInlineComments.length ? <View pointerEvents="none" style={{position:'absolute',left:14,bottom:inlineCommentBottom,maxWidth:'70%',gap:6}}>{videoInlineComments.slice(-1).map(comment=><FloatingVideoComment key={comment.id} colors={COLORS} VerifiedBadgeComponent={VerifiedBadge} TextComponent={Text} comment={comment}/>)}</View> : null}
                <FloatingVideoHeart colors={COLORS} HeartIcon={Heart} trigger={videoHeartBurst}/>
                <View pointerEvents="box-none" style={{position:'absolute',left:0,right:0,bottom:0,zIndex:30,elevation:30}}>
                  <NativeBottomNav
                    current="videos"
                    user={session?.user}
                    unread={notifications.filter(item=>!item.read_at).length}
                    dark
                    videoOverlay
                    onSelect={id=>{const target={home:'Início',videos:'Vídeos',highlights:'Destaques',profile:'Perfil'}[id];if(target){if(target!=='Vídeos')setSelectedVideo(null);setTab(target);}}}
                    onOpenAuth={openAuth}
                    onOpenCreateMenu={openCreateMenu}
                  />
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
