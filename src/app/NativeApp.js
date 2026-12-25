import React from 'react';
import { View } from 'react-native';
import { AppErrorBoundary, KonectaBrandSplash } from '../components/native/NativeAppShell';
import NativeAppContent from './NativeAppContent';

export default function NativeApp() {
  return (
    <AppErrorBoundary>
      <View style={{ flex: 1 }}>
        <NativeAppContent />
        <KonectaBrandSplash />
      </View>
    </AppErrorBoundary>
  );
}
