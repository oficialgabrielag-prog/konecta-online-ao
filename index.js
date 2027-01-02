import { installCrashAlert } from './crashAlert';
installCrashAlert();

import { registerRootComponent } from 'expo';
import React, { useEffect, useState } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Image, ScrollView, StatusBar, Text, View } from 'react-native';

const KONECTA_LAUNCH_SCREEN_URL =
  'https://res.cloudinary.com/r1m5euoh/image/upload/v1798910959/file_00000000aa5c91f482f475819cbd9f20.png';

function StartupSplashScreen() {
  return (
    <View style={{ flex: 1, backgroundColor: '#FFFFFF' }}>
      <StatusBar hidden />
      <Image
        source={{ uri: KONECTA_LAUNCH_SCREEN_URL }}
        resizeMode="contain"
        style={{ width: '100%', height: '100%' }}
        accessible
        accessibilityLabel="Imagem oficial completa da KONECTA"
      />
    </View>
  );
}

function StartupFailureScreen({ error }) {
  return (
    <View style={{ flex: 1, backgroundColor: '#F4F7FB', justifyContent: 'center', padding: 24 }}>
      <Text style={{ color: '#102D57', fontSize: 25, fontWeight: '900', textAlign: 'center' }}>KONECTA</Text>
      <Text style={{ color: '#102D57', fontSize: 17, fontWeight: '800', marginTop: 18, textAlign: 'center' }}>
        A aplicação encontrou um erro ao carregar os módulos.
      </Text>
      <Text selectable style={{ color: '#B42318', fontSize: 13, marginTop: 14 }}>
        {error?.message || 'Erro desconhecido no arranque.'}
      </Text>
      <ScrollView style={{ maxHeight: 260, marginTop: 12, backgroundColor: '#FFFFFF', borderRadius: 10 }} contentContainerStyle={{ padding: 12 }}>
        <Text selectable style={{ color: '#344054', fontSize: 10, fontFamily: 'monospace' }}>
          {error?.stack || ''}
        </Text>
      </ScrollView>
    </View>
  );
}

function Root() {
  const [AppComponent, setAppComponent] = useState(null);
  const [startupError, setStartupError] = useState(null);


  useEffect(() => {
    try {
      const AppModule = require('./src/app/NativeApp');
      const LoadedApp = AppModule.default || AppModule;
      if (typeof LoadedApp !== 'function') {
        throw new Error('O módulo principal não exportou um componente React.');
      }
      setAppComponent(() => LoadedApp);
    } catch (error) {
      const safeError = error instanceof Error ? error : new Error(String(error));
      console.error('[KONECTA StartupFailure]', safeError.message, safeError.stack);
      setStartupError(safeError);
    }
  }, []);

  return (
    <SafeAreaProvider>
      {AppComponent ? <AppComponent /> : startupError ? <StartupFailureScreen error={startupError} /> : <StartupSplashScreen />}
    </SafeAreaProvider>
  );
}

registerRootComponent(Root);
