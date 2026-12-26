import type { HeroImage } from '@/components/ui';
import { newEvent } from '@/lib/defaults';
import {
  EVENT_TYPES,
  type ChecklistItem,
  type EquipmentLine,
  type EventProject,
  type EventType,
  type OutputLine,
} from '@/lib/types';
import { daysUntil, todayISO, uid } from '@/lib/utils';

export type EventTypeIconName =
  | 'Church'
  | 'Music2'
  | 'GraduationCap'
  | 'Theater'
  | 'Mic2'
  | 'Briefcase'
  | 'Trophy'
  | 'Guitar';

export type EventTone = 'accent' | 'amber' | 'led' | 'violet' | 'danger';

export interface EventTemplate {
  type: EventType;
  shortLabel: string;
  summary: string;
  heroImage: HeroImage;
  iconName: EventTypeIconName;
  tone: EventTone;
  /** Tailwind color classes for type badges/accents (works in dark & light themes) */
  colorClass: string;
  dotClass: string;
  checklist: string[];
  equipment: { name: string; quantity: number; notes: string }[];
  outputs: { output: string; destination: string; notes: string }[];
  monitorRequirements: string;
  soundcheckNotes: string;
}

export const EVENT_TEMPLATES: Record<EventType, EventTemplate> = {
  'Church service': {
    type: 'Church service',
    shortLabel: 'Service',
    summary: 'Spoken-word intelligibility, lectern + wireless pastor mic, light accompaniment, and livestream/hearing-loop feeds.',
    heroImage: 'worship',
    iconName: 'Church',
    tone: 'accent',
    colorClass: 'border-cyan-500/40 bg-cyan-500/10 text-cyan-600 dark:text-cyan-300',
    dotClass: 'bg-cyan-400',
    checklist: [
      'Install fresh/charged batteries in pastor lavalier & handheld wireless transmitters',
      'Ring out pulpit gooseneck & pastor wireless mic with +6 dB headroom margin',
      'Engage HPF at 100–120 Hz on all speech microphones',
      'Verify zero reverb/FX sends routed on sermon and scripture reader channels',
      'Check walk-in music & presentation video DI audio playback levels',
      'Verify livestream / recording Matrix feed loudness and mono sum balance',
      'Confirm order of service and mic handoffs with service leader',
    ],
    equipment: [
      { name: 'Midas M32 Live', quantity: 1, notes: 'FOH digital console – recall spoken-word service scene' },
      { name: 'Midas DL16 Stagebox', quantity: 1, notes: 'Stage left via shielded Cat5e AES50' },
      { name: 'Cardioid gooseneck lectern mic', quantity: 1, notes: 'Pulpit primary speech mic (+48V)' },
      { name: 'Wireless lavalier / headworn system', quantity: 1, notes: 'Pastor primary hands-free mic' },
      { name: 'Wireless handheld system', quantity: 2, notes: 'Host / announcements + hot spare at pulpit' },
      { name: 'Stereo active DI box', quantity: 1, notes: 'Presentation PC & walk-in music' },
      { name: 'Main PA tops', quantity: 2, notes: 'Sanctuary L/R coverage' },
      { name: 'Floor wedge 12"', quantity: 2, notes: 'Platform accompaniment foldback' },
    ],
    outputs: [
      { output: 'Main LR', destination: 'Sanctuary Main PA L/R', notes: 'System processor handles crossover & limiting' },
      { output: 'Bus 1', destination: 'Platform / pulpit monitor wedge', notes: 'Pre-fader – keep pastor lavalier OUT of wedge' },
      { output: 'Bus 2', destination: 'Keys / acoustic monitor wedge', notes: 'Pre-fader' },
      { output: 'Matrix 1', destination: 'Livestream / broadcast stereo feed', notes: 'Fed from LR + ambient room mics' },
      { output: 'Matrix 2', destination: 'Lobby & cry-room fill speakers', notes: 'Mono sum, -6 dB pad' },
      { output: 'Matrix 3', destination: 'Hearing loop / assistive listening driver', notes: 'Speech-heavy mono feed' },
    ],
    monitorRequirements:
      'Keep stage volume low around the pulpit to prevent bleed into pastor headworn/lavalier mic. Route keys, acoustic guitar, and video audio to platform wedges; keep wireless lavalier completely out of floor wedges.',
    soundcheckNotes:
      'Check pastor mic across full platform walk-zone (especially downstage near PA). Confirm FX mute group is active during all spoken liturgy and sermon segments.',
  },

  'Church live band': {
    type: 'Church live band',
    shortLabel: 'Worship Band',
    summary: 'Full contemporary worship band with drums, DIs, stereo keys, vocal team, IEM click routing, and sermon transition.',
    heroImage: 'worship',
    iconName: 'Music2',
    tone: 'violet',
    colorClass: 'border-violet-500/40 bg-violet-500/10 text-violet-600 dark:text-violet-300',
    dotClass: 'bg-violet-400',
    checklist: [
      'Verify shielded Cat5e AES50 lock between M32 and DL16 stagebox',
      'Check +48V phantom on drum overheads & active DIs before unmuting PA',
      'Line-check full band and gain-stage preamps to -18 dBFS nominal',
      'Confirm click & guide tracks route ONLY to musician IEM buses (Main LR OFF)',
      'Dial vocal plate/hall reverb & tap delay; assign FX Mute Group for prayer/speech',
      'Check band-to-lead-vocal intelligibility across sanctuary seating',
      'Test pastor wireless handheld/headset handoff and band mute group',
      'Audition livestream feed on isolated closed-back headphones',
    ],
    equipment: [
      { name: 'Midas M32 Live', quantity: 1, notes: 'FOH console – full worship band 24–32 ch scene' },
      { name: 'Midas DL16 Stagebox', quantity: 2, notes: 'Cascaded AES50-A (32 in / 16 out)' },
      { name: 'Shure SM58 / dynamic vocal mic', quantity: 4, notes: 'Worship leader + 3 backing vocals' },
      { name: 'Wireless handheld system', quantity: 2, notes: 'Pastor sermon mic + MD/host' },
      { name: 'Drum microphone kit + stereo condensers', quantity: 1, notes: 'Kick, snare, toms, stereo overheads' },
      { name: 'Radial ProDI (passive DI)', quantity: 4, notes: 'Bass, acoustic guitar, tracks L/R' },
      { name: 'Stereo DI box', quantity: 1, notes: 'MainStage / stereo keys rig' },
      { name: 'IEM / personal monitor systems', quantity: 4, notes: 'Drums, bass, guitar, keys' },
      { name: 'Floor wedge 12"', quantity: 2, notes: 'Frontline vocal wedges' },
      { name: 'Tall boom mic stand', quantity: 8, notes: 'Vocals, overheads, amps' },
    ],
    outputs: [
      { output: 'Main LR', destination: 'Sanctuary line array L/R', notes: 'Full-range FOH mix' },
      { output: 'Bus 1', destination: 'Wedge 1 – Worship leader', notes: 'Pre-fader (own vocal, keys, acoustic)' },
      { output: 'Bus 2', destination: 'Wedge 2 – Backing vocals', notes: 'Pre-fader (vocal blend + keys pitch ref)' },
      { output: 'Bus 3', destination: 'Drummer IEM L (stereo w/ Bus 4)', notes: 'Pre-fader – click, guide, kick, bass, lead vox' },
      { output: 'Bus 5', destination: 'Band IEM L (stereo w/ Bus 6)', notes: 'Pre-fader – full band + MD talkback' },
      { output: 'Bus 7', destination: 'Pastor platform monitor', notes: 'Pre-fader – light accompaniment cues' },
      { output: 'Matrix 1', destination: 'Subwoofers', notes: 'Aux/Matrix sub feed with 90 Hz LPF' },
      { output: 'Matrix 3', destination: 'Livestream stereo mix (w/ Matrix 4)', notes: 'Broadcast limiter at -2 dBFS' },
    ],
    monitorRequirements:
      'Frontline vocals on Wedges 1 & 2 (keep drum & bass bleed out of front wedges). Rhythm section and MD on stereo IEMs with click, cue guide, and MD talkback. Double-check click/guide channels have Main LR Stereo Bus unassigned.',
    soundcheckNotes:
      'Band call 90 min before doors. Line check drums -> bass -> guitars -> keys -> tracks -> vocals. Save separate M32 snippets for Worship Set and Sermon.',
  },

  'School concert': {
    type: 'School concert',
    shortLabel: 'School',
    summary: 'Multi-ensemble concert turnaround: choir condensers, orchestra/acoustic spots, student band, and MC announcements.',
    heroImage: 'stage',
    iconName: 'GraduationCap',
    tone: 'amber',
    colorClass: 'border-amber-500/40 bg-amber-500/10 text-amber-600 dark:text-amber-300',
    dotClass: 'bg-amber-400',
    checklist: [
      'Spike and colour-code stage positions for choir, ensembles, and band changeovers',
      'Position choir condenser mics using the 3:1 distance rule to minimize phase comb-filtering',
      'Verify choir/area condensers are completely muted in all stage floor wedges',
      'Program M32 Mute Groups or Snippets per ensemble act on the printed programme',
      'Test student backing tracks from primary laptop/USB and check level consistency',
      'Check Principal / MC lectern and wireless handheld microphones',
      'Gaff-tape all riser and aisle cable runs before student rehearsal',
    ],
    equipment: [
      { name: 'Midas M32 Live', quantity: 1, notes: 'FOH console with ensemble snippets' },
      { name: 'Midas DL16 Stagebox', quantity: 1, notes: 'Downstage side wing' },
      { name: 'Small diaphragm condenser pair', quantity: 2, notes: '4 condensers total for choir & strings (+48V)' },
      { name: 'Shure SM58', quantity: 4, notes: 'Student vocal soloists' },
      { name: 'Shure SM57', quantity: 3, notes: 'Guitar amp, snare, percussion spot' },
      { name: 'Passive DI box', quantity: 3, notes: 'Digital piano L/R + bass amp DI' },
      { name: 'Wireless handheld system', quantity: 2, notes: 'Principal & student MC' },
      { name: 'Floor wedge 12"', quantity: 3, notes: 'Soloists, student band, piano/conductor' },
      { name: 'Tall boom mic stand', quantity: 10, notes: 'Choir overheads & vocalists' },
    ],
    outputs: [
      { output: 'Main LR', destination: 'Auditorium Main PA L/R', notes: 'Even coverage from front parent rows to rear' },
      { output: 'Bus 1', destination: 'Downstage soloists wedge', notes: 'Pre-fader – NEVER route choir condensers here!' },
      { output: 'Bus 2', destination: 'Student band rhythm wedge', notes: 'Pre-fader – keys, vocals, backing track' },
      { output: 'Bus 3', destination: 'Piano / conductor spot monitor', notes: 'Pre-fader' },
      { output: 'Matrix 1', destination: 'Front-row lip fills', notes: 'Delayed to align with stage acoustic wash' },
      { output: 'Matrix 2', destination: 'Backstage / assembly hall relay', notes: 'Cue monitoring for waiting classes' },
    ],
    monitorRequirements:
      'CRITICAL: Keep all choir, string, and area condenser microphones completely out of stage monitors (0 / -∞ send) to prevent instant feedback. Route only soloists, piano DI, and backing tracks to wedges.',
    soundcheckNotes:
      'Check loudest student band and quietest acoustic ensemble during rehearsal. Keep Stage Mute Group accessible for student stagehands moving stands between items.',
  },

  'Stage performance': {
    type: 'Stage performance',
    shortLabel: 'Theatre / Stage',
    summary: 'Theatrical, musical, or dance production with wireless cast beltpacks, stage-lip boundary mics, QLab cues, and side-fills.',
    heroImage: 'stage',
    iconName: 'Theater',
    tone: 'violet',
    colorClass: 'border-fuchsia-500/40 bg-fuchsia-500/10 text-fuchsia-600 dark:text-fuchsia-300',
    dotClass: 'bg-fuchsia-400',
    checklist: [
      'Label every wireless beltpack and M32 scribble strip with both Actor & Character name',
      'Install fresh batteries in all bodypacks and walk-test full stage for RF dropouts',
      'Line-check downstage boundary/footlight mics and verify polarity alignment',
      'Test QLab / cue playback stereo outputs, hotkeys, and emergency fade-all',
      'Program M32 scene/snippet cues per act with hardware Safe flags on playback/MC',
      'Verify FX mute cues between musical numbers and spoken dialogue scenes',
      'Test side-fill monitors for dance playback without headworn mic feedback',
      'Confirm backstage green-room show relay and stage-manager talkback',
    ],
    equipment: [
      { name: 'Midas M32 Live', quantity: 1, notes: 'Cue-list scene automation active' },
      { name: 'Midas DL16 Stagebox', quantity: 2, notes: 'Prompt corner & pit/upstage' },
      { name: 'Wireless bodypack + headworn mic', quantity: 8, notes: 'Principal cast – check sweat protection & tape' },
      { name: 'Stage-lip boundary condenser mic', quantity: 3, notes: 'Downstage ensemble pick-up (+48V)' },
      { name: 'Wireless handheld system', quantity: 2, notes: 'Director / emergency hot spare' },
      { name: 'Multi-channel USB playback interface + DI', quantity: 1, notes: 'QLab SFX & musical backing tracks' },
      { name: 'Side-fill stage monitors', quantity: 2, notes: 'SL / SR dance & vocal pitch coverage' },
    ],
    outputs: [
      { output: 'Main LR', destination: 'Proscenium Main PA L/R', notes: 'Main auditorium coverage' },
      { output: 'Bus 1', destination: 'Stage Left side-fill monitor', notes: 'Pre-fader – playback & music cues only' },
      { output: 'Bus 2', destination: 'Stage Right side-fill monitor', notes: 'Pre-fader – playback & music cues only' },
      { output: 'Bus 3', destination: 'Upstage / pit foldback', notes: 'Pre-fader' },
      { output: 'Matrix 1', destination: 'Stage-lip front fills', notes: 'Vocals + dialogue anchor for rows A–D' },
      { output: 'Matrix 2', destination: 'Subwoofers', notes: 'Musical numbers & low-frequency SFX' },
      { output: 'Matrix 3', destination: 'Green-room / dressing-room relay', notes: 'Show audio relay' },
    ],
    monitorRequirements:
      'Side-fills provide music backing and SFX cues across the deck for dancers and cast. Keep omni headworn and stage-lip boundary mics out of side-fills to maintain maximum gain-before-feedback.',
    soundcheckNotes:
      'Mic fitting & RF check 2 hours prior to curtain. Line-check every headworn pack backstage with PFL headphones before actors take the stage.',
  },

  'VIP speech': {
    type: 'VIP speech',
    shortLabel: 'VIP Speech',
    summary: 'Redundant lectern mics + hot backup handheld, dry high-intelligibility vocal chain, walk-up music, and clean press feed.',
    heroImage: 'events',
    iconName: 'Mic2',
    tone: 'led',
    colorClass: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300',
    dotClass: 'bg-emerald-400',
    checklist: [
      'Deploy dual redundant lectern mics (or primary gooseneck + hot spare wireless handheld)',
      'Confirm NO reverb or delay FX sends are active on any speech channel',
      'Set HPF at 100–120 Hz and smooth 3:1 compression to catch dynamic speakers',
      'Ring out podium mics to +6 dB above target show level using surgical PEQ',
      'Test walk-up music playback & smooth fade-out timing',
      'Verify clean, isolated line-level Matrix feed to press mult-box / camera crew',
      'Adjust gooseneck angle to chin/chest height and check camera sightlines',
    ],
    equipment: [
      { name: 'Midas M32 Live', quantity: 1, notes: 'FOH mixer – speech clarity EQ & Dugan automix ready' },
      { name: 'Cardioid gooseneck lectern mic', quantity: 2, notes: 'Primary + redundant secondary capsule (+48V)' },
      { name: 'Wireless handheld system', quantity: 2, notes: 'Podium hot backup + moderated Q&A' },
      { name: 'Stereo active DI box', quantity: 1, notes: 'Walk-up music & intro stings' },
      { name: 'Press mult-box / isolation splitter', quantity: 1, notes: 'Transformer-isolated media feeds' },
      { name: 'Main PA tops + delay speakers', quantity: 4, notes: 'Distributed even speech intelligibility' },
      { name: 'Low-profile podium monitor', quantity: 1, notes: 'Confidence foldback if video/remote audio used' },
    ],
    outputs: [
      { output: 'Main LR', destination: 'Front Main PA L/R', notes: 'Speech-optimised headroom' },
      { output: 'Bus 1', destination: 'Low-profile podium monitor', notes: 'Pre-fader – video/walk-up cues only (no lectern mic)' },
      { output: 'Matrix 1', destination: 'Mid-room delay speakers', notes: 'Delayed ~1 ms per 0.34 m from main PA' },
      { output: 'Matrix 2', destination: 'Press mult-box / broadcast feed', notes: 'Mono line-level sum, peak limiter at -2 dBFS' },
      { output: 'Matrix 3', destination: 'Backup 2-track archival recorder', notes: 'Clean dry speech record' },
    ],
    monitorRequirements:
      'Lectern mic + backup handheld ready & gain-matched so switching is seamless. Keep speech 100% dry (no reverb). Podium monitor muted or carrying walk-up/video cues only—never feed lectern gooseneck into podium wedge.',
    soundcheckNotes:
      'Test podium mic at 15 cm and 45 cm speaking distances to ensure soft-spoken or off-axis dignitaries remain clear without ringing.',
  },

  'Corporate event': {
    type: 'Corporate event',
    shortLabel: 'Corporate',
    summary: 'Keynotes, multi-mic panel discussion (automix), presentation decks, audience Q&A runners, and hybrid Zoom mix-minus.',
    heroImage: 'events',
    iconName: 'Briefcase',
    tone: 'accent',
    colorClass: 'border-sky-500/40 bg-sky-500/10 text-sky-600 dark:text-sky-300',
    dotClass: 'bg-sky-400',
    checklist: [
      'Coordinate RF frequencies & battery-check all presenter lavaliers and Q&A handhelds',
      'Enable M32 Automix (ch 1–8) for multi-person panel discussion gain sharing',
      'Verify hybrid Zoom/Teams Mix-Minus bus (remote caller hears room mics, NEVER themselves)',
      'Test main & backup graphics laptops via stereo AV DIs with full-scale video clip',
      'Walk-test presenter lavaliers across entire stage & downstage edge for feedback',
      'Colour-tag Q&A runner handhelds matching console scribble-strip colours',
      'Start M32 USB stereo WAV recording check & verify free flash drive space',
    ],
    equipment: [
      { name: 'Midas M32 Live', quantity: 1, notes: 'Automix X/Y groups enabled on panel channels' },
      { name: 'Midas DL16 Stagebox', quantity: 1, notes: 'Stage tech world behind set backdrop' },
      { name: 'Wireless lavalier / headworn system', quantity: 4, notes: 'Keynote & seated panelists' },
      { name: 'Wireless handheld system', quantity: 2, notes: 'Audience Q&A runners / backup' },
      { name: 'Stereo AV DI box', quantity: 2, notes: 'Main + backup slide/video playback laptops' },
      { name: 'USB audio interface / hybrid DI', quantity: 1, notes: 'Zoom / Teams bidirectional audio' },
      { name: 'Main PA tops + delay fills', quantity: 4, notes: 'Front + mid-room distributed PA' },
      { name: 'Floor wedge 12" (low profile)', quantity: 2, notes: 'Downstage confidence monitors' },
    ],
    outputs: [
      { output: 'Main LR', destination: 'Ballroom Main PA L/R', notes: 'Even 75–80 dBA speech target across room' },
      { output: 'Bus 1', destination: 'Downstage confidence wedges', notes: 'Pre-fader – VTR audio, remote caller, Q&A mics' },
      { output: 'Bus 2', destination: 'Zoom / Teams Mix-Minus send', notes: 'All mics + VTR, EXCLUDING Zoom return channel!' },
      { output: 'Matrix 1', destination: 'Rear ballroom delay speakers', notes: 'Time-aligned to front PA' },
      { output: 'Matrix 2', destination: 'Video capture / streaming switcher', notes: 'Stereo broadcast feed' },
      { output: 'Matrix 3', destination: 'Foyer / breakout overflow speakers', notes: 'Attenuated relay' },
    ],
    monitorRequirements:
      'Downstage confidence monitors carry presentation video audio, remote Zoom callers, and audience Q&A mics so onstage panelists hear questions effortlessly. Keep onstage lavaliers out of downstage wedges.',
    soundcheckNotes:
      'Confirm remote presenter echo-cancellation handshake 45 min before doors. Brief A2 tech on fitting lavaliers 15–20 cm below chin on lapel facing speaking direction.',
  },

  'Award ceremony': {
    type: 'Award ceremony',
    shortLabel: 'Awards',
    summary: 'Dual presenter podiums, winner acceptance mics, punchy walk-up stings/playback, VTR roll-ins, and camera broadcast feed.',
    heroImage: 'events',
    iconName: 'Trophy',
    tone: 'amber',
    colorClass: 'border-yellow-500/40 bg-yellow-500/10 text-yellow-600 dark:text-yellow-300',
    dotClass: 'bg-yellow-400',
    checklist: [
      'Audition all walk-up stings, fanfares, and VTR nominee roll-ins for uniform loudness',
      'Gain-match presenter mics and winner acceptance lectern mic with +6 dB headroom',
      'Ensure FX sends are OFF on all presenter and acceptance speech mics',
      'Rehearse sting fade-under cue timing with show caller as winner reaches microphone',
      'Stage a hot-spare wireless handheld with stage manager at stage steps',
      'Route speech channels with high-pass filter so subwoofers fire on stings/VTR only',
      'Verify camera / OB broadcast Matrix feed nominal level (-18 dBFS)',
    ],
    equipment: [
      { name: 'Midas M32 Live', quantity: 1, notes: 'DCA 1 Hosts, DCA 2 Winner Podium, DCA 3 Stings, DCA 4 VTR' },
      { name: 'Midas DL16 Stagebox', quantity: 1, notes: 'Stage wing behind scenic flats' },
      { name: 'Cardioid gooseneck lectern mic', quantity: 2, notes: 'Host lectern + Winner acceptance podium' },
      { name: 'Wireless handheld system', quantity: 4, notes: 'Co-hosts + roaming presenter + stage-side spare' },
      { name: 'Stereo active DI box', quantity: 2, notes: 'Sting playback machine + VTR video server' },
      { name: 'Main PA tops + subwoofers', quantity: 1, notes: 'Full-range impact for walk-up stings + clear speech' },
      { name: 'Floor wedge 12"', quantity: 2, notes: 'Stage foldback for stings & VTR cues' },
    ],
    outputs: [
      { output: 'Main LR', destination: 'Grand Ballroom Main PA L/R', notes: 'Tops cover tables evenly' },
      { output: 'Bus 1', destination: 'Stage host / podium wedges', notes: 'Pre-fader – VTR audio & walk-up stings only' },
      { output: 'Bus 2', destination: 'Show caller / production comms program', notes: 'Post-fader program reference' },
      { output: 'Matrix 1', destination: 'Subwoofers', notes: 'Fed for stings/VTR impact; speech HPF keeps rumble out' },
      { output: 'Matrix 2', destination: 'Rear table delay fills', notes: 'Time-aligned for banquet depth' },
      { output: 'Matrix 3', destination: 'Camera / press record feed', notes: 'Stereo sum with brickwall safety limiter' },
    ],
    monitorRequirements:
      'Presenters and winners must clearly hear VTR nominee videos and walk-up stings on stage so they time their cues naturally. Keep lectern and handheld speech mics out of stage wedges so nervous/quiet winners can be pushed cleanly at FOH.',
    soundcheckNotes:
      'Assign Stings and VTR to dedicated DCAs right next to Podium DCA for smooth two-finger crossfades during walk-ups.',
  },

  'Live music performance': {
    type: 'Live music performance',
    shortLabel: 'Live Music',
    summary: 'Full concert / gig production: drum & backline mic package, multi-mix stage wedges/IEMs, stereo FX rack, and high-SPL FOH.',
    heroImage: 'stage',
    iconName: 'Guitar',
    tone: 'danger',
    colorClass: 'border-rose-500/40 bg-rose-500/10 text-rose-600 dark:text-rose-300',
    dotClass: 'bg-rose-400',
    checklist: [
      'Verify clean shared AC ground between FOH, stagebox, and backline power drops',
      'Patch DL16/DL32 stagebox against Stage Input List and label sub-snakes',
      'Verify +48V phantom channels (overheads, active DIs, condensers) before unmuting PA',
      'Ring out all vocal & drum wedges with PEQ/GEQ prior to band load-in',
      'Line-check & gain-stage drums, bass, guitars, keys, tracks, and all vocals',
      'Dial individual musician monitor mixes first before sculpting FOH tone',
      'Configure M32 FX 1–4 (Vocal Plate, Hall, Tap Delay, Drum Room) & FX Mute Group',
      'Walk venue front-to-back checking sub/top phase alignment and mix headroom',
    ],
    equipment: [
      { name: 'Midas M32 Live', quantity: 1, notes: 'FOH & monitor split or FOH-from-console' },
      { name: 'Midas DL16 Stagebox', quantity: 2, notes: '32-input stage patch via shielded Cat5e AES50' },
      { name: 'Shure SM58', quantity: 4, notes: 'Lead + backing vocals' },
      { name: 'Shure SM57', quantity: 4, notes: 'Snare top/bottom, guitar cabinets' },
      { name: 'Shure Beta 52A + tom/OH drum kit', quantity: 1, notes: 'Full acoustic drum mic package' },
      { name: 'Radial ProDI', quantity: 4, notes: 'Bass DI, acoustic guitars, backing tracks' },
      { name: 'Active DI (stereo)', quantity: 1, notes: 'Stereo keys / synth rig' },
      { name: 'Floor wedge 12"', quantity: 4, notes: 'Downstage vocals + drum fill' },
      { name: 'Main PA tops + 18" subwoofers', quantity: 1, notes: 'Concert FOH system' },
      { name: 'Tall boom mic stand', quantity: 12, notes: 'Vocals, overheads, guitar cabs' },
    ],
    outputs: [
      { output: 'Main LR', destination: 'FOH Main PA Tops L/R', notes: 'High-headroom concert mix' },
      { output: 'Bus 1', destination: 'Wedge 1 – Center Lead Vocal', notes: 'Pre-fader' },
      { output: 'Bus 2', destination: 'Wedge 2 – Stage Left Guitar / BV', notes: 'Pre-fader' },
      { output: 'Bus 3', destination: 'Wedge 3 – Stage Right Bass / Keys', notes: 'Pre-fader' },
      { output: 'Bus 4', destination: 'Wedge 4 – Drum Fill + Sub', notes: 'Pre-fader (kick, snare, bass, vocals)' },
      { output: 'Bus 5', destination: 'Stereo IEM Mix (w/ Bus 6)', notes: 'Pre-fader' },
      { output: 'Matrix 1', destination: 'Aux/Matrix Subwoofers', notes: 'Tight low-end routing (kick, bass, keys, tracks)' },
      { output: 'Matrix 2', destination: 'Downstage Front Fills', notes: 'Vocal presence for barrier/front row' },
    ],
    monitorRequirements:
      '4 discrete floor wedge mixes (Lead Vox, SL Gtr, SR Bass/Keys, Drum Fill) plus optional stereo IEM bus. Keep 160–350 Hz cleaned up in stage wedges so stage low-mid wash does not muddy FOH punch.',
    soundcheckNotes:
      'Soundcheck order: Kick -> Snare -> Hat/Toms -> Overheads -> Bass -> Guitars -> Keys -> Backing Vocals -> Lead Vocal -> Full band 2 songs.',
  },
};

