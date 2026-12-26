import {
  Cable,
  Drum,
  Guitar,
  Headphones,
  HelpCircle,
  Layers,
  MessageSquare,
  Mic,
  Mic2,
  Music,
  Network,
  Piano,
  Radio,
  Slash,
  SlidersHorizontal,
  Speaker,
  Users,
  type LucideIcon,
} from 'lucide-react';
import type { ScribbleColor, StageboxSourceType } from '@/lib/types';

/* ------------------------------------------------------------------ */
/* M32 Scribble-strip LCD color palette                                */
/* ------------------------------------------------------------------ */

export interface ScribbleStyle {
  label: string;
  /** Backlit LCD container style (always high-contrast hardware display) */
  lcdClass: string;
  /** Swatch button fill */
  swatchClass: string;
  /** Top accent bar on strip */
  barClass: string;
}

export const SCRIBBLE_STYLES: Record<ScribbleColor, ScribbleStyle> = {
  off: {
    label: 'Off',
    lcdClass: 'bg-[#071118] text-slate-300 border-slate-700/80',
    swatchClass: 'bg-slate-700 border-slate-500',
    barClass: 'bg-slate-600',
  },
  red: {
    label: 'Red',
    lcdClass: 'bg-[#3b0a10] text-red-200 border-red-500/70 shadow-[inset_0_0_14px_rgba(239,68,68,0.3)]',
    swatchClass: 'bg-red-500 border-red-300',
    barClass: 'bg-red-500',
  },
  green: {
    label: 'Green',
    lcdClass: 'bg-[#072e18] text-emerald-200 border-emerald-500/70 shadow-[inset_0_0_14px_rgba(34,197,94,0.3)]',
    swatchClass: 'bg-emerald-500 border-emerald-300',
    barClass: 'bg-emerald-500',
  },
  yellow: {
    label: 'Yellow',
    lcdClass: 'bg-[#362604] text-amber-200 border-amber-400/70 shadow-[inset_0_0_14px_rgba(245,158,11,0.3)]',
    swatchClass: 'bg-amber-400 border-amber-200',
    barClass: 'bg-amber-400',
  },
  blue: {
    label: 'Blue',
    lcdClass: 'bg-[#081d45] text-blue-200 border-blue-400/70 shadow-[inset_0_0_14px_rgba(59,130,246,0.35)]',
    swatchClass: 'bg-blue-500 border-blue-300',
    barClass: 'bg-blue-500',
  },
  magenta: {
    label: 'Magenta',
    lcdClass: 'bg-[#360933] text-fuchsia-200 border-fuchsia-400/70 shadow-[inset_0_0_14px_rgba(217,70,239,0.3)]',
    swatchClass: 'bg-fuchsia-500 border-fuchsia-300',
    barClass: 'bg-fuchsia-500',
  },
  cyan: {
    label: 'Cyan',
    lcdClass: 'bg-[#042c36] text-cyan-200 border-cyan-400/70 shadow-[inset_0_0_14px_rgba(34,211,238,0.35)]',
    swatchClass: 'bg-cyan-400 border-cyan-200',
    barClass: 'bg-cyan-400',
  },
  white: {
    label: 'White',
    lcdClass: 'bg-[#d8e3ee] text-slate-950 border-white/90 shadow-[inset_0_0_12px_rgba(255,255,255,0.5)]',
    swatchClass: 'bg-slate-100 border-slate-300',
    barClass: 'bg-slate-200',
  },
};

export const SCRIBBLE_COLOR_LIST: ScribbleColor[] = [
  'off',
  'red',
  'green',
  'yellow',
  'blue',
  'magenta',
  'cyan',
  'white',
];

/* ------------------------------------------------------------------ */
/* Stagebox Source Types + Smart Engineering Tips                      */
/* ------------------------------------------------------------------ */

export interface StageboxTypeMeta {
  type: StageboxSourceType;
  icon: LucideIcon;
  tip: string;
  phantomAdvice: 'off' | 'optional' | 'required' | 'caution';
  phantomNote: string;
  commonGear: string[];
}

export const STAGEBOX_SOURCE_TYPES: StageboxSourceType[] = [
  'Vocal mic (wired)',
  'Wireless mic',
  'Instrument mic',
  'Keyboard',
  'Acoustic guitar',
  'Electric guitar',
  'Bass',
  'Electronic drums',
  'Acoustic drum kit',
  'Playback music',
  'Talkback',
  'Ambient / audience mic',
  'Other',
  'Unassigned',
];

