export const colors = {
  // Identidade KONECTA: azul Facebook, branco e amarelo apenas como detalhe.
  primary: '#1877F2',
  primaryDark: '#1664CC',
  navy: '#1877F2',
  background: '#FFFFFF',
  surface: '#FFFFFF',
  text: '#1C1E21',
  muted: '#65676B',
  border: '#E4E6EB',
  danger: '#D9435F',
  statusBar: '#1877F2',
  white: '#FFFFFF',
  black: '#071629',
  primarySoft: '#EAF3FF',
  primaryTint: '#D7E8FF',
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
