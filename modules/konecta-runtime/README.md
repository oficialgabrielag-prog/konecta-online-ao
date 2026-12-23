# KONECTA Runtime Native Module

This local Expo module exposes read-only device resource information through one
TypeScript API backed by platform-native implementations.

- Android: Kotlin reads Android ActivityManager memory class, low-RAM status,
  total/available memory and processor count.
- iOS: Swift reads physical memory, processor count, thermal state and Low
  Power Mode.
- JavaScript/TypeScript: `getKonectaDeviceProfile()` is the shared API.

The module does not request permissions, access user content, or send telemetry.
It is intended for measured adaptive performance decisions and diagnostics.

## Why this first native slice

The current project uses Expo managed/prebuild. Local Expo modules are the
supported extension point for platform-specific code while keeping the app's
React Native/TypeScript surface shared. The module deliberately avoids native
C++: no measured CPU-bound bottleneck currently justifies NDK/JNI complexity.
Java remains available for third-party Android SDK interoperability; the new
Android implementation is Kotlin-first.

## Validation

A native module must be included in a new native build; an OTA update cannot add
compiled Kotlin/Swift code to an already installed APK. Run Expo Doctor and an
EAS Android preview build before treating the integration as verified.
