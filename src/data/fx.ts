/**
 * Midas M32 / X32 Audio Effects Reference Library & Routing Concepts.
 *
 * Covers the stereo FX rack (FX1–4 side-chain/time-based & insertable slots,
 * FX5–8 insert-only slots) as well as per-channel inline M32 dynamics.
 * All suggested settings are starting points — always adjust by listening in
 * the room with the full band/mix active.
 */

import { clamp, round } from '@/lib/utils';

/* ------------------------------------------------------------------ */
/* Types & Interfaces                                                  */
/* ------------------------------------------------------------------ */

export type FxCategory = 'Reverb' | 'Delay' | 'Dynamics';

export type FxSlotCompatibility = 'FX1-4' | 'FX1-8' | 'Channel Strip';

export type FxRoutingMode =
  | 'Send & Return'
  | 'Insert'
  | 'Send & Return or Insert'
  | 'Channel Strip (Inline)';

export type FxChannelMode =
  | 'True Stereo'
  | 'Mono-in / Stereo-out'
  | 'Dual Mono / Stereo'
  | 'Mono per Channel / Stereo Linked';

export interface FxParameter {
  /** Exact parameter label as shown on the Midas M32 FX screen / channel view */
  name: string;
  /** M32 hardware adjustment range & units */
  range: string;
  /** Typical live-sound starting region */
  typicalValue: string;
  /** Clear explanation of what the control does sonically and practically */
  description: string;
  /** Highlighted among the top show-critical parameters */
  important?: boolean;
}

export interface FxKnobSetting {
  /** Short hardware faceplate label */
  label: string;
  /** Numeric value within [min, max] for rotary knob angle rendering */
  value: number;
  min: number;
  max: number;
  step?: number;
  /** Formatted string shown in the LCD/readout beneath the knob */
  displayValue: string;
  color?: 'accent' | 'amber' | 'led' | 'violet';
}

export type FxPresetSourceKind = 'male-vocal' | 'female-vocal' | 'other';

export interface FxStartingPreset {
  id: string;
  /** Display tab name, e.g. "Male vocal", "Female vocal", "Snare drum" */
  source: string;
  sourceKind: FxPresetSourceKind;
  /** Musical or event context for this starting preset */
  scenario: string;
  /** How to patch/set mix level on the M32 */
  routingHint: string;
  /** Hardware rotary knob values (4–6 primary rotary controls) */
  knobs: FxKnobSetting[];
  /** Non-rotary switches / mode selectors */
  switches?: { label: string; value: string }[];
  /** Practical listening tips — always reminds engineer to adjust by ear */
  notes: string;
  /** Optional values to load directly into the interactive visualiser */
  visualPatch?: Partial<FxVisualState>;
}

export interface FxPracticalExample {
  title: string;
  venueAndSource: string;
  setup: string;
  result: string;
}

export interface FxCommonMistake {
  mistake: string;
  whyItHurts: string;
  fix: string;
}

export interface FxVisualState {
  // Reverb controls
  preDelayMs: number;
  decaySec: number;
  hiCutHz: number;
  earlyBalancePct: number;
  // Delay controls
  timeMs: number;
  feedbackPct: number;
  bpm: number;
  stereoOffsetMs: number;
  tapMode: 'stereo' | 'dual' | '3-tap' | 'vintage';
  // Dynamics controls
  dynKind: 'comp' | 'gate' | 'leisure';
  threshold: number;
  ratio: number;
  knee: number;
  makeup: number;
  range: number;
  gateMode: 'GATE' | 'EXP2' | 'EXP3' | 'EXP4' | 'DUCK';
  leisurePeak: number;
  leisureGain: number;
  leisureLimit: boolean;
}

export interface FxEffect {
  id: string;
  name: string;
  /** Exact processor title inside the M32 FX rack or channel strip */
  m32Algorithm: string;
  category: FxCategory;
  tagline: string;
  /** Which M32 DSP location can host this effect */
  slotCompatibility: FxSlotCompatibility;
  /** Detailed slot rule (FX1–4 vs FX5–8 vs native channel strip) */
  slotDetail: string;
  /** Insert vs Send & Return vs Inline */
  routingMode: FxRoutingMode;
  /** Mono / Stereo signal architecture */
  channelMode: FxChannelMode;

  /* --- The 9 required reference sections --- */
  /** 1) What it does */
  whatItDoes: string;
  /** 2) How it changes the sound */
  howItChangesSound: string;
  /** 3) When to use */
  whenToUse: string[];
  /** 4) When not to use */
  whenNotToUse: string[];
  /** 5) Important parameters (fast soundcheck priority summary) */
  importantParameters: { name: string; whyItMatters: string }[];
  /** 6) Explanation of every parameter */
  parameters: FxParameter[];
  /** 7) Practical live-sound examples */
  practicalExamples: FxPracticalExample[];
  /** 8) Suggested starting settings (includes Male vocal, Female vocal + 1–2 other sources) */
  startingSettings: FxStartingPreset[];
  /** 9) Common mistakes */
  commonMistakes: FxCommonMistake[];

  /** Seed state for mini card scope & interactive detail visualiser */
  visualDefaults: Partial<FxVisualState>;
}

export interface FxConcept {
  id: string;
  title: string;
  badge: string;
  summary: string;
  body: string;
  m32Steps: string[];
  goldenRule: string;
}

export interface M32RackSlotSpec {
  slot: number; // 1..8
  group: 'FX1-4' | 'FX5-8';
  busFeed: string;
  routingCapability: string;
  typicalLoadedName: string;
  typicalEffectId?: string;
  typicalRole: string;
  allowedCategories: string[];
}

/* ------------------------------------------------------------------ */
/* Delay BPM -> Milliseconds Calculator Helpers                        */
/* ------------------------------------------------------------------ */

export type DelaySubdivision =
  | '1/2'
  | '1/4'
  | 'dotted-1/8'
  | '1/4-triplet'
  | '1/8'
  | '1/8-triplet'
  | '1/16';

export interface DelaySubdivisionMeta {
  id: DelaySubdivision;
  label: string;
  shortLabel: string;
  /** Multiplier relative to a quarter note (60,000 / BPM) */
  quarterMultiplier: number;
  m32FactorHint: string;
  musicalFeel: string;
}

export const DELAY_SUBDIVISIONS: readonly DelaySubdivisionMeta[] = [
  {
    id: '1/4',
    label: 'Quarter Note (1/4)',
    shortLabel: '1/4',
    quarterMultiplier: 1,
    m32FactorHint: 'Factor 1',
    musicalFeel: 'Classic steady pulse; locks directly onto kick/snare backbeat for ballad vocal throws.',
  },
  {
    id: 'dotted-1/8',
    label: 'Dotted Eighth (1/8.)',
    shortLabel: '1/8.',
    quarterMultiplier: 0.75,
    m32FactorHint: 'Factor 3/4',
    musicalFeel: 'Syncopated bounce between beats (worship/U2 style); sits clear of quarter-note downbeats.',
  },
  {
    id: '1/8',
    label: 'Eighth Note (1/8)',
    shortLabel: '1/8',
    quarterMultiplier: 0.5,
    m32FactorHint: 'Factor 1/2',
    musicalFeel: 'Tight rhythmic energy on mid-tempo pop/rock; adds forward motion without long clutter.',
  },
  {
    id: '1/8-triplet',
    label: 'Eighth Triplet (1/8T)',
    shortLabel: '1/8T',
    quarterMultiplier: 1 / 3,
    m32FactorHint: 'Factor 1/3 (or 2/3 × 1/2)',
    musicalFeel: 'Rolling shuffle/gospel swing subdivision; thickens sustained notes with triplet lilt.',
  },
  {
    id: '1/4-triplet',
    label: 'Quarter Triplet (1/4T)',
    shortLabel: '1/4T',
    quarterMultiplier: 2 / 3,
    m32FactorHint: 'Factor 2/3',
    musicalFeel: 'Wide polyrhythmic float across 4/4 bars; keeps repeats off straight 8th/quarter transients.',
  },
  {
    id: '1/16',
    label: 'Sixteenth Note (1/16)',
    shortLabel: '1/16',
    quarterMultiplier: 0.25,
    m32FactorHint: 'Factor 1/4',
    musicalFeel: 'Fast slapback-style doubling at slow-to-medium tempos (70–110 BPM).',
  },
  {
    id: '1/2',
    label: 'Half Note (1/2)',
    shortLabel: '1/2',
    quarterMultiplier: 2,
    m32FactorHint: 'Factor 2',
    musicalFeel: 'Wide, spacious ambient throws on uptempo songs where 1/4 feels too busy.',
  },
] as const;

/**
 * Convert tempo in BPM to delay time in milliseconds for a given rhythmic subdivision.
 * Returns 0 for non-positive or non-finite BPM inputs.
 */
export function bpmToMs(
  bpm: number,
  subdivision: DelaySubdivision = '1/4',
  digits = 1,
): number {
  if (!Number.isFinite(bpm) || bpm <= 0) return 0;
  const meta = DELAY_SUBDIVISIONS.find((s) => s.id === subdivision);
  const mult = meta ? meta.quarterMultiplier : 1;
  const quarterMs = 60_000 / bpm;
  return round(quarterMs * mult, digits);
}

/** Compute all standard rhythmic subdivisions in milliseconds for a BPM. */
export function calculateDelayTimes(bpm: number, digits = 1) {
  return DELAY_SUBDIVISIONS.map((sub) => ({
    ...sub,
    ms: bpmToMs(bpm, sub.id, digits),
  }));
}

/**
 * Derive BPM from an array of tap timestamps (epoch ms).
 * Discards intervals > 2500 ms (< 24 BPM) as a fresh tap sequence.
 */
export function tapIntervalsToBpm(timestampsMs: number[]): number | null {
  if (timestampsMs.length < 2) return null;
  const intervals: number[] = [];
  for (let i = 1; i < timestampsMs.length; i++) {
    const dt = timestampsMs[i] - timestampsMs[i - 1];
    if (dt > 150 && dt <= 2500) {
      intervals.push(dt);
    }
  }
  if (intervals.length === 0) return null;
  const avgMs = intervals.reduce((acc, v) => acc + v, 0) / intervals.length;
  return clamp(Math.round(60_000 / avgMs), 30, 300);
}

export interface EchoTapPoint {
  tapNumber: number;
  channel: 'L' | 'R' | 'C';
  timeMs: number;
  /** Linear amplitude 0..1 */
  amplitude: number;
}

/** Generate echo tap timeline points for visualising delay repeats & stereo offset. */
export function generateEchoTaps(
  timeMs: number,
  feedbackPct: number,
  maxTaps = 8,
  stereoOffsetMs = 0,
): EchoTapPoint[] {
  const safeTime = clamp(timeMs, 10, 3000);
  const fb = clamp(feedbackPct / 100, 0, 0.95);
  const out: EchoTapPoint[] = [];

  for (let i = 1; i <= maxTaps; i++) {
    const amp = round(Math.pow(fb, i - 1) * 0.82, 3);
    if (amp < 0.03) break;
    const baseT = safeTime * i;
    if (Math.abs(stereoOffsetMs) < 1) {
      out.push({ tapNumber: i, channel: 'C', timeMs: round(baseT, 1), amplitude: amp });
    } else {
      out.push({ tapNumber: i, channel: 'L', timeMs: round(baseT, 1), amplitude: amp });
      out.push({
        tapNumber: i,
        channel: 'R',
        timeMs: round(Math.max(10, baseT + stereoOffsetMs), 1),
        amplitude: round(amp * 0.94, 3),
      });
    }
  }
  return out;
}

/**
 * Normalised reverb energy-decay envelope (0..1) at elapsed time `tMs`
 * given `preDelayMs` and `decaySec` (RT60, where energy decays by 60 dB).
 */
export function reverbEnvelopeAt(
  tMs: number,
  preDelayMs: number,
  decaySec: number,
  hfDampingFactor = 1,
): number {
  if (tMs < preDelayMs) return 0;
  const effectiveDecayMs = Math.max(80, decaySec * 1000 * hfDampingFactor);
  const elapsed = tMs - preDelayMs;
  // Smooth attack bloom over the first 25 ms after pre-delay, then exponential RT60 decay
  const attack = Math.min(1, 0.35 + (elapsed / 25) * 0.65);
  // Visual amplitude mapped on a perceptual dB-like curve so tail remains visible up to RT60
  const decayRatio = elapsed / effectiveDecayMs;
  if (decayRatio >= 1.25) return 0;
  const env = Math.exp(-3.2 * decayRatio);
  return clamp(round(attack * env, 4), 0, 1);
}

/** Format a starting preset into a clean console cheat-sheet for clipboard export. */
export function formatPresetForClipboard(effect: FxEffect, preset: FxStartingPreset): string {
  const lines = [
    `Midas M32 FX Reference — ${effect.name} (${effect.m32Algorithm})`,
    `Source Preset : ${preset.source} (${preset.scenario})`,
    `Slot / Routing: ${effect.slotCompatibility} · ${preset.routingHint}`,
    '------------------------------------------------------------',
    ...preset.knobs.map((k) => `  ${k.label.padEnd(18, ' ')}: ${k.displayValue}`),
    ...(preset.switches ?? []).map((s) => `  ${s.label.padEnd(18, ' ')}: ${s.value}`),
    '------------------------------------------------------------',
    `Notes: ${preset.notes}`,
    'Reminder: Starting point only — always fine-tune by listening in the room.',
  ];
  return lines.join('\n');
}

/* ------------------------------------------------------------------ */
/* Categories & Typical 8-Slot M32 FX Rack Map                         */
/* ------------------------------------------------------------------ */

export const FX_CATEGORIES: readonly FxCategory[] = ['Reverb', 'Delay', 'Dynamics'] as const;

export const M32_DEFAULT_RACK: readonly M32RackSlotSpec[] = [
  {
    slot: 1,
    group: 'FX1-4',
    busFeed: 'Mix Bus 13 → FX1L/R Return',
    routingCapability: 'Send & Return (100% Wet) or Insert',
    typicalLoadedName: 'Hall Reverb',
    typicalEffectId: 'hall-reverb',
    typicalRole: 'Primary lush vocal & ballad space',
    allowedCategories: ['Reverb', 'Delay', 'Modulation', 'Dynamics', 'EQ'],
  },
  {
    slot: 2,
    group: 'FX1-4',
    busFeed: 'Mix Bus 14 → FX2L/R Return',
    routingCapability: 'Send & Return (100% Wet) or Insert',
    typicalLoadedName: 'Plate Reverb',
    typicalEffectId: 'plate-reverb',
    typicalRole: 'Snare, percussion & crisp up-front vocal sheen',
    allowedCategories: ['Reverb', 'Delay', 'Modulation', 'Dynamics', 'EQ'],
  },
  {
    slot: 3,
    group: 'FX1-4',
    busFeed: 'Mix Bus 15 → FX3L/R Return',
    routingCapability: 'Send & Return (100% Wet) or Insert',
    typicalLoadedName: 'Stereo Delay',
    typicalEffectId: 'stereo-delay',
    typicalRole: 'Tap-tempo vocal delay throws (assigned to Softkey)',
    allowedCategories: ['Reverb', 'Delay', 'Modulation', 'Dynamics', 'EQ'],
  },
  {
    slot: 4,
    group: 'FX1-4',
    busFeed: 'Mix Bus 16 → FX4L/R Return',
    routingCapability: 'Send & Return (100% Wet) or Insert',
    typicalLoadedName: 'Vintage Room',
    typicalEffectId: 'vintage-room',
    typicalRole: 'Acoustic instruments, drums & subtle room glue',
    allowedCategories: ['Reverb', 'Delay', 'Modulation', 'Dynamics', 'EQ'],
  },
  {
    slot: 5,
    group: 'FX5-8',
    busFeed: 'Channel / Bus Insert Only',
    routingCapability: 'Insert Only (No Reverbs or Delays)',
    typicalLoadedName: 'Stereo Leisure Comp',
    typicalEffectId: 'stereo-leisure-compressor',
    typicalRole: 'Optical LA-2A leveling on Lead Vocal or Vocal Subgroup',
    allowedCategories: ['Dynamics', 'Graphic EQ / TruEQ', 'Enhancer'],
  },
  {
    slot: 6,
    group: 'FX5-8',
    busFeed: 'Bus 1 & Bus 2 Insert',
    routingCapability: 'Insert Only (No Reverbs or Delays)',
    typicalLoadedName: 'Dual TruEQ (31-Band)',
    typicalRole: 'Stage Wedge 1 & Wedge 2 feedback ring-out GEQ',
    allowedCategories: ['Dynamics', 'Graphic EQ / TruEQ', 'Enhancer'],
  },
  {
    slot: 7,
    group: 'FX5-8',
    busFeed: 'Bus 3 & Bus 4 Insert',
    routingCapability: 'Insert Only (No Reverbs or Delays)',
    typicalLoadedName: 'Dual TruEQ (31-Band)',
    typicalRole: 'Stage Wedge 3 & Wedge 4 feedback ring-out GEQ',
    allowedCategories: ['Dynamics', 'Graphic EQ / TruEQ', 'Enhancer'],
  },
  {
    slot: 8,
    group: 'FX5-8',
    busFeed: 'Drum Bus / Main LR Insert',
    routingCapability: 'Insert Only (No Reverbs or Delays)',
    typicalLoadedName: 'Leisure Comp / Combinator',
    typicalEffectId: 'stereo-leisure-compressor',
    typicalRole: 'Stereo bus glue or broadcast/livestream multiband control',
    allowedCategories: ['Dynamics', 'Graphic EQ / TruEQ', 'Enhancer'],
  },
] as const;

/* ------------------------------------------------------------------ */
/* FX_LIBRARY – All 13 Midas M32 Effects                               */
/* ------------------------------------------------------------------ */

