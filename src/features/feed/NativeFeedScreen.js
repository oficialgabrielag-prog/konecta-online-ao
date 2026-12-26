import React, { useRef } from 'react';

export default function NativeFeedScreen(props) {
  const {
    ActivityIndicator,
    COLORS,
    ExpandablePostText,
    FlatList,
    Heart,
    Image,
    MessageCircle,
    MoreHorizontal,
    Music2,
    NativeVideoPlayer,
    Platform,
    Play,
    Pressable,
    RefreshControl,
    Text,
    VerifiedBadge,
    View,
    feedLoadingMore,
    handleMainScroll,
    loadFeed,
    loadNextFeed,
    loadPostComments,
    loading,
    openInternalShare,
    openMedlinkApp,
    openMusicTrack,
    openPublicProfile,
    postReactions,
    profiles,
    setPostOptionsPost,
    styles,
    togglePostLike,
    visibleFeedPosts
  } = props;
  const contentHeightRef = useRef(0);
  const scrollMetricsRef = useRef({ offset: 0, viewport: 0 });
  const lastRequestedContentHeightRef = useRef(-1);
  const maybeLoadNextPage = () => {
    const { offset, viewport } = scrollMetricsRef.current;
    const remaining = contentHeightRef.current - offset - viewport;
    if (remaining > 900) {
      lastRequestedContentHeightRef.current = -1;
      return;
    }
    if (contentHeightRef.current > 0 && remaining < 900 &&
        lastRequestedContentHeightRef.current !== contentHeightRef.current &&
        !loading && !feedLoadingMore) {
      lastRequestedContentHeightRef.current = contentHeightRef.current;
      void loadNextFeed();
    }
  };
  const handleFeedScroll = event => {
    handleMainScroll(event);
    const n=event.nativeEvent;
    scrollMetricsRef.current={offset:Number(n.contentOffset?.y||0),viewport:Number(n.layoutMeasurement?.height||0)};
    maybeLoadNextPage();
  };
  const handleFeedEndReached = () => maybeLoadNextPage();
  const handleContentSizeChange = (_,height) => {
    contentHeightRef.current=Number(height||0);
    maybeLoadNextPage();
  };
  const handleRefresh = () => {
    lastRequestedContentHeightRef.current=-1;
    return loadFeed(true);
  };
  return (
    <FlatList
            style={styles.page}
            data={visibleFeedPosts}
            keyExtractor={item => String(item.id)}
            extraData={{ profiles, postReactions }}
            renderItem={({ item }) => {
              const profile = profiles[item.author_id] || {};
              return <View style={styles.post}>
                <View style={styles.postHead}>
                  <Pressable
                    onPress={() => item.origin === 'medlink' ? openMedlinkApp() : openPublicProfile(item.author_id)}
                    hitSlop={8}
                    accessibilityRole="button"
                    accessibilityLabel={`Abrir perfil de ${profile.display_name || profile.username || 'Membro KONECTA'}`}
                  >
                    {profile.avatar_url ? <Image source={{ uri: profile.avatar_url }} style={styles.avatar}/> : <View style={styles.avatar}><Text style={styles.avatarText}>{(profile.display_name || profile.username || 'K').slice(0,1).toUpperCase()}</Text></View>}
                  </Pressable>
                  <View style={{ flex: 1 }}>
                    <Pressable onPress={() => item.origin === 'medlink' ? openMedlinkApp() : openPublicProfile(item.author_id)} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start' }}>
                      <Text style={styles.author}>{profile.display_name || profile.username || 'Membro KONECTA'}</Text>
                      {profile.is_verified === true ? <VerifiedBadge size={15}/> : null}
                    </Pressable>
                    <Text style={styles.date}>{item.created_at ? new Date(item.created_at).toLocaleString() : ''}</Text>
                  </View>
                  <Pressable onPress={() => setPostOptionsPost(item)} hitSlop={10} accessibilityRole="button" accessibilityLabel="Opções da publicação"><MoreHorizontal size={21} color={COLORS.muted}/></Pressable>
                </View>
                {item.body ? <ExpandablePostText text={item.body} style={styles.postBody} onPress={() => item.origin === 'medlink' ? openMedlinkApp() : loadPostComments(item.id, { post: item })}/> : null}
                {item.is_product ? <View style={{ marginTop: 8, marginBottom: 5, padding: 10, borderRadius: 10, backgroundColor: '#EAF3FF', borderWidth: 1, borderColor: '#D8E7FA' }}>
                  <Text style={{ fontSize: 10, fontWeight: '900', color: COLORS.primary, letterSpacing: .5 }}>PRODUTO À VENDA</Text>
                  <Text style={{ fontSize: 17, fontWeight: '900', color: COLORS.navy, marginTop: 2 }}>{Number(item.product_price || 0).toLocaleString('pt-AO')} Kz</Text>
                  {item.product_phone ? <Text style={{ fontSize: 12, color: COLORS.primaryDark, marginTop: 3 }}>Contacto: {item.product_phone}</Text> : null}
                </View> : null}
                {item.image_url ? <Pressable onPress={() => loadPostComments(item.id, { post: item })} style={{ marginHorizontal: -16 }}>
                  <Image source={{ uri: item.image_url }} style={[styles.feedImage, { borderRadius: 0 }]} resizeMode="cover"/>
                </Pressable> : null}
                {item.video_url ? <View style={{ marginHorizontal: -16 }}><NativeVideoPlayer uri={item.video_url}/></View> : null}
                {item.music_track ? <Pressable onPress={() => openMusicTrack(item.music_track, { startMs: item.music_start_ms || 0, endMs: item.music_end_ms || null, volume: item.music_volume ?? 1 })} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, borderTopWidth: 1, borderBottomWidth: 1, borderColor: COLORS.line, marginTop: 8, marginBottom: 2 }}>
                  {item.music_track.cover_url ? <Image source={{ uri: item.music_track.cover_url }} style={{ width: 42, height: 42, borderRadius: 8 }}/> : <View style={{ width: 42, height: 42, borderRadius: 8, backgroundColor: COLORS.primarySoft, alignItems: 'center', justifyContent: 'center' }}><Music2 size={20} color={COLORS.primary}/></View>}
                  <View style={{ flex: 1 }}><Text style={{ fontSize: 12, fontWeight: '800', color: COLORS.navy }}>{item.music_track.title || 'Faixa musical'}</Text><Text style={{ fontSize: 11, color: COLORS.muted }}>{item.music_track.artist || 'Biblioteca KONECTA'} · Música da publicação</Text></View>
                  <View style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' }}><Play size={15} color={COLORS.white} fill={COLORS.white}/></View>
                </Pressable> : null}
                {item.origin === 'medlink' ? <Pressable onPress={openMedlinkApp} style={{borderTopWidth:1,borderColor:COLORS.line,marginTop:9,paddingTop:10,flexDirection:'row',alignItems:'center',gap:7}}><MessageCircle size={16} color={COLORS.primary}/><Text style={{fontSize:12,color:COLORS.primary,fontWeight:'800'}}>Abrir no MEDLINK · {Number(item.comments_count || 0)} comentários</Text></Pressable> : <View style={styles.postActions}>
                  <Pressable
                    onPress={() => togglePostLike(item.id)}
                    hitSlop={8}
                    accessibilityRole="button"
                    accessibilityState={{ selected: !!postReactions[item.id]?.liked }}
                    accessibilityLabel={`${postReactions[item.id]?.liked ? 'Retirar gosto' : 'Gostar'} da publicação. ${postReactions[item.id]?.count || 0} gostos`}
                    style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}
                  >
                    <Heart size={19} color={postReactions[item.id]?.liked ? COLORS.danger : COLORS.muted} fill={postReactions[item.id]?.liked ? COLORS.danger : 'none'}/>
                    <Text style={styles.postActionText}>Curtir · {postReactions[item.id]?.count || 0}</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => item.origin === 'medlink' ? openMedlinkApp() : loadPostComments(item.id)}
                    hitSlop={8}
                    accessibilityRole="button"
                    accessibilityLabel={`Comentar. ${Number(item.comments_count || 0)} comentários`}
                  ><Text style={styles.postActionText}>Comentar · {Number(item.comments_count || 0)}</Text></Pressable>
                  <Pressable
                    onPress={() => openInternalShare({ type: 'post', id: item.id, title: (item.body || 'Publicação KONECTA').slice(0,80) })}
                    hitSlop={8}
                    accessibilityRole="button"
                    accessibilityLabel="Partilhar publicação"
                  ><Text style={styles.postActionText}>Partilhar</Text></Pressable>
                </View>}
              </View>;
            }}
            ListHeaderComponent={<View style={styles.feedHeader}><Text style={styles.sectionTitle}>Feed</Text><Pressable onPress={() => loadFeed(true)}><Text style={styles.refresh}>Atualizar</Text></Pressable></View>}
            ListEmptyComponent={loading ? <ActivityIndicator color={COLORS.navy} style={{ marginTop: 24 }}/> : <Text style={styles.empty}>Ainda não há publicações disponíveis.</Text>}
            ListFooterComponent={feedLoadingMore ? <ActivityIndicator color={COLORS.primary} style={{ paddingVertical: 18 }}/> : <View style={{ height: 24 }}/>}
            onScroll={handleFeedScroll}
            scrollEventThrottle={16}
            onEndReached={handleFeedEndReached}
            onEndReachedThreshold={0.55}
            onContentSizeChange={handleContentSizeChange}
            refreshControl={<RefreshControl refreshing={loading} onRefresh={handleRefresh}/>}
            contentContainerStyle={{ paddingBottom: 24, flexGrow: 1 }}
            initialNumToRender={5}
            maxToRenderPerBatch={5}
            updateCellsBatchingPeriod={50}
            windowSize={7}
            removeClippedSubviews={Platform.OS === 'android'}
          />
  );
}
