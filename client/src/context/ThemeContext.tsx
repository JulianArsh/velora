import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';

type ThemeMode = 'light' | 'dark';

interface ThemeContextValue {
  renderedTheme: ThemeMode;
  storedTheme: ThemeMode | null;
  toggleTheme: () => void;
  setThemePreference: (pref: ThemeMode | 'system') => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

function getSystemTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function readStoredTheme(): ThemeMode | null {
  try {
    const val = localStorage.getItem('color-scheme');
    return val === 'light' || val === 'dark' ? val : null;
  } catch {
    return null;
  }
}

function applyMetaColorScheme(stored: ThemeMode | null) {
  const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  if (meta) {
    meta.content = stored ?? 'light dark';
  }
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [storedTheme, setStoredTheme] = useState<ThemeMode | null>(() => readStoredTheme());
  const [systemTheme, setSystemTheme] = useState<ThemeMode>(() => getSystemTheme());

  const renderedTheme: ThemeMode = storedTheme ?? systemTheme;

  useEffect(() => {
    applyMetaColorScheme(storedTheme);
  }, [storedTheme]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onSystemChange = (e: MediaQueryListEvent) => {
      setSystemTheme(e.matches ? 'dark' : 'light');
    };
    mq.addEventListener('change', onSystemChange);

    const onStorage = (e: StorageEvent) => {
      if (e.key === 'color-scheme') {
        setStoredTheme(e.newValue === 'light' || e.newValue === 'dark' ? e.newValue : null);
      }
    };
    window.addEventListener('storage', onStorage);

    return () => {
      mq.removeEventListener('change', onSystemChange);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  const toggleTheme = useCallback(() => {
    const currentRendered = storedTheme ?? getSystemTheme();
    const target: ThemeMode = currentRendered === 'dark' ? 'light' : 'dark';
    const currentSys = getSystemTheme();

    // Per Modern Web Guidance: if target matches system preference, remove stored override
    // so user returns to following OS; otherwise pin the literal target.
    if (target === currentSys) {
      try {
        localStorage.removeItem('color-scheme');
      } catch {
        // ignore storage errors
      }
      setStoredTheme(null);
    } else {
      try {
        localStorage.setItem('color-scheme', target);
      } catch {
        // ignore storage errors
      }
      setStoredTheme(target);
    }
  }, [storedTheme]);

  const setThemePreference = useCallback((pref: ThemeMode | 'system') => {
    if (pref === 'system') {
      try {
        localStorage.removeItem('color-scheme');
      } catch {}
      setStoredTheme(null);
    } else {
      try {
        localStorage.setItem('color-scheme', pref);
      } catch {}
      setStoredTheme(pref);
    }
  }, []);

  return (
    <ThemeContext.Provider value={{ renderedTheme, storedTheme, toggleTheme, setThemePreference }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}
