const { withAndroidManifest, withDangerousMod, withAndroidStyles } = require('@expo/config-plugins');
const fs = require('fs');
const path = require('path');

// Keep Android's mandatory system splash neutral. The official full K artwork
// is presented once by index.js after React Native has started.
const BRAND = '#FFFFFF';

const neutralMark = `<vector xmlns:android="http://schemas.android.com/apk/res/android"
  android:width="108dp" android:height="108dp"
  android:viewportWidth="108" android:viewportHeight="108">
  <path android:fillColor="#00FFFFFF" android:pathData="M0,0h108v108h-108z"/>
</vector>`;

const adaptive = `<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
  <background android:drawable="@color/konecta_brand_blue"/>
  <foreground android:drawable="@drawable/konecta_brand_mark"/>
</adaptive-icon>`;

const launcherMark = `<vector xmlns:android="http://schemas.android.com/apk/res/android"
  android:width="108dp" android:height="108dp"
  android:viewportWidth="108" android:viewportHeight="108">
  <path android:fillColor="#FF1877F2" android:pathData="M54,2 A52,52 0,1 0,54,106 A52,52 0,1 0,54,2 Z"/>
  <path android:fillColor="#FFFFFFFF" android:pathData="M30,18 C23.4,18 18,23.4 18,30 L18,78 C18,84.6 23.4,90 30,90 C36.6,90 42,84.6 42,78 L42,30 C42,23.4 36.6,18 30,18 Z"/>
  <path android:fillColor="#FFFFFFFF" android:pathData="M79.5,18.5 C84.2,13.8 91.8,13.8 96.5,18.5 C101.2,23.2 101.2,30.8 96.5,35.5 L70,62 L96.5,88.5 C101.2,93.2 101.2,100.8 96.5,105.5 C91.8,110.2 84.2,110.2 79.5,105.5 L45,71 C40,66 40,58 45,53 Z"/>
</vector>`;

const adaptiveLauncher = `<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
  <background android:drawable="@color/konecta_brand_blue"/>
  <foreground android:drawable="@drawable/konecta_launcher_mark"/>
</adaptive-icon>`;

module.exports = function withKonectaBranding(config) {
  config = withAndroidManifest(config, config => {
    const app = config.modResults.manifest.application[0];
    app.$['android:icon'] = '@mipmap/ic_launcher';
    app.$['android:roundIcon'] = '@mipmap/ic_launcher_round';
    return config;
  });

  config = withAndroidStyles(config, config => {
    const styles = config.modResults.resources.style || [];
    const main = styles.find(s => s.$.name === 'AppTheme') || styles[0];
    if (main) {
      main.item = (main.item || []).filter(i => ![
        'android:windowBackground',
        'android:windowSplashScreenBackground',
        'android:windowSplashScreenAnimatedIcon'
      ].includes(i.$.name));
      main.item.push({ $: { name: 'android:windowBackground' }, _: '@drawable/konecta_splash_background' });
      main.item.push({ $: { name: 'android:windowSplashScreenBackground' }, _: BRAND });
      main.item.push({ $: { name: 'android:windowSplashScreenAnimatedIcon' }, _: '@drawable/konecta_brand_mark' });
      main.item.push({ $: { name: 'android:statusBarColor' }, _: '#FFFFFF' });
      main.item.push({ $: { name: 'android:navigationBarColor' }, _: '#FFFFFF' });
      main.item.push({ $: { name: 'android:windowLightStatusBar' }, _: 'true' });
      main.item.push({ $: { name: 'android:windowLightNavigationBar' }, _: 'true' });
    }
    return config;
  });

  return withDangerousMod(config, ['android', async config => {
    const res = path.join(config.modRequest.platformProjectRoot, 'app/src/main/res');
    const write = (folder, name, data) => {
      const dir = path.join(res, folder);
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(path.join(dir, name), data);
    };
    write('drawable', 'konecta_brand_mark.xml', neutralMark);
    write('drawable', 'konecta_launcher_mark.xml', launcherMark);
    write('drawable', 'konecta_splash_background.xml',
      `<layer-list xmlns:android="http://schemas.android.com/apk/res/android"><item android:drawable="@color/konecta_brand_blue"/></layer-list>`);
    write('values', 'konecta_brand_colors.xml',
      `<resources><color name="konecta_brand_blue">#0866FF</color></resources>`);
    write('mipmap-anydpi-v26', 'ic_launcher.xml', adaptiveLauncher);
    write('mipmap-anydpi-v26', 'ic_launcher_round.xml', adaptiveLauncher);
    write('mipmap-anydpi', 'ic_launcher.xml', launcherMark);
    write('mipmap-anydpi', 'ic_launcher_round.xml', launcherMark);
    return config;
  }]);
};