export const STAGEBOX_SOURCE_INFO: Record<StageboxSourceType, StageboxTypeMeta> = {
  'Vocal mic (wired)': {
    type: 'Vocal mic (wired)',
    icon: Mic,
    tip: 'Dynamic vocal mics (SM58, e935) offer strong rejection on loud stages (+48V OFF). Handheld condensers (Beta 87A, e965, KMS105) require +48V ON; engage HPF around 100–120 Hz.',
    phantomAdvice: 'optional',
    phantomNote: '+48V OFF for dynamic mics; ON for handheld condensers.',
    commonGear: ['Shure SM58', 'Sennheiser e935', 'Shure Beta 87A', 'SE V7'],
  },
  'Wireless mic': {
    type: 'Wireless mic',
    icon: Radio,
    tip: 'Patch receiver XLR out to stagebox/FOH. Verify receiver output switch (Mic vs Line level — Line needs ~0 to +10 dB gain, Mic needs ~25–32 dB). Keep +48V OFF unless receiver spec allows.',
    phantomAdvice: 'caution',
    phantomNote: 'Keep +48V OFF on wireless receivers to avoid DC issues on unbalanced/older outputs.',
    commonGear: ['Shure QLXD24/B58', 'Shure ULXD', 'Sennheiser EW-D', 'Shure SLXD'],
  },
  'Instrument mic': {
    type: 'Instrument mic',
    icon: Mic2,
    tip: 'Spot mic for brass, strings, percussion, or choir. Confirm whether dynamic (SM57/MD421, +48V OFF) or clip-on condenser (DPA 4099/Beta 98, +48V ON). Caution: never apply +48V to vintage passive ribbon mics.',
    phantomAdvice: 'optional',
    phantomNote: 'Check capsule type! Condensers need +48V; passive ribbons can be damaged by +48V.',
    commonGear: ['Shure SM57', 'Sennheiser MD421', 'DPA 4099', 'Rode NT5'],
  },
  Keyboard: {
    type: 'Keyboard',
    icon: Piano,
    tip: 'Run as a stereo pair (L/R) via 2× DI boxes (or stereo DI). Enable +48V on both channels if using active DIs; keep +48V OFF for passive DIs (e.g. Radial ProD2). Engage DI -15 dB pad if hot synth patches clip.',
    phantomAdvice: 'optional',
    phantomNote: '+48V required for active DIs (e.g. BSS AR-133, DI800); OFF for passive transformer DIs.',
    commonGear: ['Radial ProD2 (Passive)', 'BSS AR-133 (Active)', 'Behringer DI800', 'Radial J48'],
  },
  'Acoustic guitar': {
    type: 'Acoustic guitar',
    icon: Guitar,
    tip: 'Use an active DI (+48V ON) for passive pickups to preserve high-impedance sparkle, or passive DI for hot onboard preamps. Apply HPF around 90–110 Hz and watch 180–250 Hz body resonance.',
    phantomAdvice: 'required',
    phantomNote: 'Active DI boxes require +48V phantom power unless battery powered.',
    commonGear: ['Radial J48 (Active)', 'BSS AR-133', 'LR Baggs Venue DI', 'Radial ProDI'],
  },
  'Electric guitar': {
    type: 'Electric guitar',
    icon: Guitar,
    tip: 'Classic dynamic mic (SM57 / e906) placed halfway between dust cap and cone edge (+48V OFF), OR balanced XLR out from an amp modeller (Helix/Kemper/Quad Cortex — keep +48V OFF on modeller XLRs!).',
    phantomAdvice: 'off',
    phantomNote: 'Keep +48V OFF for dynamic cab mics and digital amp modellers.',
    commonGear: ['Shure SM57', 'Sennheiser e906', 'Line 6 Helix XLR', 'Kemper Profiler'],
  },
  Bass: {
    type: 'Bass',
    icon: Guitar,
    tip: 'Passive DI (+48V OFF) handles high-output active basses cleanly; active DI (+48V ON) suits vintage passive P/J basses. If blending DI + amp mic, check Polarity (Ø) for maximum low-end weight.',
    phantomAdvice: 'optional',
    phantomNote: 'Passive DI = +48V OFF; Active DI = +48V ON. Avoid +48V into amp XLR DI outs unless rated.',
    commonGear: ['Radial JDI / ProDI', 'Countryman Type 85', 'Aguilar Tone Hammer DI', 'SansAmp Bass Driver'],
  },
  'Electronic drums': {
    type: 'Electronic drums',
    icon: Drum,
    tip: 'Run module Main L/R line outs into 2× passive DI boxes (or separate Direct Outs for Kick/Snare + Stereo Kit). Watch module master volume so transients peak around -12 dBFS.',
    phantomAdvice: 'off',
    phantomNote: 'Use passive stereo DI (+48V OFF) to isolate drum brain ground hum.',
    commonGear: ['Roland TD-27 / TD-50 + ProD2', 'Yamaha DTX + Passive DI', 'SPD-SX Stereo DI'],
  },
  'Acoustic drum kit': {
    type: 'Acoustic drum kit',
    icon: Drum,
    tip: 'Dynamic mics on Kick (Beta 52A), Snare (SM57), and Toms (e604) keep +48V OFF; condenser Overheads / Hi-Hat (NT5, C214) require +48V ON. Check snare bottom polarity (Ø) and overhead equidistant spacing.',
    phantomAdvice: 'optional',
    phantomNote: 'Enable +48V ONLY on condenser overheads/hi-hat/kick-in boundary condenser (Beta 91A).',
    commonGear: ['Shure Beta 52A', 'Shure Beta 91A (+48V)', 'Shure SM57', 'Sennheiser e604', 'Rode NT5 (+48V)'],
  },
  'Playback music': {
    type: 'Playback music',
    icon: Music,
    tip: 'Patch laptop, phone, or audio interface through a transformer-isolated stereo DI (e.g. Radial ProAV2 / USB-Pro). NEVER plug +48V XLR-to-3.5mm cables directly into a headphone jack! Watch gain (0 to +10 dB).',
    phantomAdvice: 'caution',
    phantomNote: 'CAUTION: Never send +48V into unbalanced 3.5mm TRS adapters — can damage laptop/phone DACs!',
    commonGear: ['Radial ProAV2', 'Radial USB-Pro', ' Whirlwind pcDI', 'Dante / USB Card'],
  },
  Talkback: {
    type: 'Talkback',
    icon: MessageSquare,
    tip: 'Switched dynamic mic (SM58S) at FOH or Musical Director (MD) position. Crucial: UNASSIGN from Main Stereo LR bus so talkback only feeds stage monitors / IEM buses!',
    phantomAdvice: 'off',
    phantomNote: 'Switched dynamic mic — keep +48V OFF.',
    commonGear: ['Shure SM58S (Switched)', 'Sennheiser e835-S'],
  },
  'Ambient / audience mic': {
    type: 'Ambient / audience mic',
    icon: Users,
    tip: 'Small-diaphragm condensers at stage lip aimed toward audience/room (+48V ON). Essential for IEM mixes and livestream room feel — UNASSIGN from FOH Main LR to prevent feedback and comb filtering!',
    phantomAdvice: 'required',
    phantomNote: 'Condenser pair requires +48V ON; mute channel before plugging/unplugging.',
    commonGear: ['Rode NT5', 'Audio-Technica AT4053b', 'Sennheiser MKH 416'],
  },
  Other: {
    type: 'Other',
    icon: HelpCircle,
    tip: 'Confirm nominal output level (mic -50 dBu vs consumer -10 dBV vs pro line +4 dBu) and verify whether +48V is required or needs isolation before unmuting.',
    phantomAdvice: 'optional',
    phantomNote: 'Verify equipment spec before enabling +48V.',
    commonGear: ['Radial ProDI', 'Generic Line Source'],
  },
  Unassigned: {
    type: 'Unassigned',
    icon: Slash,
    tip: 'Spare stagebox socket. Best practice: keep unused inputs muted and +48V OFF so hot-plugging on stage cannot cause pops.',
    phantomAdvice: 'off',
    phantomNote: 'Keep +48V OFF on unpatched sockets.',
    commonGear: [],
  },
};

