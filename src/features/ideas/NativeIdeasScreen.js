import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Image, Pressable, RefreshControl, TextInput, View } from 'react-native';
import { Lightbulb, Plus, Search, ThumbsUp, MessageCircle, ChevronRight } from 'lucide-react-native';
import { Text } from '../../components/native/NativeTypography';

const PAGE_SIZE = 30;
const BLUE = '#0A66F0';

export default function NativeIdeasScreen({ supabase, userId, setSelectedEntity, setTab }) {
  const [ideas, setIdeas] = useState([]);
  const [profiles, setProfiles] = useState({});
  const [votes, setVotes] = useState({});
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('Todas');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const loadingMoreRef = useRef(false);
  const [hasMore, setHasMore] = useState(true);
  const [composerOpen, setComposerOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [ideaCategory, setIdeaCategory] = useState('Inovação');
  const [saving, setSaving] = useState(false);
  const cursorRef = useRef(null);
  const requestRef = useRef(0);

  const loadIdeas = useCallback(async (reset = false) => {
    if (loadingMoreRef.current && !reset) return;
    const requestId = ++requestRef.current;
    if (reset) {
      cursorRef.current = null;
      setHasMore(true);
      setRefreshing(true);
    } else if (cursorRef.current) {
      loadingMoreRef.current = true;
      setLoadingMore(true);
    } else {
      setLoading(true);
    }
    try {
      let request = supabase.from('ideas')
        .select('id,author_id,title,summary,description,cover_url,category,tags,status,voting_enabled,created_at')
        .eq('visibility', 'public')
        .in('status', ['submitted','under_review','approved','in_progress','implemented'])
        .order('created_at', { ascending: false })
        .limit(PAGE_SIZE);
      if (!reset && cursorRef.current) request = request.lt('created_at', cursorRef.current);
      const { data, error } = await request;
      if (error) throw error;
      if (requestId !== requestRef.current) return;
      const rows = data || [];
      cursorRef.current = rows.length ? rows[rows.length - 1].created_at : cursorRef.current;
      setHasMore(rows.length === PAGE_SIZE);
      const ids = rows.map(row => row.id);
      const authorIds = [...new Set(rows.map(row => row.author_id).filter(Boolean))];
      const [profileResult, voteResult] = await Promise.all([
        authorIds.length
          ? supabase.from('profiles').select('user_id,display_name,username,avatar_url,is_verified').in('user_id', authorIds)
          : Promise.resolve({ data: [], error: null }),
        ids.length
          ? supabase.from('idea_votes').select('idea_id,user_id,vote').in('idea_id', ids)
          : Promise.resolve({ data: [], error: null })
      ]);
      if (requestId !== requestRef.current) return;
      if (profileResult.error) throw profileResult.error;
      if (voteResult.error) throw voteResult.error;
      const nextProfiles = {};
      (profileResult.data || []).forEach(profile => { nextProfiles[profile.user_id] = profile; });
      const nextVotes = {};
      (voteResult.data || []).forEach(vote => {
        if (!nextVotes[vote.idea_id]) nextVotes[vote.idea_id] = { up: 0, down: 0, mine: null };
        if (vote.vote === 'up') nextVotes[vote.idea_id].up += 1;
        if (vote.vote === 'down') nextVotes[vote.idea_id].down += 1;
        if (vote.user_id === userId) nextVotes[vote.idea_id].mine = vote.vote;
      });
      setProfiles(current => ({ ...current, ...nextProfiles }));
      setVotes(current => ({ ...current, ...nextVotes }));
      setIdeas(current => reset ? rows : [...current, ...rows.filter(row => !current.some(item => item.id === row.id))]);
    } catch (error) {
      console.warn('[KONECTA Ideias] erro ao carregar:', error?.message || error);
    } finally {
      if (requestId === requestRef.current) {
        setLoading(false);
        setRefreshing(false);
        loadingMoreRef.current = false;
        setLoadingMore(false);
      }
    }
  }, [supabase, userId]);

  useEffect(() => { loadIdeas(true); }, [loadIdeas]);

  const createIdea = async () => {
    const cleanTitle = title.trim();
    const cleanDescription = description.trim();
    if (!userId) return;
    if (cleanTitle.length < 3 || cleanDescription.length < 10) return;
    setSaving(true);
    const slug = cleanTitle.toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') + '-' + Date.now().toString(36);
    const now = new Date().toISOString();
    const { data, error } = await supabase.from('ideas').insert({
      author_id: userId,
      title: cleanTitle,
      slug,
      summary: cleanDescription.slice(0, 1000),
      description: cleanDescription,
      category: ideaCategory,
      tags: [],
      visibility: 'public',
      status: 'submitted',
      voting_enabled: true,
      created_at: now,
      updated_at: now
    }).select('id').single();
    setSaving(false);
    if (error) {
      console.warn('[KONECTA Ideias] não foi possível criar:', error.message);
      Alert.alert('Nova ideia',error.message||'Não foi possível publicar a ideia.');
      return;
    }
    setTitle('');
    setDescription('');
    setComposerOpen(false);
    if (data?.id) {
      setSelectedEntity({ kind: 'idea', id: data.id, returnTab: 'Ideias' });
      setTab('Detalhes');
    } else {
      loadIdeas(true);
    }
  };

  const categories = ['Todas', 'Inovação', 'Tecnologia', 'Agricultura', 'Educação', 'Saúde', 'Energia', 'Social', 'Negócios'];
  const filtered = ideas.filter(item => {
    const haystack = [item.title, item.summary, item.description, item.category, ...(item.tags || [])].join(' ').toLowerCase();
    return (!query.trim() || haystack.includes(query.trim().toLowerCase())) && (category === 'Todas' || item.category === category);
  });
  const openIdea = item => {
    setSelectedEntity({ kind: 'idea', id: item.id, returnTab: 'Ideias' });
    setTab('Detalhes');
  };

  const renderIdea = ({ item }) => {
    const author = profiles[item.author_id] || {};
    const stats = votes[item.id] || { up: 0, down: 0, mine: null };
    return (
      <Pressable onPress={() => openIdea(item)} style={{ backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E6EEFB', borderRadius: 16, marginBottom: 10, padding: 14, gap: 10 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          {author.avatar_url ? <Image source={{ uri: author.avatar_url }} style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: '#E6EEFB' }} /> : <View style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: '#E6EEFB', alignItems: 'center', justifyContent: 'center' }}><Lightbulb size={18} color={BLUE} /></View>}
          <View style={{ flex: 1 }}>
            <Text style={{ color: '#343942', fontSize: 13, fontWeight: '900' }}>{author.display_name || author.username || 'Membro KONECTA'}</Text>
            <Text style={{ color: '#677283', fontSize: 11, marginTop: 2 }}>{item.category || 'Ideia'} · {item.status || 'Submetida'}</Text>
          </View>
          <ChevronRight size={18} color="#9EA6B3" />
        </View>
        <Text style={{ color: '#343942', fontSize: 18, fontWeight: '900' }}>{item.title}</Text>
        <Text numberOfLines={4} style={{ color: '#555F6D', fontSize: 13, lineHeight: 20 }}>{item.summary || item.description}</Text>
        {item.cover_url ? <Image source={{ uri: item.cover_url }} resizeMode="cover" style={{ width: '100%', height: 168, borderRadius: 13, backgroundColor: '#F1F5FA' }} /> : null}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 18 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}><ThumbsUp size={15} color={stats.mine === 'up' ? BLUE : '#677283'} /><Text style={{ color: '#677283', fontSize: 12 }}>{stats.up} apoios</Text></View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}><MessageCircle size={15} color="#677283" /><Text style={{ color: '#677283', fontSize: 12 }}>Abrir discussão</Text></View>
          <Text style={{ color: BLUE, fontSize: 12, fontWeight: '900', marginLeft: 'auto' }}>Explorar ›</Text>
        </View>
      </Pressable>
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#FFFFFF', paddingHorizontal: 16, paddingTop: 12 }}>
      <Pressable onPress={() => setTab('Explorar')} accessibilityRole="button" accessibilityLabel="Voltar a Explorar" style={{minHeight:38,justifyContent:'center',alignSelf:'flex-start',paddingRight:12,marginBottom:4}}>
        <Text style={{fontSize:12,fontWeight:'800',color:BLUE}}>←  Explorar</Text>
      </Pressable>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
        <View><Text style={{ color: '#343942', fontSize: 25, fontWeight: '900' }}>Ideias</Text><Text style={{ color: '#677283', fontSize: 12, marginTop: 3 }}>Propostas que podem transformar Angola.</Text></View>
        <Pressable onPress={() => setComposerOpen(value => !value)} style={{ minHeight: 48, borderRadius: 14, paddingHorizontal: 14, backgroundColor: BLUE, flexDirection: 'row', alignItems: 'center', gap: 7 }}>
          <Plus size={17} color="#FFFFFF" /><Text style={{ color: '#FFFFFF', fontSize: 12, fontWeight: '900' }}>Nova ideia</Text>
        </Pressable>
      </View>
      {composerOpen ? <View style={{ padding: 13, borderRadius: 15, backgroundColor: '#F2F6FD', borderWidth: 1, borderColor: '#C4D8F6', marginBottom: 13, gap: 9 }}>
        <TextInput value={title} onChangeText={setTitle} placeholder="Título da ideia (mínimo 3 caracteres)" placeholderTextColor="#7E899A" style={{ borderWidth: 1, borderColor: '#D7DAE0', backgroundColor: '#FFFFFF', borderRadius: 10, padding: 12, color: '#343942' }} />
        <TextInput value={description} onChangeText={setDescription} placeholder="Explica a proposta (mínimo 10 caracteres)" placeholderTextColor="#7E899A" multiline style={{ minHeight: 86, textAlignVertical: 'top', borderWidth: 1, borderColor: '#D7DAE0', backgroundColor: '#FFFFFF', borderRadius: 10, padding: 12, color: '#343942' }} />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 7 }}>
          {categories.filter(value => value !== 'Todas').map(value => <Pressable key={value} onPress={() => setIdeaCategory(value)} style={{ borderRadius: 20, paddingHorizontal: 10, paddingVertical: 7, backgroundColor: ideaCategory === value ? BLUE : '#FFFFFF', borderWidth: 1, borderColor: ideaCategory === value ? BLUE : '#D7DAE0' }}><Text style={{ color: ideaCategory === value ? '#FFFFFF' : '#53657C', fontSize: 11, fontWeight: '800' }}>{value}</Text></Pressable>)}
        </View>
        <Pressable disabled={saving || title.trim().length < 3 || description.trim().length < 10} onPress={createIdea} style={{ minHeight: 44, borderRadius: 11, backgroundColor: saving || title.trim().length < 3 || description.trim().length < 10 ? '#93B8ED' : BLUE, alignItems: 'center', justifyContent: 'center' }}>
          {saving ? <ActivityIndicator color="#FFFFFF" /> : <Text style={{ color: '#FFFFFF', fontWeight: '900', fontSize: 13 }}>Publicar ideia</Text>}
        </Pressable>
      </View> : null}
      <View style={{ minHeight: 48, borderRadius: 14, borderWidth: 1, borderColor: '#DFE7F1', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, marginBottom: 9 }}>
        <Search size={18} color="#677283" />
        <TextInput value={query} onChangeText={setQuery} placeholder="Pesquisar ideias, temas e categorias" placeholderTextColor="#7E899A" style={{ flex: 1, padding: 9, color: '#343942', fontSize: 13 }} />
      </View>
      <FlatList
        data={filtered}
        keyExtractor={item => String(item.id)}
        renderItem={renderIdea}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 35, flexGrow: 1 }}
        onEndReached={() => { if (hasMore && !loading && !loadingMore) loadIdeas(false); }}
        onEndReachedThreshold={0.45}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => loadIdeas(true)} tintColor={BLUE} />}
        ListEmptyComponent={loading ? null : <View style={{ alignItems: 'center', paddingVertical: 45 }}><Lightbulb size={34} color={BLUE} /><Text style={{ color: '#53657C', marginTop: 9, fontSize: 13 }}>Ainda não existem ideias públicas. Sê o primeiro a partilhar uma.</Text></View>}
        ListFooterComponent={loadingMore ? <ActivityIndicator color={BLUE} style={{ paddingVertical: 18 }} /> : null}
      />
      {loading && !refreshing ? <ActivityIndicator color={BLUE} style={{ position: 'absolute', top: 76, right: 20 }} /> : null}
    </View>
  );
}
