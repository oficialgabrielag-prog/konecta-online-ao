/**
 * KONECTA V200 design system.
 * Semantic tokens are shared by native screens and reusable components.
 * Keep product data and business rules out of this module.
 */
export const KONECTA_COLORS = Object.freeze({
  primary: '#0866FF',
  primaryDark: '#0755D8',
  primaryLight: '#2D8BFF',
  primarySoft: '#EAF2FF',
  primaryTint: '#DCEAFF',
  background: '#F5F8FF',
  surface: '#FFFFFF',
  surfaceSoft: '#F7FAFF',
  surfaceBlue: '#EEF4FF',
  text: '#17263D',
  textStrong: '#111827',
  muted: '#66758B',
  textSubtle: '#8491A3',
  border: '#E5EDFA',
  borderSoft: '#E7EDF5',
  divider: '#EEF2F8',
  danger: '#D9435F',
  dangerSoft: '#FCECEF',
  success: '#16834A',
  warning: '#946B16',
  warningSoft: '#FFF6DE',
  white: '#FFFFFF',
  black: '#071629',
  night: '#05070B',
  statusBar: '#0866FF',
  callBackground: '#0A1630',
  callMuted: '#B8C5D9',
  backdrop: 'rgba(7,22,41,0.56)',
});

export const KONECTA_SPACING = Object.freeze({
  xxs: 2, xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24, xxxl: 32,
});

export const KONECTA_RADII = Object.freeze({
  xs: 6, sm: 8, md: 12, lg: 16, xl: 22, pill: 999,
});

export const KONECTA_TYPOGRAPHY = Object.freeze({
  families: Object.freeze({
    regular: 'PlusJakartaSans_400Regular',
    medium: 'PlusJakartaSans_500Medium',
    semibold: 'PlusJakartaSans_600SemiBold',
    bold: 'PlusJakartaSans_700Bold',
    extrabold: 'PlusJakartaSans_800ExtraBold',
    serif: 'Lora_400Regular',
    serifBold: 'Lora_700Bold',
    serifItalic: 'Lora_400Regular_Italic',
  }),
  sizes: Object.freeze({ xs: 10, sm: 12, md: 14, body: 15, lg: 18, xl: 22, display: 30 }),
  lineHeights: Object.freeze({ compact: 1.2, body: 1.5, relaxed: 1.65 }),
});

export const KONECTA_MOTION = Object.freeze({
  fast: 140,
  normal: 220,
  slow: 320,
});

export const KONECTA_ELEVATION = Object.freeze({
  subtle: Object.freeze({ shadowOpacity: 0.055, shadowRadius: 14, shadowOffset: { width: 0, height: 4 }, elevation: 2 }),
  raised: Object.freeze({ shadowOpacity: 0.1, shadowRadius: 16, shadowOffset: { width: 0, height: 5 }, elevation: 4 }),
});
