import { defaultChannel, newConsoleConfig } from '@/lib/defaults';
import type {
  ChannelEq,
  ChannelPreset,
  ConsoleConfig,
  EqBand,
  EqBandType,
  M32Channel,
  ScribbleColor,
  StageboxInput,
  StageboxSourceType,
} from '@/lib/types';
import { clamp, uid } from '@/lib/utils';

/* ------------------------------------------------------------------ */
/* Deep cloning & dirty state comparison                               */
/* ------------------------------------------------------------------ */

export function cloneChannel(ch: M32Channel): M32Channel {
  return {
    ...ch,
    eq: {
      on: ch.eq.on,
      bands: [
        { ...ch.eq.bands[0] },
        { ...ch.eq.bands[1] },
        { ...ch.eq.bands[2] },
        { ...ch.eq.bands[3] },
      ],
    },
    gate: { ...ch.gate },
    comp: { ...ch.comp },
    dca: [...ch.dca],
    muteGroups: [...ch.muteGroups],
  };
}

export function cloneConsoleConfig(cfg: ConsoleConfig): ConsoleConfig {
  return {
    ...cfg,
    channels: cfg.channels.map(cloneChannel),
    stagebox: cfg.stagebox.map((s) => ({ ...s })),
    dcaNames: [...cfg.dcaNames],
    muteGroupNames: [...cfg.muteGroupNames],
    busNames: [...cfg.busNames],
  };
}

function stripTimestamps(cfg: ConsoleConfig) {
  const { createdAt: _c, updatedAt: _u, ...rest } = cfg;
  return rest;
}

/** Structural dirty check between saved baseline and working copy (ignores timestamps). */
export function isConfigDirty(saved: ConsoleConfig | undefined | null, working: ConsoleConfig | undefined | null): boolean {
  if (!saved || !working) return false;
  if (saved.id !== working.id) return false;
  return JSON.stringify(stripTimestamps(saved)) !== JSON.stringify(stripTimestamps(working));
}

/** Duplicate an existing ConsoleConfig with a fresh ID and timestamps. */
export function duplicateConsoleConfig(source: ConsoleConfig, newName?: string): ConsoleConfig {
  const copy = cloneConsoleConfig(source);
  const now = Date.now();
  const baseName = (newName?.trim() || `${source.name} (Copy)`).slice(0, 80);
  return {
    ...copy,
    id: uid('cfg'),
    name: baseName,
    createdAt: now,
    updatedAt: now,
  };
}

/* ------------------------------------------------------------------ */
/* M32 EQ band rules                                                   */
/* ------------------------------------------------------------------ */

export const OUTER_BAND_TYPES: EqBandType[] = ['LCut', 'LShv', 'PEQ', 'VEQ', 'HShv', 'HCut'];
export const MID_BAND_TYPES: EqBandType[] = ['PEQ', 'VEQ'];

/** M32 allows shelf/cut shapes on bands 1 (Low) & 4 (High), and PEQ/VEQ on bands 2 & 3. */
export function allowedEqBandTypes(bandIndex: number): EqBandType[] {
  return bandIndex === 0 || bandIndex === 3 ? OUTER_BAND_TYPES : MID_BAND_TYPES;
}

export function sanitizeEqBandForSlot(band: EqBand, bandIndex: number): EqBand {
  const allowed = allowedEqBandTypes(bandIndex);
  const type = allowed.includes(band.type) ? band.type : 'PEQ';
  return {
    type,
    freq: clamp(band.freq, 20, 20000),
    gain: clamp(band.gain, -15, 15),
    q: clamp(band.q, 0.3, 10),
  };
}

export function sanitizeChannelEq(eq: ChannelEq): ChannelEq {
  return {
    on: eq.on,
    bands: [
      sanitizeEqBandForSlot(eq.bands[0], 0),
      sanitizeEqBandForSlot(eq.bands[1], 1),
      sanitizeEqBandForSlot(eq.bands[2], 2),
      sanitizeEqBandForSlot(eq.bands[3], 3),
    ],
  };
}