/* ------------------------------------------------------------------ */
/* Bus naming templates (16 Mix Buses)                                 */
/* ------------------------------------------------------------------ */

export interface BusTemplate {
  id: string;
  name: string;
  description: string;
  busNames: string[]; // 16
}

export const BUS_TEMPLATES: BusTemplate[] = [
  {
    id: 'worship',
    name: 'Worship / Live Band (M32 Standard)',
    description: 'Buses 1–6 Pre-fader monitors, 7–10 Stream & Zones, 11–12 Subgroups, 13–16 Internal FX 1–4.',
    busNames: [
      'Wedge 1 Lead',
      'Wedge 2 BVs',
      'Drum Fill',
      'Bass/Keys IEM',
      'Gtr IEM L',
      'Gtr IEM R',
      'Pastor Wedge',
      'Stream Mix L',
      'Stream Mix R',
      'Lobby / Foyer',
      'Drum Group L',
      'Drum Group R',
      'FX1 Lush Hall',
      'FX2 Vox Plate',
      'FX3 Tap Delay',
      'FX4 Doubler',
    ],
  },
  {
    id: 'concert',
    name: 'Concert / Festival (8 Monitors + 4 Subgroups + 4 FX)',
    description: '8 dedicated pre-fader monitor mixes, 2 stereo subgroups (Drums & Vocals), 4 post-fader FX sends.',
    busNames: [
      'Mon 1 Ctr Vox',
      'Mon 2 SL Vox',
      'Mon 3 SR Vox',
      'Mon 4 Keys',
      'Mon 5 Drum Sub',
      'Mon 6 Sidefill',
      'IEM 7 MD L',
      'IEM 8 MD R',
      'Subgrp Drums L',
      'Subgrp Drums R',
      'Subgrp Vox L',
      'Subgrp Vox R',
      'FX1 Hall Rev',
      'FX2 Snare Plt',
      'FX3 Slap/Tap',
      'FX4 Chorus',
    ],
  },
  {
    id: 'corporate',
    name: 'Corporate / Conference / Broadcast',
    description: 'Stage foldback, IFB/earpiece feeds, mix-minus for remote callers, record & overflow feeds.',
    busNames: [
      'Lectern Wedge',
      'Panel Wedge 1',
      'Panel Wedge 2',
      'Host IEM / IFB',
      'Zoom Mix-Minus',
      'Translator Feed',
      'Press Mult',
      'Record L',
      'Record R',
      'Green Room',
      'Ballroom B',
      'Aux Sub Feed',
      'FX1 Room Amb',
      'FX2 Speech Plt',
      'FX3 Delay',
      'FX4 Spare',
    ],
  },
];

