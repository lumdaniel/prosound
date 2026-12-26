import { db } from './db';
import { defaultChannel, newConsoleConfig, newEvent, newInputList, newInputRow } from './defaults';
import type { ChannelPreset, EquipmentItem, M32Channel } from './types';
import { todayISO } from './utils';

const SEED_KEY = 'kv:seeded-v1';
const DEDUP_KEY = 'kv:seeded-dedup-v2';

let inflightSeed: Promise<void> | null = null;

/**
 * Seed the database with realistic sample content on first run only.
 * Guarded by an in-memory singleton promise AND deterministic IDs so React 19
 * StrictMode double-invocation can never insert duplicate sample records.
 */
export function ensureSeeded(): Promise<void> {
  if (!inflightSeed) {
    inflightSeed = runEnsureSeeded().finally(() => {
      inflightSeed = null;
    });
  }
  return inflightSeed;
}

async function runEnsureSeeded(): Promise<void> {
  const flag = await db.settings.get(SEED_KEY);
  if (!flag) {
    await seedSampleData();
    return;
  }
  // One-time cleanup if an earlier StrictMode mount duplicated sample records
  const deduped = await db.settings.get(DEDUP_KEY);
  if (!deduped) {
    await deduplicateSeededRecords();
    await db.settings.put({ key: DEDUP_KEY, value: Date.now() });
  }
}

async function deduplicateSeededRecords(): Promise<void> {
  await db.transaction(
    'rw',
    [db.events, db.consoleConfigs, db.inputLists, db.presets, db.equipment],
    async () => {
      const dedupByName = async <T extends { id: string; name: string; updatedAt: number }>(
        table: import('dexie').Table<T, string>,
      ) => {
        const all = await table.toArray();
        const seen = new Map<string, T>();
        const toDelete: string[] = [];
        for (const item of all.sort((a, b) => b.updatedAt - a.updatedAt)) {
          if (seen.has(item.name)) toDelete.push(item.id);
          else seen.set(item.name, item);
        }
        if (toDelete.length > 0) await table.bulkDelete(toDelete);
      };

      await dedupByName(db.events);
      await dedupByName(db.consoleConfigs);
      await dedupByName(db.inputLists);
      await dedupByName(db.presets);
      await dedupByName(db.equipment);
    },
  );
}

function ch(n: number, patch: Partial<M32Channel>): M32Channel {
  const base = defaultChannel(n);
  return { ...base, ...patch, eq: patch.eq ?? base.eq, gate: patch.gate ?? base.gate, comp: patch.comp ?? base.comp };
}