export const EVENT_TEMPLATE_LIST: EventTemplate[] = EVENT_TYPES.map((t) => EVENT_TEMPLATES[t]);

/** Standard M32 output routing suggestions for the Outputs tab. */
export const OUTPUT_SUGGESTIONS: string[] = [
  'Main LR',
  'Mono / M/C',
  ...Array.from({ length: 16 }, (_, i) => `Bus ${i + 1}`),
  ...Array.from({ length: 6 }, (_, i) => `Matrix ${i + 1}`),
];

/** Common live sound crew roles for quick selection. */
export const CREW_ROLE_SUGGESTIONS: string[] = [
  'FOH Engineer',
  'Monitor Engineer',
  'System Tech / RF',
  'Stage Patch Tech',
  'A2 / Mic Runner',
  'Broadcast / Stream Mix',
  'Stage Manager',
  'Playback / QLab Op',
];

/** Quick-add monitor setup templates for the EventDetailPage Monitors tab. */
export interface MonitorQuickTemplate {
  id: string;
  label: string;
  summary: string;
  content: string;
}

export const MONITOR_QUICK_TEMPLATES: MonitorQuickTemplate[] = [
  {
    id: '4-wedge-band',
    label: '4-Mix Band Wedges',
    summary: 'Standard 4 pre-fader floor mixes + drum fill.',
    content:
      'Bus 1 (Center Wedge): Lead vocal + pitch reference (keys/acoustic).\nBus 2 (SL Wedge): Guitar + own BV + lead vocal.\nBus 3 (SR Wedge): Bass + keys + lead vocal.\nBus 4 (Drum Fill): Kick, snare, bass DI, lead vocal.\nTip: HPF vocal wedges at 110 Hz and notch primary ring frequencies before band arrives.',
  },
  {
    id: 'iem-click-safety',
    label: 'Stereo IEM + Click Safety',
    summary: 'Stereo paired buses with click/guide routing isolation.',
    content:
      'Link odd/even buses (e.g. Bus 1-2, 3-4, 5-6) Pre-Fader for stereo IEMs; pan instruments naturally for ear separation.\nCRITICAL: Unassign Click, Cue Guide, and MD Talkback channels from Main LR Stereo Bus so click never leaks to FOH or livestream. Add stereo ambience mics tucked low in IEMs so performers do not feel isolated.',
  },
  {
    id: 'spoken-word-dry',
    label: 'Lectern / VIP Speech Rule',
    summary: 'Maximum gain-before-feedback for lecterns & lavaliers.',
    content:
      'Do NOT route lectern goosenecks or omni lavaliers into onstage floor wedges. Use low-profile downstage confidence wedges exclusively for walk-up music, VTR video playback, and remote Q&A audio.',
  },
  {
    id: 'hybrid-mix-minus',
    label: 'Hybrid / Zoom Mix-Minus',
    summary: 'Echo-free bidirectional feed for remote presenters.',
    content:
      'Dedicate one pre/post-fader Bus as Mix-Minus to USB/DI return: send all local room mics and video playback DIs to this bus, while keeping the remote caller return channel at -∞ on that bus. Feed remote caller clearly to downstage confidence wedges.',
  },
  {
    id: 'choir-condenser-safety',
    label: 'Choir / Area Condensers',
    summary: 'Prevent distant condenser feedback loops.',
    content:
      'Keep all distant choir, overhead, and stage-lip boundary condensers at -∞ in every stage monitor bus. Feed piano/accompaniment or backing tracks only to choir foldback speakers placed behind the condenser null.',
  },
];

