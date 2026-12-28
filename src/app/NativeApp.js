import React from 'react';
import { View } from 'react-native';
import { AppErrorBoundary, KonectaBrandSplash } from '../components/native/NativeAppShell';
import NativeAppContent from './NativeAppContent';

export default function NativeApp() {
  return (
    <AppErrorBoundary>
      <View style={{ flex: 1, overflow: 'hidden' }}>
        <View
          style={{
            width: '105.263%',
            height: '105.263%',
            alignSelf: 'center',
            transform: [{ scale: 0.95 }],
          }}
        >
          <NativeAppContent />
          <KonectaBrandSplash />
        </View>
      </View>
    </AppErrorBoundary>
  );
}

// KONECTA Android OTA trigger: responsive 95% visual scale.