/* ------------------------------------------------------------------ */
/* Input source helpers (Local, AES50-A, AES50-B, Aux In, USB/Card)    */
/* ------------------------------------------------------------------ */

export type InputSourceFamily = 'Local' | 'AES50-A' | 'AES50-B' | 'Aux In' | 'USB/Card' | 'Off' | 'Custom';

export const INPUT_SOURCE_FAMILIES: {
  family: Exclude<InputSourceFamily, 'Custom'>;
  label: string;
  count: number;
  description: string;
}[] = [
  { family: 'Local', label: 'Local XLR (1–32)', count: 32, description: 'Console rear-panel Midas PRO mic preamps 1–32' },
  { family: 'AES50-A', label: 'AES50-A (1–48)', count: 48, description: 'Primary stagebox port A (e.g. DL16 / DL32)' },
  { family: 'AES50-B', label: 'AES50-B (1–48)', count: 48, description: 'Secondary / cascaded stagebox or FOH/MON split port B' },
  { family: 'Aux In', label: 'Aux In (1–6)', count: 6, description: 'Rear TRS line inputs 1–6 (RCA on 5/6)' },
  { family: 'USB/Card', label: 'USB / Card (1–32)', count: 32, description: 'DN32-LIVE expansion card playback / virtual soundcheck' },
  { family: 'Off', label: 'Off (Unpatched)', count: 0, description: 'No physical input assigned' },
];

export function parseInputSource(source: string): { family: InputSourceFamily; index: number } {
  const trimmed = source.trim();
  if (!trimmed || trimmed.toLowerCase() === 'off') {
    return { family: 'Off', index: 1 };
  }
  for (const item of INPUT_SOURCE_FAMILIES) {
    if (item.family === 'Off') continue;
    const prefix = `${item.family} `;
    if (trimmed.startsWith(prefix)) {
      const n = Number.parseInt(trimmed.slice(prefix.length), 10);
      if (Number.isFinite(n) && n >= 1 && n <= item.count) {
        return { family: item.family, index: n };
      }
    }
  }
  return { family: 'Custom', index: 1 };
}

export function formatInputSource(family: Exclude<InputSourceFamily, 'Custom'>, index = 1): string {
  if (family === 'Off') return 'Off';
  const spec = INPUT_SOURCE_FAMILIES.find((f) => f.family === family);
  const safeIndex = clamp(Math.round(index), 1, spec?.count ?? 32);
  return `${family} ${safeIndex}`;
}

/* ------------------------------------------------------------------ */
/* Channel copy, reset & preset recall                                 */
/* ------------------------------------------------------------------ */

export interface CopyChannelOptions {
  identity?: boolean; // name + scribble color (excludes physical input source by default)
  source?: boolean; // physical input patch
  preamp?: boolean; // gain, phantom, polarity, hpf, gainNotes
  eq?: boolean;
  gate?: boolean;
  comp?: boolean;
  faderPan?: boolean; // faderDb, pan, mute, faderNotes
  groups?: boolean; // DCA & mute groups
  notes?: boolean;
}

export const DEFAULT_COPY_OPTIONS: Required<CopyChannelOptions> = {
  identity: false,
  source: false,
  preamp: true,
  eq: true,
  gate: true,
  comp: true,
  faderPan: true,
  groups: true,
  notes: false,
};

/**
 * Copy selected processing sections from `fromChannel` onto `targetChannel`,
 * always preserving `targetChannel.ch` and deep-cloning nested objects.
 */
