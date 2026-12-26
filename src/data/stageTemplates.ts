import type { HeroImage } from '@/components/ui';
import { newInputList, newInputRow } from '@/lib/defaults';
import type { EventType, InputList, InputRow, StandType } from '@/lib/types';

/** Canonical microphone / input source types for stage input lists. */
export const MIC_TYPES = [
  'Dynamic',
  'Condenser',
  'Ribbon',
  'DI',
  'Wireless handheld',
  'Wireless lapel',
  'Wireless headset',
  'Line',
] as const;

export type MicType = (typeof MIC_TYPES)[number];

/** Canonical microphone stand types matching StandType in types.ts. */
export const STAND_TYPES: StandType[] = [
  'None',
  'Tall boom',
  'Short boom',
  'Straight',
  'Desk / lectern',
  'Clip / mount',
  'Overhead boom',
];

/** Common live-sound microphones and DIs for fast autocomplete in the editor. */
export const COMMON_MIC_MODELS: string[] = [
  'Shure SM58',
  'Shure SM57',
  'Shure Beta 52A',
  'Shure Beta 58A',
  'Shure Beta 91A',
  'Shure Beta 87A',
  'Shure KSM9',
  'Shure MX418 Gooseneck',
  'Shure QLXD24/B58',
  'Shure QLXD14/WL185',
  'Shure QLXD14/SM35',
  'Sennheiser e604',
  'Sennheiser e835',
  'Sennheiser e935',
  'Sennheiser e945',
  'Sennheiser e906',
  'Sennheiser MD 421-II',
  'Sennheiser EW-DX 835',
  'Rode NT5',
  'Neumann KM 184',
  'AKG C414 XLII',
  'AKG D112 MkII',
  'Audix D6',
  'Audix i5',
  'Audix OM5',
  'Audio-Technica AT4050',
  'Audio-Technica Pro 37',
  'DPA 4099',
  'Royer R-121',
  'AEA R84',
  'Beyerdynamic M 160',
  'Radial ProDI',
  'Radial ProD2',
  'Radial J48 Active DI',
  'Radial USB-Pro',
  'BSS AR-133',
  'Klark Teknik DN100',
  'Behringer DI800',
];

export type PresetCategory =
  | 'Drums & Percussion'
  | 'Guitars & Bass'
  | 'Keys & Playback'
  | 'Vocals & Choir'
  | 'Speech & Utility';

export type PresetIconKey =
  | 'drum'
  | 'mic'
  | 'guitar'
  | 'bass'
  | 'piano'
  | 'wireless'
  | 'lectern'
  | 'users'
  | 'play'
  | 'headset'
  | 'di'
  | 'ribbon';

export interface InstrumentPreset {
  id: string;
  label: string;
  instrument: string;
  category: PresetCategory;
  icon: PresetIconKey;
  micType: MicType;
  micModel: string;
  stand: StandType;
  phantom: boolean;
  monitor: string;
  notes: string;
  /** When present, stereo-pair expansion can create L and R channels in one drop/click. */
  stereoPair?: [string, string];
}

/**
 * Quick-add instrument palette presets with practical live-sound starting points.
 * Always confirm phantom power requirements with the actual mic/DI on stage.
 */