export function sampleChurchConsole() {
  const cfg = newConsoleConfig('Sunday Worship – Main Hall');
  cfg.id = 'cfg_seed_sunday_worship';
  cfg.description = 'Standard worship band layout on DL16 stagebox (AES50-A). Starting points – adjust by ear at soundcheck.';
  const vocalEq = (presence: number) => ({
    on: true,
    bands: [
      { type: 'LShv' as const, freq: 120, gain: -2, q: 0.7 },
      { type: 'PEQ' as const, freq: 350, gain: -2.5, q: 1.8 },
      { type: 'PEQ' as const, freq: presence, gain: 2, q: 1.2 },
      { type: 'HShv' as const, freq: 10000, gain: 1.5, q: 0.7 },
    ] as M32Channel['eq']['bands'],
  });
  const vocalComp = { on: true, mode: 'COMP' as const, threshold: -18, ratio: 3, knee: 2, attack: 10, release: 120, makeup: 2 };
  const rows: Partial<M32Channel>[] = [
    { name: 'Lead Vox M', color: 'red', source: 'AES50-A 1', gainDb: 32, hpfOn: true, hpfFreq: 100, eq: vocalEq(3000), comp: vocalComp, faderDb: 0, dca: [1], muteGroups: [2], gainNotes: 'SM58 – peaks around -12 dBFS when singing loud' },
    { name: 'Lead Vox F', color: 'red', source: 'AES50-A 2', gainDb: 30, hpfOn: true, hpfFreq: 120, eq: vocalEq(4000), comp: vocalComp, faderDb: 0, dca: [1], muteGroups: [2] },
    { name: 'BV 1', color: 'magenta', source: 'AES50-A 3', gainDb: 34, hpfOn: true, hpfFreq: 120, eq: vocalEq(3500), comp: { ...vocalComp, ratio: 4 }, faderDb: -5, dca: [1], muteGroups: [2] },
    { name: 'BV 2', color: 'magenta', source: 'AES50-A 4', gainDb: 34, hpfOn: true, hpfFreq: 120, eq: vocalEq(3500), comp: { ...vocalComp, ratio: 4 }, faderDb: -5, dca: [1], muteGroups: [2] },
    {
      name: 'Kick',
      color: 'yellow',
      source: 'AES50-A 5',
      gainDb: 22,
      hpfOn: true,
      hpfFreq: 40,
      faderDb: -3,
      dca: [3],
      muteGroups: [1],
      gate: { on: true, mode: 'GATE', threshold: -35, range: 30, attack: 0.5, hold: 40, release: 150 },
      eq: {
        on: true,
        bands: [
          { type: 'PEQ', freq: 60, gain: 3, q: 1.4 },
          { type: 'PEQ', freq: 350, gain: -5, q: 1.5 },
          { type: 'PEQ', freq: 3500, gain: 3, q: 1.6 },
          { type: 'HShv', freq: 10000, gain: -2, q: 0.7 },
        ],
      },
    },
    {
      name: 'Snare',
      color: 'yellow',
      source: 'AES50-A 6',
      gainDb: 26,
      hpfOn: true,
      hpfFreq: 90,
      faderDb: -4,
      dca: [3],
      muteGroups: [1],
      gate: { on: true, mode: 'GATE', threshold: -30, range: 25, attack: 0.5, hold: 30, release: 120 },
    },
    { name: 'OH L', color: 'yellow', source: 'AES50-A 7', gainDb: 30, phantom: true, hpfOn: true, hpfFreq: 200, pan: -60, faderDb: -8, dca: [3], muteGroups: [1] },
    { name: 'OH R', color: 'yellow', source: 'AES50-A 8', gainDb: 30, phantom: true, hpfOn: true, hpfFreq: 200, pan: 60, faderDb: -8, dca: [3], muteGroups: [1] },
    {
      name: 'Bass DI',
      color: 'green',
      source: 'AES50-A 9',
      gainDb: 12,
      hpfOn: true,
      hpfFreq: 35,
      faderDb: -3,
      dca: [2],
      muteGroups: [1],
      comp: { on: true, mode: 'COMP', threshold: -20, ratio: 4, knee: 2, attack: 20, release: 200, makeup: 2 },
    },
    { name: 'E-Gtr', color: 'green', source: 'AES50-A 10', gainDb: 28, hpfOn: true, hpfFreq: 90, faderDb: -6, dca: [2], muteGroups: [1] },
    { name: 'A-Gtr DI', color: 'green', source: 'AES50-A 11', gainDb: 14, phantom: true, hpfOn: true, hpfFreq: 100, faderDb: -6, dca: [2], muteGroups: [1] },
    { name: 'Keys L', color: 'blue', source: 'AES50-A 12', gainDb: 8, phantom: true, hpfOn: true, hpfFreq: 50, pan: -80, faderDb: -6, dca: [4], muteGroups: [1] },
    { name: 'Keys R', color: 'blue', source: 'AES50-A 13', gainDb: 8, phantom: true, hpfOn: true, hpfFreq: 50, pan: 80, faderDb: -6, dca: [4], muteGroups: [1] },
    { name: 'Pastor HH', color: 'cyan', source: 'AES50-A 14', gainDb: 28, hpfOn: true, hpfFreq: 120, eq: vocalEq(3000), comp: vocalComp, faderDb: 0, dca: [6], muteGroups: [3], gainNotes: 'Wireless handheld – check battery before service' },
    { name: 'Playback L', color: 'white', source: 'AES50-A 15', gainDb: 0, pan: -100, faderDb: -10, dca: [5], muteGroups: [4] },
    { name: 'Playback R', color: 'white', source: 'AES50-A 16', gainDb: 0, pan: 100, faderDb: -10, dca: [5], muteGroups: [4] },
  ];
  rows.forEach((r, i) => (cfg.channels[i] = ch(i + 1, r)));
  const types = [
    'Vocal mic (wired)',
    'Vocal mic (wired)',
    'Vocal mic (wired)',
    'Vocal mic (wired)',
    'Acoustic drum kit',
    'Acoustic drum kit',
    'Acoustic drum kit',
    'Acoustic drum kit',
    'Bass',
    'Electric guitar',
    'Acoustic guitar',
    'Keyboard',
    'Keyboard',
    'Wireless mic',
    'Playback music',
    'Playback music',
  ] as const;
  cfg.stagebox = cfg.stagebox.map((s, i) => ({
    ...s,
    type: types[i],
    label: rows[i].name ?? '',
    phantom: !!rows[i].phantom,
    routedToChannel: i + 1,
  }));
  cfg.busNames = [
    'Wedge Lead',
    'Wedge BVs',
    'Drum Fill',
    'Bass/Keys IEM',
    'Gtr IEM',
    'Pastor Wedge',
    'Stream L',
    'Stream R',
    'Lobby',
    'Kids Room',
    'Spare',
    'Spare',
    'FX1 Hall',
    'FX2 Plate',
    'FX3 Delay',
    'FX4 Room',
  ];
  return cfg;
}

