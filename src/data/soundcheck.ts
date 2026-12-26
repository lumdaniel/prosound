import type { SoundcheckSession } from '@/lib/types';
import { uid } from '@/lib/utils';

export type SoundcheckIconName =
  | 'Boxes'
  | 'Cable'
  | 'Mic'
  | 'Server'
  | 'SlidersHorizontal'
  | 'Headphones'
  | 'Speaker'
  | 'AlertTriangle'
  | 'Sparkles'
  | 'Music'
  | 'ShieldCheck';

export interface SoundcheckTask {
  id: string;
  text: string;
  /** Practical "why / pro tip" detail for live sound engineers */
  tip: string;
}

export interface SoundcheckCategory {
  id: string;
  title: string;
  icon: SoundcheckIconName;
  summary: string;
  tasks: SoundcheckTask[];
}

export const SOUNDCHECK_CATEGORIES: SoundcheckCategory[] = [
  {
    id: 'equipment-inspection',
    title: 'Equipment inspection',
    icon: 'Boxes',
    summary: 'Power safety, mechanical rigging, console firmware/scene state, and RF battery readiness.',
    tasks: [
      {
        id: 'eq-power-ground',
        text: 'Verify FOH console, stageboxes, and backline share a clean, grounded AC power source',
        tip: 'Sharing the same technical earth prevents 50/60 Hz ground-loop hum between stage DIs/amps and the stagebox.',
      },
      {
        id: 'eq-rigging-stands',
        text: 'Inspect PA rigging pins, speaker tripod locking collars, and subwoofer stability',
        tip: 'Mechanical safety comes before audio—never rely on friction clamps alone without safety pins engaged.',
      },
      {
        id: 'eq-console-boot',
        text: 'Boot Midas M32, confirm 48 kHz sample-rate clock master, and verify fader bank calibration',
        tip: 'Ensure M32 clock is set to Internal (unless slaved externally) so AES50 stageboxes lock cleanly without clicks.',
      },
      {
        id: 'eq-wireless-batteries',
        text: 'Load fresh alkaline or fully charged lithium cells into all wireless mics and IEM packs',
        tip: 'Never trust partial battery bars from rehearsals—replace any cell showing below 85% runtime estimate.',
      },
      {
        id: 'eq-rf-scan',
        text: 'Run wireless receiver RF group/channel scan with transmitters powered off, then IR sync',
        tip: 'Scanning with local transmitters off detects local DTV/LED-wall interference before assigning clean frequencies.',
      },
      {
        id: 'eq-amp-airflow',
        text: 'Check amplifier and DSP rack ventilation clearance and confirm power amps are still muted/off',
        tip: 'Amps and powered PA cabinets always power ON last (and OFF first) to prevent console boot transients hitting drivers.',
      },
    ],
  },
  {
    id: 'cable-inspection',
    title: 'Cable inspection',
    icon: 'Cable',
    summary: 'AES50 shielded Cat5e integrity, XLR connectors, power separation, and trip-hazard dressing.',
    tasks: [
      {
        id: 'cb-aes50-shield',
        text: 'Confirm AES50 snake uses shielded Cat5e (STP) with grounded EtherCON shells clicked firmly home',
        tip: 'Unshielded UTP Cat5/6 allows ESD static discharge to drop AES50 sync or cause loud digital pops on M32/DL16.',
      },
      {
        id: 'cb-xlr-connectors',
        text: 'Inspect stage XLR connectors for bent pins, loose strain-relief boots, or crushed barrels',
        tip: 'One intermittent pin-2/pin-3 solder joint under a singer’s foot can drop 6 dB or pop +48V phantom loudly.',
      },
      {
        id: 'cb-power-separation',
        text: 'Route analog mic/DI runs away from AC mains & dimmer feeders (cross at 90° if unavoidable)',
        tip: 'Parallel runs alongside lighting dimmers or high-current AC induce electromagnetic hum into low-level mic lines.',
      },
      {
        id: 'cb-gaff-ramps',
        text: 'Neatly coil excess slack at mic stands (not stagebox) and gaff-tape or ramp all walkways',
        tip: 'Slack at the base of the stand lets you reposition mics fast during soundcheck without re-running the deck.',
      },
      {
        id: 'cb-di-jumpers',
        text: 'Test 1/4" TS instrument jumpers and 3.5mm/RCA playback breakouts at every DI box',
        tip: 'Unbalanced TS instrument cables are the #1 failure point on stage—keep tested spares beside the DI tray.',
      },
      {
        id: 'cb-spare-lines',
        text: 'Stage at least two spare tested 10 m XLR cables and a spare passive DI next to the stagebox',
        tip: 'Having pre-tested spares within arm’s reach cuts troubleshooting recovery during a live set under 20 seconds.',
      },
    ],
  },
  {
    id: 'microphone-testing',
    title: 'Microphone testing',
    icon: 'Mic',
    summary: 'Capsule verification, polar rejection alignment, stand clutches, and acoustic clearance.',
    tasks: [
      {
        id: 'mc-polar-null',
        text: 'Verify mic model & polar pattern per source—aim cardioid 180° null (or supercardioid 125° null) at wedges',
        tip: 'Placing a wedge dead behind a supercardioid (like Beta 58A) hits its rear lobe! Offset wedges ~55° off-axis instead.',
      },
      {
        id: 'mc-stands-clips',
        text: 'Tighten boom clutches, counterweight heavy condensers, and seat clips firmly',
        tip: 'Drooping overhead or vocal booms mid-show ruin gain-before-feedback and capsule phase relationships.',
      },
      {
        id: 'mc-grille-pop',
        text: 'Check vocal grilles, foam windscreens, and lectern pop filters for hygiene and secure fit',
        tip: 'A 2-finger gap or foam pop shield drastically reduces plosive low-end thumps on close-talked speech/vocals.',
      },
      {
        id: 'mc-line-tap',
        text: 'Perform spoken voice / gentle scratch check on every mic via PFL headphones (never blow into capsules)',
        tip: 'Blowing moisture and high pressure damages delicate condenser diaphragms and ribbon elements.',
      },
      {
        id: 'mc-drum-clearance',
        text: 'Check drum rim clips and snare/tom mic angles for drummer stick clearance and minimal cymbal bleed',
        tip: 'Aim the snare SM57 null toward the hi-hat so hi-hat wash doesn’t dominate snare compression.',
      },
      {
        id: 'mc-wireless-walk',
        text: 'Walk wireless handhelds and bodypacks across stage extremes watching RF A/B diversity bars',
        tip: 'Keep receiver paddles line-of-sight above head height and at least 1–2 m away from metal rack walls or Wi-Fi routers.',
      },
    ],
  },
  {
    id: 'stagebox-connection',
    title: 'Stagebox connection',
    icon: 'Server',
    summary: 'AES50 sync lock, M32 input/output block routing, +48V phantom safety, and patch labelling.',
    tasks: [
      {
        id: 'sb-sync-leds',
        text: 'Confirm solid green AES50 sync indicator on both M32 screen top-bar and DL16/DL32 front panel',
        tip: 'Flashing red/amber sync LEDs indicate cable length/shielding issues or mismatched stagebox mode switch.',
      },
      {
        id: 'sb-input-routing',
        text: 'Verify M32 Routing → Home (Inputs 1–32) matches physical AES50 A1–16 / A17–32 stagebox blocks',
        tip: 'Recalling an old venue scene can silently revert Input blocks from AES50-A back to Local 1–32.',
      },
      {
        id: 'sb-output-routing',
        text: 'Confirm Routing → Out 1–16 & AES50 Out blocks send Main LR (Out 15/16) and Monitor Buses (Out 1–8)',
        tip: 'Standard M32 convention puts Main L/R on Out 15 & 16 (DL16 Out 7 & 8) and Buses 1–6 on Out 1–6.',
      },
      {
        id: 'sb-phantom-power',
        text: 'With PA & wedges muted, engage +48V phantom ONLY on condensers and active DIs—wait 10 s to settle',
        tip: 'Never send +48V into unbalanced laptop headphone jacks or un-isolated ribbon mics without a phantom blocker.',
      },
      {
        id: 'sb-scribble-labels',
        text: 'Match physical stagebox port labels against M32 channel scribble strips and color codes',
        tip: 'Clear colour grouping (e.g. Yellow=Drums, Green=Gtr/Bass, Blue=Keys, Red=Vocals) prevents panic grabs during a show.',
      },
      {
        id: 'sb-headamp-lock',
        text: 'Confirm headamp preamp control (HA Gain Split off unless sharing stagebox with separate monitor desk)',
        tip: 'If HA Gain Split is accidentally left ON, turning the gain knob adjusts digital trim instead of the analog preamp!',
      },
    ],
  },
  {
    id: 'gain-staging',
    title: 'Gain staging',
    icon: 'SlidersHorizontal',
    summary: 'Preamp nominal -18 dBFS targets, channel HPF, multi-mic polarity, and clean mix-bus headroom.',
    tasks: [
      {
        id: 'gs-zero-strip',
        text: 'Pull channel faders down, flatten unintentional EQ boosts, and bypass gates before setting preamp gain',
        tip: 'An active gate or heavy compressor hides true input transients while you dial preamp gain.',
      },
      {
        id: 'gs-nominal-pfl',
        text: 'Solo/PFL each source at realistic loud playing level—set HA Gain for -18 dBFS average (peaks -12 to -6 dBFS)',
        tip: '-18 dBFS on M32 equals ~0 dBu analog sweet-spot, leaving 18 dB of clean transient headroom before 0 dBFS clip.',
      },
      {
        id: 'gs-hpf-engage',
        text: 'Engage Low-Cut (HPF) on non-sub sources (80–120 Hz vocals/speech/guitars, 180+ Hz overheads, 35 Hz kick/bass)',
        tip: 'Filtering unused sub-bass frees massive amplifier/subwoofer headroom and cleans up stage rumble immediately.',
      },
      {
        id: 'gs-polarity-check',
        text: 'Flip polarity (Ø) on paired mics (snare top/bottom, kick in/out, amp + DI) and keep the fuller low-end position',
        tip: 'Opposite-facing mics (like snare top & bottom) cancel low-mid punch unless one channel is polarity-inverted.',
      },
      {
        id: 'gs-dynamics-trim',
        text: 'Set compressor thresholds so gain reduction engages smoothly on peaks (2–4 dB GR starting point)',
        tip: 'Avoid heavy makeup gain before monitor check—makeup gain raises the noise floor and decreases feedback margin!',
      },
      {
        id: 'gs-bus-headroom',
        text: 'Check Main LR fader near 0 dB unity with channel faders living around -10 to +3 dB in the high-resolution zone',
        tip: 'Console faders have finest dB resolution near the 0 dB mark; creeping faders at -35 dB means preamp/amp trim is off.',
      },
    ],
  },
  {
    id: 'monitor-testing',
    title: 'Monitor testing',
    icon: 'Headphones',
    summary: 'Pre-fader bus verification, talkback communication, wedge/IEM checks, and click isolation.',
    tasks: [
      {
        id: 'mn-prefader-cfg',
        text: 'Verify stage monitor Buses are configured Pre-Fader (Pre-EQ or Post-EQ per preference) and stereo-linked for IEMs',
        tip: 'Post-fader monitor sends cause a singer’s wedge level to jump every time you ride their FOH fader!',
      },
      {
        id: 'mn-individual-verify',
        text: 'Send talkback or test signal to each monitor bus one by one to verify physical wedge/pack numbering',
        tip: 'Catching swapped Wedge 1 / Wedge 2 XLRs before musicians walk on stage saves 10 minutes of confusion.',
      },
      {
        id: 'mn-talkback-route',
        text: 'Confirm FOH talkback mic clearly reaches all wedges and IEM mixes (dimmed or latching talk button)',
        tip: 'Calm, clear FOH talkback through wedges/ears beats shouting across a 25 m room during soundcheck.',
      },
      {
        id: 'mn-iem-limiters',
        text: 'Verify brickwall limiting is active on all IEM wireless transmitter packs and Bus compressors',
        tip: 'IEM drivers sit millimetres from eardrums—hardware pack limiters protect musicians from accidental cable pops.',
      },
      {
        id: 'mn-foundational-mix',
        text: 'Use Sends-on-Fader to dial each performer’s core references (own vocal/instrument + timing/pitch anchor)',
        tip: 'Less is more in wedges: every extra channel added to a floor monitor dilutes clarity and raises stage wash.',
      },
      {
        id: 'mn-click-isolation',
        text: 'Double-check Click, Guide cues, and MD Talkback have Main LR Stereo Bus toggled OFF',
        tip: 'Select the Click channel on M32 and look directly at the Main Bus "Mono / Stereo" LED—Stereo MUST be unlit.',
      },
    ],
  },
  {
    id: 'main-pa-testing',
    title: 'Main PA testing',
    icon: 'Speaker',
    summary: 'Safe power-up order, L/R spatial routing, sub/top crossover coherence, and room walk-through.',
    tasks: [
      {
        id: 'pa-power-sequence',
        text: 'Power on system processor and PA amplifiers/active cabinets LAST with Main LR fader down',
        tip: 'Powering amps last guarantees upstream gear has finished DC stabilization and mute relays have released.',
      },
      {
        id: 'pa-lr-polarity',
        text: 'Play mono voice / pink noise panned Left, Right, then Center—verify phantom center image & polarity coherence',
        tip: 'If centered mono voice sounds hollow, wide, or shiftless between L & R, one PA side has a pin-2/3 polarity flip.',
      },
      {
        id: 'pa-sub-alignment',
        text: 'Verify subwoofer feed, crossover region (80–100 Hz), and punch coherence with Main tops',
        tip: 'Mute/unmute subs on a kick-heavy reference track: low-bass punch should add weight without cancelling 90 Hz impact.',
      },
      {
        id: 'pa-fills-delays',
        text: 'Check front-fills and under-balcony/rear delay speakers for level balance and delay alignment (~2.9 ms/m)',
        tip: 'Add +5 to 10 ms Haas precedence offset beyond geometric distance so listeners still localize sound to the stage.',
      },
      {
        id: 'pa-room-walk',
        text: 'Walk front row, FOH position, side walls, and rear seats listening to a familiar reference track',
        tip: 'Notice room modal build-ups (often 120–280 Hz) and slapback reflections; apply gentle Matrix/LR PEQ cuts—adjust by ear.',
      },
      {
        id: 'pa-headroom-check',
        text: 'Bring system briefly to expected peak show SPL to confirm clean limiting margin and zero cabinet rattles',
        tip: 'Discovering a rattling stage truss or amp clip LED during quiet room tuning beats discovering it on song 1.',
      },
    ],
  },
  {
    id: 'feedback-checks',
    title: 'Feedback checks',
    icon: 'AlertTriangle',
    summary: 'Physical mic/speaker positioning first, controlled wedge ringing out, and surgical GEQ/PEQ notching.',
    tasks: [
      {
        id: 'fb-positioning-first',
        text: 'Optimize physical placement FIRST: keep vocal mics behind Main PA plane and align polar null to floor wedges',
        tip: 'Moving a mic 30 cm closer to the source or rotating a wedge 20° into the polar null beats 12 dB of destructive EQ!',
      },
      {
        id: 'fb-safety-prep',
        text: 'Warn stage crew before ringing out monitors and keep one finger resting directly on the Bus master fader',
        tip: 'Never walk onto stage with a live hot wedge unattended—have an A2 hold the mic or use M32 Mix iPad app safely.',
      },
      {
        id: 'fb-slow-push',
        text: 'Slowly raise monitor Bus master +3 to +6 dB past target show level until the first resonant pitch barely rings',
        tip: 'You want a gentle, controllable hum/whistle onset—never slam a bus into runaway squeal that risks HF compression drivers.',
      },
      {
        id: 'fb-surgical-notch',
        text: 'Identify the ringing frequency (by ear or M32 RTA overlay) and cut -3 to -6 dB with narrow PEQ (Q 4–8) or GEQ band',
        tip: 'Prefer Bus 6-band PEQ for surgical high-Q notches; wide 1/3-octave GEQ cuts scoop too much musical vocal intelligibility.',
      },
      {
        id: 'fb-proximity-modes',
        text: 'Stand at the mic in realistic singing posture (and check slight hand-cup) to catch secondary ring frequencies',
        tip: 'A performer’s chest/head reflection changes the acoustic path above 2 kHz compared to an empty mic stand.',
      },
      {
        id: 'fb-notch-limit',
        text: 'Stop after 3–4 targeted notches—if 6+ frequencies take off simultaneously, you have reached the room acoustic ceiling',
        tip: 'Hacking out 10 GEQ sliders simply lowers overall volume while making the vocal sound hollow and phasey—pull the master back 3 dB instead.',
      },
      {
        id: 'fb-restore-margin',
        text: 'Return Bus master back down to 0 dB unity show mark, locking in a reliable ~6 dB gain-before-feedback safety cushion',
        tip: 'Also walk wireless speech lavaliers downstage toward Main PA to mark a physical "do not cross" spike line if needed.',
      },
    ],
  },
  {
    id: 'effects-testing',
    title: 'Effects testing',
    icon: 'Sparkles',
    summary: 'M32 FX 1–4 post-fader sends, room-matched decay times, return EQ filtering, tap tempo, and speech FX mute.',
    tasks: [
      {
        id: 'fx-postfader-sends',
        text: 'Confirm Buses 13–16 feeding FX Engines 1–4 are Post-Fader and FX Returns are unassigned from FX send buses',
        tip: 'Routing an FX Return back into its own FX Send bus creates an instant runaway regeneration feedback loop!',
      },
      {
        id: 'fx-decay-room',
        text: 'Audition vocal Plate/Hall reverb decay time (1.2–2.2 s starting point) against actual room acoustics',
        tip: 'In already reverberant sanctuaries or gymnasiums, use shorter pre-delayed plate or slap delay instead of long lush halls.',
      },
      {
        id: 'fx-return-eq',
        text: 'Apply HPF (~150–250 Hz) and high-shelf roll-off (~6–8 kHz) on stereo FX Return channels ("Abbey Road" trick)',
        tip: 'Rolling off lows and sibilant highs on reverb returns keeps the tail warm without muddying bass or exaggerating "S" splash.',
      },
      {
        id: 'fx-tap-tempo',
        text: 'Verify user-assignable Tap Tempo button is mapped to Delay time parameter on M32 Assign section',
        tip: 'Quarter-note or dotted-eighth delay throws tucked -12 dB under a vocal add depth without cluttering fast lyrics.',
      },
      {
        id: 'fx-mute-group',
        text: 'Test dedicated FX Mute Group button—confirm spoken announcements are 100% dry when engaged',
        tip: 'Nothing sounds more amateur than a singer saying "Thank you, goodnight!" drenched in a 3-second stadium canyon reverb.',
      },
    ],
  },
  {
    id: 'playback-testing',
    title: 'Playback testing',
    icon: 'Music',
    summary: 'Walk-in BGM, show stings/VTR cues, OS notification safety, stereo/mono checks, and backup playback.',
    tasks: [
      {
        id: 'pb-device-prep',
        text: 'Enable Airplane Mode / Do Not Disturb, disable screen sleep, and defeat OS EQ/enhancers on playback devices',
        tip: 'A 110 dB calendar chime or incoming text alert blasting over FOH mid-ceremony is every engineer’s avoidable nightmare.',
      },
      {
        id: 'pb-di-staging',
        text: 'Run unbalanced laptop/tablet audio through an isolated stereo DI or M32 Aux TRS inputs—check ground lift switch',
        tip: 'Engage the DI Ground Lift if switching the laptop charger on introduces switching-power-supply buzz.',
      },
      {
        id: 'pb-cue-loudness',
        text: 'Audition walk-in playlist, walk-up stings, and video roll-ins to match loudness transitions with live mics',
        tip: 'Mastered commercial MP3/WAV tracks sit near -8 LUFS while unmastered video clips may sit at -24 LUFS—pre-trim channel gains!',
      },
      {
        id: 'pb-mono-compat',
        text: 'Check stereo playback sum in mono if feeding mono lobby, delay, or broadcast matrices',
        tip: 'Out-of-phase stereo widener effects or half-inserted 3.5mm TRS plugs cancel center vocals completely when summed to mono.',
      },
      {
        id: 'pb-backup-usb',
        text: 'Insert FAT32 USB flash drive into M32 top-panel USB Recorder with 48 kHz WAV backup walk-in music ready',
        tip: 'M32 plays uncompressed 16/24-bit WAV matching console sample rate (48 kHz)—having an onboard backup saves crashed laptops.',
      },
    ],
  },
  {
    id: 'final-system-check',
    title: 'Final system check',
    icon: 'ShieldCheck',
    summary: 'Scene backup, DCA/Mute Group layout, pre-doors mute state, recording start, and showtime readiness.',
    tasks: [
      {
        id: 'fn-save-scene',
        text: 'Save verified Soundcheck baseline Scene in M32 Show Control AND export backup copy to USB flash drive',
        tip: 'Save "00 Soundcheck Baseline" separately from live show tweaks so you always have a known-good fallback point.',
      },
      {
        id: 'fn-dca-mutes',
        text: 'Verify DCA 1–8 spills and Mute Groups 1–6 (Band, Vocals, Speech, Playback, FX) operate expected channels',
        tip: 'Test each Mute Group visually before doors so no critical Pastor/Host emergency mic is accidentally trapped in Band Mute.',
      },
      {
        id: 'fn-doors-state',
        text: 'Engage live stage Mute Groups, bring up walk-in BGM at welcoming conversational level, keep host mic ready',
        tip: 'Unattended live drum/vocal mics during audience doors pick up stage chatter and risk bumps as crew clear cases.',
      },
      {
        id: 'fn-rf-tx-switches',
        text: 'Final glance at wireless receiver RF + Battery bars and confirm stage-ready handhelds are labeled & staged',
        tip: 'Tape over recessed power/mute switches if amateur presenters tend to nervously flick switches mid-speech.',
      },
      {
        id: 'fn-record-stream',
        text: 'Confirm livestream / broadcast Matrix audio meters are healthy and press Record on M32 USB / multi-track DAW',
        tip: 'Leave -12 to -6 dBFS peak headroom on 2-track recordings so applause or dynamic crescendos never digitally clip.',
      },
      {
        id: 'fn-foh-desk',
        text: 'Clear FOH console surface, verify gooseneck lamp / cue sheet / running order, and switch Sends-on-Fader OFF!',
        tip: 'Leaving Sends-on-Fader flashing at show start is the classic digital-console trap—always confirm Main LR fader layer active!',
      },
    ],
  },
];