export const INSTRUMENT_PRESETS: InstrumentPreset[] = [
  {
    id: 'kick',
    label: 'Kick',
    instrument: 'Kick',
    category: 'Drums & Percussion',
    icon: 'drum',
    micType: 'Dynamic',
    micModel: 'Shure Beta 52A',
    stand: 'Short boom',
    phantom: false,
    monitor: 'Drum fill',
    notes: 'Inside port hole, angled toward beater',
  },
  {
    id: 'snare',
    label: 'Snare',
    instrument: 'Snare',
    category: 'Drums & Percussion',
    icon: 'drum',
    micType: 'Dynamic',
    micModel: 'Shure SM57',
    stand: 'Short boom',
    phantom: false,
    monitor: 'Drum fill',
    notes: '2 fingers above rim aimed toward centre',
  },
  {
    id: 'hi-hat',
    label: 'Hi-hat',
    instrument: 'Hi-hat',
    category: 'Drums & Percussion',
    icon: 'drum',
    micType: 'Condenser',
    micModel: 'Rode NT5',
    stand: 'Short boom',
    phantom: true,
    monitor: '—',
    notes: 'SDC condenser +48V; aim away from snare',
  },
  {
    id: 'toms',
    label: 'Toms',
    instrument: 'Tom',
    category: 'Drums & Percussion',
    icon: 'drum',
    micType: 'Dynamic',
    micModel: 'Sennheiser e604',
    stand: 'Clip / mount',
    phantom: false,
    monitor: 'Drum fill',
    notes: 'Rim clip mount',
  },
  {
    id: 'overheads',
    label: 'Overheads',
    instrument: 'Overhead',
    category: 'Drums & Percussion',
    icon: 'drum',
    micType: 'Condenser',
    micModel: 'Rode NT5',
    stand: 'Overhead boom',
    phantom: true,
    monitor: '—',
    notes: 'Matched SDC pair +48V; equidistant from snare',
    stereoPair: ['Overhead L', 'Overhead R'],
  },
  {
    id: 'e-drums',
    label: 'E-drums L/R',
    instrument: 'E-drums',
    category: 'Drums & Percussion',
    icon: 'drum',
    micType: 'DI',
    micModel: 'Radial ProD2',
    stand: 'None',
    phantom: false,
    monitor: 'Drum fill / IEM',
    notes: 'Module main L/R outputs via passive stereo DI',
    stereoPair: ['E-drums L', 'E-drums R'],
  },
  {
    id: 'bass-di',
    label: 'Bass DI',
    instrument: 'Bass DI',
    category: 'Guitars & Bass',
    icon: 'bass',
    micType: 'DI',
    micModel: 'Radial ProDI',
    stand: 'None',
    phantom: false,
    monitor: 'Bass / Drum wedge',
    notes: 'Pre-EQ DI output or inline before amp',
  },
  {
    id: 'electric-guitar',
    label: 'Electric guitar',
    instrument: 'Electric guitar',
    category: 'Guitars & Bass',
    icon: 'guitar',
    micType: 'Dynamic',
    micModel: 'Shure SM57',
    stand: 'Short boom',
    phantom: false,
    monitor: 'Gtr wedge / IEM',
    notes: 'Where dust cap meets cone, 1–2 cm from grille',
  },
  {
    id: 'guitar-ribbon',
    label: 'Guitar cab (Ribbon)',
    instrument: 'Guitar cab (Ribbon)',
    category: 'Guitars & Bass',
    icon: 'ribbon',
    micType: 'Ribbon',
    micModel: 'Royer R-121',
    stand: 'Short boom',
    phantom: false,
    monitor: 'Gtr wedge / IEM',
    notes: 'DO NOT engage +48V on passive ribbon mics',
  },
  {
    id: 'acoustic-guitar-di',
    label: 'Acoustic guitar DI',
    instrument: 'Acoustic guitar',
    category: 'Guitars & Bass',
    icon: 'guitar',
    micType: 'DI',
    micModel: 'Radial J48 Active DI',
    stand: 'None',
    phantom: true,
    monitor: 'Vocal / Gtr wedge',
    notes: '+48V required for active DI box',
  },
  {
    id: 'keys-lr',
    label: 'Keys L/R',
    instrument: 'Keys',
    category: 'Keys & Playback',
    icon: 'piano',
    micType: 'DI',
    micModel: 'Radial ProD2',
    stand: 'None',
    phantom: false,
    monitor: 'Keys IEM / wedge',
    notes: 'Stereo passive DI; engage ground lift if hum occurs',
    stereoPair: ['Keys L', 'Keys R'],
  },
  {
    id: 'playback-lr',
    label: 'Playback L/R',
    instrument: 'Playback',
    category: 'Keys & Playback',
    icon: 'play',
    micType: 'Line',
    micModel: 'Radial USB-Pro / Line DI',
    stand: 'None',
    phantom: false,
    monitor: 'Band wedges / IEM',
    notes: 'Laptop / backing tracks isolated transformer feed',
    stereoPair: ['Playback L', 'Playback R'],
  },
  {
    id: 'lead-vocal',
    label: 'Lead vocal',
    instrument: 'Lead vocal',
    category: 'Vocals & Choir',
    icon: 'mic',
    micType: 'Dynamic',
    micModel: 'Shure SM58',
    stand: 'Tall boom',
    phantom: false,
    monitor: 'Lead vocal wedge',
    notes: 'Cardioid dynamic; wedge directly on-axis behind mic (180°)',
  },
  {
    id: 'bv',
    label: 'BV',
    instrument: 'Backing vocal',
    category: 'Vocals & Choir',
    icon: 'mic',
    micType: 'Dynamic',
    micModel: 'Shure SM58',
    stand: 'Tall boom',
    phantom: false,
    monitor: 'BV wedge',
    notes: 'Cardioid dynamic',
  },
  {
    id: 'choir',
    label: 'Choir',
    instrument: 'Choir mic',
    category: 'Vocals & Choir',
    icon: 'users',
    micType: 'Condenser',
    micModel: 'Rode NT5',
    stand: 'Tall boom',
    phantom: true,
    monitor: 'None (FOH only)',
    notes: 'Condenser +48V; follow 3:1 spacing rule, keep out of wedges',
  },
  {
    id: 'wireless-handheld',
    label: 'Wireless handheld',
    instrument: 'Wireless handheld',
    category: 'Speech & Utility',
    icon: 'wireless',
    micType: 'Wireless handheld',
    micModel: 'Shure QLXD24/B58',
    stand: 'Straight',
    phantom: false,
    monitor: 'Stage foldback',
    notes: 'Check RF coordination & fresh battery before doors',
  },
  {
    id: 'lapel-headset',
    label: 'Lapel / headset',
    instrument: 'Presenter lapel / headset',
    category: 'Speech & Utility',
    icon: 'headset',
    micType: 'Wireless lapel',
    micModel: 'Shure QLXD14/WL185',
    stand: 'None',
    phantom: false,
    monitor: 'Minimal foldback',
    notes: 'Clip 15 cm below chin; ring out monitors carefully',
  },
  {
    id: 'lectern',
    label: 'Lectern',
    instrument: 'Lectern',
    category: 'Speech & Utility',
    icon: 'lectern',
    micType: 'Condenser',
    micModel: 'Shure MX418 Gooseneck',
    stand: 'Desk / lectern',
    phantom: true,
    monitor: 'None (avoid feedback)',
    notes: 'Gooseneck condenser +48V; engage HPF around 120 Hz',
  },
  {
    id: 'talkback',
    label: 'Talkback',
    instrument: 'Talkback',
    category: 'Speech & Utility',
    icon: 'mic',
    micType: 'Dynamic',
    micModel: 'Shure SM58 (switched)',
    stand: 'Desk / lectern',
    phantom: false,
    monitor: 'All wedges / IEMs (unassign LR)',
    notes: 'FOH/Monitor talkback – unassign from Main LR!',
  },
];

