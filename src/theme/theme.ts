export const colors = {
  primary: '#1877F2',
  primaryDark: '#0866D1',
  navy: '#123B83',
  background: '#F0F2F5',
  surface: '#FFFFFF',
  text: '#1C1E21',
  muted: '#65676B',
  border: '#E4E6EB',
  danger: '#E41E3F',
  statusBar: '#102D57',
  white: '#FFFFFF',
  black: '#000000',
  primarySoft: '#E7F3FF',
  primaryTint: '#DCEBFF',
  surfaceSoft: '#F7F8FA',
  borderSoft: '#EEF0F2',
  textSubtle: '#8A8D91',
  dangerSoft: '#FDE7EC',
  warning: '#9A6700',
  warningSoft: '#FFF4CC',
  success: '#16834A',
  callBackground: '#0A1630',
  callMuted: '#B8C5D9',
  backdrop: 'rgba(0,0,0,0.5)',
} as const;

export const radius = { base: 12, full: 999 } as const;

export const shadow = {
  card: {
    shadowColor: colors.black,
    shadowOpacity: 0.08,
    shadowRadius: 2,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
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
