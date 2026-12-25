import React from 'react';
import { ActivityIndicator, FlatList, Pressable, ScrollView, TextInput, View } from 'react-native';
import { Text } from '../../components/native/NativeTypography';

export default function NativeCommunitiesScreen({
  state,
  styles,
  COLORS,
  Action,
  loadCommunities,
  createCommunity,
  setSelectedEntity,
  setTab
}) {
  const {
    communities,
    communitiesLoading,
    communitySearch,
    setCommunitySearch,
    communityFilter,
    setCommunityFilter,
    communityName,
    setCommunityName,
    communityDescription,
    setCommunityDescription,
    communityBusy,
    showCreateCommunity,
    setShowCreateCommunity,
    session
  } = state;

  const visibleCommunities = communities
    .filter(item => {
      const query = communitySearch.trim().toLowerCase();
      const matches = !query ||
        String(item.name || '').toLowerCase().includes(query) ||
        String(item.description || '').toLowerCase().includes(query);
      return matches && (
        communityFilter !== 'As minhas' ||
        item.joined ||
        item.owner_id === session?.user?.id
      );
    })
    .sort((a, b) => communityFilter === 'Populares'
      ? (b.member_count || 0) - (a.member_count || 0)
      : 0);

  return (
    <View style={styles.page}>
      <Text style={styles.sectionTitle}>Comunidades KONECTA</Text>
      <Action
        title={showCreateCommunity ? 'Fechar formulário' : 'Criar comunidade'}
        secondary
        onPress={() => setShowCreateCommunity(value => !value)}
      />
      {showCreateCommunity ?
        <View style={styles.createCommunityBox}>
          <Text style={styles.commentsTitle}>Nova comunidade</Text>
          <TextInput
            style={styles.input}
            value={communityName}
            onChangeText={setCommunityName}
            placeholder="Nome da comunidade"
            placeholderTextColor={COLORS.muted}
          />
          <TextInput
            style={[styles.input, styles.communityDescription]}
            value={communityDescription}
            onChangeText={setCommunityDescription}
            placeholder="Descrição da comunidade"
            placeholderTextColor={COLORS.muted}
            multiline
          />
          <Action
            title={communityBusy ? 'A criar…' : 'Publicar comunidade'}
            onPress={createCommunity}
            disabled={communityBusy || !communityName.trim() || !communityDescription.trim()}
          />
        </View> : null}
      <View style={styles.feedHeader}>
        <Text style={styles.commentsTitle}>Descobrir comunidades</Text>
        <Pressable onPress={loadCommunities}>
          <Text style={styles.refresh}>Atualizar</Text>
        </Pressable>
      </View>
      <TextInput
        style={styles.input}
        value={communitySearch}
        onChangeText={setCommunitySearch}
        placeholder="Pesquisar comunidades"
        placeholderTextColor={COLORS.muted}
      />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:8,paddingBottom:10}}>
        {['Todas','As minhas','Populares'].map(filter =>
          <Pressable
            key={filter}
            onPress={() => setCommunityFilter(filter)}
            style={[styles.chatFilter, communityFilter === filter && styles.chatFilterActive]}
          >
            <Text style={[styles.chatFilterText, communityFilter === filter && {color:COLORS.white}]}>
              {filter}
            </Text>
          </Pressable>
        )}
      </ScrollView>
      {communitiesLoading ?
        <ActivityIndicator color={COLORS.navy} style={{marginTop:20}}/> :
        <FlatList
          data={visibleCommunities}
          keyExtractor={community => String(community.id)}
          contentContainerStyle={{paddingBottom:24}}
          ListEmptyComponent={<Text style={styles.empty}>Não foram encontradas comunidades.</Text>}
          renderItem={({item}) =>
            <Pressable
              onPress={() => {
                setSelectedEntity({kind:'community',id:item.id,returnTab:'Comunidades'});
                setTab('Detalhes');
              }}
              style={styles.communityCard}
            >
              <Text style={styles.bookTitle}>{item.name}</Text>
              <Text style={styles.bookSynopsis}>{item.description || 'Comunidade KONECTA'}</Text>
              <View style={styles.feedHeader}>
                <Text style={styles.date}>{item.member_count} membros</Text>
                <Text style={styles.refresh}>{item.joined ? 'Já és membro · Abrir ›' : 'Ver comunidade ›'}</Text>
              </View>
            </Pressable>
          }
        />
      }
    </View>
  );
}
