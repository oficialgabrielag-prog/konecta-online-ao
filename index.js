import { installCrashAlert } from './crashAlert';
installCrashAlert();

import { registerRootComponent } from 'expo';
import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { registerGlobals } from '@livekit/react-native';

// WebRTC is optional until a call is started. A native registration failure
// must not prevent the social app from mounting.
try {
  registerGlobals();
  console.info('[KONECTA] WebRTC globals registered.');
} catch (error) {
  console.error('[KONECTA] WebRTC registration unavailable; app startup will continue.', error);
}

const AppModule = require('./App');
const App = AppModule.default || AppModule;

function Root() {
  return <SafeAreaProvider><App /></SafeAreaProvider>;
}

registerRootComponent(Root);
