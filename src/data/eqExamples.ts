import type { CompSettings, EqBand, GateSettings } from '@/lib/types';

export interface EqProblemFrequency {
  freqLabel: string;
  freqHz: number;
  issue: string;
  fix: string;
}

export type InstrumentExampleCategory = 'Vocals' | 'Guitars & Bass' | 'Keys' | 'Drums';

export interface InstrumentEqExample {
  id: string;
  instrument: string;
  category: InstrumentExampleCategory;
  summary: string;
  goldenRule: string;
  hpf: {
    on: boolean;
    /** M32 HPF range: 20..400 Hz */
    freq: number;
    reason: string;
  };
  /** M32 4-band parametric EQ: [Low, Low-Mid, High-Mid, High] */
  bands: [EqBand, EqBand, EqBand, EqBand];
  /** Explicit engineering reason ("why") for each of the 4 bands */
  bandReasons: [string, string, string, string];
  comp?: {
    settings: CompSettings;
    reason: string;
  };
  gate?: {
    settings: GateSettings;
    reason: string;
  };
  problemFrequencies: EqProblemFrequency[];
  micTips: string[];
  keywords: string[];
}

export type EqConceptGroup = 'EQ Bands & Filters' | 'EQ Parameters' | 'Compression' | 'Noise Gates';

export type EqConceptVisualKind =
  | 'hpf'
  | 'low-band'
  | 'low-mid'
  | 'high-mid'
  | 'high-band'
  | 'freq-selection'
  | 'gain'
  | 'q-factor'
  | 'comp-threshold'
  | 'comp-ratio'
  | 'comp-attack'
  | 'comp-release'
  | 'comp-knee'
  | 'comp-makeup'
  | 'gate-threshold';

export interface EqConceptDemo {
  tab: 'lab' | 'dynamics';
  label: string;
  /** Optional EQ override when jumping to EQ Lab */
  eqPreset?: {
    hpfOn: boolean;
    hpfFreq: number;
    bands: [EqBand, EqBand, EqBand, EqBand];
    selectedBand: number;
  };
  /** Optional Dynamics focus when jumping to Dynamics Lab */
  dynamicsFocus?: 'comp' | 'gate';
}

export interface EqConcept {
  id: string;
  title: string;
  group: EqConceptGroup;
  visualKind: EqConceptVisualKind;
  summary: string;
  whatItIs: string;
  whatItSoundsLike: string;
  typicalLiveSettings: string;
  mistakeToAvoid: string;
  demo: EqConceptDemo;
}

export interface InstrumentFreqRange {
  id: string;
  label: string;
  color: string;
  /** [minHz, maxHz] of core note fundamentals */
  fundamental: [number, number];
  /** [minHz, maxHz] of harmonics, attack & air */
  harmonics: [number, number];
  sweetSpot: string;
  watchOut: string;
}

/**
 * Horizontal instrument frequency-range chart data (20 Hz – 20 kHz),
 * aligned with the logarithmic x-axis of EqCurve.
 */
export const INSTRUMENT_FREQUENCY_RANGES: InstrumentFreqRange[] = [
  {
    id: 'vocals',
    label: 'Vocals',
    color: '#22d3ee',
    fundamental: [95, 1050],
    harmonics: [1050, 12000],
    sweetSpot: '2.5–4 kHz clarity · 10–12 kHz air',
    watchOut: '150 Hz proximity boom · 350 Hz boxiness · 6.5 kHz sibilance',
  },
  {
    id: 'kick',
    label: 'Kick',
    color: '#f59e0b',
    fundamental: [45, 110],
    harmonics: [110, 6000],
    sweetSpot: '55–65 Hz chest thump · 3–4.5 kHz beater click',
    watchOut: '280–400 Hz cardboard boxiness',
  },
  {
    id: 'snare',
    label: 'Snare',
    color: '#fb7185',
    fundamental: [150, 280],
    harmonics: [280, 10000],
    sweetSpot: '180–210 Hz body fatness · 3–4 kHz stick crack',
    watchOut: '450–700 Hz metallic ring · 7–9 kHz hi-hat spill',
  },
  {
    id: 'bass',
    label: 'Bass',
    color: '#a78bfa',
    fundamental: [41, 350],
    harmonics: [350, 4500],
    sweetSpot: '90–140 Hz note warmth · 800–1.2 kHz finger growl',
    watchOut: '55–65 Hz kick collision · 280–360 Hz low-mid blur',
  },
  {
    id: 'guitars',
    label: 'Guitars',
    color: '#22c55e',
    fundamental: [82, 1200],
    harmonics: [1200, 8500],
    sweetSpot: '1.5–2.5 kHz bite · 8–10 kHz acoustic shimmer',
    watchOut: '180–240 Hz body/cab boom · 3–4 kHz horn harshness',
  },
  {
    id: 'keys',
    label: 'Keys',
    color: '#38bdf8',
    fundamental: [55, 2100],
    harmonics: [2100, 14000],
    sweetSpot: '2–3.5 kHz hammer definition · 8–11 kHz sheen',
    watchOut: '120–180 Hz left-hand bass clash · 350–500 Hz midrange mud',
  },
  {
    id: 'cymbals',
    label: 'Cymbals',
    color: '#facc15',
    fundamental: [280, 1200],
    harmonics: [1200, 18000],
    sweetSpot: '10–15 kHz silky shimmer & openness',
    watchOut: '400–600 Hz stage wash · 3–4.5 kHz piercing crash clang',
  },
];

/**
 * Ten live-sound starting recipes for Midas M32 channels.
 * Every move follows "cut problem frequencies before boosting" and stays strictly within M32 ranges.
 */
