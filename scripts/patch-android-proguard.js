const fs = require('fs');
const path = require('path');

const gradleFile = path.join(
  __dirname,
  '..',
  'node_modules',
  'react-native-blob-util',
  'android',
  'build.gradle'
);

if (!fs.existsSync(gradleFile)) {
  console.log('[KONECTA] react-native-blob-util Gradle file not present; skipping compatibility patch.');
  process.exit(0);
}

const original = fs.readFileSync(gradleFile, 'utf8');
const legacy = "getDefaultProguardFile('proguard-android.txt')";
const compatible = "getDefaultProguardFile('proguard-android-optimize.txt')";

if (original.includes(legacy)) {
  fs.writeFileSync(gradleFile, original.replaceAll(legacy, compatible));
  console.log('[KONECTA] Applied Android Gradle 9 ProGuard compatibility patch.');
} else if (original.includes(compatible)) {
  console.log('[KONECTA] ProGuard compatibility patch already present.');
} else {
  throw new Error('[KONECTA] Unknown react-native-blob-util ProGuard configuration; refusing an unverified build.');
}