export interface FlatSoundcheckTask extends SoundcheckTask {
  categoryId: string;
  categoryTitle: string;
  globalIndex: number;
}

export const ALL_SOUNDCHECK_TASKS: FlatSoundcheckTask[] = (() => {
  const list: FlatSoundcheckTask[] = [];
  let idx = 0;
  for (const cat of SOUNDCHECK_CATEGORIES) {
    for (const task of cat.tasks) {
      list.push({
        ...task,
        categoryId: cat.id,
        categoryTitle: cat.title,
        globalIndex: idx++,
      });
    }
  }
  return list;
})();

export interface CategoryProgress {
  total: number;
  completed: number;
  percentage: number;
  isComplete: boolean;
}

export interface SoundcheckProgress {
  totalTasks: number;
  completedTasks: number;
  percentage: number;
  isComplete: boolean;
  completedCategories: number;
  totalCategories: number;
  byCategory: Record<string, CategoryProgress>;
}

/** Factory for a fresh SoundcheckSession ready to save via `repo.soundchecks.save`. */
export function newSoundcheckSession(partial: Partial<SoundcheckSession> = {}): SoundcheckSession {
  const now = Date.now();
  return {
    id: uid('sc'),
    name: 'New Soundcheck Session',
    eventId: null,
    completed: {},
    taskNotes: {},
    notes: '',
    createdAt: now,
    updatedAt: now,
    ...partial,
  };
}