export function copyChannelSettings(
  fromChannel: M32Channel,
  targetChannel: M32Channel,
  opts: CopyChannelOptions = DEFAULT_COPY_OPTIONS,
): M32Channel {
  const o = { ...DEFAULT_COPY_OPTIONS, ...opts };
  const src = cloneChannel(fromChannel);
  const next = cloneChannel(targetChannel);

  if (o.identity) {
    next.name = src.name.slice(0, 32);
    next.color = src.color;
  }
  if (o.source) {
    next.source = src.source.slice(0, 40);
  }
  if (o.preamp) {
    next.gainDb = src.gainDb;
    next.gainNotes = src.gainNotes;
    next.phantom = src.phantom;
    next.polarity = src.polarity;
    next.hpfOn = src.hpfOn;
    next.hpfFreq = src.hpfFreq;
  }
  if (o.eq) {
    next.eq = sanitizeChannelEq(src.eq);
  }
  if (o.gate) {
    next.gate = { ...src.gate };
  }
  if (o.comp) {
    next.comp = { ...src.comp };
  }
  if (o.faderPan) {
    next.pan = src.pan;
    next.faderDb = src.faderDb;
    next.faderNotes = src.faderNotes;
    next.mute = src.mute;
  }
  if (o.groups) {
    next.dca = [...src.dca];
    next.muteGroups = [...src.muteGroups];
  }
  if (o.notes) {
    next.notes = src.notes;
  }
  next.ch = targetChannel.ch;
  return next;
}

/** Copy channel settings onto multiple target channel numbers (1..32) in a ConsoleConfig. */
export function copyChannelToTargets(
  config: ConsoleConfig,
  sourceChNum: number,
  targetChNums: number[],
  opts: CopyChannelOptions = DEFAULT_COPY_OPTIONS,
): ConsoleConfig {
  const src = config.channels.find((c) => c.ch === sourceChNum);
  if (!src) return config;
  const targets = new Set(targetChNums.filter((n) => n !== sourceChNum && n >= 1 && n <= 32));
  if (targets.size === 0) return config;

  return {
    ...config,
    channels: config.channels.map((ch) => (targets.has(ch.ch) ? copyChannelSettings(src, ch, opts) : ch)),
  };
}

/** Reset a single channel (1..32) back to factory M32 defaults. */
export function resetChannelInConfig(config: ConsoleConfig, chNum: number): ConsoleConfig {
  return {
    ...config,
    channels: config.channels.map((c) => (c.ch === chNum ? defaultChannel(chNum) : c)),
  };
}

/** Build a ChannelPreset record from a channel. */
export function createPresetFromChannel(
  channel: M32Channel,
  meta: { name: string; category: string; description: string },
): ChannelPreset {
  const cloned = cloneChannel(channel);
  const { ch: _ch, ...withoutCh } = cloned;
  const now = Date.now();
  return {
    id: uid('pre'),
    name: meta.name.trim().slice(0, 60),
    category: (meta.category.trim() || 'General').slice(0, 40),
    description: meta.description.trim().slice(0, 1000),
    channel: {
      ...withoutCh,
      eq: sanitizeChannelEq(withoutCh.eq),
    },
    createdAt: now,
    updatedAt: now,
  };
}

/**
 * Apply a ChannelPreset onto an existing M32Channel.
 * When `preservePatchAndIdentity` is true (default), keeps the target channel's existing
 * `name` (unless default "Ch XX"), `color` (unless 'off'), `source`, `dca`, and `muteGroups`.
 */
export function applyPresetToChannel(
  target: M32Channel,
  preset: ChannelPreset,
  { preservePatchAndIdentity = true }: { preservePatchAndIdentity?: boolean } = {},
): M32Channel {
  const p = preset.channel;
  const isDefaultName = /^Ch\s*\d+$/i.test(target.name.trim()) || target.name.trim() === '';
  const next: M32Channel = {
    ...p,
    ch: target.ch,
    eq: sanitizeChannelEq({
      on: p.eq.on,
      bands: [
        { ...p.eq.bands[0] },
        { ...p.eq.bands[1] },
        { ...p.eq.bands[2] },
        { ...p.eq.bands[3] },
      ],
    }),
    gate: { ...p.gate },
    comp: { ...p.comp },
    dca: [...p.dca],
    muteGroups: [...p.muteGroups],
  };

  if (preservePatchAndIdentity) {
    next.source = target.source;
    if (!isDefaultName) next.name = target.name;
    if (target.color !== 'off') next.color = target.color;
    if (target.dca.length > 0) next.dca = [...target.dca];
    if (target.muteGroups.length > 0) next.muteGroups = [...target.muteGroups];
  }

  return next;
}

