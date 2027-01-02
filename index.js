import AsyncStorage from '@react-native-async-storage/async-storage';
import { installCrashAlert, KONECTA_LAST_CRASH_KEY } from './crashAlert';
installCrashAlert();

import { registerRootComponent } from 'expo';
import React, { useEffect, useState } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ImageBackground, ScrollView, StatusBar, Text, View } from 'react-native';

const KONECTA_LAUNCH_SCREEN_URL =
  'https://res.cloudinary.com/r1m5euoh/image/upload/v1798910959/file_00000000aa5c91f482f475819cbd9f20.png';

function StartupSplashScreen() {
  return (
    <View style={{ flex: 1, backgroundColor: '#FFFFFF' }}>
      <StatusBar hidden />
      <ImageBackground
        source={{ uri: KONECTA_LAUNCH_SCREEN_URL }}
        resizeMode="contain"
        style={{ flex: 1, width: '100%', height: '100%' }}
        imageStyle={{ width: '100%', height: '100%' }}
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
  const [previousCrash, setPreviousCrash] = useState(null);

  // Mount Expo's root first, then evaluate the large application module.
  // This makes early dependency errors reportable on-screen instead of
  // preventing the native root view from being registered.
  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(KONECTA_LAST_CRASH_KEY).then(raw => {
      if (!active || !raw) return;
      try { setPreviousCrash(JSON.parse(raw)); } catch { setPreviousCrash({ message: raw }); }
    }).catch(() => {});
    return () => { active = false; };
  }, []);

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
      {previousCrash ? (
        <View style={{ flex: 1, backgroundColor: '#F4F7FB', justifyContent: 'center', padding: 24 }}>
          <Text style={{ color: '#102D57', fontSize: 25, fontWeight: '900', textAlign: 'center' }}>KONECTA</Text>
          <Text style={{ color: '#102D57', fontSize: 18, fontWeight: '800', marginTop: 18, textAlign: 'center' }}>Foi detetado um erro na abertura anterior.</Text>
          <Text selectable style={{ color: '#B42318', fontSize: 13, marginTop: 14 }}>{previousCrash.message || 'Erro sem mensagem.'}</Text>
          <Text selectable style={{ color: '#667085', fontSize: 11, marginTop: 8 }}>{previousCrash.timestamp || ''}</Text>
          <ScrollView style={{ maxHeight: 220, marginTop: 12, backgroundColor: '#FFFFFF', borderRadius: 10 }} contentContainerStyle={{ padding: 12 }}>
            <Text selectable style={{ color: '#344054', fontSize: 10, fontFamily: 'monospace' }}>{previousCrash.stack || ''}</Text>
          </ScrollView>
          <Text onPress={() => { AsyncStorage.removeItem(KONECTA_LAST_CRASH_KEY).catch(() => {}); setPreviousCrash(null); }} style={{ color: '#FFFFFF', backgroundColor: '#174A85', textAlign: 'center', padding: 14, borderRadius: 10, marginTop: 18, overflow: 'hidden', fontWeight: '800' }}>Continuar para a KONECTA</Text>
        </View>
      ) : AppComponent ? <AppComponent /> : startupError ? <StartupFailureScreen error={startupError} /> : <StartupSplashScreen />}
    </SafeAreaProvider>
  );
}

registerRootComponent(Root);
