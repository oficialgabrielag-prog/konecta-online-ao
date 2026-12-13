import { installCrashAlert } from './crashAlert';
installCrashAlert();

import { registerRootComponent } from 'expo';
import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { registerGlobals } from '@livekit/react-native';

// Initialize WebRTC globals before loading the application tree.
registerGlobals();
const AppModule = require('./App');
const App = AppModule.default || AppModule;

function Root() {
  return <SafeAreaProvider><App /></SafeAreaProvider>;
}

registerRootComponent(Root);
