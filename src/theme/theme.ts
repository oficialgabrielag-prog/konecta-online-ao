import { KONECTA_COLORS, KONECTA_RADII, KONECTA_ELEVATION, KONECTA_TYPOGRAPHY } from '../design-system/tokens';

export const KONECTA_DARK_COLORS = Object.freeze({
  ...KONECTA_COLORS,
  primary: '#3B82F6',
  primaryDark: '#2563EB',
  primaryLight: '#60A5FA',
  primarySoft: '#142C4F',
  primaryTint: '#1B3B63',
  background: '#080F1B',
  surface: '#101B2B',
  surfaceSoft: '#142238',
  surfaceBlue: '#172A45',
  text: '#E5EDF7',
  textStrong: '#F8FAFC',
  muted: '#A6B5C9',
  textSubtle: '#8495AC',
  border: '#26374D',
  borderSoft: '#213249',
  divider: '#1C2B40',
  danger: '#FF7187',
  dangerSoft: '#3A1C2A',
  success: '#43C783',
  warning: '#F5C76B',
  warningSoft: '#3C321B',
  white: '#FFFFFF',
  black: '#030712',
  night: '#05070B',
  statusBar: '#080F1B',
  callBackground: '#050D1B',
  callMuted: '#B8C5D9',
  backdrop: 'rgba(0,0,0,0.76)',
});

export let activeThemeMode = 'light';
export const colors = { ...KONECTA_COLORS, navy: KONECTA_COLORS.text };

export function applyThemeMode(mode = 'light') {
  activeThemeMode = mode === 'dark' ? 'dark' : 'light';
  const palette = activeThemeMode === 'dark' ? KONECTA_DARK_COLORS : KONECTA_COLORS;
  Object.assign(colors, palette, {
    navy: palette.text,
    ink: palette.text,
    line: palette.border,
    soft: palette.surfaceSoft,
  });
  return colors;
}

export const radius = {
  base: KONECTA_RADII.lg,
  full: KONECTA_RADII.pill,
} as const;

export const shadow = {
  card: {
    shadowColor: '#19365F',
    ...KONECTA_ELEVATION.subtle,
  },
} as const;

export const fonts = KONECTA_TYPOGRAPHY.families;
export const theme = { colors, radius, shadow, fonts };
export type Theme = typeof theme;