export function suggestedBusRole(busNumber: number): { role: string; tap: string; tone: 'amber' | 'accent' | 'violet' | 'led' } {
  if (busNumber <= 8) {
    return { role: 'Stage Monitors (Wedges / IEMs)', tap: 'Pre-Fader (Post-EQ)', tone: 'amber' };
  }
  if (busNumber <= 12) {
    return { role: 'Extra IEMs / Subgroups / Stream', tap: 'Pre-Fader or Subgroup', tone: 'accent' };
  }
  return { role: `Internal FX Slot ${busNumber - 12} Send`, tap: 'Post-Fader (M32 Default)', tone: 'violet' };
}

/* ------------------------------------------------------------------ */
/* Outputs Architecture & Routing Reference                            */
/* ------------------------------------------------------------------ */

export type OutputTopicId =
  | 'main-lr'
  | 'mono-centre'
  | 'mix-buses'
  | 'monitors'
  | 'subwoofers'
  | 'matrices'
  | 'physical-patching';

export interface OutputGuideTopic {
  id: OutputTopicId;
  title: string;
  shortLabel: string;
  badge: string;
  icon: LucideIcon;
  purpose: string;
  whenToUse: string[];
  configSteps: string[];
  commonMistakes: string[];
}

export const OUTPUT_GUIDES: OutputGuideTopic[] = [
  {
    id: 'main-lr',
    title: 'Main L/R Stereo Master Bus',
    shortLabel: 'Main L/R',
    badge: 'Stereo Master · Factory XLR 15/16',
    icon: Speaker,
    purpose:
      'Primary stereo Front-of-House (FOH) mix bus feeding the left and right main PA hangs or powered tops. Every input channel defaults to "ST" (Main Stereo) assigned.',
    whenToUse: [
      'Main auditorium / venue PA left & right speaker arrays',
      'Feeding Matrix mixes (lobby, delay stacks, broadcast) as a finished balance reference',
      'Inserting master bus compression (Fairchild/Precision Limiter in FX 5–8) or room tuning 6-band PEQ / 31-band TruEQ',
    ],
    configSteps: [
      'Select a channel → HOME / MAIN tab → ensure "ST" (Stereo Bus) button is illuminated (unassign ST for Talkback and Audience Mics!).',
      'Select the MAIN LR master fader strip on the right → EQ tab to apply gentle system tonal shaping (keep cuts gentle; use a system DSP for heavy loudspeaker crossover/alignment).',
      'Verify physical output patching: ROUTING → OUT 1–16 → Output 15 = Main L (Post-Fader), Output 16 = Main R (Post-Fader).',
    ],
    commonMistakes: [
      'Leaving Talkback, click track, or stage ambient mics assigned to Main ST — sending MD cues out of the main PA!',
      'Driving Main LR into digital 0 dBFS clip instead of turning up power amps/system processor — aim for -18 to -6 dBFS nominal on the M32 meters.',
      'Boosting +10 dB at 40 Hz on the Main LR GEQ, eating amplifier headroom and risking woofer over-excursion.',
    ],
  },
  {
    id: 'mono-centre',
    title: 'Mono / Centre (M/C) Bus',
    shortLabel: 'Mono / Centre',
    badge: 'Dedicated M/C · Factory XLR 14',
    icon: Speaker,
    purpose:
      'Independent third master bus alongside Main L/R. Each channel has an individual M/C on/off switch and send level — ideal for a centre vocal cluster or Aux/Mono-Fed Subwoofers.',
    whenToUse: [
      'Aux-Fed / M-C Fed Subwoofers: route only low-frequency instruments (Kick, Bass, Keys, Tracks) to M/C',
      'True LCR speech reinforcement where lectern/pastor vocal feeds a centre flown speaker while music plays in L/R',
      'Mono sum fill when "M/C Depends on Main L/R" option is enabled in SETUP → CONFIG',
    ],
    configSteps: [
      'Open SETUP → CONFIG → enable "M/C Depends on Main L/R" so M/C follows Main LR fader (essential for M/C-fed subs!).',
      'Select Kick, Bass, Keys, or Synth channels → MAIN tab → turn ON "Mono" button and set M/C level near 0 dB.',
      'Select M/C master fader → apply a Low-Pass Filter (HCut on EQ Band 4 at ~90–100 Hz) if your subwoofers do not have an external DSP crossover.',
      'Patch ROUTING → OUT 1–16 → Output 14 = M/C (Post-Fader).',
    ],
    commonMistakes: [
      'Forgetting "M/C Depends on Main L/R" — pulling down the Main LR master fader at the end of a song while the subwoofers keep booming at full volume!',
      'Assigning vocal or lectern mics to an M/C subwoofer bus, putting stage footsteps and P-pops straight into the 18" subs.',
    ],
  },
  {
    id: 'mix-buses',
    title: 'Mix Buses 1–16 (Monitors, FX & Subgroups)',
    shortLabel: 'Buses 1–16',
    badge: '16 Flexible Buses · Odd/Even Linkable',
    icon: SlidersHorizontal,
    purpose:
      '16 auxiliary mix buses configurable in pairs for Pre-EQ, Pre-Fader (monitors), Post-Fader (FX sends), or Subgroup (fixed unity sum) operation.',
    whenToUse: [
      'Buses 1–8 (typical): Pre-Fader floor wedges and stereo linked IEM mixes',
      'Buses 9–12 (typical): Drum/Vocal stereo subgroups for parallel compression, or independent livestream bus mix',
      'Buses 13–16 (M32 factory default): Post-Fader sends hard-patched into Internal FX Rack Slots 1–4 (Reverb, Plate, Delay, Chorus)',
    ],
    configSteps: [
      'Check bus tap architecture in SETUP → CONFIG → Bus Pre-Configuration (e.g. 8 Pre + 4 Subgrp + 4 Post) or set per channel pair in SENDS tab.',
      'For Stereo IEMs or Stereo Subgroups, select an odd bus (e.g. Bus 5) → CONFIG → press LINK to pair Bus 5 & 6 with stereo pan follow.',
      'Use SENDS ON FADER: select target Bus master → press SENDS ON FADER (flashing) → push up input channel faders to dial that mix → press SENDS ON FADER again to return to FOH!',
    ],
    commonMistakes: [
      'Forgetting SENDS ON FADER is active and mixing the whole first song into the drummer’s wedge instead of FOH! (Always watch the flashing button.)',
      'Setting FX buses (13–16) to Pre-Fader — pulling a singer’s channel fader all the way down while their reverb echo keeps singing in the hall.',
      'Double-bussing a Subgroup: assigning Drums to a Drum Subgroup (assigned to Main LR) AND leaving individual drum channels assigned to Main LR, causing comb filtering or level jump.',
    ],
  },
  {
    id: 'monitors',
    title: 'Monitor Outputs: Floor Wedges vs In-Ear Monitors (IEMs)',
    shortLabel: 'Wedges vs IEMs',
    badge: 'Pre-Fader Stage Foldback',
    icon: Headphones,
    purpose:
      'Gives performers a stable, personalized stage balance completely independent of FOH fader rides.',
    whenToUse: [
      'Floor Wedges: Mono Pre-Fader buses; quick setup for acoustic acts, choirs, lecterns, or performers without IEM packs',
      'In-Ear Monitors (IEMs): Stereo linked Pre-Fader bus pairs (or Ultranet P16 personal mixers); dramatically lowers stage volume and eliminates wedge feedback',
    ],
    configSteps: [
      'Wedges: Use Pre-Fader (Post-EQ or Pre-EQ so FOH vocal boosts don’t trigger wedge feedback). Insert a 31-band GEQ (FX 5–8) or use the Bus 6-band PEQ + HPF (80–100 Hz) to notch 2–3 ring frequencies.',
      'Wedge placement: Place cardioid mics (SM58) directly in front (180° null); place supercardioid mics (Beta 58A/Beta 87A/e945) with wedges angled 120°–135° off-axis!',
      'IEMs: Link an odd/even Bus pair (e.g. Bus 1+2), set Pre-Fader, engage the Bus Compressor as a fast safety limiter (Ratio 10:1–∞:1, Attack 0–1 ms) to protect ears, and blend in stereo Ambient mics.',
    ],
    commonMistakes: [
      'Putting a floor wedge directly behind a supercardioid mic (Beta 58A has a rear sensitivity lobe right at 180°!).',
      'Hacking out 12+ bands on a monitor GEQ instead of lowering overall wedge gain or improving mic-to-wedge geometry.',
      'Sending dry mono IEM mixes with zero room ambience — performers pull one earpiece out, risking hearing fatigue due to binaural summation loss.',
    ],
  },
  {
    id: 'subwoofers',
    title: 'Subwoofer Routing: LR-Fed vs Aux / Mono-Fed Subs',
    shortLabel: 'Subwoofers',
    badge: 'Low-Frequency Management',
    icon: Speaker,
    purpose:
      'Delivers clean, punchy 30–95 Hz energy without muddying low-mids or amplifying stage rumble.',
    whenToUse: [
      'LR-Fed Crossover (Main LR → System DSP / Active Sub Thru): Fast, foolproof setup for small gigs, DJs, and portable PA stacks',
      'Aux-Fed / M-C Bus-Fed Subs: Live bands, churches, theatre & reverberant halls where keeping vocal/guitar/speech mics completely out of the subwoofers dramatically tightens the low end',
    ],
    configSteps: [
      'LR-Fed: Patch Main L/R to loudspeaker processor (or active sub L/R inputs → high-passed Thru to tops). Engage aggressive HPFs (100–130 Hz) on every non-bass channel!',
      'Aux/M-C Fed: Enable "M/C Depends on Main L/R" (or use a Post-Fader Bus/Matrix). Turn ON Mono (M/C) ONLY on Kick, Bass, Keys, Synth, and Playback tracks.',
      'Verify time/phase alignment at the crossover frequency (typically 80–100 Hz): play a bass track and flip sub polarity — whichever polarity produces MORE low-end punch at FOH is better aligned.',
    ],
    commonMistakes: [
      'Feeding subs from a Pre-Fader Aux bus — when you fade out playback tracks or lower the band DCA, the subwoofers keep thumping alone!',
      'Overlapping Tops full-range down to 45 Hz while Subs play up to 120 Hz, creating bloated, phase-cancelled 80–120 Hz mud.',
    ],
  },
  {
    id: 'matrices',
    title: 'Matrix 1–6 ("Mixes of Mixes")',
    shortLabel: 'Matrix 1–6',
    badge: '6 Zone & Broadcast Feeds',
    icon: Layers,
    purpose:
      '6 specialized output buses fed exclusively from Mix Buses 1–16, Main L/R, and Mono/Centre — allowing independent EQ, compression, level, and speaker delay per destination zone without upsetting FOH.',
    whenToUse: [
      'Delay towers / balcony fills (add output delay: ~2.9 ms per metre / ~0.89 ms per foot from main PA)',
      'Front fills / under-balcony speakers (blend Main L+R + extra Vocal Subgroup for front-row clarity)',
      'Foyer / Lobby / Cry room / Overflow hall (independent volume + gentle 3:1 compression)',
      'Livestream / Broadcast / Press feed (Main L/R + dedicated Audience Mic bus + broadcast brickwall limiter at -1 to -2 dBFS)',
    ],
    configSteps: [
      'Select Main LR (or a Subgroup/Ambient Bus) → HOME / SENDS tab → send to Matrix 1 (or stereo linked Matrix 1+2) at 0 dB.',
      'Flip to the MATRIX 1–6 fader layer on the right side of the M32 → select Matrix 1 → dial 6-band EQ (e.g. HPF for small ceiling lobby speakers) and Bus Comp.',
      'Patch ROUTING → OUT 1–16 (or Aux Out) → assign target socket to Matrix 1 (Post-Fader) and set Output Delay if feeding a delay speaker.',
    ],
    commonMistakes: [
      'Trying to send a single input channel directly into a Matrix — M32 channels cannot feed Matrices directly; route through a Mix Bus/Subgroup first!',
      'Forgetting acoustic delay time on delay speakers, causing slapback echo ("Haas effect" smears localization if not timed properly).',
    ],
  },
  {
    id: 'physical-patching',
    title: 'M32 Physical Output Patching (XLR, AES50, P16, Aux, USB)',
    shortLabel: 'Physical Patch',
    badge: 'Hardware Rear & Stagebox I/O',
    icon: Network,
    purpose:
      'Maps internal M32 buses (Main LR, M/C, Buses 1–16, Matrices 1–6, Direct Outs, Monitor) to physical connectors on the console and remote stageboxes.',
    whenToUse: [
      'Local XLR Outs 1–16: Amps/processors located near FOH (default: 1–8 = Bus 1–8, 14 = M/C, 15 = Main L, 16 = Main R)',
      'AES50-A / B (blocks of 8): Sending outputs down shielded Cat5e to DL16 (Outs 1–8) or DL32 (Outs 1–16) right on stage',
      'Ultranet (P16 1–16): Cat5 digital feed to P16-M personal monitor mixers or Turbosound iQ networked loudspeakers',
      'Aux Outs 1–6 (TRS + RCA) & DN32-LIVE Card (USB 32×32): Local recorders, IEM racks, press boxes, and multitrack DAW recording / Virtual Soundcheck',
    ],
    configSteps: [
      'Step 1 (Virtual Output Staging): ROUTING → OUT 1–16 → assign what each virtual slot Out 1..16 carries (e.g. Out 1–6 = Bus 1–6, Out 7–8 = Matrix 1–2, Out 14 = M/C, Out 15–16 = Main L/R).',
      'Step 2 (Send to Stagebox): ROUTING → AES50 → set AES50-A Outputs 1–8 = "Out 1–8" and Outputs 9–16 = "Out 9–16" (on a single DL16, sockets 1–8 output AES50-A 1–8 unless DL16 mode switch is set to Out 9–16!).',
      'Step 3 (Ultranet P16): ROUTING → P16 → assign P16 1–16 to Direct Outs of key channels/buses using "Pre-Fader" or "Post-EQ" tap so FOH fader moves don’t surprise musicians.',
      'Step 4 (Multitrack USB): ROUTING → CARD → assign AES50-A 1–32 (or Local 1–32) to Card Out 1–32 for raw 32-track DAW capture.',
    ],
    commonMistakes: [
      'Using unshielded UTP patch cable on AES50 — static buildup from stage carpet can cause loud sync dropouts! Always use shielded STP Cat5e with bonded EtherCON shells.',
      'Wondering why Main LR isn’t coming out of DL16 XLR 7 & 8: by default DL16 outputs 1–8 mirror Out 1–8 (Buses 1–8), while Main LR sits on Out 15–16! Either reassign Out 7–8 = Main L/R, or set AES50-A 1–8 = Out 9–16.',
      'Tapping Ultranet P16 channels "Post-Fader" — every FOH vocal ride messes up every musician’s personal P16 mixer!',
    ],
  },
];