export const FX_LIBRARY: FxEffect[] = [
  /* ================================================================ */
  /* 1. HALL REVERB                                                   */
  /* ================================================================ */
  {
    id: 'hall-reverb',
    name: 'Hall Reverb',
    m32Algorithm: 'Hall Reverb',
    category: 'Reverb',
    tagline: 'Lush, expansive concert-hall acoustic space for sustained vocals, choirs, strings, and worship ballads.',
    slotCompatibility: 'FX1-4',
    slotDetail: 'Must live in FX1–FX4 (typically FX1 fed by Mix Bus 13). FX5–FX8 cannot load reverb algorithms.',
    routingMode: 'Send & Return',
    channelMode: 'True Stereo',
    whatItDoes:
      'Simulates the rich, enveloping acoustic reflections of a medium-to-large concert hall. It builds a smooth cushion of diffused early reflections followed by a wide, modulated three-dimensional decay tail that surrounds dry sources without shifting their front-to-back vocal intelligibility when pre-delay is dialled in.',
    howItChangesSound:
      'Softens dry, close-miked edges and elongates note endings into a warm stereo bloom. Longer Decay and larger Size push a source deeper and grander into a virtual hall, while Lo Cut, Hi Cut, and Damping prevent low-mid boominess and sibilant "ess" splash.',
    whenToUse: [
      'Slow-to-mid-tempo lead and backing vocals in ballads, contemporary worship, musical theatre, and orchestral pop.',
      'Dry dead venues, outdoor stages, or carpeted auditoriums that have zero natural acoustic sustain.',
      'Choirs, string sections, brass pads, flute, saxophone solos, and grand piano needing cinematic width.',
      'Creating an emotional dynamic lift during a chorus or bridge by riding the FX1 Return fader up 2–3 dB.',
    ],
    whenNotToUse: [
      'Spoken word, sermons, VIP speeches, or panel Q&A — long tails destroy consonant speech intelligibility.',
      'Already reverberant rooms (stone churches, gymnasiums, glass atriums) where PA energy already hangs for 2+ seconds.',
      'Fast, dense punk/funk/metal arrangements or rapid rap vocals where long tails smear rhythmic tightness.',
      'Kick drum or bass guitar — low-frequency hall wash turns subwoofer energy into indistinct mud.',
    ],
    importantParameters: [
      {
        name: 'Pre Delay',
        whyItMatters:
          'Separates the dry vocal transient from the onset of the reverb cloud (25–45 ms keeps lyrics upfront while the hall blooms behind the singer).',
      },
      {
        name: 'Decay',
        whyItMatters:
          'Sets RT60 tail length (time to drop 60 dB). Match to song tempo so one phrase decays before the next chord change arrives.',
      },
      {
        name: 'Lo Cut & Hi Cut',
        whyItMatters:
          'Band-limits the reverb input so chest boom (<140 Hz) and harsh vocal sibilance (>7–9 kHz) never excite the hall tail.',
      },
      {
        name: 'Bass Multiply',
        whyItMatters:
          'Controls low-frequency decay relative to mids. Turning this below 1.0× (e.g. 0.85×) keeps live mixes clean and punchy.',
      },
    ],
    parameters: [
      {
        name: 'Pre Delay',
        range: '0 – 200 ms',
        typicalValue: '25 – 45 ms',
        description:
          'Time gap before the diffuse hall reverberation begins. Increasing Pre Delay lets dry consonants cut cleanly before the wet bloom arrives.',
        important: true,
      },
      {
        name: 'Decay',
        range: '0.2 – 5.0 s',
        typicalValue: '1.8 – 2.6 s',
        description:
          'RT60 time required for the reverberant field to decay by 60 dB. Use 1.6–2.0 s for mid-tempo songs and 2.4–3.2 s for spacious ballads.',
        important: true,
      },
      {
        name: 'Size',
        range: '2 – 100 m',
        typicalValue: '38 – 60 m',
        description:
          'Virtual room dimensions spacing reflection intervals. Small values sound compact; 40–65 m gives an authentic concert auditorium footprint.',
      },
      {
        name: 'Damping',
        range: '1.0 – 20.0 kHz',
        typicalValue: '5.5 – 8.0 kHz',
        description:
          'Crossover frequency above which high frequencies decay faster, mimicking air absorption, velvet seats, and warm wooden walls.',
        important: true,
      },
      {
        name: 'Diffuse',
        range: '0 – 30',
        typicalValue: '20 – 26',
        description:
          'Echo density in the tail. Higher values smooth out flutter echoes on percussive syllables; slightly lower values (16–20) leave more air.',
      },
      {
        name: 'Level',
        range: '-12 to +12 dB',
        typicalValue: '0 dB',
        description:
          'Output trim of the FX processor before hitting the FX Return channel strip. Keep near 0 dB and ride the FX Return fader.',
      },
      {
        name: 'Lo Cut',
        range: '10 – 500 Hz',
        typicalValue: '130 – 200 Hz',
        description:
          'High-pass filter on signal entering the reverb. Essential in live sound to keep proximity-effect boom and stage rumble out of the tail.',
        important: true,
      },
      {
        name: 'Hi Cut',
        range: '0.2 – 20.0 kHz',
        typicalValue: '6.5 – 9.5 kHz',
        description:
          'Low-pass filter rolling off brittle top-end before the reverb engine so "S" and "T" consonants do not trigger metallic splash.',
        important: true,
      },
      {
        name: 'Bass Multiply',
        range: '0.50 – 2.00×',
        typicalValue: '0.80 – 0.95×',
        description:
          'Scales low-frequency decay time relative to main Decay. Classical halls naturally rise above 1.1×, but live PAs stay cleaner at 0.80–0.95×.',
      },
      {
        name: 'Spread',
        range: '0 – 50',
        typicalValue: '32 – 45',
        description:
          'Controls left-to-right stereo decorrelation width across Main LR. Higher values wrap around the stereo field.',
      },
      {
        name: 'Shape',
        range: '0 – 250',
        typicalValue: '35 – 80',
        description:
          'Shapes the rise envelope of the reverb bloom. Low values decay immediately; moderate values (40–90) swell smoothly behind vocals.',
      },
      {
        name: 'Mod Speed',
        range: '1 – 100',
        typicalValue: '25 – 40',
        description:
          'Internal delay-line modulation rate that breaks up static metallic resonances on sustained vocal or synth notes.',
      },
    ],
    practicalExamples: [
      {
        title: 'Outdoor Worship / Concert Ballad Vocal',
        venueAndSource: 'Open-air stage (zero room reflections) · Lead vocalist on wireless condenser',
        setup:
          'Patch Hall Reverb in FX1 fed by Bus 13 (post-fader). Set Decay 2.4 s, Pre Delay 36 ms, Lo Cut 160 Hz, Hi Cut 7.5 kHz, Bass Multiply 0.85×. Engage FX Mute Group between songs.',
        result:
          'Adds lush arena sustain behind long chorus notes while keeping every lyric clear and automatically muting cleanly when the singer speaks.',
      },
      {
        title: '24-Voice Choir Blend in a Dry Auditorium',
        venueAndSource: 'Acoustically treated theatre · 4 condenser choir mics panned L/ML/MR/R',
        setup:
          'Send choir channels moderately (-8 dB) to FX1 Hall with Decay 2.6 s, Pre Delay 22 ms, Size 58 m, Shape 70, Damping 6.0 kHz.',
        result:
          'Glues individual close-picked voices from the front row into a unified, warm cathedral-like ensemble.',
      },
    ],
    startingSettings: [
      {
        id: 'hall-male-vocal',
        source: 'Male vocal',
        sourceKind: 'male-vocal',
        scenario: 'Mid-to-slow ballad lead or baritone/tenor worship vocal',
        routingHint: 'FX1 via Mix Bus 13 (Post-Fader) · FX Return @ -8 to -5 dB',
        knobs: [
          { label: 'Pre Delay', value: 38, min: 0, max: 200, displayValue: '38 ms', color: 'accent' },
          { label: 'Decay', value: 2.1, min: 0.2, max: 5.0, step: 0.1, displayValue: '2.1 s', color: 'accent' },
          { label: 'Lo Cut', value: 180, min: 10, max: 500, displayValue: '180 Hz', color: 'amber' },
          { label: 'Hi Cut', value: 7800, min: 200, max: 20000, displayValue: '7.8 kHz', color: 'amber' },
          { label: 'Damping', value: 6500, min: 1000, max: 20000, displayValue: '6.5 kHz', color: 'led' },
          { label: 'Bass Mult', value: 0.85, min: 0.5, max: 2.0, step: 0.05, displayValue: '0.85×', color: 'violet' },
        ],
        switches: [
          { label: 'Size / Spread', value: '45 m / 38' },
          { label: 'Diffuse / Shape', value: '22 / 45' },
        ],
        notes:
          'Starting point — adjust by listening. The 180 Hz Lo Cut and 0.85× Bass Multiply clear chest resonance (120–220 Hz) so male vocals stay articulate instead of boomy.',
        visualPatch: { preDelayMs: 38, decaySec: 2.1, hiCutHz: 7800, earlyBalancePct: 40 },
      },
      {
        id: 'hall-female-vocal',
        source: 'Female vocal',
        sourceKind: 'female-vocal',
        scenario: 'Soaring alto/soprano lead vocal with silky non-harsh top end',
        routingHint: 'FX1 via Mix Bus 13 (Post-Fader) · FX Return @ -7 to -4 dB',
        knobs: [
          { label: 'Pre Delay', value: 32, min: 0, max: 200, displayValue: '32 ms', color: 'accent' },
          { label: 'Decay', value: 2.4, min: 0.2, max: 5.0, step: 0.1, displayValue: '2.4 s', color: 'accent' },
          { label: 'Lo Cut', value: 210, min: 10, max: 500, displayValue: '210 Hz', color: 'amber' },
          { label: 'Hi Cut', value: 6800, min: 200, max: 20000, displayValue: '6.8 kHz', color: 'amber' },
          { label: 'Damping', value: 5800, min: 1000, max: 20000, displayValue: '5.8 kHz', color: 'led' },
          { label: 'Bass Mult', value: 0.9, min: 0.5, max: 2.0, step: 0.05, displayValue: '0.90×', color: 'violet' },
        ],
        switches: [
          { label: 'Size / Spread', value: '50 m / 42' },
          { label: 'Diffuse / Shape', value: '24 / 55' },
        ],
        notes:
          'Starting point — adjust by listening. Slightly lower Hi Cut (6.8 kHz) and 5.8 kHz Damping tame upper-harmonic sibilance so powerful high notes shimmer smoothly without shrill splash.',
        visualPatch: { preDelayMs: 32, decaySec: 2.4, hiCutHz: 6800, earlyBalancePct: 35 },
      },
      {
        id: 'hall-choir',
        source: 'Choir / Strings',
        sourceKind: 'other',
        scenario: 'Ensemble choir overheads or orchestral string section',
        routingHint: 'FX1 via Mix Bus 13 (Post-Fader) · FX Return @ -9 to -6 dB',
        knobs: [
          { label: 'Pre Delay', value: 20, min: 0, max: 200, displayValue: '20 ms', color: 'accent' },
          { label: 'Decay', value: 2.7, min: 0.2, max: 5.0, step: 0.1, displayValue: '2.7 s', color: 'accent' },
          { label: 'Lo Cut', value: 150, min: 10, max: 500, displayValue: '150 Hz', color: 'amber' },
          { label: 'Hi Cut', value: 8500, min: 200, max: 20000, displayValue: '8.5 kHz', color: 'amber' },
          { label: 'Damping', value: 6000, min: 1000, max: 20000, displayValue: '6.0 kHz', color: 'led' },
          { label: 'Bass Mult', value: 0.95, min: 0.5, max: 2.0, step: 0.05, displayValue: '0.95×', color: 'violet' },
        ],
        switches: [
          { label: 'Size / Spread', value: '62 m / 45' },
          { label: 'Shape', value: '75 (Smooth swell)' },
        ],
        notes:
          'Starting point — adjust by listening. Higher Shape (75) and shorter Pre Delay blend individual stands into a cohesive acoustic depth.',
        visualPatch: { preDelayMs: 20, decaySec: 2.7, hiCutHz: 8500, earlyBalancePct: 30 },
      },
      {
        id: 'hall-acoustic-piano',
        source: 'Acoustic guitar / Keys',
        sourceKind: 'other',
        scenario: 'Solo fingerstyle acoustic guitar or worship grand piano pad',
        routingHint: 'FX1 via Mix Bus 13 (Post-Fader) · FX Return @ -12 to -8 dB',
        knobs: [
          { label: 'Pre Delay', value: 24, min: 0, max: 200, displayValue: '24 ms', color: 'accent' },
          { label: 'Decay', value: 1.9, min: 0.2, max: 5.0, step: 0.1, displayValue: '1.9 s', color: 'accent' },
          { label: 'Lo Cut', value: 200, min: 10, max: 500, displayValue: '200 Hz', color: 'amber' },
          { label: 'Hi Cut', value: 9000, min: 200, max: 20000, displayValue: '9.0 kHz', color: 'amber' },
          { label: 'Damping', value: 7000, min: 1000, max: 20000, displayValue: '7.0 kHz', color: 'led' },
          { label: 'Bass Mult', value: 0.8, min: 0.5, max: 2.0, step: 0.05, displayValue: '0.80×', color: 'violet' },
        ],
        switches: [
          { label: 'Size / Spread', value: '40 m / 36' },
          { label: 'Mod Speed', value: '32' },
        ],
        notes:
          'Starting point — adjust by listening. High Lo Cut (200 Hz) keeps left-hand piano chords or acoustic body thumps from clouding bass guitar.',
        visualPatch: { preDelayMs: 24, decaySec: 1.9, hiCutHz: 9000, earlyBalancePct: 45 },
      },
    ],
    commonMistakes: [
      {
        mistake: 'Leaving Bass Multiply at 1.5× and Lo Cut at 10 Hz',
        whyItHurts: 'Fills 80–250 Hz with a continuous low-mid cloud that buries kick punch and vocal clarity.',
        fix: 'Raise Lo Cut to 140–200 Hz, drop Bass Multiply to 0.80–0.95×, and EQ the FX1 Return channel with an extra 400 Hz dip (-2.5 dB) if needed.',
      },
      {
        mistake: 'Forgetting to mute FX1 Return when the singer speaks between songs',
        whyItHurts: 'Every spoken announcement sounds like a cave echo and looks amateurish.',
        fix: 'Assign FX1–FX4 Return channels to Mute Group 5 ("FX Mute") and punch it off the instant a song ends.',
      },
      {
        mistake: 'Setting Decay > 3.2 s in an already reflective sanctuary or hall',
        whyItHurts: 'Digital reverb stacks onto the physical room RT60, turning fast chord progressions into harmonic soup.',
        fix: 'Shorten Decay to 1.5–2.0 s (or switch to Plate/Ambience) when the physical room already contributes natural tail.',
      },
    ],
    visualDefaults: {
      preDelayMs: 36,
      decaySec: 2.2,
      hiCutHz: 7500,
      earlyBalancePct: 38,
    },
  },

  /* ================================================================ */
  /* 2. VINTAGE ROOM                                                  */
  /* ================================================================ */
  {
    id: 'vintage-room',
    name: 'Vintage Room',
    m32Algorithm: 'Vintage Room',
    category: 'Reverb',
    tagline: 'Quantec QRS-inspired 3D room simulator prized for ultra-natural, non-metallic depth on acoustic sources and vocals.',
    slotCompatibility: 'FX1-4',
    slotDetail: 'Runs exclusively in FX1–FX4 (popularly loaded in FX2 or FX4 on the M32 default factory rack).',
    routingMode: 'Send & Return',
    channelMode: 'True Stereo',
    whatItDoes:
      'Models the legendary 1982 Quantec Room Simulator (QRS), calculating realistic acoustic wave propagation inside a three-dimensional rectangular room rather than relying on dense modulated plate-style splash. It features independent Left/Right first-reflection delays, High/Low decay multipliers, and even a Freeze switch.',
    howItChangesSound:
      'Places close-miked sources inside a believable physical space without sounding "processed" or "wet". Because its reflection build-up mimics real walls, you can add generous stereo width and body to vocals, drums, horns, or acoustic guitars while keeping them remarkably natural and tactile.',
    whenToUse: [
      'Acoustic bands, jazz combos, folk ensembles, unplugged sets, and organic worship where lush Hall sounds too artificial.',
      'Giving direct IEM mixes or dry DI instruments (acoustic piezo DI, electric piano, dry drum shells) realistic air.',
      'Intimate male or female lead vocals that need warmth and three-dimensional depth without shiny plate sibilance.',
      'Drum kit room glue — sending snare, toms, and overheads slightly into Vintage Room creates a cohesive studio drum room.',
    ],
    whenNotToUse: [
      'When you specifically want dramatic, shimmering 1980s pop snare splash or glossy hyper-real vocal sheen (use Plate Reverb).',
      'Leaving the Freeze button accidentally latched — it holds an infinite drone until disengaged!',
      'Very boomy small clubs with low ceilings where adding more early-room reflections muddies low-mids (300–500 Hz).',
    ],
    importantParameters: [
      {
        name: 'Decay & Room Size',
        whyItMatters:
          'Together define the physical volume and wall absorption of the simulated space (keep Decay 0.9–1.6 s for realistic live rooms).',
      },
      {
        name: 'Rev Delay, Delay L & Delay R',
        whyItMatters:
          'Staggering Delay L (e.g. 16 ms) and Delay R (e.g. 24 ms) ahead of Rev Delay creates realistic lateral wall width.',
      },
      {
        name: 'Lo Multiply & Hi Multiply',
        whyItMatters:
          'Shapes room construction material — lower Lo Multiply tightens wood-panel bass; lower Hi Multiply simulates warm drapes.',
      },
      {
        name: 'ER / Reverb Balance',
        whyItMatters:
          'Tilts between crisp close-wall early cues and smooth late room sustain.',
      },
    ],
    parameters: [
      {
        name: 'Decay',
        range: '0.3 – 20.0 s',
        typicalValue: '1.0 – 1.7 s',
        description:
          'Mid-band reverberation decay time (RT60). Keep between 0.9 s and 1.8 s for realistic studio/chamber authenticity.',
        important: true,
      },
      {
        name: 'Room Size',
        range: '2 – 100 m',
        typicalValue: '22 – 45 m',
        description:
          'Sets virtual cubic volume and modal reflection spacing of the simulated room.',
        important: true,
      },
      {
        name: 'Rev Delay',
        range: '0 – 200 ms',
        typicalValue: '18 – 32 ms',
        description:
          'Master pre-delay before the main diffuse room field engages.',
        important: true,
      },
      {
        name: 'Delay L / Delay R',
        range: '0 – 200 ms (each)',
        typicalValue: '14 ms L / 23 ms R',
        description:
          'Independent left and right first-reflection tap times. Asymmetric L/R timings create natural binaural room width.',
      },
      {
        name: 'Density',
        range: 'Low / High (0 – 100%)',
        typicalValue: 'High (65 – 80%)',
        description:
          'Reflection cluster density. High smooths percussive hits; Low preserves distinct wooden-room character on vocals and horns.',
      },
      {
        name: 'Lo Multiply',
        range: '0.1 – 3.2×',
        typicalValue: '0.75 – 0.90×',
        description:
          'Low-frequency decay multiplier. Keep below 1.0× in live PA reinforcement to prevent low-mid boxiness.',
        important: true,
      },
      {
        name: 'Hi Multiply',
        range: '0.1 – 2.0×',
        typicalValue: '0.50 – 0.75×',
        description:
          'High-frequency decay multiplier. Values around 0.5–0.7× deliver the signature warm, unhyped Quantec top end.',
      },
      {
        name: 'Lo Cut',
        range: '10 – 500 Hz',
        typicalValue: '120 – 180 Hz',
        description:
          'Input high-pass filter preventing mic pops and kick bleed from exciting room modes.',
      },
      {
        name: 'Hi Cut',
        range: '0.2 – 20.0 kHz',
        typicalValue: '7.0 – 10.5 kHz',
        description:
          'Input low-pass filter rolling off harsh condenser or DI transients.',
      },
      {
        name: 'ER / Reverb',
        range: '0 – 100%',
        typicalValue: '45 – 60%',
        description:
          'Crossfades between discrete first wall reflections and the full late reverberant tail.',
      },
      {
        name: 'Freeze',
        range: 'Off / On',
        typicalValue: 'Off',
        description:
          'Recirculates the room buffer infinitely as an ambient pad hold. Keep Off for normal mixing.',
      },
      {
        name: 'Level',
        range: '-12 to +12 dB',
        typicalValue: '0 dB',
        description:
          'Output trim feeding the stereo FX Return channel.',
      },
    ],
    practicalExamples: [
      {
        title: 'Natural Acoustic Singer-Songwriter Space',
        venueAndSource: '180-seat club · Male or female vocalist + DI acoustic guitar',
        setup:
          'Load Vintage Room in FX2 (Bus 14). Set Decay 1.3 s, Room Size 28 m, Delay L 15 ms, Delay R 24 ms, Hi Multiply 0.6×, Lo Cut 150 Hz. Send both vocal and DI guitar.',
        result:
          'Removes the brittle, plastic "piezo DI" feel from the guitar and places voice and guitar together in one warm wooden studio room.',
      },
      {
        title: 'Cohesive Drum Kit Studio Room',
        venueAndSource: 'Dead stage or drum shield/iso booth · Snare + Toms',
        setup:
          'Send Snare (-6 dB) and Toms (-10 dB) to Vintage Room with Decay 1.1 s, Room Size 24 m, Density High, Lo Cut 140 Hz, Lo Multiply 0.75×.',
        result:
          'Drum kit behind a plexiglass shield breathes like an open studio room instead of sounding choked and dry.',
      },
    ],
    startingSettings: [
      {
        id: 'vroom-male-vocal',
        source: 'Male vocal',
        sourceKind: 'male-vocal',
        scenario: 'Warm, organic folk/rock/jazz male vocal without obvious reverb tail',
        routingHint: 'FX2 via Mix Bus 14 (Post-Fader) · FX Return @ -8 to -5 dB',
        knobs: [
          { label: 'Rev Delay', value: 26, min: 0, max: 200, displayValue: '26 ms', color: 'accent' },
          { label: 'Decay', value: 1.3, min: 0.3, max: 8.0, step: 0.1, displayValue: '1.3 s', color: 'accent' },
          { label: 'Room Size', value: 30, min: 2, max: 100, displayValue: '30 m', color: 'violet' },
          { label: 'Lo Cut', value: 170, min: 10, max: 500, displayValue: '170 Hz', color: 'amber' },
          { label: 'Hi Cut', value: 8200, min: 200, max: 20000, displayValue: '8.2 kHz', color: 'amber' },
          { label: 'Lo Mult', value: 0.75, min: 0.1, max: 3.2, step: 0.05, displayValue: '0.75×', color: 'led' },
        ],
        switches: [
          { label: 'Delay L / R', value: '16 ms / 25 ms' },
          { label: 'Hi Mult / Freeze', value: '0.65× / Off' },
        ],
        notes:
          'Starting point — adjust by listening. Low Multiply at 0.75× prevents chesty 250–350 Hz "small-room boxiness" on baritone voices.',
        visualPatch: { preDelayMs: 26, decaySec: 1.3, hiCutHz: 8200, earlyBalancePct: 55 },
      },
      {
        id: 'vroom-female-vocal',
        source: 'Female vocal',
        sourceKind: 'female-vocal',
        scenario: 'Intimate, velvet chamber depth on indie, soul, or jazz female vocal',
        routingHint: 'FX2 via Mix Bus 14 (Post-Fader) · FX Return @ -7 to -5 dB',
        knobs: [
          { label: 'Rev Delay', value: 22, min: 0, max: 200, displayValue: '22 ms', color: 'accent' },
          { label: 'Decay', value: 1.5, min: 0.3, max: 8.0, step: 0.1, displayValue: '1.5 s', color: 'accent' },
          { label: 'Room Size', value: 34, min: 2, max: 100, displayValue: '34 m', color: 'violet' },
          { label: 'Lo Cut', value: 190, min: 10, max: 500, displayValue: '190 Hz', color: 'amber' },
          { label: 'Hi Cut', value: 7600, min: 200, max: 20000, displayValue: '7.6 kHz', color: 'amber' },
          { label: 'Hi Mult', value: 0.55, min: 0.1, max: 2.0, step: 0.05, displayValue: '0.55×', color: 'led' },
        ],
        switches: [
          { label: 'Delay L / R', value: '14 ms / 22 ms' },
          { label: 'Lo Mult / Freeze', value: '0.85× / Off' },
        ],
        notes:
          'Starting point — adjust by listening. Hi Multiply at 0.55× gives a creamy, dark-wood acoustic decay that flatters bright condenser vocal mics.',
        visualPatch: { preDelayMs: 22, decaySec: 1.5, hiCutHz: 7600, earlyBalancePct: 50 },
      },
      {
        id: 'vroom-acoustic-guitar',
        source: 'Acoustic guitar',
        sourceKind: 'other',
        scenario: 'Undersaddle piezo DI acoustic guitar needing real body & air',
        routingHint: 'FX2 via Mix Bus 14 (Post-Fader) · FX Return @ -10 to -6 dB',
        knobs: [
          { label: 'Rev Delay', value: 14, min: 0, max: 200, displayValue: '14 ms', color: 'accent' },
          { label: 'Decay', value: 1.2, min: 0.3, max: 8.0, step: 0.1, displayValue: '1.2 s', color: 'accent' },
          { label: 'Room Size', value: 25, min: 2, max: 100, displayValue: '25 m', color: 'violet' },
          { label: 'Lo Cut', value: 160, min: 10, max: 500, displayValue: '160 Hz', color: 'amber' },
          { label: 'Hi Cut', value: 9500, min: 200, max: 20000, displayValue: '9.5 kHz', color: 'amber' },
          { label: 'ER / Reverb', value: 50, min: 0, max: 100, displayValue: '50%', color: 'led' },
        ],
        switches: [
          { label: 'Delay L / R', value: '11 ms / 19 ms' },
          { label: 'Density', value: 'High' },
        ],
        notes:
          'Starting point — adjust by listening. Asymmetric L/R first reflections widen a mono DI guitar across the stereo PA without phase cancellation in mono.',
        visualPatch: { preDelayMs: 14, decaySec: 1.2, hiCutHz: 9500, earlyBalancePct: 60 },
      },
      {
        id: 'vroom-drum-shells',
        source: 'Drum shells / Snare',
        sourceKind: 'other',
        scenario: 'Close-miked snare and toms behind an acrylic drum shield',
        routingHint: 'FX4 via Mix Bus 16 (Post-Fader) · FX Return @ -9 to -6 dB',
        knobs: [
          { label: 'Rev Delay', value: 10, min: 0, max: 200, displayValue: '10 ms', color: 'accent' },
          { label: 'Decay', value: 1.0, min: 0.3, max: 8.0, step: 0.1, displayValue: '1.0 s', color: 'accent' },
          { label: 'Room Size', value: 24, min: 2, max: 100, displayValue: '24 m', color: 'violet' },
          { label: 'Lo Cut', value: 140, min: 10, max: 500, displayValue: '140 Hz', color: 'amber' },
          { label: 'Hi Cut', value: 8500, min: 200, max: 20000, displayValue: '8.5 kHz', color: 'amber' },
          { label: 'Lo Mult', value: 0.7, min: 0.1, max: 3.2, step: 0.05, displayValue: '0.70×', color: 'led' },
        ],
        switches: [
          { label: 'Density', value: 'High' },
          { label: 'Freeze', value: 'Off' },
        ],
        notes:
          'Starting point — adjust by listening. Keep kick drum out of the send so sub transients stay tight.',
        visualPatch: { preDelayMs: 10, decaySec: 1.0, hiCutHz: 8500, earlyBalancePct: 65 },
      },
    ],
    commonMistakes: [
      {
        mistake: 'Setting Delay L and Delay R to identical millisecond values',
        whyItHurts: 'Collapses the early reflections toward dual-mono center, losing Vintage Room’s signature 3D stereo image.',
        fix: 'Offset Delay L and Delay R by 7–11 ms (e.g., 15 ms Left, 24 ms Right).',
      },
      {
        mistake: 'Bumping Freeze On during soundcheck edit and walking away',
        whyItHurts: 'Holds a continuous static chord drone through the FX return until Freeze is turned Off.',
        fix: 'Verify Freeze is Off whenever recalling or editing Vintage Room.',
      },
    ],
    visualDefaults: {
      preDelayMs: 22,
      decaySec: 1.4,
      hiCutHz: 8000,
      earlyBalancePct: 55,
    },
  },

  /* ================================================================ */
  /* 3. PLATE REVERB                                                  */
  /* ================================================================ */
  {
    id: 'plate-reverb',
    name: 'Plate Reverb',
    m32Algorithm: 'Plate Reverb',
    category: 'Reverb',
    tagline: 'Dense, immediate EMT-140 style metallic sheen that makes lead vocals and snare drums cut through a dense band mix.',
    slotCompatibility: 'FX1-4',
    slotDetail: 'Must live in FX1–FX4 (classic M32 setup puts Plate Reverb in FX2 fed by Mix Bus 14).',
    routingMode: 'Send & Return',
    channelMode: 'True Stereo',
    whatItDoes:
      'Emulates a classic electromechanical studio plate reverb (a tensioned sheet of steel excited by a transducer and picked up by stereo contact microphones). Unlike an acoustic room or hall, a physical plate has zero discrete wall reflections — dispersion builds to full, silky density almost instantaneously.',
    howItChangesSound:
      'Adds bright, polished studio sheen and sustain while keeping the source right at the front of the speakers rather than pushing it backward into a distant cave. High frequencies travel faster than lows in steel, giving Plate Reverb a crisp initial "halo" around vocals and snare cracks.',
    whenToUse: [
      'Pop, rock, country, gospel, and contemporary worship lead vocals that must stay upfront over loud electric guitars and drums.',
      'Snare drum, claps, percussion, and brass hits needing explosive, punchy sustain.',
      'Layering with a short Hall or Stereo Delay — Plate gives immediate sheen while Delay/Hall supplies spacious throw.',
    ],
    whenNotToUse: [
      'Ultra-sibilant singers using bright condenser mics unless you filter Hi Cut down to 5.5–7 kHz (unfiltered plate emphasizes "sss").',
      'Classical ensembles or jazz trios seeking natural acoustic room realism (use Vintage Room or Hall Reverb instead).',
      'Spoken-word microphones or boundary/lapel mics prone to high-mid feedback.',
    ],
    importantParameters: [
      {
        name: 'Pre Delay',
        whyItMatters:
          'Critical on Plate Reverb! Because a plate reaches maximum density instantly, 30–55 ms of Pre Delay prevents the plate from smearing vocal consonants or snare attack.',
      },
      {
        name: 'Decay',
        whyItMatters:
          'Controls mechanical damper pad position (1.1–1.5 s for tight snare/uptempo vox; 1.7–2.3 s for glossy pop vocals).',
      },
      {
        name: 'Damping & Hi Cut',
        whyItMatters:
          'Tames steel-plate zing so vocal "S" sounds stay silky rather than sizzly through horn-loaded PA tops.',
      },
      {
        name: 'Lo Cut',
        whyItMatters:
          'Real EMT plates always ran with steep 150–250 Hz bass roll-off filters to prevent booming plate thunder.',
      },
    ],
    parameters: [
      {
        name: 'Pre Delay',
        range: '0 – 200 ms',
        typicalValue: '30 – 55 ms',
        description:
          'Inserts a clean gap between the dry transient and the instant-density plate burst. Essential for keeping snare crack and vocal diction sharp.',
        important: true,
      },
      {
        name: 'Decay',
        range: '0.2 – 10.0 s',
        typicalValue: '1.3 – 2.1 s',
        description:
          'Simulates pressing the felt damping pad closer to or further from the steel sheet to set RT60 decay time.',
        important: true,
      },
      {
        name: 'Size',
        range: '2 – 100',
        typicalValue: '55 – 80',
        description:
          'Virtual plate dimensions and tension. Values 60–80 give classic full-sized 4×8 ft studio plate richness.',
      },
      {
        name: 'Damping',
        range: '1.0 – 20.0 kHz',
        typicalValue: '6.0 – 9.5 kHz',
        description:
          'High-frequency decay roll-off crossover. Lowering to 5.5–7 kHz produces a warm vintage gold-foil plate character.',
        important: true,
      },
      {
        name: 'Diffuse',
        range: '0 – 30',
        typicalValue: '24 – 30',
        description:
          'Controls mechanical dispersion smoothness. Plates thrive at high diffusion (24–30) for liquid, grain-free tails.',
      },
      {
        name: 'Lo Cut',
        range: '10 – 500 Hz',
        typicalValue: '160 – 250 Hz',
        description:
          'Steep input high-pass filter. Set ≥180 Hz on vocals and ≥150 Hz on snare to mimic classic Abbey Road / Motown plate filtering.',
        important: true,
      },
      {
        name: 'Hi Cut',
        range: '0.2 – 20.0 kHz',
        typicalValue: '7.0 – 11.0 kHz',
        description:
          'Input low-pass filter preventing harsh vocal sibilance or hi-hat bleed on snare mic from making the plate sizzle.',
        important: true,
      },
      {
        name: 'Bass Multiply',
        range: '0.50 – 2.00×',
        typicalValue: '0.70 – 0.90×',
        description:
          'Shortens low-frequency ring so the plate adds upper-harmonic shine without thickening low-mids.',
      },
      {
        name: 'Spread',
        range: '0 – 50',
        typicalValue: '38 – 50',
        description:
          'Virtual spacing of the stereo contact pickups on the steel sheet for wide LR panorama.',
      },
      {
        name: 'Mod Depth',
        range: '0 – 50',
        typicalValue: '12 – 22',
        description:
          'Subtle chorus motion in the tail that prevents static ringing on held notes.',
      },
      {
        name: 'Mod Speed',
        range: '1 – 100',
        typicalValue: '25 – 38',
        description:
          'Rate of tail modulation.',
      },
      {
        name: 'Level',
        range: '-12 to +12 dB',
        typicalValue: '0 dB',
        description:
          'Output trim feeding the FX Return channel.',
      },
    ],
    practicalExamples: [
      {
        title: 'Up-Front Pop / Rock Lead Vocal',
        venueAndSource: 'Full band live stage (98 dBA FOH) · Lead vocal on Beta 58A / V7',
        setup:
          'Patch Plate Reverb in FX2 (Bus 14). Set Pre Delay 45 ms, Decay 1.7 s, Lo Cut 200 Hz, Hi Cut 7.5 kHz, Bass Multiply 0.75×. On FX2 Return strip EQ, dip 2.5 kHz by -2 dB so the dry vocal owns the presence band.',
        result:
          'Vocal sounds glossy, wide, and record-ready without disappearing behind distorted guitars.',
      },
      {
        title: 'Punchy Arena Snare Drum Tail',
        venueAndSource: 'Medium venue or festival PA · Snare top + bottom summed to FX2',
        setup:
          'Set Pre Delay 22 ms, Decay 1.25 s, Lo Cut 160 Hz, Hi Cut 6.5 kHz (blocks hi-hat bleed splash!), Damping 6.0 kHz.',
        result:
          'Dry stick crack punches through first, followed 22 ms later by a fat, controlled stereo snare explosion.',
      },
    ],
    startingSettings: [
      {
        id: 'plate-male-vocal',
        source: 'Male vocal',
        sourceKind: 'male-vocal',
        scenario: 'Up-front rock, country, or modern worship male lead vocal',
        routingHint: 'FX2 via Mix Bus 14 (Post-Fader) · FX Return @ -9 to -6 dB',
        knobs: [
          { label: 'Pre Delay', value: 45, min: 0, max: 200, displayValue: '45 ms', color: 'accent' },
          { label: 'Decay', value: 1.6, min: 0.2, max: 6.0, step: 0.1, displayValue: '1.6 s', color: 'accent' },
          { label: 'Lo Cut', value: 210, min: 10, max: 500, displayValue: '210 Hz', color: 'amber' },
          { label: 'Hi Cut', value: 8000, min: 200, max: 20000, displayValue: '8.0 kHz', color: 'amber' },
          { label: 'Damping', value: 7000, min: 1000, max: 20000, displayValue: '7.0 kHz', color: 'led' },
          { label: 'Bass Mult', value: 0.75, min: 0.5, max: 2.0, step: 0.05, displayValue: '0.75×', color: 'violet' },
        ],
        switches: [
          { label: 'Size / Spread', value: '68 / 42' },
          { label: 'Diffuse', value: '26' },
        ],
        notes:
          'Starting point — adjust by listening. High 210 Hz Lo Cut and 45 ms Pre Delay keep low-mid vocal chest punch completely separate from the bright plate tail.',
        visualPatch: { preDelayMs: 45, decaySec: 1.6, hiCutHz: 8000, earlyBalancePct: 20 },
      },
      {
        id: 'plate-female-vocal',
        source: 'Female vocal',
        sourceKind: 'female-vocal',
        scenario: 'Silky pop, R&B, or gospel female lead vocal that cuts cleanly',
        routingHint: 'FX2 via Mix Bus 14 (Post-Fader) · FX Return @ -8 to -5 dB',
        knobs: [
          { label: 'Pre Delay', value: 40, min: 0, max: 200, displayValue: '40 ms', color: 'accent' },
          { label: 'Decay', value: 1.8, min: 0.2, max: 6.0, step: 0.1, displayValue: '1.8 s', color: 'accent' },
          { label: 'Lo Cut', value: 230, min: 10, max: 500, displayValue: '230 Hz', color: 'amber' },
          { label: 'Hi Cut', value: 6600, min: 200, max: 20000, displayValue: '6.6 kHz', color: 'amber' },
          { label: 'Damping', value: 5800, min: 1000, max: 20000, displayValue: '5.8 kHz', color: 'led' },
          { label: 'Bass Mult', value: 0.8, min: 0.5, max: 2.0, step: 0.05, displayValue: '0.80×', color: 'violet' },
        ],
        switches: [
          { label: 'Size / Spread', value: '70 / 45' },
          { label: 'Diffuse', value: '28' },
        ],
        notes:
          'Starting point — adjust by listening. Pulling Hi Cut to 6.6 kHz prevents vocal sibilance ("ess" energy around 7–9 kHz) from making the plate sound splashy.',
        visualPatch: { preDelayMs: 40, decaySec: 1.8, hiCutHz: 6600, earlyBalancePct: 20 },
      },
      {
        id: 'plate-snare',
        source: 'Snare drum',
        sourceKind: 'other',
        scenario: 'Fat, controlled backbeat snare sustain without hi-hat splash',
        routingHint: 'FX2 via Mix Bus 14 (Post-Fader, Gate Snare first!) · FX Return @ -8 dB',
        knobs: [
          { label: 'Pre Delay', value: 20, min: 0, max: 200, displayValue: '20 ms', color: 'accent' },
          { label: 'Decay', value: 1.25, min: 0.2, max: 6.0, step: 0.05, displayValue: '1.25 s', color: 'accent' },
          { label: 'Lo Cut', value: 160, min: 10, max: 500, displayValue: '160 Hz', color: 'amber' },
          { label: 'Hi Cut', value: 6200, min: 200, max: 20000, displayValue: '6.2 kHz', color: 'amber' },
          { label: 'Damping', value: 5500, min: 1000, max: 20000, displayValue: '5.5 kHz', color: 'led' },
          { label: 'Bass Mult', value: 0.75, min: 0.5, max: 2.0, step: 0.05, displayValue: '0.75×', color: 'violet' },
        ],
        switches: [
          { label: 'Size / Spread', value: '60 / 40' },
          { label: 'Diffuse', value: '28' },
        ],
        notes:
          'Starting point — adjust by listening. Gate/expand the snare channel before sending, and keep Hi Cut around 6.2 kHz so hi-hat bleed does not sizzle in the plate.',
        visualPatch: { preDelayMs: 20, decaySec: 1.25, hiCutHz: 6200, earlyBalancePct: 18 },
      },
      {
        id: 'plate-brass',
        source: 'Horns / Saxophone',
        sourceKind: 'other',
        scenario: 'Funk/soul horn section hits or tenor sax solo',
        routingHint: 'FX2 via Mix Bus 14 (Post-Fader) · FX Return @ -10 to -7 dB',
        knobs: [
          { label: 'Pre Delay', value: 28, min: 0, max: 200, displayValue: '28 ms', color: 'accent' },
          { label: 'Decay', value: 1.4, min: 0.2, max: 6.0, step: 0.1, displayValue: '1.4 s', color: 'accent' },
          { label: 'Lo Cut', value: 180, min: 10, max: 500, displayValue: '180 Hz', color: 'amber' },
          { label: 'Hi Cut', value: 7200, min: 200, max: 20000, displayValue: '7.2 kHz', color: 'amber' },
          { label: 'Damping', value: 6200, min: 1000, max: 20000, displayValue: '6.2 kHz', color: 'led' },
          { label: 'Bass Mult', value: 0.8, min: 0.5, max: 2.0, step: 0.05, displayValue: '0.80×', color: 'violet' },
        ],
        switches: [{ label: 'Spread', value: '44' }],
        notes: 'Starting point — adjust by listening. Gives tight staccato horn stabs classic Motown/Stax sustain.',
        visualPatch: { preDelayMs: 28, decaySec: 1.4, hiCutHz: 7200, earlyBalancePct: 22 },
      },
    ],
    commonMistakes: [
      {
        mistake: 'Setting Pre Delay to 0 ms on lead vocals',
        whyItHurts: 'Because plate reflections reach peak density immediately, 0 ms pre-delay coats dry consonants in metallic smear.',
        fix: 'Dial in 30–50 ms of Pre Delay so the dry syllable lands cleanly before the plate halo.',
      },
      {
        mistake: 'Sending an ungated snare mic full of hi-hat bleed into a bright Plate',
        whyItHurts: 'Turns every hi-hat 16th note into loud white-noise wash across the PA.',
        fix: 'Engage the snare channel Gate/Expander and roll Plate Hi Cut down to 5.8–6.5 kHz.',
      },
    ],
    visualDefaults: {
      preDelayMs: 42,
      decaySec: 1.7,
      hiCutHz: 7200,
      earlyBalancePct: 20,
    },
  },

  /* ================================================================ */
  /* 4. ROOM REVERB                                                   */
  /* ================================================================ */
  {
    id: 'room-reverb',
    name: 'Room Reverb',
    m32Algorithm: 'Room Reverb',
    category: 'Reverb',
    tagline: 'Short, punchy medium-room reflections that add dimension and physical body to drums, guitars, and uptempo vocals.',
    slotCompatibility: 'FX1-4',
    slotDetail: 'Must live in FX1–FX4 (commonly loaded in FX2 or FX4 via Mix Bus 14 or 16).',
    routingMode: 'Send & Return',
    channelMode: 'True Stereo',
    whatItDoes:
      'Simulates a well-treated medium live tracking studio or rehearsal room (10–30 m) with pronounced early wall reflections and a short, tight decay tail (0.5–1.3 s). It adds three-dimensional thickness and stereo realism without an obvious trailing "wash".',
    howItChangesSound:
      'Fattens thin, close-miked sources (like an SM57 jammed against a guitar cab grill or dry close drum mics) by wrapping them in short early reflections that the human ear perceives as size and punch rather than distant echo.',
    whenToUse: [
      'Uptempo rock, funk, pop, hip-hop, and praise songs (>120 BPM) where long Hall tails clutter the groove.',
      'Close-miked drum kits, percussion, electric guitar cabinets, and horn sections needing stereo width.',
      'Energetic vocals in small-to-medium venues where you want thickness without obvious reverberation.',
      'In-ear monitor (IEM) mixes for musicians who hate feeling isolated inside sealed earpieces.',
    ],
    whenNotToUse: [
      'Slow, cinematic ballads crying out for long 2.5-second atmospheric tails (use Hall or Plate instead).',
      'Small boxy venues with hard parallel plaster walls that already suffer from 300–500 Hz slap flutter.',
      'Heavy sub-bass sources (808s, synth bass, kick sub mic).',
    ],
    importantParameters: [
      {
        name: 'Decay',
        whyItMatters:
          'Keep short (0.6–1.2 s) so each drum hit or vocal syllable finishes decaying before the next beat.',
      },
      {
        name: 'Size',
        whyItMatters:
          'Sets wall distance (12–28 m sounds like a punchy studio live room; <10 m can sound comb-filtered or boxy).',
      },
      {
        name: 'Pre Delay',
        whyItMatters:
          '8–20 ms integrates tightly as natural room body; 25+ ms separates into a noticeable slap.',
      },
      {
        name: 'Damping & Lo Cut',
        whyItMatters:
          'Controls virtual wall treatment so the room sounds like warm wood/fabric rather than a tiled bathroom.',
      },
    ],
    parameters: [
      {
        name: 'Pre Delay',
        range: '0 – 200 ms',
        typicalValue: '8 – 22 ms',
        description:
          'Initial gap before first wall reflections arrive. Short values (10–18 ms) fuse reflections into perceived source thickness.',
        important: true,
      },
      {
        name: 'Decay',
        range: '0.2 – 5.0 s',
        typicalValue: '0.65 – 1.2 s',
        description:
          'RT60 room decay time. Staying under 1.2 s keeps fast arrangements tight and punchy.',
        important: true,
      },
      {
        name: 'Size',
        range: '2 – 100 m',
        typicalValue: '15 – 28 m',
        description:
          'Virtual studio floor size. Around 18–26 m avoids small-closet comb filtering while staying intimate.',
        important: true,
      },
      {
        name: 'Damping',
        range: '1.0 – 20.0 kHz',
        typicalValue: '4.8 – 7.5 kHz',
        description:
          'High-frequency absorption frequency. Lower values mimic acoustic foam/curtains; higher values sound like hardwood/brick.',
        important: true,
      },
      {
        name: 'Diffuse',
        range: '0 – 30',
        typicalValue: '15 – 22',
        description:
          'Wall scatter irregularity. Moderate diffusion (16–20) retains natural wood-room liveliness.',
      },
      {
        name: 'Lo Cut',
        range: '10 – 500 Hz',
        typicalValue: '120 – 190 Hz',
        description:
          'Input high-pass filter preventing floor tom and vocal plosive boom from muddying the room.',
      },
      {
        name: 'Hi Cut',
        range: '0.2 – 20.0 kHz',
        typicalValue: '6.5 – 9.5 kHz',
        description:
          'Input low-pass filter smoothing harsh transients before room reflection generation.',
      },
      {
        name: 'Bass Multiply',
        range: '0.50 – 2.00×',
        typicalValue: '0.80 – 0.95×',
        description:
          'Controls low-frequency ring time relative to mid decay.',
      },
      {
        name: 'Spread',
        range: '0 – 50',
        typicalValue: '28 – 40',
        description:
          'Stereo width across Main LR.',
      },
      {
        name: 'Shape',
        range: '0 – 250',
        typicalValue: '15 – 40',
        description:
          'Keeps energy front-loaded in early reflections when set low (15–35).',
      },
      {
        name: 'Mod Speed',
        range: '1 – 100',
        typicalValue: '15 – 25',
        description:
          'Gentle modulation to avoid static room-mode ringing.',
      },
      {
        name: 'Level',
        range: '-12 to +12 dB',
        typicalValue: '0 dB',
        description:
          'Output trim feeding the stereo FX Return channel.',
      },
    ],
    practicalExamples: [
      {
        title: 'Uptempo Funk / Pop Vocal Thickness',
        venueAndSource: '132 BPM live band · Lead + 3 backing vocals',
        setup:
          'Patch Room Reverb in FX4 (Bus 16) with Decay 0.85 s, Pre Delay 18 ms, Size 22 m, Lo Cut 180 Hz, Damping 5.8 kHz.',
        result:
          'Vocals feel wide and three-dimensional on every fast 16th-note phrase without a single muddy tail hanging over rests.',
      },
      {
        title: 'Mono Close-Miked Electric Guitar Amp Widener',
        venueAndSource: 'Single SM57 on 1×12 guitar combo · Silent or low-volume stage',
        setup:
          'Pan dry guitar slightly left (-35), send to Room Reverb (Size 18 m, Pre Delay 12 ms, Decay 0.7 s, Hi Cut 6.0 kHz) and pan FX Return wide or opposite.',
        result:
          'Transforms a narrow, two-dimensional close mic into a lively room-miked amp across the stereo image.',
      },
    ],
    startingSettings: [
      {
        id: 'room-male-vocal',
        source: 'Male vocal',
        sourceKind: 'male-vocal',
        scenario: 'Uptempo rock, funk, hip-hop, or energetic praise male vocal',
        routingHint: 'FX4 via Mix Bus 16 (Post-Fader) · FX Return @ -9 to -6 dB',
        knobs: [
          { label: 'Pre Delay', value: 18, min: 0, max: 200, displayValue: '18 ms', color: 'accent' },
          { label: 'Decay', value: 0.9, min: 0.2, max: 5.0, step: 0.05, displayValue: '0.90 s', color: 'accent' },
          { label: 'Size', value: 22, min: 2, max: 100, displayValue: '22 m', color: 'violet' },
          { label: 'Lo Cut', value: 180, min: 10, max: 500, displayValue: '180 Hz', color: 'amber' },
          { label: 'Hi Cut', value: 7800, min: 200, max: 20000, displayValue: '7.8 kHz', color: 'amber' },
          { label: 'Damping', value: 5800, min: 1000, max: 20000, displayValue: '5.8 kHz', color: 'led' },
        ],
        switches: [
          { label: 'Bass Mult', value: '0.80×' },
          { label: 'Diffuse / Spread', value: '18 / 34' },
        ],
        notes:
          'Starting point — adjust by listening. If 300–450 Hz sounds boxy on the FX Return, cut 380 Hz by -3 dB on the FX Return channel PEQ.',
        visualPatch: { preDelayMs: 18, decaySec: 0.9, hiCutHz: 7800, earlyBalancePct: 62 },
      },
      {
        id: 'room-female-vocal',
        source: 'Female vocal',
        sourceKind: 'female-vocal',
        scenario: 'Punchy uptempo pop, soul, or musical-theatre female vocal',
        routingHint: 'FX4 via Mix Bus 16 (Post-Fader) · FX Return @ -8 to -5 dB',
        knobs: [
          { label: 'Pre Delay', value: 16, min: 0, max: 200, displayValue: '16 ms', color: 'accent' },
          { label: 'Decay', value: 1.05, min: 0.2, max: 5.0, step: 0.05, displayValue: '1.05 s', color: 'accent' },
          { label: 'Size', value: 25, min: 2, max: 100, displayValue: '25 m', color: 'violet' },
          { label: 'Lo Cut', value: 200, min: 10, max: 500, displayValue: '200 Hz', color: 'amber' },
          { label: 'Hi Cut', value: 7200, min: 200, max: 20000, displayValue: '7.2 kHz', color: 'amber' },
          { label: 'Damping', value: 5400, min: 1000, max: 20000, displayValue: '5.4 kHz', color: 'led' },
        ],
        switches: [
          { label: 'Bass Mult', value: '0.85×' },
          { label: 'Diffuse / Spread', value: '20 / 38' },
        ],
        notes:
          'Starting point — adjust by listening. Adds body and width around staccato melodies while keeping rapid lyrics crystal clear.',
        visualPatch: { preDelayMs: 16, decaySec: 1.05, hiCutHz: 7200, earlyBalancePct: 58 },
      },
      {
        id: 'room-drums',
        source: 'Snare & Toms',
        sourceKind: 'other',
        scenario: 'Live studio drum room punch on dry stages or electronic drum kits',
        routingHint: 'FX4 via Mix Bus 16 (Post-Fader) · FX Return @ -8 to -5 dB',
        knobs: [
          { label: 'Pre Delay', value: 10, min: 0, max: 200, displayValue: '10 ms', color: 'accent' },
          { label: 'Decay', value: 0.75, min: 0.2, max: 5.0, step: 0.05, displayValue: '0.75 s', color: 'accent' },
          { label: 'Size', value: 20, min: 2, max: 100, displayValue: '20 m', color: 'violet' },
          { label: 'Lo Cut', value: 130, min: 10, max: 500, displayValue: '130 Hz', color: 'amber' },
          { label: 'Hi Cut', value: 7500, min: 200, max: 20000, displayValue: '7.5 kHz', color: 'amber' },
          { label: 'Damping', value: 5200, min: 1000, max: 20000, displayValue: '5.2 kHz', color: 'led' },
        ],
        switches: [{ label: 'Shape / Spread', value: '20 / 36' }],
        notes:
          'Starting point — adjust by listening. Huge upgrade for electronic Roland/Yamaha drum kits that sound overly clinical through direct outputs.',
        visualPatch: { preDelayMs: 10, decaySec: 0.75, hiCutHz: 7500, earlyBalancePct: 70 },
      },
      {
        id: 'room-electric-gtr',
        source: 'Electric guitar',
        sourceKind: 'other',
        scenario: 'Amp modeller (Kemper/Helix/Tonex) or dry close-miked cab',
        routingHint: 'FX4 via Mix Bus 16 (Post-Fader) · FX Return @ -12 to -8 dB',
        knobs: [
          { label: 'Pre Delay', value: 8, min: 0, max: 200, displayValue: '8 ms', color: 'accent' },
          { label: 'Decay', value: 0.65, min: 0.2, max: 5.0, step: 0.05, displayValue: '0.65 s', color: 'accent' },
          { label: 'Size', value: 16, min: 2, max: 100, displayValue: '16 m', color: 'violet' },
          { label: 'Lo Cut', value: 150, min: 10, max: 500, displayValue: '150 Hz', color: 'amber' },
          { label: 'Hi Cut', value: 5800, min: 200, max: 20000, displayValue: '5.8 kHz', color: 'amber' },
          { label: 'Damping', value: 4800, min: 1000, max: 20000, displayValue: '4.8 kHz', color: 'led' },
        ],
        switches: [{ label: 'Spread', value: '35' }],
        notes:
          'Starting point — adjust by listening. Restores "amp-in-the-room" air to direct digital amp modellers.',
        visualPatch: { preDelayMs: 8, decaySec: 0.65, hiCutHz: 5800, earlyBalancePct: 75 },
      },
    ],
    commonMistakes: [
      {
        mistake: 'Setting Room Size too small (< 8 m) with high wet level',
        whyItHurts: 'Tightly spaced reflections create audible metallic comb filtering ("tiled shower stall" resonance).',
        fix: 'Keep Size between 15 m and 30 m and blend subtly until the source simply feels wider when unmuted.',
      },
      {
        mistake: 'Pushing Room Reverb loud enough to hear as an obvious tail',
        whyItHurts: 'Medium room reflections sound boxy when mixed too hot; Room Reverb works best right at the threshold of perception.',
        fix: 'Bring FX Return up until you clearly hear the room, then pull the fader back down 3 dB — toggle Mute to verify the 3D lift.',
      },
    ],
    visualDefaults: {
      preDelayMs: 15,
      decaySec: 0.9,
      hiCutHz: 7500,
      earlyBalancePct: 65,
    },
  },

  /* ================================================================ */
  /* 5. AMBIENCE                                                      */
  /* ================================================================ */
  {
    id: 'ambience',
    name: 'Ambience',
    m32Algorithm: 'Ambience',
    category: 'Reverb',
    tagline: 'Invisible early-reflection stereo "air" that un-dries close mics, IEM mixes, and broadcast feeds with almost zero audible tail.',
    slotCompatibility: 'FX1-4',
    slotDetail: 'Runs in FX1–FX4 (great utility choice in FX4 via Mix Bus 16 for IEMs, livestream feeds, or theatre dialogue).',
    routingMode: 'Send & Return',
    channelMode: 'True Stereo',
    whatItDoes:
      'Generates a finely tuned cluster of psychoacoustic early reflections (0.2–0.7 s) with minimal late reverberant tail. You barely hear it as "reverb" until you mute it — at which point dry close mics and DI sources suddenly collapse into flat, claustrophobic mono.',
    howItChangesSound:
      'Softens harsh proximity closeness and adds natural stereo air around dry sources without pushing them back or blurring rapid speech/syllables. Ideal "invisible glue" when a real reverb tail would ruin intelligibility.',
    whenToUse: [
      'In-ear monitor (IEM) mixes when singers complain their ears feel "too dry and sealed" without risking sloppy pitch from long reverb.',
      'Theatre headsets, broadcast/livestream matrix mixes, or corporate presenters in dead studio stages needing subtle natural air.',
      'DI keyboards, acoustic guitars, electronic percussion, and horns that sound overly clinical next to live microphones.',
      'Reverberant church sanctuaries where FOH needs zero extra tail, yet livestream + IEMs need subtle early stereo space.',
    ],
    whenNotToUse: [
      'When the artist asks for lush, dramatic ballad sustain or big snare explosion — Ambience is intentionally nearly tail-less.',
      'Feeding loud stage floor wedges with lapel/headset mics right on the threshold of feedback (keep lapel wedges 100% dry!).',
    ],
    importantParameters: [
      {
        name: 'Size & Pre Delay',
        whyItMatters:
          'Defines the perceived distance between the listener and the stage boundary (4–14 ms Pre Delay + 20–45% Size feels natural and immediate).',
      },
      {
        name: 'Tail Gain & Decay',
        whyItMatters:
          'Keeps the late tail tucked low (15–35% Tail Gain, 0.35–0.65 s Decay) so speech and fast music stay razor-sharp.',
      },
      {
        name: 'Lo Cut & Hi Cut',
        whyItMatters:
          'Prevents low-mid muddiness and high-frequency headset hiss from widening across the stereo bus.',
      },
    ],
    parameters: [
      {
        name: 'Pre Delay',
        range: '0 – 100 ms',
        typicalValue: '5 – 14 ms',
        description:
          'Short psychoacoustic onset delay establishing front-to-back stage placement.',
        important: true,
      },
      {
        name: 'Decay',
        range: '0.1 – 1.5 s',
        typicalValue: '0.35 – 0.60 s',
        description:
          'Duration of the reflection cluster and subtle tail fade-out.',
        important: true,
      },
      {
        name: 'Size',
        range: '2 – 100%',
        typicalValue: '22 – 45%',
        description:
          'Spreads the reflection taps across a small studio booth (15%) up to a theatre stage (50%).',
        important: true,
      },
      {
        name: 'Tail Gain',
        range: '0 – 100%',
        typicalValue: '15 – 35%',
        description:
          'Controls how much diffuse late sustain follows the early reflection cluster. Keep low (15–25%) for speech/theatre.',
        important: true,
      },
      {
        name: 'Diffuse',
        range: '0 – 30',
        typicalValue: '16 – 24',
        description:
          'Smooths discrete tap clicks on sharp percussive transients.',
      },
      {
        name: 'Lo Cut',
        range: '10 – 500 Hz',
        typicalValue: '140 – 220 Hz',
        description:
          'High-pass filter keeping proximity boom out of the stereo ambience field.',
      },
      {
        name: 'Hi Cut',
        range: '0.2 – 20.0 kHz',
        typicalValue: '7.0 – 11.0 kHz',
        description:
          'Low-pass filter keeping wireless pack hiss and harsh sibilance tame.',
      },
      {
        name: 'Damping',
        range: '1.0 – 20.0 kHz',
        typicalValue: '5.5 – 8.0 kHz',
        description:
          'High-frequency absorption across the brief reflection decay.',
      },
      {
        name: 'Spread',
        range: '0 – 50',
        typicalValue: '35 – 48',
        description:
          'Binaural stereo width — especially rewarding in stereo IEMs and livestream headphones.',
      },
      {
        name: 'Mod',
        range: '0 – 100%',
        typicalValue: '10 – 20%',
        description:
          'Gentle micro-modulation preventing phase comb colouration when summed to mono PA zones.',
      },
      {
        name: 'Level',
        range: '-12 to +12 dB',
        typicalValue: '0 dB',
        description:
          'Output trim feeding the FX Return channel.',
      },
    ],
    practicalExamples: [
      {
        title: 'Stereo IEM "Breathing Space" Without Pitch Smear',
        venueAndSource: 'Band on sealed custom in-ear monitors · Vocals + DI guitars',
        setup:
          'Load Ambience in FX4 (Bus 16). Set Decay 0.48 s, Size 32%, Tail Gain 25%, Spread 44. Route FX4 Return exclusively into stereo IEM buses (-12 dB) while keeping FOH on Hall/Plate.',
        result:
          'Singers feel natural room air in their ears and sing in tune effortlessly without asking for swampy hall reverb.',
      },
      {
        title: 'Theatre / Livestream Spoken-Word Realism',
        venueAndSource: 'Broadcast matrix / YouTube livestream · Pastor or drama cast headsets',
        setup:
          'Send dialogue mics very lightly (-16 dB) to Ambience (Pre Delay 8 ms, Decay 0.35 s, Tail Gain 15%, Lo Cut 200 Hz, Hi Cut 7.5 kHz) routed to Livestream Matrix.',
        result:
          'Eliminates the uncomfortable "voice inside your skull" dry-headphone effect for online viewers while preserving 100% speech clarity.',
      },
    ],
    startingSettings: [
      {
        id: 'ambience-male-vocal',
        source: 'Male vocal',
        sourceKind: 'male-vocal',
        scenario: 'Fast lyric delivery, rap/hip-hop, or dry IEM vocal air',
        routingHint: 'FX4 via Mix Bus 16 (Post-Fader) · FX Return @ -10 to -6 dB',
        knobs: [
          { label: 'Pre Delay', value: 10, min: 0, max: 100, displayValue: '10 ms', color: 'accent' },
          { label: 'Decay', value: 0.45, min: 0.1, max: 1.5, step: 0.05, displayValue: '0.45 s', color: 'accent' },
          { label: 'Size', value: 30, min: 2, max: 100, displayValue: '30%', color: 'violet' },
          { label: 'Tail Gain', value: 22, min: 0, max: 100, displayValue: '22%', color: 'led' },
          { label: 'Lo Cut', value: 190, min: 10, max: 500, displayValue: '190 Hz', color: 'amber' },
          { label: 'Hi Cut', value: 8500, min: 200, max: 20000, displayValue: '8.5 kHz', color: 'amber' },
        ],
        switches: [
          { label: 'Spread', value: '42' },
          { label: 'Mod', value: '14%' },
        ],
        notes:
          'Starting point — adjust by listening. Gives rapid-fire male vocals stereo presence and size with zero tail overhang.',
        visualPatch: { preDelayMs: 10, decaySec: 0.45, hiCutHz: 8500, earlyBalancePct: 85 },
      },
      {
        id: 'ambience-female-vocal',
        source: 'Female vocal',
        sourceKind: 'female-vocal',
        scenario: 'Intimate upfront vocal air for IEMs, theatre, or reflective rooms',
        routingHint: 'FX4 via Mix Bus 16 (Post-Fader) · FX Return @ -9 to -6 dB',
        knobs: [
          { label: 'Pre Delay', value: 12, min: 0, max: 100, displayValue: '12 ms', color: 'accent' },
          { label: 'Decay', value: 0.55, min: 0.1, max: 1.5, step: 0.05, displayValue: '0.55 s', color: 'accent' },
          { label: 'Size', value: 35, min: 2, max: 100, displayValue: '35%', color: 'violet' },
          { label: 'Tail Gain', value: 28, min: 0, max: 100, displayValue: '28%', color: 'led' },
          { label: 'Lo Cut', value: 210, min: 10, max: 500, displayValue: '210 Hz', color: 'amber' },
          { label: 'Hi Cut', value: 7800, min: 200, max: 20000, displayValue: '7.8 kHz', color: 'amber' },
        ],
        switches: [
          { label: 'Spread', value: '45' },
          { label: 'Mod', value: '16%' },
        ],
        notes:
          'Starting point — adjust by listening. Works brilliantly in live churches where the room already provides long reverb, adding stereo width up front without lengthening decay.',
        visualPatch: { preDelayMs: 12, decaySec: 0.55, hiCutHz: 7800, earlyBalancePct: 80 },
      },
      {
        id: 'ambience-speech',
        source: 'Speech / Livestream',
        sourceKind: 'other',
        scenario: 'Broadcast / stream mix for presenter, pastor, or theatre cast',
        routingHint: 'FX4 routed to Broadcast Matrix / Bus ONLY (Keep FOH wedges dry!)',
        knobs: [
          { label: 'Pre Delay', value: 7, min: 0, max: 100, displayValue: '7 ms', color: 'accent' },
          { label: 'Decay', value: 0.32, min: 0.1, max: 1.5, step: 0.02, displayValue: '0.32 s', color: 'accent' },
          { label: 'Size', value: 22, min: 2, max: 100, displayValue: '22%', color: 'violet' },
          { label: 'Tail Gain', value: 14, min: 0, max: 100, displayValue: '14%', color: 'led' },
          { label: 'Lo Cut', value: 220, min: 10, max: 500, displayValue: '220 Hz', color: 'amber' },
          { label: 'Hi Cut', value: 7200, min: 200, max: 20000, displayValue: '7.2 kHz', color: 'amber' },
        ],
        switches: [{ label: 'Spread', value: '36' }],
        notes:
          'Starting point — adjust by listening on closed headphones. Blend so subtly (-16 to -12 dB) that listeners only notice if you mute it.',
        visualPatch: { preDelayMs: 7, decaySec: 0.32, hiCutHz: 7200, earlyBalancePct: 90 },
      },
      {
        id: 'ambience-acoustic-di',
        source: 'Acoustic / Percussion',
        sourceKind: 'other',
        scenario: 'Dry DI mandolin, acoustic guitar, cajon, or hand percussion',
        routingHint: 'FX4 via Mix Bus 16 (Post-Fader) · FX Return @ -10 to -7 dB',
        knobs: [
          { label: 'Pre Delay', value: 9, min: 0, max: 100, displayValue: '9 ms', color: 'accent' },
          { label: 'Decay', value: 0.5, min: 0.1, max: 1.5, step: 0.05, displayValue: '0.50 s', color: 'accent' },
          { label: 'Size', value: 34, min: 2, max: 100, displayValue: '34%', color: 'violet' },
          { label: 'Tail Gain', value: 30, min: 0, max: 100, displayValue: '30%', color: 'led' },
          { label: 'Lo Cut', value: 160, min: 10, max: 500, displayValue: '160 Hz', color: 'amber' },
          { label: 'Hi Cut', value: 9500, min: 200, max: 20000, displayValue: '9.5 kHz', color: 'amber' },
        ],
        switches: [{ label: 'Spread', value: '44' }],
        notes:
          'Starting point — adjust by listening. Takes the "plugged straight into the board" edge off acoustic DI pickups.',
        visualPatch: { preDelayMs: 9, decaySec: 0.5, hiCutHz: 9500, earlyBalancePct: 82 },
      },
    ],
    commonMistakes: [
      {
        mistake: 'Cranking FX Return fader trying to hear a long reverb tail',
        whyItHurts: 'Ambience is an early-reflection processor; pushing it too loud causes phasey boxy doubling rather than lush sustain.',
        fix: 'Keep Ambience subtle for width/air, and reach for Hall or Plate Reverb when you actually want audible sustain.',
      },
      {
        mistake: 'Checking mono compatibility without slight Mod (10–15%)',
        whyItHurts: 'Very short static reflections (<12 ms) can create subtle tonal comb-filtering in mono fill speakers.',
        fix: 'Keep Mod around 12–18% and check mono front-fills/lobby feeds.',
      },
    ],
    visualDefaults: {
      preDelayMs: 10,
      decaySec: 0.48,
      hiCutHz: 8200,
      earlyBalancePct: 85,
    },
  },

  /* ================================================================ */
  /* 6. STEREO DELAY                                                  */
  /* ================================================================ */
  {
    id: 'stereo-delay',
    name: 'Stereo Delay',
    m32Algorithm: 'Stereo Delay',
    category: 'Delay',
    tagline: 'The go-to M32 tap-tempo vocal delay for depth, width, and crystal-clear space without reverb wash.',
    slotCompatibility: 'FX1-4',
    slotDetail: 'Must live in FX1–FX4 (almost universally assigned to FX3 fed by Mix Bus 15, with Time mapped to an Assignable Softkey for live Tap Tempo).',
    routingMode: 'Send & Return or Insert',
    channelMode: 'True Stereo',
    whatItDoes:
      'Captures the input signal and replays discrete rhythmic echoes synced to a master Time (1–3000 ms), with independent Left/Right rhythmic Factor multipliers, fine stereo Offset widening, Stereo/Cross/Mono feedback modes, and separate input vs feedback-loop Lo/Hi Cut filters.',
    howItChangesSound:
      'Adds tremendous dimension, sustain, and stereo width to vocals and lead instruments WITHOUT filling the gaps between words with dense reverberant mud. Filtering the feedback loop (Feed Lo Cut ~220 Hz, Feed Hi Cut ~3.5 kHz) causes each repeat to become progressively warmer and thinner so echoes tuck effortlessly behind new dry lyrics.',
    whenToUse: [
      'Virtually every live band vocal mix! Tempo-synced 1/4 or 1/8 delay adds sustain in reverberant venues where adding Hall reverb would destroy clarity.',
      'Dramatic "delay throws" — riding Bus 15 Send or FX3 Return up on the final word of a chorus line.',
      'Rockabilly/country/pop vocal slapback (95–135 ms, 0–12% feedback, +12 ms Offset) for instant stereo vocal thickness.',
      'Electric guitar solos, synth leads, and horn solos needing wide arena depth.',
    ],
    whenNotToUse: [
      'Spoken announcements, prayers, or MC chatter — always mute FX3 Return between songs!',
      'Leaving last song’s 138 BPM delay running un-tapped into a 72 BPM ballad (out-of-time repeats clash rhythmically).',
      'Setting Mix < 100% when patched as a Bus 15 Send/Return (dilutes wet fader and causes parallel phase comb filtering if Offset is 0).',
    ],
    importantParameters: [
      {
        name: 'Time (Assign to Tap-Tempo Softkey!)',
        whyItMatters:
          'Sets master quarter-note pulse (60,000 / BPM ms). Assign FX3 Time to an M32 User Assign button so you can tap every song’s tempo in 2 beats.',
      },
      {
        name: 'Feed Lo Cut & Feed Hi Cut',
        whyItMatters:
          'The secret to pro live delay: rolling Feed Hi Cut down to 3–4 kHz and Feed Lo Cut up to 220 Hz stops repeats from stepping on fresh dry vocals.',
      },
      {
        name: 'Factor L / Factor R & Offset',
        whyItMatters:
          'Keep Factor 1/1 + Offset +12 ms for wide stereo quarter notes, or set Factor L = 1 and Factor R = 3/4 for stereo quarter + dotted-eighth bounce.',
      },
      {
        name: 'Feedback L & R',
        whyItMatters:
          'Controls repeat count (15–25% gives 2–3 subtle musical echoes; 35–45% gives dramatic ballad throws).',
      },
    ],
    parameters: [
      {
        name: 'Mix',
        range: '0 – 100%',
        typicalValue: '100% (Send/Return)',
        description:
          'Dry/wet balance inside the processor. MUST be 100% when used via Mix Bus 13–16 Send & Return; use 15–30% only if inserted directly on a solo channel.',
        important: true,
      },
      {
        name: 'Time',
        range: '1 – 3000 ms',
        typicalValue: '250 – 550 ms (Tap)',
        description:
          'Master delay base time in milliseconds. Assign to an M32 Custom Assign button as "Tap Tempo" for real-time beat syncing.',
        important: true,
      },
      {
        name: 'Mode',
        range: 'Stereo / Cross / Mono',
        typicalValue: 'Stereo or Cross',
        description:
          'Stereo keeps L and R feedback loops independent; Cross ping-pongs repeats between Left and Right; Mono sums repeats center.',
      },
      {
        name: 'Factor L',
        range: '1/4, 3/8, 1/2, 2/3, 3/4, 1, 4/3, 3/2, 2, 3',
        typicalValue: '1 (or 1/2)',
        description:
          'Rhythmic subdivision multiplier applied to Time for the Left output (1 = quarter note when tapping quarter beats; 1/2 = eighth; 3/4 = dotted eighth).',
        important: true,
      },
      {
        name: 'Factor R',
        range: '1/4, 3/8, 1/2, 2/3, 3/4, 1, 4/3, 3/2, 2, 3',
        typicalValue: '1 (or 3/4)',
        description:
          'Rhythmic subdivision multiplier applied to Time for the Right output.',
        important: true,
      },
      {
        name: 'Offset',
        range: '-100 to +100 ms',
        typicalValue: '+10 to +18 ms',
        description:
          'Adds a tiny millisecond Haas offset between L and R taps so even equal 1/1 factors spread wide across stereo PA speakers.',
      },
      {
        name: 'Lo Cut',
        range: '10 – 500 Hz',
        typicalValue: '160 – 220 Hz',
        description:
          'Input high-pass filter before the delay line.',
      },
      {
        name: 'Hi Cut',
        range: '0.2 – 20.0 kHz',
        typicalValue: '4.5 – 7.5 kHz',
        description:
          'Input low-pass filter so the very first echo is slightly warmer than the dry vocal, preventing sibilant "S-S-S" machine-gun repeats.',
        important: true,
      },
      {
        name: 'Feed Lo Cut',
        range: '10 – 500 Hz',
        typicalValue: '200 – 300 Hz',
        description:
          'High-pass filter inside the regeneration loop — each subsequent repeat loses more low end and sits further back.',
        important: true,
      },
      {
        name: 'Feed Hi Cut',
        range: '0.2 – 20.0 kHz',
        typicalValue: '2.8 – 4.2 kHz',
        description:
          'Low-pass filter inside the regeneration loop — makes repeats darken naturally like vintage analog tape.',
        important: true,
      },
      {
        name: 'Feedback L',
        range: '0 – 100%',
        typicalValue: '18 – 32%',
        description:
          'Amount of Left delay output fed back into the delay input for multiple repeats.',
        important: true,
      },
      {
        name: 'Feedback R',
        range: '0 – 100%',
        typicalValue: '18 – 32%',
        description:
          'Amount of Right delay output fed back into the delay input.',
      },
    ],
    practicalExamples: [
      {
        title: 'Clarity-First Vocal Space in a Boomy Sanctuary',
        venueAndSource: 'Reflective brick church (2.5 s natural room RT60) · Worship lead vocals',
        setup:
          'Keep Hall Reverb very low (-15 dB) and rely primarily on FX3 Stereo Delay (Tap quarter note, Offset +14 ms, Feedback 22%, Feed Hi Cut 3.4 kHz). Send 15% of FX3 Delay Return into FX1 Reverb (Bus 13) to soften tap edges.',
        result:
          'Vocals sound lush, sustained, and expensive without adding another drop of muddy reverberation to a loud room.',
      },
      {
        title: 'Stereo Vocal Slapback Thickener',
        venueAndSource: 'Uptempo country, rock, or indie pop · Lead vocal',
        setup:
          'Set Time 115 ms, Factor L = 1, Factor R = 1, Offset +12 ms, Feedback L/R = 8%, Lo Cut 200 Hz, Hi Cut 5.0 kHz.',
        result:
          'Doubles and widens a single lead vocal across Main LR with zero tempo tapping required.',
      },
    ],
    startingSettings: [
      {
        id: 'sdelay-male-vocal',
        source: 'Male vocal',
        sourceKind: 'male-vocal',
        scenario: 'Tempo-synced 1/4-note stereo vocal delay (120 BPM = 500 ms base)',
        routingHint: 'FX3 via Mix Bus 15 (Post-Fader, Mix 100%) · FX Return @ -10 to -6 dB',
        knobs: [
          { label: 'Time', value: 500, min: 20, max: 1500, displayValue: '500 ms (Tap)', color: 'accent' },
          { label: 'Feedback L/R', value: 24, min: 0, max: 100, displayValue: '24%', color: 'accent' },
          { label: 'Offset', value: 14, min: -100, max: 100, displayValue: '+14 ms', color: 'violet' },
          { label: 'Lo Cut', value: 200, min: 10, max: 500, displayValue: '200 Hz', color: 'amber' },
          { label: 'Feed Lo Cut', value: 260, min: 10, max: 500, displayValue: '260 Hz', color: 'amber' },
          { label: 'Feed Hi Cut', value: 3400, min: 200, max: 20000, displayValue: '3.4 kHz', color: 'led' },
        ],
        switches: [
          { label: 'Mix / Mode', value: '100% / Cross' },
          { label: 'Factor L / R', value: '1 / 1 (Hi Cut 5.5 kHz)' },
        ],
        notes:
          'Starting point — adjust by listening and tap tempo per song. Feed Lo Cut at 260 Hz strips male chest weight off the repeats so echoes never muddy the verse.',
        visualPatch: { timeMs: 500, feedbackPct: 24, bpm: 120, stereoOffsetMs: 14, tapMode: 'stereo' },
      },
      {
        id: 'sdelay-female-vocal',
        source: 'Female vocal',
        sourceKind: 'female-vocal',
        scenario: 'Warm, non-sibilant 1/4 + dotted-1/8 vocal delay throw',
        routingHint: 'FX3 via Mix Bus 15 (Post-Fader, Mix 100%) · FX Return @ -9 to -5 dB',
        knobs: [
          { label: 'Time', value: 500, min: 20, max: 1500, displayValue: '500 ms (Tap)', color: 'accent' },
          { label: 'Feedback L/R', value: 28, min: 0, max: 100, displayValue: '28%', color: 'accent' },
          { label: 'Offset', value: 10, min: -100, max: 100, displayValue: '+10 ms', color: 'violet' },
          { label: 'Hi Cut', value: 4800, min: 200, max: 20000, displayValue: '4.8 kHz', color: 'amber' },
          { label: 'Feed Lo Cut', value: 230, min: 10, max: 500, displayValue: '230 Hz', color: 'amber' },
          { label: 'Feed Hi Cut', value: 3000, min: 200, max: 20000, displayValue: '3.0 kHz', color: 'led' },
        ],
        switches: [
          { label: 'Mix / Mode', value: '100% / Stereo' },
          { label: 'Factor L / R', value: '1 (1/4) / 3/4 (1/8.)' },
        ],
        notes:
          'Starting point — adjust by listening. Input Hi Cut at 4.8 kHz and Feed Hi Cut at 3.0 kHz keep sharp female "S" transients from repeating conspicuously across the PA.',
        visualPatch: { timeMs: 375, feedbackPct: 28, bpm: 120, stereoOffsetMs: 125, tapMode: 'stereo' },
      },
      {
        id: 'sdelay-slapback',
        source: 'Vocal / Guitar Slap',
        sourceKind: 'other',
        scenario: 'Tempo-independent 115 ms stereo thickening slapback',
        routingHint: 'FX3 via Mix Bus 15 (Post-Fader, Mix 100%) · FX Return @ -10 to -7 dB',
        knobs: [
          { label: 'Time', value: 115, min: 20, max: 1500, displayValue: '115 ms', color: 'accent' },
          { label: 'Feedback L/R', value: 8, min: 0, max: 100, displayValue: '8%', color: 'accent' },
          { label: 'Offset', value: 12, min: -100, max: 100, displayValue: '+12 ms', color: 'violet' },
          { label: 'Lo Cut', value: 210, min: 10, max: 500, displayValue: '210 Hz', color: 'amber' },
          { label: 'Hi Cut', value: 5200, min: 200, max: 20000, displayValue: '5.2 kHz', color: 'amber' },
          { label: 'Feed Hi Cut', value: 3500, min: 200, max: 20000, displayValue: '3.5 kHz', color: 'led' },
        ],
        switches: [
          { label: 'Mode', value: 'Stereo' },
          { label: 'Factor L / R', value: '1 / 1' },
        ],
        notes:
          'Starting point — adjust by listening. Great "set and forget" thickener for punk, country, blues, or rockabilly when you cannot tap tempo every song.',
        visualPatch: { timeMs: 115, feedbackPct: 8, bpm: 120, stereoOffsetMs: 12, tapMode: 'stereo' },
      },
      {
        id: 'sdelay-lead-guitar',
        source: 'Lead guitar / Synth',
        sourceKind: 'other',
        scenario: 'Soaring stadium solo lead delay with ping-pong tails',
        routingHint: 'FX3 via Mix Bus 15 (Post-Fader) · Ride up +4 dB during solo',
        knobs: [
          { label: 'Time', value: 420, min: 20, max: 1500, displayValue: '420 ms', color: 'accent' },
          { label: 'Feedback L/R', value: 36, min: 0, max: 100, displayValue: '36%', color: 'accent' },
          { label: 'Offset', value: 16, min: -100, max: 100, displayValue: '+16 ms', color: 'violet' },
          { label: 'Lo Cut', value: 180, min: 10, max: 500, displayValue: '180 Hz', color: 'amber' },
          { label: 'Hi Cut', value: 6000, min: 200, max: 20000, displayValue: '6.0 kHz', color: 'amber' },
          { label: 'Feed Hi Cut', value: 3800, min: 200, max: 20000, displayValue: '3.8 kHz', color: 'led' },
        ],
        switches: [
          { label: 'Mode', value: 'Cross (Ping-Pong)' },
          { label: 'Factor L / R', value: '1 / 3/4' },
        ],
        notes:
          'Starting point — adjust by listening. Cross mode bounces repeats across LR so solo lines sound massive without drowning center snare/vocals.',
        visualPatch: { timeMs: 420, feedbackPct: 36, bpm: 143, stereoOffsetMs: 16, tapMode: 'stereo' },
      },
    ],
    commonMistakes: [
      {
        mistake: 'Leaving Hi Cut and Feed Hi Cut wide open at 20 kHz',
        whyItHurts: 'Full-bandwidth digital echoes duplicate every breath and "S" at full brightness, confusing the listener’s ear about which syllable is live.',
        fix: 'Roll Hi Cut to 4.5–6 kHz and Feed Hi Cut to 3.0–3.8 kHz so repeats immediately step behind the dry vocal.',
      },
      {
        mistake: 'Not mapping Tap Tempo to an M32 Assign Softkey',
        whyItHurts: 'Scrolling into FX3 menus mid-show takes 5 seconds; by then the first verse has clashing out-of-tempo echoes.',
        fix: 'Open ASSIGN screen → Set Target to FX3 Parameter "Time" → Tap rhythmically on beats 1-2-3-4 as each song starts.',
      },
    ],
    visualDefaults: {
      timeMs: 500,
      feedbackPct: 28,
      bpm: 120,
      stereoOffsetMs: 14,
      tapMode: 'stereo',
    },
  },

  /* ================================================================ */
  /* 7. DUAL DELAY                                                    */
  /* ================================================================ */
  {
    id: 'dual-delay',
    name: 'Dual Delay',
    m32Algorithm: 'Dual Delay',
    category: 'Delay',
    tagline: 'Two independent delay engines in a single FX slot — run asymmetric L/R polyrhythms or two completely separate mono delays.',
    slotCompatibility: 'FX1-4',
    slotDetail: 'Runs exclusively in FX1–FX4 (great space-saver when FX1–2 hold reverbs and you need both a short vocal slap and a long throw in FX3/FX4).',
    routingMode: 'Send & Return or Insert',
    channelMode: 'Dual Mono / Stereo',
    whatItDoes:
      'Provides two discrete delay channels (Left/A and Right/B) with completely independent delay times (1–3000 ms each), independent feedback percentages, independent high/low cut filtering, pan/spread positioning, and controllable cross-feedback (X-Feed) between the two engines.',
    howItChangesSound:
      'When routed in stereo from a single send bus, Dual Delay creates rich, wide polyrhythmic tap patterns (for example, an eighth note at 250 ms on the Left speaker paired with a dotted-eighth at 375 ms on the Right speaker) or combines a tight 90 ms doubling slap on one side with a 480 ms sustain throw on the other.',
    whenToUse: [
      'Creating wide stereo rhythmic guitar or vocal grooves (e.g. 1/8 Left + dotted-1/8 Right) with independent feedback levels per side.',
      'Conserving FX1–4 slots by running Dual Mono inserts or dual-panned sends (e.g., hard-panning Bus 15 feeds Left = Vocal Slap, Bus 16/Insert Right = Solo Throw).',
      'Adding asymmetric Haas/doubling width (e.g. 18 ms Left, 31 ms Right, 0% feedback) to thicken thin backing vocals or horns.',
    ],
    whenNotToUse: [
      'When you frequently change tempos on the fly via a single Tap button and don’t want to recalculate two separate ms knobs manually (Stereo Delay with Factor L/R is faster for live tap-tempo!).',
      'Mono PA systems when using tiny 5–15 ms L/R Haas times — summing short dual delays to mono creates hollow phase comb filtering.',
    ],
    importantParameters: [
      {
        name: 'Time L & Time R',
        whyItMatters:
          'Sets independent delay times in milliseconds for Left and Right engines (use golden ratios like 2:3 or 3:4 so taps interlock musically).',
      },
      {
        name: 'Feedback L & Feedback R',
        whyItMatters:
          'Balance repeat longevity so a faster tap (Left) doesn’t outlast a slower tap (Right) — set higher % on the faster side if you want equal decay duration.',
      },
      {
        name: 'X-Feed (Cross-Feedback)',
        whyItMatters:
          'At 0%, L and R stay isolated; raising X-Feed to 20–35% blends the two rhythms across the stereo field into a lush cascading web.',
      },
      {
        name: 'Lo Cut & Hi Cut (L/R)',
        whyItMatters:
          'Tone-shapes each side independently (e.g., slightly brighter short tap on Left, darker long throw on Right).',
      },
    ],
    parameters: [
      {
        name: 'Time L',
        range: '1 – 3000 ms',
        typicalValue: '250 ms (1/8 @ 120 BPM)',
        description:
          'Delay time in milliseconds for Channel A / Left engine.',
        important: true,
      },
      {
        name: 'Time R',
        range: '1 – 3000 ms',
        typicalValue: '375 ms (1/8. @ 120 BPM)',
        description:
          'Delay time in milliseconds for Channel B / Right engine.',
        important: true,
      },
      {
        name: 'Feedback L',
        range: '0 – 100%',
        typicalValue: '25 – 35%',
        description:
          'Regeneration percentage for Left delay engine.',
        important: true,
      },
      {
        name: 'Feedback R',
        range: '0 – 100%',
        typicalValue: '18 – 28%',
        description:
          'Regeneration percentage for Right delay engine.',
        important: true,
      },
      {
        name: 'X-Feed',
        range: '0 – 100%',
        typicalValue: '0 – 25%',
        description:
          'Cross-patches Left repeats into Right and Right repeats into Left for evolving stereo bounce.',
        important: true,
      },
      {
        name: 'Lo Cut L / R',
        range: '10 – 500 Hz',
        typicalValue: '180 – 240 Hz',
        description:
          'High-pass filter preventing muddy low-mid accumulation across dual tap streams.',
      },
      {
        name: 'Hi Cut L / R',
        range: '0.2 – 20.0 kHz',
        typicalValue: '3.5 – 5.5 kHz',
        description:
          'Low-pass filter keeping dual repeats tucked smoothly behind dry vocals.',
        important: true,
      },
      {
        name: 'Pan L / Pan R (Spread)',
        range: '-100 to +100',
        typicalValue: '-75 L / +75 R',
        description:
          'Stereo placement of each delay line. Narrowing to -65/+65 keeps outer balcony listeners hearing both taps.',
      },
      {
        name: 'Mix',
        range: '0 – 100%',
        typicalValue: '100% (Send/Return)',
        description:
          'Set to 100% Wet on FX Return buses; adjust dry/wet blend only when inserted directly on an instrument channel.',
      },
      {
        name: 'Level L / Level R',
        range: '-12 to +12 dB',
        typicalValue: '0 dB / -1.5 dB',
        description:
          'Independent output trim to balance perceived loudness between short and long delay lines.',
      },
    ],
    practicalExamples: [
      {
        title: '1/8 + Dotted-1/8 Worship / Arena Guitar & Vocal Groove',
        venueAndSource: 'Song locked to 100 BPM click track · Lead vocal or clean electric guitar',
        setup:
          'At 100 BPM (quarter = 600 ms), set Time L = 300 ms (1/8), Feedback L = 30%, Time R = 450 ms (dotted 1/8), Feedback R = 22%, X-Feed = 15%, Hi Cut = 3.8 kHz.',
        result:
          'Creates the classic syncopated galloping stereo echo heard on modern arena pop and worship records.',
      },
      {
        title: 'Short Doubler + Long Throw Combo in One Slot',
        venueAndSource: 'Lead vocal needing both thickness and sustain while FX1–3 are full',
        setup:
          'Set Time L = 105 ms (Feedback 5%, Level -2 dB) for subtle slap thickness and Time R = 440 ms (Feedback 24%, Pan +35, X-Feed 20%) for musical tail.',
        result:
          'Delivers both upfront vocal weight and spacious phrase endings using only a single FX1–4 slot.',
      },
    ],
    startingSettings: [
      {
        id: 'ddelay-male-vocal',
        source: 'Male vocal',
        sourceKind: 'male-vocal',
        scenario: '1/8 Left + Dotted-1/8 Right stereo vocal spread (at 120 BPM)',
        routingHint: 'FX3 via Mix Bus 15 (Post-Fader, Mix 100%) · FX Return @ -10 to -6 dB',
        knobs: [
          { label: 'Time L (1/8)', value: 250, min: 20, max: 1500, displayValue: '250 ms', color: 'accent' },
          { label: 'Time R (1/8.)', value: 375, min: 20, max: 1500, displayValue: '375 ms', color: 'accent' },
          { label: 'Feedback L', value: 28, min: 0, max: 100, displayValue: '28%', color: 'violet' },
          { label: 'Feedback R', value: 20, min: 0, max: 100, displayValue: '20%', color: 'violet' },
          { label: 'Lo Cut', value: 220, min: 10, max: 500, displayValue: '220 Hz', color: 'amber' },
          { label: 'Hi Cut', value: 3800, min: 200, max: 20000, displayValue: '3.8 kHz', color: 'led' },
        ],
        switches: [
          { label: 'X-Feed', value: '15%' },
          { label: 'Pan L / R', value: '-75 / +75' },
        ],
        notes:
          'Starting point — adjust by listening and use the BPM → ms calculator for your song’s tempo. Higher Feedback L (28% vs 20%) ensures both sides fade out over the same bar length.',
        visualPatch: { timeMs: 250, feedbackPct: 26, bpm: 120, stereoOffsetMs: 125, tapMode: 'dual' },
      },
      {
        id: 'ddelay-female-vocal',
        source: 'Female vocal',
        sourceKind: 'female-vocal',
        scenario: 'Silky dual-tap 1/4 + dotted-1/8 ballad vocal space (at 96 BPM)',
        routingHint: 'FX3 via Mix Bus 15 (Post-Fader, Mix 100%) · FX Return @ -9 to -5 dB',
        knobs: [
          { label: 'Time L (1/8.)', value: 469, min: 20, max: 1500, displayValue: '469 ms', color: 'accent' },
          { label: 'Time R (1/4)', value: 625, min: 20, max: 1500, displayValue: '625 ms', color: 'accent' },
          { label: 'Feedback L', value: 26, min: 0, max: 100, displayValue: '26%', color: 'violet' },
          { label: 'Feedback R', value: 20, min: 0, max: 100, displayValue: '20%', color: 'violet' },
          { label: 'Lo Cut', value: 240, min: 10, max: 500, displayValue: '240 Hz', color: 'amber' },
          { label: 'Hi Cut', value: 3300, min: 200, max: 20000, displayValue: '3.3 kHz', color: 'led' },
        ],
        switches: [
          { label: 'X-Feed', value: '22%' },
          { label: 'Pan L / R', value: '-70 / +70' },
        ],
        notes:
          'Starting point — adjust by listening. Warm 3.3 kHz Hi Cut plus 22% X-Feed turns dual taps into a wide, velvety halo around sustained high notes.',
        visualPatch: { timeMs: 469, feedbackPct: 25, bpm: 96, stereoOffsetMs: 156, tapMode: 'dual' },
      },
      {
        id: 'ddelay-electric-guitar',
        source: 'Clean electric guitar',
        sourceKind: 'other',
        scenario: 'Rhythmic stereo ambient guitar pattern',
        routingHint: 'FX3 Send or Channel Insert (Mix 30% if inserted)',
        knobs: [
          { label: 'Time L (1/8)', value: 300, min: 20, max: 1500, displayValue: '300 ms', color: 'accent' },
          { label: 'Time R (1/8.)', value: 450, min: 20, max: 1500, displayValue: '450 ms', color: 'accent' },
          { label: 'Feedback L', value: 36, min: 0, max: 100, displayValue: '36%', color: 'violet' },
          { label: 'Feedback R', value: 28, min: 0, max: 100, displayValue: '28%', color: 'violet' },
          { label: 'Lo Cut', value: 160, min: 10, max: 500, displayValue: '160 Hz', color: 'amber' },
          { label: 'Hi Cut', value: 5000, min: 200, max: 20000, displayValue: '5.0 kHz', color: 'led' },
        ],
        switches: [
          { label: 'X-Feed', value: '12%' },
          { label: 'Tempo Basis', value: '100 BPM' },
        ],
        notes:
          'Starting point — adjust by listening. Pluck muted eighth notes to hear an interlocking 16th-note dotted stereo cascade.',
        visualPatch: { timeMs: 300, feedbackPct: 34, bpm: 100, stereoOffsetMs: 150, tapMode: 'dual' },
      },
      {
        id: 'ddelay-bgv-doubler',
        source: 'Backing vocals / Horns',
        sourceKind: 'other',
        scenario: 'Micro-delay stereo doubler (no audible echo repeats)',
        routingHint: 'FX4 via Mix Bus 16 (Post-Fader, Stereo PA only) · FX Return @ -9 dB',
        knobs: [
          { label: 'Time L', value: 19, min: 1, max: 200, displayValue: '19 ms', color: 'accent' },
          { label: 'Time R', value: 31, min: 1, max: 200, displayValue: '31 ms', color: 'accent' },
          { label: 'Feedback L', value: 0, min: 0, max: 100, displayValue: '0%', color: 'violet' },
          { label: 'Feedback R', value: 0, min: 0, max: 100, displayValue: '0%', color: 'violet' },
          { label: 'Lo Cut', value: 200, min: 10, max: 500, displayValue: '200 Hz', color: 'amber' },
          { label: 'Hi Cut', value: 6500, min: 200, max: 20000, displayValue: '6.5 kHz', color: 'led' },
        ],
        switches: [
          { label: 'X-Feed', value: '0%' },
          { label: 'Pan L / R', value: '-85 / +85' },
        ],
        notes:
          'Starting point — adjust by listening and check mono front-fills! Prime-number millisecond spacing (19 ms / 31 ms) minimizes comb peaks.',
        visualPatch: { timeMs: 31, feedbackPct: 5, bpm: 120, stereoOffsetMs: -12, tapMode: 'dual' },
      },
    ],
    commonMistakes: [
      {
        mistake: 'Setting identical Feedback % on drastically different L/R delay times while X-Feed is high (>50%)',
        whyItHurts: 'The shorter side regenerates twice as often per bar and quickly snowballs into cluttered runaway mud.',
        fix: 'Keep combined Feedback + X-Feed conservative (20–30% Feedback, 10–20% X-Feed) and trim each side with ears.',
      },
      {
        mistake: 'Picking random non-related millisecond numbers (e.g. 290 ms & 340 ms) on rhythmic songs',
        whyItHurts: 'Produces flamming, stumbling echoes that fight the drummer’s pocket.',
        fix: 'Calculate clean subdivisions from BPM (e.g. 1/8 + dotted 1/8, or 1/4 + 1/4 triplet).',
      },
    ],
    visualDefaults: {
      timeMs: 250,
      feedbackPct: 28,
      bpm: 120,
      stereoOffsetMs: 125,
      tapMode: 'dual',
    },
  },

  /* ================================================================ */
  /* 8. 3-TAP DELAY                                                   */
  /* ================================================================ */
  {
    id: '3-tap-delay',
    name: '3-Tap Delay',
    m32Algorithm: '3-Tap Delay',
    category: 'Delay',
    tagline: 'Panoramic Left–Center–Right rhythmic multi-tap delay that wraps vocals and solos across the entire stage width.',
    slotCompatibility: 'FX1-4',
    slotDetail: 'Must live in FX1–FX4 (ideal in FX3 fed by Mix Bus 15 when you want tap-tempo synced L/C/R stereo movement).',
    routingMode: 'Send & Return',
    channelMode: 'True Stereo',
    whatItDoes:
      'Derives three independent delay taps (Base Tap, Tap A, and Tap B) from a single tap-tempo-friendly Master Time. Each of the three taps has its own rhythmic Factor multiplier, independent Gain level, and full stereo Pan control (-100 Left to +100 Right), allowing an echo phrase to dance Left → Right → Center before feeding back.',
    howItChangesSound:
      'Creates a three-dimensional, cinematic sweep across stereo PA arrays that feels far deeper and less repetitive than a single mono echo. Because you only need low feedback (10–20%) when 3 distinct taps already fire per send transient, the tail clears out cleanly as soon as the phrase ends!',
    whenToUse: [
      'Big pop, R&B, worship, and arena rock chorus vocals where you want wide Left → Right → Center movement synced to one Tap Tempo button.',
      'Solo instruments (saxophone, violin, synth lead, electric guitar) needing expansive widescreen presence without drowning in long feedback loops.',
      'Creating lush ambient clusters that bridge the gap between rhythmic delay and early-reflection reverb.',
    ],
    whenNotToUse: [
      'Narrow mono PA deployments (portable column speaker or single center cluster) — panning L/C/R collapses to one dense mono burst.',
      'Busy vocal harmony arrangements where 6 singers all trigger 3 taps each simultaneously (keep 3-Tap Delay focused on the lead vocalist!).',
    ],
    importantParameters: [
      {
        name: 'Time Base',
        whyItMatters:
          'Single master tempo reference (assignable to an M32 Tap-Tempo button) that scales all three taps simultaneously.',
      },
      {
        name: 'Factor A & Factor B',
        whyItMatters:
          'Subdivides Tap A and Tap B against the Base Tap (e.g. Tap A = 1/2 Left, Tap B = 3/4 Right, Base = 1 Center gives an 1/8 → 1/8. → 1/4 sweep!).',
      },
      {
        name: 'Pan Base, Pan A & Pan B + Gain A/B',
        whyItMatters:
          'Places each tap across the stereo horizon and tapers their levels (e.g. 85% → 75% → 65%) for a natural decaying arc.',
      },
      {
        name: 'Feedback',
        whyItMatters:
          'Keep low (10–22%)! Three taps already produce three echoes on pass #1; 20% feedback yields six musical taps.',
      },
    ],
    parameters: [
      {
        name: 'Time Base',
        range: '1 – 3000 ms',
        typicalValue: '400 – 600 ms (Tap 1/4)',
        description:
          'Master delay time for the Base tap (Factor 1) and tempo anchor for Tap A and Tap B.',
        important: true,
      },
      {
        name: 'Gain Base',
        range: '0 – 100%',
        typicalValue: '65 – 85%',
        description:
          'Output amplitude of the master Base tap.',
      },
      {
        name: 'Pan Base',
        range: '-100 (L) to +100 (R)',
        typicalValue: '0 (Center)',
        description:
          'Stereo position of the Base tap. Placing Base at 0 (Center) anchors the final quarter-note arrival behind the dry vocal.',
      },
      {
        name: 'Factor A',
        range: '1/4, 3/8, 1/2, 2/3, 3/4, 1, 4/3, 3/2, 2, 3',
        typicalValue: '1/2 (1/8 note)',
        description:
          'Multiplier applied to Time Base for Tap A.',
        important: true,
      },
      {
        name: 'Gain A',
        range: '0 – 100%',
        typicalValue: '80 – 90%',
        description:
          'Output amplitude of Tap A.',
      },
      {
        name: 'Pan A',
        range: '-100 (L) to +100 (R)',
        typicalValue: '-80 (Left)',
        description:
          'Stereo position of Tap A.',
        important: true,
      },
      {
        name: 'Factor B',
        range: '1/4, 3/8, 1/2, 2/3, 3/4, 1, 4/3, 3/2, 2, 3',
        typicalValue: '3/4 (Dotted 1/8)',
        description:
          'Multiplier applied to Time Base for Tap B.',
        important: true,
      },
      {
        name: 'Gain B',
        range: '0 – 100%',
        typicalValue: '70 – 80%',
        description:
          'Output amplitude of Tap B.',
      },
      {
        name: 'Pan B',
        range: '-100 (L) to +100 (R)',
        typicalValue: '+80 (Right)',
        description:
          'Stereo position of Tap B.',
        important: true,
      },
      {
        name: 'Feedback',
        range: '0 – 100%',
        typicalValue: '12 – 24%',
        description:
          'Recirculates the base delay path to repeat the 3-tap pattern. Low values stay clean and musical.',
        important: true,
      },
      {
        name: 'X-Feedback',
        range: 'Off / On',
        typicalValue: 'On',
        description:
          'Cross-feeds regeneration across stereo channels for extra spatial diffusion.',
      },
      {
        name: 'Lo Cut / Hi Cut',
        range: '10–500 Hz / 0.2–20 kHz',
        typicalValue: '200 Hz / 3.6 kHz',
        description:
          'Band-limits the 3-tap cluster so panned repeats never distract from dry center intelligibility.',
        important: true,
      },
      {
        name: 'Mix',
        range: '0 – 100%',
        typicalValue: '100% (Send/Return)',
        description:
          'Keep at 100% Wet when patched on an M32 FX Return channel.',
      },
    ],
    practicalExamples: [
      {
        title: 'Widescreen Left → Right → Center Vocal Chorus Throw',
        venueAndSource: 'Stereo line array · Lead singer on dramatic chorus endings',
        setup:
          'Tap quarter note into Time Base. Set Tap A = Factor 1/2 (Pan -80, Gain 85%), Tap B = Factor 3/4 (Pan +80, Gain 75%), Base = Factor 1 (Pan 0, Gain 65%), Feedback = 16%, Hi Cut = 3.5 kHz.',
        result:
          'Every sustained chorus word sweeps smoothly Left (1/8) → Right (dotted 1/8) → Center (1/4) and clears out before the next downbeat!',
      },
      {
        title: 'Triplet Gospel / Blues Lead Vocal Cascade',
        venueAndSource: '6/8 or 12/8 slow gospel ballad · Powerhouse lead vocal',
        setup:
          'Tap dotted-quarter pulse into Time Base. Set Factor A = 1/3 (-75 L), Factor B = 2/3 (+75 R), Base = 1 (0 C), Feedback = 14%, Hi Cut = 3.2 kHz.',
        result:
          'Locks three warm echoes right onto the 1-2-3 triplet subdivisions of a 6/8 ballad.',
      },
    ],
    startingSettings: [
      {
        id: '3tap-male-vocal',
        source: 'Male vocal',
        sourceKind: 'male-vocal',
        scenario: 'L → R → C widescreen vocal throw (1/8 → 1/8. → 1/4 at 110 BPM)',
        routingHint: 'FX3 via Mix Bus 15 (Post-Fader, Lead Vocal Only) · FX Return @ -10 to -6 dB',
        knobs: [
          { label: 'Time Base', value: 545, min: 20, max: 1500, displayValue: '545 ms (Tap)', color: 'accent' },
          { label: 'Feedback', value: 16, min: 0, max: 100, displayValue: '16%', color: 'accent' },
          { label: 'Gain A (L)', value: 85, min: 0, max: 100, displayValue: '85% (1/2)', color: 'violet' },
          { label: 'Gain B (R)', value: 75, min: 0, max: 100, displayValue: '75% (3/4)', color: 'violet' },
          { label: 'Lo Cut', value: 220, min: 10, max: 500, displayValue: '220 Hz', color: 'amber' },
          { label: 'Hi Cut', value: 3600, min: 200, max: 20000, displayValue: '3.6 kHz', color: 'led' },
        ],
        switches: [
          { label: 'Factors A / B / Base', value: '1/2 / 3/4 / 1' },
          { label: 'Pans A / B / Base', value: '-80 L / +80 R / 0 C' },
        ],
        notes:
          'Starting point — adjust by listening. Tap quarter notes on your Assign button; keep Feedback modest (14–18%) because 3 taps already create rich density.',
        visualPatch: { timeMs: 273, feedbackPct: 22, bpm: 110, stereoOffsetMs: 136, tapMode: '3-tap' },
      },
      {
        id: '3tap-female-vocal',
        source: 'Female vocal',
        sourceKind: 'female-vocal',
        scenario: 'Lush stereo pop/worship female lead vocal shimmer',
        routingHint: 'FX3 via Mix Bus 15 (Post-Fader, Lead Vocal Only) · FX Return @ -9 to -5 dB',
        knobs: [
          { label: 'Time Base', value: 545, min: 20, max: 1500, displayValue: '545 ms (Tap)', color: 'accent' },
          { label: 'Feedback', value: 20, min: 0, max: 100, displayValue: '20%', color: 'accent' },
          { label: 'Gain A (L)', value: 82, min: 0, max: 100, displayValue: '82% (1/2)', color: 'violet' },
          { label: 'Gain B (R)', value: 74, min: 0, max: 100, displayValue: '74% (3/4)', color: 'violet' },
          { label: 'Lo Cut', value: 240, min: 10, max: 500, displayValue: '240 Hz', color: 'amber' },
          { label: 'Hi Cut', value: 3100, min: 200, max: 20000, displayValue: '3.1 kHz', color: 'led' },
        ],
        switches: [
          { label: 'Factors A / B / Base', value: '1/2 / 3/4 / 1' },
          { label: 'X-Feedback', value: 'On (Gain Base 65%)' },
        ],
        notes:
          'Starting point — adjust by listening. Darker 3.1 kHz Hi Cut stops three panned sibilant "S" taps from darting distractingly across Left/Right horns.',
        visualPatch: { timeMs: 273, feedbackPct: 26, bpm: 110, stereoOffsetMs: 136, tapMode: '3-tap' },
      },
      {
        id: '3tap-sax-solo',
        source: 'Sax / Guitar solo',
        sourceKind: 'other',
        scenario: 'Panoramic instrumental solo spotlight',
        routingHint: 'FX3 via Mix Bus 15 · Unmute or boost send on solo entrance',
        knobs: [
          { label: 'Time Base', value: 480, min: 20, max: 1500, displayValue: '480 ms', color: 'accent' },
          { label: 'Feedback', value: 24, min: 0, max: 100, displayValue: '24%', color: 'accent' },
          { label: 'Gain A (L)', value: 88, min: 0, max: 100, displayValue: '88% (2/3)', color: 'violet' },
          { label: 'Gain B (R)', value: 78, min: 0, max: 100, displayValue: '78% (4/3)', color: 'violet' },
          { label: 'Lo Cut', value: 170, min: 10, max: 500, displayValue: '170 Hz', color: 'amber' },
          { label: 'Hi Cut', value: 4800, min: 200, max: 20000, displayValue: '4.8 kHz', color: 'led' },
        ],
        switches: [
          { label: 'Factors A / B / Base', value: '2/3 / 4/3 / 1' },
          { label: 'Pans A / B / Base', value: '-85 L / +85 R / 0 C' },
        ],
        notes:
          'Starting point — adjust by listening. Triplet/polyrhythmic 2/3 & 4/3 factors float smoothly behind fast solo phrasing without stepping on straight 8th notes.',
        visualPatch: { timeMs: 320, feedbackPct: 28, bpm: 125, stereoOffsetMs: 160, tapMode: '3-tap' },
      },
      {
        id: '3tap-synth-pluck',
        source: 'Keys / Acoustic pluck',
        sourceKind: 'other',
        scenario: 'Ambient pad-like multi-tap texture from dry keyboard/acoustic arpeggios',
        routingHint: 'FX3 via Mix Bus 15 · Blend FX3 Return lightly (-6 dB) into FX1 Hall',
        knobs: [
          { label: 'Time Base', value: 500, min: 20, max: 1500, displayValue: '500 ms', color: 'accent' },
          { label: 'Feedback', value: 28, min: 0, max: 100, displayValue: '28%', color: 'accent' },
          { label: 'Gain A (L)', value: 80, min: 0, max: 100, displayValue: '80% (3/8)', color: 'violet' },
          { label: 'Gain B (R)', value: 75, min: 0, max: 100, displayValue: '75% (3/4)', color: 'violet' },
          { label: 'Lo Cut', value: 200, min: 10, max: 500, displayValue: '200 Hz', color: 'amber' },
          { label: 'Hi Cut', value: 4200, min: 200, max: 20000, displayValue: '4.2 kHz', color: 'led' },
        ],
        switches: [{ label: 'X-Feedback', value: 'On' }],
        notes:
          'Starting point — adjust by listening. Sending a touch of 3-Tap Delay Return into Hall Reverb diffuses the taps into a gorgeous shimmer cloud.',
        visualPatch: { timeMs: 188, feedbackPct: 30, bpm: 120, stereoOffsetMs: 187, tapMode: '3-tap' },
      },
    ],
    commonMistakes: [
      {
        mistake: 'Setting Feedback to 45%+ like a single mono delay',
        whyItHurts: 'Because 3 taps fire per cycle, 45% feedback multiplies into a dense clattering hailstorm of 15+ echoes.',
        fix: 'Start Feedback at 12–20% and let the three staggered taps do the spatial heavy lifting.',
      },
      {
        mistake: 'Sending 5 backing vocalists into 3-Tap Delay at equal send level with the lead singer',
        whyItHurts: 'Creates chaotic cross-panned syllable collisions across Left and Right PA stacks.',
        fix: 'Reserve 3-Tap Delay for the Lead Vocal (or solo spotlight) and keep backing vocals on a cohesive Hall or Room Reverb.',
      },
    ],
    visualDefaults: {
      timeMs: 250,
      feedbackPct: 22,
      bpm: 120,
      stereoOffsetMs: 125,
      tapMode: '3-tap',
    },
  },

  /* ================================================================ */
  /* 9. VINTAGE DELAY                                                 */
  /* ================================================================ */
  {
    id: 'vintage-delay',
    name: 'Vintage Delay',
    m32Algorithm: 'Vintage Delay / Mod Delay',
    category: 'Delay',
    tagline: 'Warm, band-limited tape & BBD-style echo with organic saturation, wow-and-flutter modulation, and velvety dark repeats.',
    slotCompatibility: 'FX1-4',
    slotDetail: 'Must live in FX1–FX4 (excellent character alternative to clinical Stereo Delay in FX3 or FX4).',
    routingMode: 'Send & Return or Insert',
    channelMode: 'Mono-in / Stereo-out',
    whatItDoes:
      'Recreates the musical imperfections of classic magnetic-tape echo machines (Roland Space Echo / Echoplex) and early bucket-brigade / 12-bit PCM units. Each pass through the regeneration loop adds gentle harmonic saturation, progressive high/low frequency roll-off, and subtle capstan pitch modulation (wow & flutter).',
    howItChangesSound:
      'Instead of pristine carbon-copy digital clones, echoes melt into a smoky, creamy, mid-focused cushion behind the dry source. The subtle pitch modulation gently detunes the repeats by a few cents so they thicken vocals and guitars like a natural double-track without ever masking the dry center image.',
    whenToUse: [
      'Indie rock, blues, soul, country, reggae/dub, Americana, and warm worship vocals where crystal-clear digital echoes sound sterile.',
      'Slapback vocal thickening (105–145 ms) that glues naturally onto dynamic mics like the SM58 or M80.',
      'Harsh DI harmonicas, brass, electric guitars, or bright vocals that benefit from creamy mid-band tape warmth.',
      'Ambient dub/psychedelic throws where riding Feedback up to 60–75% swells warmly instead of clipping harshly.',
    ],
    whenNotToUse: [
      'Ultra-clean pop/EDM/classical mixes demanding zero pitch drift or harmonic coloration.',
      'Overdoing Mod Depth (>45%) on exposed solo piano or sustained horn unisons — excessive wow & flutter sounds seasick and out of tune.',
    ],
    importantParameters: [
      {
        name: 'Time & Factor / Head Mode',
        whyItMatters:
          'Sets virtual tape-head distance (110–140 ms for classic Sun Studio slap; 350–520 ms for lush rhythmic echo).',
      },
      {
        name: 'Hi Cut (Tone / Tape Age) & Lo Cut',
        whyItMatters:
          'Defines how dark and mid-focused the magnetic tape path sounds (2.2–3.8 kHz Hi Cut melts effortlessly behind vocals).',
      },
      {
        name: 'Drive / Saturation & Feedback',
        whyItMatters:
          'Compresses and warms the echo transients so repeats feel thick and cohesive even at low FX Return levels.',
      },
      {
        name: 'Mod Depth & Mod Speed',
        whyItMatters:
          'Adds authentic tape transport wow/flutter (15–28% Depth at ~1.0 Hz adds organic chorus width without pitch warble).',
      },
    ],
    parameters: [
      {
        name: 'Time',
        range: '1 – 3000 ms',
        typicalValue: '125 ms (Slap) or 420 ms (Tap)',
        description:
          'Master delay time in milliseconds (assignable to M32 Tap Tempo Softkey).',
        important: true,
      },
      {
        name: 'Feedback',
        range: '0 – 100%',
        typicalValue: '15 – 35%',
        description:
          'Loop regeneration. Each repeat passes through the filter and tape-saturation stage again, becoming progressively darker.',
        important: true,
      },
      {
        name: 'Factor L / R (Head Mode)',
        range: '1/2, 3/4, 1, 3/2',
        typicalValue: '1 / 1 or 3/4 / 1',
        description:
          'Simulates multi-head tape playback spacing across Left and Right outputs.',
      },
      {
        name: 'Drive / Saturation',
        range: '0 – 100%',
        typicalValue: '22 – 40%',
        description:
          'Soft-clipping harmonic warmth applied to the wet echo path, rounding off sharp transient pokes.',
        important: true,
      },
      {
        name: 'Mod Depth',
        range: '0 – 100%',
        typicalValue: '15 – 28%',
        description:
          'Amount of tape-capstan pitch modulation (wow & flutter). Keep ≤30% for natural vocal thickening.',
        important: true,
      },
      {
        name: 'Mod Speed',
        range: '0.1 – 10.0 Hz',
        typicalValue: '0.8 – 1.6 Hz',
        description:
          'Rate of pitch modulation LFO.',
      },
      {
        name: 'Lo Cut',
        range: '10 – 500 Hz',
        typicalValue: '200 – 280 Hz',
        description:
          'Steep bass roll-off mimicking vintage tape-echo head coupling — prevents murky low-end buildup when Feedback is high.',
      },
      {
        name: 'Hi Cut (Tone)',
        range: '0.5 – 16.0 kHz',
        typicalValue: '2.4 – 3.8 kHz',
        description:
          'Rolls off top-end hiss and sibilance for classic dark analog echo character.',
        important: true,
      },
      {
        name: 'Offset / Stereo Spread',
        range: '-50 to +50 ms',
        typicalValue: '+12 ms',
        description:
          'Offsets stereo heads slightly for wide LR imaging from a mono vocal channel.',
      },
      {
        name: 'Mix',
        range: '0 – 100%',
        typicalValue: '100% (Send/Return)',
        description:
          'Set to 100% Wet on FX Return channels.',
      },
    ],
    practicalExamples: [
      {
        title: 'Smoky Soul / Americana Vocal Tape Slap',
        venueAndSource: 'Club or theatre PA · Male or female vocalist on dynamic handheld mic',
        setup:
          'Load Vintage Delay in FX3 (Bus 15). Set Time 128 ms, Feedback 12%, Drive 30%, Mod Depth 18%, Lo Cut 230 Hz, Hi Cut 3.0 kHz, Offset +11 ms.',
        result:
          'Wraps the dry vocal in rich, warm analog thickness that makes a raw trio sound like a vintage studio record.',
      },
      {
        title: 'Reggae / Indie Dub Snare & Vocal Throw',
        venueAndSource: 'Outdoor festival · Snare rimshot & chorus vocal hooks',
        setup:
          'Tap eighth/dotted-eighth tempo (e.g. 340 ms), Feedback 42%, Drive 38%, Lo Cut 260 Hz, Hi Cut 2.6 kHz. Momentarily punch Bus 15 send on rimshots.',
        result:
          'Produces cascading, progressively darker tape echoes that decay musically into the groove.',
      },
    ],
    startingSettings: [
      {
        id: 'vdelay-male-vocal',
        source: 'Male vocal',
        sourceKind: 'male-vocal',
        scenario: 'Warm 128 ms analog tape slapback + subtle thickness',
        routingHint: 'FX3 via Mix Bus 15 (Post-Fader, Mix 100%) · FX Return @ -9 to -6 dB',
        knobs: [
          { label: 'Time', value: 128, min: 20, max: 1500, displayValue: '128 ms', color: 'accent' },
          { label: 'Feedback', value: 14, min: 0, max: 100, displayValue: '14%', color: 'accent' },
          { label: 'Drive', value: 28, min: 0, max: 100, displayValue: '28%', color: 'amber' },
          { label: 'Mod Depth', value: 18, min: 0, max: 100, displayValue: '18%', color: 'violet' },
          { label: 'Lo Cut', value: 240, min: 10, max: 500, displayValue: '240 Hz', color: 'amber' },
          { label: 'Hi Cut', value: 3100, min: 500, max: 16000, displayValue: '3.1 kHz', color: 'led' },
        ],
        switches: [
          { label: 'Mod Speed', value: '1.1 Hz' },
          { label: 'Stereo Offset', value: '+12 ms' },
        ],
        notes:
          'Starting point — adjust by listening. High 240 Hz Lo Cut keeps gritty male baritone fundamentals tight while 3.1 kHz Hi Cut adds vintage tape mid-body.',
        visualPatch: { timeMs: 128, feedbackPct: 14, bpm: 117, stereoOffsetMs: 12, tapMode: 'vintage' },
      },
      {
        id: 'vdelay-female-vocal',
        source: 'Female vocal',
        sourceKind: 'female-vocal',
        scenario: 'Creamy tempo-synced 1/4-note tape echo throw (105 BPM = 571 ms)',
        routingHint: 'FX3 via Mix Bus 15 (Post-Fader, Mix 100%) · FX Return @ -9 to -5 dB',
        knobs: [
          { label: 'Time', value: 571, min: 20, max: 1500, displayValue: '571 ms (Tap)', color: 'accent' },
          { label: 'Feedback', value: 28, min: 0, max: 100, displayValue: '28%', color: 'accent' },
          { label: 'Drive', value: 24, min: 0, max: 100, displayValue: '24%', color: 'amber' },
          { label: 'Mod Depth', value: 22, min: 0, max: 100, displayValue: '22%', color: 'violet' },
          { label: 'Lo Cut', value: 250, min: 10, max: 500, displayValue: '250 Hz', color: 'amber' },
          { label: 'Hi Cut', value: 2700, min: 500, max: 16000, displayValue: '2.7 kHz', color: 'led' },
        ],
        switches: [
          { label: 'Mod Speed', value: '0.9 Hz' },
          { label: 'Head Factor', value: '3/4 L / 1 R' },
        ],
        notes:
          'Starting point — adjust by listening. The 2.7 kHz tape Hi Cut completely eliminates harsh sibilance from the echo tail while 22% Mod Depth adds lush movement.',
        visualPatch: { timeMs: 571, feedbackPct: 28, bpm: 105, stereoOffsetMs: -142, tapMode: 'vintage' },
      },
      {
        id: 'vdelay-electric-guitar',
        source: 'Blues / Indie guitar',
        sourceKind: 'other',
        scenario: 'Space-Echo style warm solo & rhythm guitar ambience',
        routingHint: 'FX3 via Mix Bus 15 (Post-Fader) · FX Return @ -10 to -6 dB',
        knobs: [
          { label: 'Time', value: 360, min: 20, max: 1500, displayValue: '360 ms', color: 'accent' },
          { label: 'Feedback', value: 34, min: 0, max: 100, displayValue: '34%', color: 'accent' },
          { label: 'Drive', value: 38, min: 0, max: 100, displayValue: '38%', color: 'amber' },
          { label: 'Mod Depth', value: 25, min: 0, max: 100, displayValue: '25%', color: 'violet' },
          { label: 'Lo Cut', value: 190, min: 10, max: 500, displayValue: '190 Hz', color: 'amber' },
          { label: 'Hi Cut', value: 3400, min: 500, max: 16000, displayValue: '3.4 kHz', color: 'led' },
        ],
        switches: [{ label: 'Head Factor', value: '1 / 1 (+14 ms)' }],
        notes:
          'Starting point — adjust by listening. Softens brittle treble-pickup guitar transients into liquid sustain.',
        visualPatch: { timeMs: 360, feedbackPct: 34, bpm: 125, stereoOffsetMs: 14, tapMode: 'vintage' },
      },
      {
        id: 'vdelay-snare-dub',
        source: 'Snare / Rimshot',
        sourceKind: 'other',
        scenario: 'Momentary dub / reggae / indie rimshot echo throw',
        routingHint: 'FX3 via Mix Bus 15 · Momentarily ride send on rimshot hits',
        knobs: [
          { label: 'Time', value: 333, min: 20, max: 1500, displayValue: '333 ms', color: 'accent' },
          { label: 'Feedback', value: 46, min: 0, max: 100, displayValue: '46%', color: 'accent' },
          { label: 'Drive', value: 42, min: 0, max: 100, displayValue: '42%', color: 'amber' },
          { label: 'Mod Depth', value: 20, min: 0, max: 100, displayValue: '20%', color: 'violet' },
          { label: 'Lo Cut', value: 280, min: 10, max: 500, displayValue: '280 Hz', color: 'amber' },
          { label: 'Hi Cut', value: 2500, min: 500, max: 16000, displayValue: '2.5 kHz', color: 'led' },
        ],
        switches: [{ label: 'Head Factor', value: '3/4 L / 1 R' }],
        notes:
          'Starting point — adjust by listening. High 280 Hz Lo Cut prevents feedback build-up from overloading subwoofers.',
        visualPatch: { timeMs: 333, feedbackPct: 46, bpm: 135, stereoOffsetMs: -83, tapMode: 'vintage' },
      },
    ],
    commonMistakes: [
      {
        mistake: 'Pushing Mod Depth past 45% on vocals',
        whyItHurts: 'Makes sustained vocal tails wobble noticeably sharp and flat, making an in-tune singer sound pitchy.',
        fix: 'Keep Mod Depth between 12% and 26% for subtle analog dimension.',
      },
      {
        mistake: 'Changing Time knob mid-note when tape-pitch slew is active unless intended',
        whyItHurts: 'Produces an audible sci-fi pitch-bend chirp across the PA while repeats are still ringing.',
        fix: 'Tap tempo right before the song begins or while FX3 Return is muted between songs.',
      },
    ],
    visualDefaults: {
      timeMs: 380,
      feedbackPct: 30,
      bpm: 118,
      stereoOffsetMs: 12,
      tapMode: 'vintage',
    },
  },

  /* ================================================================ */
  /* 10. STEREO LEISURE COMPRESSOR                                    */
  /* ================================================================ */
  {
    id: 'stereo-leisure-compressor',
    name: 'Stereo Leisure Compressor',
    m32Algorithm: 'Leisure Comp / Dual Leisure Comp',
    category: 'Dynamics',
    tagline: 'Iconic Teletronix LA-2A style optical tube leveling amplifier — effortless, musical two-knob vocal smoothness in FX5–8.',
    slotCompatibility: 'FX1-8',
    slotDetail: 'Compatible with all 8 FX slots (FX1–FX8), but ALWAYS place it in FX5–FX8 so FX1–FX4 remain free for Reverbs & Delays! Use Dual Leisure Comp to process 2 separate mono vocals in a single slot.',
    routingMode: 'Insert',
    channelMode: 'Dual Mono / Stereo',
    whatItDoes:
      'Models the legendary Teletronix LA-2A electro-optical tube leveling amplifier. Instead of rigid VCA attack/release math, incoming audio illuminates an internal electroluminescent panel facing a T4B photo-resistor cell, teamed with warm tube makeup amplification. You simply dial Peak Reduction (how much leveling) and Gain (output makeup).',
    howItChangesSound:
      'Smooths wide dynamic swings (3–7 dB of gain reduction) almost invisibly without crushing consonant transients or sounding "pumpy". Its program-dependent two-stage optical release (fast ~60 ms initial recovery followed by a gentle 0.5–5 s memory curve) pins lead vocals, bass DI, and acoustic guitars right in the sweet spot of a live mix while adding subtle tube harmonic weight.',
    whenToUse: [
      'Dynamic lead vocalists who whisper verses and belt choruses — especially stacked in series AFTER a fast 2:1 channel-strip peak catcher!',
      'Inserting across a Stereo Vocal Subgroup Bus (e.g. Bus 9–10) to glue backing harmony stacks into one polished record-like layer.',
      'Bass guitar DI, acoustic cello/violin, horn solos, or worship keyboard pads needing smooth, creamy sustain.',
    ],
    whenNotToUse: [
      'Fast percussive transient shaping on snare, kick, or slap funk guitar (its ~10 ms optical response lets fast spikes straight through; use the channel VCA Compressor instead).',
      'Headset/lavalier speech mics hovering 2 dB below feedback — heavy optical makeup gain pulls room noise and ring right up between sentences!',
      'Forgetting to switch Channel Insert ON after assigning FX5 to a channel (on M32 you must both select the Insert slot AND illuminate the INS button!).',
    ],
    importantParameters: [
      {
        name: 'Peak / Compress (Peak Reduction)',
        whyItMatters:
          'Drives the T4B optical cell to set threshold/compression depth. Aim for 3–6 dB of smooth needle/meter swing during loud vocal lines.',
      },
      {
        name: 'Gain (Makeup)',
        whyItMatters:
          'Restores level attenuated by Peak Reduction so toggling Insert In/Out maintains unity loudness (prevents wrecking gain structure!).',
      },
      {
        name: 'Comp / Limit Switch',
        whyItMatters:
          'Comp (~3:1 soft optical knee) gives classic buttery leveling; Limit (~10:1+ firmer knee) tames wild dynamic belters.',
      },
      {
        name: 'Out (Output Trim)',
        whyItMatters:
          'Fine digital output trim (-18 to +6 dB) to prevent hot tube-stage levels from clipping the return path into the channel fader.',
      },
    ],
    parameters: [
      {
        name: 'Gain',
        range: '0 – 100',
        typicalValue: '30 – 44',
        description:
          'Tube output makeup amplification stage (~40 dB total range; ~32–36 is near unity before gain reduction). Match bypassed vs active loudness!',
        important: true,
      },
      {
        name: 'Peak / Compress (Peak Reduction)',
        range: '0 – 100',
        typicalValue: '38 – 56',
        description:
          'Controls sensitivity of the T4B electro-optical attenuator. Higher numbers lower the threshold and apply deeper, smoother leveling.',
        important: true,
      },
      {
        name: 'Comp / Limit',
        range: 'Comp / Limit',
        typicalValue: 'Comp (~3:1)',
        description:
          'Selects optical knee curve: Comp (~3:1 gentle leveling) for vocals, bass, and strings; Limit (~10:1+) for firm peak ceiling control.',
        important: true,
      },
      {
        name: 'Out',
        range: '-18.0 to +6.0 dB',
        typicalValue: '-2.0 to 0.0 dB',
        description:
          'Post-tube digital trim ensuring clean headroom returning to the M32 channel strip or subgroup bus.',
      },
    ],
    practicalExamples: [
      {
        title: 'Classic "Serial Vocal Chain" (Channel Comp → FX5 Leisure Comp)',
        venueAndSource: 'Main lead vocalist · Dynamic handheld or condenser mic on Ch 13',
        setup:
          'Use Ch 13 native Compressor first at fast 3:1 (Attack 8 ms, Release 70 ms) catching only 2 dB of sharp peaks. Then insert FX5 Dual Leisure Comp (Channel A) post-EQ in Comp mode with Peak = 46, Gain = 38 for 3–5 dB of slow optical leveling.',
        result:
          'Every whispered lyric sits clearly above the band while belted high notes feel effortless, thick, and completely un-squashed.',
      },
      {
        title: 'Stereo Backing-Vocal Subgroup Glue',
        venueAndSource: '4–6 harmony singers routed to Stereo Subgroup Bus 11–12',
        setup:
          'Insert Stereo Leisure Compressor from FX6 across Bus 11–12. Set Comp mode, Peak = 42, Gain = 36 (targeting 2–4 dB GR when all singers hit chorus harmonies).',
        result:
          'Locks multiple singers into a cohesive, silky cushion behind the lead vocal.',
      },
    ],
    startingSettings: [
      {
        id: 'leisure-male-vocal',
        source: 'Male vocal',
        sourceKind: 'male-vocal',
        scenario: 'Smooth optical lead-vocal leveling (target 3–5 dB GR on chorus)',
        routingHint: 'FX5 Dual Leisure Comp → Channel Insert (Post-EQ / Post-HPF!)',
        knobs: [
          { label: 'Peak / Comp', value: 46, min: 0, max: 100, displayValue: '46', color: 'amber' },
          { label: 'Gain', value: 38, min: 0, max: 100, displayValue: '38', color: 'accent' },
          { label: 'Out Trim', value: -1.5, min: -18, max: 6, step: 0.5, displayValue: '-1.5 dB', color: 'led' },
          { label: 'Target GR', value: 4, min: 0, max: 15, step: 0.5, displayValue: '~4 dB GR', color: 'violet' },
        ],
        switches: [
          { label: 'Mode', value: 'Comp (~3:1 Optical)' },
          { label: 'Insert Pos', value: 'POST (After HPF & EQ!)' },
        ],
        notes:
          'Starting point — adjust Peak by listening to the M32 channel input gain staging (-18 dBFS nominal). Always place Insert POST-EQ so low-end mic rumble is filtered out before hitting the optical detector!',
        visualPatch: { dynKind: 'leisure', leisurePeak: 46, leisureGain: 38, leisureLimit: false },
      },
      {
        id: 'leisure-female-vocal',
        source: 'Female vocal',
        sourceKind: 'female-vocal',
        scenario: 'Dynamic soprano/alto belter control without harsh VCA clamp',
        routingHint: 'FX5 Dual Leisure Comp → Channel Insert (Post-EQ)',
        knobs: [
          { label: 'Peak / Comp', value: 52, min: 0, max: 100, displayValue: '52', color: 'amber' },
          { label: 'Gain', value: 40, min: 0, max: 100, displayValue: '40', color: 'accent' },
          { label: 'Out Trim', value: -2.0, min: -18, max: 6, step: 0.5, displayValue: '-2.0 dB', color: 'led' },
          { label: 'Target GR', value: 5.5, min: 0, max: 15, step: 0.5, displayValue: '~5.5 dB GR', color: 'violet' },
        ],
        switches: [
          { label: 'Mode', value: 'Comp (Switch to Limit for +12 dB belts)' },
          { label: 'Insert Pos', value: 'POST (After HPF & EQ!)' },
        ],
        notes:
          'Starting point — adjust by listening. Female belters often swing 15+ dB between head voice and chest belt; the optical cell cushions powerful high notes without adding gritty transient distortion.',
        visualPatch: { dynKind: 'leisure', leisurePeak: 52, leisureGain: 40, leisureLimit: false },
      },
      {
        id: 'leisure-bass-di',
        source: 'Bass guitar DI',
        sourceKind: 'other',
        scenario: 'Even, warm Motown/worship electric or upright bass foundation',
        routingHint: 'FX6 Dual Leisure Comp → Bass Channel Insert (Post-EQ)',
        knobs: [
          { label: 'Peak / Comp', value: 50, min: 0, max: 100, displayValue: '50', color: 'amber' },
          { label: 'Gain', value: 39, min: 0, max: 100, displayValue: '39', color: 'accent' },
          { label: 'Out Trim', value: -1.0, min: -18, max: 6, step: 0.5, displayValue: '-1.0 dB', color: 'led' },
          { label: 'Target GR', value: 5, min: 0, max: 15, step: 0.5, displayValue: '~5 dB GR', color: 'violet' },
        ],
        switches: [{ label: 'Mode', value: 'Limit (Firm even notes)' }],
        notes:
          'Starting point — adjust by listening. Evens out weak G/D string pops against heavy low-E fundamentals while letting natural finger attack breathe.',
        visualPatch: { dynKind: 'leisure', leisurePeak: 50, leisureGain: 39, leisureLimit: true },
      },
      {
        id: 'leisure-vocal-bus',
        source: 'Choir / BGV Subgroup',
        sourceKind: 'other',
        scenario: 'Stereo vocal bus leveling across 4–12 harmony singers',
        routingHint: 'FX7 Stereo Leisure Comp → Inserted on Stereo Subgroup Bus',
        knobs: [
          { label: 'Peak / Comp', value: 40, min: 0, max: 100, displayValue: '40', color: 'amber' },
          { label: 'Gain', value: 36, min: 0, max: 100, displayValue: '36', color: 'accent' },
          { label: 'Out Trim', value: -1.0, min: -18, max: 6, step: 0.5, displayValue: '-1.0 dB', color: 'led' },
          { label: 'Target GR', value: 3, min: 0, max: 15, step: 0.5, displayValue: '~3 dB GR', color: 'violet' },
        ],
        switches: [{ label: 'Mode', value: 'Comp (Stereo Linked)' }],
        notes:
          'Starting point — adjust by listening. Gentle 2–3 dB subgroup glue keeps harmony swells from overwhelming the lead vocal.',
        visualPatch: { dynKind: 'leisure', leisurePeak: 40, leisureGain: 36, leisureLimit: false },
      },
    ],
    commonMistakes: [
      {
        mistake: 'Wasting FX1–FX4 on Leisure Compressor when FX5–FX8 are sitting empty',
        whyItHurts: 'Costs you a precious time-based Reverb/Delay slot! FX5–8 run Leisure Comp identically without sacrificing FX1–4.',
        fix: 'Load Stereo or Dual Leisure Compressor in FX5–FX8 and patch via Channel/Bus Insert.',
      },
      {
        mistake: 'Sending Post-Comp vocal signal to loud stage floor wedges while compressing 8+ dB',
        whyItHurts: 'Every time the singer pauses, 8 dB of makeup gain rushes back into the floor wedge and triggers instant feedback squeal!',
        fix: 'Set stage wedge Mix Buses (1–12) tap points to Pre-Fader / Pre-Comp (or Post-EQ, Pre-Dynamics) so FOH optical compression never pumps stage monitors.',
      },
      {
        mistake: 'Patching Insert PRE-EQ without HPF',
        whyItHurts: 'Subsonic stage thumps and plosive "P" pops slam the optical cell into a 2-second volume dip.',
        fix: 'Engage Channel Lo Cut (HPF 80–120 Hz) first and set Insert position to POST so the optical detector sees only cleaned-up vocal energy.',
      },
    ],
    visualDefaults: {
      dynKind: 'leisure',
      leisurePeak: 48,
      leisureGain: 39,
      leisureLimit: false,
      threshold: -22,
      ratio: 3.2,
      knee: 4,
      makeup: 4,
    },
  },

  /* ================================================================ */
  /* 11. COMPRESSOR                                                   */
  /* ================================================================ */
  {
    id: 'compressor',
    name: 'Compressor',
    m32Algorithm: 'Channel Dynamics (COMP)',
    category: 'Dynamics',
    tagline: 'Precision per-channel M32 dynamics control with Peak/RMS detection, variable soft knee, sidechain key filter, and parallel mix.',
    slotCompatibility: 'Channel Strip',
    slotDetail: 'Built natively into every single M32 Input Channel (1–32), Mix Bus (1–16), Matrix (1–6), and Main LR — consumes ZERO FX rack slots! (Rack models Ultimo/Fair/Combinator also exist in FX1–8).',
    routingMode: 'Channel Strip (Inline)',
    channelMode: 'Mono per Channel / Stereo Linked',
    whatItDoes:
      'Automatically attenuates signals that exceed a user-defined Threshold according to a Ratio (e.g. 4:1 means 4 dB above threshold outputs only 1 dB higher). On the Midas M32, every channel compressor includes selectable Peak vs RMS detection, Linear vs Logarithmic envelope, 0–5 Knee, sidechain Key Filter, and a wet/dry Mix % knob for instant parallel compression.',
    howItChangesSound:
      'Controls unruly dynamic peaks, tightens bass and drum groove consistency, and brings quieter vocal nuances forward so lyrics stay intelligible without constant fader chasing. Fast Attack (1–5 ms) tames sharp transients and pushes sources slightly back; slower Attack (15–35 ms) lets initial drum/pick snap punch through before tightening the sustain.',
    whenToUse: [
      'Stabilizing live vocals, speech mics, acoustic guitars, bass guitar, kick, snare, and keyboard patches across every show.',
      'Parallel drum punch right on the channel or Drum Subgroup by dialling aggressive 8:1 compression and blending Mix at 45–60%.',
      'De-essing a harsh vocal without burning an FX slot: set Compressor Key Filter On (Bandpass Q 3.5 @ 6.5 kHz), fast Attack (1 ms), fast Release (40 ms)!',
    ],
    whenNotToUse: [
      'Already heavily compressed sources (distorted high-gain electric guitar amps, mastered playback tracks, brickwalled synth pads).',
      'Adding +8 dB of Makeup Gain on a lectern/lapel mic in a reverberant room — severely degrades gain-before-feedback!',
      'Using ultra-fast 0 ms Attack + heavy 10:1 GR on kick or snare — sucks all transient life and punch out of the drums.',
    ],
    importantParameters: [
      {
        name: 'Threshold & Ratio',
        whyItMatters:
          'Determine WHEN compression starts and HOW HARD it clamps. With M32 preamps gain-staged around -18 dBFS, vocal Threshold typically lands between -22 and -14 dB at 3:1–4:1.',
      },
      {
        name: 'Attack & Release',
        whyItMatters:
          'Shape transient punch and recovery breathing (10–18 ms Attack preserves vocal consonants; 18–30 ms Attack adds kick/snare crack; 80–160 ms Release recovers cleanly between words).',
      },
      {
        name: 'Knee, Det (Peak/RMS) & Env (Lin/Log)',
        whyItMatters:
          'RMS + Log + Knee 2–3 sounds smooth and invisible on vocals/speech; Peak + Lin + Knee 0 grabs fast percussive spikes.',
      },
      {
        name: 'Key Filter & Mix %',
        whyItMatters:
          'High-passing the sidechain detector at 150 Hz prevents bass bleed or plosives from pumping the compressor; Mix % unlocks zero-latency parallel compression.',
      },
    ],
    parameters: [
      {
        name: 'Threshold',
        range: '-60.0 to 0.0 dB',
        typicalValue: '-22 to -14 dB',
        description:
          'Signal level in dBFS where gain reduction begins. Adjust relative to preamp trim so normal singing triggers 2–5 dB on the orange GR meter.',
        important: true,
      },
      {
        name: 'Ratio',
        range: '1.1:1 to 100:1 (12 steps)',
        typicalValue: '3.0:1 – 4.0:1',
        description:
          'Slope of attenuation above threshold (2:1–3:1 gentle speech/acoustic; 4:1 firm vocal/bass; 10:1+ limiting).',
        important: true,
      },
      {
        name: 'Knee',
        range: '0 – 5',
        typicalValue: '2 – 3 (Vocals) / 0 – 1 (Drums)',
        description:
          '0 = crisp hard knee right at threshold; 3–5 = wide soft knee that eases gradually into compression several dB below threshold.',
        important: true,
      },
      {
        name: 'Attack',
        range: '0 – 120 ms',
        typicalValue: '10 – 25 ms',
        description:
          'Time to apply full gain reduction after crossing threshold. Too fast (<3 ms) dulls consonants and drum snap; 10–25 ms retains punch.',
        important: true,
      },
      {
        name: 'Hold',
        range: '0.02 – 2000 ms',
        typicalValue: '3 – 10 ms',
        description:
          'Brief dwell before release begins, preventing low-frequency inter-cycle distortion on bass and baritone voices.',
      },
      {
        name: 'Release',
        range: '5 – 4000 ms',
        typicalValue: '80 – 180 ms',
        description:
          'Speed at which gain returns to 0 dB reduction. Too fast (<30 ms) distorts/pumps; too slow (>500 ms) holds the next quiet word down.',
        important: true,
      },
      {
        name: 'Gain (Makeup)',
        range: '0.0 to +24.0 dB',
        typicalValue: '+1.5 to +3.5 dB',
        description:
          'Post-compressor boost compensating for peak attenuation. Keep conservative (+1–3 dB) on live stages to protect feedback margin!',
      },
      {
        name: 'Det (Peak / RMS) & Env (Lin / Log)',
        range: 'Peak/RMS · Lin/Log',
        typicalValue: 'RMS + Log (Vox) / Peak + Lin (Drums)',
        description:
          'RMS + Log responds to musical average loudness like human hearing; Peak + Lin reacts immediately to instantaneous crest spikes.',
      },
      {
        name: 'Auto (Auto-Time)',
        range: 'Off / On',
        typicalValue: 'Off (or On for untrained speakers)',
        description:
          'Program-dependent automatic attack/release scaling. Handy for unpredictable guest presenters passing a wireless mic.',
      },
      {
        name: 'Mix',
        range: '0 – 100%',
        typicalValue: '100% (or 50% Parallel)',
        description:
          'Blends dry uncompressed transient punch with compressed sustain right inside the channel strip with zero phase latency.',
      },
      {
        name: 'Key Source & Key Filter',
        range: 'Self/Ch/Bus · LCut/HCut/BP 20 Hz–20 kHz',
        typicalValue: 'Self · LCut 150 Hz',
        description:
          'Filters what the detector "hears" (e.g. LCut 150 Hz ignores low rumble, or Key Source = Lead Vocal ducks Playback Bus!).',
      },
    ],
    practicalExamples: [
      {
        title: 'Consistent Lead Vocal Without Monitor Feedback Pumping',
        venueAndSource: 'Live band with floor wedges · Lead vocalist on Ch 13',
        setup:
          'Ensure Wedge Buses 1–4 are tapped Pre-Comp (Post-EQ). On Ch 13 Comp: RMS/Log, Ratio 3.5:1, Knee 3, Attack 12 ms, Release 110 ms, Key Filter LCut 160 Hz, Makeup +2.5 dB for 3–5 dB GR.',
        result:
          'FOH enjoys rock-solid vocal consistency while the floor wedges never pump or feed back when the singer stops singing.',
      },
      {
        title: 'VIP Pastor / Corporate Presenter Safety Net',
        venueAndSource: 'Corporate ballroom · Handheld or lectern condenser mic',
        setup:
          'Use two stages or soft-knee RMS/Log: Ratio 2.5:1, Knee 4, Attack 10 ms, Auto-Time On, Makeup 0 to +1 dB (only 2–3 dB GR when presenter laughs loudly).',
        result:
          'Tames sudden bursts of laughter or table-slaps transparently without raising room HVAC noise.',
      },
    ],
    startingSettings: [
      {
        id: 'comp-male-vocal',
        source: 'Male vocal',
        sourceKind: 'male-vocal',
        scenario: 'Transparent live vocal control (gain-staged around -18 dBFS)',
        routingHint: 'M32 Channel Dynamics (Post-EQ) · Wedge sends tapped Pre-Comp!',
        knobs: [
          { label: 'Threshold', value: -18, min: -60, max: 0, displayValue: '-18 dB', color: 'amber' },
          { label: 'Ratio', value: 3.5, min: 1.1, max: 20, step: 0.1, displayValue: '3.5 : 1', color: 'accent' },
          { label: 'Knee', value: 3, min: 0, max: 5, step: 1, displayValue: 'Soft 3', color: 'violet' },
          { label: 'Attack', value: 14, min: 0, max: 120, displayValue: '14 ms', color: 'accent' },
          { label: 'Release', value: 115, min: 5, max: 1000, displayValue: '115 ms', color: 'accent' },
          { label: 'Makeup', value: 2.5, min: 0, max: 24, step: 0.5, displayValue: '+2.5 dB', color: 'led' },
        ],
        switches: [
          { label: 'Det / Env', value: 'RMS / Log' },
          { label: 'Key Filter', value: 'LCut @ 160 Hz (Mix 100%)' },
        ],
        notes:
          'Starting point — adjust Threshold by watching the GR meter (aim for 3–5 dB on loud lines) and listening! Key LCut @ 160 Hz prevents chest plosives from clamping down the whole voice.',
        visualPatch: { dynKind: 'comp', threshold: -18, ratio: 3.5, knee: 3, makeup: 2.5 },
      },
      {
        id: 'comp-female-vocal',
        source: 'Female vocal',
        sourceKind: 'female-vocal',
        scenario: 'Smooth dynamic vocal control preserving breathy nuances & belt power',
        routingHint: 'M32 Channel Dynamics (Post-EQ) · Wedge sends tapped Pre-Comp!',
        knobs: [
          { label: 'Threshold', value: -19, min: -60, max: 0, displayValue: '-19 dB', color: 'amber' },
          { label: 'Ratio', value: 4.0, min: 1.1, max: 20, step: 0.5, displayValue: '4.0 : 1', color: 'accent' },
          { label: 'Knee', value: 4, min: 0, max: 5, step: 1, displayValue: 'Soft 4', color: 'violet' },
          { label: 'Attack', value: 10, min: 0, max: 120, displayValue: '10 ms', color: 'accent' },
          { label: 'Release', value: 95, min: 5, max: 1000, displayValue: '95 ms', color: 'accent' },
          { label: 'Makeup', value: 3.0, min: 0, max: 24, step: 0.5, displayValue: '+3.0 dB', color: 'led' },
        ],
        switches: [
          { label: 'Det / Env', value: 'RMS / Log' },
          { label: 'Key Filter', value: 'LCut @ 180 Hz (Mix 100%)' },
        ],
        notes:
          'Starting point — adjust Threshold by listening. Wider soft Knee (4) and 10 ms Attack ease smoothly into high-register belts without pinching upper harmonics.',
        visualPatch: { dynKind: 'comp', threshold: -19, ratio: 4.0, knee: 4, makeup: 3.0 },
      },
      {
        id: 'comp-kick-snare',
        source: 'Kick / Snare punch',
        sourceKind: 'other',
        scenario: 'Transient-enhancing drum shell compression with parallel blend',
        routingHint: 'M32 Channel Dynamics (Post-EQ) · Mix 75% for parallel snap',
        knobs: [
          { label: 'Threshold', value: -16, min: -60, max: 0, displayValue: '-16 dB', color: 'amber' },
          { label: 'Ratio', value: 4.0, min: 1.1, max: 20, step: 0.5, displayValue: '4.0 : 1', color: 'accent' },
          { label: 'Knee', value: 1, min: 0, max: 5, step: 1, displayValue: 'Hard 1', color: 'violet' },
          { label: 'Attack', value: 26, min: 0, max: 120, displayValue: '26 ms', color: 'accent' },
          { label: 'Release', value: 85, min: 5, max: 1000, displayValue: '85 ms', color: 'accent' },
          { label: 'Makeup', value: 2.0, min: 0, max: 24, step: 0.5, displayValue: '+2.0 dB', color: 'led' },
        ],
        switches: [
          { label: 'Det / Env', value: 'Peak / Lin' },
          { label: 'Parallel Mix', value: '75%' },
        ],
        notes:
          'Starting point — adjust by listening. The 26 ms Attack lets the initial beater/stick crack burst through uncompressed before tightening tail resonance.',
        visualPatch: { dynKind: 'comp', threshold: -16, ratio: 4.0, knee: 1, makeup: 2.0 },
      },
      {
        id: 'comp-speech',
        source: 'Speech / Lectern',
        sourceKind: 'other',
        scenario: 'Gentle feedback-safe leveling for pastor, keynote, or VIP speech',
        routingHint: 'M32 Channel Dynamics (Post-EQ) · Minimal Makeup Gain (0–1 dB!)',
        knobs: [
          { label: 'Threshold', value: -16, min: -60, max: 0, displayValue: '-16 dB', color: 'amber' },
          { label: 'Ratio', value: 2.5, min: 1.1, max: 20, step: 0.5, displayValue: '2.5 : 1', color: 'accent' },
          { label: 'Knee', value: 4, min: 0, max: 5, step: 1, displayValue: 'Soft 4', color: 'violet' },
          { label: 'Attack', value: 8, min: 0, max: 120, displayValue: '8 ms', color: 'accent' },
          { label: 'Release', value: 140, min: 5, max: 1000, displayValue: '140 ms', color: 'accent' },
          { label: 'Makeup', value: 1.0, min: 0, max: 24, step: 0.5, displayValue: '+1.0 dB', color: 'led' },
        ],
        switches: [
          { label: 'Det / Auto', value: 'RMS / Auto On' },
          { label: 'Key Filter', value: 'LCut @ 180 Hz' },
        ],
        notes:
          'Starting point — adjust by listening. Keep Makeup ≤ +1.5 dB on podium/lavalier mics so idle room gain never climbs toward feedback.',
        visualPatch: { dynKind: 'comp', threshold: -16, ratio: 2.5, knee: 4, makeup: 1.0 },
      },
    ],
    commonMistakes: [
      {
        mistake: 'Copying a "-18 dB Threshold" blindly when preamp gain was set 12 dB too hot or cold',
        whyItHurts: 'Threshold only means something relative to input gain! Hot preamps slam 15 dB GR continuously; cold preamps never touch threshold.',
        fix: 'Set Preamp Gain to -18 dBFS nominal first, then lower Threshold while watching the orange GR meter hit 3–5 dB on loud phrases.',
      },
      {
        mistake: 'Setting Attack to 0–1 ms on every channel',
        whyItHurts: 'Shaves off consonant diction ("T", "K", "P") and drum stick snap, making the whole mix sound small, dull, and lifeless.',
        fix: 'Open Attack up to 10–18 ms on vocals and 20–35 ms on drums/acoustic guitar.',
      },
    ],
    visualDefaults: {
      dynKind: 'comp',
      threshold: -18,
      ratio: 3.5,
      knee: 3,
      makeup: 2.5,
    },
  },

  /* ================================================================ */
  /* 12. EXPANDER                                                     */
  /* ================================================================ */
  {
    id: 'expander',
    name: 'Expander',
    m32Algorithm: 'Channel Gate / Duck (EXP2 · EXP3 · EXP4)',
    category: 'Dynamics',
    tagline: 'Musical downward expansion that cuts stage bleed, cymbal wash, and open-mic mud by 6–12 dB without chopping quiet breaths.',
    slotCompatibility: 'Channel Strip',
    slotDetail: 'Built natively into every M32 Input Channel (1–32) inside the GATE/DUCK block by selecting mode EXP2 (1:2), EXP3 (1:3), or EXP4 (1:4) — uses ZERO FX rack slots!',
    routingMode: 'Channel Strip (Inline)',
    channelMode: 'Mono per Channel / Stereo Linked',
    whatItDoes:
      'Works as the gentle, musical cousin of a noise gate. When a channel’s input drops BELOW the Threshold, an Expander smoothly multiplies downward silence by a moderate ratio (EXP2 = 1:2, EXP3 = 1:3, EXP4 = 1:4) up to a capped Range ceiling, rather than slamming shut abruptly like a brickwall gate.',
    howItChangesSound:
      'Cleans up an entire live mix dramatically when 6–10 open vocal or speech microphones are onstage together! Dropping each idle mic by just 8–10 dB via EXP2 reduces phasey cymbal wash, drum bleed, and room ring by over 75%, making active voices jump forward in high-definition clarity while preserving natural soft word endings.',
    whenToUse: [
      'Live vocal microphones (lead and backing vocals) on loud stages where cymbal and snare bleed washes through every open vocal mic!',
      'Panel discussions, roundtables, drama headsets, and multiple pastor/presenter mics open simultaneously.',
      'Snare bottom, jazz/worship toms, or acoustic instruments where a hard Gate chattering on ghost notes sounds unnatural.',
    ],
    whenNotToUse: [
      'Setting Range to 40–60 dB on vocals — turns a gentle expander back into a choppy hard gate that swallows soft intakes of breath!',
      'Solo classical recordings or distant choir condensers where subtle room decay IS the desired sound.',
    ],
    importantParameters: [
      {
        name: 'Mode (EXP2 / EXP3 / EXP4)',
        whyItMatters:
          'EXP2 (1:2) is foolproof and invisible on lead/speech vocals; EXP3 (1:3) tames louder stage bleed on backing vocals; EXP4 (1:4) tightens ghost-note snare/toms.',
      },
      {
        name: 'Range (Keep Modest: 6 – 12 dB!)',
        whyItMatters:
          'The #1 live-sound secret: capping Range at 8–10 dB removes massive cumulative bleed across 8 mics without ever producing an audible "gate click" when someone starts singing.',
      },
      {
        name: 'Threshold',
        whyItMatters:
          'Set just above the idle stage-bleed floor so the mic opens fully the instant the singer approaches the grille.',
      },
      {
        name: 'Key Filter (Bandpass 200 Hz – 3 kHz)',
        whyItMatters:
          'Tunes the detector to human voice fundamentals so loud subwoofers (60 Hz) or hi-hats (8 kHz) cannot falsely open an idle vocal mic!',
      },
    ],
    parameters: [
      {
        name: 'Mode',
        range: 'EXP2 / EXP3 / EXP4',
        typicalValue: 'EXP2 (1:2) on Vocals',
        description:
          'Downward expansion slope below threshold: EXP2 = 2 dB drop per 1 dB below threshold; EXP3 = 1:3; EXP4 = 1:4.',
        important: true,
      },
      {
        name: 'Threshold',
        range: '-80.0 to 0.0 dB',
        typicalValue: '-44 to -32 dB',
        description:
          'Input level below which downward expansion begins. Set ~3 dB above idle stage noise while singer stands silent.',
        important: true,
      },
      {
        name: 'Range',
        range: '3 – 60 dB',
        typicalValue: '6 – 12 dB (Vocals) / 14 dB (Toms)',
        description:
          'Maximum attenuation depth when fully closed. Keeping Range at 6–12 dB makes opening/closing completely seamless to the audience.',
        important: true,
      },
      {
        name: 'Attack',
        range: '0 – 120 ms',
        typicalValue: '0.5 – 2.0 ms',
        description:
          'Speed at which the expander opens to 0 dB unity when someone speaks or sings. Keep fast (≤2 ms) so first consonants are never clipped.',
      },
      {
        name: 'Hold',
        range: '0.02 – 2000 ms',
        typicalValue: '40 – 100 ms',
        description:
          'Keeps the channel fully open briefly between words so rapid sentences do not flutter.',
      },
      {
        name: 'Release',
        range: '5 – 4000 ms',
        typicalValue: '220 – 450 ms',
        description:
          'Smooth fade-down time after Hold expires so phrase endings trail off naturally.',
        important: true,
      },
      {
        name: 'Key Source',
        range: 'Self / Ch 1–32 / Bus 1–16',
        typicalValue: 'Self',
        description:
          'Selects trigger audio source (almost always Self for bleed control).',
      },
      {
        name: 'Key Filter (On, Type, Freq, Solo)',
        range: 'LCut / HCut / Bandpass (Q 1–10) · 20 Hz–20 kHz',
        typicalValue: 'Bandpass Q 1.5 @ 750 Hz',
        description:
          'Press Key Solo to listen and focus the sidechain on 250 Hz–2.5 kHz so stage bass and cymbals stop false-triggering vocal channels.',
        important: true,
      },
    ],
    practicalExamples: [
      {
        title: 'Cleaning Up 6 Worship / Backing Vocal Mics in Front of Live Drums',
        venueAndSource: 'Small stage with unshielded acoustic drums 2.5 m behind singers',
        setup:
          'Engage Gate/Expander on all 6 vocal channels in EXP2 mode: Threshold -36 dB, Range 9 dB, Attack 1 ms, Hold 60 ms, Release 300 ms, Key Filter Bandpass Q 1.5 @ 800 Hz.',
        result:
          'Harsh phasey cymbal wash drops out of the FOH mix instantly whenever singers aren’t singing, tightening snare and vocal intelligibility.',
      },
      {
        title: '4-Person Corporate Panel Q&A Feedback & Comb Prevention',
        venueAndSource: 'Conference stage · 4 lavalier or handheld mics live simultaneously',
        setup:
          'Set each panel mic to EXP2, Threshold -42 dB, Range 8 dB, Attack 1 ms, Hold 120 ms, Release 350 ms.',
        result:
          'Doubles effective gain-before-feedback (halving open mic gain when 3 panelists are listening quietly) with zero chopped first words.',
      },
    ],
    startingSettings: [
      {
        id: 'exp-male-vocal',
        source: 'Male vocal',
        sourceKind: 'male-vocal',
        scenario: 'Stage-bleed reduction on loud band stages without chopping quiet verses',
        routingHint: 'M32 Channel Gate Block (EXP2 Mode) · Key Filter tuned to chest/mid voice',
        knobs: [
          { label: 'Threshold', value: -38, min: -80, max: 0, displayValue: '-38 dB', color: 'led' },
          { label: 'Range', value: 9, min: 3, max: 60, displayValue: '9 dB', color: 'accent' },
          { label: 'Attack', value: 1, min: 0, max: 120, displayValue: '1.0 ms', color: 'accent' },
          { label: 'Hold', value: 65, min: 1, max: 1000, displayValue: '65 ms', color: 'violet' },
          { label: 'Release', value: 300, min: 5, max: 2000, displayValue: '300 ms', color: 'accent' },
          { label: 'Key Freq', value: 650, min: 80, max: 5000, displayValue: '650 Hz (BP)', color: 'amber' },
        ],
        switches: [
          { label: 'Mode', value: 'EXP2 (1:2 Gentle)' },
          { label: 'Key Filter', value: 'On · Bandpass Q 1.5 @ 650 Hz' },
        ],
        notes:
          'Starting point — adjust Threshold while the band plays and the singer stays silent so idle drum bleed sits 2–3 dB below Threshold. Keep Range around 8–10 dB!',
        visualPatch: { dynKind: 'gate', gateMode: 'EXP2', threshold: -38, range: 9 },
      },
      {
        id: 'exp-female-vocal',
        source: 'Female vocal',
        sourceKind: 'female-vocal',
        scenario: 'Cymbal-bleed rejection on bright vocal mics while protecting breathy intros',
        routingHint: 'M32 Channel Gate Block (EXP2 Mode) · Higher Key Filter center',
        knobs: [
          { label: 'Threshold', value: -40, min: -80, max: 0, displayValue: '-40 dB', color: 'led' },
          { label: 'Range', value: 8, min: 3, max: 60, displayValue: '8 dB', color: 'accent' },
          { label: 'Attack', value: 1, min: 0, max: 120, displayValue: '1.0 ms', color: 'accent' },
          { label: 'Hold', value: 75, min: 1, max: 1000, displayValue: '75 ms', color: 'violet' },
          { label: 'Release', value: 340, min: 5, max: 2000, displayValue: '340 ms', color: 'accent' },
          { label: 'Key Freq', value: 900, min: 80, max: 5000, displayValue: '900 Hz (BP)', color: 'amber' },
        ],
        switches: [
          { label: 'Mode', value: 'EXP2 (1:2 Gentle)' },
          { label: 'Key Filter', value: 'On · Bandpass Q 1.5 @ 900 Hz' },
        ],
        notes:
          'Starting point — adjust Threshold by listening. Centering Key Filter at 900 Hz focuses on female fundamental energy while rejecting 6–12 kHz crash cymbal wash.',
        visualPatch: { dynKind: 'gate', gateMode: 'EXP2', threshold: -40, range: 8 },
      },
      {
        id: 'exp-speech-panel',
        source: 'Speech / Panel Q&A',
        sourceKind: 'other',
        scenario: 'Multi-mic conference table, podium, or lapel noise control',
        routingHint: 'M32 Channel Gate Block (EXP2 Mode) · All open presenter mics',
        knobs: [
          { label: 'Threshold', value: -44, min: -80, max: 0, displayValue: '-44 dB', color: 'led' },
          { label: 'Range', value: 8, min: 3, max: 60, displayValue: '8 dB', color: 'accent' },
          { label: 'Attack', value: 0.5, min: 0, max: 120, step: 0.5, displayValue: '0.5 ms', color: 'accent' },
          { label: 'Hold', value: 130, min: 1, max: 1000, displayValue: '130 ms', color: 'violet' },
          { label: 'Release', value: 400, min: 5, max: 2000, displayValue: '400 ms', color: 'accent' },
          { label: 'Key Freq', value: 700, min: 80, max: 5000, displayValue: '700 Hz (BP)', color: 'amber' },
        ],
        switches: [
          { label: 'Mode', value: 'EXP2 (1:2)' },
          { label: 'Key Filter', value: 'On · LCut 180 Hz' },
        ],
        notes:
          'Starting point — adjust by listening to quiet talkers. Longer Hold (130 ms) and Release (400 ms) keep natural conversational pauses smooth.',
        visualPatch: { dynKind: 'gate', gateMode: 'EXP2', threshold: -44, range: 8 },
      },
      {
        id: 'exp-dynamic-snare',
        source: 'Ghost-note Snare',
        sourceKind: 'other',
        scenario: 'Snare top mic needing hi-hat bleed reduction without losing quiet ghost notes',
        routingHint: 'M32 Channel Gate Block (EXP3 Mode) · Key Filter tuned to snare body',
        knobs: [
          { label: 'Threshold', value: -28, min: -80, max: 0, displayValue: '-28 dB', color: 'led' },
          { label: 'Range', value: 14, min: 3, max: 60, displayValue: '14 dB', color: 'accent' },
          { label: 'Attack', value: 0, min: 0, max: 120, displayValue: '0.0 ms', color: 'accent' },
          { label: 'Hold', value: 35, min: 1, max: 1000, displayValue: '35 ms', color: 'violet' },
          { label: 'Release', value: 180, min: 5, max: 2000, displayValue: '180 ms', color: 'accent' },
          { label: 'Key Freq', value: 210, min: 80, max: 5000, displayValue: '210 Hz (BP)', color: 'amber' },
        ],
        switches: [
          { label: 'Mode', value: 'EXP3 (1:3)' },
          { label: 'Key Filter', value: 'On · Bandpass Q 2.5 @ 210 Hz' },
        ],
        notes:
          'Starting point — adjust by listening while drummer plays soft ghost notes! EXP3 preserves delicate brush/ghost dynamics far better than a hard GATE.',
        visualPatch: { dynKind: 'gate', gateMode: 'EXP3', threshold: -28, range: 14 },
      },
    ],
    commonMistakes: [
      {
        mistake: 'Leaving Range at default 40–60 dB on vocal microphones',
        whyItHurts: 'When an idle vocal mic is pulled down 50 dB, the sudden jump of stage bleed rushing back in when the singer takes a breath is jarring and obvious.',
        fix: 'Dial Range to 6–10 dB on vocals — 9 dB of bleed reduction is huge, yet totally invisible when the mic opens!',
      },
      {
        mistake: 'Skipping the Key Filter on loud stages',
        whyItHurts: 'Every kick hit (60 Hz) or crash cymbal (8 kHz) crosses Threshold and pumps the vocal channel open and shut.',
        fix: 'Enable Key Filter in Bandpass mode (650–900 Hz, Q 1.5) so ONLY vocal midrange opens the expander.',
      },
    ],
    visualDefaults: {
      dynKind: 'gate',
      gateMode: 'EXP2',
      threshold: -38,
      range: 10,
    },
  },

  /* ================================================================ */
  /* 13. GATE                                                         */
  /* ================================================================ */
  {
    id: 'gate',
    name: 'Gate',
    m32Algorithm: 'Channel Gate / Duck (GATE · DUCK)',
    category: 'Dynamics',
    tagline: 'Fast, frequency-keyed M32 noise gate for surgical drum isolation, tom ring control, and clean transient punch.',
    slotCompatibility: 'Channel Strip',
    slotDetail: 'Built natively into every M32 Input Channel (1–32) inside the GATE/DUCK strip section — consumes ZERO FX rack slots!',
    routingMode: 'Channel Strip (Inline)',
    channelMode: 'Mono per Channel / Stereo Linked',
    whatItDoes:
      'Attenuates the channel firmly by a fixed Range (3–60 dB) whenever the detector signal falls below Threshold, then snaps open at full Attack speed the instant a drum hit or desired transient crosses Threshold. Also includes a DUCK mode (attenuating background music when an announcer mic speaks!).',
    howItChangesSound:
      'Eliminates sympathetic tom-head drone, snare-wire buzz, kick-mic cymbal bleed, and idle guitar-amp hiss between hits. When tuned properly with the M32 sidechain Key Filter and sensible Range (14–24 dB), each drum shell sounds tight, deep, and studio-isolated rather than swampy and resonant.',
    whenToUse: [
      'Rack toms and floor toms — stops idle tom heads from droning sympathetically at 90–150 Hz every time the kick or bass plays!',
      'Kick-in / Kick-out microphones and aggressive rock/pop snare drums to strip out wash and tighten low-end sub punch.',
      'Noisy high-gain electric guitar cabinets (hissing 4×12 stacks between songs).',
      'DUCK mode on walk-in/background music channels keyed from the MC/Pastor mic so music dips automatically by 12 dB whenever they talk.',
    ],
    whenNotToUse: [
      'Standard lead vocals, choirs, acoustic guitars, or expressive jazz/brush snare — hard gating chops soft breaths and ghost notes unnaturally (switch Mode to EXP2 Expander instead!).',
      'Setting Range to 60 dB on snare in a small room — burst of hi-hat bleed rushing in on every snare hit ("kshhh-tss") sounds worse than leaving Range at 15 dB.',
    ],
    importantParameters: [
      {
        name: 'Threshold & Key Filter (Use KEY SOLO!)',
        whyItMatters:
          'Solo the Key Filter and sweep Bandpass right onto the fundamental pitch of that specific drum (65 Hz Kick, 130 Hz Rack Tom, 95 Hz Floor Tom, 200 Hz Snare) so adjacent drums and cymbals cannot false-trigger it!',
      },
      {
        name: 'Range (14 – 24 dB Sweet Spot)',
        whyItMatters:
          'You rarely want 60 dB full mute in live sound! 15–22 dB kills resonant ring and bleed while keeping natural kit continuity.',
      },
      {
        name: 'Attack (0.0 – 0.5 ms on Drums)',
        whyItMatters:
          'Must be near 0 ms on percussive hits so the initial stick impact click isn’t dulled or clicked.',
      },
      {
        name: 'Hold & Release',
        whyItMatters:
          'Shapes the drum’s sustain envelope — shorten Release to tighten a ringy untuned floor tom without needing moon-gel!',
      },
    ],
    parameters: [
      {
        name: 'Mode',
        range: 'GATE / DUCK (plus EXP2–4)',
        typicalValue: 'GATE',
        description:
          'GATE attenuates signal below Threshold; DUCK attenuates signal ABOVE Threshold (used with external Key Source for voice-over ducking).',
        important: true,
      },
      {
        name: 'Threshold',
        range: '-80.0 to 0.0 dB',
        typicalValue: '-28 to -16 dB (Drums)',
        description:
          'Trigger level required to snap the gate open. Set high enough to ignore adjacent drum hits, low enough to open on soft intentional fills.',
        important: true,
      },
      {
        name: 'Range',
        range: '3 – 60 dB',
        typicalValue: '15 – 24 dB',
        description:
          'Amount of attenuation applied when closed. Moderate ranges (15–22 dB) avoid jarring noise bursts("gate chatter").',
        important: true,
      },
      {
        name: 'Attack',
        range: '0 – 120 ms',
        typicalValue: '0.0 – 0.5 ms',
        description:
          'Opening time once Threshold is crossed. Keep at 0 ms for drums; 1–3 ms for vocals/guitars if ever used.',
        important: true,
      },
      {
        name: 'Hold',
        range: '0.02 – 2000 ms',
        typicalValue: '30 – 80 ms',
        description:
          'Minimum open window after signal drops below threshold — preserves full body punch of the drum hit.',
      },
      {
        name: 'Release',
        range: '5 – 4000 ms',
        typicalValue: '160 – 450 ms',
        description:
          'Decay fade from open to closed. Tune by ear: ~180 ms for tight kick/snare, ~380–550 ms for big resonant floor toms.',
        important: true,
      },
      {
        name: 'Key Source',
        range: 'Self / Ch 1–32 / Bus 1–16',
        typicalValue: 'Self (or Announcer Ch for DUCK)',
        description:
          'Selects sidechain trigger channel.',
      },
      {
        name: 'Key Filter (On, Type, Freq, Solo)',
        range: 'LCut / HCut / Bandpass (Q 1–10) · 20 Hz–20 kHz',
        typicalValue: 'Bandpass Q 3.0 @ Drum Pitch',
        description:
          'Essential M32 drum tool: press Key Solo in headphones, sweep Bandpass to isolate the shell fundamental, then release Key Solo.',
        important: true,
      },
    ],
    practicalExamples: [
      {
        title: 'Surgical Rack & Floor Tom Isolation',
        venueAndSource: 'Full band rock/worship drum kit · Close dynamic mics on Rack & Floor Toms',
        setup:
          'Engage GATE: Attack 0 ms, Range 22 dB, Hold 50 ms, Release 320 ms (Rack) / 480 ms (Floor). Turn Key Filter On (Bandpass Q 3.5 @ 135 Hz Rack / 90 Hz Floor) and tune Threshold during snare/cymbal hits so toms stay closed until struck directly.',
        result:
          'Massive low-mid clarity boost across the whole PA — toms thunder when hit and vanish completely during the rest of the song.',
      },
      {
        title: 'Auto-Ducking Walk-In Music When MC Speaks',
        venueAndSource: 'Award ceremony or church transition · Playback L/R + Host Wireless Mic (Ch 15)',
        setup:
          'On Playback channels, set Gate Mode = DUCK, Key Source = Ch 15, Threshold -32 dB, Range 12 dB, Attack 10 ms, Hold 400 ms, Release 900 ms.',
        result:
          'Background music smoothly dips 12 dB whenever the host talks and swells gently back up 1 second after they stop.',
      },
    ],
    startingSettings: [
      {
        id: 'gate-male-vocal',
        source: 'Male vocal',
        sourceKind: 'male-vocal',
        scenario: 'Emergency "Soft Gate" on ultra-loud rock/metal stage (prefer EXP2 when possible!)',
        routingHint: 'M32 Channel Gate Block · Strict 7 dB Range cap so breaths stay natural!',
        knobs: [
          { label: 'Threshold', value: -36, min: -80, max: 0, displayValue: '-36 dB', color: 'led' },
          { label: 'Range', value: 7, min: 3, max: 60, displayValue: '7 dB (Soft!)', color: 'amber' },
          { label: 'Attack', value: 1, min: 0, max: 120, displayValue: '1.0 ms', color: 'accent' },
          { label: 'Hold', value: 90, min: 1, max: 1000, displayValue: '90 ms', color: 'violet' },
          { label: 'Release', value: 360, min: 5, max: 2000, displayValue: '360 ms', color: 'accent' },
          { label: 'Key Freq', value: 600, min: 50, max: 5000, displayValue: '600 Hz (BP)', color: 'amber' },
        ],
        switches: [
          { label: 'Mode', value: 'GATE (Switch to EXP2 for dynamic ballads!)' },
          { label: 'Key Filter', value: 'On · Bandpass Q 1.5 @ 600 Hz' },
        ],
        notes:
          'Starting point — adjust by listening! Hard gating vocals is risky; if you must use GATE mode in front of marshall stacks, keep Range ≤ 8 dB and Hold ≥ 90 ms so word endings never chop off.',
        visualPatch: { dynKind: 'gate', gateMode: 'GATE', threshold: -36, range: 7 },
      },
      {
        id: 'gate-female-vocal',
        source: 'Female vocal',
        sourceKind: 'female-vocal',
        scenario: 'Gentle bleed-control soft gate for loud festival stage (prefer EXP2 normally!)',
        routingHint: 'M32 Channel Gate Block · Tight 6 dB Range + 950 Hz vocal bandpass',
        knobs: [
          { label: 'Threshold', value: -38, min: -80, max: 0, displayValue: '-38 dB', color: 'led' },
          { label: 'Range', value: 6, min: 3, max: 60, displayValue: '6 dB (Soft!)', color: 'amber' },
          { label: 'Attack', value: 1, min: 0, max: 120, displayValue: '1.0 ms', color: 'accent' },
          { label: 'Hold', value: 100, min: 1, max: 1000, displayValue: '100 ms', color: 'violet' },
          { label: 'Release', value: 400, min: 5, max: 2000, displayValue: '400 ms', color: 'accent' },
          { label: 'Key Freq', value: 950, min: 50, max: 5000, displayValue: '950 Hz (BP)', color: 'amber' },
        ],
        switches: [
          { label: 'Mode', value: 'GATE (Switch to EXP2 for softer genres!)' },
          { label: 'Key Filter', value: 'On · Bandpass Q 1.5 @ 950 Hz' },
        ],
        notes:
          'Starting point — adjust by listening! Capping Range at 6 dB prevents sudden hiss/cymbal pumping on high female vocals while halving idle bleed between chorus shouts.',
        visualPatch: { dynKind: 'gate', gateMode: 'GATE', threshold: -38, range: 6 },
      },
      {
        id: 'gate-toms',
        source: 'Rack / Floor Toms',
        sourceKind: 'other',
        scenario: 'Classic surgical tom ring & cymbal bleed elimination',
        routingHint: 'M32 Channel Gate Block · Tune Key Filter with KEY SOLO per tom',
        knobs: [
          { label: 'Threshold', value: -22, min: -80, max: 0, displayValue: '-22 dB', color: 'led' },
          { label: 'Range', value: 22, min: 3, max: 60, displayValue: '22 dB', color: 'accent' },
          { label: 'Attack', value: 0, min: 0, max: 120, displayValue: '0.0 ms', color: 'accent' },
          { label: 'Hold', value: 50, min: 1, max: 1000, displayValue: '50 ms', color: 'violet' },
          { label: 'Release', value: 360, min: 5, max: 2000, displayValue: '360 ms', color: 'accent' },
          { label: 'Key Freq', value: 115, min: 50, max: 5000, displayValue: '115 Hz (BP)', color: 'amber' },
        ],
        switches: [
          { label: 'Mode', value: 'GATE' },
          { label: 'Key Filter', value: 'On · Bandpass Q 3.5 (135 Hz Rack / 90 Hz Floor)' },
        ],
        notes:
          'Starting point — adjust Threshold while drummer hits snare and crash cymbals hard next to the tom, ensuring the tom gate stays closed until hit directly.',
        visualPatch: { dynKind: 'gate', gateMode: 'GATE', threshold: -22, range: 22 },
      },
      {
        id: 'gate-kick-snare',
        source: 'Kick / Rock Snare',
        sourceKind: 'other',
        scenario: 'Punchy sub-tight kick drum or hard-hitting rock backbeat snare',
        routingHint: 'M32 Channel Gate Block · Fast 0 ms Attack + 18 dB Range',
        knobs: [
          { label: 'Threshold', value: -20, min: -80, max: 0, displayValue: '-20 dB', color: 'led' },
          { label: 'Range', value: 18, min: 3, max: 60, displayValue: '18 dB', color: 'accent' },
          { label: 'Attack', value: 0, min: 0, max: 120, displayValue: '0.0 ms', color: 'accent' },
          { label: 'Hold', value: 35, min: 1, max: 1000, displayValue: '35 ms', color: 'violet' },
          { label: 'Release', value: 170, min: 5, max: 2000, displayValue: '170 ms', color: 'accent' },
          { label: 'Key Freq', value: 70, min: 40, max: 5000, displayValue: '70 Hz / 200 Hz', color: 'amber' },
        ],
        switches: [
          { label: 'Mode', value: 'GATE' },
          { label: 'Key Filter', value: 'Bandpass Q 3.0 (65–75 Hz Kick / 200 Hz Snare)' },
        ],
        notes:
          'Starting point — adjust by listening! Check soft snare rolls during soundcheck; if soft hits drop out, lower Threshold or switch Snare to EXP3 mode.',
        visualPatch: { dynKind: 'gate', gateMode: 'GATE', threshold: -20, range: 18 },
      },
    ],
    commonMistakes: [
      {
        mistake: 'Setting Threshold during a loud drum solo instead of soft song passages',
        whyItHurts: 'Drummers hit 10 dB harder when soloing for soundcheck! In verse 1, soft tom fills fail to cross Threshold and vanish completely.',
        fix: 'Ask the drummer to play the softest fill they will play all night and set Threshold 3 dB below that softest hit.',
      },
      {
        mistake: 'Using 60 dB Range with ultra-short 20 ms Release on drums',
        whyItHurts: 'Chops the natural drum decay mid-wave, causing ugly low-frequency clicks and unnatural gated bursts of cymbal noise.',
        fix: 'Back Range off to 16–22 dB, add 35–60 ms Hold, and set Release to 180–400 ms.',
      },
    ],
    visualDefaults: {
      dynKind: 'gate',
      gateMode: 'GATE',
      threshold: -22,
      range: 20,
    },
  },
];

