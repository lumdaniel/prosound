import { db, DATA_TABLES, type DataTableName } from './db';
import { getSettings, logActivity, updateSettings } from './repo';
import {
  chatThreadSchema,
  consoleConfigSchema,
  equipmentSchema,
  eventSchema,
  inputListSchema,
  noteSchema,
  presetSchema,
  soundcheckSchema,
} from './validation';
import type { z } from 'zod';
import type { AppSettings } from './types';

export const BACKUP_FORMAT = 'prosound-backup';
export const BACKUP_VERSION = 1;

const schemas: Record<DataTableName, z.ZodType<unknown>> = {
  events: eventSchema,
  consoleConfigs: consoleConfigSchema,
  presets: presetSchema,
  inputLists: inputListSchema,
  soundchecks: soundcheckSchema,
  equipment: equipmentSchema,
  notes: noteSchema,
  chats: chatThreadSchema,
};

export interface BackupFile {
  format: typeof BACKUP_FORMAT;
  version: number;
  exportedAt: string;
  app: { name: 'ProSound'; version: string };
  settings?: Partial<AppSettings>;
  tables: Partial<Record<DataTableName, unknown[]>>;
}

export interface ImportReport {
  imported: Record<string, number>;
  skipped: Record<string, number>;
  errors: string[];
}

/** Build a full JSON backup. API keys are excluded unless explicitly requested. */
export async function createBackup({ includeSecrets = false } = {}): Promise<BackupFile> {
  const tables: BackupFile['tables'] = {};
  for (const name of DATA_TABLES) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    tables[name] = await (db as any)[name].toArray();
  }
  const settings: Partial<AppSettings> = { ...(await getSettings()) };
  if (!includeSecrets) {
    delete settings.geminiApiKey;
    delete settings.openaiApiKey;
  }
  await logActivity({ kind: 'backup', action: 'exported', label: 'Full backup exported' });
  return {
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    app: { name: 'ProSound', version: '1.0.0' },
    settings,
    tables,
  };
}

/** Parse + validate an uploaded backup. Throws on structural problems. */
export function parseBackup(text: string): BackupFile {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error('The file is not valid JSON.');
  }
  const d = data as Partial<BackupFile>;
  if (!d || typeof d !== 'object' || d.format !== BACKUP_FORMAT) {
    throw new Error('This file is not a ProSound backup (missing "format": "prosound-backup").');
  }
  if (typeof d.version !== 'number' || d.version > BACKUP_VERSION) {
    throw new Error(`Unsupported backup version: ${String(d.version)}.`);
  }
  if (!d.tables || typeof d.tables !== 'object') throw new Error('Backup has no tables.');
  return d as BackupFile;
}

/**
 * Import a backup. `replace` clears each table before import; `merge` upserts by id.
 * Invalid rows are skipped and reported rather than aborting the whole import.
 */
export async function importBackup(backup: BackupFile, mode: 'merge' | 'replace' = 'merge'): Promise<ImportReport> {
  const report: ImportReport = { imported: {}, skipped: {}, errors: [] };
  const valid: Partial<Record<DataTableName, unknown[]>> = {};

  for (const name of DATA_TABLES) {
    const rows = backup.tables[name];
    if (!Array.isArray(rows)) continue;
    valid[name] = [];
    report.imported[name] = 0;
    report.skipped[name] = 0;
    rows.forEach((row, i) => {
      const r = schemas[name].safeParse(row);
      if (r.success) {
        valid[name]!.push(row);
        report.imported[name]++;
      } else {
        report.skipped[name]++;
        if (report.errors.length < 20) {
          report.errors.push(`${name}[${i}]: ${r.error.issues[0]?.path.join('.')} ${r.error.issues[0]?.message}`);
        }
      }
    });
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const tables = DATA_TABLES.map((n) => (db as any)[n]);
  await db.transaction('rw', tables, async () => {
    for (const name of DATA_TABLES) {
      const rows = valid[name];
      if (!rows) continue;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const table = (db as any)[name];
      if (mode === 'replace') await table.clear();
      await table.bulkPut(rows);
    }
  });

  if (backup.settings && typeof backup.settings === 'object') {
    const { geminiApiKey, openaiApiKey, ...rest } = backup.settings;
    const patch: Partial<AppSettings> = { ...rest };
    if (geminiApiKey) patch.geminiApiKey = geminiApiKey;
    if (openaiApiKey) patch.openaiApiKey = openaiApiKey;
    await updateSettings(patch);
  }

  await logActivity({ kind: 'backup', action: 'imported', label: `Backup imported (${mode})` });
  return report;
}

/** Wipe every table (used by "Reset all data"). */
export async function clearAllData() {
  await db.transaction('rw', db.tables, async () => {
    for (const t of db.tables) await t.clear();
  });
}