/** Pure progress calculator across all categories and tasks. */
export function calculateSoundcheckProgress(
  completed: Record<string, boolean>,
  categories: SoundcheckCategory[] = SOUNDCHECK_CATEGORIES,
): SoundcheckProgress {
  let totalTasks = 0;
  let completedTasks = 0;
  let completedCategories = 0;
  const byCategory: Record<string, CategoryProgress> = {};

  for (const cat of categories) {
    const catTotal = cat.tasks.length;
    let catDone = 0;
    for (const t of cat.tasks) {
      if (completed[t.id]) catDone++;
    }
    const pct = catTotal === 0 ? 100 : Math.round((catDone / catTotal) * 100);
    const catComplete = catTotal > 0 && catDone === catTotal;
    if (catComplete) completedCategories++;
    byCategory[cat.id] = {
      total: catTotal,
      completed: catDone,
      percentage: pct,
      isComplete: catComplete,
    };
    totalTasks += catTotal;
    completedTasks += catDone;
  }

  const percentage = totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);
  return {
    totalTasks,
    completedTasks,
    percentage,
    isComplete: totalTasks > 0 && completedTasks === totalTasks,
    completedCategories,
    totalCategories: categories.length,
    byCategory,
  };
}

/**
 * Returns the next incomplete task in checklist order.
 * If `afterTaskId` is given, searches forward from that task first, then wraps around to the beginning.
 */