export const INSTRUMENT_EQ_EXAMPLES: InstrumentEqExample[] = [
  {
    id: 'male-vocals',
    instrument: 'Male Vocals',
    category: 'Vocals',
    summary:
      'Authoritative live vocal starting curve that cleans up close-mic proximity boom and throat boxiness while keeping chest warmth and lyric intelligibility.',
    goldenRule:
      'Start by engaging the HPF and cutting 300–400 Hz mud before reaching for any high-mid boost—clearing mud makes a vocal sound brighter with far less feedback risk.',
    hpf: {
      on: true,
      freq: 100,
      reason:
        'Rolls off stage rumble, mic-stand footfalls, and plosive sub-energy below the typical male vocal fundamental (~100–130 Hz).',
    },
    bands: [
      { type: 'LShv', freq: 160, gain: -2.0, q: 0.9 },
      { type: 'PEQ', freq: 350, gain: -3.0, q: 2.2 },
      { type: 'PEQ', freq: 2800, gain: 1.5, q: 1.4 },
      { type: 'HShv', freq: 10000, gain: 1.5, q: 0.7 },
    ],
    bandReasons: [
      'Gently trims cardioid proximity-effect bass buildup when the singer works right on the grille.',
      'Carves out lower-mid "woof" and boxy throat resonance so words sit clearly above guitars and keys.',
      'Subtle presence lift improves consonant intelligibility across the room without triggering 4 kHz ear fatigue.',
      'Restores natural air and breath openness on dark dynamic capsules (skip if cymbal bleed is heavy).',
    ],
    comp: {
      settings: {
        on: true,
        mode: 'COMP',
        threshold: -18,
        ratio: 3,
        knee: 2,
        attack: 12,
        release: 120,
        makeup: 3,
      },
      reason:
        'Targets 3–6 dB of gain reduction on loud chorus lines. A 12 ms attack lets consonant transients articulate cleanly while a soft knee (2) keeps compression transparent.',
    },
    gate: {
      settings: {
        on: true,
        mode: 'EXP2',
        threshold: -48,
        range: 12,
        attack: 1,
        hold: 80,
        release: 250,
      },
      reason:
        'A gentle 1:2 expander with a 12 dB max range tucks drum/stage wash down between vocal phrases without audibly chopping quiet breaths like a hard gate.',
    },
    problemFrequencies: [
      {
        freqLabel: '120–180 Hz',
        freqHz: 150,
        issue: 'Boomy chest fullness when singer swallows the mic grille.',
        fix: 'Pull low shelf down another 1–2 dB or raise HPF toward 115 Hz.',
      },
      {
        freqLabel: '300–450 Hz',
        freqHz: 360,
        issue: 'Muffled, hollow "cupped-hand" tone.',
        fix: 'Sweep a medium-narrow cut (Q 2.0–3.0, -3 to -5 dB) and coach singer not to cup the basket.',
      },
      {
        freqLabel: '900 Hz – 1.2 kHz',
        freqHz: 1000,
        issue: 'Nasal, honky resonance on sustained vowels.',
        fix: 'Apply a surgical notch cut (Q 3.0, -2.5 dB) right on the offending note.',
      },
      {
        freqLabel: '5.5–7.5 kHz',
        freqHz: 6500,
        issue: 'Piercing "S" and "T" sibilance through PA horns.',
        fix: 'Use a narrow PEQ dip (Q 4.0) or insert an M32 Dual De-Esser on the vocal bus.',
      },
    ],
    micTips: [
      'Keep lips 2–5 cm from a dynamic vocal mic (SM58, e935, sE V7) and never cup the rear grille ports—cupping destroys polar rejection and triggers 800 Hz–2 kHz feedback.',
      'Aim floor monitors into the polar null: 180° directly behind cardioid mics, or 125°–135° off-axis for supercardioid capsules.',
    ],
    keywords: ['lead vocal', 'baritone', 'tenor', 'speech', 'preacher', 'sm58', 'proximity'],
  },
  {
    id: 'female-vocals',
    instrument: 'Female Vocals',
    category: 'Vocals',
    summary:
      'Silky, articulate FOH curve that strips away low stage wash, controls upper-mid horn glare on belted choruses, and opens airy top-end detail.',
    goldenRule:
      'Set your high-mid EQ while the singer belts at full chorus volume—a 3 kHz boost that sounds sweet during quiet soundcheck talk will tear listeners’ ears off when belted.',
    hpf: {
      on: true,
      freq: 130,
      reason:
        'Eliminates kick, bass, and stage-monitor rumble safely below female alto/soprano fundamentals (~180–260 Hz).',
    },
    bands: [
      { type: 'PEQ', freq: 240, gain: -2.0, q: 1.8 },
      { type: 'PEQ', freq: 420, gain: -2.5, q: 2.4 },
      { type: 'PEQ', freq: 3200, gain: -2.0, q: 2.5 },
      { type: 'HShv', freq: 11000, gain: 2.0, q: 0.7 },
    ],
    bandReasons: [
      'Controls close-mic proximity warmth while preserving natural chest body on lower alto notes.',
      'Clears hollow stage-reflection mud so the vocal sits forward in the mix.',
      'Tames piercing upper-mid glare that builds up in compression drivers during powerful belted notes.',
      'Adds effortless air and shimmer above the sibilance zone.',
    ],
    comp: {
      settings: {
        on: true,
        mode: 'COMP',
        threshold: -18,
        ratio: 3.5,
        knee: 3,
        attack: 10,
        release: 110,
        makeup: 3.5,
      },
      reason:
        'Female vocalists often span a wide dynamic range from breathy verses to powerful high belts; a 3.5:1 ratio with soft knee (3) catches peaks smoothly.',
    },
    gate: {
      settings: {
        on: true,
        mode: 'EXP2',
        threshold: -50,
        range: 10,
        attack: 1,
        hold: 90,
        release: 260,
      },
      reason:
        'Mild 10 dB expansion keeps snare and cymbal spill down during instrumental solos without clipping delicate breath intakes.',
    },
    problemFrequencies: [
      {
        freqLabel: '200–280 Hz',
        freqHz: 240,
        issue: 'Cloudy lower warmth when singing right on a condenser capsule.',
        fix: 'Cut 2–3 dB at Q 1.8 or raise HPF to 145 Hz in dense band arrangements.',
      },
      {
        freqLabel: '2.5–3.8 kHz',
        freqHz: 3200,
        issue: 'Harsh, edgy bite when belting loud high notes.',
        fix: 'Cut 2–4 dB (Q 2.5) instead of pulling the vocal fader down and losing the lyrics.',
      },
      {
        freqLabel: '6.8–8.5 kHz',
        freqHz: 7500,
        issue: 'Sharp sibilance on bright condenser or wireless capsules.',
        fix: 'Notch the exact whistle frequency with Q 4.0–5.0 (-3 dB) or engage de-essing.',
      },
    ],
    micTips: [
      'Supercardioid dynamics (sE V7, Beta 58A, e945) provide tight off-axis cymbal rejection on loud stages while avoiding condenser bleed.',
      'Teach singers to pull back 5–8 cm slightly on sustained high belted notes for natural acoustic compression.',
    ],
    keywords: ['soprano', 'alto', 'worship vocal', 'lead singer', 'belting', 'sibilance'],
  },
  {
    id: 'acoustic-guitar',
    instrument: 'Acoustic Guitar',
    category: 'Guitars & Bass',
    summary:
      'Mix-friendly strumming and fingerstyle recipe that suppresses soundhole feedback and piezo pickup quack while letting rhythmic string shimmer breathe.',
    goldenRule:
      'In a full band, an acoustic guitar rarely needs solo-concert low end—high-pass generously so it locks with the hi-hat and leaves 80–200 Hz to bass and keys.',
    hpf: {
      on: true,
      freq: 100,
      reason:
        'Strips stage sub-rumble and prevents low top-plate resonance feedback (raise to 125–140 Hz in dense rock/worship mixes).',
    },
    bands: [
      { type: 'PEQ', freq: 180, gain: -3.5, q: 2.2 },
      { type: 'PEQ', freq: 450, gain: -2.5, q: 2.0 },
      { type: 'PEQ', freq: 1800, gain: -2.0, q: 2.5 },
      { type: 'HShv', freq: 9000, gain: 2.0, q: 0.7 },
    ],
    bandReasons: [
      'Tames the resonant acoustic body cavity mode (~160–200 Hz) that booms and feeds back first on stage.',
      'Removes boxy wooden midrange clutter so vocals and keys stay clear.',
      'Softens the plastic, nasal "quack" common to undersaddle piezo pickups.',
      'Brings out pick articulation and bronze-string sparkle.',
    ],
    comp: {
      settings: {
        on: true,
        mode: 'COMP',
        threshold: -20,
        ratio: 3,
        knee: 2,
        attack: 18,
        release: 140,
        makeup: 2,
      },
      reason:
        'An 18 ms attack lets percussive pick transients cut through the mix while evening out level jumps between delicate fingerpicking and hard chorus strumming.',
    },
    problemFrequencies: [
      {
        freqLabel: '150–210 Hz',
        freqHz: 180,
        issue: 'Runaway low-end body howl triggered by floor wedges or subs.',
        fix: 'Use a narrow surgical cut (Q 3.5–5.0, -5 dB), flip polarity (Ø) to test less feedback, and fit a rubber soundhole cover.',
      },
      {
        freqLabel: '1.3–2.2 kHz',
        freqHz: 1800,
        issue: 'Hard, honky piezo pickup quack when strummed aggressively.',
        fix: 'Cut 2–4 dB around 1.6–2 kHz with Q 2.5.',
      },
      {
        freqLabel: '4.5–6 kHz',
        freqHz: 5200,
        issue: 'Brittle pick click and fret-hand string squeak.',
        fix: 'Dip 2 dB at 5 kHz and shift your air shelf higher (9–11 kHz).',
      },
    ],
    micTips: [
      'For live bands with drums, use an active DI on the pickup for reliable gain-before-feedback.',
      'When miking an acoustic for intimate sets, aim a small-diaphragm condenser at the 12th-fret neck joint (15–20 cm away)—never straight into the boomy soundhole.',
    ],
    keywords: ['acoustic', 'piezo', 'di', 'strumming', 'fingerstyle', 'soundhole'],
  },
  {
    id: 'electric-guitar',
    instrument: 'Electric Guitar',
    category: 'Guitars & Bass',
    summary:
      'Focussed cab/modeller framing that trims low-mid cabinet mud and top-end fizz while carving a subtle upper-mid pocket for lead vocals.',
    goldenRule:
      'Frame electric guitars with high-pass and high-cut filters first—removing sub-100 Hz thump and >8.5 kHz fizz immediately makes guitars sit like a record.',
    hpf: {
      on: true,
      freq: 95,
      reason:
        'Clears stage thump and sub-cabinet resonance so palm-mutes never step on the bass guitar and kick drum.',
    },
    bands: [
      { type: 'PEQ', freq: 220, gain: -2.5, q: 1.8 },
      { type: 'PEQ', freq: 480, gain: -2.0, q: 2.2 },
      { type: 'PEQ', freq: 2600, gain: -2.0, q: 2.0 },
      { type: 'HCut', freq: 8500, gain: 0, q: 0.7 },
    ],
    bandReasons: [
      'Tightens heavy chugs and low-chord bloom that can cloud the snare fundamental.',
      'Attenuates boxy closed-back/combo cabinet resonance.',
      'Carves a subtle vocal intelligibility pocket and tames piercing overdrive bite.',
      '12 dB/oct high-cut rolls off amp hiss and digital amp-modeller fizz above natural guitar speaker roll-off.',
    ],
    comp: {
      settings: {
        on: false,
        mode: 'COMP',
        threshold: -16,
        ratio: 2.5,
        knee: 2,
        attack: 20,
        release: 130,
        makeup: 0,
      },
      reason:
        'Overdriven guitars are already compressed by amp saturation; enable mild 2.5:1 compression only on clean funk/pop rhythm tones with wide pick spikes.',
    },
    problemFrequencies: [
      {
        freqLabel: '180–260 Hz',
        freqHz: 220,
        issue: 'Chunky palm-muted chords masking snare body and vocal warmth.',
        fix: 'Cut 2–4 dB at 220 Hz (Q 1.8).',
      },
      {
        freqLabel: '2.5–4 kHz',
        freqHz: 3200,
        issue: 'Ice-pick harshness from a mic aimed dead-center at the speaker dustcap.',
        fix: 'Move the mic 2–4 cm off-center toward the paper cone before cutting 3.2 kHz.',
      },
      {
        freqLabel: '7–12 kHz',
        freqHz: 8500,
        issue: 'Harsh wasp-like digital fizz from direct amp modellers.',
        fix: 'Bring the Band 4 High-Cut (HCut) down to 7–8.5 kHz.',
      },
    ],
    micTips: [
      'Place an SM57 or e906 right at the seam where the dustcap meets the cone: toward center = brighter bite; toward outer edge = warmer and smoother.',
      'Side-wash or tilt loud stage amps upward toward the guitarist’s ears instead of firing 110 dB straight past their knees into the front rows.',
    ],
    keywords: ['electric', 'amp', 'cabinet', 'modeller', 'sm57', 'e906', 'overdrive'],
  },
  {
    id: 'bass',
    instrument: 'Bass Guitar',
    category: 'Guitars & Bass',
    summary:
      'Tight, musical low-end foundation that carves a pocket for the kick drum fundamental while exposing finger/pick articulation across the whole venue.',
    goldenRule:
      'Kick and bass cannot both own 60 Hz at full tilt—decide which source sits at ~55–65 Hz and let the other own ~100–130 Hz, then clear 300 Hz mud.',
    hpf: {
      on: true,
      freq: 38,
      reason:
        'Protects PA subwoofers from sub-35 Hz cone flop and stage thumps while keeping low E (41 Hz) and 5-string B harmonics punchy.',
    },
    bands: [
      { type: 'PEQ', freq: 62, gain: -2.5, q: 2.2 },
      { type: 'PEQ', freq: 130, gain: 2.0, q: 1.4 },
      { type: 'PEQ', freq: 320, gain: -3.0, q: 2.0 },
      { type: 'PEQ', freq: 950, gain: 2.0, q: 1.5 },
    ],
    bandReasons: [
      'Creates a focused pocket around the kick drum’s 60 Hz fundamental so every kick transient punches cleanly through bass notes.',
      'Reinforces rich musical pitch warmth just above the kick fundamental.',
      'Cuts cloudy low-mid overhang that turns fast bass lines into indistinct room rumble.',
      'Highlights finger/pick growl so every bass note translates even in upper balconies or livestreams.',
    ],
    comp: {
      settings: {
        on: true,
        mode: 'COMP',
        threshold: -18,
        ratio: 4,
        knee: 2,
        attack: 22,
        release: 140,
        makeup: 3,
      },
      reason:
        'Steady 4:1 compression pins every string at consistent weight in the mix; 22 ms attack lets the initial string pluck speak before levelling the sustain.',
    },
    problemFrequencies: [
      {
        freqLabel: '50–70 Hz',
        freqHz: 60,
        issue: 'Subwoofer blur where kick and bass mask each other.',
        fix: 'Dip 60 Hz by 2–3 dB on bass (or flip roles for jazz/R&B sub-bass styles).',
      },
      {
        freqLabel: '250–380 Hz',
        freqHz: 320,
        issue: 'Hollow, muddy "cardboard" resonance in reverberant halls.',
        fix: 'Cut 3–4 dB at 300–340 Hz (Q 2.0).',
      },
      {
        freqLabel: '2.5–4 kHz',
        freqHz: 3000,
        issue: 'Distracting fret clank and string rattle on bright roundwound strings.',
        fix: 'Use a high-shelf cut or HCut around 4.5 kHz for warm vintage pocket.',
      },
    ],
    micTips: [
      'Always take a clean DI first for rock-solid sub consistency; if blending a bass cab mic, check the polarity (Ø) button—whichever position has MORE low end is in phase.',
    ],
    keywords: ['bass guitar', 'di', '5-string', 'sub', 'slap', 'fingerstyle'],
  },
  {
    id: 'keyboard',
    instrument: 'Keyboard / Stage Piano',
    category: 'Keys',
    summary:
      'Balanced stereo piano/synth sculpting that prevents heavy left-hand voicings from colliding with bass guitar and opens midrange space for vocals.',
    goldenRule:
      'Soloed stage pianos have massive full-spectrum range; in a band mix, trim the left-hand lows and 400 Hz boxiness so keys glue the band together rather than swallowing it.',
    hpf: {
      on: true,
      freq: 85,
      reason:
        'Keeps heavy left-hand octaves out of the bass/subwoofer lane when playing with a bassist (lower to 35–40 Hz for solo recital piano).',
    },
    bands: [
      { type: 'LShv', freq: 150, gain: -2.0, q: 0.8 },
      { type: 'PEQ', freq: 380, gain: -3.0, q: 2.0 },
      { type: 'PEQ', freq: 1600, gain: -1.5, q: 1.8 },
      { type: 'HShv', freq: 8500, gain: 1.5, q: 0.7 },
    ],
    bandReasons: [
      'Controls thick lower-register pad and grand-piano body buildup.',
      'Clears muddy C4/lower-mid congestion where digital piano samples often ring boxily.',
      'Gentle midrange pocket lets lead vocals sit cleanly inside wide stereo keys.',
      'Adds hammer sheen and airy harmonic shimmer.',
    ],
    comp: {
      settings: {
        on: true,
        mode: 'COMP',
        threshold: -20,
        ratio: 2.5,
        knee: 3,
        attack: 15,
        release: 160,
        makeup: 2,
      },
      reason:
        'Gentle 2.5:1 soft-knee compression tames sudden level jumps when a player switches from soft Rhodes/piano patches to loud synth brass or worship pads.',
    },
    problemFrequencies: [
      {
        freqLabel: '100–200 Hz',
        freqHz: 150,
        issue: 'Sustained synth pads or left-hand octaves turning the low end soupy.',
        fix: 'Increase low-shelf cut to -3.5 dB or raise HPF to 110 Hz.',
      },
      {
        freqLabel: '320–500 Hz',
        freqHz: 390,
        issue: 'Honky, upright-boxiness in midrange chord clusters.',
        fix: 'Cut 3–4 dB around 380–420 Hz (Q 2.0).',
      },
      {
        freqLabel: '2.2–3.5 kHz',
        freqHz: 2800,
        issue: 'Percussive digital hammer hardness clashing with vocals.',
        fix: 'Dip 2 dB at 2.8 kHz (Q 2.2).',
      },
    ],
    micTips: [
      'Link stereo keyboard channels on an M32 odd/even pair and pan ~50%–65% L/R rather than hard 100% so listeners seated on one side of the room still hear both hands.',
      'Sum to mono briefly during soundcheck to verify wide stereo chorus/pad patches do not vanish due to phase cancellation.',
    ],
    keywords: ['piano', 'synth', 'pads', 'nord', 'stereo di', 'organ', 'rhodes'],
  },
  {
    id: 'kick-drum',
    instrument: 'Kick Drum',
    category: 'Drums',
    summary:
      'Modern live kick curve delivering tight sub-chest punch, a deep scoop of cardboard shell boxiness, and articulate beater attack.',
    goldenRule:
      'Cutting 280–380 Hz cardboard mud by 5+ dB does more to make a kick sound huge and modern than boosting sub-bass ever will.',
    hpf: {
      on: true,
      freq: 32,
      reason:
        'Removes wasted sub-30 Hz cone excursion so PA amplifiers and subwoofers deliver tighter, louder chest impact with far more headroom.',
    },
    bands: [
      { type: 'PEQ', freq: 58, gain: 3.0, q: 1.6 },
      { type: 'PEQ', freq: 320, gain: -5.5, q: 1.8 },
      { type: 'PEQ', freq: 3500, gain: 3.0, q: 1.6 },
      { type: 'HShv', freq: 9000, gain: -2.5, q: 0.7 },
    ],
    bandReasons: [
      'Accentuates fundamental chest thump (sweep 52–68 Hz to lock onto the drum’s natural fundamental and PA subs).',
      'Scoops out hollow "basketball / cardboard box" shell resonance—instantly tightening the drum.',
      'Brings out beater click and transient attack so fast patterns read through distorted guitars and bass.',
      'Attenuates cymbal and snare-wire bleed leaking through the front resonant port.',
    ],
    comp: {
      settings: {
        on: true,
        mode: 'COMP',
        threshold: -16,
        ratio: 4,
        knee: 1,
        attack: 25,
        release: 90,
        makeup: 3,
      },
      reason:
        'A 25 ms attack lets the initial beater crack slam through uncompressed while a fast 90 ms release tightens low-end sustain before the next kick hit.',
    },
    gate: {
      settings: {
        on: true,
        mode: 'GATE',
        threshold: -34,
        range: 28,
        attack: 0.5,
        hold: 45,
        release: 140,
      },
      reason:
        'Ultra-fast 0.5 ms attack preserves beater click; 28 dB range stops idle sub-resonance feedback from PA subwoofers between kicks.',
    },
    problemFrequencies: [
      {
        freqLabel: '220–420 Hz',
        freqHz: 320,
        issue: 'Hollow basketball / cardboard box tone.',
        fix: 'Cut 4–7 dB around 280–360 Hz (Q 1.5–2.2) and check internal damping pillow.',
      },
      {
        freqLabel: '85–115 Hz',
        freqHz: 95,
        issue: 'Boomy upper-bass overhang colliding with bass guitar notes.',
        fix: 'Trim 2 dB around 95–105 Hz or shorten gate release.',
      },
      {
        freqLabel: '5.5–7.5 kHz',
        freqHz: 6000,
        issue: 'Thin, plastic "typewriter" click.',
        fix: 'Shift your attack boost lower to 2.5–3.5 kHz for woodier punch.',
      },
    ],
    micTips: [
      'Pushing the kick mic (Beta 52A, D112, e902, Beta 91A) further inside aimed at the beater increases click and isolation; pulling back to the porthole rim increases sub-boom.',
      'Ensure a light pillow or folded towel barely touches the batter head to control basketball ring at the source.',
    ],
    keywords: ['bass drum', 'kick', 'beta 52', 'beta 91', 'd112', 'beater', 'sub'],
  },
  {
    id: 'snare-drum',
    instrument: 'Snare Drum',
    category: 'Drums',
    summary:
      'Fat, cracking backbeat starting curve that reinforces shell weight, notches tubby midrange ring, and controls hi-hat bleed.',
    goldenRule:
      'Aim the snare mic’s rear polar null straight at the hi-hat BEFORE boosting any top end—otherwise every dB of high boost just turns your snare mic into an ugly hi-hat mic.',
    hpf: {
      on: true,
      freq: 110,
      reason:
        'Strips kick drum sub-bleed and stand vibration cleanly below the snare fundamental (~165–220 Hz).',
    },
    bands: [
      { type: 'PEQ', freq: 185, gain: 2.5, q: 1.8 },
      { type: 'PEQ', freq: 520, gain: -3.5, q: 2.6 },
      { type: 'PEQ', freq: 3200, gain: 2.0, q: 1.5 },
      { type: 'HShv', freq: 7500, gain: -1.5, q: 0.8 },
    ],
    bandReasons: [
      'Adds authoritative chest "thwack" and body weight to thin live snares.',
      'Cuts boxy, tubby midrange shell ring so the decay sounds tight and controlled.',
      'Accentuates stick crack and snare presence across the room.',
      'Gently tames harsh hi-hat spill into the top snare mic (flip to +1.5 dB shelf only if bleed is minimal and no bottom mic is used).',
    ],
    comp: {
      settings: {
        on: true,
        mode: 'COMP',
        threshold: -15,
        ratio: 3.5,
        knee: 1,
        attack: 22,
        release: 85,
        makeup: 2.5,
      },
      reason:
        '22 ms attack lets the stick transient crack cleanly through the PA before controlling loud rimshots and fattening the body tail.',
    },
    gate: {
      settings: {
        on: true,
        mode: 'EXP3',
        threshold: -38,
        range: 14,
        attack: 0.5,
        hold: 60,
        release: 180,
      },
      reason:
        'A 1:3 expander with a modest 14 dB range ducks hi-hat wash between backbeats while keeping delicate ghost notes alive—far safer than a hard gate.',
    },
    problemFrequencies: [
      {
        freqLabel: '420–750 Hz',
        freqHz: 550,
        issue: 'Sustained metallic "ping" or dodgeball ring after every hit.',
        fix: 'Apply a surgical notch (Q 4.5–6.0, -5 dB) or place half a MoonGel near the rim.',
      },
      {
        freqLabel: '1.0–1.3 kHz',
        freqHz: 1100,
        issue: 'Papery, nasal midrange bark.',
        fix: 'Cut 2–3 dB at 1.1 kHz (Q 2.5).',
      },
      {
        freqLabel: '6–10 kHz',
        freqHz: 8000,
        issue: 'Sizzling hi-hat wash overpowering snare hits.',
        fix: 'Reposition top mic null toward hi-hat and rely on a phase-flipped bottom snare mic for crisp wire sizzle.',
      },
    ],
    micTips: [
      'Position an SM57 / e904 ~3 cm above the rim angled toward the center of the head with the back of the mic pointing directly at the hi-hat.',
      'When adding a bottom snare mic, ALWAYS invert polarity (Ø) on the bottom channel and set its HPF around 180 Hz.',
    ],
    keywords: ['snare', 'backbeat', 'sm57', 'rimshot', 'hi-hat bleed', 'ghost notes'],
  },
  {
    id: 'toms',
    instrument: 'Toms (Rack & Floor)',
    category: 'Drums',
    summary:
      'Thunderous, studio-tight live tom curve combining a deep low-mid scoop, articulate stick attack, and smooth gating to eliminate idle drum wash.',
    goldenRule:
      'Open tom mics sitting idle 95% of a song act like three muddy ambient mics—gate them smoothly and scoop the 350–500 Hz cardboard zone.',
    hpf: {
      on: true,
      freq: 70,
      reason:
        'Clears low stage rumble (tune around 80–95 Hz on 10"/12" rack toms, and lower to 50–60 Hz on 16" floor toms).',
    },
    bands: [
      { type: 'PEQ', freq: 105, gain: 2.5, q: 1.7 },
      { type: 'PEQ', freq: 420, gain: -6.0, q: 1.9 },
      { type: 'PEQ', freq: 4200, gain: 3.0, q: 1.6 },
      { type: 'HShv', freq: 9500, gain: -2.5, q: 0.7 },
    ],
    bandReasons: [
      'Reinforces warm drum fundamental weight (sweep ~125 Hz for high rack toms, ~75 Hz for floor toms).',
      'Deep cut removes hollow "plastic bucket / cardboard" mids so fills sound deep and clean.',
      'Highlights stick impact so fast fills articulate clearly through loud guitars.',
      'Reduces harsh crash/ride cymbal spill whenever a tom hit opens the gate.',
    ],
    comp: {
      settings: {
        on: true,
        mode: 'COMP',
        threshold: -16,
        ratio: 3.5,
        knee: 1,
        attack: 20,
        release: 110,
        makeup: 2,
      },
      reason:
        'Prevents sudden hard floor-tom hits from overloading PA subs while preserving stick snap via a 20 ms attack.',
    },
    gate: {
      settings: {
        on: true,
        mode: 'GATE',
        threshold: -34,
        range: 24,
        attack: 0.5,
        hold: 80,
        release: 280,
      },
      reason:
        'Keeps idle tom mics attenuated by 24 dB during grooves; 80 ms hold + 280 ms release lets each drum’s natural sustain ring smoothly without choking.',
    },
    problemFrequencies: [
      {
        freqLabel: '300–550 Hz',
        freqHz: 420,
        issue: 'Boxy, hollow bucket tone blurring fast fills.',
        fix: 'Cut 5–7 dB around 380–480 Hz (Q 1.8–2.2).',
      },
      {
        freqLabel: '140–220 Hz',
        freqHz: 180,
        issue: 'Sympathetic tom drone triggered whenever bass guitar plays that note.',
        fix: 'Ensure tom gates close reliably and tune bottom resonant head slightly higher than batter head.',
      },
    ],
    micTips: [
      'Clip-on cardioid mics (e604/e904, Beta 98) aimed 45° toward the head center keep stands off stage; rotate each mic so nearby cymbals sit in its rear null.',
    ],
    keywords: ['rack tom', 'floor tom', 'e604', 'e904', 'drum fills', 'gate'],
  },
  {
    id: 'overheads',
    instrument: 'Drum Overheads / Cymbals',
    category: 'Drums',
    summary:
      'Smooth, phase-coherent cymbal reinforcement that strips away muddy stage wash and tames harsh 3.5 kHz crash bite while preserving airy shimmer.',
    goldenRule:
      'In small and medium rooms, cymbals project acoustically off the stage—pull overhead faders down first, high-pass higher than in a studio, and tame 3–4 kHz crash clang.',
    hpf: {
      on: true,
      freq: 280,
      reason:
        'Focuses overheads on cymbals/air in live venues so low-mid drum spill does not smear close kick/snare/tom mics (lower to 90–120 Hz if overheads carry the whole kit).',
    },
    bands: [
      { type: 'PEQ', freq: 450, gain: -3.0, q: 1.8 },
      { type: 'PEQ', freq: 900, gain: -2.0, q: 2.2 },
      { type: 'PEQ', freq: 3600, gain: -2.5, q: 2.2 },
      { type: 'HShv', freq: 12000, gain: 2.0, q: 0.7 },
    ],
    bandReasons: [
      'Cleans up boxy stage-ceiling reflections and snare/tom midrange wash.',
      'Reduces thick, clanging brass "gong" body of heavy ride and crash cymbals.',
      'Softens piercing crash transients that cause listener fatigue at concert volume.',
      'Adds silky air and expensive top-end sheen well above the harshness zone.',
    ],
    comp: {
      settings: {
        on: false,
        mode: 'COMP',
        threshold: -18,
        ratio: 2,
        knee: 3,
        attack: 15,
        release: 150,
        makeup: 0,
      },
      reason:
        'Leave live overheads uncompressed in most venues—compressing overheads pulls up stage-monitor wash and room echo every time a crash decays.',
    },
    problemFrequencies: [
      {
        freqLabel: '350–600 Hz',
        freqHz: 450,
        issue: 'Swirling, phasey drum wash smearing close-mic punch.',
        fix: 'Raise HPF toward 300–350 Hz and cut 450 Hz by 3 dB.',
      },
      {
        freqLabel: '2.8–4.5 kHz',
        freqHz: 3600,
        issue: 'Painful crash-cymbal harshness competing directly with vocals.',
        fix: 'Cut 2–4 dB around 3.5 kHz (Q 2.2).',
      },
      {
        freqLabel: '7–9 kHz',
        freqHz: 8000,
        issue: 'Brittle sizzle from bright sheet-bronze cymbals.',
        fix: 'Apply a gentle -2 dB dip at 8 kHz and keep any shelf boost at 12 kHz+.',
      },
    ],
    micTips: [
      'Measure equal distance from the center of the snare drum to BOTH L and R overhead capsules (use an XLR cable as a string) so snare hits arrive in phase and stay centered.',
      'Use spaced A/B or X/Y small-diaphragm condensers with onboard pads (-10 dB) if head-amp headroom clips on big crashes.',
    ],
    keywords: ['cymbals', 'overheads', 'hi-hat', 'ride', 'crash', 'condenser', 'stereo'],
  },
];

