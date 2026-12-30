'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
} from 'react';

export type ThemeId = 'dark' | 'light' | 'cattpuchin' | 'nord' | 'dracula' | 'solarized';

export interface ThemeColors {
  bg: string;
  accent: string;
  accentSecondary: string;
  accentTertiary: string;
  text: string;
  textSecondary: string;
  border: string;
}

export type FontSize = 'sm' | 'md' | 'lg';
const SETTINGS_VERSION = 2;

interface SettingsState {
  theme: ThemeId;
  fontSize: FontSize;
  reducedMotion: boolean;
  compactMode: boolean;
  blurEffects: boolean;
}

interface SettingsContextType extends SettingsState {
  setTheme: (t: ThemeId) => void;
  setFontSize: (s: FontSize) => void;
  setReducedMotion: (v: boolean) => void;
  setCompactMode: (v: boolean) => void;
  setBlurEffects: (v: boolean) => void;
  colors: ThemeColors;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export const THEMES: { id: ThemeId; label: string; color: string }[] = [
  { id: 'dark', label: 'Dark', color: '#0a0a0a' },
  { id: 'light', label: 'Light', color: '#ffffff' },
  { id: 'cattpuchin', label: 'Cattpuchin', color: '#1e1c1c' },
  { id: 'nord', label: 'Nord', color: '#2e3440' },
  { id: 'dracula', label: 'Dracula', color: '#282a36' },
  { id: 'solarized', label: 'Solarized', color: '#002b36' },
];

const THEME_CLASSES: Record<ThemeId, string> = {
  dark: '',
  light: 'light',
  cattpuchin: 'cattpuchin',
  nord: 'nord',
  dracula: 'dracula',
  solarized: 'solarized',
};

const DEFAULT_SETTINGS: SettingsState = {
  theme: 'light',
  fontSize: 'md',
  reducedMotion: false,
  compactMode: false,
  blurEffects: true,
};

const DEFAULT_COLORS: ThemeColors = {
  bg: '#0a0a0a',
  accent: '#e8e4df',
  accentSecondary: '#7dd3fc',
  accentTertiary: '#c4b5fd',
  text: '#f0eeeb',
  textSecondary: 'rgba(240, 238, 235, 0.55)',
  border: 'rgba(255, 255, 255, 0.08)',
};

function readColors(): ThemeColors {
  if (typeof document === 'undefined') return DEFAULT_COLORS;
  const s = getComputedStyle(document.body);
  const g = (v: string) => s.getPropertyValue(v).trim();
  return {
    bg: g('--bg'),
    accent: g('--accent'),
    accentSecondary: g('--accent-secondary'),
    accentTertiary: g('--accent-tertiary'),
    text: g('--text'),
    textSecondary: g('--text-secondary'),
    border: g('--border'),
  };
}

function parseSavedSettings(): SettingsState {
  if (typeof window === 'undefined') return DEFAULT_SETTINGS;
  try {
    const raw = localStorage.getItem('settings');
    const saved: Partial<SettingsState> & { version?: number } = raw ? JSON.parse(raw) : {};
    return {
      theme: saved.version === SETTINGS_VERSION ? saved.theme || 'light' : 'light',
      fontSize: saved.fontSize || 'md',
      reducedMotion: saved.reducedMotion ?? false,
      compactMode: saved.compactMode ?? false,
      blurEffects: saved.blurEffects ?? true,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function saveSettings(s: SettingsState) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(
      'settings',
      JSON.stringify({
        version: SETTINGS_VERSION,
        theme: s.theme,
        fontSize: s.fontSize,
        reducedMotion: s.reducedMotion,
        compactMode: s.compactMode,
        blurEffects: s.blurEffects,
      }),
    );
  } catch {
    /* private browsing / storage quota */
  }
}

/* External settings store so SSR & initial hydration share DEFAULT_SETTINGS
   via getServerSnapshot, eliminating localStorage hydration mismatches. */
let clientSettingsCache: SettingsState | null = null;
const settingsListeners = new Set<() => void>();

function subscribeSettings(listener: () => void) {
  settingsListeners.add(listener);
  return () => {
    settingsListeners.delete(listener);
  };
}

function getClientSettings(): SettingsState {
  if (!clientSettingsCache) {
    clientSettingsCache = parseSavedSettings();
  }
  return clientSettingsCache;
}

function getServerSettings(): SettingsState {
  return DEFAULT_SETTINGS;
}

function updateSettings(updater: (prev: SettingsState) => SettingsState) {
  const prev = getClientSettings();
  const next = updater(prev);
  clientSettingsCache = next;
  saveSettings(next);
  settingsListeners.forEach((l) => l());
}

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const state = useSyncExternalStore(subscribeSettings, getClientSettings, getServerSettings);
  const [colors, setColors] = useState<ThemeColors>(DEFAULT_COLORS);

  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;

    html.classList.remove('light', 'cattpuchin', 'nord', 'dracula', 'solarized');
    body.classList.remove('light', 'cattpuchin', 'nord', 'dracula', 'solarized');

    const cls = THEME_CLASSES[state.theme];
    if (cls) {
      html.classList.add(cls);
      body.classList.add(cls);
    }

    html.classList.remove('font-sm', 'font-md', 'font-lg');
    html.classList.add(`font-${state.fontSize}`);

    html.classList.toggle('reduced-motion', state.reducedMotion);
    html.classList.toggle('compact-mode', state.compactMode);
    html.classList.toggle('no-blur', !state.blurEffects);

    saveSettings(state);
    const raf = window.requestAnimationFrame(() => {
      setColors(readColors());
    });
    return () => window.cancelAnimationFrame(raf);
  }, [state]);

  useEffect(() => {
    const observer = new MutationObserver(() => setColors(readColors()));
    observer.observe(document.body, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  const setTheme = useCallback(
    (t: ThemeId) => updateSettings((s) => ({ ...s, theme: t })),
    [],
  );
  const setFontSize = useCallback(
    (f: FontSize) => updateSettings((s) => ({ ...s, fontSize: f })),
    [],
  );
  const setReducedMotion = useCallback(
    (v: boolean) => updateSettings((s) => ({ ...s, reducedMotion: v })),
    [],
  );
  const setCompactMode = useCallback(
    (v: boolean) => updateSettings((s) => ({ ...s, compactMode: v })),
    [],
  );
  const setBlurEffects = useCallback(
    (v: boolean) => updateSettings((s) => ({ ...s, blurEffects: v })),
    [],
  );

  return (
    <SettingsContext.Provider
      value={{
        ...state,
        setTheme,
        setFontSize,
        setReducedMotion,
        setCompactMode,
        setBlurEffects,
        colors,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useTheme must be used within SettingsProvider');
  return ctx;
}
