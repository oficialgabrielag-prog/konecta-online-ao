import { DeviceEventEmitter, Vibration } from 'react-native';
import { applyThemeMode } from '../theme/theme';
import { setNativeLanguage } from '../i18n/nativeI18n';

const DEFAULT_NATIVE_PREFERENCES = Object.freeze({
  theme: 'light',
  quiet_hours: false,
  quiet_start: '22:00',
  quiet_end: '07:00',
  vibration: true,
  autoplay_videos: true,
});

let currentPreferences = { ...DEFAULT_NATIVE_PREFERENCES };

export function getNativePreferences() {
  return { ...currentPreferences };
}

export function updateNativePreferences(patch = {}) {
  currentPreferences = { ...currentPreferences, ...patch };
  if (patch.theme) {
    applyThemeMode(patch.theme);
    DeviceEventEmitter.emit('konecta:theme-change', { mode: patch.theme });
  }
  DeviceEventEmitter.emit('konecta:preferences-change', getNativePreferences());
  return getNativePreferences();
}

export function setNativeAppLanguage(language) {
  const selected = setNativeLanguage(language);
  DeviceEventEmitter.emit('konecta:language-change', selected);
  return selected;
}

function parseClock(value, fallback) {
  const match = /^(\\d{1,2}):(\\d{2})$/.exec(String(value || ''));
  if (!match) return fallback;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23 || minutes > 59) return fallback;
  return hours * 60 + minutes;
}

export function isNativeQuietHours(date = new Date()) {
  if (!currentPreferences.quiet_hours) return false;
  const start = parseClock(currentPreferences.quiet_start, 22 * 60);
  const end = parseClock(currentPreferences.quiet_end, 7 * 60);
  const now = date.getHours() * 60 + date.getMinutes();
  return start <= end ? now >= start && now < end : now >= start || now < end;
}

export function triggerNativeHaptic() {
  if (!currentPreferences.vibration) return;
  try { Vibration.vibrate(12); } catch {}
}

export const DEFAULT_SETTINGS_PREFERENCES = DEFAULT_NATIVE_PREFERENCES;
