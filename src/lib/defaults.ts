import type {
  ChannelEq,
  CompSettings,
  ConsoleConfig,
  EventProject,
  GateSettings,
  InputList,
  InputRow,
  M32Channel,
  StageboxInput,
  AppSettings,
} from './types';
import { uid } from './utils';

/** Factory defaults for every persisted entity. Keep these pure. */

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'dark',
  animations: true,
  engineerName: '',
  organisation: '',
  defaultVenue: '',
  aiProvider: 'offline',
  geminiApiKey: '',
  geminiModel: 'gemini-2.5-flash',
  openaiBaseUrl: 'https://api.openai.com/v1',
  openaiApiKey: '',
  openaiModel: 'gpt-4o-mini',
  sidebarCollapsed: false,
  onboarded: false,
};

export function defaultEq(): ChannelEq {
  return {
    on: true,
    bands: [
      { type: 'LShv', freq: 100, gain: 0, q: 0.7 },
      { type: 'PEQ', freq: 400, gain: 0, q: 1.4 },
      { type: 'PEQ', freq: 2500, gain: 0, q: 1.4 },
      { type: 'HShv', freq: 10000, gain: 0, q: 0.7 },
    ],
  };
}

export function defaultGate(): GateSettings {
  return { on: false, mode: 'GATE', threshold: -50, range: 40, attack: 1, hold: 50, release: 200 };
}

export function defaultComp(): CompSettings {
  return { on: false, mode: 'COMP', threshold: -20, ratio: 3, knee: 2, attack: 10, release: 150, makeup: 0 };
}

export function defaultChannel(ch: number): M32Channel {
  return {
    ch,
    name: `Ch ${String(ch).padStart(2, '0')}`,
    color: 'off',
    source: `Local ${ch}`,
    gainDb: 0,
    gainNotes: '',
    phantom: false,
    polarity: false,
    hpfOn: false,
    hpfFreq: 80,
    eq: defaultEq(),
    gate: defaultGate(),
    comp: defaultComp(),
    pan: 0,
    faderDb: -90,
    faderNotes: '',
    mute: false,
    dca: [],
    muteGroups: [],
    notes: '',
  };
}

export function defaultStageboxInput(input: number): StageboxInput {
  return {
    input,
    type: 'Unassigned',
    label: '',
    micModel: '',
    phantom: false,
    routedToChannel: input,
    notes: '',
  };
}

export function newConsoleConfig(name = 'New M32 configuration'): ConsoleConfig {
  const now = Date.now();
  return {
    id: uid('cfg'),
    name,
    description: '',
    eventId: null,
    channels: Array.from({ length: 32 }, (_, i) => defaultChannel(i + 1)),
    stagebox: Array.from({ length: 16 }, (_, i) => defaultStageboxInput(i + 1)),
    dcaNames: ['Vocals', 'Band', 'Drums', 'Keys', 'Playback', 'Speech', 'FX', 'Spare'],
    muteGroupNames: ['Band', 'Vocals', 'Speech mics', 'Playback', 'FX', 'Stage'],
    busNames: Array.from({ length: 16 }, (_, i) => `Bus ${i + 1}`),
    createdAt: now,
    updatedAt: now,
  };
}

export function newInputRow(channel: number, partial: Partial<InputRow> = {}): InputRow {
  return {
    id: uid('row'),
    channel,
    instrument: '',
    micType: 'Dynamic',
    micModel: '',
    stand: 'Tall boom',
    stagebox: `SB ${channel}`,
    phantom: false,
    monitor: '',
    notes: '',
    ...partial,
  };
}

export function newInputList(name = 'New input list'): InputList {
  const now = Date.now();
  return { id: uid('il'), name, eventId: null, venue: '', rows: [], notes: '', createdAt: now, updatedAt: now };
}

export function newEvent(partial: Partial<EventProject> = {}): EventProject {
  const now = Date.now();
  return {
    id: uid('evt'),
    name: '',
    date: new Date().toISOString().slice(0, 10),
    time: '18:00',
    venue: '',
    type: 'Church service',
    status: 'planning',
    description: '',
    equipment: [],
    inputListId: null,
    outputs: [],
    monitorRequirements: '',
    soundcheckNotes: '',
    crew: [],
    checklist: [],
    notes: '',
    createdAt: now,
    updatedAt: now,
    ...partial,
  };
}