const sampleEquipment = (): Omit<EquipmentItem, 'id' | 'createdAt' | 'updatedAt'>[] => [
  { name: 'Midas M32 Live', category: 'Digital mixing console', brand: 'Midas', model: 'M32 LIVE', quantity: 1, serial: '', condition: 'Excellent', location: 'FOH booth', notes: 'Firmware check before each event.' },
  { name: 'Midas DL16 Stagebox', category: 'Stagebox', brand: 'Midas', model: 'DL16', quantity: 1, serial: '', condition: 'Good', location: 'Stage left', notes: '16 in / 8 out, AES50.' },
  { name: 'Shure SM58', category: 'Microphone', brand: 'Shure', model: 'SM58', quantity: 6, serial: '', condition: 'Good', location: 'Mic case A', notes: 'Dynamic cardioid vocal.' },
  { name: 'Shure SM57', category: 'Microphone', brand: 'Shure', model: 'SM57', quantity: 4, serial: '', condition: 'Good', location: 'Mic case A', notes: 'Snare / guitar amp.' },
  { name: 'Shure Beta 52A', category: 'Microphone', brand: 'Shure', model: 'Beta 52A', quantity: 1, serial: '', condition: 'Excellent', location: 'Mic case B', notes: 'Kick drum.' },
  { name: 'Small diaphragm condenser pair', category: 'Microphone', brand: 'Rode', model: 'NT5', quantity: 2, serial: '', condition: 'Excellent', location: 'Mic case B', notes: 'Overheads / choir – needs phantom power.' },
  { name: 'Radial ProDI', category: 'DI box', brand: 'Radial', model: 'ProDI', quantity: 4, serial: '', condition: 'Good', location: 'Stage box tray', notes: 'Passive DI.' },
  { name: 'Active DI (stereo)', category: 'DI box', brand: 'Behringer', model: 'DI800', quantity: 1, serial: '', condition: 'Fair', location: 'Stage box tray', notes: '8-ch active DI for keys/playback.' },
  { name: 'Main PA tops', category: 'Speaker', brand: 'RCF', model: 'HDL 6-A', quantity: 4, serial: '', condition: 'Good', location: 'Flown', notes: 'Active line array.' },
  { name: 'Subwoofer 18"', category: 'Subwoofer', brand: 'RCF', model: 'SUB 8004-AS', quantity: 2, serial: '', condition: 'Good', location: 'Floor centre', notes: 'Fed from Matrix / Bus sub feed.' },
  { name: 'Floor wedge 12"', category: 'Monitor', brand: 'QSC', model: 'CP12', quantity: 4, serial: '', condition: 'Good', location: 'Stage', notes: 'Active wedges.' },
  { name: 'Wireless handheld system', category: 'Wireless system', brand: 'Shure', model: 'QLXD24/B58', quantity: 2, serial: '', condition: 'Excellent', location: 'Rack', notes: 'Rechargeable batteries.' },
  { name: 'XLR cable 10 m', category: 'Audio cable', brand: 'Generic', model: 'XLR-10', quantity: 24, serial: '', condition: 'Good', location: 'Cable trunk', notes: '' },
  { name: 'Cat5e AES50 cable 50 m', category: 'Audio cable', brand: 'Klark Teknik', model: 'NCAT5E-50M', quantity: 2, serial: '', condition: 'Good', location: 'Cable trunk', notes: 'Shielded – required for AES50.' },
  { name: 'Tall boom mic stand', category: 'Stand / accessory', brand: 'K&M', model: '210/9', quantity: 8, serial: '', condition: 'Good', location: 'Stand rack', notes: '' },
  { name: 'Power amplifier (passive monitors)', category: 'Amplifier', brand: 'Crown', model: 'XLS 2502', quantity: 1, serial: '', condition: 'Fair', location: 'Amp rack', notes: 'Bridge mode not used.' },
];

