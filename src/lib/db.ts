import Dexie, { type Table } from 'dexie';
import type {
  ActivityEntry,
  ChannelPreset,
  ChatThread,
  ConsoleConfig,
  EquipmentItem,
  EventProject,
  InputList,
  Note,
  SoundcheckSession,
} from './types';

/**
 * ProSound local database (IndexedDB via Dexie).
 *
 * IndexedDB is the browser's built-in transactional database, so the app works
 * fully offline with no server. The repository layer (repo.ts) is the only
 * module that writes to it; swapping to a hosted SQL backend means
 * re-implementing repo.ts only.
 */
export interface SettingRow {
  key: string;
  value: unknown;
}

export class ProSoundDB extends Dexie {
  settings!: Table<SettingRow, string>;
  events!: Table<EventProject, string>;
  consoleConfigs!: Table<ConsoleConfig, string>;
  presets!: Table<ChannelPreset, string>;
  inputLists!: Table<InputList, string>;
  soundchecks!: Table<SoundcheckSession, string>;
  equipment!: Table<EquipmentItem, string>;
  notes!: Table<Note, string>;
  chats!: Table<ChatThread, string>;
  activity!: Table<ActivityEntry, string>;

  constructor(name = 'prosound') {
    super(name);
    this.version(1).stores({
      settings: '&key',
      events: '&id, date, type, status, updatedAt',
      consoleConfigs: '&id, name, eventId, updatedAt',
      presets: '&id, name, category, updatedAt',
      inputLists: '&id, name, eventId, updatedAt',
      soundchecks: '&id, eventId, updatedAt',
      equipment: '&id, name, category, condition, updatedAt',
      notes: '&id, pinned, updatedAt',
      chats: '&id, updatedAt',
      activity: '&id, at, kind',
    });
  }
}

export const db = new ProSoundDB();

/** Names of the data tables included in backups (activity log + settings handled separately). */
export const DATA_TABLES = [
  'events',
  'consoleConfigs',
  'presets',
  'inputLists',
  'soundchecks',
  'equipment',
  'notes',
  'chats',
] as const;
export type DataTableName = (typeof DATA_TABLES)[number];