/* ------------------------------------------------------------------ */
/* FX_CONCEPTS – Midas M32 FX Routing & Signal-Flow Mastery            */
/* ------------------------------------------------------------------ */

export const FX_CONCEPTS: FxConcept[] = [
  {
    id: 'fx1-4-vs-fx5-8',
    title: 'FX1–4 vs FX5–8: The Two Halves of the M32 FX Rack',
    badge: 'DSP Architecture',
    summary:
      'Slots FX1–4 are side-chain Send/Return OR Insert slots capable of Reverbs and Delays; slots FX5–8 are Insert-only slots reserved for Dynamics, Graphic EQs, and Enhancers.',
    body:
      'The Midas M32 virtual FX rack contains 8 stereo processor slots divided into two distinct DSP groups. Slots FX1 through FX4 are wired internally to Mix Buses 13–16 and dedicated stereo FX Return channels (FX1L/R – FX4L/R). Only FX1–4 have the memory architecture to run time-based algorithms (Hall Reverb, Vintage Room, Plate Reverb, Room Reverb, Ambience, Stereo Delay, Dual Delay, 3-Tap Delay, Vintage Delay, Chorus, Pitch). Slots FX5 through FX8 are Insert-only slots: they cannot be fed by Mix Buses 13–16 and cannot load Reverbs or Delays. Instead, FX5–8 are purpose-built for inserting Stereo/Dual Leisure Compressors, Dual 31-Band Graphic EQs / TruEQs across stage monitor wedges, Combinator multiband compressors, and Wave Designers without ever stealing a reverb or delay slot from FX1–4.',
    m32Steps: [
      'Press EFFECTS button → Turn Encoder 6 to scroll slots FX1–4 (Reverbs/Delays) vs FX5–8 (Insert Dynamics/EQ).',
      'Always load Stereo/Dual Leisure Compressors and Monitor GEQs in FX5–8 first so all 4 time-based slots remain available.',
      'Remember that every M32 channel (1–32) ALSO has its own native Gate/Expander and Compressor built in — using zero FX slots!',
    ],
    goldenRule: 'Never burn FX1–4 on a Graphic EQ or Leisure Compressor while FX5–8 are free.',
  },
  {
    id: 'insert-vs-send-return',
    title: 'Insert vs Send & Return Routing',
    badge: 'Signal Topology',
    summary:
      'Inserts process 100% of one channel/bus in series (Dynamics, EQ); Send & Return shares one 100% Wet time-based processor across many channels in parallel.',
    body:
      'An Insert breaks open a single channel strip or bus, sends 100% of that signal through an effect (like a Stereo Leisure Compressor or 31-band wedge GEQ), and returns the modified signal directly back into the same strip. By contrast, Send & Return routing taps a parallel copy of any combination of channels onto a shared FX Send Bus (Mix Buses 13–16), feeds one reverb or delay processor set to 100% Wet (Mix = 100%), and brings the resulting stereo ambience back on dedicated FX Return faders blended alongside the dry channels into Main LR. Send & Return lets 12 vocals and instruments share one cohesive Hall Reverb while allowing independent send levels per channel.',
    m32Steps: [
      'For Send & Return: Leave FX1–4 source set to Bus 13–16, confirm processor Mix = 100%, and blend via FX1–4 Return faders.',
      'For Insert: Select target Channel/Bus → CONFIG tab → Pick Insert FX5L–FX8R → Press INS button so the green INSERT LED lights up!',
      'Choose PRE or POST insert position on the CONFIG screen (POST places the insert after Channel HPF & 4-Band EQ).',
    ],
    goldenRule: 'Time-based space (Reverb/Delay) = Parallel Send & Return (100% Wet). Dynamic/Tonal control (Leisure Comp/GEQ) = Series Insert.',
  },
  {
    id: 'pre-fader-vs-post-fader',
    title: 'Pre-Fader vs Post-Fader Tap Points',
    badge: 'Fader Law',
    summary:
      'FX Sends (Buses 13–16) MUST be Post-Fader so reverb tracks your mix faders; Monitor Mixes (Buses 1–12) are Pre-Fader so FOH moves never disturb musicians onstage.',
    body:
      'A Post-Fader send taps the channel signal AFTER the main channel fader. When you pull a singer’s fader down 6 dB or fade out a channel completely to −∞, their send into the reverb and delay drops proportionally — maintaining the exact dry-to-wet ratio you dialled in. If an FX send is accidentally switched to Pre-Fader, pulling the dry channel fader all the way down leaves eerie, disembodied "ghost reverb" echoing loudly through the PA! Conversely, stage wedges and IEM mixes (Buses 1–12) use Pre-Fader taps so FOH balance rides during solos never shock a musician’s stage volume.',
    m32Steps: [
      'M32 factory configuration sets Buses 13–16 globally to Post-Fader — verify on BUS 13–16 → CONFIG screen if importing an unknown scene.',
      'Note: Channel MUTE buttons kill BOTH Pre-Fader and Post-Fader sends, whereas pulling a fader to −∞ only kills Post-Fader sends.',
      'Assign FX Returns or FX Buses 13–16 to an FX DCA + FX Mute Group for instant one-finger silence during speeches.',
    ],
    goldenRule: 'FX Sends = Always Post-Fader. Stage Wedges = Pre-Fader.',
  },
  {
    id: 'pre-eq-vs-post-eq',
    title: 'Pre-EQ vs Post-EQ (and Pre-Comp vs Post-Comp) Taps',
    badge: 'Channel Strip Order',
    summary:
      'Feed FX buses Post-EQ so your HPF and mud cuts clean up the reverb input; feed stage monitors Pre-Comp (and often Pre-EQ) to protect gain-before-feedback.',
    body:
      'Every M32 channel strip lets you choose where bus sends and dynamics sit relative to the 4-band EQ. For FX Sends (Buses 13–16), tapping Post-EQ (which is inherently active on Post-Fader sends) ensures that low-end mic rumble removed by your Lo Cut (HPF) and 300 Hz mud cuts never enter the Hall Reverb or Stereo Delay. For stage monitor mixes (Buses 1–12), tapping Pre-EQ (or Post-EQ / Pre-Comp) stops mid-show FOH tonal tweaks and heavy FOH vocal compression makeup gain from destabilizing your rung-out stage wedges.',
    m32Steps: [
      'Select Channel → SENDS tab → Check bus subgroup tap configuration (IN/LC → <-EQ → EQ-> → PRE → POST).',
      'IN/LC taps right after Preamp + Lo Cut (HPF) — clean of sub rumble, completely immune to FOH EQ & FOH Compressor!',
      'EQ-> (Post-EQ, Pre-Comp) shares corrective channel EQ with IEMs while keeping FOH compression out of stage wedges.',
    ],
    goldenRule: 'Never feed stage floor wedges Post-Compressor when applying >3 dB of vocal compression at FOH.',
  },
  {
    id: 'm32-fx-send-return-routing',
    title: 'M32 FX Sends & Return Workflow (Bus 13–16 → FX1–4 → Main LR)',
    badge: 'M32 Console Workflow',
    summary:
      'Send channels to Mix Buses 13–16 via Sends on Fader, keep FX1–4 at 100% Wet, mix stereo FX Returns to Main LR, and NEVER send an FX Return back into its own FX Bus!',
    body:
      'On the Midas M32, Mix Buses 13, 14, 15, and 16 are pre-patched directly into the inputs of FX1, FX2, FX3, and FX4. Each processor outputs onto a dedicated stereo FX Return pair (FX1L/R through FX4L/R) located on the AUX IN / USB / FX RET fader bank layer. Keep the internal Mix control of every send/return reverb or delay at 100% Wet because dry audio is already routed directly from your input channels to Main LR. Make sure the Bus Master faders for Buses 13–16 are up at 0 dB (unity) and unmuted! Most critically: when Sends on Fader is active for Bus 13–16, NEVER push an FX Return channel up into its own FX Bus (e.g. FX1L/R → Bus 13) — that creates an immediate runaway digital feedback howl that can peg Main LR at +0 dBFS!',
    m32Steps: [
      '1. Check BUS MASTER 9–16 layer: set Bus 13–16 Master faders to 0.0 dB (unity) and unmuted.',
      '2. Select Bus 13 (FX1 Hall) → Press flashing SENDS ON FADERS → Raise Vocal faders to ~ -5 to 0 dB → Disengage SENDS ON FADERS.',
      '3. Switch left fader bank to AUX IN / FX RET → Unmute FX1L/R, verify MAIN STEREO is assigned, and ride FX1L/R up to -8 to -4 dB.',
      '4. DANGER CHECK: With Bus 13 selected + SENDS ON FADERS active, confirm FX1L/R faders sit strictly at −∞ dB! (Sending a little FX3 Delay into Bus 13 Reverb is safe; sending FX1 into Bus 13 screams!).',
    ],
    goldenRule: 'Never route an FX Return back into its own FX Send Bus (FX1 → Bus 13 = instant feedback loop!).',
  },
  {
    id: 'effects-in-monitor-mixes',
    title: 'Effects in Monitor Mixes (Stage Wedges vs IEMs)',
    badge: 'Stage Monitoring',
    summary:
      'Keep floor wedges as dry as possible to maximize feedback headroom and pitch accuracy; add controlled stereo FX Returns to IEMs via Sends on Fader.',
    body:
      'Vocalists frequently ask for "a little reverb in my monitor" so their voice feels effortless. On In-Ear Monitors (IEMs), sealed ear tips block 26+ dB of natural room acoustic sound, so adding a touch of Ambience, Room, or Plate Reverb makes IEMs feel natural and safe — and because the M32’s internal DSP round-trip latency is ~0.8–1.2 ms, internal FX returns cause zero distracting comb-filtering delay against bone conduction (unlike external USB computer plugin loops at 12+ ms!). On open Floor Wedges, however, reverb is hazardous: a 2-second reverb tail continuously excites room ring frequencies, cuts gain-before-feedback by 3–6 dB, washes back into vocal mics into FOH, and blurs pitch reference on loud stages. Always try dry wedges first; if a singer insists on wedge reverb, send only a conservative touch of short Plate or Room (-15 to -10 dB) filtered 200 Hz – 6 kHz.',
    m32Steps: [
      'To add Reverb to Singer 1’s Monitor (Bus 1): Select Bus 1 on right bus bank → Press SENDS ON FADERS.',
      'Switch left input bank to AUX IN / USB / FX RET layer → Gently raise FX1L/R (or FX2L/R) fader to -16 to -10 dB.',
      'Disengage SENDS ON FADERS immediately when finished so you don’t accidentally mix monitors instead of FOH!',
      'Never send the Monitor Bus itself into Bus 13–16; always send the Stereo FX Return channel INTO the Monitor Bus.',
    ],
    goldenRule: 'IEMs love subtle stereo Ambience/Plate; Floor Wedges stay safest dry (or very short, tightly filtered Plate).',
  },
];

/* ------------------------------------------------------------------ */
/* Lookup utility                                                      */
/* ------------------------------------------------------------------ */

export function getFxById(id: string | undefined): FxEffect | undefined {
  if (!id) return undefined;
  return FX_LIBRARY.find((fx) => fx.id === id);
}
