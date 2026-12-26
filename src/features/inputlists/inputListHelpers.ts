import { arrayMove } from '@dnd-kit/sortable';
import type { InstrumentPreset } from '@/data/stageTemplates';
import { newInputRow } from '@/lib/defaults';
import type { InputList, InputRow, StandType } from '@/lib/types';
import { downloadFile, slugify } from '@/lib/utils';

export interface DuplicateStageboxWarning {
  /** First-seen display string (e.g. "SB 1") */
  stagebox: string;
  /** Canonical uppercase key (e.g. "SB 1") */
  normalizedKey: string;
  /** Channel numbers sharing this stagebox input */
  channels: number[];
  /** Row IDs sharing this stagebox input */
  rowIds: string[];
}

export interface MicModelCount {
  model: string;
  micType: string;
  count: number;
}

export interface InputListStats {
  totalInputs: number;
  phantomCount: number;
  diCount: number;
  wirelessCount: number;
  condenserCount: number;
  dynamicCount: number;
  ribbonCount: number;
  lineCount: number;
  totalStands: number;
  standsByType: Partial<Record<StandType, number>> & Record<string, number>;
  micsByModel: MicModelCount[];
  duplicateStageboxes: DuplicateStageboxWarning[];
  ribbonPhantomRows: InputRow[];
}

const IGNORED_STAGEBOX_VALUES = new Set(['', '-', '—', '–', 'NONE', 'N/A', 'LOCAL', 'UNASSIGNED']);

/**
 * Normalizes a stagebox patch string so "sb1", "sb  1", and "SB 1" resolve to
 * the same canonical socket key ("SB 1"), while empty/placeholder values return "".
 */
export function normalizeStageboxKey(raw: string): string {
  const trimmed = raw.trim().replace(/\s+/g, ' ').toUpperCase();
  if (!trimmed || IGNORED_STAGEBOX_VALUES.has(trimmed)) return '';
  // Normalize compact prefix+number forms like "SB1" or "DL16-3" -> "SB 1" / "DL16 3"
  const compactMatch = /^([A-Z][A-Z0-9]*)[-\s]?(\d+)$/.exec(trimmed);
  if (compactMatch) {
    return `${compactMatch[1]} ${Number(compactMatch[2])}`;
  }
  return trimmed;
}

/**
 * Renumbers row channels sequentially 1..N (clamped to 128 for schema safety)
 * unless `lockChannels` is true.
 */
export function renumberRows(rows: InputRow[], lockChannels = false): InputRow[] {
  if (lockChannels) return rows.map((r) => ({ ...r }));
  return rows.map((row, idx) => ({
    ...row,
    channel: Math.min(128, idx + 1),
  }));
}

/**
 * Reorders rows from `fromIndex` to `toIndex` and renumbers channel numbers
 * unless `opts.lockChannels` is true.
 */
export function reorderRows(
  rows: InputRow[],
  fromIndex: number,
  toIndex: number,
  opts: { lockChannels?: boolean } = {},
): InputRow[] {
  if (
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= rows.length ||
    toIndex >= rows.length ||
    fromIndex === toIndex
  ) {
    return renumberRows(rows, opts.lockChannels);
  }
  const moved = arrayMove(rows, fromIndex, toIndex);
  return renumberRows(moved, opts.lockChannels);
}

/**
 * Inserts `newRows` into `rows` at `index` (appends if omitted or out of bounds)
 * and renumbers channel numbers unless `opts.lockChannels` is true.
 */
export function insertRowsAt(
  rows: InputRow[],
  newRows: InputRow[],
  index?: number,
  opts: { lockChannels?: boolean } = {},
): InputRow[] {
  const copy = [...rows];
  const insertAt =
    index === undefined || index < 0 || index > copy.length ? copy.length : index;
  copy.splice(insertAt, 0, ...newRows);
  return renumberRows(copy, opts.lockChannels);
}

/**
 * Computes the next available channel number (1..128) for adding a row.
 */
