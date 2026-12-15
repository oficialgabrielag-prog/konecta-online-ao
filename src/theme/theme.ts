export const colors = {
  // Identidade KONECTA: azul Facebook, branco e amarelo apenas como detalhe.
  primary: '#4267B2',
  primaryDark: '#365899',
  navy: '#263B5E',
  background: '#FFFFFF',
  surface: '#FFFFFF',
  text: '#1C1E21',
  muted: '#65676B',
  border: '#E4E6EB',
  danger: '#D9435F',
  statusBar: '#FFFFFF',
  white: '#FFFFFF',
  black: '#071629',
  primarySoft: '#E7EEF8',
  primaryTint: '#D8E2F0',
  surfaceSoft: '#F7F8FA',
  borderSoft: '#E4E6EB',
  textSubtle: '#8A8D91',
  dangerSoft: '#FCECEF',
  warning: '#946B16',
  warningSoft: '#FFF6DE',
  success: '#16834A',
  callBackground: '#0A1630',
  callMuted: '#B8C5D9',
  backdrop: 'rgba(7,22,41,0.56)',
} as const;

export const radius = { base: 14, full: 999 } as const;

export const shadow = {
  card: {
    shadowColor: '#1C1E21',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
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
