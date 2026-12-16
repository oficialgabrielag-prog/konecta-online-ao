export const colors = {
  // Identidade KONECTA: azul profundo, branco e acentos azuis.
  primary: '#4267B2',
  primaryDark: '#304F88',
  navy: '#1D3557',
  background: '#F4F7FC',
  surface: '#FFFFFF',
  text: '#17263D',
  muted: '#66758B',
  border: '#E7EDF5',
  danger: '#D9435F',
  statusBar: '#FFFFFF',
  white: '#FFFFFF',
  black: '#071629',
  primarySoft: '#EAF1FC',
  primaryTint: '#DCE8FA',
  surfaceSoft: '#F7F9FD',
  borderSoft: '#E7EDF5',
  textSubtle: '#8491A3',
  dangerSoft: '#FCECEF',
  warning: '#946B16',
  warningSoft: '#FFF6DE',
  success: '#16834A',
  callBackground: '#0A1630',
  callMuted: '#B8C5D9',
  backdrop: 'rgba(7,22,41,0.56)',
} as const;

export const radius = { base: 16, full: 999 } as const;

export const shadow = {
  card: {
    shadowColor: '#19365F',
    shadowOpacity: 0.055,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
} as const;

export const fonts = {
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semibold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
  extrabold: 'PlusJakartaSans_800ExtraBold',
  serif: 'Lora_400Regular',
  serifBold: 'Lora_700Bold',
  serifItalic: 'Lora_400Regular_Italic',
} as const;

export const theme = { colors, radius, shadow, fonts };
export type Theme = typeof theme;
