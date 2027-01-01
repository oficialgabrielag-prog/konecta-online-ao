import React, { useEffect, useRef, useState } from 'react';
import { Dimensions, Pressable, RefreshControl, ScrollView, View } from 'react-native';
import { Globe, MoreHorizontal, Pause, Play, MessageCircle } from '../../app/nativeAppConstants';
import { NativeVideoPlayer, ExpandablePostText } from '../../components/native/NativeAppPrimitives';
import { VerifiedBadge, FeedRecommendations, HomeFeedSkeleton, HomePostEntrance, PostMusicControl } from '../../components/native/NativeFeedComponents';
import { Text } from '../../components/native/NativeTypography';
import { theme } from '../../theme/theme';
import { Image } from '../../components/native/NativeImage';
import { Stories, Filters } from '../../components/native/KonectaUI';
import { PostActions } from '../../components/PostActions';
import NativeVideoPlayerActive from '../videos/NativeVideoPlayerActive';
import { rankNativeHomeVideos, buildNativeHomeFeedItems } from '../feed/nativeFeedRecommendations';


function HomeRecommendedVideoInsertion({ videos = [], onOpen, autoplayVideos = true }) {
  const cardWidth = Math.max(280, Dimensions.get('window').width - 28);
  const [activePreviewIndex, setActivePreviewIndex] = useState(0);
  if (!videos.length) return null;
  return (
    <View style={{ paddingTop: 10, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: theme.colors.border, backgroundColor: theme.colors.surface }}>
      <ScrollView
        horizontal
        pagingEnabled
        decelerationRate="fast"
        snapToInterval={cardWidth + 10}
        snapToAlignment="start"
        disableIntervalMomentum
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={event => setActivePreviewIndex(Math.max(0, Math.min(videos.length - 1, Math.round(Number(event.nativeEvent.contentOffset?.x || 0) / (cardWidth + 10)))))}
        contentContainerStyle={{ paddingHorizontal: 14, gap: 10 }}
      >
        {videos.map((video, index) => {
          const creator = video?.author?.display_name || video?.author?.username || 'KONECTA';
          return (
            <Pressable
              key={String(video.id)}
              onPress={() => onOpen?.(video)}
              accessibilityRole="button"
              accessibilityLabel={`Abrir vídeo de ${creator}`}
              style={{ width: cardWidth, height: 270, borderRadius: 14, overflow: 'hidden', backgroundColor: '#081426' }}
            >
              {video?.video_url ? (
                <View style={{position:'absolute',top:0,left:0,right:0,bottom:0}}>
                  <NativeVideoPlayerActive uri={video.video_url} autoPlay={autoplayVideos && index === activePreviewIndex} previewSeconds={7} height={270} borderRadius={14} nativeControls={false} contentFit="cover" backgroundColor="#081426"/>
                </View>
              ) : video?.thumbnail_url ? (
                <Image source={{ uri: video.thumbnail_url }} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, width: '100%', height: '100%' }} resizeMode="cover" />
              ) : (
                <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center', backgroundColor: '#12315A' }}>
                  <Text style={{ fontSize: 42, fontWeight: '900', color: theme.colors.white }}>K</Text>
                </View>
              )}
              <View pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.16)', alignItems: 'center', justifyContent: 'center' }}>
                <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: 'rgba(0,0,0,0.55)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.75)', alignItems: 'center', justifyContent: 'center' }}>
                  <Play size={22} color="#FFFFFF" fill="#FFFFFF" />
                </View>
              </View>
              <View pointerEvents="none" style={{ position: 'absolute', left: 13, right: 13, bottom: 13 }}>
                <Text numberOfLines={2} style={{ color: theme.colors.white, fontSize: 14, lineHeight: 19, fontWeight: '900', textShadowColor: '#000000', textShadowRadius: 5 }}>
                  {video?.caption || 'Vídeo da comunidade'}
                </Text>
                <Text numberOfLines={1} style={{ color: theme.colors.white, fontSize: 11, fontWeight: '700', marginTop: 4, textShadowColor: '#000000', textShadowRadius: 4 }}>
                  @{video?.author?.username || creator}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}