export function nextChannelNumber(rows: Pick<InputRow, 'channel'>[]): number {
  if (rows.length === 0) return 1;
  const maxCh = rows.reduce((max, r) => Math.max(max, r.channel || 0), 0);
  return Math.min(128, Math.max(1, maxCh + 1));
}

/**
 * Auto-suggests the next free stagebox socket formatted as `"SB n"` (or `<prefix> n`),
 * finding the lowest unused positive integer `1, 2, 3...`.
 */
export function nextStageboxInput(
  rows: Pick<InputRow, 'stagebox'>[],
  prefix = 'SB',
): string {
  const cleanPrefix = prefix.trim() || 'SB';
  const upperPrefix = cleanPrefix.toUpperCase();
  const used = new Set<string>();
  for (const row of rows) {
    const key = normalizeStageboxKey(row.stagebox);
    if (key) used.add(key);
  }
  let n = 1;
  while (used.has(normalizeStageboxKey(`${upperPrefix} ${n}`))) {
    n += 1;
  }
  return `${cleanPrefix} ${n}`;
}

/**
 * Sequentially repatches every row to `"SB 1"`, `"SB 2"`, ...
 */
export function repatchAllStageboxes(rows: InputRow[], prefix = 'SB'): InputRow[] {
  const cleanPrefix = prefix.trim() || 'SB';
  return rows.map((r, i) => ({
    ...r,
    stagebox: `${cleanPrefix} ${i + 1}`,
  }));
}

/**
 * Detects duplicate non-empty stagebox socket assignments across rows.
 */
export function findDuplicateStageboxes(rows: InputRow[]): DuplicateStageboxWarning[] {
  const groups = new Map<
    string,
    { stagebox: string; channels: number[]; rowIds: string[] }
  >();

  for (const row of rows) {
    const key = normalizeStageboxKey(row.stagebox);
    if (!key) continue;
    const existing = groups.get(key);
    if (existing) {
      existing.channels.push(row.channel);
      existing.rowIds.push(row.id);
    } else {
      groups.set(key, {
        stagebox: row.stagebox.trim(),
        channels: [row.channel],
        rowIds: [row.id],
      });
    }
  }

  const duplicates: DuplicateStageboxWarning[] = [];
  for (const [normalizedKey, g] of groups.entries()) {
    if (g.rowIds.length > 1) {
      duplicates.push({
        stagebox: g.stagebox,
        normalizedKey,
        channels: g.channels,
        rowIds: g.rowIds,
      });
    }
  }
  return duplicates;
}

/**
 * Returns true when +48V phantom power is dangerously enabled on a Ribbon mic row.
 */
export function isRibbonPhantomRow(row: Pick<InputRow, 'micType' | 'phantom'>): boolean {
  if (!row.phantom) return false;
  return /\bribbon\b/i.test(row.micType.trim());
}

/**
 * Finds all rows with +48V enabled on a Ribbon microphone.
 */
export function findRibbonPhantomWarnings(rows: InputRow[]): InputRow[] {
  return rows.filter((r) => isRibbonPhantomRow(r));
}

/**
 * Aggregates complete hardware & inventory summary statistics for an input list.
 */