export function getEventTemplate(type: EventType): EventTemplate {
  return EVENT_TEMPLATES[type];
}

/**
 * Apply an EventType template onto an EventProject.
 * - `replace`: overwrites checklist, equipment, outputs, monitorRequirements (and soundcheckNotes/description if empty).
 * - `merge`: appends non-duplicate checklist items, equipment lines, and outputs; appends monitor notes if not already present.
 */
export function applyEventTemplate(
  event: EventProject,
  type: EventType = event.type,
  mode: 'replace' | 'merge' = 'replace',
): EventProject {
  const tpl = EVENT_TEMPLATES[type];
  const makeChecklist = (items: string[]): ChecklistItem[] =>
    items.map((text) => ({ id: uid('chk'), text, done: false }));
  const makeEquipment = (items: EventTemplate['equipment']): EquipmentLine[] =>
    items.map((e) => ({ id: uid('eq'), name: e.name, quantity: e.quantity, equipmentId: null, notes: e.notes }));
  const makeOutputs = (items: EventTemplate['outputs']): OutputLine[] =>
    items.map((o) => ({ id: uid('out'), output: o.output, destination: o.destination, notes: o.notes }));

  if (mode === 'replace') {
    return {
      ...event,
      type,
      checklist: makeChecklist(tpl.checklist),
      equipment: makeEquipment(tpl.equipment),
      outputs: makeOutputs(tpl.outputs),
      monitorRequirements: tpl.monitorRequirements,
      soundcheckNotes: event.soundcheckNotes.trim() ? event.soundcheckNotes : tpl.soundcheckNotes,
      description: event.description.trim() ? event.description : tpl.summary,
    };
  }

  const existingChecklist = new Set(event.checklist.map((c) => c.text.trim().toLowerCase()));
  const addedChecklist = makeChecklist(
    tpl.checklist.filter((t) => !existingChecklist.has(t.trim().toLowerCase())),
  );

  const existingEquip = new Set(event.equipment.map((e) => e.name.trim().toLowerCase()));
  const addedEquip = makeEquipment(
    tpl.equipment.filter((e) => !existingEquip.has(e.name.trim().toLowerCase())),
  );

  const existingOutputs = new Set(event.outputs.map((o) => o.output.trim().toLowerCase()));
  const addedOutputs = makeOutputs(
    tpl.outputs.filter((o) => !existingOutputs.has(o.output.trim().toLowerCase())),
  );

  const nextMonitors = !event.monitorRequirements.trim()
    ? tpl.monitorRequirements
    : event.monitorRequirements.includes(tpl.monitorRequirements)
      ? event.monitorRequirements
      : `${event.monitorRequirements.trim()}\n\n${tpl.monitorRequirements}`;

  const nextSoundcheck = !event.soundcheckNotes.trim() ? tpl.soundcheckNotes : event.soundcheckNotes;

  return {
    ...event,
    checklist: [...event.checklist, ...addedChecklist],
    equipment: [...event.equipment, ...addedEquip],
    outputs: [...event.outputs, ...addedOutputs],
    monitorRequirements: nextMonitors.slice(0, 4000),
    soundcheckNotes: nextSoundcheck.slice(0, 8000),
  };
}

