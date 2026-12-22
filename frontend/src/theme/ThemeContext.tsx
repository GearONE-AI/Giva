import React, { createContext, useContext, useEffect } from 'react';

export type ThemeMode = 'dark' | 'light';

export interface ThemeColors {
  mode: ThemeMode;
  bg: string;
  bgSecondary: string;
  surface: string;
  surfaceElevated: string;
  surfaceHover: string;
  card: string;
  cardElevated: string;
  border: string;
  borderLight: string;
  borderHover: string;
  text: string;
  textSecondary: string;
  subText: string;
  textMuted: string;
  textInverse: string;
  primary: string;
  primaryDark: string;
  primaryLight: string;
  primaryAction: string;
  primaryActionForeground: string;
  primaryActionBorder: string;
  primarySoft: string;
  secondary: string;
  secondaryDark: string;
  secondaryLight: string;
  secondarySoft: string;
  success: string;
  successLight: string;
  successSoft: string;
  warning: string;
  warningSoft: string;
  danger: string;
  dangerLight: string;
  dangerSoft: string;
  info: string;
  infoSoft: string;
  accent: string;
  accentHover: string;
  accentSoft: string;
  accentForeground: string;
  summaryCardBg: [string, string];
  summaryCardBorder: string;
  summaryCardText: string;
  summaryCardSubtext: string;
  gradientBackground: [string, string];
  glassSheen: [string, string];
  glassHighlight: string;
  avatarBg: string;
  avatarBorder: string;
  panel: string;
  panelBorder: string;
  panelSolid: string;
  inputBg: string;
  inputBorder: string;
  inputBorderFocus: string;
  brand: {
    gear: string;
    one: string;
    accent: string;
    arcGradient: [string, string, string, string];
    figureGradient: [string, string];
  };
}

export const darkColors: ThemeColors = {
  mode: 'dark',
  bg: '#0d0e10',
  bgSecondary: '#111316',
  surface: '#131518',
  surfaceElevated: '#1a1c20',
  surfaceHover: '#202329',
  card: 'rgba(255, 255, 255, 0.018)',
  cardElevated: 'rgba(255, 255, 255, 0.035)',
  border: 'rgba(255, 255, 255, 0.105)',
  borderLight: 'rgba(255, 255, 255, 0.065)',
  borderHover: 'rgba(255, 255, 255, 0.18)',
  text: '#f1f3f5',
  textSecondary: '#b1b6be',
  subText: '#b1b6be',
  textMuted: '#858b94',
  textInverse: '#111318',
  primary: '#bfc5cf',
  primaryDark: '#171b22',
  primaryLight: '#e4e7eb',
  primaryAction: '#f2f3f4',
  primaryActionForeground: '#111318',
  primaryActionBorder: '#f2f3f4',
  primarySoft: 'rgba(255, 255, 255, 0.075)',
  secondary: '#5d646d',
  secondaryDark: '#252a31',
  secondaryLight: '#a7adb5',
  secondarySoft: 'rgba(255, 255, 255, 0.045)',
  success: '#34d399',
  successLight: '#6ee7b7',
  successSoft: 'rgba(52, 211, 153, 0.16)',
  warning: '#f5a524',
  warningSoft: 'rgba(245, 165, 36, 0.16)',
  danger: '#fb7185',
  dangerLight: '#fda4af',
  dangerSoft: 'rgba(251, 113, 133, 0.16)',
  info: '#7aa2ff',
  infoSoft: 'rgba(122, 162, 255, 0.14)',
  accent: '#c8ccd3',
  accentHover: '#e4e6ea',
  accentSoft: 'rgba(255, 255, 255, 0.075)',
  accentForeground: '#111318',
  summaryCardBg: ['#171b21', '#101318'],
  summaryCardBorder: 'rgba(255, 255, 255, 0.08)',
  summaryCardText: '#f1f3f5',
  summaryCardSubtext: '#b1b6be',
  gradientBackground: ['#101318', '#0b0d10'],
  glassSheen: ['rgba(255, 255, 255, 0.10)', 'rgba(255, 255, 255, 0.018)'],
  glassHighlight: 'rgba(255, 255, 255, 0.12)',
  avatarBg: 'rgba(255, 255, 255, 0.055)',
  avatarBorder: 'rgba(255, 255, 255, 0.14)',
  panel: 'rgba(24, 26, 30, 0.94)',
  panelBorder: 'rgba(255, 255, 255, 0.075)',
  panelSolid: '#15191f',
  inputBg: '#15191f',
  inputBorder: 'rgba(255, 255, 255, 0.095)',
  inputBorderFocus: '#c8ccd3',
  brand: {
    gear: '#f2f5ff',
    one: '#7aa2ff',
    accent: '#7aa2ff',
    arcGradient: ['#7aa2ff', '#e2e8f8', '#94a3c8', '#dfe5f5'],
    figureGradient: ['#8d98b4', '#ffffff'],
  },
};

