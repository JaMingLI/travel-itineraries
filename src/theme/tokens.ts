import { Platform } from 'react-native';

/** The app is dark-only: itineraries are read outdoors and at night. */
export const colors = {
  bg: '#090f18',
  panel: '#131c29',
  panelRaised: '#172231',
  line: '#293649',
  text: '#e8edf5',
  muted: '#9ba9bd',
  faint: '#758ca9',
  accent: '#a0beff',
  accentStrong: '#4c8bf5',
  warn: '#f5c26b',
  warnBg: '#2a2215',
  danger: '#ff8f8f',
  success: '#7fd6a4',
  overlay: 'rgba(4, 8, 14, 0.72)',
  /** Transit operators, keyed by `TransitMode`. */
  transit: {
    metro: { border: '#699cc5', label: '#c3d9ec' },
    jr: { border: '#78b99a', label: '#b1dcc8' },
    private: { border: '#c7a477', label: '#e1c6a1' },
  },
} as const;

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;

export const radius = { sm: 8, md: 14, lg: 22, pill: 999 } as const;

export const fontSize = { xs: 11, sm: 13, md: 15, lg: 17, xl: 22, xxl: 30 } as const;

/** Content never stretches wider than this, so long lines stay readable on web and tablets. */
export const maxContentWidth = 900;

/** Width from which two-column layouts are used. */
export const wideBreakpoint = 760;

export const monoFont = Platform.select({ ios: 'Menlo', android: 'monospace', default: 'monospace' });
