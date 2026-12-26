import React from 'react';
import { Play } from 'lucide-react-native';
import { ActivityIndicator, Animated, Modal, Platform, Pressable, ScrollView, StatusBar, View } from 'react-native';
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
  const insets = useSafeAreaInsets();
  const navBottom = Math.max(insets.bottom, 8) + 58;
  const actionRailBottom = navBottom + 28;
  const inlineCommentBottom = navBottom + 116;
  const safeFollowing = Array.isArray(following) ? following : (Array.isArray(followingIds) ? followingIds : []);
  const safeMusicPlayer = musicPlayer || null;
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
                  <Play size={34} color="#FFFFFF"/>
                </View>
                <Text style={{fontSize:20,fontWeight:'900',color:'#FFFFFF',marginTop:18}}>{videoFilter==='Seguindo'?'Ainda não há vídeos de quem segues':videoSearch?'Nenhum vídeo encontrado':'Ainda não há vídeos'}</Text>
                <Text style={{fontSize:13,color:'#AAB7C9',textAlign:'center',lineHeight:20,marginTop:8}}>{videoFilter==='Seguindo'?'Segue alguns criadores para veres os vídeos deles aqui.':videoSearch?'Experimenta outro nome ou termo de pesquisa.':'Quando a comunidade publicar vídeos, vais encontrá-los aqui em formato vertical.'}</Text>
                <Pressable onPress={()=>{setVideoSearch('');setVideoFilter('Para ti');setSelectedVideo(videos[0]||null);if(!videos.length)loadVideos();}} style={{marginTop:20,paddingHorizontal:20,paddingVertical:12,borderRadius:22,backgroundColor:COLORS.primary}}>
                  <Text style={{color:'#FFFFFF',fontSize:13,fontWeight:'800'}}>Ver vídeos Para ti</Text>
                </Pressable>
              </View>
            ) : null}
            <Modal visible={!!selectedVideo} animationType="fade" presentationStyle="fullScreen" statusBarTranslucent onRequestClose={closeVideoExperience}>
              <StatusBar hidden={false} barStyle="light-content" backgroundColor="transparent" translucent />
              {selectedVideo ? <View style={{flex:1,backgroundColor:'#05070B'}}>
                <View style={{position:'absolute',top:0,left:0,right:0,bottom:0,backgroundColor:'#000000'}}>
                  <VideoFeedList
                    videos={filteredVideos.length ? filteredVideos : (selectedVideo ? [selectedVideo] : [])}
                    selectedVideoId={selectedVideo?.id}
                    audioPlayer={safeMusicPlayer}
                    onActiveVideoChange={video => setSelectedVideo(current => String(current?.id) === String(video.id) ? current : video)}
                    onEndReached={() => { void loadVideos(true); }}
                    loadingMore={videoLoadingMore}
                    hasMore={videoHasMore}
                  />
                </View>
                <View style={{position:'absolute',top:0,left:0,right:0,paddingTop:Math.max(insets.top, Platform.OS==='android'?(StatusBar.currentHeight||0):0)+8,paddingHorizontal:16,paddingBottom:6,backgroundColor:'rgba(0,0,0,0.06)',borderBottomWidth:0}}>
                  <View style={{height:46,flexDirection:'row',alignItems:'center',justifyContent:'space-between'}}>
                    <View style={{flexDirection:'row',alignItems:'center',gap:8,flex:1}}>
                      <View style={{width:38,height:38,alignItems:'center',justifyContent:'center'}}>
                        <SvgXml xml={'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><defs><linearGradient id="kg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#37A2FF"/><stop offset="1" stop-color="#0866FF"/></linearGradient></defs><path fill="url(#kg)" d="M12 8h13v28L53 10h18L43 39l29 31H54L25 43v27H12z"/></svg>'} width={38} height={38}/>
                      </View>
                      <Text style={{fontSize:22,fontWeight:'900',letterSpacing:-0.8,color:'#FFFFFF'}}>KONECTA</Text>
                    </View>
                    <View style={{flexDirection:'row',alignItems:'center',gap:8}}>
                      <Pressable onPress={()=>setVideoSearchVisible(value=>!value)} accessibilityRole="button" accessibilityLabel="Pesquisar vídeos" hitSlop={8} style={{width:40,height:40,borderRadius:20,backgroundColor:'rgba(255,255,255,0.13)',alignItems:'center',justifyContent:'center'}}><Search size={21} color="#FFFFFF" strokeWidth={2.2}/></Pressable>
                      <Pressable onPress={()=>{setSelectedVideo(null);setTab('Notificações');}} accessibilityRole="button" accessibilityLabel="Notificações" hitSlop={8} style={{width:40,height:40,borderRadius:20,backgroundColor:'rgba(255,255,255,0.13)',alignItems:'center',justifyContent:'center'}}>
                        <Bell size={21} color="#FFFFFF" strokeWidth={2.1}/>
                        {notifications.filter(item=>!item.read_at).length>0?<View style={{position:'absolute',top:-1,right:-1,minWidth:18,height:18,paddingHorizontal:4,borderRadius:10,backgroundColor:'#F32655',alignItems:'center',justifyContent:'center',borderWidth:1.5,borderColor:'#080B14'}}><Text style={{fontSize:11,fontWeight:'900',color:'#FFFFFF'}}>{notifications.filter(item=>!item.read_at).length>9?'9+':notifications.filter(item=>!item.read_at).length}</Text></View>:null}
                      </Pressable>
                    </View>
                  </View>
                  <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginTop:3,gap:6}}>
                    {['Para ti','Seguindo','Tendências'].map(label=>{const active=videoFilter===label;return <Pressable key={label} onPress={()=>selectVideoFilter(label)} style={{minHeight:40,paddingHorizontal:14,alignItems:'center',justifyContent:'center',borderRadius:22,backgroundColor:active?'rgba(255,255,255,0.14)':'transparent',borderWidth:active?1:1,borderColor:active?'rgba(255,255,255,0.22)':'transparent'}}>
                      <Text style={{fontSize:14,fontWeight:active?'900':'700',color:active?'#FFFFFF':'rgba(255,255,255,0.72)'}}>{label}</Text>{active?<View style={{position:'absolute',bottom:3,width:36,height:3,borderRadius:2,backgroundColor:COLORS.primary,shadowColor:COLORS.primary,shadowOpacity:0.9,shadowRadius:7,shadowOffset:{width:0,height:0},elevation:5}}/>:null}
                    </Pressable>;})}
                  </View>
                  {videoSearchVisible ? <View style={{height:43,marginTop:11,flexDirection:'row',alignItems:'center',paddingHorizontal:13,borderRadius:22,backgroundColor:'rgba(13,20,34,0.96)',borderWidth:1,borderColor:'rgba(255,255,255,0.2)'}}>
                    <Search size={17} color="#FFFFFF"/><TextInput autoFocus style={{flex:1,color:'#FFFFFF',fontSize:13,paddingVertical:0,paddingHorizontal:10}} value={videoSearch} onChangeText={setVideoSearch} placeholder="Pesquisar vídeos ou criadores" placeholderTextColor="rgba(255,255,255,0.62)" returnKeyType="search" onSubmitEditing={()=>selectVideoFilter(videoFilter)}/>
                    {videoSearch ? <Pressable onPress={()=>{setVideoSearch('');setVideoFilter('Para ti');setSelectedVideo(videos[0]||null);}}><X size={17} color="#FFFFFF"/></Pressable> : null}
                  </View> : null}
                </View>
                <View pointerEvents="none" style={{position:'absolute',left:0,right:0,bottom:0,height:340,zIndex:1}}>
                  <SvgXml xml={VIDEO_BOTTOM_GRADIENT} width="100%" height="100%"/>
                </View>
                <View style={{position:'absolute',right:10,bottom:actionRailBottom,alignItems:'center',gap:13}}>
                  <View style={{width:52,height:56,alignItems:'center',justifyContent:'flex-start'}}>
                    <Pressable onPress={()=>{setSelectedVideo(null);openPublicProfile(selectedVideo.author_id);}} accessibilityRole="button" accessibilityLabel="Abrir perfil do criador" style={{width:52,height:52,borderRadius:26,borderWidth:2.5,borderColor:'#FFFFFF',backgroundColor:COLORS.primary,overflow:'hidden',alignItems:'center',justifyContent:'center'}}>
                      {selectedVideo.author?.avatar_url?<Image source={{uri:selectedVideo.author.avatar_url}} style={{width:48,height:48,borderRadius:24}}/>:<Text style={{fontSize:20,fontWeight:'900',color:'#FFFFFF'}}>{(selectedVideo.author?.display_name||selectedVideo.author?.username||'K').slice(0,1).toUpperCase()}</Text>}
                    </Pressable>
                    {selectedVideo.author_id!==session?.user?.id?<Pressable onPress={()=>toggleFollow(selectedVideo.author_id)} accessibilityRole="button" accessibilityLabel={safeFollowing.includes(selectedVideo.author_id)?'Deixar de seguir':'Seguir criador'} style={{position:'absolute',bottom:-1,right:0,width:24,height:24,borderRadius:12,backgroundColor:COLORS.primary,borderWidth:1.5,borderColor:'#FFFFFF',alignItems:'center',justifyContent:'center'}}><Plus size={13} color="#FFFFFF"/></Pressable>:null}
                  </View>
                  <Pressable onPress={()=>{const liked=!!videoMetrics[selectedVideo.post_id]?.liked;if(!liked)setVideoHeartBurst(value=>value+1);if(selectedVideo.post_id)togglePostLike(selectedVideo.post_id);}} style={{minWidth:50,minHeight:56,alignItems:'center',justifyContent:'center',gap:3}} accessibilityRole="button" accessibilityLabel="Gostar do vídeo"><Heart size={30} color={videoMetrics[selectedVideo.post_id]?.liked?'#FF315B':'#FFFFFF'} fill={videoMetrics[selectedVideo.post_id]?.liked?'#FF315B':'none'}/><Text style={{fontSize:11,fontWeight:'900',color:'#FFFFFF'}}>{videoMetrics[selectedVideo.post_id]?.likes||0}</Text></Pressable>
                  <Pressable onPress={()=>{const id=selectedVideo.post_id;if(id){setVideoCommentsVisible(true);loadPostComments(id,{keepTab:true});}}} style={{minWidth:50,minHeight:56,alignItems:'center',justifyContent:'center',gap:3}} accessibilityRole="button" accessibilityLabel="Ver comentários"><MessageCircle size={29} color="#FFFFFF"/><Text style={{fontSize:11,fontWeight:'900',color:'#FFFFFF'}}>{videoMetrics[selectedVideo.post_id]?.comments||0}</Text></Pressable>
                  <Pressable onPress={()=>openInternalShare({type:'video',id:selectedVideo.id,title:selectedVideo.caption||'Vídeo KONECTA'})} style={{minWidth:58,minHeight:60,alignItems:'center',justifyContent:'center',gap:4}} accessibilityRole="button" accessibilityLabel="Partilhar vídeo" hitSlop={8}><KonectaIcon name="share" size={34} color="#FFFFFF"/><Text style={{fontSize:11,fontWeight:'800',color:'#FFFFFF'}}>Partilhar</Text></Pressable>
                  {selectedVideo.music_track ? <Pressable onPress={()=>openMusicTrack(selectedVideo.music_track)} accessibilityRole="button" accessibilityLabel="Abrir música deste vídeo" style={{width:54,height:54,alignItems:'center',justifyContent:'center',overflow:'visible'}}>
                    <Animated.View style={{width:48,height:48,borderRadius:24,borderWidth:2,borderColor:'#FFFFFF',backgroundColor:'#111827',overflow:'hidden',alignItems:'center',justifyContent:'center',transform:[{rotate:videoMusicDiscRotate}]}}>
                      {selectedVideo.music_track.cover_url ? <Image source={{uri:selectedVideo.music_track.cover_url}} style={{width:44,height:44,borderRadius:22}}/> : <View style={{width:18,height:18,borderRadius:9,backgroundColor:'#FFFFFF',alignItems:'center',justifyContent:'center'}}><View style={{width:5,height:5,borderRadius:3,backgroundColor:'#111827'}}/></View>}
                    </Animated.View>
                    <Music2 size={16} color="#FFFFFF" style={{position:'absolute',top:-24,right:1}}/>
                    <Music2 size={13} color="#FFFFFF" style={{position:'absolute',top:-11,left:-3}}/>
                  </Pressable> : null}
                </View>
                <View style={{position:'absolute',left:15,right:76,bottom:navBottom,paddingTop:8,paddingBottom:7,paddingHorizontal:2,borderRadius:0,backgroundColor:'transparent',borderWidth:0}}>
                  <Pressable onPress={()=>openPublicProfile(selectedVideo.author_id)} style={{flexDirection:'row',alignItems:'center',gap:8}}>
                    {selectedVideo.author?.avatar_url?<Image source={{uri:selectedVideo.author.avatar_url}} style={{width:39,height:39,borderRadius:20,backgroundColor:COLORS.primary}}/>:<View style={{width:39,height:39,borderRadius:20,backgroundColor:COLORS.primary,alignItems:'center',justifyContent:'center'}}><Text style={{fontSize:16,fontWeight:'900',color:'#FFFFFF'}}>{(selectedVideo.author?.display_name||selectedVideo.author?.username||'K').slice(0,1).toUpperCase()}</Text></View>}
                    <View style={{flex:1,minWidth:0}}><View style={{flexDirection:'row',alignItems:'center',gap:5}}><Text numberOfLines={1} style={{fontSize:14,fontWeight:'900',color:'#FFFFFF',flexShrink:1}}>{selectedVideo.author?.display_name||selectedVideo.author?.username||'Membro KONECTA'}</Text>{selectedVideo.author?.is_verified===true?<VerifiedBadge size={14}/>:null}</View><Text numberOfLines={1} style={{fontSize:11,color:'#D0D8E5',marginTop:3}}>{selectedVideo.author?.username?'@'+selectedVideo.author.username:''}</Text></View>
                    {selectedVideo.author_id!==session?.user?.id?<Pressable onPress={()=>toggleFollow(selectedVideo.author_id)} style={{paddingHorizontal:15,paddingVertical:8,borderRadius:20,borderWidth:1,borderColor:'rgba(255,255,255,0.3)',backgroundColor:safeFollowing.includes(selectedVideo.author_id)?'rgba(255,255,255,0.1)':COLORS.primary}}><Text style={{fontSize:11,fontWeight:'900',color:'#FFFFFF'}}>{safeFollowing.includes(selectedVideo.author_id)?'A seguir':'Seguir'}</Text></Pressable>:null}
                  </Pressable>
                  {!!selectedVideo.caption ? <LinkifiedText style={{fontSize:14,lineHeight:20,color:'#FFFFFF',marginTop:11}}>{selectedVideo.caption}</LinkifiedText> : null}
                  {selectedVideo.music_track ? <Pressable onPress={()=>openMusicTrack(selectedVideo.music_track)} style={{height:38,flexDirection:'row',alignItems:'center',gap:9,marginTop:11,paddingHorizontal:13,paddingVertical:7,borderRadius:20,backgroundColor:'rgba(255,255,255,0.12)',borderWidth:1,borderColor:'rgba(255,255,255,0.10)'}}><Music2 size={16} color="#FFFFFF"/><Text numberOfLines={1} style={{fontSize:11,fontWeight:'800',color:'#FFFFFF',flex:1}}>{selectedVideo.music_track.title||'Som deste vídeo'} · {selectedVideo.music_track.artist||'KONECTA Music'}</Text><ChevronRight size={15} color="#FFFFFF"/></Pressable> : null}
                  
                </View>
                {videoInlineComments.length ? <View pointerEvents="none" style={{position:'absolute',left:14,bottom:inlineCommentBottom,maxWidth:'70%',gap:6}}>{videoInlineComments.slice(-1).map(comment=><FloatingVideoComment key={comment.id} colors={COLORS} VerifiedBadgeComponent={VerifiedBadge} TextComponent={Text} comment={comment}/>)}</View> : null}
                <FloatingVideoHeart colors={COLORS} HeartIcon={Heart} trigger={videoHeartBurst}/>
                <View pointerEvents="box-none" style={{position:'absolute',left:0,right:0,bottom:0,zIndex:30,elevation:30}}>
                  <NativeBottomNav
                    current="videos"
                    user={session?.user}
                    unread={notifications.filter(item=>!item.read_at).length}
                    dark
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
