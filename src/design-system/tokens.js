/**
 * KONECTA V200 — shared visual foundation.
 * Keep this file presentation-only: no API, account, or business data.
 */
export const KONECTA_COLORS = Object.freeze({
  primary: '#0866FF',
  primaryDark: '#0755D8',
  primaryLight: '#2D8BFF',
  primarySoft: '#EEF4FF',
  text: '#0B0F19',
  textSecondary: '#667085',
  muted: '#667085',
  background: '#F5F8FF',
  surface: '#FFFFFF',
  surfaceBlue: '#EEF4FF',
  white: '#FFFFFF',
  border: '#E5EDFA',
  divider: '#EEF2F8',
  danger: '#FF1F3D',
  success: '#16A34A',
  warning: '#F59E0B',
  night: '#05070B',
});

export const KONECTA_SPACING = Object.freeze({
  xxs: 2, xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24, xxxl: 32,
});

export const KONECTA_RADII = Object.freeze({
  sm: 8, md: 12, lg: 16, xl: 22, pill: 999,
});

export const KONECTA_TYPOGRAPHY = Object.freeze({
  family: 'PlusJakartaSans',
  sizes: Object.freeze({ xs: 10, sm: 12, md: 14, body: 15, lg: 18, xl: 22, display: 30 }),
  weights: Object.freeze({ regular: '400', medium: '500', semibold: '600', bold: '700', extraBold: '800', black: '900' }),
});

export const KONECTA_MOTION = Object.freeze({
  fast: 140,
  normal: 220,
  slow: 320,
});
