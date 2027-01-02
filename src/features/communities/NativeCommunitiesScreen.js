import React, { useRef, useState } from 'react';
import { ActivityIndicator, FlatList, Image, Pressable, ScrollView, TextInput, View } from 'react-native';
import { Bell, ChevronRight, Menu, MessageCircle, Plus, Search, Users } from 'lucide-react-native';
import { Text } from '../../components/native/NativeTypography';

const KONECTA_MARK_URI = 'https://res.cloudinary.com/r1m5euoh/image/upload/v1798910959/file_00000000aa5c91f482f475819cbd9f20.png';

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

  const userId = session?.user?.id;
  const searchInputRef = useRef(null);
  const [filtersVisible, setFiltersVisible] = useState(true);
  const visibleCommunities = communities
    .filter(item => {
      const query = communitySearch.trim().toLowerCase();
      const matches = !query ||
        String(item.name || '').toLowerCase().includes(query) ||
        String(item.description || '').toLowerCase().includes(query);
      return matches && (
        communityFilter !== 'As minhas' ||
        item.joined ||
        item.owner_id === userId
      );
    })
    .sort((a, b) => communityFilter === 'Populares'
      ? (Number(b.member_count) || 0) - (Number(a.member_count) || 0)
      : 0);

  const blue = COLORS?.primary || '#0A66F0';
  const communityInitials = (name) => String(name || 'Comunidade').trim().split(/\s+/).slice(0,2).map(part => part[0]?.toUpperCase() || '').join('');
  const ink = COLORS?.text || '#111827';
  const muted = COLORS?.muted || '#64748B';

  return (
    <View style={[styles.page, { flex: 1, backgroundColor: COLORS.surface, paddingHorizontal: 16, paddingTop: 12 }]}>
      <Pressable onPress={() => setTab('Explorar')} accessibilityRole="button" accessibilityLabel="Voltar a Explorar" style={{minHeight:38,justifyContent:'center',alignSelf:'flex-start',paddingRight:12,marginBottom:7}}>
        <Text style={{fontSize:12,fontWeight:'800',color:blue}}>←  Explorar</Text>
      </Pressable>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 11, flex: 1 }}>
          <Image source={{ uri: KONECTA_MARK_URI }} resizeMode="contain" style={{ width: 76, height: 52 }} accessibilityLabel="Símbolo K oficial da KONECTA" />
          <View style={{ flex: 1 }}>
            <Text style={{ color: ink, fontSize: 26, lineHeight: 29, fontWeight: '900', letterSpacing: -0.8 }}>Comunidades</Text>
            <Text style={{ color: muted, fontSize: 12, fontWeight: '600', marginTop: 2 }}>Pessoas, ideias e iniciativas</Text>
          </View>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
          <Pressable onPress={() => searchInputRef.current?.focus()} accessibilityRole="button" accessibilityLabel="Pesquisar comunidades" style={{ width: 38, height: 42, alignItems: 'center', justifyContent: 'center' }}>
            <Search size={22} color={blue} />
          </Pressable>
          <Pressable onPress={() => setTab('Notificações')} accessibilityRole="button" accessibilityLabel="Notificações" style={{ width: 38, height: 42, alignItems: 'center', justifyContent: 'center' }}>
            <Bell size={21} color={blue} />
          </Pressable>
          <Pressable onPress={() => setTab('Mensagens')} accessibilityRole="button" accessibilityLabel="Mensagens" style={{ width: 38, height: 42, alignItems: 'center', justifyContent: 'center' }}>
            <MessageCircle size={20} color={blue} />
          </Pressable>
          <Pressable onPress={() => setFiltersVisible(value => !value)} accessibilityRole="button" accessibilityLabel={filtersVisible ? 'Ocultar filtros' : 'Mostrar filtros'} style={{ width: 38, height: 42, alignItems: 'center', justifyContent: 'center' }}>
            <Menu size={23} color="#111827" />
          </Pressable>
        </View>
      </View>

      <Pressable
        onPress={() => setShowCreateCommunity(value => !value)}
        accessibilityRole="button"
        style={{ minHeight: 52, borderRadius: 18, backgroundColor: blue, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 9, marginBottom: 14, shadowColor: blue, shadowOpacity: 0.16, shadowRadius: 8, shadowOffset: { width: 0, height: 4 }, elevation: 3 }}
      >
        <Plus size={21} color="#FFFFFF" strokeWidth={2.5} />
        <Text style={{ color: COLORS.white, fontSize: 16, fontWeight: '900' }}>{showCreateCommunity ? 'Fechar criação' : 'Criar comunidade'}</Text>
      </Pressable>

      {showCreateCommunity ? (
        <View style={{ padding: 14, borderRadius: 18, backgroundColor: COLORS.surfaceBlue, borderWidth: 1, borderColor: COLORS.border, marginBottom: 14, gap: 10 }}>
          <Text style={{ color: ink, fontSize: 16, fontWeight: '900' }}>Nova comunidade</Text>
          <TextInput
            style={{ minHeight: 46, borderRadius: 13, backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border, paddingHorizontal: 13, color: ink, fontSize: 14 }}
            value={communityName}
            onChangeText={setCommunityName}
            placeholder="Nome da comunidade"
            placeholderTextColor={muted}
          />
          <TextInput
            style={{ minHeight: 76, borderRadius: 13, backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border, paddingHorizontal: 13, paddingVertical: 11, color: ink, fontSize: 14, textAlignVertical: 'top' }}
            value={communityDescription}
            onChangeText={setCommunityDescription}
            placeholder="Descrição da comunidade"
            placeholderTextColor={muted}
            multiline
          />
          <Action
            title={communityBusy ? 'A criar…' : 'Publicar comunidade'}
            onPress={createCommunity}
            disabled={communityBusy || !communityName.trim() || !communityDescription.trim()}
          />
        </View>
      ) : null}

      <View style={{ height: 50, borderRadius: 16, backgroundColor: COLORS.surfaceSoft, borderWidth: 1, borderColor: COLORS.border, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, marginBottom: 13 }}>
        <Search size={20} color="#6685A8" />
        <TextInput
          ref={searchInputRef}
          style={{ flex: 1, color: ink, fontSize: 15, paddingVertical: 0, paddingHorizontal: 10 }}
          value={communitySearch}
          onChangeText={setCommunitySearch}
          placeholder="Pesquisar comunidades"
          placeholderTextColor="#7D91A9"
          returnKeyType="search"
        />
      </View>

      {filtersVisible ? <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingBottom: 13, alignItems: 'center' }}>
        {['Todas', 'As minhas', 'Populares'].map(filter => {
          const active = communityFilter === filter;
          return (
            <Pressable
              key={filter}
              onPress={() => setCommunityFilter(filter)}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              style={{ minHeight: 40, minWidth: filter === 'As minhas' ? 116 : 94, paddingHorizontal: 17, borderRadius: 22, backgroundColor: active ? blue : '#FFFFFF', borderWidth: active ? 0 : 1, borderColor: '#E2E8F0', alignItems: 'center', justifyContent: 'center' }}
            >
              <Text style={{ color: active ? '#FFFFFF' : ink, fontSize: 14, fontWeight: active ? '900' : '700' }}>{filter}</Text>
            </Pressable>
          );
        })}
        <Pressable onPress={loadCommunities} accessibilityRole="button" style={{ paddingHorizontal: 10, minHeight: 38, justifyContent: 'center' }}>
          <Text style={{ color: blue, fontSize: 12, fontWeight: '800' }}>Atualizar</Text>
        </Pressable>
      </ScrollView> : null}

      {communitiesLoading ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator color={blue} size="large" />
        </View>
      ) : (
        <FlatList
          data={visibleCommunities}
          keyExtractor={community => String(community.id)}
          contentContainerStyle={{ paddingBottom: 28, flexGrow: 1 }}
          ItemSeparatorComponent={() => <View style={{ height: 1, backgroundColor: '#E8EDF3' }} />}
          ListEmptyComponent={
            <View style={{ alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24, paddingVertical: 42 }}>
              <View style={{ width: 62, height: 62, borderRadius: 20, backgroundColor: COLORS.primarySoft, alignItems: 'center', justifyContent: 'center', marginBottom: 13 }}>
                <Users size={29} color={blue} />
              </View>
              <Text style={{ color: ink, fontSize: 16, fontWeight: '900', textAlign: 'center' }}>Ainda não há comunidades para mostrar</Text>
              <Text style={{ color: muted, fontSize: 13, textAlign: 'center', marginTop: 6, lineHeight: 19 }}>Cria uma comunidade ou experimenta outra pesquisa.</Text>
            </View>
          }
          renderItem={({ item }) => {
            const mine = item.owner_id === userId;
            return (
              <View style={{ minHeight: 112, flexDirection: 'row', alignItems: 'center', padding: 12, marginBottom: 10, gap: 12, borderRadius: 18, backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border }}>
                <Pressable
                  onPress={() => {
                    setSelectedEntity({ kind: 'community', id: item.id, returnTab: 'Comunidades' });
                    setTab('Detalhes');
                  }}
                  accessibilityRole="button"
                  accessibilityLabel={'Abrir comunidade ' + (item.name || 'KONECTA')}
                  style={{ flex: 1, minWidth: 0, minHeight: 82, flexDirection: 'row', alignItems: 'center', gap: 10 }}
                >
                  <View style={{ width: 76, height: 76, borderRadius: 38, borderWidth: 3, borderColor: '#0866FF', backgroundColor: COLORS.surface, alignItems: 'center', justifyContent: 'center', padding: 3, shadowColor: '#0866FF', shadowOpacity: 0.14, shadowRadius: 7, shadowOffset: { width: 0, height: 3 }, elevation: 2 }}>
                    <View style={{ width: '100%', height: '100%', borderRadius: 34, overflow: 'hidden', backgroundColor: '#EAF2FF', alignItems: 'center', justifyContent: 'center' }}>
                      {item.avatar_url ? <Image source={{ uri: item.avatar_url }} resizeMode="cover" style={{ width: '100%', height: '100%' }} /> : <Text style={{ color: blue, fontSize: 25, fontWeight: '900' }}>{communityInitials(item.name)}</Text>}
                    </View>
                  </View>
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      <Text numberOfLines={1} style={{ color: '#101828', fontSize: 16, fontWeight: '900', flexShrink: 1 }}>{item.name || 'Comunidade KONECTA'}</Text>
                      {mine ? <View style={{ backgroundColor: '#E7F0FF', borderRadius: 10, paddingHorizontal: 7, paddingVertical: 3 }}><Text style={{ color: blue, fontSize: 10, fontWeight: '900' }}>Sua</Text></View> : null}
                    </View>
                    <Text numberOfLines={2} style={{ color: '#65758B', fontSize: 12, marginTop: 3 }}>{item.description || 'Comunidade KONECTA'} </Text>\n                    <Text style={{ color: '#65758B', fontSize: 11, marginTop: 3 }}>{Number(item.member_count) || 0} membros</Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3, marginTop: 5 }}>
                      <Text style={{ color: blue, fontSize: 11, fontWeight: '900' }}>Abrir comunidade</Text>
                      <ChevronRight size={13} color={blue} />
                    </View>
                  </View>
                </Pressable>
                <Pressable
                  onPress={() => {
                    setSelectedEntity({ kind: 'community', id: item.id, returnTab: 'Comunidades' });
                    setTab('Comunidade Viva');
                  }}
                  accessibilityRole="button"
                  accessibilityLabel={'Abrir Comunidade Viva em ' + (item.name || 'KONECTA')}
                  style={{ width: 80, minHeight: 60, borderRadius: 14, backgroundColor: blue, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 7, gap: 3, shadowOpacity: 0, elevation: 0 }}
                >
                  <Users size={16} color="#FFFFFF" />
                  <Text style={{ color: COLORS.white, fontSize: 12, fontWeight: '900' }}>Viva</Text>
                  <Text style={{ color: '#EAF3FF', fontSize: 9, fontWeight: '800' }}>7 áreas</Text>
                </Pressable>
              </View>
            );
          }}
        />
      )}
    </View>
  );
}
