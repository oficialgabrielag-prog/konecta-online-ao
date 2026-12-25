import { KONECTA_COLORS, KONECTA_RADII, KONECTA_ELEVATION, KONECTA_TYPOGRAPHY } from '../design-system/tokens';

// Compatibility aliases remain available to legacy screens; all visual values
// originate from the V200 design-system tokens.
export const colors = {
  ...KONECTA_COLORS,
  // Legacy text alias now resolves to the semantic text color, not the brand accent.
  navy: KONECTA_COLORS.text,
  statusBar: KONECTA_COLORS.statusBar,
  callBackground: KONECTA_COLORS.callBackground,
  callMuted: KONECTA_COLORS.callMuted,
} as const;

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
