import React, { useRef, useState } from 'react';
import NativeVideoPlayerActive from '../videos/NativeVideoPlayerActive';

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
    setMessagesReturnTab,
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
  const [activePreviewId, setActivePreviewId] = useState(null);
  const onPreviewViewableItemsChanged = useRef(({ viewableItems }) => {
    const active = (viewableItems || []).find(entry => entry.isViewable && entry.item?.video_url);
    setActivePreviewId(active?.item?.id || null);
  }).current;
  const previewViewabilityConfig = useRef({ itemVisiblePercentThreshold: 68 }).current;
  const [categoryDetail, setCategoryDetail] = useState(false);
  const [detailHeaderVisible, setDetailHeaderVisible] = useState(true);
  const detailLastY = useRef(0);
  const trendDetail = categoryDetail && exploreCategory === 'Tendências';
  const openCategory = (label) => { setCategoryDetail(false); setDetailHeaderVisible(false); detailLastY.current=0; loadExploreCategory(label); };
  return (
    <View style={[styles.page,{flex:1,minHeight:0,width:'100%',backgroundColor:COLORS.surface}]}>
            <View style={{height:42,paddingHorizontal:16,flexDirection:'row',alignItems:'center',backgroundColor:COLORS.surface}}>
              <Pressable onPress={()=>setTab('Início')} accessibilityRole="button" accessibilityLabel="Voltar ao Início" style={{width:42,height:42,alignItems:'center',justifyContent:'center',borderRadius:13,backgroundColor:COLORS.surfaceSoft}}>
                <Text style={{fontSize:30,lineHeight:34,color:'#0A66F0',fontWeight:'500'}}>‹</Text>
              </Pressable>
            </View>
            {exploreTabsVisible && !categoryDetail ? (
              <>
            <View style={{height:66,paddingHorizontal:12,flexDirection:'row',alignItems:'center',backgroundColor:COLORS.surface,gap:9,marginTop:2,marginBottom:4}}>
              <View style={{flex:1,height:56,borderRadius:15,backgroundColor:COLORS.surfaceSoft,flexDirection:'row',alignItems:'center',paddingLeft:15,paddingRight:4}}>
                <TextInput
                  style={{flex:1,height:54,fontSize:16,color:COLORS.text,paddingVertical:0}}
                  value={exploreQuery}
                  onChangeText={setExploreQuery}
                  placeholder="Pesquisar na KONECTA"
                  placeholderTextColor="#7E899A"
                  onSubmitEditing={()=>loadExploreCategory(exploreCategory)}
                  returnKeyType="search"
                />
                <Pressable onPress={()=>loadExploreCategory(exploreCategory)} accessibilityRole="button" accessibilityLabel="Pesquisar" style={{width:54,height:54,borderRadius:13,backgroundColor:COLORS.surface,alignItems:'center',justifyContent:'center'}}>
                  <Text style={{fontSize:25,color:'#0A66F0'}}>⌕</Text>
                </Pressable>
              </View>
              <Pressable onPress={()=>setTab('Criar')} accessibilityRole="button" accessibilityLabel="Abrir Studio" style={{width:58,height:58,alignItems:'center',justifyContent:'center',gap:1}}>
                <Text style={{fontSize:25,color:'#0A66F0',fontWeight:'800'}}>✦</Text>
                <Text style={{fontSize:11,fontWeight:'800',color:COLORS.text}}>Studio</Text>
              </Pressable>
            </View>
    
            {exploreTabsVisible ? (
            <ScrollView
              horizontal
              style={{height:64,flexGrow:0,flexShrink:0,marginBottom:10}}
              contentContainerStyle={{height:60,alignItems:'center',gap:12,paddingHorizontal:12}}
              showsHorizontalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              {['Para ti','Tendências','Publicações','Vídeos','Pessoas','Comunidades','Organizações','Projetos','Ideias'].map(label=>{
                const active=exploreCategory===label;
                return (
                  <Pressable
                    key={label}
                    onPress={()=>openCategory(label)}
                    accessibilityRole="button"
                    accessibilityLabel={'Abrir '+label}
                    style={{minHeight:48,paddingHorizontal:17,borderRadius:12,borderWidth:1.4,borderColor:active?'#0A66F0':'#E0E4EA',backgroundColor:active?'#0A66F0':'#FFFFFF',alignItems:'center',justifyContent:'center',flexShrink:0}}
                  >
                    <Text style={{fontSize:14,fontWeight:active?'800':'600',color:active?'#FFFFFF':'#555F6D'}}>{label}</Text>
                  </Pressable>
                );
              })}
            </ScrollView>
    
            ) : null}
              </>
            ) : null}
            {categoryDetail && detailHeaderVisible ? (
              <View style={{height:54,paddingHorizontal:16,flexDirection:'row',alignItems:'center',borderBottomWidth:1,borderBottomColor:COLORS.border,backgroundColor:COLORS.surface}}>
                <Pressable onPress={()=>setCategoryDetail(false)} style={{padding:8,marginRight:8}}><Text style={{fontSize:22,color:'#0A66F0'}}>‹</Text></Pressable>
                <View style={{flex:1}}>
                  <Text style={{fontSize:17,fontWeight:'900',color:COLORS.text}}>{exploreCategory}</Text>
                  <Text style={{fontSize:11,color:COLORS.muted}}>{trendDetail?'Seleção automática por relevância e novidade':'Descobre conteúdos desta secção'}</Text>
                </View>
              </View>
            ) : null}
            <View style={[styles.searchRow,{height:0,opacity:0,overflow:'hidden',margin:0,padding:0}]}>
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
            </View>
            {exploreCategory === 'Pessoas' ? <Pressable onPress={() => { const next = !peopleNearbyOnly; setPeopleNearbyOnly(next); void loadExploreCategory('Pessoas', exploreQuery, next); }} style={{alignSelf:'flex-start',flexDirection:'row',alignItems:'center',paddingHorizontal:14,paddingVertical:9,borderRadius:20,backgroundColor:peopleNearbyOnly?COLORS.primary:COLORS.primarySoft,marginBottom:9}}><Text style={{fontSize:13,fontWeight:'900',color:peopleNearbyOnly?COLORS.white:COLORS.primaryDark}}>⌖  {peopleNearbyOnly ? 'Sugestões na tua localização' : 'Pessoas da tua região'}</Text><Text style={{fontSize:12,color:peopleNearbyOnly?COLORS.white:COLORS.muted,marginLeft:5}}>· opcional</Text></Pressable> : null}
    
            {/* Apenas esta área cresce e desloca-se verticalmente. */}
            <View style={{flex:1,minHeight:0}}>
              {peopleLoading ? (
                <View style={{flex:1,minHeight:0,alignItems:'center',justifyContent:'center'}}>
                  <ActivityIndicator size="large" color={COLORS.navy}/>
                </View>
              ) : (
                <FlatList
                  key={categoryDetail?'explore-category-detail-'+exploreCategory:exploreCategory==='Vídeos'?'explore-videos':exploreCategory==='Publicações'?'explore-publications':exploreCategory==='Tendências'?'explore-trends':exploreCategory==='Para ti'?'explore-for-you':'explore-list'}
                  style={{flex:1,minHeight:0}}
                  onScroll={event=>{
                    const y=Math.max(0,event.nativeEvent.contentOffset.y||0);
                    if(categoryDetail){
                      if(y<12)setDetailHeaderVisible(true);
                      else if(y>detailLastY.current+5)setDetailHeaderVisible(false);
                      else if(y<detailLastY.current-5)setDetailHeaderVisible(true);
                      detailLastY.current=y;
                    }else{
                      if(y<12)setExploreTabsVisible(true);
                      else if(y>exploreLastY.current+5)setExploreTabsVisible(false);
                      else if(y<exploreLastY.current-5)setExploreTabsVisible(true);
                      exploreLastY.current=y;
                    }
                  }}
                  scrollEventThrottle={16}
                  onViewableItemsChanged={onPreviewViewableItemsChanged}
                  viewabilityConfig={previewViewabilityConfig}
                  onEndReached={loadMoreExplorePublications}
                  onEndReachedThreshold={0.55}
                  ListFooterComponent={exploreLoadingMore?<ActivityIndicator color={COLORS.primary} style={{paddingVertical:18}}/>:null}
                  data={exploreItems}
                  numColumns={2}
                  keyExtractor={item=>String(item.id||item.user_id)}
                  contentContainerStyle={{paddingHorizontal:14,paddingTop:6,paddingBottom:38,flexGrow:exploreItems.length===0?1:0}}
                  columnWrapperStyle={{gap:14}}
                  keyboardShouldPersistTaps="handled"
                  ListEmptyComponent={<View style={{flex:1,alignItems:'center',justifyContent:'center',padding:28}}><Text style={{fontSize:15,fontWeight:'900',color:COLORS.navy,marginBottom:6}}>{exploreCategory==='Pessoas'?'Ainda não encontrámos pessoas':'Ainda não há resultados nesta secção.'}</Text><Text style={{fontSize:12,color:COLORS.muted,textAlign:'center'}}>{exploreCategory==='Pessoas'?'Experimenta outra pesquisa ou desativa o filtro de localização.':'Volta mais tarde para descobrir novidades.'}</Text></View>}
                  renderItem={({item}) => {
                    const isPerson = exploreCategory === 'Pessoas' || item.kind === 'Pessoa';
                    const isVideo = item.isVideo || item.kind === 'Vídeo' || !!item.video_url;
                    const imageUri = item.thumbnail_url || item.image_url || item.cover_url || item.logo_url || item.avatar_url || null;
                    const author = item.author || {};
                    const authorAvatar = author.avatar_url || item.author_avatar_url || null;
                    const title = item.caption || item.title || item.body || 'Descobrir na KONECTA';
                    const subtitle = isPerson
                      ? (item.username ? '@' + item.username : 'Membro KONECTA')
                      : (author.display_name || author.name || item.author_name || item.subtitle || item.description || item.kind || 'KONECTA');
                    const openItem = () => {
                      if (isPerson) openPublicProfile(item.user_id);
                      else if (item.kind === 'Publicação' && item.video_url) {
                        const video = videos.find(x => x.post_id === item.id);
                        if (video) setSelectedVideo(video);
                        else setSelectedVideo({id:item.id,post_id:item.id,author_id:item.author_id,video_url:item.video_url,caption:item.body,author:item.author||{}});
                        setTab('Vídeos');
                      } else if (item.kind === 'Publicação') loadPostComments(item.id,{post:item});
                      else if (item.kind === 'Vídeo') { setSelectedVideo(item); setTab('Vídeos'); }
                      else if (item.kind === 'Comunidade' || item.kind === 'Projeto' || item.kind === 'Organização') {
                        const kind = item.kind === 'Comunidade' ? 'community' : item.kind === 'Projeto' ? 'project' : 'organization';
                        setSelectedEntity({kind,id:item.id,returnTab:'Explorar'});
                        setTab('Detalhes');
                      } else if (item.kind === 'Ideia') Alert.alert(item.title || 'Ideia',item.description || 'Ideia partilhada na KONECTA.');
                    };
                    return (
                      <Pressable
                        onPress={openItem}
                        accessibilityRole="button"
                        accessibilityLabel={(isPerson ? 'Ver perfil ' : 'Abrir ') + String(title || item.title || item.kind || 'conteúdo')}
                        style={{flex:1,minWidth:0,marginBottom:30}}
                      >
                        <View style={{width:'100%',aspectRatio:0.62,borderRadius:15,overflow:'hidden',backgroundColor:COLORS.surfaceBlue,position:'relative',alignItems:'center',justifyContent:'center'}}>
                          {isPerson ? (
                            <View style={{flex:1,width:'100%',alignItems:'center',justifyContent:'center',backgroundColor:COLORS.surfaceBlue,padding:12}}>
                              <View style={{width:112,height:112,borderRadius:56,borderWidth:4,borderColor:'#0A66F0',padding:3,backgroundColor:COLORS.surface,alignItems:'center',justifyContent:'center'}}>
                                {item.avatar_url
                                  ? <Image source={{uri:item.avatar_url}} style={{width:'100%',height:'100%',borderRadius:50}} resizeMode="cover"/>
                                  : <Text style={{fontSize:42,fontWeight:'900',color:'#0A66F0'}}>{String(item.title || item.username || 'K').slice(0,1).toUpperCase()}</Text>}
                              </View>
                              <Text numberOfLines={1} style={{maxWidth:'100%',fontSize:13,fontWeight:'800',color:COLORS.text,marginTop:14,textAlign:'center'}}>{item.title || item.display_name || 'Membro KONECTA'}</Text>
                              <Text numberOfLines={1} style={{maxWidth:'100%',fontSize:11,color:COLORS.muted,marginTop:4}}>{item.username ? '@'+item.username : 'Comunidade KONECTA'}</Text>
                            </View>
                          ) : isVideo && (item.video_url || item.url) ? (
                            <View style={{width:'100%',height:'100%',overflow:'hidden'}}>
                              <NativeVideoPlayerActive uri={item.video_url || item.url} autoPlay={String(activePreviewId) === String(item.id)} previewSeconds={7} height={280} borderRadius={15} nativeControls={false} contentFit="cover" backgroundColor="#071426"/>
                            </View>
                          ) : imageUri ? (
                            <Image source={{uri:imageUri}} style={{width:'100%',height:'100%'}} resizeMode="cover"/>
                          ) : (
                            <View style={{flex:1,width:'100%',alignItems:'center',justifyContent:'center',padding:16,backgroundColor:COLORS.surfaceBlue}}>
                              <View style={{width:54,height:54,borderRadius:27,backgroundColor:COLORS.primarySoft,alignItems:'center',justifyContent:'center',marginBottom:12}}>
                                <Text style={{fontSize:25,fontWeight:'900',color:'#0A66F0'}}>{String(item.kind || 'K').slice(0,1).toUpperCase()}</Text>
                              </View>
                              <Text numberOfLines={5} style={{fontSize:15,lineHeight:21,fontWeight:'700',color:COLORS.text,textAlign:'center'}}>{title}</Text>
                            </View>
                          )}
                          {isVideo ? (
                            <View style={{position:'absolute',right:9,top:9,width:30,height:30,borderRadius:15,backgroundColor:'rgba(0,0,0,0.58)',alignItems:'center',justifyContent:'center'}}>
                              <Play size={15} color={COLORS.white} fill={COLORS.white}/>
                            </View>
                          ) : null}
                          {!isPerson && exploreCategory === 'Publicações' ? (
                            <View style={{position:'absolute',left:0,right:0,bottom:0,backgroundColor:'rgba(0,0,0,0.45)',paddingHorizontal:9,paddingVertical:7,flexDirection:'row',justifyContent:'space-between'}}>
                              <Text style={{fontSize:11,color:COLORS.white}}>♥ {item.likes_count||0}</Text>
                              <Text style={{fontSize:11,color:COLORS.white}}>▢ {item.comments_count||0}</Text>
                            </View>
                          ) : null}
                          {isPerson ? (
                            <View style={{position:'absolute',left:9,right:9,bottom:9}}>
                              <Pressable
                                onPress={event => { event.stopPropagation?.(); toggleFollow?.(item.user_id); }}
                                accessibilityRole="button"
                                accessibilityLabel={followingIds.includes(item.user_id) ? 'Deixar de seguir' : 'Seguir'}
                                style={{height:36,borderRadius:18,backgroundColor:followingIds.includes(item.user_id)?'#E8F1FF':'#0A66F0',alignItems:'center',justifyContent:'center'}}
                              >
                                <Text style={{fontSize:12,fontWeight:'900',color:followingIds.includes(item.user_id)?'#0A66F0':'#FFFFFF'}}>{followingIds.includes(item.user_id) ? 'A seguir' : '＋ Seguir'}</Text>
                              </Pressable>
                            </View>
                          ) : null}
                        </View>
                        <Text numberOfLines={2} style={{fontSize:14,fontWeight:'800',color:'#253247',marginTop:8,lineHeight:19}}>{isPerson ? (item.title || item.display_name || 'Membro KONECTA') : title}</Text>
                        <View style={{flexDirection:'row',alignItems:'center',marginTop:6,gap:7,minWidth:0}}>
                          {!isPerson ? (
                            <View style={{width:29,height:29,borderRadius:15,overflow:'hidden',backgroundColor:'#E6EEFB',alignItems:'center',justifyContent:'center',borderWidth:2.5,borderColor:'#0A66F0',padding:1}}>
                              {authorAvatar
                                ? <Image source={{uri:authorAvatar}} style={{width:23,height:23,borderRadius:12}} resizeMode="cover"/>
                                : <Text style={{fontSize:10,fontWeight:'900',color:'#0A66F0'}}>{String(subtitle || 'K').slice(0,1).toUpperCase()}</Text>}
                            </View>
                          ) : null}
                          <Text numberOfLines={1} style={{flex:1,minWidth:0,fontSize:12,color:'#7B8797'}}>{subtitle}</Text>
                        </View>
                        {isPerson && (item.followers_count || item.mutual_count) ? (
                          <Text numberOfLines={1} style={{fontSize:10,color:'#7B8797',marginTop:4}}>{item.followers_count||0} seguidores{item.mutual_count ? ' · '+item.mutual_count+' em comum' : ''}</Text>
                        ) : null}
                        {trendDetail && item.recommendation_reason ? <Text numberOfLines={2} style={{fontSize:10,color:'#0A66F0',marginTop:5,fontWeight:'700'}}>{item.recommendation_reason}</Text> : null}
                      </Pressable>
                    );
                  }}

                />
              )}
            </View>
          </View>
  );
}