export interface StageTemplateRow {
  instrument: string;
  micType: MicType;
  micModel: string;
  stand: StandType;
  stagebox?: string;
  phantom: boolean;
  monitor: string;
  notes?: string;
  icon: PresetIconKey;
}

export interface StageTemplate {
  id: string;
  name: string;
  shortName: string;
  eventType: EventType;
  heroImage: HeroImage;
  recommendedVenue: string;
  description: string;
  notes: string;
  highlights: string[];
  rows: StageTemplateRow[];
}

/**
 * Complete, production-ready stage templates for common live-sound scenarios.
 */
export const STAGE_TEMPLATES: StageTemplate[] = [
  {
    id: 'church-worship-band',
    name: 'Church worship band (full band)',
    shortName: 'Worship Band',
    eventType: 'Church live band',
    heroImage: 'worship',
    recommendedVenue: 'Main Sanctuary',
    description:
      '18-channel modern worship setup with full acoustic drum kit, bass, electric & acoustic guitars, stereo keys, four vocals, pastor wireless, and backing tracks.',
    notes:
      'Patch Channels 1–16 on primary DL16 stagebox (AES50-A) and Playback/Talkback locally at FOH or secondary stagebox. Verify +48V channels before unmuting PA.',
    highlights: ['4 Vocals + Pastor RF', '6-mic Drum Kit', 'Stereo Keys & Tracks', 'Active DIs (+48V)'],
    rows: [
      { instrument: 'Lead Vocal 1 (WL)', micType: 'Dynamic', micModel: 'Shure Beta 58A', stand: 'Tall boom', phantom: false, monitor: 'Wedge 1 / IEM 1', notes: 'Worship leader centre stage', icon: 'mic' },
      { instrument: 'Lead Vocal 2', micType: 'Dynamic', micModel: 'Shure SM58', stand: 'Tall boom', phantom: false, monitor: 'Wedge 1 / IEM 2', notes: 'Co-lead downstage', icon: 'mic' },
      { instrument: 'Backing Vocal 1', micType: 'Dynamic', micModel: 'Shure SM58', stand: 'Tall boom', phantom: false, monitor: 'Wedge 2', notes: 'Stage left BV', icon: 'mic' },
      { instrument: 'Backing Vocal 2', micType: 'Dynamic', micModel: 'Shure SM58', stand: 'Tall boom', phantom: false, monitor: 'Wedge 2', notes: 'Keys vocal boom', icon: 'mic' },
      { instrument: 'Kick Drum', micType: 'Dynamic', micModel: 'Shure Beta 52A', stand: 'Short boom', phantom: false, monitor: 'Drum IEM / Sub fill', notes: 'Just inside port hole', icon: 'drum' },
      { instrument: 'Snare Top', micType: 'Dynamic', micModel: 'Shure SM57', stand: 'Short boom', phantom: false, monitor: 'Drum IEM', notes: 'Angled away from hi-hat', icon: 'drum' },
      { instrument: 'Rack Tom', micType: 'Dynamic', micModel: 'Sennheiser e604', stand: 'Clip / mount', phantom: false, monitor: 'Drum IEM', notes: 'Rim clip', icon: 'drum' },
      { instrument: 'Floor Tom', micType: 'Dynamic', micModel: 'Sennheiser e604', stand: 'Clip / mount', phantom: false, monitor: 'Drum IEM', notes: 'Rim clip', icon: 'drum' },
      { instrument: 'Overhead L', micType: 'Condenser', micModel: 'Rode NT5', stand: 'Overhead boom', phantom: true, monitor: '—', notes: 'HPF 200 Hz if cymbal-only', icon: 'drum' },
      { instrument: 'Overhead R', micType: 'Condenser', micModel: 'Rode NT5', stand: 'Overhead boom', phantom: true, monitor: '—', notes: 'Match distance to snare with OH L', icon: 'drum' },
      { instrument: 'Bass DI', micType: 'DI', micModel: 'Radial J48 Active DI', stand: 'None', phantom: true, monitor: 'Bass IEM / Drum IEM', notes: '+48V active DI before pedalboard out', icon: 'bass' },
      { instrument: 'Electric Guitar', micType: 'Dynamic', micModel: 'Sennheiser e906', stand: 'Short boom', phantom: false, monitor: 'Gtr IEM', notes: 'Draped or short stand on iso cab', icon: 'guitar' },
      { instrument: 'Acoustic Guitar DI', micType: 'DI', micModel: 'Radial J48 Active DI', stand: 'None', phantom: true, monitor: 'Wedge 1 / IEM 1', notes: 'Worship leader acoustic', icon: 'guitar' },
      { instrument: 'Keys L', micType: 'DI', micModel: 'Radial ProD2', stand: 'None', phantom: false, monitor: 'Keys IEM', notes: 'Main stage piano + pads L', icon: 'piano' },
      { instrument: 'Keys R', micType: 'DI', micModel: 'Radial ProD2', stand: 'None', phantom: false, monitor: 'Keys IEM', notes: 'Main stage piano + pads R', icon: 'piano' },
      { instrument: 'Pastor Headset / HH', micType: 'Wireless headset', micModel: 'Shure QLXD14/SM35', stand: 'None', phantom: false, monitor: 'Pastor wedge', notes: 'Mute Group 3 during worship set', icon: 'headset' },
      { instrument: 'Tracks / Playback L', micType: 'Line', micModel: 'Radial USB-Pro', stand: 'None', phantom: false, monitor: 'Band IEMs', notes: 'Backing stems L', icon: 'play' },
      { instrument: 'Tracks / Playback R', micType: 'Line', micModel: 'Radial USB-Pro', stand: 'None', phantom: false, monitor: 'Band IEMs', notes: 'Backing stems R (keep click separate!)', icon: 'play' },
    ],
  },
  {
    id: 'small-church-service',
    name: 'Small church service (speech + acoustic + playback)',
    shortName: 'Small Service',
    eventType: 'Church service',
    heroImage: 'microphones',
    recommendedVenue: 'Chapel / Fellowship Hall',
    description:
      'Compact 9-channel setup tailored for spoken liturgy, sermon, acoustic guitar + digital piano worship duo, and walk-in/communion playback.',
    notes:
      'Fits comfortably on a single 16-ch stagebox with spare channels. Engage 100–120 Hz HPF on all speech and vocal channels.',
    highlights: ['Lectern + Pastor Lapel', 'Acoustic Duo + Cajon', 'Stereo Piano & Playback', 'Single 16-ch Stagebox'],
    rows: [
      { instrument: 'Pastor Wireless Lapel', micType: 'Wireless lapel', micModel: 'Shure QLXD14/WL185', stand: 'None', phantom: false, monitor: 'None', notes: 'Primary sermon mic – fresh batteries', icon: 'headset' },
      { instrument: 'Lectern Gooseneck', micType: 'Condenser', micModel: 'Shure MX418 Gooseneck', stand: 'Desk / lectern', phantom: true, monitor: 'None', notes: 'Scripture readings & backup for pastor', icon: 'lectern' },
      { instrument: 'Roving Wireless HH', micType: 'Wireless handheld', micModel: 'Shure QLXD24/B58', stand: 'Straight', phantom: false, monitor: 'Stage wedge 1', notes: 'Announcements & congregation prayer', icon: 'wireless' },
      { instrument: 'Worship Vocal 1', micType: 'Dynamic', micModel: 'Shure SM58', stand: 'Tall boom', phantom: false, monitor: 'Stage wedge 1', notes: 'Acoustic guitarist vocal', icon: 'mic' },
      { instrument: 'Worship Vocal 2', micType: 'Dynamic', micModel: 'Shure SM58', stand: 'Tall boom', phantom: false, monitor: 'Stage wedge 2', notes: 'Pianist vocal', icon: 'mic' },
      { instrument: 'Acoustic Guitar DI', micType: 'DI', micModel: 'BSS AR-133', stand: 'None', phantom: true, monitor: 'Stage wedge 1', notes: 'Active DI +48V', icon: 'guitar' },
      { instrument: 'Digital Piano Mono/L', micType: 'DI', micModel: 'Radial ProD2', stand: 'None', phantom: false, monitor: 'Stage wedge 2', notes: 'Use L/Mono if running mono PA', icon: 'piano' },
      { instrument: 'Playback L', micType: 'Line', micModel: 'Line DI L', stand: 'None', phantom: false, monitor: 'Stage wedge 1', notes: 'Pre/post-service & hymn backing L', icon: 'play' },
      { instrument: 'Playback R', micType: 'Line', micModel: 'Line DI R', stand: 'None', phantom: false, monitor: 'Stage wedge 1', notes: 'Pre/post-service & hymn backing R', icon: 'play' },
    ],
  },
  {
    id: 'school-concert',
    name: 'School concert (choir, piano, strings, student band, MC, playback)',
    shortName: 'School Concert',
    eventType: 'School concert',
    heroImage: 'events',
    recommendedVenue: 'School Auditorium',
    description:
      'Versatile 18-channel festival plot handling quick changeovers between choir, acoustic piano, string ensemble, student pop/rock band, and MC announcements.',
    notes:
      'Keep Choir and String condensers out of stage monitor wedges entirely to prevent feedback. Use console Mute Groups per ensemble act.',
    highlights: ['3-Mic Choir Array', 'Grand Piano & Strings', 'Student Band Kit', 'MC + Principal Lectern'],
    rows: [
      { instrument: 'MC Wireless Handheld', micType: 'Wireless handheld', micModel: 'Shure QLXD24/B58', stand: 'Straight', phantom: false, monitor: 'Downstage wedge', notes: 'Keep unmuted during changeovers', icon: 'wireless' },
      { instrument: 'Principal Lectern', micType: 'Condenser', micModel: 'Shure MX418 Gooseneck', stand: 'Desk / lectern', phantom: true, monitor: 'None', notes: 'Stage right podium', icon: 'lectern' },
      { instrument: 'Choir Left', micType: 'Condenser', micModel: 'Rode NT5', stand: 'Tall boom', phantom: true, monitor: 'None (FOH only)', notes: '3:1 rule spacing above front riser', icon: 'users' },
      { instrument: 'Choir Centre', micType: 'Condenser', micModel: 'Rode NT5', stand: 'Tall boom', phantom: true, monitor: 'None (FOH only)', notes: 'Aim at middle row chest/chin level', icon: 'users' },
      { instrument: 'Choir Right', micType: 'Condenser', micModel: 'Rode NT5', stand: 'Tall boom', phantom: true, monitor: 'None (FOH only)', notes: '3:1 rule spacing above front riser', icon: 'users' },
      { instrument: 'Piano Low / L', micType: 'Condenser', micModel: 'Neumann KM 184', stand: 'Tall boom', phantom: true, monitor: 'Conductor wedge (light)', notes: 'Grand piano bass strings', icon: 'piano' },
      { instrument: 'Piano High / R', micType: 'Condenser', micModel: 'Neumann KM 184', stand: 'Tall boom', phantom: true, monitor: 'Conductor wedge (light)', notes: 'Grand piano treble hammers', icon: 'piano' },
      { instrument: 'Strings – Violins / Viola', micType: 'Condenser', micModel: 'Audio-Technica AT4050', stand: 'Tall boom', phantom: true, monitor: 'None (FOH only)', notes: 'Section overhead ~1.5 m high', icon: 'users' },
      { instrument: 'Strings – Cello / Bass', micType: 'Condenser', micModel: 'DPA 4099', stand: 'Clip / mount', phantom: true, monitor: 'None (FOH only)', notes: 'Bridge clip mount +48V adapter', icon: 'guitar' },
      { instrument: 'Band Kick', micType: 'Dynamic', micModel: 'Shure Beta 52A', stand: 'Short boom', phantom: false, monitor: 'Band wedge', notes: 'Student band kit', icon: 'drum' },
      { instrument: 'Band Snare', micType: 'Dynamic', micModel: 'Shure SM57', stand: 'Short boom', phantom: false, monitor: 'Band wedge', notes: 'Student band kit', icon: 'drum' },
      { instrument: 'Band Overhead Mono', micType: 'Condenser', micModel: 'Rode NT5', stand: 'Overhead boom', phantom: true, monitor: '—', notes: 'Centred over kit', icon: 'drum' },
      { instrument: 'Band Bass DI', micType: 'DI', micModel: 'Radial ProDI', stand: 'None', phantom: false, monitor: 'Band wedge', notes: 'Passive DI on bass combo', icon: 'bass' },
      { instrument: 'Band Guitar Amp', micType: 'Dynamic', micModel: 'Shure SM57', stand: 'Short boom', phantom: false, monitor: 'Band wedge', notes: 'Keep stage amp volume moderate', icon: 'guitar' },
      { instrument: 'Student Vocal 1', micType: 'Dynamic', micModel: 'Shure SM58', stand: 'Tall boom', phantom: false, monitor: 'Downstage wedge', notes: 'Soloist 1', icon: 'mic' },
      { instrument: 'Student Vocal 2', micType: 'Dynamic', micModel: 'Shure SM58', stand: 'Tall boom', phantom: false, monitor: 'Downstage wedge', notes: 'Soloist 2', icon: 'mic' },
      { instrument: 'Playback Tracks L', micType: 'Line', micModel: 'Radial USB-Pro', stand: 'None', phantom: false, monitor: 'Downstage & Band wedges', notes: 'Dance/choir backing tracks L', icon: 'play' },
      { instrument: 'Playback Tracks R', micType: 'Line', micModel: 'Radial USB-Pro', stand: 'None', phantom: false, monitor: 'Downstage & Band wedges', notes: 'Dance/choir backing tracks R', icon: 'play' },
    ],
  },
  {
    id: 'corporate-vip-speech',
    name: 'Corporate / VIP speech (lectern, handhelds, lapel, playback)',
    shortName: 'Corporate / VIP',
    eventType: 'Corporate event',
    heroImage: 'console',
    recommendedVenue: 'Grand Ballroom / Conference Hall',
    description:
      'Redundant 10-channel corporate conference & gala plot featuring dual lectern goosenecks, VIP wireless lapels, Q&A handhelds, presentation laptop DI, and walk-up stings.',
    notes:
      'Patch Lectern Backup 6 dB lower or muted ready for instant failover. Use M32 automixer (Duggan-style gain sharing on Ch 1–8) for multi-mic panel discussions.',
    highlights: ['Main + Backup Lectern', '2 VIP Wireless Lapels', '2 Q&A Handhelds', 'Slide Audio + Stings'],
    rows: [
      { instrument: 'Lectern Main', micType: 'Condenser', micModel: 'Shure MX418 Gooseneck', stand: 'Desk / lectern', phantom: true, monitor: 'None', notes: 'Primary podium mic +48V, HPF 120 Hz', icon: 'lectern' },
      { instrument: 'Lectern Backup', micType: 'Condenser', micModel: 'Shure MX418 Gooseneck', stand: 'Desk / lectern', phantom: true, monitor: 'None', notes: 'Hot spare – gain matched, muted until needed', icon: 'lectern' },
      { instrument: 'VIP Lapel 1 (Keynote)', micType: 'Wireless lapel', micModel: 'Shure QLXD14/WL185', stand: 'None', phantom: false, monitor: 'Stage confidence wedge (-12 dB)', notes: 'Keynote speaker', icon: 'headset' },
      { instrument: 'VIP Lapel 2 (Panel)', micType: 'Wireless lapel', micModel: 'Shure QLXD14/WL185', stand: 'None', phantom: false, monitor: 'Stage confidence wedge (-12 dB)', notes: 'Panelist / CEO', icon: 'headset' },
      { instrument: 'Moderator Headset', micType: 'Wireless headset', micModel: 'Shure QLXD14/SM35', stand: 'None', phantom: false, monitor: 'Stage confidence wedge', notes: 'Host / fireside moderator', icon: 'headset' },
      { instrument: 'Q&A Wireless HH 1', micType: 'Wireless handheld', micModel: 'Shure QLXD24/B58', stand: 'Straight', phantom: false, monitor: 'None (audience zone!)', notes: 'Aisle runner Left – DO NOT route to nearby PA fills', icon: 'wireless' },
      { instrument: 'Q&A Wireless HH 2', micType: 'Wireless handheld', micModel: 'Shure QLXD24/B58', stand: 'Straight', phantom: false, monitor: 'None (audience zone!)', notes: 'Aisle runner Right', icon: 'wireless' },
      { instrument: 'Presentation Laptop L', micType: 'DI', micModel: 'Radial ProD2', stand: 'None', phantom: false, monitor: 'Stage confidence wedge', notes: 'Video / slide deck audio L (ground lift ready)', icon: 'di' },
      { instrument: 'Presentation Laptop R', micType: 'DI', micModel: 'Radial ProD2', stand: 'None', phantom: false, monitor: 'Stage confidence wedge', notes: 'Video / slide deck audio R', icon: 'di' },
      { instrument: 'Walk-up Stings Mono', micType: 'Line', micModel: 'Radial USB-Pro', stand: 'None', phantom: false, monitor: 'Stage confidence wedge', notes: 'FOH playback stings & walk-in BGM', icon: 'play' },
    ],
  },
  {
    id: 'rock-pop-live-band',
    name: 'Rock / pop live band',
    shortName: 'Rock / Pop Band',
    eventType: 'Live music performance',
    heroImage: 'stage',
    recommendedVenue: 'Live Venue / Festival Stage',
    description:
      'Full 22-channel touring-style live band input list with Kick In/Out, Snare Top/Bottom, 3 Toms, Hi-Hat, Stereo Overheads, Bass DI + Cab, Dual Guitars, Stereo Keys, 4 Vocals, Backing Tracks, and FOH Talkback.',
    notes:
      'Standard festival patch order (Drums → Bass → Guitars → Keys → Tracks → Vocals → Talkback). Check Snare Bottom polarity flip and Ribbon mic +48V safety on Guitar 2!',
    highlights: ['10-ch Full Drum Kit', 'Bass DI + Amp Blend', 'Ribbon + Dynamic Gtr', '4 Vocals + Talkback'],
    rows: [
      { instrument: 'Kick In', micType: 'Condenser', micModel: 'Shure Beta 91A', stand: 'None', phantom: true, monitor: 'Drum Fill / IEM', notes: 'Boundary plate inside shell (+48V)', icon: 'drum' },
      { instrument: 'Kick Out', micType: 'Dynamic', micModel: 'Shure Beta 52A', stand: 'Short boom', phantom: false, monitor: 'Drum Fill / IEM', notes: 'Port hole punch; check phase vs Kick In', icon: 'drum' },
      { instrument: 'Snare Top', micType: 'Dynamic', micModel: 'Shure SM57', stand: 'Short boom', phantom: false, monitor: 'Drum Fill / IEM', notes: 'Rim-clear placement', icon: 'drum' },
      { instrument: 'Snare Bottom', micType: 'Dynamic', micModel: 'Sennheiser e604', stand: 'Clip / mount', phantom: false, monitor: '—', notes: 'Invert polarity (Ø) on M32 preamp', icon: 'drum' },
      { instrument: 'Hi-Hat', micType: 'Condenser', micModel: 'Rode NT5', stand: 'Short boom', phantom: true, monitor: '—', notes: 'HPF 250 Hz', icon: 'drum' },
      { instrument: 'Rack Tom 1', micType: 'Dynamic', micModel: 'Sennheiser e604', stand: 'Clip / mount', phantom: false, monitor: 'Drum Fill', notes: '10" rack tom', icon: 'drum' },
      { instrument: 'Rack Tom 2', micType: 'Dynamic', micModel: 'Sennheiser e604', stand: 'Clip / mount', phantom: false, monitor: 'Drum Fill', notes: '12" rack tom', icon: 'drum' },
      { instrument: 'Floor Tom', micType: 'Dynamic', micModel: 'Sennheiser MD 421-II', stand: 'Short boom', phantom: false, monitor: 'Drum Fill', notes: '16" floor tom', icon: 'drum' },
      { instrument: 'Overhead L', micType: 'Condenser', micModel: 'Neumann KM 184', stand: 'Overhead boom', phantom: true, monitor: '—', notes: 'Stage right kit side (drummer perspective R / FOH L)', icon: 'drum' },
      { instrument: 'Overhead R', micType: 'Condenser', micModel: 'Neumann KM 184', stand: 'Overhead boom', phantom: true, monitor: '—', notes: 'Stage left kit side', icon: 'drum' },
      { instrument: 'Bass DI', micType: 'DI', micModel: 'Radial J48 Active DI', stand: 'None', phantom: true, monitor: 'Bass Wedge / Drum Fill', notes: 'Clean low-end foundation', icon: 'bass' },
      { instrument: 'Bass Cab', micType: 'Dynamic', micModel: 'Audix D6', stand: 'Short boom', phantom: false, monitor: '—', notes: 'Grit blend – align phase with Bass DI', icon: 'bass' },
      { instrument: 'Lead Guitar Cab', micType: 'Dynamic', micModel: 'Shure SM57', stand: 'Short boom', phantom: false, monitor: 'SR Gtr Wedge', notes: 'Stage right amp', icon: 'guitar' },
      { instrument: 'Rhythm Guitar Cab', micType: 'Ribbon', micModel: 'Royer R-121', stand: 'Short boom', phantom: false, monitor: 'SL Gtr Wedge', notes: 'Passive ribbon – KEEP +48V OFF!', icon: 'ribbon' },
      { instrument: 'Keys / Synth L', micType: 'DI', micModel: 'Radial ProD2', stand: 'None', phantom: false, monitor: 'Keys Wedge', notes: 'Submixer / synth L', icon: 'piano' },
      { instrument: 'Keys / Synth R', micType: 'DI', micModel: 'Radial ProD2', stand: 'None', phantom: false, monitor: 'Keys Wedge', notes: 'Submixer / synth R', icon: 'piano' },
      { instrument: 'Lead Vocal', micType: 'Dynamic', micModel: 'Sennheiser e945', stand: 'Straight', phantom: false, monitor: 'Centre Pair Wedges', notes: 'Supercardioid – place wedges at ±125°', icon: 'mic' },
      { instrument: 'BV 1 (SR Guitar)', micType: 'Dynamic', micModel: 'Shure Beta 58A', stand: 'Tall boom', phantom: false, monitor: 'SR Gtr Wedge', notes: 'Supercardioid vocal', icon: 'mic' },
      { instrument: 'BV 2 (SL Bass)', micType: 'Dynamic', micModel: 'Shure Beta 58A', stand: 'Tall boom', phantom: false, monitor: 'Bass Wedge', notes: 'Supercardioid vocal', icon: 'mic' },
      { instrument: 'Tracks L', micType: 'Line', micModel: 'Radial USB-Pro', stand: 'None', phantom: false, monitor: 'All Wedges / Drum IEM', notes: 'Intro / synth backing L', icon: 'play' },
      { instrument: 'Tracks R', micType: 'Line', micModel: 'Radial USB-Pro', stand: 'None', phantom: false, monitor: 'All Wedges / Drum IEM', notes: 'Intro / synth backing R', icon: 'play' },
      { instrument: 'FOH Talkback', micType: 'Dynamic', micModel: 'Shure SM58', stand: 'Desk / lectern', phantom: false, monitor: 'All Aux Buses (NOT LR)', notes: 'Unassign Main Stereo Bus!', icon: 'mic' },
    ],
  },
];

/**
 * Instantiate a StageTemplate into a persisted-ready InputList with unique IDs
 * and sequential channel/stagebox assignments.
 */
export function instantiateStageTemplate(
  template: StageTemplate,
  overrides: Partial<Pick<InputList, 'name' | 'venue' | 'eventId' | 'notes'>> = {},
): InputList {
  const base = newInputList(overrides.name?.trim() || template.name);
  base.venue = overrides.venue ?? template.recommendedVenue;
  base.eventId = overrides.eventId ?? null;
  base.notes = overrides.notes ?? template.notes;
  base.rows = template.rows.map((r, index) => {
    const ch = index + 1;
    return newInputRow(ch, {
      instrument: r.instrument,
      micType: r.micType,
      micModel: r.micModel,
      stand: r.stand,
      stagebox: r.stagebox ?? `SB ${ch}`,
      phantom: r.phantom,
      monitor: r.monitor,
      notes: r.notes ?? '',
    });
  });
  return base;
}
