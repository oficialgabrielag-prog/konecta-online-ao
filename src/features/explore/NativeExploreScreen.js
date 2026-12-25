import React from 'react';

export default function NativeExploreScreen(props) {
  const {
    ActivityIndicator,
    Alert,
    COLORS,
    ChevronRight,
    FlatList,
    Image,
    Play,
    Pressable,
    ScrollView,
    Text,
    TextInput,
    View,
    exploreCategory,
    exploreLastY,
    exploreItems,
    exploreLoadingMore,
    exploreQuery,
    exploreTabsVisible,
    loadExploreCategory,
    loadMoreExplorePublications,
    loadPostComments,
    openPublicProfile,
    peopleLoading,
    peopleNearbyOnly,
    setExploreQuery,
    setExploreTabsVisible,
    setPeopleNearbyOnly,
    setSelectedEntity,
    setSelectedVideo,
    setTab,
    styles,
    videos
  } = props;
  return (
    <View style={[styles.page,{minHeight:0}]}>
            {exploreTabsVisible ? <Text style={styles.sectionTitle}>Explorar</Text> : null}
    
            {/* Separadores fixos: altura limitada e scroll apenas na horizontal. */}
            <ScrollView
              horizontal
              style={{height:44,flexGrow:0,flexShrink:0}}
              contentContainerStyle={{height:44,alignItems:'center',gap:8,paddingBottom:0}}
              showsHorizontalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              {['Publicações','Vídeos','Pessoas','Comunidades','Projetos','Ideias','Organizações'].map(label=>(
                <Pressable
                  key={label}
                  onPress={()=>loadExploreCategory(label)}
                  style={[
                    styles.chatFilter,
                    {height:36,paddingVertical:0,justifyContent:'center',flexShrink:0},
                    exploreCategory===label&&styles.chatFilterActive
                  ]}
                >
                  <Text style={[styles.chatFilterText,exploreCategory===label&&{color:COLORS.white}]}>{label}</Text>
                </Pressable>
              ))}
            </ScrollView>
    
            {/* Pesquisa permanece fixa entre os separadores e os resultados. */}
            {exploreTabsVisible ? <View style={[styles.searchRow,{height:52,flexGrow:0,flexShrink:0,marginTop:4,marginBottom:8}]}>
              <TextInput
                style={[styles.input,styles.searchInput,{height:44,minHeight:44,paddingVertical:0,marginBottom:0}]}
                value={exploreQuery}
                onChangeText={setExploreQuery}
                placeholder="Pesquisar nesta secção"
                placeholderTextColor={COLORS.muted}
                onSubmitEditing={()=>loadExploreCategory(exploreCategory)}
                returnKeyType="search"
              />
              <Pressable
                style={[styles.searchButton,{height:44,justifyContent:'center',alignItems:'center',marginBottom:0,paddingVertical:0}]}
                onPress={()=>loadExploreCategory(exploreCategory)}
              >
                <Text style={styles.searchButtonText}>Pesquisar</Text>
              </Pressable>
            </View> : null}
            {exploreCategory === 'Pessoas' ? <Pressable onPress={() => { const next = !peopleNearbyOnly; setPeopleNearbyOnly(next); void loadExploreCategory('Pessoas', exploreQuery, next); }} style={{alignSelf:'flex-start',paddingHorizontal:14,paddingVertical:9,borderRadius:20,backgroundColor:peopleNearbyOnly?COLORS.primary:COLORS.primarySoft,marginBottom:9}}><Text style={{fontSize:12,fontWeight:'800',color:peopleNearbyOnly?COLORS.white:COLORS.primaryDark}}>{peopleNearbyOnly ? '✓ Sugestões na tua localização' : 'Pessoas da tua região · opcional'}</Text></Pressable> : null}
    
            {/* Apenas esta área cresce e desloca-se verticalmente. */}
            <View style={{flex:1,minHeight:0}}>
              {peopleLoading ? (
                <View style={{flex:1,minHeight:0,alignItems:'center',justifyContent:'center'}}>
                  <ActivityIndicator size="large" color={COLORS.navy}/>
                </View>
              ) : (
                <FlatList
                  key={exploreCategory==='Vídeos'?'explore-videos':exploreCategory==='Publicações'?'explore-publications':'explore-list'}
                  style={{flex:1,minHeight:0}}
                  onScroll={event=>{
                    const y=Math.max(0,event.nativeEvent.contentOffset.y||0);
                    if(y<12){setExploreTabsVisible(true);}
                    else if(y>exploreLastY.current+5){setExploreTabsVisible(false);}
                    exploreLastY.current=y;
                  }}
                  scrollEventThrottle={16}
                  onEndReached={loadMoreExplorePublications}
                  onEndReachedThreshold={0.55}
                  ListFooterComponent={exploreLoadingMore?<ActivityIndicator color={COLORS.primary} style={{paddingVertical:18}}/>:null}
                  data={exploreItems}
                  numColumns={exploreCategory==='Vídeos'||exploreCategory==='Publicações'?3:1}
                  keyExtractor={item=>String(item.id||item.user_id)}
                  contentContainerStyle={{paddingHorizontal:4,paddingBottom:24,flexGrow:exploreItems.length===0?1:0}}
                  columnWrapperStyle={exploreCategory==='Vídeos'||exploreCategory==='Publicações'?{gap:8}:undefined}
                  keyboardShouldPersistTaps="handled"
                  ListEmptyComponent={<Text style={styles.empty}>Ainda não há resultados nesta secção.</Text>}
                  renderItem={({item})=>(
                    <Pressable
                      onPress={()=>{
                        if(item.kind==='Pessoa')openPublicProfile(item.user_id);
                        else if(item.kind==='Publicação' && item.video_url){const v=videos.find(x=>x.post_id===item.id);if(v)setSelectedVideo(v);else setSelectedVideo({id:item.id,post_id:item.id,author_id:item.author_id,video_url:item.video_url,caption:item.body,author:item.author||{}});setTab('Vídeos');}
                        else if(item.kind==='Publicação')loadPostComments(item.id,{post:item});
                        else if(item.kind==='Vídeo'){setSelectedVideo(item);setTab('Vídeos');}
                        else if(item.kind==='Comunidade'||item.kind==='Projeto'||item.kind==='Organização'){const kind=item.kind==='Comunidade'?'community':item.kind==='Projeto'?'project':'organization';setSelectedEntity({kind,id:item.id,returnTab:'Explorar'});setTab('Detalhes');}
                        else if(item.kind==='Ideia')Alert.alert(item.title||'Ideia',item.description||'Ideia partilhada na KONECTA.');
                      }}
                      style={exploreCategory==='Vídeos'||exploreCategory==='Publicações'?{flex:1,marginBottom:12,minWidth:0,marginHorizontal:0}:styles.personRow}
                    >
                      {exploreCategory==='Vídeos'||exploreCategory==='Publicações'?(
                        <View style={{width:'100%',aspectRatio:exploreCategory==='Vídeos'?0.72:0.95,backgroundColor:COLORS.primarySoft,overflow:'hidden',position:'relative',borderRadius:14,borderWidth:1,borderColor:COLORS.line}}>
                          {item.thumbnail_url||item.image_url?<Image source={{uri:item.thumbnail_url||item.image_url}} style={{width:'100%',height:'100%'}} resizeMode="cover"/>:<View style={{flex:1,alignItems:'center',justifyContent:'center',padding:8,backgroundColor:COLORS.surfaceSoft}}><Text numberOfLines={5} style={{fontSize:11,color:COLORS.navy}}>{item.body||item.title||'Publicação KONECTA'}</Text></View>}
                          {item.isVideo||item.kind==='Vídeo'?<View style={{position:'absolute',right:6,top:6,width:24,height:24,borderRadius:12,backgroundColor:'rgba(0,0,0,0.55)',alignItems:'center',justifyContent:'center'}}><Play size={12} color={COLORS.white} fill={COLORS.white}/></View>:null}
                          {exploreCategory==='Publicações'?<View style={{position:'absolute',left:0,right:0,bottom:0,backgroundColor:'rgba(0,0,0,0.48)',paddingHorizontal:5,paddingVertical:4,flexDirection:'row',justifyContent:'space-between'}}><Text style={{fontSize:10,color:COLORS.white}}>♥ {item.likes_count||0}</Text><Text style={{fontSize:10,color:COLORS.white}}>▢ {item.comments_count||0}</Text></View>:null}
                          {exploreCategory==='Vídeos'?<View style={{position:'absolute',left:0,right:0,bottom:0,paddingHorizontal:7,paddingVertical:7,backgroundColor:'rgba(0,0,0,0.45)'}}><Text numberOfLines={2} style={{fontSize:10,fontWeight:'800',color:COLORS.white}}>{item.caption||item.title||'Vídeo KONECTA'}</Text></View>:null}
                        </View>
                      ):(
                        <>
                          <View style={[styles.avatar,{backgroundColor:COLORS.primarySoft}]}>
                            {item.avatar_url||item.logo_url||item.cover_url||item.image_url||item.thumbnail_url
                              ? <Image source={{uri:item.avatar_url||item.logo_url||item.cover_url||item.image_url||item.thumbnail_url}} style={styles.avatar}/>
                              : <Text style={styles.avatarText}>{String(item.title||'K').slice(0,1).toUpperCase()}</Text>}
                          </View>
                          <View style={{flex:1,minWidth:0}}>
                            <Text style={styles.author} numberOfLines={1}>{item.title||'Conteúdo KONECTA'}</Text>
                            <Text style={styles.date} numberOfLines={2}>{item.subtitle||item.description||item.kind}</Text>
                          </View>
                          <ChevronRight size={18} color={COLORS.primary}/>
                        </>
                      )}
                    </Pressable>
                  )}
                />
              )}
            </View>
          </View>
  );
}