/* ------------------------------------------------------------------ */
/* DCA vs Mute Group vs Subgroup Reference                             */
/* ------------------------------------------------------------------ */

export interface GroupComparisonRow {
  aspect: string;
  dca: string;
  muteGroup: string;
  subgroup: string;
}

export const GROUP_COMPARISON_ROWS: GroupComparisonRow[] = [
  {
    aspect: 'Does audio pass through it?',
    dca: 'No — pure remote gain calculation applied to member channel faders.',
    muteGroup: 'No — remote master mute switch toggling member channels.',
    subgroup: 'Yes — member channel audio signals are physically summed into a Mix Bus.',
  },
  {
    aspect: 'Group EQ / Bus Compression?',
    dca: 'No — cannot insert plugins, GEQ, or compressors on a DCA.',
    muteGroup: 'No — strictly On / Off mute control.',
    subgroup: 'Yes — apply 6-band EQ, parallel drum crush compression, or vocal glue comp.',
  },
  {
    aspect: 'Preserves relative channel balance?',
    dca: 'Yes — shifting DCA by -3 dB lowers every member by exactly 3 dB.',
    muteGroup: 'N/A (Mutes/unmutes while remembering individual channel mute states).',
    subgroup: 'Yes — master subgroup fader scales the summed stereo/mono group.',
  },
  {
    aspect: 'Effect on Post-Fader FX sends (Reverb/Delay)?',
    dca: 'Proportional! Lowering Vocal DCA also lowers post-fader FX sends, keeping wet/dry ratio intact.',
    muteGroup: 'Mutes channel completely (silences both Pre-Fader monitors and Post-Fader FX sends!).',
    subgroup: 'Caution: lowering Subgroup fader drops dry audio, leaving channel post-fader FX wet tails hanging!',
  },
  {
    aspect: 'Effect on Pre-Fader Stage Monitors?',
    dca: 'DCA Fader moves do NOT disturb Pre-Fader wedge/IEM mixes (Note: DCA Mute DOES mute post-fader audio while keeping pre-fader behavior configurable, whereas Hard Channel Mute kills wedges!).',
    muteGroup: 'Hard-mutes member channels — also silences stage monitors for those channels.',
    subgroup: 'None — Subgroup fader only affects FOH / Matrix routing.',
  },
  {
    aspect: 'Best live-sound use case',
    dca: 'Fast "spill-free" FOH mixing on 8 faders (Lead Vox, BVs, Drums, Band, Keys, Speech, FX, Tracks).',
    muteGroup: 'Instant scene transitions: kill Band between worship & sermon; kill FX during spoken announcements.',
    subgroup: 'Gluing acoustic drums or backing vocals together with shared bus compression & tonal EQ.',
  },
];