/**
 * Fifteen core EQ & Dynamics engineering concepts with clear explanations,
 * sonic descriptions, live starting points, pitfalls, and interactive Lab demos.
 */
export const EQ_CONCEPTS: EqConcept[] = [
  {
    id: 'hpf',
    title: 'High Pass Filter (HPF / Low Cut)',
    group: 'EQ Bands & Filters',
    visualKind: 'hpf',
    summary: 'Rolls off frequencies below a chosen cutoff (12 dB/oct on M32 channels) while letting higher frequencies pass untouched.',
    whatItIs:
      'A dedicated filter at the start of the channel strip (20–400 Hz on the Midas M32) that attenuates everything below its cutoff frequency at 12 dB per octave.',
    whatItSoundsLike:
      'Cleans up stage rumble, air-conditioning hum, footfalls, and mic-handling thumps, instantly making the whole mix tighter and giving subwoofers more headroom.',
    typicalLiveSettings:
      'Engage on almost every channel except sub-synth/playback: Kick 30–35 Hz, Bass 35–40 Hz, Toms 60–90 Hz, Guitars/Keys 85–110 Hz, Snare 100–120 Hz, Vocals 100–140 Hz, Cymbal Overheads 250–350 Hz.',
    mistakeToAvoid:
      'Leaving HPF off on vocal and guitar mics (letting 40 Hz rumble eat PA headroom), or setting it so high that the instrument loses its natural fundamental warmth.',
    demo: {
      tab: 'lab',
      label: 'Demo HPF at 120 Hz',
      eqPreset: {
        hpfOn: true,
        hpfFreq: 120,
        selectedBand: 0,
        bands: [
          { type: 'LShv', freq: 120, gain: 0, q: 0.7 },
          { type: 'PEQ', freq: 400, gain: 0, q: 1.4 },
          { type: 'PEQ', freq: 2500, gain: 0, q: 1.4 },
          { type: 'HShv', freq: 10000, gain: 0, q: 0.7 },
        ],
      },
    },
  },
  {
    id: 'low-band',
    title: 'Low Frequency Band (20 – 250 Hz)',
    group: 'EQ Bands & Filters',
    visualKind: 'low-band',
    summary: 'Controls sub-bass weight (20–60 Hz) and warm bass fundamentals (60–250 Hz)—commonly set as a Low Shelf or parametric bell.',
    whatItIs:
      'Band 1 on the channel EQ, covering sub-bass punch and upper-bass warmth. Usually configured as a Low Shelf (LShv) for broad tilt or PEQ bell for targeted punch.',
    whatItSoundsLike:
      'Boosting adds chest thump, weight, and fullness; cutting tightens boomy proximity effect and prevents subwoofers from sounding sluggish or overwhelming.',
    typicalLiveSettings:
      'Kick +2 to +3 dB bell at 55–65 Hz; Bass +2 dB bell at 120–140 Hz; Vocals & Acoustic Guitar -2 to -3 dB Low Shelf at 150–180 Hz to tame proximity boom.',
    mistakeToAvoid:
      'Boosting 60 Hz on kick, bass, keys, AND floor toms simultaneously—low-end wavelengths sum rapidly into muddy room resonance and clip power amps.',
    demo: {
      tab: 'lab',
      label: 'Hear Low Band at 80 Hz',
      eqPreset: {
        hpfOn: true,
        hpfFreq: 32,
        selectedBand: 0,
        bands: [
          { type: 'PEQ', freq: 80, gain: 5, q: 1.4 },
          { type: 'PEQ', freq: 400, gain: 0, q: 1.4 },
          { type: 'PEQ', freq: 2500, gain: 0, q: 1.4 },
          { type: 'HShv', freq: 10000, gain: 0, q: 0.7 },
        ],
      },
    },
  },
  {
    id: 'low-mid-band',
    title: 'Low-Mid Band (250 – 800 Hz)',
    group: 'EQ Bands & Filters',
    visualKind: 'low-mid',
    summary: 'The body and warmth zone where nearly every instrument overlaps—and the primary source of live-mix mud and boxiness.',
    whatItIs:
      'Band 2 on the M32 EQ, spanning the lower midrange where acoustic shells, guitar bodies, piano chords, and vocal chest tones stack on top of one another.',
    whatItSoundsLike:
      'Balanced low-mids give organic body; excess 250–500 Hz sounds cloudy, muffled, or like singing inside a cardboard box; cutting here immediately unveils clarity.',
    typicalLiveSettings:
      'Subtractive workhorse: -2 to -4 dB (Q 1.8–2.5) around 320–450 Hz on vocals, keys, and guitars; deeper -5 to -6 dB cuts around 300–420 Hz on kick and toms.',
    mistakeToAvoid:
      'Scooping 350 Hz out of EVERY single channel out of habit—if you hollow out everything, the whole band sounds thin, clinical, and disconnected.',
    demo: {
      tab: 'lab',
      label: 'Cut 360 Hz Boxiness',
      eqPreset: {
        hpfOn: true,
        hpfFreq: 90,
        selectedBand: 1,
        bands: [
          { type: 'LShv', freq: 120, gain: 0, q: 0.7 },
          { type: 'PEQ', freq: 360, gain: -5, q: 2.0 },
          { type: 'PEQ', freq: 2500, gain: 0, q: 1.4 },
          { type: 'HShv', freq: 10000, gain: 0, q: 0.7 },
        ],
      },
    },
  },
  {
    id: 'high-mid-band',
    title: 'High-Mid Band (800 Hz – 5 kHz)',
    group: 'EQ Bands & Filters',
    visualKind: 'high-mid',
    summary: 'Where human hearing is most sensitive—governs speech intelligibility, percussive attack, nasal honk, and ear-fatiguing harshness.',
    whatItIs:
      'Band 3 on the M32 EQ, covering midrange bark (800 Hz–1.5 kHz) and upper-mid presence/attack (2–5 kHz)—exact Fletcher-Munson peak sensitivity of human ears.',
    whatItSoundsLike:
      '1 kHz excess sounds nasal/honky; 2.5–4 kHz brings vocal consonants, snare crack, and kick beater click right to the front, while too much sounds piercing and harsh.',
    typicalLiveSettings:
      '+1.5 to +3 dB (Q 1.4–1.8) at 2.8–3.5 kHz on kick beater, snare crack, or dull vocals; -2 dB dip around 2.5–3.5 kHz on loud electric guitars/cymbals to leave a vocal pocket.',
    mistakeToAvoid:
      'Boosting 3 kHz on every instrument so it "cuts through"—when everything is boosted at 3 kHz, nothing cuts through and the audience suffers ear fatigue within 15 minutes.',
    demo: {
      tab: 'lab',
      label: 'Hear 3 kHz Presence',
      eqPreset: {
        hpfOn: true,
        hpfFreq: 80,
        selectedBand: 2,
        bands: [
          { type: 'LShv', freq: 100, gain: 0, q: 0.7 },
          { type: 'PEQ', freq: 400, gain: 0, q: 1.4 },
          { type: 'PEQ', freq: 3000, gain: 4, q: 1.5 },
          { type: 'HShv', freq: 10000, gain: 0, q: 0.7 },
        ],
      },
    },
  },
  {
    id: 'high-band',
    title: 'High Frequency Band (5 – 20 kHz)',
    group: 'EQ Bands & Filters',
    visualKind: 'high-band',
    summary: 'Controls sibilance (5–8 kHz) and airy harmonic sparkle (10–16 kHz)—typically used as a High Shelf (HShv) or High Cut (HCut).',
    whatItIs:
      'Band 4 on the channel EQ, shaping top-end brilliance, breath air, and cymbal shimmer with a High Shelf, PEQ bell, or 12 dB/oct High Cut filter.',
    whatItSoundsLike:
      '5–8 kHz carries sharp "S" sibilance and brittle fizz; 10–14 kHz adds open, silky air and acoustic detail; High Cut tames distorted amp fizz and hiss.',
    typicalLiveSettings:
      '+1.5 to +2 dB High Shelf at 10–12 kHz on lead vocals, acoustic guitar, or overheads; HCut at 8–9 kHz on electric guitars; -2 dB HShv on kick/toms to reduce cymbal spill.',
    mistakeToAvoid:
      'Boosting a High Shelf on stage mics drenched in cymbal bleed—you end up amplifying harsh off-axis crash wash rather than vocal air.',
    demo: {
      tab: 'lab',
      label: 'Hear 10 kHz Air Shelf',
      eqPreset: {
        hpfOn: true,
        hpfFreq: 80,
        selectedBand: 3,
        bands: [
          { type: 'LShv', freq: 100, gain: 0, q: 0.7 },
          { type: 'PEQ', freq: 400, gain: 0, q: 1.4 },
          { type: 'PEQ', freq: 2500, gain: 0, q: 1.4 },
          { type: 'HShv', freq: 10000, gain: 4.5, q: 0.7 },
        ],
      },
    },
  },
  {
    id: 'frequency-selection',
    title: 'Frequency Selection (Hz / kHz)',
    group: 'EQ Parameters',
    visualKind: 'freq-selection',
    summary: 'Chooses WHERE on the 20 Hz – 20 kHz logarithmic spectrum an EQ band focuses its boost, cut, or shelf turnover.',
    whatItIs:
      'The center frequency (for bell filters) or corner/turnover frequency (for shelves and cut filters), spaced logarithmically because each musical octave doubles the Hz.',
    whatItSoundsLike:
      'Sweeping frequency moves the tonal focus smoothly from chest-shaking sub-bass (50 Hz) through warm body (200 Hz), boxy mids (400 Hz), nasal bark (1 kHz), bite (3 kHz), to air (12 kHz).',
    typicalLiveSettings:
      'Train your ear by naming the problem before touching the knob ("boxy" → look near 350–500 Hz; "nasal" → 900–1200 Hz; "harsh" → 2.8–4 kHz; "boomy" → 120–200 Hz).',
    mistakeToAvoid:
      '"Boost-and-sweep fishing" at +12 dB during a live show—any frequency boosted +12 dB with narrow Q sounds ugly and risks instant runaway feedback.',
    demo: {
      tab: 'lab',
      label: 'Sweep Frequency in EQ Lab',
      eqPreset: {
        hpfOn: false,
        hpfFreq: 80,
        selectedBand: 1,
        bands: [
          { type: 'LShv', freq: 100, gain: 0, q: 0.7 },
          { type: 'PEQ', freq: 650, gain: -4.5, q: 2.5 },
          { type: 'PEQ', freq: 2500, gain: 0, q: 1.4 },
          { type: 'HShv', freq: 10000, gain: 0, q: 0.7 },
        ],
      },
    },
  },
  {
    id: 'eq-gain',
    title: 'EQ Gain (±dB)',
    group: 'EQ Parameters',
    visualKind: 'gain',
    summary: 'Sets HOW MUCH to boost (+dB) or cut (-dB) at the selected frequency (-15 dB to +15 dB on Midas M32 channels).',
    whatItIs:
      'The amplitude change in decibels applied at the band’s frequency. At 0 dB a bell or shelf filter has zero effect; cut filters (LCut/HCut) have fixed 12 dB/oct slope instead of gain.',
    whatItSoundsLike:
      '±1.5 dB is a subtle polish; ±3 dB is a clearly audible tonal shift (halving or doubling acoustic power); ±6 dB+ is strong corrective surgery.',
    typicalLiveSettings:
      'Keep tonal boosts gentle (+1.5 to +3 dB) and use deeper cuts (-3 to -6 dB) to remove resonances. Periodically toggle EQ In/Out to verify your curve actually improved the source.',
    mistakeToAvoid:
      'Boosting all 4 bands at once instead of using the channel fader—if everything is +6 dB, you just added 6 dB of headroom-eating gain with phase smear.',
    demo: {
      tab: 'lab',
      label: 'Compare Cut vs Boost',
      eqPreset: {
        hpfOn: true,
        hpfFreq: 80,
        selectedBand: 1,
        bands: [
          { type: 'LShv', freq: 120, gain: -2, q: 0.8 },
          { type: 'PEQ', freq: 400, gain: -4, q: 2.2 },
          { type: 'PEQ', freq: 3000, gain: 2.5, q: 1.4 },
          { type: 'HShv', freq: 10000, gain: 2, q: 0.7 },
        ],
      },
    },
  },
  {
    id: 'q-factor',
    title: 'Q Factor (Bandwidth)',
    group: 'EQ Parameters',
    visualKind: 'q-factor',
    summary: 'Controls HOW WIDE or NARROW an EQ bell is (0.3 = broad ~3-octave musical slope; 10 = surgical ~0.14-octave feedback notch).',
    whatItIs:
      'Quality factor: center frequency divided by -3 dB bandwidth (Q = f0 / Δf). Higher Q means a narrower, sharper bell affecting fewer neighboring notes; lower Q shapes a wide octave span.',
    whatItSoundsLike:
      'Low Q (0.5–1.4) sounds natural, smooth, and musical; High Q (4.0–10.0) isolates a single ringing drum overtone or feedback whistle without thinning the surrounding tone.',
    typicalLiveSettings:
      'Rule of thumb: "Narrow for surgical cuts (Q 2.5–6.0), wide for musical boosts (Q 0.7–1.6)." Default M32 Q of 1.4 (~1 octave) is a balanced starting width.',
    mistakeToAvoid:
      'Boosting sharply with high Q (Q > 4)—narrow boosts ring like a resonant filter and turn any nearby room reflection into howling feedback.',
    demo: {
      tab: 'lab',
      label: 'Compare Narrow vs Wide Q',
      eqPreset: {
        hpfOn: false,
        hpfFreq: 80,
        selectedBand: 1,
        bands: [
          { type: 'PEQ', freq: 180, gain: 4.5, q: 0.6 },
          { type: 'PEQ', freq: 1000, gain: -8, q: 6.5 },
          { type: 'PEQ', freq: 3500, gain: 3, q: 1.2 },
          { type: 'HShv', freq: 10000, gain: 0, q: 0.7 },
        ],
      },
    },
  },
  {
    id: 'comp-threshold',
    title: 'Compressor Threshold',
    group: 'Compression',
    visualKind: 'comp-threshold',
    summary: 'The input level (dBFS) above which the compressor wakes up and begins turning loud peaks down.',
    whatItIs:
      'The trigger line (-60 to 0 dB on M32). Signals quieter than the threshold pass 1:1 untouched; signals crossing above threshold trigger gain reduction.',
    whatItSoundsLike:
      'Lowering threshold engages compression more often, tucking loud chorus belts or hard rimshots closer to average phrases so nothing jumps painfully out of the mix.',
    typicalLiveSettings:
      'There is no magic dB number because threshold depends on preamp gain! Adjust threshold while watching the Gain Reduction meter until loud phrases trigger 3–6 dB of GR.',
    mistakeToAvoid:
      'Copying a "-18 dB threshold" blindly without checking input gain—if preamp level is hot, -18 dB might slam 15 dB of constant gain reduction and trigger monitor feedback!',
    demo: { tab: 'dynamics', label: 'Adjust Threshold in Dynamics Lab', dynamicsFocus: 'comp' },
  },
  {
    id: 'comp-ratio',
    title: 'Compressor Ratio',
    group: 'Compression',
    visualKind: 'comp-ratio',
    summary: 'Determines HOW FIRMLY signals above the threshold are turned down (e.g. 4:1 means 4 dB over threshold becomes only 1 dB over at the output).',
    whatItIs:
      'The slope of the transfer curve above threshold. At 2:1 gentle dynamics remain; at 4:1 peaks are firmly controlled; at 10:1–100:1 the compressor acts as a peak limiter.',
    whatItSoundsLike:
      'Low ratios (2:1–3:1) sound natural and open; medium ratios (3.5:1–5:1) give dense, steady presence; high ratios (10:1+) hit a firm ceiling that stops sudden shouts dead.',
    typicalLiveSettings:
      'Keys/Acoustic 2.5:1 · Lead Vocals 3:1–4:1 · Kick/Snare/Bass 4:1 · Spoken-word safety limiter or in-ear monitor protection 10:1–20:1.',
    mistakeToAvoid:
      'Slamming vocals at 10:1 with a low threshold—it squashes all dynamic emotion out of the performance and raises the background stage noise floor.',
    demo: { tab: 'dynamics', label: 'Test Ratio Curve in Dynamics Lab', dynamicsFocus: 'comp' },
  },
  {
    id: 'comp-attack',
    title: 'Compressor Attack Time',
    group: 'Compression',
    visualKind: 'comp-attack',
    summary: 'How fast (in milliseconds) the compressor clamps down AFTER a signal crosses above the threshold.',
    whatItIs:
      'The onset speed of gain reduction (0–120 ms on M32). Slower attack times intentionally allow the first few milliseconds of a transient through before compressing the body.',
    whatItSoundsLike:
      'Fast attack (0–5 ms) pushes a source back in the mix by shaving off transients; medium/slow attack (15–30 ms) adds extra snap, punch, and consonant clarity!',
    typicalLiveSettings:
      'Peak limiting 0.5–2 ms · Vocals 10–15 ms (keeps lyrics crisp) · Acoustic/Bass 18–25 ms · Kick & Snare 20–30 ms (lets beater/stick crack punch through).',
    mistakeToAvoid:
      'Setting 0 ms ultra-fast attack on kick and snare drums—it kills all transient punch, leaving drums sounding flat, small, and lifeless in the room.',
    demo: { tab: 'dynamics', label: 'See Attack Shape on Snare Hits', dynamicsFocus: 'comp' },
  },
  {
    id: 'comp-release',
    title: 'Compressor Release Time',
    group: 'Compression',
    visualKind: 'comp-release',
    summary: 'How quickly (in milliseconds) gain reduction recovers back to 0 dB once the signal drops below threshold.',
    whatItIs:
      'The recovery time constant (5–4000 ms on M32) governing how smoothly the compressor lets go after taming a peak.',
    whatItSoundsLike:
      'Timed right, the meter breathes rhythmically with the song’s tempo; too fast causes audible "pumping" or low-frequency distortion; too slow keeps quiet notes squashed down.',
    typicalLiveSettings:
      'Drums 70–110 ms (recovers completely before the next hit) · Vocals & Bass 110–160 ms · Bus/Pad glue 200–350 ms.',
    mistakeToAvoid:
      'Leaving release >800 ms on fast drums—the first hit pushes gain down and the compressor never recovers in time, dulling every subsequent hit in a fill.',
    demo: { tab: 'dynamics', label: 'Watch Release Recovery Curve', dynamicsFocus: 'comp' },
  },
  {
    id: 'comp-knee',
    title: 'Compressor Knee (Hard vs Soft)',
    group: 'Compression',
    visualKind: 'comp-knee',
    summary: 'Controls how gradually compression transitions around the threshold (0 = crisp Hard Knee; 1–5 = progressive Soft Knee).',
    whatItIs:
      'Rounds the bend in the transfer curve around threshold (on M32, Knee 0..5 widens the transition zone up to ~25 dB) so ratio ramps in smoothly as level approaches threshold.',
    whatItSoundsLike:
      'Hard knee (0–1) has an assertive, punchy grab ideal for percussive drums; soft knee (2–4) makes compression virtually invisible on vocals, strings, and piano.',
    typicalLiveSettings:
      'Kick/Snare/Toms Knee 0–1 for crisp transient definition · Vocals/Bass/Acoustic Knee 2–3 · Keys/Strings/Mix Bus Knee 3–5.',
    mistakeToAvoid:
      'Using a hard 0 knee with a high ratio on dynamic ballads—listeners hear an abrupt ceiling engage whenever the singer leans into a note.',
    demo: { tab: 'dynamics', label: 'Visualize Soft vs Hard Knee', dynamicsFocus: 'comp' },
  },
  {
    id: 'comp-makeup',
    title: 'Makeup Gain',
    group: 'Compression',
    visualKind: 'comp-makeup',
    summary: 'Clean output gain (0 to +24 dB) added after compression to restore peak/average loudness lost during gain reduction.',
    whatItIs:
      'Because compression turns loud peaks down, overall channel level drops; Makeup Gain shifts the entire output curve upward so bypassed vs compressed loudness matches.',
    whatItSoundsLike:
      'Restores body and perceived intimacy so quieter syllables and sustain tails sit higher without peaks exceeding their original ceiling.',
    typicalLiveSettings:
      'Set roughly equal to half or two-thirds of your average peak gain reduction (e.g. if loud choruses compress 4–5 dB, add +2.5 to +3 dB of makeup gain).',
    mistakeToAvoid:
      'Cranking +10 dB of makeup gain on a stage mic sent post-compressor to floor wedges—every dB of makeup gain directly lowers your gain-before-feedback margin!',
    demo: { tab: 'dynamics', label: 'Try Makeup Gain Matching', dynamicsFocus: 'comp' },
  },
  {
    id: 'gate-threshold',
    title: 'Noise Gate Threshold (& Range)',
    group: 'Noise Gates',
    visualKind: 'gate-threshold',
    summary: 'The level a desired hit must exceed to OPEN the gate; anything quieter (like stage bleed) is turned down by the Range setting.',
    whatItIs:
      'Unlike a compressor (which acts ABOVE threshold), a gate attenuates signals BELOW threshold (-80 to 0 dB), opening with Attack, staying open for Hold, and closing over Release.',
    whatItSoundsLike:
      'Eliminates idle tom drone, kick sub-rumble, and stage wash between hits so the whole drum kit sounds dramatically tighter and cleaner.',
    typicalLiveSettings:
      'Have the drummer play soft-to-medium hits and set Threshold just below those hits. Keep Range modest (12–28 dB rather than full 60 dB) or use EXP2/EXP3 mode for natural decay.',
    mistakeToAvoid:
      'Setting gate threshold too high with a full 60 dB range on snare or vocals—ghost notes and quiet words get chopped off, creating distracting sputtering "chatter".',
    demo: { tab: 'dynamics', label: 'Test Gate & Hold on Drum Bleed', dynamicsFocus: 'gate' },
  },
];