export async function seedSampleData() {
  const now = Date.now();
  const cfg = sampleChurchConsole();

  const list = newInputList('Sunday Worship Band – Input List');
  list.id = 'il_seed_sunday_worship';
  list.venue = 'Main Hall';
  const ilRows: [string, string, string, string, boolean, string][] = [
    ['Lead vocal (male)', 'Dynamic', 'Shure SM58', 'Tall boom', false, 'Wedge 1'],
    ['Lead vocal (female)', 'Dynamic', 'Shure SM58', 'Tall boom', false, 'Wedge 1'],
    ['Backing vocal 1', 'Dynamic', 'Shure SM58', 'Tall boom', false, 'Wedge 2'],
    ['Backing vocal 2', 'Dynamic', 'Shure SM58', 'Tall boom', false, 'Wedge 2'],
    ['Kick', 'Dynamic', 'Shure Beta 52A', 'Short boom', false, 'Drum fill'],
    ['Snare', 'Dynamic', 'Shure SM57', 'Short boom', false, 'Drum fill'],
    ['Overhead L', 'Condenser', 'Rode NT5', 'Overhead boom', true, '—'],
    ['Overhead R', 'Condenser', 'Rode NT5', 'Overhead boom', true, '—'],
    ['Bass', 'DI', 'Radial ProDI', 'None', false, 'IEM 4'],
    ['Electric guitar', 'Dynamic', 'Shure SM57', 'Short boom', false, 'IEM 5'],
    ['Acoustic guitar', 'DI', 'Active DI', 'None', true, 'Wedge 2'],
    ['Keys L', 'DI', 'DI800', 'None', true, 'IEM 4'],
    ['Keys R', 'DI', 'DI800', 'None', true, 'IEM 4'],
    ['Pastor (wireless)', 'Wireless handheld', 'QLXD24/B58', 'None', false, 'Pastor wedge'],
  ];
  list.rows = ilRows.map(([instrument, micType, micModel, stand, phantom, monitor], i) =>
    newInputRow(i + 1, {
      id: `row_seed_${i + 1}`,
      instrument,
      micType,
      micModel,
      stand: stand as never,
      phantom,
      monitor,
      stagebox: `DL16 ${i + 1}`,
    }),
  );

  const evt = newEvent({
    id: 'evt_seed_sunday_worship',
    name: 'Sunday Worship Service',
    date: todayISO(3),
    time: '09:30',
    venue: 'Main Hall',
    type: 'Church live band',
    status: 'confirmed',
    description: 'Full band worship set followed by sermon and closing song.',
    inputListId: list.id,
    monitorRequirements:
      'Lead vocals: wedge 1 (own voice + keys). BVs: wedge 2. Drummer: drum fill with kick, bass, click. Keys and bass on IEM.',
    soundcheckNotes: 'Band call 07:30. Line check 07:45. Full band soundcheck 08:00 – 08:45. Doors 09:00.',
    equipment: [
      { id: 'eq_seed_1', name: 'Midas M32 Live', quantity: 1, notes: '' },
      { id: 'eq_seed_2', name: 'Midas DL16 Stagebox', quantity: 1, notes: '' },
      { id: 'eq_seed_3', name: 'Shure SM58', quantity: 5, notes: '' },
      { id: 'eq_seed_4', name: 'Floor wedge 12"', quantity: 3, notes: '' },
    ],
    outputs: [
      { id: 'out_seed_1', output: 'Main LR', destination: 'Line array L/R', notes: 'System processor handles crossover' },
      { id: 'out_seed_2', output: 'Bus 1', destination: 'Wedge – lead vocals', notes: 'Pre-fader' },
      { id: 'out_seed_3', output: 'Bus 2', destination: 'Wedge – BVs', notes: 'Pre-fader' },
      { id: 'out_seed_4', output: 'Matrix 1', destination: 'Subwoofers', notes: 'Fed from LR' },
    ],
    crew: [
      { id: 'crew_seed_1', name: 'Sam', role: 'FOH engineer', contact: '' },
      { id: 'crew_seed_2', name: 'Jordan', role: 'Monitor / stage tech', contact: '' },
    ],
    checklist: [
      { id: 'chk_seed_1', text: 'Charge wireless mic batteries', done: true },
      { id: 'chk_seed_2', text: 'Load M32 scene / configuration', done: false },
      { id: 'chk_seed_3', text: 'Confirm set list and playback tracks', done: false },
      { id: 'chk_seed_4', text: 'Line check all inputs', done: false },
    ],
  });
  list.eventId = evt.id;
  cfg.eventId = evt.id;

  const evt2 = newEvent({
    id: 'evt_seed_school_concert',
    name: 'Spring School Concert',
    date: todayISO(12),
    time: '18:30',
    venue: 'School Auditorium',
    type: 'School concert',
    status: 'planning',
    description: 'Choir, string ensemble and student band.',
    monitorRequirements: 'One wedge for choir conductor, one for student band.',
  });
  const evt3 = newEvent({
    id: 'evt_seed_awards_night',
    name: 'Annual Awards Night',
    date: todayISO(25),
    time: '19:00',
    venue: 'Grand Ballroom',
    type: 'Award ceremony',
    status: 'planning',
    description: 'Lectern mic, 2 wireless handhelds, walk-up playback stings.',
  });

  const presetBase = defaultChannel(1);
  const preset = (
    id: string,
    name: string,
    category: string,
    description: string,
    patch: Partial<M32Channel>,
  ): ChannelPreset => ({
    id,
    name,
    category,
    description,
    channel: (({ ch: _c, ...rest }) => rest)({ ...presetBase, ...patch, name }),
    createdAt: now,
    updatedAt: now,
  });
  const presets = [
    preset('pre_seed_1', 'Male vocal – starting point', 'Vocal', 'HPF 100 Hz, gentle mud cut, 3 kHz presence, 3:1 compression. Adjust by ear.', cfg.channels[0]),
    preset('pre_seed_2', 'Female vocal – starting point', 'Vocal', 'HPF 120 Hz, 350 Hz cut, 4 kHz presence, 3:1 compression.', cfg.channels[1]),
    preset('pre_seed_3', 'Kick drum – punch', 'Drums', 'Gate on, 60 Hz thump, 350 Hz boxiness cut, 3.5 kHz beater click.', cfg.channels[4]),
    preset('pre_seed_4', 'Bass DI – even', 'Bass', 'HPF 35 Hz, 4:1 compression for consistent level.', cfg.channels[8]),
  ];

  await db.transaction(
    'rw',
    [db.settings, db.consoleConfigs, db.inputLists, db.events, db.equipment, db.presets, db.activity],
    async () => {
      await db.consoleConfigs.put(cfg);
      await db.inputLists.put(list);
      await db.events.bulkPut([evt, evt2, evt3]);
      await db.presets.bulkPut(presets);
      await db.equipment.bulkPut(
        sampleEquipment().map((e, i) => ({ ...e, id: `gear_seed_${i + 1}`, createdAt: now, updatedAt: now })),
      );
      await db.activity.bulkPut([
        { id: 'act_seed_1', at: now - 3_600_000, kind: 'console', action: 'created', label: cfg.name, refId: cfg.id },
        { id: 'act_seed_2', at: now - 1_800_000, kind: 'inputList', action: 'created', label: list.name, refId: list.id },
        { id: 'act_seed_3', at: now - 600_000, kind: 'event', action: 'created', label: evt.name, refId: evt.id },
      ]);
      await db.settings.put({ key: SEED_KEY, value: now });
      await db.settings.put({ key: DEDUP_KEY, value: now });
    },
  );
}
