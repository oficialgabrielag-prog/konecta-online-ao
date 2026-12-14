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

// CI installs Temurin JDK 17 before Gradle. The Foojay settings plugin is
// optional when that local toolchain is already available. Remove only the
// declaration for this exact plugin ID, regardless of its pinned version or
// minor Kotlin-DSL formatting, so CI does not depend on external resolution.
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
const foojayDeclaration = /id\(\s*["']org\.gradle\.toolchains\.foojay-resolver-convention["']\s*\)(?:\s*\.version\s*\([^)]*\)|\s+version\s+["'][^"']+["'])?/g;
const hasFoojayReference = /org\.gradle\.toolchains\.foojay-resolver-convention/.test(rnSettings);

const patchedSettings = rnSettings.replace(foojayDeclaration, '');
if (patchedSettings !== rnSettings) {
  fs.writeFileSync(rnSettingsFile, patchedSettings);
  console.log('[KONECTA] Disabled optional Foojay auto-provisioner; CI uses installed JDK 17.');
} else if (hasFoojayReference) {
  throw new Error('[KONECTA] Foojay plugin reference has an unsupported format; refusing to alter React Native Gradle settings.');
} else {
  console.log('[KONECTA] Foojay resolver is not declared; no toolchain patch needed.');
}

// The ktfmt Gradle plugin is a formatting-only development dependency of
// React Native's included Gradle build. It is not required to compile the app,
// and its transitive Kotlin artifacts can be unavailable from the CI mirrors.
// Remove only its plugin application from the installed RN Gradle plugin.
const rnBuildFile = path.join(
  __dirname,
  '..',
  'node_modules',
  '@react-native',
  'gradle-plugin',
  'build.gradle.kts'
);

if (!fs.existsSync(rnBuildFile)) {
  throw new Error('[KONECTA] React Native Gradle plugin build file not found; cannot apply verified ktfmt CI compatibility patch.');
}

const rnBuild = fs.readFileSync(rnBuildFile, 'utf8');
const ktfmtPluginLine = /^\s*id\(\s*["']com\.ncorti\.ktfmt\.gradle["']\s*\)(?:\s+version\s+["'][^"']+["'])?\s*;?\s*$/gm;
const patchedRnBuild = rnBuild.replace(ktfmtPluginLine, '');
if (patchedRnBuild !== rnBuild) {
  fs.writeFileSync(rnBuildFile, patchedRnBuild);
  console.log('[KONECTA] Disabled optional ktfmt formatter plugin in React Native Gradle build.');
} else if (/com\.ncorti\.ktfmt\.gradle/.test(rnBuild)) {
  throw new Error('[KONECTA] ktfmt plugin reference has an unsupported format; refusing to alter React Native Gradle build.');
} else {
  console.log('[KONECTA] ktfmt formatter plugin is not applied; no patch needed.');
}
