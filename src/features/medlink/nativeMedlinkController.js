export function createMedlinkController({ Linking, MEDLINK_APK_URL, Alert }) {
  const openMedlinkApp = () => {
    Linking.openURL('medlink://').catch(() => Linking.openURL(MEDLINK_APK_URL).catch(() => Alert.alert('MEDLINK', 'Não foi possível abrir o aplicativo nem iniciar o download.')));
  };

  return { openMedlinkApp };
}
