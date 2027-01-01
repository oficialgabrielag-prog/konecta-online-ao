import { KONECTA_COLORS, KONECTA_RADII, KONECTA_ELEVATION, KONECTA_TYPOGRAPHY } from '../design-system/tokens';

export const activeThemeMode = 'light';
export const colors = { ...KONECTA_COLORS, navy: KONECTA_COLORS.text };

export function applyThemeMode(_mode = 'light') {
  Object.assign(colors, KONECTA_COLORS, {
    navy: KONECTA_COLORS.text,
    ink: KONECTA_COLORS.text,
    line: KONECTA_COLORS.border,
    soft: KONECTA_COLORS.surfaceSoft,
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
