import { useSyncExternalStore } from 'react';

const STORAGE_KEY = 'star-animation-paused';
const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

const listeners = new Set<() => void>();
// Only used when localStorage is unavailable.
let fallback: string | null = null;

const read = () => {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return fallback;
  }
};

const write = (value: string | null) => {
  fallback = value;
  try {
    if (value === null) localStorage.removeItem(STORAGE_KEY);
    else localStorage.setItem(STORAGE_KEY, value);
  } catch {
    // Storage blocked: the in-memory value still applies.
  }
};

// An explicit choice wins; otherwise follow the reduced motion preference.
const getSnapshot = () => {
  const stored = read();
  return stored === null
    ? window.matchMedia(REDUCED_MOTION).matches
    : stored === 'true';
};

const getServerSnapshot = () => false;

const subscribe = (onChange: () => void) => {
  const query = window.matchMedia(REDUCED_MOTION);
  const onPreference = () => {
    // Newly asking for reduced motion overrides an earlier "play".
    if (query.matches) write(null);
    onChange();
  };
  listeners.add(onChange);
  query.addEventListener('change', onPreference);
  window.addEventListener('storage', onChange);
  return () => {
    listeners.delete(onChange);
    query.removeEventListener('change', onPreference);
    window.removeEventListener('storage', onChange);
  };
};

const setPaused = (paused: boolean) => {
  write(String(paused));
  listeners.forEach((listener) => listener());
};

export const useAnimationPaused = () =>
  [
    useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot),
    setPaused,
  ] as const;