export const DCA_PRACTICAL_SCENARIOS = [
  {
    title: 'Worship Band Transition (Song → Sermon)',
    badge: 'Church Live Sound',
    summary:
      'Keep DCA 1 (Lead Vocals), DCA 2 (Band), DCA 3 (Drums), DCA 4 (Keys), DCA 6 (Pastor), DCA 7 (FX Returns) on the right-hand M32 bank. When the song ends: pull down DCA 7 (FX) or engage Mute Group 5 (FX) so the pastor never speaks through a 2.8s lush hall reverb, engage Mute Group 1 (Band) + Mute Group 2 (Praise Vocals) to silence idle stage bleed, and ride DCA 6 (Speech).',
  },
  {
    title: 'Concert FOH "Top-Down" Mixing',
    badge: 'Live Music',
    summary:
      'Once individual drums and guitars are balanced on layers 1–16 and 17–32, park your right hand on DCAs 1–8. Need the chorus vocals +2 dB over a dense guitar wall? Push Vocal DCA +1.5 dB and pull Band DCA -1 dB — all relative harmonies and wet reverb ratios stay locked together.',
  },
  {
    title: 'Corporate / Award Show Multi-Mic Panel',
    badge: 'Corporate & VIP',
    summary:
      'Assign Lectern to DCA 1, Panel Lavalier mics to DCA 2, Wireless Q&A Handhelds to DCA 3, and Walk-up Stings/Playback to DCA 4. Assign Q&A mics to Mute Group 3 so audience runners are dead silent until Q&A begins.',
  },
];

