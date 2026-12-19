import React from 'react';
import { Alert, Linking, Pressable, Text, View } from 'react-native';
import KonectaIcon from './NativeIcon';

const MEDLINK_APP_URL = 'medlink://feed';
const MEDLINK_RELEASES_URL = 'https://github.com/oficialgabrielag-prog/Desenvolvedores/releases/latest';

export default function MedlinkShortcut() {
  const openMedlink = async () => {
    try {
      await Linking.openURL(MEDLINK_APP_URL);
    } catch (_) {
      try {
        await Linking.openURL(MEDLINK_RELEASES_URL);
      } catch (_) {
        Alert.alert('MEDLINK', 'Não foi possível abrir a aplicação nem a página de instalação.');
      }
    }
  };

  return (
    <View style={{ marginHorizontal: 13, marginTop: 10, marginBottom: 7, padding: 13, borderRadius: 16, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#D9E8FB', flexDirection: 'row', alignItems: 'center', gap: 11 }}>
      <View style={{ width: 45, height: 45, borderRadius: 14, backgroundColor: '#EAF3FF', alignItems: 'center', justifyContent: 'center' }}>
        <KonectaIcon name="heart" size={24} color="#1877F2" />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 14, fontWeight: '900', color: '#17345B' }}>MEDLINK</Text>
        <Text style={{ fontSize: 11, color: '#64748B', marginTop: 2 }}>Saúde mais perto de si</Text>
        <Text style={{ fontSize: 10, color: '#7A8798', marginTop: 3 }}>Comunidade, profissionais e serviços de saúde.</Text>
      </View>
      <Pressable onPress={openMedlink} accessibilityRole="button" style={{ minHeight: 42, paddingHorizontal: 12, borderRadius: 11, backgroundColor: '#1877F2', alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ fontSize: 10, fontWeight: '900', color: '#FFFFFF' }}>Entrar / Instalar</Text>
      </Pressable>
    </View>
  );
}
