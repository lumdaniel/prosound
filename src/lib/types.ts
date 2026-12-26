/**
 * ProSound core domain types.
 * All persisted entities carry `id`, `createdAt` and `updatedAt` (epoch ms).
 */

export type ID = string;

export interface Timestamps {
  createdAt: number;
  updatedAt: number;
}

/* ------------------------------------------------------------------ */
/* Settings                                                            */
/* ------------------------------------------------------------------ */
export type ThemeMode = 'dark' | 'light';
export type AIProvider = 'offline' | 'gemini' | 'openai';

export interface AppSettings {
  theme: ThemeMode;
  animations: boolean;
  engineerName: string;
  organisation: string;
  defaultVenue: string;
  aiProvider: AIProvider;
  geminiApiKey: string;
  geminiModel: string;
  openaiBaseUrl: string;
  openaiApiKey: string;
  openaiModel: string;
  sidebarCollapsed: boolean;
  onboarded: boolean;
}

/* ------------------------------------------------------------------ */
/* Midas M32                                                           */
/* ------------------------------------------------------------------ */
export type EqBandType = 'LCut' | 'LShv' | 'PEQ' | 'VEQ' | 'HShv' | 'HCut';

export interface EqBand {
  type: EqBandType;
  freq: number; // Hz 20..20000
  gain: number; // dB -15..+15
  q: number; // 0.3..10
}

export interface ChannelEq {
  on: boolean;
  /** Exactly 4 bands: Low, Low-Mid, High-Mid, High */
  bands: [EqBand, EqBand, EqBand, EqBand];
}

export type GateMode = 'EXP2' | 'EXP3' | 'EXP4' | 'GATE' | 'DUCK';

export interface GateSettings {
  on: boolean;
  mode: GateMode;
  threshold: number; // dB -80..0
  range: number; // dB 3..60
  attack: number; // ms 0..120
  hold: number; // ms 0.02..2000
  release: number; // ms 5..4000
}

export interface CompSettings {
  on: boolean;
  mode: 'COMP' | 'EXP';
  threshold: number; // dB -60..0
  ratio: number; // 1.1..100
  knee: number; // 0..5
  attack: number; // ms 0..120
  release: number; // ms 5..4000
  makeup: number; // dB 0..24
}

export type ScribbleColor = 'off' | 'red' | 'green' | 'yellow' | 'blue' | 'magenta' | 'cyan' | 'white';

export interface M32Channel {
  ch: number; // 1..32
  name: string;
  color: ScribbleColor;
  source: string; // e.g. "Local 1", "AES50-A 1", "DL16 In 3"
  gainDb: number; // preamp gain -12..+60
  gainNotes: string;
  phantom: boolean;
  polarity: boolean; // true = inverted
  hpfOn: boolean;
  hpfFreq: number; // 20..400 Hz
  eq: ChannelEq;
  gate: GateSettings;
  comp: CompSettings;
  pan: number; // -100 (L) .. +100 (R)
  faderDb: number; // -90 (−∞) .. +10
  faderNotes: string;
  mute: boolean;
  dca: number[]; // 1..8
  muteGroups: number[]; // 1..6
  notes: string;
}

export type StageboxSourceType =
  | 'Vocal mic (wired)'
  | 'Wireless mic'
  | 'Instrument mic'
  | 'Keyboard'
  | 'Acoustic guitar'
  | 'Electric guitar'
  | 'Bass'
  | 'Electronic drums'
  | 'Acoustic drum kit'
  | 'Playback music'
  | 'Talkback'
  | 'Ambient / audience mic'
  | 'Other'
  | 'Unassigned';

export interface StageboxInput {
  input: number; // 1..16
  type: StageboxSourceType;
  label: string;
  micModel: string;
  phantom: boolean;
  routedToChannel: number | null; // 1..32
  notes: string;
}

/** A complete saved console configuration ("scene" style project) */
export interface ConsoleConfig extends Timestamps {
  id: ID;
  name: string;
  description: string;
  eventId?: ID | null;
  channels: M32Channel[]; // 32
  stagebox: StageboxInput[]; // 16
  dcaNames: string[]; // 8
  muteGroupNames: string[]; // 6
  busNames: string[]; // 16
}

/** Single-channel preset that can be recalled onto any channel */
export interface ChannelPreset extends Timestamps {
  id: ID;
  name: string;
  category: string; // e.g. "Vocal", "Drums", "Keys"
  description: string;
  channel: Omit<M32Channel, 'ch'>;
}

/* ------------------------------------------------------------------ */
/* Events                                                              */
/* ------------------------------------------------------------------ */
export type EventType =
  | 'Church service'
  | 'Church live band'
  | 'School concert'
  | 'Stage performance'
  | 'VIP speech'
  | 'Corporate event'
  | 'Award ceremony'
  | 'Live music performance';