/* ------------------------------------------------------------------ */
/* Exported static search entries for global Command Palette           */
/* ------------------------------------------------------------------ */

export interface M32StaticSearchEntry {
  id: string;
  group: string;
  title: string;
  subtitle: string;
  keywords: string;
  to: string;
  icon: LucideIcon;
}

export const M32_SEARCH_ITEMS: M32StaticSearchEntry[] = [
  {
    id: 'm32-tab-channels',
    group: 'Midas M32 Guide',
    title: 'M32 Channels & Strip Processing (1–32)',
    subtitle: 'Preamp +48V, HPF, 4-band PEQ/VEQ, Gate, Compressor, Scribble Strips',
    keywords: 'phantom 48v gain polarity hpf eq gate compressor scribble strip fader channel',
    to: '/m32?tab=channels',
    icon: SlidersHorizontal,
  },
  {
    id: 'm32-tab-stagebox',
    group: 'Midas M32 Guide',
    title: 'DL16 Stagebox Patching (Inputs 1–16)',
    subtitle: 'AES50 stage inputs, DI & mic tips, phantom safety, push to channels',
    keywords: 'dl16 dl32 stagebox aes50 cat5e ethercon di box phantom patch inputs',
    to: '/m32?tab=stagebox',
    icon: Cable,
  },
  {
    id: 'm32-tab-outputs',
    group: 'Midas M32 Guide',
    title: 'M32 Outputs, Mix Buses, Monitors, Subs & Matrix',
    subtitle: 'Main LR, Mono/Centre, Aux-fed subs, Wedges vs IEM, Matrix 1–6, P16 Ultranet',
    keywords: 'outputs bus sends on fader wedge iem subwoofer aux fed matrix ultranet p16 xlr aes50',
    to: '/m32?tab=outputs',
    icon: Speaker,
  },
  {
    id: 'm32-tab-dca',
    group: 'Midas M32 Guide',
    title: 'M32 DCA Groups (1–8) & Mute Groups (1–6)',
    subtitle: 'Assignment matrix, live DCA simulator, DCA vs Mute Group vs Subgroup',
    keywords: 'dca vca mute group subgroup worship band matrix fader scaling',
    to: '/m32?tab=dca',
    icon: Layers,
  },
  {
    id: 'm32-tab-presets',
    group: 'Midas M32 Guide',
    title: 'M32 Channel Library Presets',
    subtitle: 'Vocal, Drum, Bass, Keys & Speech channel strip starting points',
    keywords: 'channel preset library recall save vocal kick bass eq',
    to: '/m32?tab=presets',
    icon: SlidersHorizontal,
  },
];
