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
    followingIds = [],
    toggleFollow,
    setSelectedEntity,
    setSelectedVideo,
    setTab,
    styles,
    videos
  } = props;
  return (
    <View style={[styles.page,{minHeight:0,backgroundColor:COLORS.white}]}>
            <View style={{height:58,paddingHorizontal:14,flexDirection:'row',alignItems:'center',justifyContent:'space-between',backgroundColor:COLORS.white}}>
              <View style={{width:42,height:42,borderRadius:12,backgroundColor:COLORS.primary,alignItems:'center',justifyContent:'center'}}>
                <Text style={{fontSize:25,fontWeight:'900',color:COLORS.white}}>K</Text>
              </View>
              <View style={{flexDirection:'row',alignItems:'center',gap:18}}>
                <Pressable onPress={()=>loadExploreCategory(exploreCategory)} accessibilityRole="button" accessibilityLabel="Pesquisar"><Text style={{fontSize:24,color:COLORS.primary}}>⌕</Text></Pressable>
                <Pressable onPress={()=>setTab('Notificações')} accessibilityRole="button" accessibilityLabel="Notificações"><Text style={{fontSize:22,color:COLORS.primary}}>♧</Text></Pressable>
                <Pressable onPress={()=>setTab('Mensagens')} accessibilityRole="button" accessibilityLabel="Mensagens"><Text style={{fontSize:21,color:COLORS.primary}}>◉</Text></Pressable>
                <Pressable onPress={()=>setTab('Mais')} accessibilityRole="button" accessibilityLabel="Menu"><Text style={{fontSize:23,color:COLORS.text||COLORS.navy}}>☰</Text></Pressable>
              </View>
            </View>
    
            {/* Separadores fixos: altura limitada e scroll apenas na horizontal. */}
            <ScrollView
              horizontal
              style={{height:44,flexGrow:0,flexShrink:0}}
              contentContainerStyle={{height:44,alignItems:'center',gap:8,paddingBottom:0}}
              showsHorizontalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              {['Para ti','Tendências','Publicações','Vídeos','Pessoas','Comunidades','Ideias','Projetos','Organizações'].map(label=>(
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
            {exploreCategory === 'Pessoas' ? <Pressable onPress={() => { const next = !peopleNearbyOnly; setPeopleNearbyOnly(next); void loadExploreCategory('Pessoas', exploreQuery, next); }} style={{alignSelf:'flex-start',flexDirection:'row',alignItems:'center',paddingHorizontal:14,paddingVertical:9,borderRadius:20,backgroundColor:peopleNearbyOnly?COLORS.primary:COLORS.primarySoft,marginBottom:9}}><Text style={{fontSize:13,fontWeight:'900',color:peopleNearbyOnly?COLORS.white:COLORS.primaryDark}}>⌖  {peopleNearbyOnly ? 'Sugestões na tua localização' : 'Pessoas da tua região'}</Text><Text style={{fontSize:12,color:peopleNearbyOnly?COLORS.white:COLORS.muted,marginLeft:5}}>· opcional</Text></Pressable> : null}
    
            {/* Apenas esta área cresce e desloca-se verticalmente. */}
            <View style={{flex:1,minHeight:0}}>
              {peopleLoading ? (
                <View style={{flex:1,minHeight:0,alignItems:'center',justifyContent:'center'}}>
                  <ActivityIndicator size="large" color={COLORS.navy}/>
                </View>
              ) : (
                <FlatList
                  key={exploreCategory==='Vídeos'?'explore-videos':exploreCategory==='Publicações'?'explore-publications':exploreCategory==='Tendências'?'explore-trends':exploreCategory==='Para ti'?'explore-for-you':'explore-list'}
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
                  numColumns={exploreCategory==='Vídeos'||exploreCategory==='Publicações'||exploreCategory==='Tendências'?3:1}
                  keyExtractor={item=>String(item.id||item.user_id)}
                  contentContainerStyle={{paddingHorizontal:4,paddingBottom:24,flexGrow:exploreItems.length===0?1:0}}
                  columnWrapperStyle={exploreCategory==='Vídeos'||exploreCategory==='Publicações'||exploreCategory==='Tendências'?{gap:8}:undefined}
                  keyboardShouldPersistTaps="handled"
                  ListEmptyComponent={<View style={{flex:1,alignItems:'center',justifyContent:'center',padding:28}}><Text style={{fontSize:15,fontWeight:'900',color:COLORS.navy,marginBottom:6}}>{exploreCategory==='Pessoas'?'Ainda não encontrámos pessoas':'Ainda não há resultados nesta secção.'}</Text><Text style={{fontSize:12,color:COLORS.muted,textAlign:'center'}}>{exploreCategory==='Pessoas'?'Experimenta outra pesquisa ou desativa o filtro de localização.':'Volta mais tarde para descobrir novidades.'}</Text></View>}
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
                      style={exploreCategory==='Pessoas'?{flexDirection:'row',alignItems:'center',padding:12,marginHorizontal:2,marginBottom:10,borderRadius:16,backgroundColor:COLORS.white,borderWidth:1,borderColor:COLORS.line}:exploreCategory==='Vídeos'||exploreCategory==='Publicações'||exploreCategory==='Tendências'?{flex:1,marginBottom:12,minWidth:0,marginHorizontal:0}:styles.personRow}
                    >
                      {exploreCategory==='Pessoas'?(
                        <>
                          <View style={{width:62,height:62,borderRadius:31,overflow:'hidden',backgroundColor:COLORS.primarySoft,alignItems:'center',justifyContent:'center',borderWidth:2,borderColor:COLORS.primarySoft}}>
                            {item.avatar_url?<Image source={{uri:item.avatar_url}} style={{width:'100%',height:'100%'}} resizeMode="cover"/>:<Text style={{fontSize:24,fontWeight:'900',color:COLORS.primary}}>{String(item.title||'K').slice(0,1).toUpperCase()}</Text>}
                          </View>
                          <View style={{flex:1,minWidth:0,marginLeft:12,marginRight:8}}>
                            <View style={{flexDirection:'row',alignItems:'center',gap:4}}>
                              <Text style={{fontSize:14,fontWeight:'900',color:COLORS.navy,flexShrink:1}} numberOfLines={1}>{item.title}</Text>
                              {item.is_verified?<Text style={{color:'#1877F2',fontSize:12}}>✓</Text>:null}
                            </View>
                            <Text style={{fontSize:11,color:COLORS.muted,marginTop:2}} numberOfLines={1}>{item.username?'@'+item.username:'Membro KONECTA'}</Text>
                            <Text style={{fontSize:10,color:COLORS.muted,marginTop:4}} numberOfLines={1}>{item.mutual_count>0?item.mutual_count+' amigo(s) em comum · ':''}{item.followers_count||0} seguidores</Text>
                            {item.municipality||item.province?<Text style={{fontSize:10,color:COLORS.muted,marginTop:2}} numberOfLines={1}>⌖ {[item.municipality,item.province].filter(Boolean).join(', ')}</Text>:null}
                          </View>
                          <Pressable onPress={()=>toggleFollow?.(item.user_id)} style={{minWidth:82,alignItems:'center',justifyContent:'center',paddingHorizontal:11,paddingVertical:9,borderRadius:20,backgroundColor:followingIds.includes(item.user_id)?COLORS.primarySoft:COLORS.primary,borderWidth:1,borderColor:COLORS.primary}}>
                            <Text style={{fontSize:11,fontWeight:'900',color:followingIds.includes(item.user_id)?COLORS.primary:COLORS.white}}>{followingIds.includes(item.user_id)?'A seguir':'＋ Seguir'}</Text>
                          </Pressable>
                        </>
                      ):exploreCategory==='Vídeos'||exploreCategory==='Publicações'||exploreCategory==='Tendências'?(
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