/* ------------------------------------------------------------------ */
/* Stagebox → Channels push helper                                     */
/* ------------------------------------------------------------------ */

export function suggestedColorForStageboxType(type: StageboxSourceType): ScribbleColor {
  switch (type) {
    case 'Vocal mic (wired)':
    case 'Wireless mic':
      return 'red';
    case 'Acoustic drum kit':
    case 'Electronic drums':
      return 'yellow';
    case 'Bass':
    case 'Electric guitar':
    case 'Acoustic guitar':
    case 'Instrument mic':
      return 'green';
    case 'Keyboard':
      return 'blue';
    case 'Playback music':
      return 'white';
    case 'Talkback':
    case 'Ambient / audience mic':
      return 'cyan';
    case 'Other':
      return 'magenta';
    case 'Unassigned':
    default:
      return 'off';
  }
}

export interface StageboxConflict {
  channel: number;
  inputs: number[];
}

/** Find channels targeted by more than one active stagebox input. */
export function findStageboxRoutingConflicts(stagebox: StageboxInput[]): StageboxConflict[] {
  const byCh = new Map<number, number[]>();
  for (const s of stagebox) {
    if (s.routedToChannel === null || s.type === 'Unassigned') continue;
    const list = byCh.get(s.routedToChannel) ?? [];
    list.push(s.input);
    byCh.set(s.routedToChannel, list);
  }
  const conflicts: StageboxConflict[] = [];
  for (const [channel, inputs] of byCh.entries()) {
    if (inputs.length > 1) conflicts.push({ channel, inputs });
  }
  return conflicts.sort((a, b) => a.channel - b.channel);
}

export interface PushStageboxResult {
  channels: M32Channel[];
  updatedChannels: number[];
}

/**
 * Push assigned stagebox inputs (1–16) onto their routed M32 channels:
 * - sets `source` to `AES50-A <input>` (or `aesPort` override)
 * - copies `label` (or fallback type name) to `name`
 * - copies `phantom` (+48V)
 * - sets scribble `color` when the target channel is currently `'off'` (or `overwriteColors` is true)
 * - appends mic/DI model into `gainNotes` if channel has none yet
 */
export function pushStageboxToChannels(
  stagebox: StageboxInput[],
  channels: M32Channel[],
  opts: { aesPort?: 'AES50-A' | 'AES50-B'; overwriteColors?: boolean; includeUnassigned?: boolean } = {},
): PushStageboxResult {
  const port = opts.aesPort ?? 'AES50-A';
  const next = channels.map(cloneChannel);
  const updated: number[] = [];

  for (const sb of stagebox) {
    if (sb.routedToChannel === null) continue;
    if (!opts.includeUnassigned && sb.type === 'Unassigned' && !sb.label.trim()) continue;
    const idx = next.findIndex((c) => c.ch === sb.routedToChannel);
    if (idx === -1) continue;

    const target = next[idx];
    const cleanLabel = sb.label.trim() || (sb.type !== 'Unassigned' ? `${sb.type.slice(0, 18)} ${sb.input}` : target.name);
    target.name = cleanLabel.slice(0, 32);
    target.source = `${port} ${sb.input}`;
    target.phantom = sb.phantom;

    const suggestedColor = suggestedColorForStageboxType(sb.type);
    if ((opts.overwriteColors || target.color === 'off') && suggestedColor !== 'off') {
      target.color = suggestedColor;
    }
    if (sb.micModel.trim() && !target.gainNotes.trim()) {
      target.gainNotes = sb.micModel.trim().slice(0, 500);
    }
    if (!updated.includes(target.ch)) updated.push(target.ch);
  }

  return { channels: next, updatedChannels: updated.sort((a, b) => a - b) };
}

