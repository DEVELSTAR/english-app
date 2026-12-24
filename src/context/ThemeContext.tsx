import React, { createContext, useContext, useEffect, useState } from 'react';

export type PaletteId = 'paper' | 'dusk';

export interface PaletteMeta {
  id: PaletteId;
  label: string;
  modeLabel: string;
  isDark: boolean;
  swatchBg: string;
  swatchAccent: string;
}

export const PALETTES: PaletteMeta[] = [
  {
    id: 'paper',
    label: 'Warm Paper',
    modeLabel: 'Light',
    isDark: false,
    swatchBg: '#f4efe6',
    swatchAccent: '#46735a',
  },
  {
    id: 'dusk',
    label: 'Dusk Calm',
    modeLabel: 'Dark',
    isDark: true,
    swatchBg: '#191722',
    swatchAccent: '#7aa899',
  },
];

type Theme = 'light' | 'dark';

interface ThemeContextType {
  palette: PaletteId;
  setPalette: (id: PaletteId) => void;
  theme: Theme;
  isDark: boolean;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [palette, setPalette] = useState<PaletteId>(() => {
    try {
      const saved = localStorage.getItem('fluentedge_palette') || localStorage.getItem('fluentedge_theme');
      if (saved === 'dusk' || saved === 'dark') return 'dusk';
    } catch {
      // ignore
    }
    return 'paper';
  });

  const meta = PALETTES.find((p) => p.id === palette) || PALETTES[0];

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-palette', palette);
    if (meta.isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('fluentedge_palette', palette);
      localStorage.setItem('fluentedge_theme', meta.isDark ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [palette, meta.isDark]);

  const toggleTheme = () => setPalette((prev) => (prev === 'paper' ? 'dusk' : 'paper'));
  const setTheme = (t: Theme) => setPalette(t === 'dark' ? 'dusk' : 'paper');

  return (
    <ThemeContext.Provider
      value={{
        palette,
        setPalette,
        theme: meta.isDark ? 'dark' : 'light',
        isDark: meta.isDark,
        toggleTheme,
        setTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within a ThemeProvider');
  return ctx;
}
