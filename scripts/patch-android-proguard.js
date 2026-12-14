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

// ktfmt is a formatting-only plugin in React Native's included Gradle build.
// RN 0.88 applies it through a version-catalog alias in the root and subprojects.
// It pulls formatter-only Kotlin artifacts that are not needed to compile the app.
// Remove only ktfmt plugin aliases from those build scripts; leave all Kotlin,
// Android and React Native compilation plugins intact.
const rnGradlePluginDir = path.join(
  __dirname,
  '..',
  'node_modules',
  '@react-native',
  'gradle-plugin'
);

if (!fs.existsSync(rnGradlePluginDir)) {
  throw new Error('[KONECTA] React Native Gradle plugin directory not found; cannot apply ktfmt CI compatibility patch.');
}

function removeKtfmtAliases(directory) {
  let changedFiles = 0;
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      changedFiles += removeKtfmtAliases(fullPath);
      continue;
    }
    if (!entry.isFile() || !entry.name.endsWith('.gradle.kts')) continue;

    const source = fs.readFileSync(fullPath, 'utf8');
    // Match version-catalog plugin aliases, with optional .apply(true/false),
    // whether the alias occupies its own line or shares a plugins block line.
    const aliasPattern = /alias\\(\\s*libs\\.plugins\\.ktfmt\\s*\\)(?:\\.apply\\(\\s*(?:true|false)\\s*\\))?/g;
    const updated = source.replace(aliasPattern, '');
    if (updated !== source) {
      fs.writeFileSync(fullPath, updated);
      changedFiles += 1;
      console.log('[KONECTA] Removed optional ktfmt alias from ' + path.relative(rnGradlePluginDir, fullPath) + '.');
    }
  }
  return changedFiles;
}

const ktfmtFilesChanged = removeKtfmtAliases(rnGradlePluginDir);
if (ktfmtFilesChanged === 0) {
  console.log('[KONECTA] No ktfmt aliases found in React Native Gradle build; no formatter patch needed.');
} else {
  console.log('[KONECTA] Disabled optional ktfmt formatting plugin in ' + ktfmtFilesChanged + ' React Native Gradle build file(s).');
}
