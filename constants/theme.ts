import { Platform } from 'react-native';

export const palette = {
  bg: '#0B0A12',
  bgElevated: '#15131F',
  surface: '#1E1A2C',
  border: '#2A2440',
  text: '#F5F0FF',
  textDim: '#8A819C',
  textFaint: '#5A5470',

  pink: '#FF3D8A',
  yellow: '#F9F871',
  cyan: '#60E1FF',
  lime: '#B6FF6C',
  orange: '#FF8A4C',
  purple: '#B36BFF',
  red: '#FF4757',

  heat0: '#1E1A2C',
  heat1: '#3D2A4F',
  heat2: '#6B3A7A',
  heat3: '#B14CA8',
  heat4: '#FF3D8A',
};

export const gradients: Array<{ a: string; b: string }> = [
  { a: '#FF3D8A', b: '#FFC371' },
  { a: '#A445B2', b: '#FA4299' },
  { a: '#F37335', b: '#FDC830' },
  { a: '#60E1FF', b: '#B36BFF' },
  { a: '#B6FF6C', b: '#60E1FF' },
  { a: '#F9F871', b: '#FF8A4C' },
  { a: '#FF4757', b: '#B36BFF' },
  { a: '#0EA5E9', b: '#22D3EE' },
];

const dark = {
  text: palette.text,
  background: palette.bg,
  tint: palette.pink,
  icon: palette.textDim,
  tabIconDefault: palette.textFaint,
  tabIconSelected: palette.pink,
};

export const Colors = {
  light: dark,
  dark,
};

export const Fonts = Platform.select({
  ios: {
    sans: 'Inter_400Regular',
    serif: 'ui-serif',
    rounded: 'SpaceGrotesk_700Bold',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'Inter_400Regular',
    serif: 'serif',
    rounded: 'SpaceGrotesk_700Bold',
    mono: 'monospace',
  },
  web: {
    sans: 'Inter, system-ui, sans-serif',
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'Space Grotesk', system-ui, sans-serif",
    mono: "SFMono-Regular, Menlo, Consolas, monospace",
  },
});

export const typography = {
  display: 'SpaceGrotesk_700Bold',
  displayMed: 'SpaceGrotesk_600SemiBold',
  body: 'Inter_400Regular',
  bodyMed: 'Inter_500Medium',
  bodyBold: 'Inter_600SemiBold',
};