/** Deep-clone an EventProject as a fresh planning copy with new IDs. */
export function duplicateEventProject(source: EventProject): EventProject {
  const copyName = `${source.name.trim()} (Copy)`.slice(0, 120);
  return newEvent({
    ...source,
    id: uid('evt'),
    name: copyName,
    status: 'planning',
    equipment: source.equipment.map((e) => ({ ...e, id: uid('eq') })),
    outputs: source.outputs.map((o) => ({ ...o, id: uid('out') })),
    crew: source.crew.map((c) => ({ ...c, id: uid('crew') })),
    checklist: source.checklist.map((c) => ({ ...c, id: uid('chk'), done: false })),
  });
}

/** Human-friendly countdown badge data relative to today (or a supplied reference date for testing). */
export function formatCountdown(
  isoDate: string,
  refIsoDate?: string,
): { label: string; days: number; tone: 'accent' | 'amber' | 'led' | 'danger' | 'neutral' } {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) {
    return { label: 'No date', days: 0, tone: 'neutral' };
  }
  let days: number;
  if (refIsoDate && /^\d{4}-\d{2}-\d{2}$/.test(refIsoDate)) {
    const ref = new Date(`${refIsoDate}T00:00:00`);
    const target = new Date(`${isoDate}T00:00:00`);
    days = Math.round((target.getTime() - ref.getTime()) / 86_400_000);
  } else {
    days = daysUntil(isoDate);
  }

  if (days === 0) return { label: 'Today', days, tone: 'led' };
  if (days === 1) return { label: 'Tomorrow', days, tone: 'amber' };
  if (days > 1 && days <= 7) return { label: `in ${days} days`, days, tone: 'amber' };
  if (days > 7) return { label: `in ${days} days`, days, tone: 'accent' };
  if (days === -1) return { label: 'Yesterday', days, tone: 'neutral' };
  return { label: `${Math.abs(days)} days ago`, days, tone: 'neutral' };
}

