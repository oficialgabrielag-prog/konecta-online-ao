import { installCrashAlert } from './crashAlert';
installCrashAlert();

import { registerRootComponent } from 'expo';
import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ScrollView, Text, View } from 'react-native';

// Load the main application behind a guard. A module-evaluation error in a
// native dependency must be visible instead of terminating before React mounts.
let App = null;
let startupFailure = null;
try {
  const AppModule = require('./App');
  App = AppModule.default || AppModule;
  if (!App) throw new Error('O módulo principal não exportou um componente.');
} catch (error) {
  startupFailure = error instanceof Error ? error : new Error(String(error));
  console.error('[KONECTA StartupFailure]', startupFailure.message, startupFailure.stack);
}

function StartupFailureScreen() {
  return (
    <View style={{ flex: 1, backgroundColor: '#F4F7FB', justifyContent: 'center', padding: 24 }}>
      <Text style={{ color: '#102D57', fontSize: 25, fontWeight: '900', textAlign: 'center' }}>KONECTA</Text>
      <Text style={{ color: '#102D57', fontSize: 17, fontWeight: '800', marginTop: 18, textAlign: 'center' }}>
        A aplicação encontrou um erro ao carregar os módulos.
      </Text>
      <Text selectable style={{ color: '#B42318', fontSize: 13, marginTop: 14 }}>
        {startupFailure?.message || 'Erro desconhecido no arranque.'}
      </Text>
      <ScrollView style={{ maxHeight: 260, marginTop: 12, backgroundColor: '#FFFFFF', borderRadius: 10 }} contentContainerStyle={{ padding: 12 }}>
        <Text selectable style={{ color: '#344054', fontSize: 10, fontFamily: 'monospace' }}>
          {startupFailure?.stack || ''}
        </Text>
      </ScrollView>
    </View>
  );
}

function Root() {
  return (
    <SafeAreaProvider>
      {App ? <App /> : <StartupFailureScreen />}
    </SafeAreaProvider>
  );
}

registerRootComponent(Root);
