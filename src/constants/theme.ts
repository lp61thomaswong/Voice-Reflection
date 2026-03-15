export const Colors = {
  // Backgrounds
  background: '#F7F5F2',
  surface: '#FFFFFF',
  surfaceSecondary: '#F0EDE8',

  // Primary palette — calm slate blue
  primary: '#4A6FA5',
  primaryLight: '#6B8EC7',
  primaryDark: '#2F4E82',

  // Accent — warm amber for CTAs
  accent: '#D4874A',
  accentLight: '#E8A96C',

  // Status
  draft: '#B58B3A',
  draftBg: '#FDF5E4',
  final: '#3A7D5A',
  finalBg: '#E8F5EE',

  // Text
  textPrimary: '#1A1A2E',
  textSecondary: '#6B6B80',
  textTertiary: '#9E9EB5',
  textInverse: '#FFFFFF',

  // Borders
  border: '#E2DDD8',
  borderFocus: '#4A6FA5',

  // Destructive
  danger: '#C0392B',
  dangerBg: '#FDECEA',

  // Recording
  recordingRed: '#E53935',
  recordingRing: '#FF7043',
};

export const Typography = {
  // Font sizes
  xs: 11,
  sm: 13,
  base: 15,
  md: 17,
  lg: 20,
  xl: 24,
  xxl: 30,

  // Line heights
  tight: 1.2,
  normal: 1.5,
  relaxed: 1.75,

  // Font weights
  regular: '400' as const,
  medium: '500' as const,
  semibold: '600' as const,
  bold: '700' as const,
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const Radii = {
  sm: 6,
  md: 12,
  lg: 20,
  full: 9999,
};

export const Shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
};