export default function NativeHomeScreen({
  state, styles, COLORS, supabase, onFeedScroll, loadFeed, loadNextFeed,
  openStory, setTab, setFeedFilter, loadBooks, loadExploreCategory,
  toggleFollow, openPublicProfile, openMedlinkApp, setPostOptionsPost,
  formatRelativeTime, loadPostComments, openMusicTrack, togglePostLike,
  openInternalShare, openBook, videos = [], loadVideos, setSelectedVideo, autoplayVideos = true
}) {
  const {
    loading, myProfile, stories, feedFilter, people = [], session, followingIds = [],
    posts, profiles, homePostLayoutsRef, postImageRatios, setPostImageRatios,
    postReactions = {}, musicStatus, activeMusicTrack, musicPlayer, videoMetrics = {}
  } = state;
  const videoLoadStartedRef = useRef(false);
  const [aiRecommendedVideos, setAiRecommendedVideos] = useState([]);
  useEffect(() => { if (!videoLoadStartedRef.current && loadVideos && videos.length === 0) { videoLoadStartedRef.current = true; void loadVideos(); } }, []);
  useEffect(() => {
    let active = true;
    if (!session?.user?.id || !supabase?.functions?.invoke || feedFilter === 'Seguindo') return () => { active = false; };
    supabase.functions.invoke('neuralfeed', { body: { action: 'feed', limit: 24 } })
      .then(({ data, error }) => {
        if (!active || error || !Array.isArray(data?.videos)) return;
        setAiRecommendedVideos(data.videos);
      })
      .catch(() => {});
    return () => { active = false; };
  }, [session?.user?.id, supabase, feedFilter]);
  const openRecommendedVideo = video => { if (!video) return; setSelectedVideo?.(video); setTab('Vídeos'); };
  const contentHeightRef = useRef(0);
  const scrollMetricsRef = useRef({ offset: 0, viewport: 0 });
  const lastRequestedContentHeightRef = useRef(-1);
  const feedPosts = posts.filter(item => !item.video_url && (feedFilter !== 'Seguindo' || followingIds.includes(item.author_id)));
  const rankedRecommendedVideos = rankNativeHomeVideos(aiRecommendedVideos.length ? aiRecommendedVideos : videos, videoMetrics, {
    followingIds,
    currentUserId: session?.user?.id
  });
  const homeFeedItems = buildNativeHomeFeedItems(
    feedPosts,
    feedFilter === 'Seguindo' ? [] : rankedRecommendedVideos,
    3
  );
  const maybeLoadNextPage = () => {
    const { offset, viewport } = scrollMetricsRef.current;
    const remaining = contentHeightRef.current - offset - viewport;
    if (remaining > 1200) {
      lastRequestedContentHeightRef.current = -1;
      return;
    }
    if (contentHeightRef.current > 0 && remaining < 720 &&
        lastRequestedContentHeightRef.current !== contentHeightRef.current) {
      lastRequestedContentHeightRef.current = contentHeightRef.current;
      void loadNextFeed();
    }
  };

  return (
    <ScrollView
      style={[styles.page,{backgroundColor: theme.colors.surface,paddingHorizontal:0}]}
      contentContainerStyle={styles.homePageContent}
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={() => {lastRequestedContentHeightRef.current=-1;return loadFeed(true);}}/>}
      onScroll={event=>{
        onFeedScroll(event);
        const n=event.nativeEvent;
        scrollMetricsRef.current={offset:Number(n.contentOffset?.y||0),viewport:Number(n.layoutMeasurement?.height||0)};
        maybeLoadNextPage();
      }}
      onContentSizeChange={(_,height)=>{
        contentHeightRef.current=Number(height||0);
        maybeLoadNextPage();
      }}
      scrollEventThrottle={16}
    >
      <Stories me={{avatar:myProfile?.avatar_url,name:myProfile?.display_name||'KONECTA'}} stories={stories.slice(0,12)} onCreate={()=>setTab('Histórias')} onOpen={openStory}/>
      <Filters active={feedFilter==='Seguindo'?'Seguindo':'Para ti'} onChange={label=>{
        if(label==='Para ti'){setFeedFilter('Início');return;}
        if(label==='Seguindo'){setFeedFilter('Seguindo');return;}
        if(label==='Comunidades'){setTab('Comunidades');return;}
        if(label==='Livros'){setTab('Biblioteca');loadBooks('');return;}
        if(label==='Vídeos'){setTab('Vídeos');return;}
        if(label==='Eventos'){setTab('Eventos');return;}
      }}/>
      {session?.user?.id && people.length > 0 ? <View style={{paddingTop:18,paddingBottom:16,borderBottomWidth:1,borderBottomColor:COLORS.line,backgroundColor: theme.colors.surface}}>
        <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',paddingHorizontal:16,marginBottom:12}}>
          <View style={{flex:1}}><Text style={{fontSize:17,fontWeight:'900',color:COLORS.navy}}>Pessoas para conhecer</Text><Text style={{fontSize:12,color:COLORS.muted,marginTop:3}}>Descobre novos membros da comunidade</Text></View>
          <Pressable onPress={()=>{setTab('Explorar');loadExploreCategory('Pessoas');}} hitSlop={8}><Text style={{fontSize:13,fontWeight:'800',color:COLORS.primary}}>Ver todos</Text></Pressable>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{paddingHorizontal:14,gap:12}}>
          {people.slice(0,10).map(person=>{
            const isFollowing=followingIds.includes(person.user_id);
            return <View key={person.user_id} style={{width:132,alignItems:'center',padding:10,borderRadius:14,backgroundColor: theme.colors.surface,borderWidth:1,borderColor:COLORS.line}}>
              <Pressable onPress={()=>openPublicProfile(person.user_id)} style={{width:66,height:66,borderRadius:33,borderWidth:3,borderColor:COLORS.primary,alignItems:'center',justifyContent:'center',overflow:'hidden',backgroundColor:COLORS.primarySoft}}>
                {person.avatar_url?<Image source={{uri:person.avatar_url}} style={{width:60,height:60,borderRadius:30}}/>:<Text style={{fontSize:24,fontWeight:'900',color:COLORS.primary}}>{(person.display_name||person.username||'K').slice(0,1).toUpperCase()}</Text>}
              </Pressable>
              <Pressable onPress={()=>openPublicProfile(person.user_id)} style={{marginTop:8,width:'100%'}}><Text numberOfLines={1} style={{fontSize:12,fontWeight:'800',color:COLORS.navy,textAlign:'center'}}>{person.display_name||person.username||'Membro KONECTA'}</Text><Text numberOfLines={1} style={{fontSize:10,color:COLORS.muted,textAlign:'center',marginTop:3}}>{person.username?'@'+person.username:'Na KONECTA'}</Text></Pressable>
              <Pressable onPress={()=>toggleFollow(person.user_id)} style={{marginTop:9,width:'100%',paddingVertical:8,borderRadius:20,alignItems:'center',backgroundColor:isFollowing?COLORS.primarySoft:COLORS.primary}}><Text style={{fontSize:11,fontWeight:'900',color:isFollowing?COLORS.primary:'#FFFFFF'}}>{isFollowing?'A seguir':'Seguir'}</Text></Pressable>
            </View>;
          })}
        </ScrollView>
      </View> : null}
      {loading&&feedPosts.length===0?<HomeFeedSkeleton/>:
       feedPosts.length===0?<Text style={styles.empty}>Ainda não há publicações disponíveis.</Text>:
       homeFeedItems.map((feedItem,index)=>{
        if (feedItem.type === 'video') {
          return <HomeRecommendedVideoInsertion key={feedItem.id} videos={feedItem.videos || []} onOpen={openRecommendedVideo} autoplayVideos={autoplayVideos}/>;
        }
        const item = feedItem.post;
        const postIndex = feedItem.postIndex;
        const profile=profiles[item.author_id]||{};
        return <React.Fragment key={'home-post-'+String(item.id)}>
          <HomePostEntrance onLayout={({nativeEvent})=>{const layout=nativeEvent?.layout;if(layout)homePostLayoutsRef.current[item.id]={y:layout.y,height:layout.height};}}>
            <Pressable style={styles.homePost} onPress={()=>item.origin==='medlink'&&openMedlinkApp()}>
              <View style={styles.postHead}>
                <Pressable onPress={()=>item.origin==='medlink'?openMedlinkApp():openPublicProfile(item.author_id)}>
                  {profile.avatar_url?<Image source={{uri:profile.avatar_url}} style={[styles.avatar,styles.homeAvatarRing,stories.some(story=>String(story.author_id)===String(item.author_id))&&{borderColor:'#F4A62A',borderWidth:3,padding:1}]}/>:
                  <View style={[styles.avatar,styles.homeAvatarRing,stories.some(story=>String(story.author_id)===String(item.author_id))&&{borderColor:'#F4A62A',borderWidth:3,padding:1}]}><Text style={styles.avatarText}>{(profile.display_name||profile.username||'K').slice(0,1).toUpperCase()}</Text></View>}
                </Pressable>
                <View style={{flex:1}}>
                  <Pressable onPress={()=>item.origin==='medlink'?openMedlinkApp():openPublicProfile(item.author_id)} style={{flexDirection:'row',alignItems:'center',gap:4,alignSelf:'flex-start'}}>
                    <Text style={styles.author}>{profile.display_name||profile.username||'Membro KONECTA'}</Text>{profile.is_verified===true?<VerifiedBadge size={16}/>:null}
                  </Pressable>
                  <View style={{flexDirection:'row',alignItems:'center',gap:5}}><Text style={styles.date}>{item.created_at?formatRelativeTime(item.created_at):'agora'}</Text><Text style={styles.date}>·</Text><Globe size={11} color={COLORS.muted}/></View>
                </View>
                <Pressable onPress={()=>setPostOptionsPost(item)} hitSlop={10} accessibilityRole="button" accessibilityLabel="Opções da publicação"><MoreHorizontal size={21} color={COLORS.muted}/></Pressable>
              </View>
              {item.body?<ExpandablePostText text={item.body} style={styles.postBody} onPress={()=>item.origin==='medlink'?openMedlinkApp():loadPostComments(item.id,{post:item})}/>:null}
              {item.is_product?<View style={{marginTop:8,marginBottom:5,padding:10,borderRadius:10,backgroundColor:'#EAF3FF',borderWidth:1,borderColor:'#D8E7FA'}}>
                <Text style={{fontSize:10,fontWeight:'900',color:COLORS.primary,letterSpacing:.5}}>PRODUTO À VENDA</Text>
                <Text style={{fontSize:17,fontWeight:'900',color:COLORS.navy,marginTop:2}}>{Number(item.product_price||0).toLocaleString('pt-AO')} Kz</Text>
                {item.product_phone?<Text style={{fontSize:12,color:COLORS.primaryDark,marginTop:3}}>Contacto: {item.product_phone}</Text>:null}
              </View>:null}
              {item.music_track?<PostMusicControl TextComponent={Text} PauseIcon={Pause} PlayIcon={Play} track={item.music_track} isPlaying={!!musicStatus.playing&&activeMusicTrack?.id===item.music_track.id} progress={musicStatus.duration>0&&activeMusicTrack?.id===item.music_track.id?musicStatus.currentTime/musicStatus.duration*100:0} onPress={()=>{if(activeMusicTrack?.id===item.music_track.id&&musicStatus.playing)musicPlayer.pause();else openMusicTrack(item.music_track,{startMs:item.music_start_ms,endMs:item.music_end_ms,volume:item.music_volume});}}/>:null}
              {item.image_url?<Pressable onPress={()=>loadPostComments(item.id,{post:item})} style={{marginHorizontal:-12}}>
                <Image source={{uri:item.image_url}} style={[styles.homeFeedImage,{aspectRatio:Math.max(0.8,Math.min(1.25,postImageRatios[item.id]||1.18)),borderRadius:0}]} resizeMode="cover" onLoad={({nativeEvent})=>{const w=nativeEvent?.source?.width,h=nativeEvent?.source?.height;if(w>0&&h>0)setPostImageRatios(current=>current[item.id]===w/h?current:{...current,[item.id]:w/h});}}/>
              </Pressable>:null}
              {item.video_url?<View style={{marginHorizontal:-12}}><NativeVideoPlayer uri={item.video_url}/></View>:null}
              {item.origin==='medlink'?<Pressable onPress={openMedlinkApp} style={{borderTopWidth:1,borderColor:COLORS.line,marginTop:9,paddingTop:10,flexDirection:'row',alignItems:'center',gap:7}}>
                <MessageCircle size={16} color={COLORS.primary}/><Text style={{fontSize:12,color:COLORS.primary,fontWeight:'800'}}>Abrir no MEDLINK · {Number(item.comments_count||0)} comentários</Text>
              </Pressable>:<PostActions liked={!!postReactions[item.id]?.liked} likes={postReactions[item.id]?.count||0} comments={item.comments_count||0} onLike={()=>togglePostLike(item.id)} onComment={()=>loadPostComments(item.id)} onShare={()=>openInternalShare({type:'post',id:item.id,title:(item.body||'Publicação KONECTA').slice(0,80)})}/>}
            </Pressable>
          </HomePostEntrance>
          {postIndex===0?<FeedRecommendations colors={COLORS} ImageComponent={Image} supabase={supabase} onOpenBook={book=>{setTab('Biblioteca');if(book)openBook(book);}}/>:null}
        </React.Fragment>;
      })}
      <View style={{marginTop:24,marginHorizontal:12,marginBottom:20,padding:16,borderRadius:14,backgroundColor:COLORS.surface,borderWidth:1,borderColor:COLORS.primarySoft}}>
        <Text style={{fontSize:12,fontWeight:'900',color:COLORS.navy,marginBottom:8}}>APOIO À KONECTA</Text>
        <Text style={{fontSize:12,color:COLORS.text,fontWeight:'800'}}>António M.J.Ndala</Text>
        <Text style={{fontSize:12,color:COLORS.muted,marginTop:3}}>Banco BAI · IBAN</Text>
        <Text selectable style={{fontSize:13,color:COLORS.navy,fontWeight:'900',letterSpacing:.3,marginTop:4}}>0040 .0000. 9802. 0995.1012.6</Text>
        <Text style={{fontSize:12,color:COLORS.muted,marginTop:7}}>Express: +244 976 848 444</Text>
        <Text style={{fontSize:10,color:COLORS.muted,marginTop:6}}>Confirma sempre os dados com a administração antes de efetuar pagamentos.</Text>
      </View>
    </ScrollView>
  );
}
