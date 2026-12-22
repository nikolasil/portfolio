'use client';

import {
  createContext,
  useMemo,
  useContext,
  useSyncExternalStore,
} from 'react';
import { ThemeProvider, CssBaseline } from '@mui/material';
import { getTheme } from '../theme/theme';

type Mode = 'light' | 'dark';

const STORAGE_KEY = 'color-mode';
const listeners = new Set<() => void>();

// Kept in memory so toggling still works when storage is unavailable.
let currentMode: Mode | null = null;

function getSnapshot(): Mode {
  if (currentMode === null) {
    try {
      currentMode =
        localStorage.getItem(STORAGE_KEY) === 'light' ? 'light' : 'dark';
    } catch {
      currentMode = 'dark';
    }
  }
  return currentMode;
}

const getServerSnapshot = (): Mode => 'dark';

function subscribe(listener: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY || event.key === null) {
      currentMode = null;
      listener();
    }
  };
  listeners.add(listener);
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
}

function toggleColorMode() {
  currentMode = getSnapshot() === 'light' ? 'dark' : 'light';
  try {
    localStorage.setItem(STORAGE_KEY, currentMode);
  } catch {
    // Storage blocked or full: the choice lasts until reload.
  }
  listeners.forEach((listener) => listener());
}

const colorMode = { toggleColorMode };

const ColorModeContext = createContext({ toggleColorMode: () => {} });

export const useColorMode = () => useContext(ColorModeContext);

export const ThemeRegistry = ({ children }: { children: React.ReactNode }) => {
  const mode = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const theme = useMemo(() => getTheme(mode), [mode]);

  return (
    <ColorModeContext.Provider value={colorMode}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </ColorModeContext.Provider>
  );
};