export const lightColors: ThemeColors = {
  mode: 'light',
  bg: '#f7f8fa',
  bgSecondary: '#f1f3f5',
  surface: '#ffffff',
  surfaceElevated: '#ffffff',
  surfaceHover: '#eef1f4',
  card: '#ffffff',
  cardElevated: '#ffffff',
  border: 'rgba(15, 23, 42, 0.14)',
  borderLight: 'rgba(15, 23, 42, 0.08)',
  borderHover: 'rgba(15, 23, 42, 0.26)',
  text: '#172033',
  textSecondary: '#4b5565',
  subText: '#5f6978',
  textMuted: '#747e8d',
  textInverse: '#f8fafc',
  primary: '#1b2540',
  primaryDark: '#0f1730',
  primaryLight: '#4a5878',
  primaryAction: '#111a33',
  primaryActionForeground: '#ffffff',
  primaryActionBorder: '#111a33',
  primarySoft: 'rgba(30, 50, 110, 0.09)',
  secondary: '#475569',
  secondaryDark: '#334155',
  secondaryLight: '#94a3b8',
  secondarySoft: 'rgba(15, 23, 42, 0.055)',
  success: '#15803d',
  successLight: '#22c55e',
  successSoft: 'rgba(22, 163, 74, 0.10)',
  warning: '#b45309',
  warningSoft: 'rgba(217, 119, 6, 0.11)',
  danger: '#e11d48',
  dangerLight: '#f43f5e',
  dangerSoft: 'rgba(225, 29, 72, 0.09)',
  info: '#2f55e0',
  infoSoft: 'rgba(47, 85, 224, 0.09)',
  accent: '#3b5bdb',
  accentHover: '#2f49b8',
  accentSoft: 'rgba(59, 91, 219, 0.10)',
  accentForeground: '#ffffff',
  summaryCardBg: ['#eef2fb', '#e2e8f6'],
  summaryCardBorder: 'rgba(30, 50, 110, 0.10)',
  summaryCardText: '#0b1220',
  summaryCardSubtext: '#5b6881',
  gradientBackground: ['#f9fbff', '#eef2fa'],
  glassSheen: ['rgba(255, 255, 255, 0.30)', 'rgba(255, 255, 255, 0.06)'],
  glassHighlight: 'rgba(255, 255, 255, 0.95)',
  avatarBg: 'rgba(30, 50, 110, 0.07)',
  avatarBorder: 'rgba(30, 50, 110, 0.18)',
  panel: 'rgba(247, 249, 253, 0.82)',
  panelBorder: 'rgba(30, 50, 110, 0.10)',
  panelSolid: '#f7f9fd',
  inputBg: '#f7f9fd',
  inputBorder: 'rgba(30, 50, 110, 0.16)',
  inputBorderFocus: '#3b5bdb',
  brand: {
    gear: '#111a33',
    one: '#3b5bdb',
    accent: '#3b5bdb',
    arcGradient: ['#3b5bdb', '#2c3a66', '#222c4d', '#111a33'],
    figureGradient: ['#111a33', '#55627f'],
  },
};

interface ThemeContextType {
  mode: ThemeMode;
  colors: ThemeColors;
}

const ThemeContext = createContext<ThemeContextType>({
  mode: 'dark',
  colors: darkColors,
});

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const mode: ThemeMode = 'dark';

  useEffect(() => {
    localStorage.setItem('gearone_theme_mode', 'dark');
    document.documentElement.setAttribute('data-theme', mode);
    document.documentElement.classList.add('dark');
    document.documentElement.classList.remove('light');
  }, [mode]);

  const colors = darkColors;

  return (
    <ThemeContext.Provider value={{ mode, colors }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
