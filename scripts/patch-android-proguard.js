const fs = require('fs');
const path = require('path');

// react-native-blob-util still ships the legacy ProGuard filename on some
// releases. Keep the existing compatibility patch, but do not abort the
// remaining Android setup if this optional file is absent.
const gradleFile = path.join(
  __dirname,
  '..',
  'node_modules',
  'react-native-blob-util',
  'android',
  'build.gradle'
);

if (!fs.existsSync(gradleFile)) {
  console.log('[KONECTA] react-native-blob-util Gradle file not present; skipping ProGuard patch.');
} else {
  const original = fs.readFileSync(gradleFile, 'utf8');
  const legacy = "getDefaultProguardFile('proguard-android.txt')";
  const compatible = "getDefaultProguardFile('proguard-android-optimize.txt')";

  if (original.includes(legacy)) {
    fs.writeFileSync(gradleFile, original.replaceAll(legacy, compatible));
    console.log('[KONECTA] Applied Android ProGuard compatibility patch.');
  } else if (original.includes(compatible)) {
    console.log('[KONECTA] ProGuard compatibility patch already present.');
  } else {
    throw new Error('[KONECTA] Unknown react-native-blob-util ProGuard configuration; refusing an unverified build.');
  }
}

// The Android CI image installs and selects Temurin JDK 17 before Gradle.
// The Foojay settings plugin only provisions a JDK when no matching local
// toolchain is available. Its marker is hosted on the Gradle Plugin Portal;
// avoiding that optional resolver makes the build independent of transient
// Plugin Portal resolution failures without changing app/runtime code.
const rnSettingsFile = path.join(
  __dirname,
  '..',
  'node_modules',
  '@react-native',
  'gradle-plugin',
  'settings.gradle.kts'
);

if (!fs.existsSync(rnSettingsFile)) {
  throw new Error('[KONECTA] React Native Gradle settings file not found; cannot apply verified JDK 17 CI compatibility patch.');
}

const rnSettings = fs.readFileSync(rnSettingsFile, 'utf8');
const foojayLine = /^\s*id\(["']org\.gradle\.toolchains\.foojay-resolver-convention["']\)\.version\(["']1\.0\.0["']\)\s*\r?\n/m;

if (foojayLine.test(rnSettings)) {
  fs.writeFileSync(rnSettingsFile, rnSettings.replace(foojayLine, ''));
  console.log('[KONECTA] Disabled optional Foojay auto-provisioner; CI uses installed JDK 17.');
} else if (/foojay-resolver-convention/.test(rnSettings)) {
  throw new Error('[KONECTA] Unexpected Foojay plugin declaration; refusing an unverified Gradle patch.');
} else {
  console.log('[KONECTA] Foojay resolver is not declared; no toolchain patch needed.');
}