export function getNextIncompleteTask(
  completed: Record<string, boolean>,
  afterTaskId?: string | null,
  categories: SoundcheckCategory[] = SOUNDCHECK_CATEGORIES,
): {
  task: SoundcheckTask;
  category: SoundcheckCategory;
  globalIndex: number;
  remainingCount: number;
} | null {
  const flat: { task: SoundcheckTask; category: SoundcheckCategory; globalIndex: number }[] = [];
  let idx = 0;
  for (const category of categories) {
    for (const task of category.tasks) {
      flat.push({ task, category, globalIndex: idx++ });
    }
  }

  const incomplete = flat.filter((x) => !completed[x.task.id]);
  if (incomplete.length === 0) return null;

  if (!afterTaskId) {
    return { ...incomplete[0], remainingCount: incomplete.length };
  }

  const afterIdx = flat.findIndex((x) => x.task.id === afterTaskId);
  if (afterIdx === -1) {
    return { ...incomplete[0], remainingCount: incomplete.length };
  }

  const forward = incomplete.find((x) => x.globalIndex > afterIdx);
  const chosen = forward ?? incomplete[0];
  return { ...chosen, remainingCount: incomplete.length };
}

/** Pure helper to mark every task in a category complete (or incomplete). */
export function setCategoryCompleted(
  completed: Record<string, boolean>,
  categoryId: string,
  done: boolean,
  categories: SoundcheckCategory[] = SOUNDCHECK_CATEGORIES,
): Record<string, boolean> {
  const cat = categories.find((c) => c.id === categoryId);
  if (!cat) return completed;
  const next = { ...completed };
  for (const t of cat.tasks) {
    if (done) next[t.id] = true;
    else delete next[t.id];
  }
  return next;
}
