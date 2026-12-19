import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Linking, Pressable, ScrollView, Text, View } from 'react-native';

const MEDLINK_URL = 'https://eurzkmedgpulncxemqil.supabase.co';
const MEDLINK_PUBLIC_KEY = 'sb_publishable_LR1k5VJYQT4Lo2Mzay8jpA_gbG9_5Qn';

export default function CrossPlatformRecommendations() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const response = await fetch(MEDLINK_URL + '/rest/v1/rpc/medlink_cross_recommendations', {
          method: 'POST',
          headers: {
            apikey: MEDLINK_PUBLIC_KEY,
            Authorization: 'Bearer ' + MEDLINK_PUBLIC_KEY,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ p_limit: 8 }),
        });
        if (!response.ok) throw new Error('Recommendations unavailable');
        const data = await response.json();
        if (active) setItems(Array.isArray(data) ? data : []);
      } catch (error) {
        console.warn('[KONECTA MEDLINK recommendations]', error?.message || error);
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => { active = false; };
  }, []);

  if (loading && !items.length) return null;
  if (!items.length) return null;

  return (
    <View style={{ paddingTop: 12, paddingBottom: 10, backgroundColor: '#FFFFFF' }}>
      <View style={{ paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 9 }}>
        <View>
          <Text style={{ fontSize: 15, fontWeight: '800', color: '#172B4D' }}>Da comunidade MEDLINK</Text>
          <Text style={{ fontSize: 11, color: '#68778D', marginTop: 2 }}>Publicações autorizadas de outra plataforma</Text>
        </View>
        <View style={{ paddingHorizontal: 9, paddingVertical: 5, borderRadius: 12, backgroundColor: '#EAF3FF' }}>
          <Text style={{ fontSize: 10, fontWeight: '800', color: '#1877F2' }}>MEDLINK</Text>
        </View>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 12, gap: 10 }}>
        {items.map(item => (
          <Pressable key={item.post_id} onPress={() => Linking.openURL(item.origin_url || 'medlink://feed').catch(() => Linking.openURL('medlink://feed'))}
            style={{ width: 258, minHeight: 132, padding: 12, borderRadius: 15, backgroundColor: '#F7FAFF', borderWidth: 1, borderColor: '#DCE8F8', justifyContent: 'space-between' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
              {item.author_avatar_url ? <Image source={{ uri: item.author_avatar_url }} style={{ width: 25, height: 25, borderRadius: 13 }} /> : null}
              <Text numberOfLines={1} style={{ flex: 1, fontSize: 11, fontWeight: '800', color: '#263B59' }}>{item.author_name || 'Membro MEDLINK'}</Text>
              <Text style={{ fontSize: 9, color: '#1877F2', fontWeight: '800' }}>MEDLINK</Text>
            </View>
            <Text numberOfLines={4} style={{ fontSize: 12, lineHeight: 18, color: '#243247', marginTop: 10 }}>{item.content || 'Publicação partilhada no MEDLINK.'}</Text>
            <Text style={{ fontSize: 10, color: '#1877F2', fontWeight: '800', marginTop: 10 }}>Abrir no MEDLINK ›</Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}
