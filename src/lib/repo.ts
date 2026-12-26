import type { z } from 'zod';
import { db, type DataTableName } from './db';
import type { ActivityEntry, AppSettings } from './types';
import { DEFAULT_SETTINGS } from './defaults';
import { uid } from './utils';
import {
  chatThreadSchema,
  consoleConfigSchema,
  equipmentSchema,
  eventSchema,
  inputListSchema,
  noteSchema,
  presetSchema,
  soundcheckSchema,
  validate,
} from './validation';

/* ------------------------------------------------------------------ */
/* Activity log                                                        */
/* ------------------------------------------------------------------ */
const ACTIVITY_LIMIT = 250;

export async function logActivity(entry: Omit<ActivityEntry, 'id' | 'at'>) {
  try {
    await db.activity.add({ ...entry, id: uid('act'), at: Date.now() });
    const count = await db.activity.count();
    if (count > ACTIVITY_LIMIT) {
      const old = await db.activity.orderBy('at').limit(count - ACTIVITY_LIMIT).primaryKeys();
      await db.activity.bulkDelete(old);
    }
  } catch (e) {
    // Activity is non-critical; never block a save because of it.
    console.warn('[ProSound] activity log failed', e);
  }
}

/* ------------------------------------------------------------------ */
/* Generic validated repository                                        */
/* ------------------------------------------------------------------ */
interface Entity {
  id: string;
  createdAt: number;
  updatedAt: number;
}

function makeRepo<T extends Entity>(
  table: DataTableName,
  schema: z.ZodType<unknown>,
  kind: ActivityEntry['kind'],
  labelOf: (e: T) => string,
  { logUpdates = true }: { logUpdates?: boolean } = {},
) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const t = () => (db as any)[table] as import('dexie').Table<T, string>;

  return {
    table: t,
    async list(): Promise<T[]> {
      const rows = await t().toArray();
      return rows.sort((a, b) => b.updatedAt - a.updatedAt);
    },
    async get(id: string): Promise<T | undefined> {
      return t().get(id);
    },
    /** Validate + upsert. Updates `updatedAt`. Returns the stored entity. */
    async save(entity: T, opts: { silent?: boolean } = {}): Promise<T> {
      const existing = await t().get(entity.id);
      const now = Date.now();
      const next = { ...entity, createdAt: existing?.createdAt ?? entity.createdAt ?? now, updatedAt: now } as T;
      validate(schema, next);
      await t().put(next);
      if (!opts.silent && (logUpdates || !existing)) {
        await logActivity({ kind, action: existing ? 'updated' : 'created', label: labelOf(next), refId: next.id });
      }
      return next;
    },
    async remove(id: string): Promise<void> {
      const existing = await t().get(id);
      await t().delete(id);
      if (existing) await logActivity({ kind, action: 'deleted', label: labelOf(existing), refId: id });
    },
    async count(): Promise<number> {
      return t().count();
    },
  };
}

export const repo = {
  events: makeRepo<import('./types').EventProject>('events', eventSchema, 'event', (e) => e.name),
  consoleConfigs: makeRepo<import('./types').ConsoleConfig>('consoleConfigs', consoleConfigSchema, 'console', (e) => e.name),
  presets: makeRepo<import('./types').ChannelPreset>('presets', presetSchema, 'preset', (e) => e.name),
  inputLists: makeRepo<import('./types').InputList>('inputLists', inputListSchema, 'inputList', (e) => e.name),
  soundchecks: makeRepo<import('./types').SoundcheckSession>('soundchecks', soundcheckSchema, 'soundcheck', (e) => e.name),
  equipment: makeRepo<import('./types').EquipmentItem>('equipment', equipmentSchema, 'equipment', (e) => e.name),
  notes: makeRepo<import('./types').Note>('notes', noteSchema, 'note', (e) => e.title),
  chats: makeRepo<import('./types').ChatThread>('chats', chatThreadSchema, 'ai', (e) => e.title, { logUpdates: false }),
};

/* ------------------------------------------------------------------ */
/* Settings                                                            */
/* ------------------------------------------------------------------ */
const SETTINGS_KEY = 'app';

export async function getSettings(): Promise<AppSettings> {
  const row = await db.settings.get(SETTINGS_KEY);
  return { ...DEFAULT_SETTINGS, ...((row?.value as Partial<AppSettings>) ?? {}) };
}

export async function updateSettings(patch: Partial<AppSettings>): Promise<AppSettings> {
  const current = await getSettings();
  const next = { ...current, ...patch };
  await db.settings.put({ key: SETTINGS_KEY, value: next });
  if (patch.theme) {
    try {
      localStorage.setItem('prosound-theme', patch.theme);
    } catch {
      /* ignore */
    }
  }
  return next;
}

/** Generic key/value store for small UI state (e.g. last selected config). */
export async function getKV<T>(key: string, fallback: T): Promise<T> {
  const row = await db.settings.get(`kv:${key}`);
  return (row?.value as T) ?? fallback;
}
export async function setKV<T>(key: string, value: T): Promise<void> {
  await db.settings.put({ key: `kv:${key}`, value });
}
