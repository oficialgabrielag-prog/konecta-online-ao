import React from 'react';
import { Text } from '../../components/native/NativeTypography';

export default function NativeStoriesScreen({
  state,
  styles,
  COLORS,
  Image,
  VerifiedBadge,
  ChevronLeft,
  Action,
  ActivityIndicator,
  FlatList,
  Pressable,
  ScrollView,
  TextInput,
  View,
  setTab,
  chooseStoryPhoto,
  publishStory,
  loadStories,
  openStory,
  openPublicProfile,
  loadMusicLibrary
}) {
  const {
    selectedStory,
    storyMedia,
    storyCaption,
    setStoryCaption,
    storyMusicTrack,
    setStoryMusicTrack,
    storyMusicPickerOpen,
    setStoryMusicPickerOpen,
    storiesLoading,
    stories,
    storyBusy,
    musicTracks
  }=state;

  return (
    <View style={[styles.page,selectedStory&&{padding:0,paddingTop:0}]}>
      {selectedStory?null:<>
        <Text style={styles.sectionTitle}>Histórias</Text>
        <View style={styles.createCommunityBox}>
          <View style={{flexDirection:'row',alignItems:'center',gap:9,marginBottom:12}}>
            <Pressable onPress={()=>setTab('Início')} accessibilityRole="button" accessibilityLabel="Voltar" style={{width:38,height:38,borderRadius:19,backgroundColor:COLORS.primarySoft,alignItems:'center',justifyContent:'center'}}>
              <ChevronLeft size={21} color={COLORS.primary}/>
            </Pressable>
            <Text style={styles.commentsTitle}>Publicar história</Text>
          </View>
          <Pressable style={styles.storyPicker} onPress={chooseStoryPhoto}>
            {storyMedia?<Image source={{uri:storyMedia.uri}} style={{width:'100%',height:250,borderRadius:12}} resizeMode="cover"/>:<Text style={styles.refresh}>＋ Escolher fotografia</Text>}
          </Pressable>
          <TextInput style={styles.input} value={storyCaption} onChangeText={setStoryCaption} placeholder="Escreve uma legenda…" placeholderTextColor={COLORS.muted}/>
          <Pressable onPress={async()=>{
            if(!musicTracks.length)await loadMusicLibrary();
            setStoryMusicPickerOpen(value=>!value);
          }} style={{padding:12,borderRadius:10,backgroundColor:COLORS.primarySoft,marginBottom:8}}>
            <Text style={{color:COLORS.primaryDark,fontWeight:'800'}}>{storyMusicTrack?'♫ '+storyMusicTrack.title+' · Alterar música':'♫ Adicionar música ao story'}</Text>
          </Pressable>
          {storyMusicPickerOpen?
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{maxHeight:58,marginBottom:8}} contentContainerStyle={{gap:8}}>
              {musicTracks.map(track=>
                <Pressable key={track.id} onPress={()=>{setStoryMusicTrack(track);setStoryMusicPickerOpen(false);}} style={{padding:10,borderRadius:10,backgroundColor:storyMusicTrack?.id===track.id?COLORS.primary:COLORS.primarySoft}}>
                  <Text numberOfLines={1} style={{fontSize:11,fontWeight:'800',color:storyMusicTrack?.id===track.id?COLORS.white:COLORS.primaryDark}}>{track.title}</Text>
                </Pressable>
              )}
            </ScrollView>:null}
          <Action title={storyBusy?'A publicar…':'Publicar por 24 horas'} onPress={publishStory} disabled={storyBusy||!storyMedia}/>
        </View>
        <View style={styles.feedHeader}>
          <Text style={styles.commentsTitle}>Stories recentes</Text>
          <Pressable onPress={loadStories}><Text style={styles.refresh}>Atualizar</Text></Pressable>
        </View>
        {storiesLoading?<ActivityIndicator color={COLORS.navy} style={{marginTop:20}}/>:
          <FlatList
            data={stories}
            keyExtractor={item=>String(item.id)}
            contentContainerStyle={{paddingBottom:24}}
            ListEmptyComponent={<Text style={styles.empty}>Ainda não há histórias ativas.</Text>}
            renderItem={({item})=>
              <Pressable style={styles.storyRow} onPress={()=>openStory(item)}>
                <Image source={{uri:item.photo_url}} style={styles.storyThumb}/>
                <View style={{flex:1}}>
                  <Pressable onPress={()=>openPublicProfile(item.author_id)} style={{flexDirection:'row',alignItems:'center',gap:5,alignSelf:'flex-start'}}>
                    <Text style={styles.author}>{item.author?.display_name||item.author?.username||'Membro KONECTA'}</Text>
                    {item.author?.is_verified===true?<VerifiedBadge size={14}/>:null}
                  </Pressable>
                  <Text style={styles.date}>{item.caption||'Ver história'}</Text>
                </View>
                <Text style={styles.refresh}>Ver ›</Text>
              </Pressable>
            }
          />
        }
      </>}
    </View>
  );
}