/** Group events by YYYY-MM month for the Agenda / Timeline view. */
export function groupEventsByMonth(
  events: EventProject[],
): { monthKey: string; monthLabel: string; events: EventProject[] }[] {
  const groups = new Map<string, EventProject[]>();
  for (const evt of events) {
    const key = /^\d{4}-\d{2}/.test(evt.date) ? evt.date.slice(0, 7) : 'undated';
    const bucket = groups.get(key);
    if (bucket) bucket.push(evt);
    else groups.set(key, [evt]);
  }
  return Array.from(groups.entries()).map(([monthKey, items]) => {
    let monthLabel = 'Undated';
    if (monthKey !== 'undated') {
      const [y, m] = monthKey.split('-').map(Number);
      const d = new Date(y, m - 1, 1);
      monthLabel = d.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
    }
    return { monthKey, monthLabel, events: items };
  });
}

/** Summary statistics displayed on EventsPage. */
export function computeEventStats(
  events: EventProject[],
  refToday: string = todayISO(),
): { upcoming: number; thisMonth: number; completed: number; confirmed: number } {
  const monthPrefix = refToday.slice(0, 7);
  let upcoming = 0;
  let thisMonth = 0;
  let completed = 0;
  let confirmed = 0;

  for (const e of events) {
    if (e.status === 'completed') completed++;
    if (e.status === 'confirmed') confirmed++;
    if (e.date.startsWith(monthPrefix) && e.status !== 'cancelled') thisMonth++;
    if (e.date >= refToday && e.status !== 'cancelled' && e.status !== 'completed') upcoming++;
  }

  return { upcoming, thisMonth, completed, confirmed };
}