/* ------------------------------------------------------------------ */
/* DCA & Mute Group effective level calculation                        */
/* ------------------------------------------------------------------ */

export interface EffectiveChannelState {
  /** Effective audio fader level in dB (-90 = -∞ .. +10, or up to +20 before bus headroom). */
  effectiveDb: number;
  /** Net dB offset contributed by assigned DCAs (null if a DCA is at -∞). */
  dcaDeltaDb: number | null;
  /** True if muted by channel mute, an active mute group, or an assigned DCA mute. */
  effectivelyMuted: boolean;
  /** Reasons the channel is muted, for UI badges. */
  muteReasons: ('channel' | 'dca' | 'muteGroup')[];
}

/**
 * Compute a channel's effective post-fader audio level under M32 DCA & Mute Group rules:
 * - DCAs sum logarithmically (additive in dB): effectiveDb = channel.faderDb + sum(dcaLevels[d - 1]).
 * - If the channel fader or ANY assigned DCA fader is at -∞ (<= -90 dB), output is -90 dB (-∞).
 * - Channel mute, any active assigned Mute Group (1..6), or any assigned DCA mute mutes the channel.
 */
export function computeEffectiveChannelLevel(
  channel: Pick<M32Channel, 'faderDb' | 'mute' | 'dca' | 'muteGroups'>,
  dcaLevelsDb: number[], // length 8, default 0 dB each
  dcaMuted: boolean[] = [], // length 8
  activeMuteGroups: boolean[] = [], // length 6
): EffectiveChannelState {
  const reasons: ('channel' | 'dca' | 'muteGroup')[] = [];
  if (channel.mute) reasons.push('channel');
  if (channel.dca.some((d) => dcaMuted[d - 1])) reasons.push('dca');
  if (channel.muteGroups.some((m) => activeMuteGroups[m - 1])) reasons.push('muteGroup');

  let dcaInf = false;
  let delta = 0;
  for (const d of channel.dca) {
    const lv = dcaLevelsDb[d - 1] ?? 0;
    if (lv <= -90) {
      dcaInf = true;
    } else {
      delta += lv;
    }
  }

  const effectivelyMuted = reasons.length > 0;
  if (effectivelyMuted || channel.faderDb <= -90 || dcaInf) {
    return {
      effectiveDb: -90,
      dcaDeltaDb: dcaInf ? null : Math.round(delta * 10) / 10,
      effectivelyMuted,
      muteReasons: reasons,
    };
  }

  const raw = channel.faderDb + delta;
  return {
    effectiveDb: clamp(Math.round(raw * 10) / 10, -90, 10),
    dcaDeltaDb: Math.round(delta * 10) / 10,
    effectivelyMuted: false,
    muteReasons: [],
  };
}

/** Toggle a 1-based group membership (DCA 1..8 or Mute Group 1..6) sorted ascending. */
export function toggleGroupAssignment(current: number[], groupNum: number): number[] {
  const set = new Set(current);
  if (set.has(groupNum)) set.delete(groupNum);
  else set.add(groupNum);
  return Array.from(set).sort((a, b) => a - b);
}

/** Format M32 pan value (-100..+100) as "C", "L40", "R40". */
export function formatPan(pan: number): string {
  const rounded = Math.round(pan);
  if (rounded === 0) return 'C';
  return rounded < 0 ? `L${Math.abs(rounded)}` : `R${rounded}`;
}

