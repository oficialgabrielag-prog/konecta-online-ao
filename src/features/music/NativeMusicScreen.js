import React, { useState } from 'react';
import { Text } from '../../components/native/NativeTypography';

export default function NativeMusicScreen({
  state,
  styles,
  COLORS,
  Image,
  ChevronLeft,
  ActivityIndicator,
  FlatList,
  Pressable,
  ScrollView,
  TextInput,
  View,
  Heart,
  Music2,
  Pause,
  Play,
  formatMusicTime,
  setTab,
  loadMusicLibrary,
  toggleMusicFavorite,
  openMusicTrack,
  chooseMusicForPost,
  adjustMusicTrim,
  changeMusicVolume
}) {
  const [compactHeader, setCompactHeader] = useState(false);
  const {
    musicLibraryTab,setMusicLibraryTab,
    musicSearch,setMusicSearch,
    selectedMusicCategory,setSelectedMusicCategory,
    musicCategories,
    activeMusicTrack,
    musicStatus,
    musicPlayer,
    musicLoading,
    musicTracks,
    musicFavorites,
    pickedMusicTrack,
    musicTrimStartMs,
    musicTrimEndMs,
    musicVolume
  } = state;

  const visibleTracks=musicTracks.filter(track=>{
    const query=musicSearch.trim().toLowerCase();
    return (!query||
      (track.title||'').toLowerCase().includes(query)||
      (track.artist||'').toLowerCase().includes(query)||
      (track.album||'').toLowerCase().includes(query)
    )&&
    (selectedMusicCategory==='all'||track.category_id===selectedMusicCategory)&&
    (musicLibraryTab!=='Favoritos'||musicFavorites.includes(track.id));
  }).sort((a,b)=>musicLibraryTab==='Tendências'
    ?new Date(b.published_at||b.created_at||0)-new Date(a.published_at||a.created_at||0)
    :(a.title||'').localeCompare(b.title||''));

  return (
    <View style={styles.musicPage}>
      <View style={styles.musicHeader}>
        <Pressable onPress={()=>setTab('Início')} style={{flexDirection:'row',alignItems:'center',gap:5,paddingVertical:6,paddingRight:8}} accessibilityRole="button" accessibilityLabel="Voltar ao início">
          <ChevronLeft size={21} color={COLORS.primary}/>
          <Text style={styles.refresh}>Voltar</Text>
        </Pressable>
        <Text style={styles.musicTitle}>{compactHeader ? 'Música' : 'Biblioteca de música'}</Text>
        <Pressable onPress={loadMusicLibrary}><Text style={styles.refresh}>Atualizar</Text></Pressable>
      </View>
      <TextInput
        style={styles.musicSearch}
        value={musicSearch}
        onChangeText={setMusicSearch}
        placeholder="Pesquisar música"
        placeholderTextColor={COLORS.muted}
      />
      <Text style={[styles.date,{marginHorizontal:16,marginBottom:8}]}>Descobre, ouve e utiliza faixas na KONECTA.</Text>
      <View style={styles.musicTabs}>
        {['Para ti','Tendências','Favoritos'].map(label=>
          <Pressable key={label} onPress={()=>setMusicLibraryTab(label)} style={styles.musicTab}>
            <Text style={[styles.musicTabText,musicLibraryTab===label&&styles.musicTabTextActive]}>{label}</Text>
            <View style={musicLibraryTab===label?styles.musicTabUnderline:null}/>
          </Pressable>
        )}
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{maxHeight:42,marginBottom:8}}>
        <Pressable onPress={()=>setSelectedMusicCategory('all')} style={[styles.categoryChip,selectedMusicCategory==='all'&&styles.categoryChipActive]}>
          <Text style={[styles.categoryChipText,selectedMusicCategory==='all'&&styles.categoryChipTextActive]}>Todas</Text>
        </Pressable>
        {musicCategories.map(category=>
          <Pressable key={category.id} onPress={()=>setSelectedMusicCategory(category.id)} style={[styles.categoryChip,selectedMusicCategory===category.id&&styles.categoryChipActive]}>
            <Text style={[styles.categoryChipText,selectedMusicCategory===category.id&&styles.categoryChipTextActive]}>{category.name}</Text>
          </Pressable>
        )}
      </ScrollView>
      {activeMusicTrack?
        <View style={styles.musicNow}>
          <Text style={styles.musicNowLabel}>A OUVIR AGORA</Text>
          <Text style={styles.author}>{activeMusicTrack.title}</Text>
          <Text style={styles.date}>{activeMusicTrack.artist||'Artista KONECTA'}</Text>
          <View style={styles.musicPlaybackRow}>
            <Pressable onPress={()=>musicStatus.playing?musicPlayer.pause():musicPlayer.play()} style={styles.musicPlayButton}>
              <View style={{flexDirection:'row',alignItems:'center',gap:6}}>
                {musicStatus.playing?<Pause size={16} color={COLORS.white}/>:<Play size={16} color={COLORS.white}/>}
                <Text style={styles.musicPlayText}>{musicStatus.playing?'Pausar':'Ouvir'}</Text>
              </View>
            </Pressable>
            <Text style={styles.date}>{formatMusicTime((musicStatus.currentTime||0)*1000)} / {formatMusicTime((musicStatus.duration||0)*1000)}</Text>
          </View>
        </View>:null}
      {musicLoading?
        <ActivityIndicator color={COLORS.primary} style={{marginTop:24}}/>:
        <FlatList
          data={visibleTracks}
          keyExtractor={track=>String(track.id)}
          contentContainerStyle={{paddingBottom:20}}
          onScroll={event => setCompactHeader(event.nativeEvent.contentOffset.y > 24)}
          scrollEventThrottle={16}
          ListEmptyComponent={<Text style={styles.empty}>Ainda não há músicas publicadas nesta categoria.</Text>}
          renderItem={({item})=>
            <View style={styles.musicTrackRow}>
              {item.cover_url?<Image source={{uri:item.cover_url}} style={styles.musicCover}/>:<View style={styles.musicCoverPlaceholder}><Music2 size={23} color={COLORS.primary}/></View>}
              <View style={{flex:1,minWidth:0}}>
                <Text style={styles.author} numberOfLines={1}>{item.title}</Text>
                <Text style={styles.date} numberOfLines={1}>{item.artist||'Artista KONECTA'} · {formatMusicTime(item.duration_ms||(item.duration||0)*1000)}</Text>
              </View>
              <Pressable onPress={()=>toggleMusicFavorite(item.id)} style={styles.musicFavoriteButton}>
                <Heart size={18} color={musicFavorites.includes(item.id)?COLORS.danger:COLORS.muted} fill={musicFavorites.includes(item.id)?COLORS.danger:'none'}/>
              </Pressable>
              <Pressable onPress={()=>openMusicTrack(item)} style={styles.musicSmallButton}><Play size={16} color={COLORS.white}/></Pressable>
              <Pressable onPress={()=>chooseMusicForPost(item)} style={styles.musicUseButton}><Text style={styles.musicUseText}>Usar</Text></Pressable>
            </View>
          }
        />
      }
      {pickedMusicTrack?
        <View style={styles.musicEditBox}>
          <Text style={styles.author}>Editar trecho: {pickedMusicTrack.title}</Text>
          <Text style={styles.date}>Início {formatMusicTime(musicTrimStartMs)} · Fim {formatMusicTime(musicTrimEndMs)}</Text>
          <View style={styles.musicAdjustRow}>
            <Text style={styles.musicAdjustLabel}>Início</Text>
            <Pressable style={styles.musicAdjustButton} onPress={()=>adjustMusicTrim('start',-5000)}><Text>− 5s</Text></Pressable>
            <Pressable style={styles.musicAdjustButton} onPress={()=>adjustMusicTrim('start',5000)}><Text>+ 5s</Text></Pressable>
          </View>
          <View style={styles.musicAdjustRow}>
            <Text style={styles.musicAdjustLabel}>Fim</Text>
            <Pressable style={styles.musicAdjustButton} onPress={()=>adjustMusicTrim('end',-5000)}><Text>− 5s</Text></Pressable>
            <Pressable style={styles.musicAdjustButton} onPress={()=>adjustMusicTrim('end',5000)}><Text>+ 5s</Text></Pressable>
          </View>
          <View style={styles.musicAdjustRow}>
            <Text style={styles.musicAdjustLabel}>Volume {Math.round(musicVolume*100)}%</Text>
            <Pressable style={styles.musicAdjustButton} onPress={()=>changeMusicVolume(-0.1)}><Text>−</Text></Pressable>
            <Pressable style={styles.musicAdjustButton} onPress={()=>changeMusicVolume(0.1)}><Text>+</Text></Pressable>
          </View>
          <Pressable style={styles.musicPreviewButton} onPress={()=>openMusicTrack(pickedMusicTrack,{startMs:musicTrimStartMs,endMs:musicTrimEndMs,volume:musicVolume})}>
            <View style={{flexDirection:'row',alignItems:'center',gap:7}}><Play size={16} color={COLORS.white}/><Text style={styles.musicPreviewText}>Ouvir trecho selecionado</Text></View>
          </Pressable>
          <Pressable style={styles.createPublishButton} onPress={()=>setTab('Criar')}>
            <Text style={styles.createPublishText}>Usar esta música na publicação</Text>
          </Pressable>
        </View>:null}
    </View>
  );
}