export function computeInputListStats(rows: InputRow[]): InputListStats {
  let phantomCount = 0;
  let diCount = 0;
  let wirelessCount = 0;
  let condenserCount = 0;
  let dynamicCount = 0;
  let ribbonCount = 0;
  let lineCount = 0;
  let totalStands = 0;

  const standsByType: Record<string, number> = {};
  const modelMap = new Map<string, { model: string; micType: string; count: number }>();

  for (const row of rows) {
    if (row.phantom) phantomCount += 1;

    const mt = row.micType.trim().toLowerCase();
    if (mt === 'di') diCount += 1;
    else if (mt.startsWith('wireless')) wirelessCount += 1;
    else if (mt === 'condenser') condenserCount += 1;
    else if (mt === 'dynamic') dynamicCount += 1;
    else if (mt === 'ribbon') ribbonCount += 1;
    else if (mt === 'line') lineCount += 1;

    const stand = (row.stand || 'None').trim();
    if (stand && stand !== 'None') {
      standsByType[stand] = (standsByType[stand] ?? 0) + 1;
      totalStands += 1;
    }

    const modelName = row.micModel.trim();
    if (modelName) {
      const key = modelName.toLowerCase();
      const entry = modelMap.get(key);
      if (entry) {
        entry.count += 1;
      } else {
        modelMap.set(key, {
          model: modelName,
          micType: row.micType.trim() || 'Mic',
          count: 1,
        });
      }
    }
  }

  const micsByModel = Array.from(modelMap.values()).sort(
    (a, b) => b.count - a.count || a.model.localeCompare(b.model),
  );

  return {
    totalInputs: rows.length,
    phantomCount,
    diCount,
    wirelessCount,
    condenserCount,
    dynamicCount,
    ribbonCount,
    lineCount,
    totalStands,
    standsByType,
    micsByModel,
    duplicateStageboxes: findDuplicateStageboxes(rows),
    ribbonPhantomRows: findRibbonPhantomWarnings(rows),
  };
}

/**
 * Builds one (or a stereo L/R pair of) InputRow items from an InstrumentPreset,
 * automatically assigning next channel numbers and next free "SB n" stagebox inputs.
 */
export function createRowsFromPreset(
  preset: InstrumentPreset,
  existingRows: InputRow[],
  opts: { expandStereo?: boolean; stageboxPrefix?: string } = {},
): InputRow[] {
  const expandStereo = opts.expandStereo ?? true;
  const prefix = opts.stageboxPrefix ?? 'SB';
  const labels =
    expandStereo && preset.stereoPair ? preset.stereoPair : [preset.instrument];

  const created: InputRow[] = [];
  const working: Pick<InputRow, 'channel' | 'stagebox'>[] = existingRows.map((r) => ({
    channel: r.channel,
    stagebox: r.stagebox,
  }));

  for (const instrumentLabel of labels) {
    const ch = nextChannelNumber(working);
    const sb = nextStageboxInput(working, prefix);
    const row = newInputRow(ch, {
      instrument: instrumentLabel,
      micType: preset.micType,
      micModel: preset.micModel,
      stand: preset.stand,
      stagebox: sb,
      phantom: preset.phantom,
      monitor: preset.monitor,
      notes: preset.notes,
    });
    created.push(row);
    working.push({ channel: row.channel, stagebox: row.stagebox });
  }

  return created;
}

function escapeCsvCell(value: string | number | boolean): string {
  const str = String(value ?? '');
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Builds an RFC-4180 compliant CSV string for a Stage Input List.
 */
export function buildInputListCsv(list: InputList, eventName?: string): string {
  const headers = [
    'Ch',
    'Instrument',
    'Mic type',
    'Model',
    'Stand',
    'Stagebox',
    '+48V',
    'Monitor',
    'Notes',
  ];

  const metaLines = [
    `# ProSound Stage Input List: ${list.name}`,
    `# Venue: ${list.venue || '—'}${eventName ? ` | Event: ${eventName}` : ''}`,
  ];

  const rows = list.rows.map((r) =>
    [
      r.channel,
      r.instrument,
      r.micType,
      r.micModel,
      r.stand,
      r.stagebox,
      r.phantom ? '+48V' : 'Off',
      r.monitor,
      r.notes,
    ]
      .map(escapeCsvCell)
      .join(','),
  );

  return [...metaLines, headers.map(escapeCsvCell).join(','), ...rows].join('\r\n');
}

/**
 * Triggers a browser CSV download (with UTF-8 BOM for spreadsheet compatibility).
 */
export function downloadInputListCsv(list: InputList, eventName?: string): string {
  const filename = `${slugify(list.name || 'input-list')}-input-list.csv`;
  const csv = '\uFEFF' + buildInputListCsv(list, eventName);
  downloadFile(filename, csv, 'text/csv;charset=utf-8');
  return filename;
}