export const EVENT_TYPES: EventType[] = [
  'Church service',
  'Church live band',
  'School concert',
  'Stage performance',
  'VIP speech',
  'Corporate event',
  'Award ceremony',
  'Live music performance',
];

export type EventStatus = 'planning' | 'confirmed' | 'completed' | 'cancelled';

export interface CrewMember {
  id: ID;
  name: string;
  role: string;
  contact: string;
}

export interface ChecklistItem {
  id: ID;
  text: string;
  done: boolean;
}

export interface EquipmentLine {
  id: ID;
  name: string;
  quantity: number;
  equipmentId?: ID | null; // link to inventory (optional)
  notes: string;
}

export interface OutputLine {
  id: ID;
  output: string; // e.g. "Main LR", "Bus 1"
  destination: string; // e.g. "FOH line array", "Vocal wedge 1"
  notes: string;
}

export interface EventProject extends Timestamps {
  id: ID;
  name: string;
  date: string; // ISO yyyy-mm-dd
  time: string; // HH:mm
  venue: string;
  type: EventType;
  status: EventStatus;
  description: string;
  equipment: EquipmentLine[];
  inputListId?: ID | null;
  outputs: OutputLine[];
  monitorRequirements: string;
  soundcheckNotes: string;
  crew: CrewMember[];
  checklist: ChecklistItem[];
  notes: string;
}

/* ------------------------------------------------------------------ */
/* Stage input list                                                    */
/* ------------------------------------------------------------------ */
export type StandType = 'None' | 'Tall boom' | 'Short boom' | 'Straight' | 'Desk / lectern' | 'Clip / mount' | 'Overhead boom';

export interface InputRow {
  id: ID;
  channel: number;
  instrument: string;
  micType: string; // e.g. "Dynamic", "Condenser", "DI", "Wireless handheld"
  micModel: string;
  stand: StandType;
  stagebox: string; // e.g. "SB 1"
  phantom: boolean;
  monitor: string; // monitor mix requirement
  notes: string;
}

export interface InputList extends Timestamps {
  id: ID;
  name: string;
  eventId?: ID | null;
  venue: string;
  rows: InputRow[];
  notes: string;
}

/* ------------------------------------------------------------------ */
/* Soundcheck                                                          */
/* ------------------------------------------------------------------ */
export interface SoundcheckSession extends Timestamps {
  id: ID;
  name: string;
  eventId?: ID | null;
  /** taskId -> completed */
  completed: Record<string, boolean>;
  /** taskId -> note */
  taskNotes: Record<string, string>;
  notes: string;
}

/* ------------------------------------------------------------------ */
/* Equipment inventory                                                 */
/* ------------------------------------------------------------------ */
export type EquipmentCategory =
  | 'Digital mixing console'
  | 'Analog mixing console'
  | 'Stagebox'
  | 'Microphone'
  | 'DI box'
  | 'Speaker'
  | 'Subwoofer'
  | 'Amplifier'
  | 'Monitor'
  | 'Wireless system'
  | 'Audio cable'
  | 'Stand / accessory';

export const EQUIPMENT_CATEGORIES: EquipmentCategory[] = [
  'Digital mixing console',
  'Analog mixing console',
  'Stagebox',
  'Microphone',
  'DI box',
  'Speaker',
  'Subwoofer',
  'Amplifier',
  'Monitor',
  'Wireless system',
  'Audio cable',
  'Stand / accessory',
];

export type EquipmentCondition = 'Excellent' | 'Good' | 'Fair' | 'Needs repair' | 'Out of service';

export interface EquipmentItem extends Timestamps {
  id: ID;
  name: string;
  category: EquipmentCategory;
  brand: string;
  model: string;
  quantity: number;
  serial: string;
  condition: EquipmentCondition;
  location: string;
  notes: string;
}

/* ------------------------------------------------------------------ */
/* Notes & AI                                                          */
/* ------------------------------------------------------------------ */
export interface Note extends Timestamps {
  id: ID;
  title: string;
  body: string;
  tags: string[];
  pinned: boolean;
}

export interface ChatMessage {
  id: ID;
  role: 'user' | 'assistant';
  content: string;
  createdAt: number;
  provider?: AIProvider;
  error?: boolean;
}

export interface ChatThread extends Timestamps {
  id: ID;
  title: string;
  messages: ChatMessage[];
}

/** Activity log entry for "recent sessions" on the dashboard */
export interface ActivityEntry {
  id: ID;
  at: number;
  kind: 'event' | 'console' | 'preset' | 'inputList' | 'soundcheck' | 'equipment' | 'note' | 'backup' | 'ai';
  action: 'created' | 'updated' | 'deleted' | 'completed' | 'imported' | 'exported';
  label: string;
  refId?: ID;
}
