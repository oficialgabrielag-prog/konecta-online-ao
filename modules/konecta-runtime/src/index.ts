import { requireNativeModule } from 'expo-modules-core';

export type KonectaAndroidDeviceProfile = {
  platform: 'android';
  lowRamDevice: boolean;
  memoryClassMb: number;
  largeMemoryClassMb: number;
  totalMemoryMb: number;
  availableMemoryMb: number;
  processorCount: number;
};

export type KonectaIOSDeviceProfile = {
  platform: 'ios';
  physicalMemoryMb: number;
  processorCount: number;
  thermalState: 'nominal' | 'fair' | 'serious' | 'critical' | 'unknown';
  lowPowerModeEnabled: boolean;
};

export type KonectaDeviceProfile =
  | KonectaAndroidDeviceProfile
  | KonectaIOSDeviceProfile;

type KonectaRuntimeNativeModule = {
  getDeviceProfile(): KonectaDeviceProfile;
};

const NativeKonectaRuntime =
  requireNativeModule<KonectaRuntimeNativeModule>('KonectaRuntime');

/** Read-only native device profile. No permissions or personal data are used. */
export function getKonectaDeviceProfile(): KonectaDeviceProfile {
  return NativeKonectaRuntime.getDeviceProfile();
}