/** Starter Worship / Live Band console template helper for "New Config from Template". */
export function createStarterBandConfig(name = 'Live Band – DL16 Starter'): ConsoleConfig {
  const cfg = newConsoleConfig(name);
  cfg.description = '16-input DL16 stagebox band template (4 vocals, drums, bass, guitars, stereo keys, speech, playback). Starting points – adjust by listening.';
  const patch: { ch: number; name: string; color: ScribbleColor; type: StageboxSourceType; phantom?: boolean; hpf?: number; dca?: number[]; mg?: number[] }[] = [
    { ch: 1, name: 'Lead Vox 1', color: 'red', type: 'Vocal mic (wired)', hpf: 100, dca: [1], mg: [2] },
    { ch: 2, name: 'Lead Vox 2', color: 'red', type: 'Vocal mic (wired)', hpf: 115, dca: [1], mg: [2] },
    { ch: 3, name: 'BV 1', color: 'magenta', type: 'Vocal mic (wired)', hpf: 120, dca: [1], mg: [2] },
    { ch: 4, name: 'BV 2', color: 'magenta', type: 'Vocal mic (wired)', hpf: 120, dca: [1], mg: [2] },
    { ch: 5, name: 'Kick', color: 'yellow', type: 'Acoustic drum kit', hpf: 35, dca: [3], mg: [1] },
    { ch: 6, name: 'Snare', color: 'yellow', type: 'Acoustic drum kit', hpf: 85, dca: [3], mg: [1] },
    { ch: 7, name: 'OH L', color: 'yellow', type: 'Acoustic drum kit', phantom: true, hpf: 180, dca: [3], mg: [1] },
    { ch: 8, name: 'OH R', color: 'yellow', type: 'Acoustic drum kit', phantom: true, hpf: 180, dca: [3], mg: [1] },
    { ch: 9, name: 'Bass DI', color: 'green', type: 'Bass', hpf: 35, dca: [2], mg: [1] },
    { ch: 10, name: 'Elec Gtr', color: 'green', type: 'Electric guitar', hpf: 90, dca: [2], mg: [1] },
    { ch: 11, name: 'Acoust DI', color: 'green', type: 'Acoustic guitar', phantom: true, hpf: 100, dca: [2], mg: [1] },
    { ch: 12, name: 'Keys L', color: 'blue', type: 'Keyboard', phantom: true, hpf: 50, dca: [4], mg: [1] },
    { ch: 13, name: 'Keys R', color: 'blue', type: 'Keyboard', phantom: true, hpf: 50, dca: [4], mg: [1] },
    { ch: 14, name: 'Host / Speech', color: 'cyan', type: 'Wireless mic', hpf: 120, dca: [6], mg: [3] },
    { ch: 15, name: 'Tracks L', color: 'white', type: 'Playback music', dca: [5], mg: [4] },
    { ch: 16, name: 'Tracks R', color: 'white', type: 'Playback music', dca: [5], mg: [4] },
  ];
  for (const row of patch) {
    const idx = row.ch - 1;
    cfg.channels[idx] = {
      ...cfg.channels[idx],
      name: row.name,
      color: row.color,
      source: `AES50-A ${row.ch}`,
      phantom: !!row.phantom,
      hpfOn: !!row.hpf,
      hpfFreq: row.hpf ?? 80,
      faderDb: row.ch <= 2 || row.ch === 14 ? 0 : -6,
      pan: row.name.endsWith(' L') ? -75 : row.name.endsWith(' R') ? 75 : 0,
      dca: row.dca ?? [],
      muteGroups: row.mg ?? [],
    };
    cfg.stagebox[idx] = {
      ...cfg.stagebox[idx],
      type: row.type,
      label: row.name,
      phantom: !!row.phantom,
      routedToChannel: row.ch,
    };
  }
  cfg.busNames = [
    'Mon 1 Lead',
    'Mon 2 BVs',
    'Mon 3 Drums',
    'Mon 4 Keys',
    'IEM 5 L',
    'IEM 6 R',
    'Host Wedge',
    'Sub / Aux',
    'Stream L',
    'Stream R',
    'Lobby',
    'Spare',
    'FX1 Hall',
    'FX2 Plate',
    'FX3 Delay',
    'FX4 Chorus',
  ];
  return cfg;
}
