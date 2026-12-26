import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from './db';
import { getSettings, updateSettings } from './repo';
import { DEFAULT_SETTINGS } from './defaults';
import type { AppSettings } from './types';

/* ------------------------------------------------------------------ */
/* Settings context                                                    */
/* ------------------------------------------------------------------ */
interface SettingsCtx {
  settings: AppSettings;
  loaded: boolean;
  update: (patch: Partial<AppSettings>) => Promise<void>;
}

const Ctx = createContext<SettingsCtx | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const row = useLiveQuery(() => db.settings.get('app'), []);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    // useLiveQuery returns undefined both while loading and when no row exists.
    getSettings().then(() => setLoaded(true));
  }, []);

  const settings = useMemo<AppSettings>(
    () => ({ ...DEFAULT_SETTINGS, ...((row?.value as Partial<AppSettings>) ?? {}) }),
    [row],
  );

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', settings.theme === 'dark');
    root.classList.toggle('light', settings.theme === 'light');
    try {
      localStorage.setItem('prosound-theme', settings.theme);
    } catch {
      /* ignore */
    }
  }, [settings.theme]);

  const update = useCallback(async (patch: Partial<AppSettings>) => {
    await updateSettings(patch);
  }, []);

  return <Ctx.Provider value={{ settings, loaded, update }}>{children}</Ctx.Provider>;
}

export function useSettings(): SettingsCtx {
  const c = useContext(Ctx);
  if (!c) throw new Error('useSettings must be used inside <SettingsProvider>');
  return c;
}

/* ------------------------------------------------------------------ */
/* Live data hooks (reactive to any DB change)                         */
/* ------------------------------------------------------------------ */
const byUpdated = <T extends { updatedAt: number }>(rows: T[]) => rows.sort((a, b) => b.updatedAt - a.updatedAt);

export const useEvents = () => useLiveQuery(() => db.events.toArray().then(byUpdated), []);
export const useEvent = (id?: string) => useLiveQuery(() => (id ? db.events.get(id) : undefined), [id]);
export const useConsoleConfigs = () => useLiveQuery(() => db.consoleConfigs.toArray().then(byUpdated), []);
export const useConsoleConfig = (id?: string) => useLiveQuery(() => (id ? db.consoleConfigs.get(id) : undefined), [id]);
export const usePresets = () => useLiveQuery(() => db.presets.toArray().then(byUpdated), []);
export const useInputLists = () => useLiveQuery(() => db.inputLists.toArray().then(byUpdated), []);
export const useInputList = (id?: string) => useLiveQuery(() => (id ? db.inputLists.get(id) : undefined), [id]);
export const useSoundchecks = () => useLiveQuery(() => db.soundchecks.toArray().then(byUpdated), []);
export const useEquipment = () => useLiveQuery(() => db.equipment.toArray().then(byUpdated), []);
export const useNotes = () => useLiveQuery(() => db.notes.toArray().then(byUpdated), []);
export const useChats = () => useLiveQuery(() => db.chats.toArray().then(byUpdated), []);
export const useActivity = (limit = 20) =>
  useLiveQuery(() => db.activity.orderBy('at').reverse().limit(limit).toArray(), [limit]);

/* ------------------------------------------------------------------ */
/* Misc hooks                                                          */
/* ------------------------------------------------------------------ */
export function useDebounced<T>(value: T, delay = 250): T {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return v;
}

export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(query).matches : false,
  );
  useEffect(() => {
    if (!window.matchMedia) return;
    const m = window.matchMedia(query);
    const handler = () => setMatches(m.matches);
    handler();
    m.addEventListener('change', handler);
    return () => m.removeEventListener('change', handler);
  }, [query]);
  return matches;
}

/** Persisted UI state in localStorage (non-critical, per-device). */
export function useLocalState<T>(key: string, initial: T) {
  const [state, setState] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(`prosound:${key}`);
      return raw ? (JSON.parse(raw) as T) : initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(`prosound:${key}`, JSON.stringify(state));
    } catch {
      /* ignore */
    }
  }, [key, state]);
  return [state, setState] as const;
}
