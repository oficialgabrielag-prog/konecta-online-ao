export const colors = {
  // Identidade KONECTA: azul-marinho, branco e azul vivo como acento.
  primary: '#174A85',
  primaryDark: '#102D57',
  navy: '#102D57',
  background: '#F4F7FB',
  surface: '#FFFFFF',
  text: '#15263D',
  muted: '#66758A',
  border: '#E2EAF3',
  danger: '#D9435F',
  statusBar: '#102D57',
  white: '#FFFFFF',
  black: '#071629',
  primarySoft: '#EAF2FA',
  primaryTint: '#D8E7F6',
  surfaceSoft: '#F7FAFD',
  borderSoft: '#EDF2F7',
  textSubtle: '#8291A5',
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
    shadowColor: colors.navy,
    shadowOpacity: 0.07,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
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
