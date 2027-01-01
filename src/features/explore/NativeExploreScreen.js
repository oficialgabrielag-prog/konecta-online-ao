import React, { useRef, useState } from 'react';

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
  const [categoryDetail, setCategoryDetail] = useState(false);
  const [detailHeaderVisible, setDetailHeaderVisible] = useState(true);
  const detailLastY = useRef(0);
  const trendDetail = categoryDetail && exploreCategory === 'Tendências';
  const openCategory = (label) => { setCategoryDetail(true); setDetailHeaderVisible(true); detailLastY.current=0; loadExploreCategory(label); };
  return (
    <View style={[styles.page,{minHeight:0,backgroundColor:COLORS.white}]}>
            {exploreTabsVisible && !categoryDetail ? (
              <>
            <View style={{height:76,paddingHorizontal:14,flexDirection:'row',alignItems:'center',backgroundColor:COLORS.white,gap:10}}>
              <View style={{flex:1,height:50,borderRadius:16,backgroundColor:'#F6F7F8',flexDirection:'row',alignItems:'center',paddingLeft:15,paddingRight:5,borderWidth:1,borderColor:'#D7DAE0'}}>
                <TextInput
                  style={{flex:1,height:48,fontSize:16,color:'#343942',paddingVertical:0}}
                  value={exploreQuery}
                  onChangeText={setExploreQuery}
                  placeholder="Pesquisar na KONECTA"
                  placeholderTextColor="#9AA3AD"
                  onSubmitEditing={()=>loadExploreCategory(exploreCategory)}
                  returnKeyType="search"
                />
                <Pressable onPress={()=>loadExploreCategory(exploreCategory)} accessibilityRole="button" accessibilityLabel="Pesquisar" style={{width:44,height:44,borderRadius:13,backgroundColor:COLORS.white,alignItems:'center',justifyContent:'center',borderWidth:1,borderColor:'#D7DAE0'}}>
                  <Text style={{fontSize:25,color:'#0A66F0'}}>⌕</Text>
                </Pressable>
              </View>
              <Pressable onPress={()=>setTab('Criar')} accessibilityRole="button" accessibilityLabel="Abrir Studio" style={{width:56,alignItems:'center',justifyContent:'center',gap:2}}>
                <Text style={{fontSize:23,color:'#0A66F0',fontWeight:'800'}}>✦</Text>
                <Text style={{fontSize:10,fontWeight:'900',color:'#343942'}}>Studio</Text>
              </Pressable>
            </View>
    
            {exploreTabsVisible ? (
            <ScrollView
              horizontal
              style={{height:52,flexGrow:0,flexShrink:0}}
              contentContainerStyle={{height:50,alignItems:'center',gap:9,paddingHorizontal:14}}
              showsHorizontalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              {['Para ti','Tendências','Publicações','Vídeos','Pessoas'].map(label=>(
                <Pressable
                  key={label}
                  onPress={()=>openCategory(label)}
                  style={[
                    {height:42,paddingHorizontal:19,borderRadius:15,borderWidth:1.5,borderColor:exploreCategory===label?'#0A66F0':'#D7DAE0',backgroundColor:exploreCategory===label?'#0A66F0':COLORS.white,alignItems:'center',justifyContent:'center',flexShrink:0},
                    exploreCategory===label&&{borderColor:'#171717'}
                  ]}
                >
                  <Text style={{fontSize:14,fontWeight:exploreCategory===label?'800':'700',color:exploreCategory===label?'#FFFFFF':'#677283'}}>{label}</Text>
                </Pressable>
              ))}
            </ScrollView>
    
            ) : null}
              </>
            ) : null}
            {categoryDetail && detailHeaderVisible ? (
              <View style={{height:54,paddingHorizontal:16,flexDirection:'row',alignItems:'center',borderBottomWidth:1,borderBottomColor:'#D7DAE0',backgroundColor:COLORS.white}}>
                <Pressable onPress={()=>setCategoryDetail(false)} style={{padding:8,marginRight:8}}><Text style={{fontSize:22,color:'#0A66F0'}}>‹</Text></Pressable>
                <View style={{flex:1}}>
                  <Text style={{fontSize:17,fontWeight:'900',color:'#343942'}}>{exploreCategory}</Text>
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
                  onEndReached={loadMoreExplorePublications}
                  onEndReachedThreshold={0.55}
                  ListFooterComponent={exploreLoadingMore?<ActivityIndicator color={COLORS.primary} style={{paddingVertical:18}}/>:null}
                  data={exploreItems}
                  numColumns={categoryDetail||exploreCategory==='Pessoas'?1:2}
                  keyExtractor={item=>String(item.id||item.user_id)}
                  contentContainerStyle={{paddingHorizontal:12,paddingTop:10,paddingBottom:26,flexGrow:exploreItems.length===0?1:0}}
                  columnWrapperStyle={categoryDetail||exploreCategory==='Pessoas'?undefined:{gap:10}}
                  keyboardShouldPersistTaps="handled"
                  ListHeaderComponent={!categoryDetail && exploreCategory === 'Para ti' ? (
                    <View style={{paddingHorizontal:3,paddingTop:10,paddingBottom:8}}>
                      <View style={{marginBottom:15}}>
                        <Text style={{fontSize:20,fontWeight:'900',letterSpacing:-0.5,color:'#343942'}}>Encontra o teu espaço</Text>
                        <Text style={{fontSize:12,lineHeight:18,color:'#677283',marginTop:4}}>Pessoas, conversas e iniciativas para descobrir e desenvolver na KONECTA.</Text>
                      </View>
                      <View style={{flexDirection:'row',flexWrap:'wrap',justifyContent:'space-between'}}>
                        {[
                          {label:'Pessoas',symbol:'◎',copy:'Descobre membros e novos contactos.',action:()=>openCategory('Pessoas')},
                          {label:'Mensagens',symbol:'◌',copy:'Conversas, grupos e chamadas.',action:()=>{setMessagesReturnTab('Explorar');setTab('Mensagens')}},
                          {label:'Comunidades',symbol:'◉',copy:'Entra em espaços por interesses.',action:()=>setTab('Comunidades')},
                          {label:'Organizações',symbol:'▦',copy:'Instituições, associações e autores.',action:()=>setTab('Organizações')},
                          {label:'Projetos',symbol:'↗',copy:'Encontra equipas e colaborações.',action:()=>setTab('Projetos')},
                          {label:'Ideias',symbol:'✦',copy:'Apresenta propostas e apoia soluções.',action:()=>setTab('Ideias')}
                        ].map(item=>(
                          <Pressable
                            key={item.label}
                            onPress={item.action}
                            accessibilityRole="button"
                            accessibilityLabel={'Abrir '+item.label}
                            style={{width:'48.5%',minHeight:112,marginBottom:10,padding:13,borderRadius:17,borderWidth:1,borderColor:'#E0E8F3',backgroundColor:'#FFFFFF',justifyContent:'space-between'}}
                          >
                            <View style={{width:34,height:34,borderRadius:11,backgroundColor:'#EAF2FF',alignItems:'center',justifyContent:'center'}}>
                              <Text style={{fontSize:21,fontWeight:'900',color:'#0A66F0'}}>{item.symbol}</Text>
                            </View>
                            <View style={{marginTop:10}}>
                              <Text style={{fontSize:14,fontWeight:'900',color:'#343942'}}>{item.label}</Text>
                              <Text style={{fontSize:10,lineHeight:15,color:'#677283',marginTop:3}}>{item.copy}</Text>
                            </View>
                          </Pressable>
                        ))}
                      </View>
                      <View style={{paddingTop:5,paddingBottom:8}}>
                        <Text style={{fontSize:15,fontWeight:'900',color:'#343942'}}>Descobrir conteúdo</Text>
                        <Text style={{fontSize:11,color:'#7E899A',marginTop:3}}>Explora publicações, vídeos e tendências da comunidade.</Text>
                      </View>
                    </View>
                  ) : null}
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
                      style={categoryDetail?{flex:1,marginBottom:14,minWidth:0,padding:12,borderRadius:16,backgroundColor:COLORS.white,borderWidth:1,borderColor:COLORS.line}:exploreCategory==='Pessoas'?{flexDirection:'row',alignItems:'center',padding:12,marginHorizontal:2,marginBottom:10,borderRadius:16,backgroundColor:COLORS.white,borderWidth:1,borderColor:COLORS.line}:{flex:1,marginBottom:14,minWidth:0,marginHorizontal:0}}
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
                        <>
                          <View style={{width:'100%',aspectRatio:categoryDetail?1.2:0.66,backgroundColor:COLORS.primarySoft,overflow:'hidden',position:'relative',borderRadius:14,borderWidth:0,borderColor:'transparent'}}>
                            {item.thumbnail_url||item.image_url?<Image source={{uri:item.thumbnail_url||item.image_url}} style={{width:'100%',height:'100%'}} resizeMode="cover"/>:<View style={{flex:1,alignItems:'center',justifyContent:'center',padding:8,backgroundColor:COLORS.surfaceSoft}}><Text numberOfLines={5} style={{fontSize:11,color:COLORS.navy}}>{item.body||item.title||'Publicação KONECTA'}</Text></View>}
                            {item.isVideo||item.kind==='Vídeo'?<View style={{position:'absolute',right:6,top:6,width:24,height:24,borderRadius:12,backgroundColor:'rgba(0,0,0,0.55)',alignItems:'center',justifyContent:'center'}}><Play size={12} color={COLORS.white} fill={COLORS.white}/></View>:null}
                            {exploreCategory==='Publicações'?<View style={{position:'absolute',left:0,right:0,bottom:0,backgroundColor:'rgba(0,0,0,0.42)',paddingHorizontal:7,paddingVertical:5,flexDirection:'row',justifyContent:'space-between'}}><Text style={{fontSize:10,color:COLORS.white}}>♥ {item.likes_count||0}</Text><Text style={{fontSize:10,color:COLORS.white}}>▢ {item.comments_count||0}</Text></View>:null}
                            {exploreCategory==='Vídeos'?<View style={{position:'absolute',left:0,right:0,bottom:0,paddingHorizontal:7,paddingVertical:7,backgroundColor:'rgba(0,0,0,0.45)'}}><Text numberOfLines={2} style={{fontSize:10,fontWeight:'800',color:COLORS.white}}>{item.caption||item.title||'Vídeo KONECTA'}</Text></View>:null}
                          </View>
                          <Text numberOfLines={2} style={{fontSize:categoryDetail?16:14,fontWeight:'700',color:'#343942',marginTop:8,lineHeight:19}}>{item.caption||item.title||item.body||'Descobrir na KONECTA'}</Text>
                          <View style={{flexDirection:'row',alignItems:'center',marginTop:6,gap:7}}>
                            <View style={{width:22,height:22,borderRadius:11,overflow:'hidden',backgroundColor:'#E6EEFB',alignItems:'center',justifyContent:'center'}}>
                              {item.author?.avatar_url?<Image source={{uri:item.author.avatar_url}} style={{width:22,height:22,borderRadius:11}} resizeMode="cover"/>:<Text style={{fontSize:10,fontWeight:'900',color:COLORS.primary}}>K</Text>}
                            </View>
                            <Text numberOfLines={1} style={{flex:1,fontSize:12,color:'#87909B'}}>{item.author?.name||item.author?.display_name||item.author_name||item.username||'KONECTA'}</Text>
                          </View>
                          {trendDetail&&item.recommendation_reason?<Text style={{fontSize:10,color:COLORS.primary,marginTop:5,fontWeight:'700'}}>{item.recommendation_reason}</Text>:null}
                        </>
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
