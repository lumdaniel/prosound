export type AssistantCapabilityId =
  | 'm32'
  | 'concepts'
  | 'troubleshoot'
  | 'eq-comp'
  | 'input-lists'
  | 'soundcheck'
  | 'starting-settings'
  | 'routing';

export interface AssistantCapabilityGroup {
  id: AssistantCapabilityId;
  label: string;
  shortLabel: string;
  description: string;
  prompts: { label: string; prompt: string }[];
}

/**
 * Suggested prompts grouped by the 8 core assistant capabilities.
 */
export const ASSISTANT_CAPABILITIES: AssistantCapabilityGroup[] = [
  {
    id: 'm32',
    label: 'Understand M32',
    shortLabel: 'M32 Console',
    description: 'DCAs, buses, FX slots, scenes/snippets, AES50 & channel strip flow.',
    prompts: [
      { label: 'What is a DCA vs a Subgroup?', prompt: 'What is a DCA on the Midas M32, and when should I use a DCA versus a Subgroup?' },
      { label: 'Sends on Fader workflow', prompt: 'Explain the Sends on Fader workflow on the Midas M32 for mixing stage monitors and FX.' },
      { label: 'FX Slots 1–4 vs 5–8', prompt: 'How do M32 FX Slots 1–4 differ from Slots 5–8, and how do I insert a TruEQ graphic EQ on wedges?' },
      { label: 'Scenes, Snippets & Safes', prompt: 'How do Scenes, Snippets, and Recall Safes work together on the Midas M32 during a multi-act show?' },
    ],
  },
  {
    id: 'concepts',
    label: 'Learn concepts',
    shortLabel: 'Concepts',
    description: 'Gain staging, headroom, phase/polarity, +48V phantom, DIs & crossovers.',
    prompts: [
      { label: 'Gain staging & -18 dBFS', prompt: 'Explain digital gain staging and why -18 dBFS headroom matters on the Midas M32.' },
      { label: 'Phase vs polarity (Ø)', prompt: 'What is the difference between phase and polarity (the Ø button), and how does the 3:1 rule prevent comb filtering?' },
      { label: '+48V phantom power safety', prompt: 'When do I need +48V phantom power, and what safety precautions protect microphones and laptops?' },
      { label: 'Passive vs Active DI & Subs', prompt: 'When should I choose a passive DI vs an active DI box, and how do aux-fed subwoofers work?' },
    ],
  },
  {
    id: 'troubleshoot',
    label: 'Troubleshoot',
    shortLabel: 'Troubleshoot',
    description: 'Feedback, hum/ground loops, dead channels, muddy mix, harsh vocals & RF.',
    prompts: [
      { label: 'Stop feedback in wedges', prompt: 'How do I stop feedback in stage wedges quickly without destroying vocal clarity?' },
      { label: 'Fix 50/60 Hz hum & buzz', prompt: 'How do I diagnose and safely eliminate a 50/60 Hz ground loop hum or stage buzz?' },
      { label: 'Dead channel checklist', prompt: 'A microphone channel has no sound at FOH on my M32. Walk me through a fast no-signal checklist.' },
      { label: 'Fix muddy mix or harsh vocals', prompt: 'My live band mix sounds muddy in the low-mids and the lead vocal is harsh. How should I clean it up?' },
    ],
  },
  {
    id: 'eq-comp',
    label: 'EQ & compression',
    shortLabel: 'EQ & Comp',
    description: 'Parametric EQ curves, Q width, attack/release transient control & expanders.',
    prompts: [
      { label: 'Compressor attack & release', prompt: 'Explain how compressor threshold, ratio, attack, and release shape punch vs smoothness in live sound.' },
      { label: 'Subtractive PEQ guide', prompt: 'How do I use the M32 4-band parametric EQ (PEQ, VEQ, Q width, and shelves) subtractively?' },
      { label: 'Expanders vs hard gates', prompt: 'Why use an EXP2/EXP3 expander instead of a hard noise gate on live drums and speech mics?' },
      { label: 'Bus PEQ vs 31-band GEQ', prompt: 'Should I tune monitors and FOH with the M32 6-band Bus PEQ or a 31-band TruEQ graphic EQ?' },
    ],
  },
  {
    id: 'input-lists',
    label: 'Plan input lists',
    shortLabel: 'Input Lists',
    description: 'Channel ordering, festival stage patching, sub-snakes, stands & phantom map.',
    prompts: [
      { label: 'Standard band channel order', prompt: 'How do I structure a logical 24-to-32 channel live band or worship input list for M32 and DL16?' },
      { label: 'Stage sub-snakes & labelling', prompt: 'What is the cleanest way to organise stage sub-snakes, mic stands, and M32 scribble strip colours?' },
      { label: 'Corporate & speech event patch', prompt: 'Help me plan an input list and spare backup mic strategy for a corporate award ceremony and VIP panel.' },
    ],
  },
  {
    id: 'soundcheck',
    label: 'Prepare soundcheck',
    shortLabel: 'Soundcheck',
    description: 'Pre-show system check, wedge ring-out, line-check order & virtual soundcheck.',
    prompts: [
      { label: '30-minute band soundcheck', prompt: 'Give me a disciplined 30-minute band soundcheck workflow from line check to full-band balance.' },
      { label: 'Ring out wedges pre-arrival', prompt: 'How do I ring out floor monitors before the musicians arrive on stage?' },
      { label: 'Virtual soundcheck via USB card', prompt: 'How do I run a Virtual Soundcheck on the Midas M32 using multitrack playback from the USB expansion card?' },
    ],
  },
  {
    id: 'starting-settings',
    label: 'Starting settings',
    shortLabel: 'Start Settings',
    description: 'Ear-first M32 channel strip starting points (with WHY) for vocals & instruments.',
    prompts: [
      { label: 'Female vocal EQ & compressor', prompt: 'Give me starting compressor and EQ settings for a female lead vocal on the Midas M32, and explain why.' },
      { label: 'Kick, snare & toms starting strip', prompt: 'What are solid M32 starting EQ, gate, and compressor settings for kick drum, snare, and toms?' },
      { label: 'Pastor / lectern speech mic', prompt: 'What starting HPF, EQ, and dynamics settings work best for a spoken-word lectern or lavalier mic?' },
      { label: 'Acoustic guitar, bass & choir', prompt: 'Recommend starting M32 settings for acoustic guitar DI, bass guitar, and choir condenser mics.' },
    ],
  },
  {
    id: 'routing',
    label: 'Signal routing',
    shortLabel: 'Routing',
    description: 'AES50/DL16 stagebox, User Patching, matrices, aux-fed subs & livestream feeds.',
    prompts: [
      { label: 'DL16 + AES50 to M32 setup', prompt: 'How do I connect and patch a Midas DL16 stagebox over AES50-A to the M32 inputs and XLR outputs?' },
      { label: 'End-to-end live signal flow', prompt: 'Walk me through complete live sound signal routing from stage microphones through M32 buses to FOH and monitors.' },
      { label: 'Dedicated livestream broadcast mix', prompt: 'How do I route a separate stereo livestream / broadcast mix on the Midas M32 that sounds balanced online?' },
      { label: 'Matrices for fills & delay towers', prompt: 'How do I route Main LR into M32 Matrices for front fills, lobby speakers, and time-aligned delay towers?' },
    ],
  },
];

export interface KnowledgeEntry {
  id: string;
  capability: AssistantCapabilityId;
  categoryLabel: string;
  title: string;
  summary: string;
  /** High-weight keywords and acronyms */
  keywords: string[];
  /** Multi-word phrases that strongly select this entry */
  phrases: string[];
  /** Main structured Markdown body (headings, bullets, parameter tables) */
  body: string;
  /** Explicit engineering reasoning ("WHY these settings / techniques are recommended") */
  why: string;
  /** Optional safety warning or pro console tip */
  safetyOrTip?: string;
  /** Suggested follow-up prompts */
  followUps: string[];
}

/**
 * Curated 50-entry offline live-sound & Midas M32 knowledge base.
 * Every numerical parameter is explicitly framed as an ear-adjusted starting point
 * accompanied by acoustic/electrical reasoning.
 */
export const AI_KNOWLEDGE_BASE: KnowledgeEntry[] = [
  /* ================================================================== */
  /* 1–12: MIDAS M32 CONSOLE FUNCTIONS                                  */
  /* ================================================================== */
  {
    id: 'm32-channel-strip',
    capability: 'm32',
    categoryLabel: 'Midas M32 Architecture',
    title: 'M32 Input Channel Strip Signal Flow & Processing Order',
    summary: 'Exact processing sequence from Midas PRO preamp and polarity through Low Cut, Gate, Insert, 4-band PEQ, Compressor, Fader, and Bus taps.',
    keywords: ['channel', 'strip', 'flow', 'order', 'preamp', 'trim', 'insert', 'processing', 'path', 'm32'],
    phrases: ['channel strip', 'signal flow', 'processing order', 'eq before compressor', 'pre eq', 'post eq'],
    body: `On the **Midas M32**, every input channel (1–32) processes audio in a deterministic order (with movable Insert and Compressor/EQ swap options):

1. **Source & Preamp / Digital Trim** — Analog Midas PRO mic preamp gain (\`-12\` to \`+60 dB\`), or \`±18 dB\` Digital Trim when \`HA Gain Split\` is active.
2. **Polarity (\`Ø\`)** — Instant \`180°\` waveform inversion before any filters.
3. **Low Cut (HPF)** — \`20–400 Hz\` high-pass filter (\`24 dB/oct\` slope on Ch 1–32) to strip sub-sonic rumble early.
4. **Noise Gate / Expander / Ducker** — \`EXP2, EXP3, EXP4, GATE, DUCK\` with dedicated **Key Filter** (\`LCut / HCut / Band-pass\`) and external Key Source.
5. **Insert Point (Pre or Post)** — Assignable to FX Slots 1–8 or physical Aux Outs; switchable **Pre-EQ/Dyn** or **Post-EQ/Dyn**.
6. **4-Band Parametric EQ & Compressor (Swappable!)** — By default **EQ → Dynamics**, or flip to **Dynamics → EQ** on the Dynamics tab so EQ boosts don't drive the compressor harder.
7. **Mix Bus Tap Points** — Tap off at \`IN/LC\`, \`Pre-EQ\`, \`Post-EQ\`, \`Pre-Fader\`, \`Post-Fader\`, or \`Subgroup\`.
8. **Pan, Channel Fader, Mute & DCA Scaling** — Feeds **Main Stereo (LR)** and/or **Mono/Center (M/C)**.`,
    why: 'Knowing the exact tap order prevents classic live mistakes — for example,Low Cut (`IN/LC`) still protects Pre-EQ monitor sends from stage thumps, whereas channel compression sits AFTER the default `Post-EQ` Pre-Fader monitor tap unless you deliberately tap later, keeping singers\' wedge gain-before-feedback stable.',
    safetyOrTip: 'Console tip: Keep wedge sends tapped `Pre-EQ` or `Post-EQ (Pre-Comp)` so FOH compression never reduces a singer\'s monitor level when they belt.',
    followUps: [
      'Explain the Sends on Fader workflow on the Midas M32.',
      'What is a DCA on the Midas M32, and when should I use a Subgroup?',
      'Explain digital gain staging and why -18 dBFS headroom matters.',
    ],
  },
  {
    id: 'm32-routing-patching',
    capability: 'm32',
    categoryLabel: 'Midas M32 Routing',
    title: 'M32 Input/Output Routing, Blocks of 8 & User Patching',
    summary: 'How to patch Local XLRs, AES50 stageboxes, USB Card multitracks, and User In/Out point-to-point blocks on M32.',
    keywords: ['routing', 'patch', 'patching', 'blocks', 'user', 'local', 'card', 'aux', 'remap', 'xlr', 'out'],
    phrases: ['blocks of 8', 'user patch', 'user in', 'user out', 'input routing', 'output routing', 'aux remap'],
    body: `Press the **ROUTING** button next to the M32 screen to manage how physical sockets feed console channels:

| Routing Tab | Purpose | Practical Setup |
| --- | --- | --- |
| **Input (Home)** | Assigns 4 blocks of 8 inputs (+ Aux In Remap) to Ch 1–32 | Choose \`Local 1–8\`, \`AES50-A 1–8\`, \`Card 1–8\`, or \`User In 1–8\` |
| **User In / User Out** | Point-to-point 1-by-1 patching (Firmware v4+) | Combine e.g. 12 stagebox mics + 4 local wireless receivers inside one 8-channel block |
| **Out 1–16** | Assigns internal buses/mains to rear XLRs (and AES50 stagebox outs) | Standard: \`Out 1–12 = Bus 1–12\`, \`Out 14 = M/C Sub\`, \`Out 15–16 = Main L/R\` |
| **AES50-A / B** | Sends 48 channels back down Cat5e to DL16/DL32 stageboxes | Set \`AES50-A 1–8 = Out 1–8\` and \`9–16 = Out 9–16\` so DL16 XLRs mirror Out 1–16 |
| **Card** | Feeds 32 channels to rear USB/SD expansion card | Patch directly from \`AES50-A 1–32\` or \`Local 1–32\` for raw pre-EQ multitrack capture |`,
    why: 'Separating physical sockets from mixer strips lets you switch the entire console from `AES50-A` (live band) to `Card 1–32` (Virtual Soundcheck playback) on one screen without touching a single channel strip EQ, gain, or bus send.',
    safetyOrTip: 'Before switching Input routing blocks live, engage **Main LR Mute** and monitor mutes so clock or preamp offset pops never hit the PA.',
    followUps: [
      'How do I connect and patch a Midas DL16 stagebox over AES50-A?',
      'How do I run a Virtual Soundcheck on the Midas M32?',
      'A microphone channel has no sound at FOH on my M32.',
    ],
  },
  {
    id: 'm32-aes50-dl16',
    capability: 'routing',
    categoryLabel: 'Midas M32 & Stagebox',
    title: 'AES50 Digital Snake & Midas DL16 / DL32 Stagebox Setup',
    summary: 'Clock sync, shielded EtherCON Cat5e cable requirements, DL16 configuration modes, and preamp remote control.',
    keywords: ['aes50', 'dl16', 'dl32', 'stagebox', 'ethercon', 'cat5e', 'cat6', 'shielded', 'stp', 'clock', 'sync', 'dropouts'],
    phrases: ['dl16 stagebox', 'aes50 cable', 'aes50 sync', 'shielded cat5e', 'stagebox setup'],
    body: `Connecting a **Midas DL16** (16-in / 8-out) or **DL32** over **AES50**:

### Step-by-Step Setup
1. **Power off or mute PA amps**, then connect **DL16 AES50 Port A** to **M32 AES50 Port A** using a **shielded Cat5e/Cat6 STP cable with Continuity-Grounded EtherCON shells** (keep under \`80 m\` for tour reliability).
2. **Clock Synchronisation** (\`SETUP → Config → Synchronization\`):
   - Set **M32 = \`Internal\`** (48 kHz or 44.1 kHz) as Clock Master, and verify the green **\`A\` lock LED** on the top bar turns solid green.
3. **DL16 Front-Panel Mode** (hold \`CONFIG\` while turning knob on DL16):
   - Default single-box mode: **Mode 1 (\`OUT 1–8\`)** so DL16 outputs 1–8 carry \`AES50 Out 1–8\` (or \`Out 9–16\` in Mode 2 for Main LR on stage).
4. **Patch Inputs & Outputs** (\`ROUTING\`):
   - \`Input\` tab: set \`Inputs 1–8 = AES50-A 1–8\` and \`Inputs 9–16 = AES50-A 9–16\`.
   - \`AES50-A\` tab: set \`Outputs 1–8 = Out 1–8\` (or \`Out 9–16\` if Main LR lives on Out 15/16).`,
    why: 'AES50 runs uncompressed 48-channel bidirectional audio with sub-millisecond latency (~0.3 ms), but relies on continuous Drain-Wire + EtherCON shell grounding between chassis to dissipate static electricity (ESD). Unshielded UTP cables are the #1 cause of loud white-noise pops or brief AES50 sync dropouts when someone walks across synthetic stage carpet.',
    safetyOrTip: 'Hardware rule: Test continuity from EtherCON metal barrel to metal barrel with a multimeter — RJ45 plastic plugs inside EtherCON shells without shell-to-shield bonding do NOT protect AES50 ports from ESD!',
    followUps: [
      'How do I patch Local mics alongside DL16 inputs using User In blocks?',
      'Walk me through complete live sound signal routing from stage to FOH.',
      'A microphone channel has no sound at FOH on my M32.',
    ],
  },
  {
    id: 'm32-mix-buses',
    capability: 'm32',
    categoryLabel: 'Midas M32 Mixing',
    title: 'Mix Buses 1–16, Tap Points & Sends on Fader Workflow',
    summary: 'Configuring Pre-Fader monitor buses, Post-Fader FX sends, Subgroups, and mixing rapidly with Sends on Fader.',
    keywords: ['bus', 'buses', 'sends', 'fader', 'sof', 'prefader', 'postfader', 'subgroup', 'monitors', 'aux'],
    phrases: ['sends on fader', 'mix bus', 'mix buses', 'bus tap', 'pre fader', 'post fader'],
    body: `The M32 provides **16 Mix Buses** that can be configured in pairs under \`SETUP → Config → Bus Pre-Configuration\` or individually per bus:

| Bus Mode / Tap | FOH Fader Effect | Channel Mute Effect | Best Use Case |
| --- | --- | --- | --- |
| **Pre-EQ** | Independent | Mutes send | Wedges/IEMs where singers hate FOH EQ changes altering their tone |
| **Post-EQ (Pre-Fader)** | Independent | Mutes send | Standard floor wedges & IEMs (benefits from HPF & problem-frequency cuts, unaffected by FOH comp/fader) |
| **Post-Fader** | Follows FOH fader | Mutes send | FX Slots 1–4 (reverbs/delays), record/stream stem blends |
| **Subgroup** | Fixed unity post-fader | Mutes send | Drum parallel compression bus, all-vocal group EQ, band bus |

### Using **SENDS ON FADER** Safely
1. Select a destination **Mix Bus** on the right-hand fader bank (or select an input channel and press \`SENDS ON FADER\` to send one channel to all 16 buses).
2. Press the flashing **\`SENDS ON FADER\`** button — input faders immediately jump to show that bus's mix levels.
3. Push up only what that musician needs, then **immediately press \`SENDS ON FADER\` again to turn it OFF**!`,
    why: 'Leaving `SENDS ON FADER` flashing after tweaking a wedge is the most common live console error: thirty seconds later you try to ride a guitar solo for FOH and accidentally blast 10 dB of guitar into the lead singer\'s in-ear monitor.',
    safetyOrTip: 'Habit: Keep one hand near the flashing `SENDS ON FADER` key while mixing a wedge, and never release it until you exit back to Main LR mix mode.',
    followUps: [
      'What is a DCA on the Midas M32, and when should I use a Subgroup?',
      'How do I stop feedback in stage wedges quickly?',
      'How do M32 FX Slots 1–4 differ from Slots 5–8?',
    ],
  },
  {
    id: 'm32-matrices',
    capability: 'routing',
    categoryLabel: 'Midas M32 Outputs',
    title: 'Matrices 1–6 & Main Mono/Center (M/C) Output Routing',
    summary: 'Using Matrices as a "mixer for your mixes" to feed PA zones, front fills, delay towers, lobby, and broadcast.',
    keywords: ['matrix', 'matrices', 'mc', 'mono', 'center', 'fills', 'delay', 'zone', 'lobby', 'pa'],
    phrases: ['front fills', 'delay towers', 'matrix routing', 'm/c bus', 'mono bus'],
    body: `**Matrices 1–6** cannot receive individual input channels directly — instead, they sum **Main LR, Main M/C, and Mix Buses 1–16**, each with its own **6-band PEQ, Compressor/Limiter, Polarity, Insert, and Output Delay**.

### Classic M32 System Matrix Layout
| Matrix | Fed From | Processing Applied | Physical Output |
| --- | --- | --- | --- |
| **Matrix 1 & 2 (Linked)** | Main LR @ \`0.0 dB\` | System tuning PEQ + safety limiter | Main PA Left / Right Processors |
| **Matrix 3** | Main LR (summed mono) @ \`-3 dB\` | HPF \`110 Hz\`, gentle \`3 kHz\` dip, \`2–6 ms\` delay | Stage lip Front Fills |
| **Matrix 4** | Main LR (summed mono) | Distance delay (\`~2.91 ms/m\` + \`10 ms\` Haas) | Under-balcony / Rear Delay Speakers |
| **Matrix 5 & 6 (Linked)** | Main LR + Ambient Crowd Bus | Bus compressor (\`4:1\`) + peak limiter (\`-1 dBFS\`) | Lobby / Two-Track USB / Overflow |`,
    why: 'Feeding the main PA through Matrix 1/2 instead of patching Main LR directly to XLRs keeps Main LR clean for recording/broadcast matrices: any aggressive room-EQ cuts or delay alignment you dial in for the main speakers won\'t ruin your lobby, front-fill, or USB recording feed.',
    safetyOrTip: 'To send Main LR into a Matrix: select **Main LR**, press **SENDS ON FADER** (or open the `Sends` tab), and turn up Matrix 1–6 sends.',
    followUps: [
      'How do I calculate delay time for delay towers using the Haas effect?',
      'How do aux-fed subwoofers work using the M/C bus on the M32?',
      'How do I route a separate stereo livestream / broadcast mix on the M32?',
    ],
  },
  {
    id: 'm32-dcas',
    capability: 'm32',
    categoryLabel: 'Midas M32 Mixing',
    title: 'DCAs 1–8 vs Subgroups on the Midas M32',
    summary: 'How Digitally Controlled Amplifiers remotely scale channel faders while preserving post-fader FX ratios, and when to use a Subgroup instead.',
    keywords: ['dca', 'dcas', 'vca', 'subgroup', 'subgroups', 'group', 'groups', 'fader'],
    phrases: ['what is a dca', 'dca vs subgroup', 'dca versus subgroup', 'digitally controlled amplifier'],
    body: `A **DCA (Digitally Controlled Amplifier)** is the digital equivalent of an analog VCA group. **No audio passes through a DCA** — moving a DCA fader mathematically offsets the post-fader gain of every channel assigned to it.

### DCA vs Subgroup Comparison
| Feature | **DCA Group (1–8)** | **Mix Bus Subgroup (1–16)** |
| --- | --- | --- |
| **Audio passes through it?** | No — remote gain control formula only | Yes — sums audio into a real bus channel |
| **Post-fader FX sends (Reverb/Delay)** | **Follow the DCA fader!** Pull Vocals DCA to \`-∞\` and vocal reverb tails mute proportionately | Stay active unless FX sends are fed from the subgroup instead of individual channels |
| **Group EQ / Bus Compression** | Not possible (no audio path) | **Yes** — 6-band PEQ, bus compressor, and FX inserts |
| **Consumes Mix Buses?** | No (dedicated 8 DCA masters) | Yes (uses 1 bus mono or 2 buses stereo) |

### Recommended 8-DCA Show Layout
\`DCA 1: Drums\` · \`DCA 2: Bass\` · \`DCA 3: Guitars\` · \`DCA 4: Keys/Tracks\` · \`DCA 5: Lead Vox\` · \`DCA 6: BGVs\` · \`DCA 7: FX Returns\` · \`DCA 8: Speech / Pastor / MC\``,
    why: 'DCAs keep your Wet/Dry FX balance intact automatically when riding groups during a show, and because a channel can belong to multiple DCAs without double-bussing audio (unlike assigning to both Main LR and a Subgroup, which causes comb-filtered phase doubling if Main LR isn\'t unassigned!), DCAs are safer and faster for live mixing.',
    safetyOrTip: 'Watch out: If a DCA is muted OR pulled to `-∞`, every assigned channel goes silent at FOH even when its individual channel fader is up and unmuted!',
    followUps: [
      'A microphone channel has no sound at FOH on my M32. Walk me through a checklist.',
      'Explain the Sends on Fader workflow on the Midas M32.',
      'How do Mute Groups 1–6 differ from DCA mutes?',
    ],
  },
  {
    id: 'm32-mute-groups',
    capability: 'm32',
    categoryLabel: 'Midas M32 Mixing',
    title: 'Mute Groups 1–6 vs DCA Mutes & Custom Assign Keys',
    summary: 'Fast stage muting between sets without cutting walk-in music, emergency speech mics, or reverb tails.',
    keywords: ['mute', 'mutes', 'mutegroup', 'assign', 'buttons', 'dca'],
    phrases: ['mute group', 'mute groups', 'dca mute', 'assign section'],
    body: `The M32 has **6 dedicated Mute Group buttons** at the bottom-right corner of the surface (assignable via the \`MUTE GRP\` screen button):

- **Mute Group mute:** Engages a system-level mute on every member channel (stopping **both FOH and Pre-Fader monitor sends**). Note: You can still manually unmute an individual channel while its Mute Group stays lit if a presenter grabs a mic early!
- **DCA Mute:** Mutes the post-fader path (FOH and post-fader FX sends), while **Pre-Fader monitor wedges stay live** unless \`DCA Mute → Pre-Fader\` behavior or channel mutes are used.

### Safe 6-Mute-Group Template
1. **Band Inputs** (Drums, Bass, Guitars, Keys — mute between sets)
2. **Vocal Mics** (Singers — mute during stage turnovers)
3. **FX Returns** (FX 1–4 returns — instant dry speech button for between-song banter!)
4. **Stage Wedges** (Monitor Mix Buses — emergency feedback kill switch)
5. **Wireless / Choir** (Ensemble condensers)
6. **All Stage** (Everything **EXCEPT** Walk-In Playback, Emergency MC/Pastor Mic, and Matrix/Main PA)`,
    why: 'Keeping an **FX Returns Mute Group** under your right thumb lets a lead singer transition from a drenched worship chorus into spoken announcements instantaneously with crystal-clear dry intelligibility.',
    safetyOrTip: 'Rule of gold: NEVER assign your emergency MC/Host mic or walk-in background music channels to "All Band" mute groups.',
    followUps: [
      'What is a DCA on the Midas M32, and when should I use a Subgroup?',
      'How do Scenes, Snippets, and Recall Safes work together on the M32?',
    ],
  },
  {
    id: 'm32-fx-rack',
    capability: 'm32',
    categoryLabel: 'Midas M32 FX',
    title: 'M32 Virtual FX Rack: Slots 1–4 (Send FX) vs Slots 5–8 (Insert FX)',
    summary: 'Setting up reverbs, tap-tempo delays, bus compressors, and 31-band TruEQ graphic EQs across the 8 stereo FX engines.',
    keywords: ['fx', 'effects', 'reverb', 'delay', 'geq', 'trueq', 'insert', 'slots', 'vintage', 'plate', 'tap'],
    phrases: ['fx slots', 'fx rack', 'slots 1-4', 'slots 5-8', 'graphic eq', 'tap tempo'],
    body: `The M32's **8 stereo FX slots** are divided into two distinct hardware capabilities:

| FX Slots | Routing Capability | Typical Live Loadout |
| --- | --- | --- |
| **Slots 1–4** | **Send/Return OR Insert** (supports sidechain & dedicated FX Return faders \`FX1L–FX4R\`) | **FX 1:** Vintage Room / Rich Plate (Drums & Band)<br>**FX 2:** Hall / Plate Reverb (Vocals, \`1.6–2.4 s\`, Pre-delay \`30–45 ms\`)<br>**FX 3:** Stereo Delay (Vocal slap/throw — assign **Tap Tempo** to an Assign key!)<br>**FX 4:** Chorus / Modulation or Percussion Ambience |
| **Slots 5–8** | **Insert ONLY** (no dedicated send/return strips) | **FX 5–8:** \`Dual TruEQ\` or \`Stereo TruEQ\` (gives up to **8 channels of 31-band GEQ** inserted onto Monitor Buses 1–6 and Main LR) or \`Ultimo / Leisure\` compressors |

### Essential Reverb Return EQ Trick
Open the **FX Return channels** (\`Aux/USB / FX Ret\` layer) and engage a **Low Cut / Shelf below \`150–200 Hz\`** and a **High Cut / Shelf above \`7–8 kHz\`** ("Abbey Road reverb EQ").`,
    why: 'Filtering lows and ultra-highs off reverb returns stops kick/vocal plosive mud from booming around the room for 2 seconds and prevents vocal "S" sibilance from triggering bright metallic splashiness.',
    safetyOrTip: 'Never send an FX Return back into its own Mix Bus (Bus 13–16) on Sends-on-Fader — doing so creates an instant runaway electronic feedback loop!',
    followUps: [
      'Should I tune monitors and FOH with the M32 6-band Bus PEQ or a 31-band TruEQ?',
      'Explain the Sends on Fader workflow on the Midas M32.',
    ],
  },
  {
    id: 'm32-scenes-snippets',
    capability: 'm32',
    categoryLabel: 'Midas M32 Show Control',
    title: 'Scenes, Snippets, Cues & Recall Safes on the Midas M32',
    summary: 'Protecting FOH EQ, preamp gains, and MC mics with Recall Safes while automating song-by-song changes via Snippets.',
    keywords: ['scenes', 'scene', 'snippets', 'snippet', 'cues', 'safes', 'recall', 'safe', 'show', 'automation'],
    phrases: ['recall safes', 'scenes and snippets', 'parameter safes', 'channel safes'],
    body: `The M32's **Show Control** window offers three levels of recall granularity:

1. **Scenes (100 slots)** — Complete console snapshots (every preamp, patch, EQ, bus, and routing table). Use **Scenes** for full band changeovers at festivals or distinct show acts.
2. **Snippets (100 slots)** — Surgical micro-snapshots that change **only the exact parameters & channels you tick** (e.g., changing ONLY FX 2 reverb decay from \`1.5 s\` to \`3.2 s\` and unmuting Ch 22 Acoustic Guitar for Song 3).
3. **Cues (500 entries)** — An ordered show Cue List that triggers a Scene and/or Snippet together with one \`GO\` button press.

### Must-Set **Recall Safes** Before Any Multi-Scene Show
Under \`SCENES → Param Safe\` and \`Chan Safe\`, check:
- **Main LR, Matrix 1–6 & Monitor GEQ Slots (FX 5–8):** So loading Band 2's scene doesn't wipe out the FOH room tuning or wedge ring-out you did this afternoon!
- **Walk-in Playback & Host / Pastor / Emergency Mic channels:** So turnover scenes never mute the host speaking on stage.
- **HA Preamp Safe** (during theatrical song-to-song scenes): Once gains are set at soundcheck, lock \`HA Config\` so a song scene recall doesn't revert a hot gain trim.`,
    why: 'Using full **Scenes** per song without Recall Safes overwrites live FOH rides and monitor tweaks you made two minutes ago. **Snippets** touch only the targeted FX/fader/mute delta while leaving your live mix undisturbed.',
    safetyOrTip: 'Always save a baseline **`Scene 00: Clean Zero / House Default`** before soundcheck AND save your soundchecked show scene immediately before doors open.',
    followUps: [
      'Give me a disciplined 30-minute band soundcheck workflow.',
      'How do Mute Groups 1–6 differ from DCA mutes?',
    ],
  },
  {
    id: 'm32-usb-recording',
    capability: 'soundcheck',
    categoryLabel: 'Midas M32 Recording',
    title: 'M32 USB Stick 2-Track Recorder & 32×32 Multitrack Virtual Soundcheck',
    summary: 'Recording clean WAV stereo mixes on the top-panel USB port and 32-channel multitracks + Virtual Soundcheck on the expansion card.',
    keywords: ['usb', 'record', 'recording', 'multitrack', 'virtual', 'soundcheck', 'card', 'xlive', 'wav', 'fat32'],
    phrases: ['usb recording', 'virtual soundcheck', '2-track usb', 'multitrack recording'],
    body: `The M32 has **two completely separate USB recording systems**:

### 1. Top-Panel USB Stick Recorder (\`VIEW\` next to USB port)
- Records uncompressed **16-bit WAV stereo** (at console sample rate \`44.1\` or \`48 kHz\`) onto a **FAT32-formatted** USB 2.0 drive (≤ 32 GB recommended, fast write speed).
- **Source & Level:** Patch from a dedicated **Matrix** (with gentle bus compression) rather than raw Main LR, and adjust Recorder \`Trim\` so loud peaks hit **\`-12\` to \`-6 dBFS\`** (0 dBFS clips harshly with zero recovery!).

### 2. Rear Expansion Card (X-USB / X-Live 32×32 Multitrack & Virtual Soundcheck)
- Connect rear USB-B to DAW (Reaper, Waves Tracks Live, Logic) at \`32-in / 32-out\`.
- **To Record Raw Pre-Processing Multitracks:** In \`ROUTING → Card\`, assign \`Outputs 1–32 = AES50-A 1–32\` (or \`Local 1–32\`).
- **To Run Virtual Soundcheck:** Switch \`ROUTING → Input (Home)\` blocks 1–32 from \`AES50-A\` to \`Card 1–32\`. Play back from DAW — every channel's EQ, gate, comp, FX, and wedge mix responds identically to the live band!`,
    why: 'Switching Input blocks between `AES50-A` and `Card` bypasses the analog mic preamps cleanly so you can dial in EQ, compression, and FX scenes for 2 hours in an empty venue without tiring the musicians\' voices or ears.',
    safetyOrTip: 'CRITICAL: Switch `ROUTING → Input` back from `Card 1–32` to `AES50-A / Local` right after Virtual Soundcheck — leaving `Card` patched is a classic reason every stage mic looks "dead" when the band walks out!',
    followUps: [
      'A microphone channel has no sound at FOH on my M32.',
      'How do I route a separate stereo livestream / broadcast mix on the M32?',
    ],
  },
  {
    id: 'm32-talkback',
    capability: 'm32',
    categoryLabel: 'Midas M32 Comms & Test',
    title: 'Talkback A/B Routing & Built-In Pink Noise / Sine Oscillator',
    summary: 'Configuring stage vs crew talkback buses, Auto-Dim, and safely running the M32 oscillator for PA verification.',
    keywords: ['talkback', 'talk', 'oscillator', 'pink', 'noise', 'sine', 'comms', 'iem'],
    phrases: ['talkback mic', 'pink noise', 'oscillator safety', 'talk a', 'talk b'],
    body: `Press \`VIEW\` in the **TALKBACK** section to configure communication and test tones:

- **Talkback A vs Talkback B:**
  - Set **Talk A** (non-latching push-to-talk) → All **IEM & Wedge Monitor Buses (1–10)** so you can speak clearly to musicians between songs.
  - Set **Talk B** → **Stage Tech / Band Leader IEM only** (or FOH-to-Monitors intercom bus) for private crew cues during songs.
  - Enable **\`Auto-Dim\`** so FOH nearfields/headphones drop by \`20 dB\` whenever you hold Talkback.
- **Oscillator (\`MONITOR → Oscillator\` tab):**
  - Generates **Pink Noise** (equal energy per octave for PA spectrum/zone checks), **White Noise**, or **\`Sine 100 Hz / 1 kHz\`** (line & gain calibration).`,
    why: 'Separating Talk A (all band) from Talk B (MD/tech IEM) lets you troubleshoot a dead DI with a stage tech mid-song without distracting the lead vocalist.',
    safetyOrTip: 'HEARING SAFETY: Always turn the **Oscillator Level knob all the way down (`-∞`)** BEFORE selecting a destination bus and pressing `Engage`, then bring it up slowly to `-20 dBFS` — full-scale sine/pink noise blasts into IEMs or horns can cause permanent hearing damage or blown HF drivers.',
    followUps: [
      'How do I ring out floor monitors before the musicians arrive?',
      'Explain PFL vs AFL solo monitoring on the Midas M32.',
    ],
  },
  {
    id: 'm32-monitoring-solo',
    capability: 'm32',
    categoryLabel: 'Midas M32 Monitoring',
    title: 'Solo Bus: PFL vs AFL Monitoring & Engineer IEM Cueing',
    summary: 'When to use Pre-Fader Listen (mono gain check) versus After-Fader Listen (stereo in-place bus cueing) on M32.',
    keywords: ['solo', 'pfl', 'afl', 'cue', 'headphones', 'monitor', 'meters', 'iem'],
    phrases: ['pfl vs afl', 'pre fader listen', 'after fader listen', 'solo mode'],
    body: `Open \`VIEW\` in the **MONITOR** section to control how the M32 **SOLO** buttons behave in your headphones / cue wedge:

| Mode | Signal Tap | Stereo / Pan | Best Used For |
| --- | --- | --- | --- |
| **PFL** (Pre-Fader Listen) | Pre-fader, mono | Mono center | **Input channels:** Checking raw mic preamp level on the big Main/Solo meter (\`-18 dBFS\` nominal) and listening for crackles/hum while channel is muted at FOH |
| **AFL** (After-Fader Listen) | Post-fader, stereo pan intact | True stereo | **Stereo IEM Mix Buses, Subgroups, Matrices & Main LR:** Hearing the exact stereo pan, balance, and post-fader level the musician hears in their ears |

### Recommended M32 Monitor Tab Setup
- **Channel Solo = \`PFL\`** (so pressing Solo on muted Ch 5 lets you check gain silently before unmuting).
- **Mix Bus / DCA Solo = \`AFL\`** (crucial when mixing stereo IEMs — PFL on a bus ignores the bus master fader and collapses stereo panning!).`,
    why: 'If Mix Bus Solo is accidentally left on mono `PFL`, a stereo IEM mix you dial in on headphones sounds narrow and center-panned to you while blasting wide/hot in the artist\'s wireless pack.',
    safetyOrTip: 'Check the big **`CLEAR SOLO`** button before walking away — leaving a quiet channel soloed won\'t affect FOH XLRs, but confuses your console main meter readout.',
    followUps: [
      'Explain digital gain staging and why -18 dBFS headroom matters on the Midas M32.',
      'Explain the Sends on Fader workflow on the Midas M32.',
    ],
  },

  /* ================================================================== */
  /* 13–21: CORE LIVE AUDIO ENGINEERING CONCEPTS                        */
  /* ================================================================== */
  {
    id: 'concept-gain-staging',
    capability: 'concepts',
    categoryLabel: 'Audio Fundamentals',
    title: 'Digital Gain Staging & Headroom (-18 dBFS = 0 VU Nominal)',
    summary: 'How to set M32 preamp gains so channels sit cleanly in the green/amber zone with 18 dB of transient headroom and smooth fader resolution.',
    keywords: ['gain', 'staging', 'headroom', 'dbfs', 'dbu', 'vu', 'clip', 'clipping', 'nominal', 'unity', 'level', 'trim'],
    phrases: ['gain staging', '-18 dbfs', 'digital headroom', 'set preamp gain', '0 vu'],
    body: `Unlike analog tape (which saturates gently above \`0 VU\`), digital A/D converters clip hard at **\`0 dBFS\`**. On the Midas M32, analog nominal operating level (\`+4 dBu / 0 VU\`) calibrates to roughly **\`-18 dBFS\`** on the digital meter (where green transitions toward the first amber LED).

### Fast 4-Step M32 Gain Staging Routine
1. **Disengage compressor/makeup gain** and press **\`SOLO\` (PFL)** on the input channel.
2. Ask the musician to play or sing at **real performance loudness** (chorus energy, not polite soundcheck volume!).
3. Turn the **HA Gain** knob until average body sits around **\`-24\` to \`-18 dBFS\`** and the loudest transient hits (snare rimshots, vocal belts) peak around **\`-12\` to \`-9 dBFS\`** — never lighting the red \`CLIP\` LED.
4. Place your important lead channel faders near **\`0 dB\` (unity)** where the physical fader scale has its finest logarithmic resolution (\`~1 dB\` per few millimetres, vs \`10 dB\` jumps down at \`-40 dB\`).`,
    why: 'Leaving `12–18 dB` of headroom above `-18 dBFS` guarantees that adrenaline-fuelled show peaks (+6 to +10 dB louder than soundcheck!) never clip the stagebox A/D converter, while keeping signal ~90 dB above the Midas PRO preamp noise floor.',
    safetyOrTip: 'If a channel fader must sit down at `-35 dB` just to blend into the mix, your preamp gain (or DI pad) is too hot; if the fader is pushed to `+10 dB` and still quiet, raise preamp gain instead.',
    followUps: [
      'My audio is distorting even though the M32 fader is down — how do I fix it?',
      'Explain PFL vs AFL solo monitoring on the Midas M32.',
      'Give me a disciplined 30-minute band soundcheck workflow.',
    ],
  },
  {
    id: 'concept-feedback',
    capability: 'concepts',
    categoryLabel: 'Acoustics & Live Sound',
    title: 'Acoustic Feedback Physics & Maximising Gain Before Feedback (GBF)',
    summary: 'Why feedback loops form, critical distance, polar pattern null angles (cardioid vs supercardioid), and why physics beats over-EQing.',
    keywords: ['feedback', 'gbf', 'gain', 'loop', 'polar', 'cardioid', 'supercardioid', 'null', 'distance', 'pag', 'nag'],
    phrases: ['gain before feedback', 'feedback physics', 'polar pattern', 'wedge placement', 'supercardioid wedge'],
    body: `Acoustic feedback occurs whenever a frequency returning from a loudspeaker into an open microphone reaches **unity loop gain (\`≥ 0 dB\`) in phase**, causing runaway regeneration.

### The 4 Levers That Double Your Gain Before Feedback (Physics First!)
| Lever | Action | Acoustic Gain Won |
| --- | --- | --- |
| **1. Source-to-Mic Distance** | Move singer's lips from \`15 cm\` to \`3–5 cm\` off the grille (inverse-square law) | **+6 to +10 dB** cleaner vocal before feedback! |
| **2. Polar Pattern Null Geometry** | **Cardioid** (SM58, e835): place single wedge directly behind mic (\`180°\`).<br>**Supercardioid** (Beta 58A, sE V7, KSM9): has a rear pickup lobe at \`180°\`! Place dual wedges at **\`120°–135°\` off-axis** | **+6 to +12 dB** rejection in the null |
| **3. Number of Open Mics (NOM)** | Every doubling of identical open mics loses **\`3 dB\`** of GBF (\`2 → -3 dB\`, \`4 → -6 dB\`, \`8 → -9 dB\`) | Mute unused mics or use \`EXP2\` expanders |
| **4. Surgical Notch EQ (3–5 cuts max)** | Cut only the top 3–4 narrow resonant peaks (\`Q 6–10\`, \`-3\` to \`-6 dB\`) | **+3 to +6 dB** usable headroom |`,
    why: 'Hacking 12+ bands down on a graphic EQ merely acts as a jagged volume knob — once every band is cut, you haven\'t gained headroom, you\'ve just hollowed out vocal intelligibility so the singer asks for "more me in the wedge," restarting the feedback cycle.',
    safetyOrTip: 'Never compress a channel BEFORE its monitor wedge tap: 6 dB of gain reduction reduces vocal loudness when singing, and instantly releases +6 dB of open-mic sensitivity the split second the singer stops!',
    followUps: [
      'How do I stop feedback in stage wedges quickly?',
      'How do I ring out floor monitors before the musicians arrive?',
      'Should I tune monitors with the M32 6-band Bus PEQ or a 31-band TruEQ?',
    ],
  },
  {
    id: 'concept-phase-polarity',
    capability: 'concepts',
    categoryLabel: 'Audio Fundamentals',
    title: 'Phase vs Polarity (Ø Button), Comb Filtering & the 3:1 Rule',
    summary: 'Understanding 180° polarity inversion versus time-of-arrival phase interference when multi-miking drums, guitars, or podiums.',
    keywords: ['phase', 'polarity', 'invert', 'button', 'comb', 'filtering', '3:1', 'bleed', 'cancellation', 'snare', 'di'],
    phrases: ['phase vs polarity', 'comb filtering', '3:1 rule', 'polarity button', 'phase cancellation'],
    body: `Engineers casually say "flip the phase," but **Polarity** and **Phase** are two distinct phenomena requiring different fixes:

- **Polarity (\`Ø\` button on M32):** An instantaneous, frequency-independent **\`180°\` voltage flip** (positive peaks become negative troughs). Needed when two mics face opposite sides of one vibrating membrane — classic examples: **Snare Top vs Snare Bottom**, **Kick Inside vs Front Head**, or an inverse-wired XLR pin 2/3 adapter.
- **Phase (Time Delay):** A frequency-dependent offset caused by **different arrival times** (\`Δt\`) of the same source reaching two microphones (or a Bass DI arriving \`3 ms\` ahead of a miked bass cab!). Summing delayed copies creates **comb filtering** — deep cancellations at \`f = 1 / (2·Δt)\` and odd multiples, sounding hollow, thin, and "phaser-like."

### Fixing Phase & Polarity on Stage
1. **The 3:1 Microphone Rule:** Keep adjacent open microphones (lecterns, choir, horns) at least **3× farther from each other** than each mic is from its own source (\`>9 dB\` bleed rejection eliminates audible comb filtering).
2. **Dual-Mic / DI+Amp Check:** Solo both channels together at equal loudness, toggle **\`Ø\`** on one channel — **whichever position has MORE low-end weight and punch is correct**. For DI + Amp, delay the DI channel by \`1–3 ms\` on M32 to time-align with the speaker cone + mic gap.`,
    why: 'Flipping `Ø` cannot cure a `2.5 ms` time gap (because `2.5 ms` is `180°` out of phase at `200 Hz`, `360°` in phase at `400 Hz`, and `540°` out again at `600 Hz`!) — time gaps require physical mic repositioning or M32 channel input delay.',
    safetyOrTip: 'For dual lectern "VIP gooseneck" setups: never leave both mics unmuted simultaneously! Keep one active and the second patched muted as a hot spare.',
    followUps: [
      'My mix sounds thin and hollow — how do I check for polarity cancellation?',
      'What are solid M32 starting settings for snare top and bottom?',
    ],
  },
  {
    id: 'concept-phantom-power',
    capability: 'concepts',
    categoryLabel: 'Electrical & Mic Safety',
    title: '+48V Phantom Power: When to Use It & Essential Safety Rules',
    summary: 'How +48V DC travels over balanced XLR lines, which devices need it, and how to prevent loud pops or blown consumer outputs.',
    keywords: ['phantom', '48v', '+48v', 'condenser', 'ribbon', 'active', 'di', 'dynamic', 'laptop', 'trs'],
    phrases: ['phantom power', '+48v safety', '48v phantom', 'ribbon mic phantom'],
    body: `**+48V Phantom Power** applies \`+48 V DC\` equally onto **XLR Pin 2 (Hot) and Pin 3 (Cold)** referenced to **Pin 1 (Shield/Ground)** through precision \`6.81 kΩ\` current-limiting resistors.

| Device Type | Needs +48V? | What Happens If +48V Is On? |
| --- | --- | --- |
| **Condenser mics** (overhead, choir, lapel receiver-less, studio vox) | **YES** | Required to polarise capsule & power impedance converter |
| **Active DI boxes** (Radial J48, BSS AR-133, Countryman Type 85) | **YES** | Powers internal FET buffer (unless running on 9V battery) |
| **Modern moving-coil dynamic mics** (SM58, SM57, Beta 52, e906) | **No** | Safe if XLR cable is balanced & wired properly (0 V differential across coil), though best left OFF |
| **Passive DI boxes & Wireless Receivers** | **No** | Keep OFF (some wireless XLR mic-out jacks dislike +48V) |
| **Vintage/Passive Ribbon mics & 3.5mm-to-XLR Laptop cables** | **DANGER — NO!** | **Can stretch/destroy a ribbon element or fry a laptop/phone headphone DAC chip!** |

### Mandatory +48V Switching Sequence on M32
1. **MUTE** the channel (and pull fader down) FIRST.
2. Plug the XLR cable firmly into the mic/DI **before** turning \`+48V\` ON.
3. Engage \`+48V\`, wait **3–5 seconds** for the DC coupling capacitors to charge and settle, then unmute.`,
    why: 'Toggling +48V or hot-plugging an XLR on an unmuted live PA sends a massive full-bandwidth DC step transient (`0 dBFS` crack!) straight into your HF horn drivers and subwoofer amps.',
    safetyOrTip: 'SAFETY RULE: Never use a "3.5mm stereo minijack to dual XLR" adapter cable directly into console mic inputs — one accidental +48V press destroys the laptop/phone audio board. Always go through a **passive stereo DI box**!',
    followUps: [
      'When should I choose a passive DI vs an active DI box?',
      'Explain balanced vs unbalanced audio lines and XLR pinout.',
    ],
  },
  {
    id: 'concept-di-boxes',
    capability: 'concepts',
    categoryLabel: 'Stage Hardware',
    title: 'DI Boxes: Passive vs Active, Impedance Matching, Pads & Ground Lift',
    summary: 'Choosing the right Direct Injection box for keyboards, laptops, acoustic piezoes, and bass guitars.',
    keywords: ['di', 'direct', 'box', 'passive', 'active', 'impedance', 'hiz', 'piezo', 'pad', 'ground', 'lift', 'radial'],
    phrases: ['passive vs active di', 'di box', 'direct box', 'ground lift', 'active vs passive'],
    body: `A **DI (Direct Injection) Box** converts a high-impedance (\`Hi-Z\`), unbalanced \`1/4" TS\` instrument or consumer signal into a low-impedance (\`Lo-Z ~150 Ω\`), balanced \`XLR\` mic-level signal capable of driving \`100 m\` snakes cleanly without high-frequency loss or ground hum.

### Rule of Thumb: Opposite Electronics!
- **Active Source → Passive Transformer DI** (e.g., Radial ProDI / JDI):
  - *Sources:* Keyboards, synths, laptops/playback interfaces, electronic drum modules, active-preamp bass/acoustic guitars.
  - *Why:* Hot line-level outputs won't clip a passive audio transformer cleanly, no +48V is needed, and the magnetic transformer provides **100% galvanic DC isolation** against ground loops!
- **Passive Source → Active FET DI** (e.g., Radial J48, Countryman Type 85, BSS AR-133, +48V required):
  - *Sources:* Vintage passive Fender Precision/Jazz Bass pickups, raw passive piezo acoustic pickups, Rhodes electric piano.
  - *Why:* High input impedance (\`≥ 1 MΩ\`) prevents pickup "loading," preserving natural top-end sparkle and low-end fullness.

### Using the Two Switches on Every DI
- **\`PAD (-15 / -20 dB)\`:** Engage immediately if keyboards, DJ mixers, or active basses sound crunchy/distorted even when your M32 preamp gain is turned all the way down.
- **\`GROUND / LIFT\`:** Disconnects XLR **Pin 1** inside the DI to break 50/60 Hz ground loop currents between stage backline amps and FOH power (completely safe electrically!).`,
    why: 'Plugging a passive guitar pickup straight into a low-impedance mic/line input (~2 kΩ) acts as a passive low-pass filter on the inductive pickup coil, robbing all transient snap and treble before it ever reaches the console.',
    safetyOrTip: 'Carry a dedicated stereo passive AV DI (with 3.5mm, RCA, and 1/4" inputs) in your FOH workbox for last-minute presenter laptops and walk-in phones.',
    followUps: [
      'How do I diagnose and safely eliminate a 50/60 Hz ground loop hum?',
      '+48V phantom power safety precautions for laptops and mics.',
    ],
  },
  {
    id: 'concept-balanced-lines',
    capability: 'concepts',
    categoryLabel: 'Audio Fundamentals',
    title: 'Balanced vs Unbalanced Audio Lines & XLR / TRS Pinout',
    summary: 'How Common-Mode Rejection (CMRR) cancels stage interference over long XLR and TRS cable runs.',
    keywords: ['balanced', 'unbalanced', 'xlr', 'trs', 'ts', 'cmrr', 'pinout', 'pin1', 'pin2', 'pin3', 'cable'],
    phrases: ['balanced vs unbalanced', 'xlr pinout', 'common mode rejection', 'trs vs ts'],
    body: `### Standard Balanced Pinout (AES14 / IEC 60268)
- **Pin 1 (XLR) / Sleeve (TRS):** Chassis Ground / Cable Shield
- **Pin 2 (XLR) / Tip (TRS):** Signal **Hot (+)** (in-polarity)
- **Pin 3 (XLR) / Ring (TRS):** Signal **Cold (−)** (inverted-polarity copy)

### How Differential Noise Cancellation Works
1. At the source, Pin 2 carries \`+Audio\` and Pin 3 carries \`-Audio\`.
2. Along a \`50 m\` stage run next to lighting dimmers and LED wall power cables, electromagnetic interference (\`+Noise\`) induces **equally in the same polarity** onto both twisted inner conductors: \`Pin 2 = +Audio + Noise\`, \`Pin 3 = -Audio + Noise\`.
3. At the M32 differential input amp, Pin 3 is subtracted from Pin 2:
   \`(+Audio + Noise) − (−Audio + Noise) = 2×Audio + 0 Noise\`!

### Practical Cable Length Limits
- **Unbalanced (\`TS\` guitar cable, RCA, 3.5mm):** Keep **under \`4.5–6 m (15–20 ft)\`** — longer runs act as RF antennas and lose highs via cable capacitance. Convert to balanced XLR via a DI box on stage!
- **Balanced (\`XLR\` / \`1/4" TRS\`):** Cleanly runs **\`100+ metres\`**.`,
    why: 'Remember that a `1/4" TRS` cable is just 3 conductors: used mono between balanced line gear it carries **one balanced mono channel**, whereas plugged into a headphone jack it carries **two unbalanced stereo channels (L/R)**! Plugging a stereo headphone feed into a single balanced TRS mono input cancels out everything panned center (lead vocals, kick, snare)!',
    safetyOrTip: 'Hearing vocals vanish while wide stereo guitars remain on a presenter\'s video playback? Someone plugged an unbalanced stereo TRS cable into a single mono balanced input — split L and R into a stereo DI instead!',
    followUps: [
      'How do I diagnose and safely eliminate a 50/60 Hz ground loop hum?',
      'When should I choose a passive DI vs an active DI box?',
    ],
  },
  {
    id: 'concept-subwoofers-crossover',
    capability: 'routing',
    categoryLabel: 'PA System Design',
    title: 'Subwoofer Crossover Alignment & Aux-Fed / M-C Subs on M32',
    summary: 'Setting acoustic main-to-sub crossovers (80–100 Hz) and using M32 Mono/Center (M/C) bus for cleaner low end.',
    keywords: ['sub', 'subs', 'subwoofer', 'subwoofers', 'crossover', 'aux', 'fed', 'mc', 'lpf', 'rumble', 'lowend'],
    phrases: ['aux fed subs', 'aux-fed subs', 'subwoofer crossover', 'm/c subs', 'sub alignment'],
    body: `### Typical Main / Subwoofer Crossover Starting Points
- **Crossover Region:** Usually **\`80–100 Hz\`** with matching **\`24 dB/oct Linkwitz-Riley (LR24)\`** filters in your loudspeaker processor / active speaker DSP (always follow the speaker manufacturer's factory preset first!).
- **Phase Alignment at Crossover:** Play pink noise or an \`80–90 Hz\` sine/kick loop at equal loudness from Mains and Subs. If flipping sub polarity (\`Ø\`) causes a **deep null/drop** at the crossover frequency when standing at FOH, your arrival times are already aligned — flip polarity back to normal for maximum summation (\`+6 dB\`)!

### Setting Up **M/C (Aux-Fed) Subwoofers** on Midas M32
1. Go to \`SETUP → Config\` and enable **\`M/C depends on Main L/R\`** (so Main fader controls both tops and subs together!).
2. Patch **Main M/C** (with a \`HCut / LPF\` around \`95 Hz\` on M/C EQ if feeding full-range amps) to your Subwoofer output XLR (e.g., \`Out 14\`).
3. On **every vocal, speech, guitar, overhead, and snare channel**: leave the **\`Mono/Center\`** bus assign button **OFF**!
4. Turn **\`Mono/Center\` ON** (and set \`M/C Level\` near \`0 dB\`) **ONLY** for channels that genuinely belong in subwoofers: **Kick, Bass, Keys/Synth, Floor Tom, Playback Tracks**.`,
    why: 'Even with a `100 Hz` 12/24 dB/oct channel HPF, footsteps on hollow stages, mic stand thumps, and vocal plosives still leak substantial `50–80 Hz` energy into standard LR-fed subwoofers. M/C-fed subs keep 25+ non-bass mics physically disconnected from the sub amps, tightening kick and bass impact dramatically.',
    safetyOrTip: 'Place left/right ground-stacked subs together in a center mono cluster where venue sightlines allow — wide L/R spaced subs create severe "power alley" peaks down the middle aisle and deep bass nulls 2–3 metres off-center.',
    followUps: [
      'How do I route Main LR into M32 Matrices for front fills and delay speakers?',
      'My live band mix sounds muddy in the low-mids — how should I clean it up?',
    ],
  },
  {
    id: 'concept-mic-patterns',
    capability: 'concepts',
    categoryLabel: 'Microphones',
    title: 'Microphone Polar Patterns & Managing Proximity Effect',
    summary: 'Choosing Cardioid, Supercardioid, or Omni mics for stage conditions and taming close-mic bass boost.',
    keywords: ['cardioid', 'supercardioid', 'hypercardioid', 'omni', 'omnidirectional', 'proximity', 'effect', 'polar', 'pattern', 'plosive'],
    phrases: ['polar patterns', 'proximity effect', 'cardioid vs supercardioid', 'omni lavalier'],
    body: `| Polar Pattern | Rejection Null Angle | Proximity Bass Boost? | Best Live Applications |
| --- | --- | --- | --- |
| **Omnidirectional** | None (\`360°\` equal) | **None** (natural flat lows regardless of distance) | Theatre hairline/earset mics in IEM/distributed PA rooms, room/audience ambience mics |
| **Cardioid** | **\`180°\`** (directly behind) | Moderate below \`200 Hz\` inside \`10 cm\` | Vocals with a single floor wedge straight ahead (SM58, e935), guitar cabs, toms |
| **Supercardioid** | **\`125°–130°\`** (small lobe at \`180°\`!) | Strong below \`250 Hz\` right on grille | Loud stages with dual wedges angled off-axis (Beta 58A, sE V7, Beta 57A), snare |

### Taming Proximity Effect
All directional (pressure-gradient) microphones exhibit **Proximity Effect**: low frequencies (\`80–250 Hz\`) rise by \`+6\` to \`+12 dB\` when a singer works right on the grille ("eating the mic").
- Apply a **High-Pass Filter (\`80–130 Hz\`)** PLUS a gentle **Low Shelf or wide Bell cut (\`-2\` to \`-4 dB @ 160–220 Hz\`)** when a vocalist sings right on the grille — and ease that cut off if a presenter holds the mic at chest height (\`25 cm\` away)!`,
    why: 'A presenter holding a handheld SM58 down at their sternum loses all proximity warmth — leaving a singer\'s `130 Hz` HPF + `-5 dB @ 200 Hz` proximity cut engaged on that presenter makes their voice sound thin and papery.',
    safetyOrTip: 'Coach nervous presenters gently before showtime: "Rest the mic lightly against your chin or hold it one fist-width from your mouth, pointed at your lips — not down at your tie."',
    followUps: [
      'How do I stop feedback in stage wedges quickly?',
      'What starting HPF, EQ, and dynamics settings work best for a spoken-word lectern or lavalier mic?',
    ],
  },
  {
    id: 'concept-delay-alignment',
    capability: 'routing',
    categoryLabel: 'PA System Design',
    title: 'Delay Towers, Speed of Sound & Haas Precedence Alignment',
    summary: 'Calculating acoustic propagation delay (2.91 ms/m) and adding Haas precedence offset so sound localises to the stage.',
    keywords: ['delay', 'towers', 'haas', 'precedence', 'alignment', 'speed', 'sound', 'ms', 'metres', 'feet', 'matrix'],
    phrases: ['delay towers', 'haas effect', 'time alignment', 'calculate delay', 'under balcony'],
    body: `Sound travels through air (\`20 °C\`) at roughly **\`343 m/s\` (\`1,125 ft/s\`)**, while electricity travels down speaker cables almost instantaneously. Without output delay on rear/under-balcony fills, the rear audience hears the fill speaker **tens of milliseconds before** the main PA wavefront arrives, causing jarring slapback echo!

### Delay Calculation Formula
- **Metric:** \`Acoustic Delay (ms) = Distance (metres) × 2.915 ms/m\` *(approx. \`3 ms\` per metre)*
- **Imperial:** \`Acoustic Delay (ms) = Distance (feet) × 0.888 ms/ft\` *(approx. \`0.9 ms\` per foot)*
- **Total Matrix Delay = \`Acoustic Delay + 5 to 12 ms Haas Offset\`**

### Example (\`20 m\` from Main PA to Delay Speaker)
1. Pure geometric delay: \`20 m × 2.915 = 58.3 ms\`.
2. Add **\`+8 to +10 ms\` Haas Precedence Offset** → Set M32 Matrix Output Delay to **\`66–68 ms\`**.`,
    why: 'Because of the psychoacoustic **Haas (Precedence) Effect**, human ears localise the direction of a voice toward whichever wavefront arrives **first** (within a `5–30 ms` fusion window), even if the delayed fill speaker overhead is slightly louder! Adding `+8–10 ms` keeps the audience\'s eyes and sonic image anchored naturally to the performer on stage.',
    safetyOrTip: 'On M32, dial output delay directly on the **Matrix Output XLR** (`ROUTING → Out 1–16`, select output and turn the Delay encoder, displayed simultaneously in `ms`, `metres`, and `feet`!).',
    followUps: [
      'How do I route Main LR into M32 Matrices for front fills and delay towers?',
    ],
  },

  /* ================================================================== */
  /* 22–30: LIVE TROUBLESHOOTING GUIDES                                 */
  /* ================================================================== */
  {
    id: 'troubleshoot-feedback',
    capability: 'troubleshoot',
    categoryLabel: 'Troubleshooting',
    title: 'How to Stop Feedback in Stage Wedges & FOH Quickly',
    summary: 'Immediate live feedback rescue, ringing out floor monitors surgically, and fixing stage mic/wedge geometry.',
    keywords: ['feedback', 'wedges', 'wedge', 'monitors', 'monitor', 'squeal', 'ring', 'ringing', 'howl', 'howling', 'foldback', 'notch'],
    phrases: ['stop feedback', 'feedback in wedges', 'feedback in monitors', 'ring out wedges', 'monitor feedback'],
    body: `### Immediate Live Rescue (Mid-Show)
1. **Identify whether it is Wedges or FOH:** Watch the M32 input meters to see WHICH mic channel is lighting up solid, and pull that channel's **Monitor Bus send** (or FOH fader) down **\`2–3 dB\`** immediately to break the loop.
2. **Locate the ringing pitch by ear / M32 RTA:**
   - \`160–300 Hz\` ("wooo" low howl): Stage/cavity resonance or proximity boom → raise HPF or notch \`-4 dB\`.
   - \`600 Hz–1.2 kHz\` ("hooo" hollow horn honk): Classic floor wedge / cupped-mic ring.
   - \`2–4 kHz\` ("eeee" piercing whistle): Upper-mid horn/presence reflection.
   - \`6–10 kHz\` ("ssss" thin hiss-whistle): Condenser / supercardioid rear-lobe bounce.
3. **Cut surgically on the Monitor Bus 6-band PEQ (or inserted TruEQ GEQ):** Pull **\`-3\` to \`-6 dB\`** with a narrow **\`Q = 6 to 10\`** right on the ringing frequency (turn \`RTA\` overlay ON inside the M32 Bus EQ screen to spot the glowing vertical spike instantly!).

### Permanent Fixes Between Songs / Soundcheck
- **Check Wedge Angle vs Polar Pattern:** If using a **Beta 58A / sE V7 (Supercardioid)** with a single floor wedge straight at \`180°\`, angle the wedge **\`30°–45°\` off-center** into the mic's \`125°\` null!
- **Verify Monitor Tap is Pre-Compressor:** Never send compressed vocals to wedges.
- **Stop Cupping the Grille:** Wrapping hands around a vocal mic ball closes its rear phase-cancellation ports, turning a directional cardioid mic into an omnidirectional feedback machine!
- **Subtract instead of Adding:** When a singer asks for "more vocal in my wedge," turn **guitars/keys/drums DOWN \`3 dB\`** in their wedge first rather than pushing vocal past the feedback ceiling.`,
    why: 'A narrow `Q = 8` parametric notch removes less than 1/6th of an octave around the standing wave while leaving 95% of vocal clarity untouched, whereas pulling broad 1-octave sliders down makes the wedge quieter and duller without increasing headroom.',
    safetyOrTip: 'Hearing protection: Keep one hand on the Monitor Bus Master fader whenever deliberately raising gain to find ring frequencies during pre-show setup.',
    followUps: [
      'How do I ring out floor monitors before the musicians arrive on stage?',
      'Should I tune monitors with the M32 6-band Bus PEQ or a 31-band TruEQ?',
      'Explain acoustic feedback physics and gain before feedback.',
    ],
  },
  {
    id: 'troubleshoot-hum-buzz',
    capability: 'troubleshoot',
    categoryLabel: 'Troubleshooting',
    title: 'Diagnosing & Eliminating 50/60 Hz Hum, Buzz & Ground Loops',
    summary: 'Telling apart 50/60 Hz ground loop hum from dimmer/LED EMI buzz, and breaking loops safely with DI Ground Lift.',
    keywords: ['hum', 'humming', 'buzz', 'buzzing', 'ground', 'loop', 'earth', '50hz', '60hz', '120hz', 'dimmer', 'lift', 'noise'],
    phrases: ['ground loop', 'hum and buzz', '50/60 hz hum', '60hz hum', '50hz hum', 'stage buzz'],
    body: `### Step 1: Listen to the Character of the Noise
- **Smooth, low pure tone (\`50 Hz\` or \`60 Hz\`):** Classic **Ground Loop** between two mains-powered devices plugged into separate wall circuits (e.g. stage guitar amp/laptop charger vs FOH console power).
- **Raspy, chainsaw/frying buzz (\`100/120 Hz + upper harmonics\`):** Electromagnetic interference (EMI) from **triac lighting dimmers, cheap LED video wall PSUs, single-coil guitar pickups**, or an unbalanced cable / broken Pin 1 shield solder joint.

### Step 2: Fast Isolation & Safe Elimination
1. **PFL channels one by one** (or mute in halves) on M32 until the offending input channel is found.
2. **Press \`GROUND LIFT\` on that channel's DI box:** This lifts audio shield **Pin 1** while keeping balanced signal Pins 2 & 3 intact — fixes 90% of laptop, keyboard, and bass amp ground loops in 1 second!
3. **Laptop Hum Cure:** Unplug the laptop's 3-prong AC brick briefly to test — if the buzz vanishes on battery, the switching PSU is leaking ground current. Keep it plugged in for show battery safety, but run its audio through a **passive transformer stereo DI** with \`Ground Lift\` engaged!
4. **Cable Routing Check:** Separate analog audio lines from lighting/LED power feeders — if they must cross, cross at a **\`90°\` right angle**, never coiled parallel.`,
    why: 'When two pieces of gear connect to AC safety earth at distant outlets with slightly different earth potentials (even `50 mV`), current flows continuously along the XLR cable shield (Pin 1) and couples into audio. Transformer isolation + Audio Pin 1 Ground Lift stops audio-shield current without compromising mains electrical protection.',
    safetyOrTip: 'CRITICAL ELECTRICAL SAFETY: NEVER use a "cheater plug" or snap off the AC mains ground pin on a guitar amp, powered speaker, or console power cord! Removing safety earth creates a lethal electrocution hazard if an amp chassis faults.',
    followUps: [
      'When should I choose a passive DI vs an active DI box?',
      'Explain balanced vs unbalanced audio lines and XLR pinout.',
    ],
  },
  {
    id: 'troubleshoot-no-signal',
    capability: 'troubleshoot',
    categoryLabel: 'Troubleshooting',
    title: 'Dead Channel / No Signal at FOH Checklist (Midas M32)',
    summary: 'Rapid 60-second diagnostic flow separating stage/routing issues (no input meter) from console assignment mutes (meter moving, no PA sound).',
    keywords: ['dead', 'silent', 'no', 'signal', 'sound', 'working', 'muted', 'nothing', 'checklist', 'missing'],
    phrases: ['no signal', 'no sound', 'dead channel', 'channel not working', 'nothing coming out'],
    body: `Look directly at the **channel's vertical LED input meter** on your M32 first — that single clue cuts troubleshooting in half!

### Case A: Channel Input Meter is **NOT Moving** (Signal not reaching strip)
1. **\`ROUTING → Input\` Check:** Did you leave the console patched to \`Card 1–32\` after Virtual Soundcheck instead of \`AES50-A\` or \`Local\`? Check the channel's \`CONFIG → Source\` selector.
2. **\`+48V Phantom Power\`:** Is it a condenser mic or active DI (J48 / BSS / Countryman) missing \`+48V\`?
3. **AES50 Stagebox Lock:** Is the top-screen \`AES50-A\` status square solid **Green**?
4. **Stage Side:** Is there an inline **On/Off switch** on the handheld mic, a dead 9V battery in an acoustic preamp/active bass, muted wireless receiver, plugged into the wrong stagebox socket (e.g. Ch 13 vs 14), or faulty XLR cable?
5. **Gate Threshold:** Check the \`GATE\` meter — if input LED blinks green at the bottom of the channel strip but nothing passes, bypass the Noise Gate!

### Case B: Channel Input Meter **IS Moving**, But **No Sound at FOH**
1. **Main Bus \`Stereo (LR)\` Assign Button!** Select the channel and look at the **MAIN BUS** section left of the screen — is the **\`Mono/Center\`** button lit instead of **\`Stereo Bus\`**? *(Classic M32 trap!)*
2. **DCA Mute or DCA at \`-∞\`:** Check all 8 DCA faders — if Ch 12 belongs to \`DCA 3\`, and \`DCA 3\` is muted or pulled down, Ch 12 is completely silent at FOH even though its own Mute LED is dark!
3. **Mute Groups 1–6:** Check the 6 red Mute Group buttons at bottom right.
4. **Broken Insert:** Open \`CONFIG\` — is an **Insert** turned \`ON\` pointing to an empty FX slot or unpatched Aux cable?
5. **Output Path:** Are **Main LR** fader, **Matrix 1/2** feeds, or amp racks muted?`,
    why: 'Tracing strictly in signal-flow order (Stage → Input Patch → Preamp Meter → Gate/Insert → LR Bus Assign → DCA/Mute Group → Main/Matrix Out) solves dead channels in under 30 seconds under show pressure without wild button-mashing.',
    safetyOrTip: 'Pull the channel fader down to `-20 dB` BEFORE toggling +48V, flipping routing sources, or unmuting a DCA during troubleshooting so the signal doesn\'t roar into the room at full blast when it comes alive!',
    followUps: [
      'What is a DCA on the Midas M32?',
      'How do I connect and patch a Midas DL16 stagebox over AES50-A?',
    ],
  },
  {
    id: 'troubleshoot-distortion',
    capability: 'troubleshoot',
    categoryLabel: 'Troubleshooting',
    title: 'Fixing Distortion, Clipping & Crackling Live Audio',
    summary: 'Finding hidden overload stages before the M32 fader: wireless bodypack gain, active DI pads, preamp clip, and FX bus overload.',
    keywords: ['distortion', 'distorting', 'clip', 'clipping', 'crackle', 'crackling', 'overload', 'crunchy', 'pad', 'hot'],
    phrases: ['audio distorting', 'fix distortion', 'clipping channel', 'wireless distortion'],
    body: `If a channel sounds crunchy or distorted **even when you pull the M32 channel fader down**, the overload is happening **upstream of the fader**:

### Check Upstream Stages in Order
1. **Wireless Transmitter Internal Gain / AF Peak (Very Common!):** Look at the **wireless receiver front panel** (\`AF Peak\` meter) when the singer belts. If a belt clips the bodypack/handheld transmitter's internal preamp, turning down the M32 gain just turns down *already-clipped square waves*! Lower the transmitter sensitivity (\`-10\` or \`-15 dB\` in the mic/pack menu).
2. **DI Box Input Overload:** Active basses, keyboards, or DJ controllers clipping an active DI → press the **\`-15 / -20 dB PAD\`** button on the DI box on stage.
3. **M32 / DL16 Preamp Clip:** Check if the red \`CLIP\` LED tops out on loud hits; bring \`HA Gain\` down until peaks stay below \`-9 dBFS\`. *(Note: if \`HA Gain Split\` is enabled, turning down Digital Trim does NOT stop the analog stagebox preamp from clipping — turn down the physical HA stage gain!)*
4. **EQ Boost or Insert FX Clip:** Did a \`+12 dB\` EQ boost or an inserted plugin/GEQ push the internal path into clip? Check the FX rack input/output meters.
5. **Intermittent Crackle (Not Peak-Related):** Dying 9V battery inside an acoustic guitar/active bass, corroded 1/4" jack (wiggle test while muted!), or unshielded AES50 static clicks.`,
    why: 'Every gain stage in a chain has its own ceiling — once the earliest stage squares off the waveform, no downstream fader or compressor can restore the clipped peaks.',
    safetyOrTip: 'Set wireless receiver XLR output switch to **Mic Level** (not full `+18 dBu` Line Level) when plugging into DL16 XLR mic preamps, since DL16 inputs don\'t have a physical -20 dB pad relay ahead of their wide-range preamp.',
    followUps: [
      'Explain digital gain staging and why -18 dBFS headroom matters on the Midas M32.',
      'Wireless microphone dropouts and RF troubleshooting.',
    ],
  },
  {
    id: 'troubleshoot-muddy-mix',
    capability: 'troubleshoot',
    categoryLabel: 'Troubleshooting',
    title: 'Clearing Up a Muddy, Boomy or Cloudy Live Mix',
    summary: 'Subtractive cleanup across the 180–400 Hz mud zone, ruthless HPF discipline, kick/bass separation, and reverb HPFs.',
    keywords: ['mud', 'muddy', 'boomy', 'cloudy', 'boxy', 'murky', 'unclear', 'low-mid', 'lowmid', 'clutter'],
    phrases: ['muddy mix', 'boomy mix', 'clear up mud', 'boxy sound', 'low-mid buildup'],
    body: `Live mixes almost always turn muddy because **15+ channels pile energy into \`120–400 Hz\` simultaneously**, exciting the room's longest decay times.

### 5-Step Mud Cleanup Checklist
1. **Enforce High-Pass Filters (HPF) Everywhere:**
   - Vocals, electric/acoustic guitars, horns, snare, percussion: **HPF ON at \`80–130 Hz\`**.
   - Speech, choir, overheads (in small rooms): **HPF ON at \`120–250 Hz\`**.
   - Leave full sub-80 Hz bandwidth **only** for Kick, Bass, Synth sub, and Floor Tom.
2. **Carve the \`200–380 Hz\` Low-Mid Pileup:** Instead of boosting treble on everything (which gets fatiguing and triggers feedback!), make \`-2\` to \`-4 dB\` medium-Q (\`Q 1.5–2.5\`) dips around **\`220–350 Hz\`** on rhythm guitars, keys left-hand, vocal proximity boom, and boxy drum shells.
3. **Assign Kick vs Bass Lanes:** Decide who owns the bottom octave (e.g., Kick punch at \`60 Hz\` with a \`-3 dB\` pocket dip at \`85 Hz\`; Bass fundamental full at \`85–100 Hz\` with HPF at \`35 Hz\`).
4. **High-Pass Your Reverb Returns (\`FX 1–2\`):** Cut everything below **\`160–220 Hz\`** on the FX Return EQ so low-mid mud stops echoing around the room!
5. **Turn Down Stage Volume / Aux-Feed Subs:** Switch subwoofers to M/C bus so non-bass mics stop vibrating the sub cabinets.`,
    why: 'In reverberant gyms, churches, and halls, low-mids (`150–400 Hz`) decay 2–3× slower than high frequencies. Cutting 3 dB of 250 Hz buildup across five rhythm instruments sounds exactly like lifting a heavy blanket off the lead vocal without adding a single dB of harshness.',
    safetyOrTip: 'Periodically press **EQ Bypass** on individual channels to check your sanity — if you\'ve cut every band on a channel, reset and check mic placement first.',
    followUps: [
      'How do aux-fed subwoofers work using the M/C bus on the M32?',
      'How do I use the M32 4-band parametric EQ subtractively?',
      'My lead vocal sounds harsh or sibilant — how do I smooth it out?',
    ],
  },
  {
    id: 'troubleshoot-harsh-vocals',
    capability: 'troubleshoot',
    categoryLabel: 'Troubleshooting',
    title: 'Fixing Harsh, Piercing or Sibilant Live Vocals',
    summary: 'Pinpointing 2.5–4 kHz ear-fatigue bite versus 5.5–8 kHz sibilance ("S"/"T"), plus M32 De-Esser insert setup.',
    keywords: ['harsh', 'piercing', 'shrill', 'sibilant', 'sibilance', 'deesser', 'de-esser', 'bright', 'painful', 'bite', 'ess'],
    phrases: ['harsh vocals', 'harsh vocal', 'sibilant vocal', 'piercing vocal', 'de-esser on m32'],
    body: `Human hearing is most sensitive between **\`2.5 kHz\` and \`5 kHz\`** (Fletcher-Munson curves). At live show SPLs (\`90+ dBA\`), two distinct upper regions make vocals painful:

| Symptom | Offending Band | Surgical M32 Fix (Starting Point) |
| --- | --- | --- |
| **Piercing, nasal "ice-pick" bite** when singer belts loudly | **\`2.2 – 3.8 kHz\`** | Narrow-medium PEQ cut: **\`-2.5 to -4.5 dB\`**, \`Q = 2.0–3.5\` right on the resonant bark |
| **Sharp, splashy "SSS / TTT / SHH" consonants** | **\`5.5 – 8.0 kHz\`** | Insert M32 **\`Dual DeEsser\`** in FX 5–8 (attenuates ONLY during "S" hits without dulling vowels!), or narrow PEQ notch (\`Q = 4\`, \`-3 dB @ ~6.5 kHz\`) |
| **Brittle, paper-thin vocal lacking body** | Over-aggressive HPF / low-mid cut | Lower HPF back toward \`90–100 Hz\` or ease off your \`250 Hz\` cut so chest warmth balances the top end! |

### Don't Overlook PA Horn Compression!
If **every** channel sounds harsh above \`3 kHz\`, your PA horns may be running near thermal/driver distortion or reflecting off bare glass/brick walls — pull \`2.8–4 kHz\` down \`-2 dB\` gently on the **Main Matrix PEQ** rather than hacking every vocal mic.`,
    why: 'A static 6 dB shelf cut at 6 kHz makes a singer sound muffled with a lisp on every vowel, whereas inserting the M32 **DeEsser** (or Combinator multiband compressor) ducks `6–8 kHz` solely during sibilant bursts, preserving airy open vowels.',
    safetyOrTip: 'Bright budget condenser mics + heavy vocal compression exaggerate sibilance dramatically (because loud vowels get pushed down 6 dB while quiet "S" consonants pass through uncompressed!). Try a warm dynamic mic (SM58, sE V7, M80) for piercing singers.',
    followUps: [
      'Give me starting compressor and EQ settings for a female lead vocal on the Midas M32.',
      'Give me starting compressor and EQ settings for a male lead vocal on the Midas M32.',
    ],
  },
  {
    id: 'troubleshoot-thin-sound',
    capability: 'troubleshoot',
    categoryLabel: 'Troubleshooting',
    title: 'Fixing a Thin, Weak, Hollow or Distant Sound',
    summary: 'Checking polarity cancellation (stereo pairs, dual mics, main/sub crossover), over-high HPFs, and working distance.',
    keywords: ['thin', 'weak', 'hollow', 'distant', 'lacking', 'bassless', 'tinny', 'phasey'],
    phrases: ['thin sound', 'weak mix', 'hollow sound', 'no low end', 'distant vocal'],
    body: `When an instrument or whole PA unexpectedly loses all warmth and sounds thin or "inside a tin can," check these **4 culprits in order**:

1. **Out-of-Polarity Pair (\`Ø\` Cancellation — #1 Cause!):**
   - **Stereo Keys / Tracks / DI:** Did someone plug an unbalanced stereo \`1/4" TRS\` headphone output into a single balanced mono DI/channel? Or is one side of a stereo pair polarity-inverted? Pan both L & R temporarily to center — if the bass disappears in mono, press **\`Ø\`** on one side!
   - **Dual-Miked Source (Kick In/Out, Snare Top/Bot, Guitar DI+Mic):** Mute one of the two channels — if low end suddenly **comes BACK** when you mute the second mic, unmute it and press **\`Ø\`**!
   - **PA Main Left vs Right or Mains vs Subs:** Walk from Left speaker across the center aisle — if bass vanishes right down the center line, one side of your PA has a pin-2/3 reversed XLR cable or inverted amp polarity.
2. **HPF Rolled Up Too High:** Check \`CONFIG → Low Cut\` — was a \`250 Hz\` overhead HPF accidentally copy-pasted onto a bass, piano, or vocal channel?
3. **Mic Distance Too Far:** Moving a handheld dynamic mic from \`3 cm\` to \`30 cm\` drops low frequencies by \`~10 dB\` (loss of proximity effect) and fills the channel with boxy room reflections.
4. **Acoustic Guitar / Bass Active Preamp Battery:** A dying \`9V\` battery makes active instrument pickups thin and fizzy right before failing.`,
    why: 'Additive EQ boosting (`+10 dB @ 80 Hz`) cannot fix an out-of-polarity cancellation null (`-∞ dB`) — it only overdrives your amplifiers while the two speakers continue cancelling each other in the air!',
    safetyOrTip: 'Quick FOH sanity check: Solo Main LR in mono briefly before showtime to verify stereo keys, tracks, and overheads collapse cleanly without hollow comb-filtering.',
    followUps: [
      'What is the difference between phase and polarity (the Ø button)?',
      'Explain balanced vs unbalanced audio lines and XLR pinout.',
    ],
  },
  {
    id: 'troubleshoot-wireless',
    capability: 'troubleshoot',
    categoryLabel: 'Troubleshooting',
    title: 'Wireless Microphone & IEM Dropouts, Static Hits & RF Coordination',
    summary: 'Antenna line-of-sight, diversity placement, frequency group scanning, squelch, and bodypack placement.',
    keywords: ['wireless', 'rf', 'dropout', 'dropouts', 'static', 'antenna', 'paddle', 'iem', 'intermodulation', 'squelch', 'scan'],
    phrases: ['wireless dropouts', 'wireless mic cutting out', 'rf coordination', 'antenna placement'],
    body: `### Fast Fix Checklist for Wireless Dropouts & RF Hits
1. **Antenna Line-of-Sight (No Metal Walls!):** Receiver antennas must "see" the stage transmitters directly — **never bury whip antennas inside closed metal rack cases or under a table behind human bodies** (human bodies are mostly salt water and absorb UHF/2.4 GHz energy!). Elevate directional paddle/LPDA antennas above head height (\`~2 m\`), spaced \`0.5–1 m\` apart for true spatial diversity.
2. **Run a Fresh Group + Channel RF Scan:** With **all your own transmitters turned OFF** (and LED video walls + stage lighting turned **ON** — LED walls spew massive RF hash!), run an auto **Group Scan** on your primary receiver, then sync the remaining receivers to distinct channels **within that SAME compatible Group** to avoid intermodulation distortion (IMD).
3. **Never Stack IEM Transmitters Next to Mic Receiver Antennas:** Keep IEM transmit paddles at least **\`2–3 metres\` away** from wireless mic receive paddles so high-power IEM RF doesn't desensitise ("swamp") mic receiver front ends.
4. **Coax Cable Type:** Never use \`75 Ω\` video BNC cable for long antenna runs — use low-loss **\`50 Ω\` coax** (RG8X / LMR-400) and turn antenna distribution amp gain to \`0 dB / +3 dB\` (too much RF booster gain overloads receivers!).
5. **Transmitter Bodypack Hygiene:** Don't let beltpack whip antennas curl tightly against bare sweaty skin or get crushed under metal belt buckles; verify fresh branded alkaline/lithium batteries or calibrated rechargeables.`,
    why: 'Choosing random frequencies 0.5 MHz apart without using a manufacturer\'s pre-calculated **Group** causes two transmitters (`f1, f2`) to mix inside RF stages and generate mathematical intermodulation ghosts (`2·f1 − f2`) right on top of Singer #3\'s channel!',
    safetyOrTip: 'Avoid consumer 2.4 GHz wireless mics in crowded halls — 500 audience smartphones entering the room at doors-open will crush the 2.4 GHz Wi-Fi band even if soundcheck worked perfectly in an empty venue.',
    followUps: [
      'My wireless vocal is distorting even though the M32 fader is down.',
      'Help me plan an input list and spare backup mic strategy for a corporate VIP event.',
    ],
  },
  {
    id: 'troubleshoot-latency',
    capability: 'troubleshoot',
    categoryLabel: 'Troubleshooting',
    title: 'Digital Latency, Hollow IEM Comb Filtering & Slapback',
    summary: 'Keeping total mouth-to-IEM latency under 2–3 ms and diagnosing plugin/network roundtrip delays.',
    keywords: ['latency', 'delay', 'slapback', 'comb', 'iem', 'in-ear', 'plugins', 'daw', 'dante', 'usb'],
    phrases: ['digital latency', 'iem latency', 'hollow in-ears', 'usb plugin latency'],
    body: `### How Much Latency Performers Feel
- **M32 + DL16 Native Path:** Only **\`~0.8 ms\`** (M32) + **\`~0.3 ms\`** (AES50) = **\`~1.1 ms\` total** — completely imperceptible!
- **In-Ear Monitor Danger Zone (\`2.5 – 8 ms\`):** A singer hears their own voice instantly via **bone conduction inside their skull**, mixed with the delayed audio in their sealed IEM earpieces. At \`3–6 ms\` latency, those two signals comb-filter inside the singer's head, sounding hollow, metallic, and detached!
- **Floor Wedge / FOH Tolerance (\`> 10–15 ms\`):** Sound travelling \`3 m\` through air from a floor wedge already takes \`~9 ms\`, so wedges tolerate slightly more latency than sealed IEMs (above \`15–20 ms\`, rhythmic pocket starts feeling sluggish).

### Common Causes of Excess Live Latency
1. **External USB DAW Plugin Roundtrips:** Routing a live vocal out \`Card (USB)\` into a laptop DAW for pitch-correction/linear-phase EQ and back adds \`8–25 ms\`! Never put USB-roundtrip channels into a singer's IEM mix — split the raw mic onto a second zero-latency M32 channel purely for their IEMs!
2. **Stacked Digital Chains:** Digital wireless mic (\`2 ms\`) + Console (\`1 ms\`) + Digital loudspeaker DSP FIR filters (\`4 ms\`) + Digital wireless IEM (\`2 ms\`) all add up serially.`,
    why: 'Splitting a vocal input onto two M32 channels (Ch 20 = FOH with inserts/FX, Ch 32 = Direct zero-latency IEM feed) gives FOH total creative freedom without ever compromising the singer\'s internal pitch/timing feel.',
    safetyOrTip: 'Linear-phase EQs and look-ahead brickwall limiters introduce high algorithmic latency by design — stick to minimum-phase M32 channel/bus EQs for live stage monitoring.',
    followUps: [
      'Explain the Sends on Fader workflow on the Midas M32.',
      'How do M32 FX Slots 1–4 differ from Slots 5–8?',
    ],
  },

  /* ================================================================== */
  /* 31–34: EQ, COMPRESSION & DYNAMICS EXPLANATIONS                     */
  /* ================================================================== */
  {
    id: 'eq-guide',
    capability: 'eq-comp',
    categoryLabel: 'EQ & Dynamics',
    title: 'Parametric EQ Mastery on M32 (Subtractive First, Q Width, PEQ vs VEQ)',
    summary: 'Frequency band map (20 Hz–20 kHz), filter types (LCut, LShv, PEQ, VEQ, HShv, HCut), and cutting narrow vs boosting wide.',
    keywords: ['eq', 'equalizer', 'equaliser', 'peq', 'veq', 'q', 'bandwidth', 'shelf', 'hpf', 'lcut', 'hcut', 'subtractive', 'frequencies'],
    phrases: ['parametric eq', 'subtractive eq', 'peq vs veq', 'q width', 'frequency bands'],
    body: `### Live Engineer's Frequency Map
| Band | Range | Musical Role | Too Much Sounds Like… |
| --- | --- | --- | --- |
| **Sub-Bass** | \`20 – 60 Hz\` | Visceral chest rumble, synth sub, 5-string bass B | Amp-eating mud, stage thumps (HPF non-bass channels!) |
| **Bass** | \`60 – 200 Hz\` | Kick punch (\`60–80 Hz\`), bass/snare warmth (\`120–180 Hz\`) | Boomy, overpowering, masking vocal clarity |
| **Low-Mids** | \`200 – 500 Hz\` | Body & fullness | **Muddy, boxy, "cardboard drum" (\`250–400 Hz\`)** |
| **Mids** | \`500 Hz – 2 kHz\` | Fundamental note tone, bass finger growl (\`800 Hz\`) | Nasal, honky ("megaphone / telephone" \`800 Hz–1.2 kHz\`) |
| **Upper-Mids** | \`2 – 5 kHz\` | **Speech consonants, vocal projection, kick click** | **Harsh, piercing, ear-fatiguing (\`2.5–3.8 kHz\`)** |
| **Presence** | \`5 – 8 kHz\` | Clarity, stick definition | Sharp vocal sibilance ("SSS" @ \`6–7.5 kHz\`) |
| **Air** | \`8 – 20 kHz\` | Cymbal shimmer, breathy openness | Brittle hiss, stage bleed into vocal condensers |

### M32 Filter Shapes & Golden Rules
- **Cut Narrow (\`PEQ, Q = 2.0–6.0\`), Boost Wide (\`VEQ / Shelf, Q = 0.7–1.4\`):** Surgical narrow cuts excise ugly resonances invisibly; broad gentle boosts preserve natural phase & musicality. *(M32's **\`VEQ\`** emulates vintage proportional-Q curves where gentle boosts stay wide and sweet.)*
- **Subtractive EQ First:** Before boosting \`4 kHz\` to make a vocal clearer, cut \`250 Hz\` mud by \`-3 dB\` — removing masking energy increases perceived clarity **while giving you MORE headroom and gain before feedback!**`,
    why: 'Every `+3 dB` EQ boost doubles the power demanded at that frequency and pushes that band `+3 dB` closer to acoustic feedback and digital clipping. Subtractive cuts carve space for adjacent instruments while keeping mix bus headroom relaxed.',
    safetyOrTip: 'When sweeping with a boost to locate a nasty ring, boost only `+5 to +6 dB` (never `+15 dB` — *everything* sounds awful boosted +15 dB, tricking you into notching out healthy musical fundamentals!).',
    followUps: [
      'My live band mix sounds muddy in the low-mids — how should I clean it up?',
      'Explain how compressor threshold, ratio, attack, and release shape punch vs smoothness.',
    ],
  },
  {
    id: 'compression-guide',
    capability: 'eq-comp',
    categoryLabel: 'EQ & Dynamics',
    title: 'Live Compression Explained: Threshold, Ratio, Attack, Release & Parallel Mix',
    summary: 'How each M32 Dynamics parameter shapes transient punch versus smooth vocal levelling without causing stage feedback.',
    keywords: ['compressor', 'compression', 'threshold', 'ratio', 'attack', 'release', 'knee', 'makeup', 'parallel', 'rms', 'peak', 'gr'],
    phrases: ['compressor settings', 'how compression works', 'attack and release', 'threshold and ratio', 'parallel compression'],
    body: `A compressor is an automatic fast fader that reduces level once a signal exceeds **Threshold**. All numerical values below are **starting points — watch your Gain Reduction (GR) meter and adjust by ear**:

| Control | What It Does | Live Starting Guidance & Sonic Effect |
| --- | --- | --- |
| **Threshold** | dB level where compression begins | Lower until orange **GR meter shows \`2–5 dB\` on loud phrases** (0 dB on quiet verses so you don't squash dynamics flat) |
| **Ratio** | Slope above threshold (\`3:1\` = +3 dB in → +1 dB out) | \`2:1–3:1\` gentle glue (keys, acoustic) · \`3:1–4:1\` vocals & bass · \`4:1–6:1\` drum punch · \`10:1+\` peak limiting |
| **Attack** | **Transient shaper!** How fast gain drops (\`0–120 ms\`) | **Slow (\`15–35 ms\`):** Lets drum stick crack / guitar pick snap punch through *before* clamping body → **MORE punch!**<br>**Medium-Fast (\`5–12 ms\`):** Catches loud vocal surges smoothly |
| **Release** | How fast gain recovers (\`5–4000 ms\`) | **\`60–130 ms\`** for most live sources — fast enough to recover before the next syllable/drum hit, not so fast (\`<20 ms\`) that low bass waves distort |
| **Knee & Mode** | Transition smoothness & detector (\`Peak/RMS, Lin/Log\`) | **\`Knee 2–3 + RMS + Log\`** for transparent, musical vocals/bass; **\`Knee 0–1 + Peak\`** for fast transient drum control |
| **Mix %** | Built-in parallel dry/wet blend on M32! | Try \`70–80% Mix\` on drums to retain natural transient snap alongside thick sustain |`,
    why: '**Attack time** is the single most misunderstood live control: setting `0.5 ms` fast attack on a kick or snare crushes the initial transient click and makes drums vanish in a dense mix, whereas opening Attack to `20–30 ms` lets the initial `20 ms` transient spike punch right through while tightening the boomy tail.',
    safetyOrTip: 'Use **Makeup Gain** sparingly in live sound (`0` to `+2 dB` max)! Adding `+8 dB` of makeup gain raises stage bleed and ambient hiss by `+8 dB` every time the singer pauses.',
    followUps: [
      'Give me starting compressor and EQ settings for a female lead vocal on the Midas M32.',
      'Why use an EXP2/EXP3 expander instead of a hard noise gate on live drums and speech?',
    ],
  },
  {
    id: 'gates-expanders-guide',
    capability: 'eq-comp',
    categoryLabel: 'EQ & Dynamics',
    title: 'Noise Gates vs Expanders (EXP2/EXP3) & M32 Key Filters',
    summary: 'Eliminating tom rumble and speech mic bleed naturally without choppy cutoffs or cymbal false-triggers.',
    keywords: ['gate', 'gates', 'expander', 'exp2', 'exp3', 'exp4', 'ducker', 'duck', 'key', 'filter', 'hold', 'range', 'chatter'],
    phrases: ['expander vs gate', 'noise gate', 'key filter', 'drum gates', 'gate chatter'],
    body: `Every M32 channel includes a flexible Gate/Expander block with 5 modes (\`EXP2, EXP3, EXP4, GATE, DUCK\`):

### Why **Expanders (\`EXP2 / EXP3\`)** Beat Hard **\`GATE\`** Mode Live
- A hard **\`GATE\`** slams shut by \`-40 to -60 dB\` the instant a signal drops below Threshold — chopping off snare ghost notes, tom decay tails, and soft spoken syllables ("chattering").
- A downward **Expander (\`EXP2\` = 1:2, \`EXP3\` = 1:3)** gently turns the channel down \`6–15 dB\` during pauses (` + "`Range = 10–18 dB`" + `), pushing cymbal/stage bleed down cleanly while preserving natural decay!

### Stopping Cymbal False-Triggers with the **M32 Key Filter**
1. On Kick, Snare, or Tom channels, enable **\`Key Solo\`** briefly inside the Gate tab to listen to the detector sidechain.
2. Turn **\`Key Filter\` ON** (\`Band-pass / Solo\`) and tune the frequency to that drum's **fundamental thump** (e.g., Kick \`65 Hz\`, Rack Tom \`130 Hz\`, Floor Tom \`85 Hz\`).
3. Turn \`Key Solo\` OFF — loud crash cymbals right above the rack tom can no longer trick the tom gate into opening!

### Starting Gate/Expander Settings (Adjust Threshold by Ear!)
- **Toms (\`EXP3\` or \`GATE\`):** \`Attack 0.5 ms\` (instant so stick hit isn't shaved off!), \`Hold 40–80 ms\`, \`Release 250–450 ms\`, \`Range 18–25 dB\`.
- **Speech / Pastor Lavalier (\`EXP2\`):** \`Attack 2 ms\`, \`Hold 120 ms\`, \`Release 300 ms\`, \`Range 6–10 dB\` (quietly tucks AC/room noise down between sentences!).`,
    why: 'Limiting `Range` to `12–20 dB` (instead of the default `60 dB` brick-wall mute) prevents the jarring acoustic "vacuum effect" where stage cymbal bleed suddenly jumps in and out of the PA every time the drummer hits a tom.',
    safetyOrTip: 'Bonus trick: **`DUCK`** mode does the exact opposite — put `DUCK` on walk-in background music keyed from the Host/Announcer mic so music automatically dips `-12 dB` whenever the host speaks!',
    followUps: [
      'What are solid M32 starting EQ, gate, and compressor settings for kick, snare, and toms?',
      'What starting HPF, EQ, and dynamics settings work best for a spoken-word lectern or lavalier mic?',
    ],
  },
  {
    id: 'geq-vs-peq',
    capability: 'eq-comp',
    categoryLabel: 'EQ & Dynamics',
    title: '6-Band Bus Parametric EQ vs 31-Band TruEQ Graphic EQ on M32',
    summary: 'Choosing between surgical M32 Bus PEQ notches and inserted 31-band GEQ faders for monitors and FOH tuning.',
    keywords: ['geq', 'peq', 'trueq', 'graphic', '31-band', 'tuning', 'monitors', 'ringing', 'bus'],
    phrases: ['geq vs peq', 'graphic eq vs parametric', '31-band eq', 'trueq on m32'],
    body: `On the Midas M32, every Mix Bus (1–16), Matrix (1–6), and Main LR already has a **built-in 6-band full Parametric EQ** — and you can optionally insert a **31-band \`TruEQ\` Graphic EQ** from FX Slots 5–8.

| Criterion | **6-Band Bus Parametric EQ (PEQ)** | **31-Band Inserted TruEQ (GEQ)** |
| --- | --- | --- |
| **Frequency Accuracy** | **Exact to 1 Hz** (hits a \`682 Hz\` ring dead center instead of pulling both \`630 Hz\` and \`800 Hz\` sliders!) | Fixed 1/3-octave ISO centers (\`...500, 630, 800, 1k...\`) |
| **Q / Bandwidth Control** | Variable (\`Q 0.3\` gentle tone contour up to \`Q 10\` surgical feedback notch) | Fixed ~1/3-octave width |
| **Live Grab Speed** | Fast with M32 on-screen **RTA overlay** | Instant tactile muscle-memory via **\`GEQ ON FADERS\`**! |
| **FX Slot Cost** | Free on every bus | Uses 1 half of a Dual TruEQ slot in FX 5–8 |

### Pro Hybrid Workflow
Use the **6-band Bus PEQ** during soundcheck for surgical room modes, HPF/LPF contouring, and exact feedback frequencies; keep a **Dual TruEQ** inserted on your two loudest vocal front wedges so you can flip \`GEQ on Faders\` and grab a sudden mid-song squeal in 1 second without opening menus.`,
    why: 'M32\'s `TruEQ` algorithm compensates adjacent-band phase interaction far better than cheap analog GEQs, yet a fixed 1/3-octave slider still cuts ~23% bandwidth around a note — when a ring sits halfway between `630 Hz` and `800 Hz`, a single `Q = 8` PEQ notch preserves much more vocal body.',
    safetyOrTip: 'If you’ve used all 6 Bus PEQ bands purely fighting feedback on one wedge, stop EQing and inspect mic placement, polar pattern angle, or stage volume.',
    followUps: [
      'How do I stop feedback in stage wedges quickly?',
      'How do M32 FX Slots 1–4 differ from Slots 5–8?',
    ],
  },

  /* ================================================================== */
  /* 35–46: INSTRUMENT & VOCAL STARTING SETTINGS (ALL 12 WITH WHY!)     */
  /* ================================================================== */
  {
    id: 'settings-female-vocal',
    capability: 'starting-settings',
    categoryLabel: 'Starting Settings · Vocals',
    title: 'Female Lead & Backing Vocal — M32 Starting Settings',
    summary: 'Ear-first starting HPF, 4-band PEQ, and smooth RMS compressor settings for female vocals, with acoustic reasoning.',
    keywords: ['female', 'vocal', 'vocals', 'singer', 'soprano', 'alto', 'vox', 'lead', 'bgv', 'compressor', 'eq'],
    phrases: ['female vocal', 'female lead vocal', 'compressor settings for female vocal', 'eq for female vocal'],
    body: `*All values are **starting points** — listen in your room with your specific microphone and singer before touching EQ!*

### Recommended M32 Channel Strip Starting Point
| Section | Parameter | Starting Setting | Acoustic Purpose |
| --- | --- | --- | --- |
| **Preamp & HPF** | HA Gain / Low Cut | Peaks \`-12 dBFS\` · **HPF ON @ \`105–130 Hz\`** | Strips stage rumble & handling thumps well below female vocal fundamental (\`~175–220 Hz+\`) |
| **EQ Band 1 (Low-Mid)** | PEQ \`180–260 Hz\` | \`-1.5 to -3 dB\` (\`Q = 1.8\`) *if close-miked* | Controls handheld mic proximity warmth without thinning chest register |
| **EQ Band 2 (Upper-Mid)** | PEQ \`2.4–3.4 kHz\` | \`-2 to -4 dB\` (\`Q = 2.5–3.5\`) *on loud belts* | Smooths piercing upper-mid ear fatigue & horn bite when she belts high notes |
| **EQ Band 3 (Sibilance)** | PEQ \`6.0–7.8 kHz\` | \`-2 to -3 dB\` (\`Q = 4.0\`) *or DeEsser insert* | Tames sharp "S / T" sibilance (female sibilance sits slightly higher than male) |
| **EQ Band 4 (Air)** | High Shelf \`10–12 kHz\` | \`0 to +2 dB\` *(FOH only — skip on noisy stages)* | Optional silky breathiness on dark dynamic mics (SM58); leave flat on bright condensers |
| **Compressor** | Mode / Ratio / Knee | **\`COMP · RMS · Log\`** · **\`3:1\`** · **\`Knee 3\`** | Gentle, transparent levelling that follows musical loudness rather than clamping consonants |
| **Comp Timing** | Attack / Release / Thr | **\`Attack 10–15 ms\`** · **\`Release 80–110 ms\`** · **\`2–4 dB GR\`** | \`10–15 ms\` lets diction consonants articulate cleanly; recovers smoothly between phrases |`,
    why: 'Female singers often have a wide `15–20 dB` dynamic jump between intimate chest-voice verses and powerful head-voice chorus belts centered right in the `2.5–3.5 kHz` ear-sensitivity zone. Soft-knee `3:1` RMS compression catches chorus jumps smoothly, while a modest `2.8 kHz` dynamic/PEQ dip keeps high belts soaring and full rather than shrill.',
    safetyOrTip: 'Ask yourself: Is she on wedges or IEMs, and using a dynamic (SM58/sE V7) or condenser (KSM9/Beta 87)? Keep monitor sends tapped **Pre-Compressor** so her belt technique isn\'t fought by compressor gain reduction in her ears/wedge.',
    followUps: [
      'My lead vocal sounds harsh or sibilant — how do I smooth it out?',
      'Give me starting compressor and EQ settings for a male lead vocal on the Midas M32.',
      'How do I set up vocal reverb and tap-tempo delay in M32 FX Slots 2 & 3?',
    ],
  },
  {
    id: 'settings-male-vocal',
    capability: 'starting-settings',
    categoryLabel: 'Starting Settings · Vocals',
    title: 'Male Lead & Backing Vocal — M32 Starting Settings',
    summary: 'Starting HPF, proximity low-mid cleanup, intelligibility EQ, and compressor settings for male vocals.',
    keywords: ['male', 'vocal', 'vocals', 'singer', 'baritone', 'tenor', 'vox', 'lead', 'compressor', 'eq'],
    phrases: ['male vocal', 'male lead vocal', 'compressor settings for male vocal', 'eq for male vocal'],
    body: `*All values are **starting points** — adjust by ear for the singer's timbre, mic choice, and distance from the grille.*

### Recommended M32 Channel Strip Starting Point
| Section | Parameter | Starting Setting | Acoustic Purpose |
| --- | --- | --- | --- |
| **Low Cut (HPF)** | Frequency | **ON @ \`80–105 Hz\`** | Protects PA from plosives ("P/B" bursts) while keeping natural baritone/tenor chest weight (\`~100–150 Hz\`) |
| **EQ Band 1 (Proximity)** | PEQ \`150–230 Hz\` | \`-2 to -4 dB\` (\`Q = 1.6\`) | Clears close-mic proximity boom that clouds guitars and bass |
| **EQ Band 2 (Boxiness)** | PEQ \`350–500 Hz\` | \`-2 to -3.5 dB\` (\`Q = 2.2\`) | Removes hollow "singing inside a cardboard box / cupped grille" mud |
| **EQ Band 3 (Presence)** | VEQ / PEQ \`2.5–4.0 kHz\` | \`+1 to +2.5 dB\` *(or cut if harsh)* | Helps lyric consonants cut above distorted electric guitars; cut instead if singer has a raspy bark |
| **EQ Band 4 (Sibilance/Air)** | PEQ \`5.5–7.0 kHz\` or HShv \`10 kHz\` | Cut \`-2.5 dB @ 6 kHz\` if sibilant; \`+1.5 dB @ 10 kHz\` if dull | Male sibilance ("SH/S") often sits down around \`5–6.5 kHz\` |
| **Compressor** | Mode / Ratio / Knee | **\`COMP · RMS · Log\`** · **\`3.5:1\`** · **\`Knee 2–3\`** | Holds lyrics steady on top of a dense rhythm section |
| **Comp Timing** | Attack / Release / GR | **\`Attack 10–15 ms\`** · **\`Release 85–125 ms\`** · **\`3–5 dB GR\`** | Preserves natural consonant attack while controlling chorus bursts |`,
    why: 'Male chest fundamentals overlap directly with acoustic guitars, piano left-hand, and snare body (`140–250 Hz`). Cleaning out `180 Hz` proximity boom and `400 Hz` boxiness lets the vocal sit *forward* and intelligible without needing aggressive, feedback-prone treble boosts.',
    safetyOrTip: 'If a rock/rap vocalist cups the mic grille, a strong `600–900 Hz` honk spike immediately appears — pull `-4 dB` at `~750 Hz (Q = 2.5)` to rescue clarity.',
    followUps: [
      'Give me starting compressor and EQ settings for a female lead vocal on the Midas M32.',
      'How do I stop feedback in stage wedges quickly?',
    ],
  },
  {
    id: 'settings-speech',
    capability: 'starting-settings',
    categoryLabel: 'Starting Settings · Speech',
    title: 'Speech, Pastor, Lectern, Headset & Lavalier Mic — Starting Settings',
    summary: 'Maximising spoken-word intelligibility and gain-before-feedback on lavaliers, earsets, lecterns, and handheld presenters.',
    keywords: ['speech', 'pastor', 'preacher', 'lectern', 'podium', 'lavalier', 'lav', 'lapel', 'headset', 'earset', 'corporate', 'mc', 'presenter', 'spoken'],
    phrases: ['speech mic', 'pastor mic', 'lavalier eq', 'lectern mic', 'headset mic', 'corporate speech'],
    body: `*All values are **starting points** — spoken word demands 100% consonant clarity and zero feedback risk.*

### Recommended M32 Channel Strip Starting Point
| Section | Parameter | Starting Setting | Acoustic Purpose |
| --- | --- | --- | --- |
| **Low Cut (HPF)** | Frequency | **\`110–130 Hz\`** (Handheld/Lectern)<br>**\`135–170 Hz\`** (Lapel/Headset) | Eliminates HVAC rumble, podium table thumps, footsteps, and chest-cavity boom |
| **Expander** | Mode / Range | **\`EXP2\`** · **\`Range 6–10 dB\`** · \`Attack 2 ms / Release 300 ms\` | Gently drops room noise & PA ring by 8 dB whenever presenter pauses between sentences |
| **EQ Band 1 (Chest/Table)** | PEQ \`200–320 Hz\` | \`-3 to -5 dB\` (\`Q = 1.8\`) | Removes lectern desk bounce and tie-clip chest resonance |
| **EQ Band 2 (Lapel Honk)** | PEQ \`600–900 Hz\` | \`-3 to -5 dB\` (\`Q = 2.2\`) *(critical on omni lavs!)* | Under-chin lapel mics suffer severe chin-shadow muffling + \`700 Hz\` chest honk |
| **EQ Band 3 (Diction)** | PEQ \`2.5–4.0 kHz\` | \`0 to +2 dB\` (Lavs) or \`-2 dB\` if PA rings | Restores consonant clarity lost off-axis under the chin (watch feedback ceiling!) |
| **EQ Band 4 (Sibilance/HF)** | PEQ \`6–7.5 kHz\` | \`-2 to -3 dB\` (\`Q = 3.5\`) | Controls whistle/sibilance on bright miniature condenser capsules |
| **Compressor** | Ratio / Timing | **\`3:1\`** · **\`Knee 3\`** · \`Atk 8 ms / Rel 120 ms\` · **\`2–4 dB GR\`** | Evens out head-turns (looking left/right away from lapel/lectern) without raising floor ring |`,
    why: 'A lapel mic clipped to a jacket sits `15–20 cm` below the mouth in the acoustic shadow of the jaw: high consonants radiate straight forward while low-mid chest vibrations (`200–800 Hz`) boom directly into the capsule. Carving `250 Hz` and `700 Hz` restores natural human diction without pushing treble into feedback.',
    safetyOrTip: 'Routing rule: Keep **FX Sends (Reverb/Delay)** and **Subwoofer (M/C)** sends completely **OFF** on all speech mics, and keep speech completely **OUT of stage floor wedges** whenever possible!',
    followUps: [
      'Help me plan an input list and spare backup mic strategy for a corporate VIP event.',
      'How do I stop feedback in stage wedges quickly?',
    ],
  },
  {
    id: 'settings-acoustic-guitar',
    capability: 'starting-settings',
    categoryLabel: 'Starting Settings · Guitars',
    title: 'Acoustic Guitar (DI & Condenser Mic) — M32 Starting Settings',
    summary: 'Taming 160–220 Hz body cavity feedback and 1.8 kHz undersaddle piezo quack while keeping pick strumming lively.',
    keywords: ['acoustic', 'guitar', 'piezo', 'strum', 'fingerstyle', 'di'],
    phrases: ['acoustic guitar', 'acoustic di', 'piezo quack', 'eq for acoustic guitar'],
    body: `*All values are **starting points** — adjust based on whether the guitar plays solo fingerstyle or strums inside a full band!*

### Recommended M32 Channel Strip Starting Point
| Section | Parameter | Starting Setting | Acoustic Purpose |
| --- | --- | --- | --- |
| **Low Cut (HPF)** | Frequency | **\`80–95 Hz\`** (Solo/Duo) · **\`110–140 Hz\`** (Full Band) | Stops hollow guitar-body subwoofer feedback & stays out of the bass player's lane |
| **EQ Band 1 (Body Resonance)** | PEQ \`160–230 Hz\` | \`-3 to -6 dB\` (\`Q = 2.5–4.0\`) | **#1 fix:** Acoustic top-plate cavity resonance booms wildly at one note here! |
| **EQ Band 2 (Boxiness)** | PEQ \`350–480 Hz\` | \`-2 to -3 dB\` (\`Q = 2.0\`) | Clears hollow midrange mud so vocals sit forward |
| **EQ Band 3 (Piezo Quack)** | PEQ \`1.5–2.6 kHz\` | \`-2.5 to -4 dB\` (\`Q = 2.2\`) *(for undersaddle DIs)* | Softens plastic, brittle piezo pickup "quack" on hard strums |
| **EQ Band 4 (Shimmer)** | High Shelf \`8–10 kHz\` | \`+1.5 to +3 dB\` | Adds airy bronze-string sparkle so rhythm strumming cuts through a band cleanly |
| **Compressor** | Ratio / Timing | **\`2.5:1 to 3.5:1\`** · **\`Atk 15–25 ms\`** · \`Rel 110 ms\` · \`2–4 dB GR\` | \`15–25 ms\` attack preserves crisp pick transient while evening out fingerpicking vs strumming |`,
    why: 'An acoustic guitar body is literally a tuned Helmholtz resonator around `170–210 Hz`: PA low end vibrates the wooden top plate, creating runaway low-note howl. Notching that exact body resonance frees up the guitar to sound open, woody, and articulate.',
    safetyOrTip: 'Check the guitarist\'s onboard preamp EQ on stage — players often leave their onboard Bass slider pushed to `+10`, which clips their internal 9V preamp and causes instant stage boom.',
    followUps: [
      'When should I choose a passive DI vs an active DI box?',
      'Recommend starting M32 settings for electric guitar and bass guitar.',
    ],
  },
  {
    id: 'settings-electric-guitar',
    capability: 'starting-settings',
    categoryLabel: 'Starting Settings · Guitars',
    title: 'Electric Guitar (Miked Amp & Amp Modeller) — M32 Starting Settings',
    summary: 'Using HPF and High-Cut (LPF) filters to bracket electric guitars and carving a subtle vocal pocket.',
    keywords: ['electric', 'guitar', 'amp', 'cab', 'cabinet', 'sm57', 'e906', 'helix', 'kemper', 'modeller', 'overdrive'],
    phrases: ['electric guitar', 'guitar cab', 'amp modeller', 'eq for electric guitar'],
    body: `*All values are **starting points** — listen to the guitarist's clean and lead patches before cutting!*

### Recommended M32 Channel Strip Starting Point
| Section | Parameter | Starting Setting | Acoustic Purpose |
| --- | --- | --- | --- |
| **Low Cut (HPF)** | Frequency | **ON @ \`85–115 Hz\`** | Removes stage rumble & palm-mute cabinet thump that muddies bass/kick |
| **EQ Band 1 (Palm-Mute Mud)** | PEQ \`200–300 Hz\` | \`-2 to -3.5 dB\` (\`Q = 2.0\`) *if thick* | Keeps distorted rhythm chords tight rather than woofy |
| **EQ Band 2 (Boxiness)** | PEQ \`450–650 Hz\` | \`-1.5 to -3 dB\` (\`Q = 2.2\`) *especially on modellers* | Direct amp modellers (Helix/Kemper/Quad Cortex) often build boxy room-IR energy here |
| **EQ Band 3 (Vocal Pocket)** | PEQ \`2.4–3.6 kHz\` | \`-1.5 to -3 dB\` (\`Q = 2.0\`) | Carves a subtle frequency pocket for lead vocals & eliminates close-mic harshness |
| **EQ Band 4 (Fizz Filter)** | **\`HCut (LPF)\` @ \`7.5–10 kHz\`** | \`12 dB/oct\` roll-off | Real 12" guitar speakers roll off naturally above \`6 kHz\`; rolling off \`8.5 kHz+\` strips nasty distortion fizz! |
| **Compressor** | On/Off & Ratio | **OFF on distorted tones** · **\`3:1\`** (\`Atk 20 ms / Rel 100 ms\`) on dynamic clean funk/swells | Tube/pedal overdrive already compresses dynamics heavily! |`,
    why: 'Where you place the mic on the 12" speaker cone matters 10× more than console EQ: dead-center on the dust cap is bright and fizzy; near the outer paper edge is dark and warm; right at the **cap-to-cone seam** gives balanced bite and warmth before touching a single knob!',
    safetyOrTip: 'On loud club/church stages without amp shields, point the guitar amp **sideways across the stage** (or tilted up at the guitarist\'s ears, not their ankles!) so stage volume doesn\'t overpower the front 10 rows of the audience.',
    followUps: [
      'My live band mix sounds muddy in the low-mids — how should I clean it up?',
      'Recommend starting M32 settings for bass guitar and keyboards.',
    ],
  },
  {
    id: 'settings-bass-guitar',
    capability: 'starting-settings',
    categoryLabel: 'Starting Settings · Rhythm Section',
    title: 'Bass Guitar (DI & Amp) — M32 Starting Settings',
    summary: 'Sub-sonic speaker protection, locking low end with the kick drum, 800 Hz finger articulation, and steady RMS compression.',
    keywords: ['bass', 'bassist', 'sub', 'di', 'svt', 'ampeg', 'finger', 'slap', 'lowend'],
    phrases: ['bass guitar', 'eq for bass', 'compressor for bass', 'bass di'],
    body: `*All values are **starting points** — coordinate bass EQ directly alongside your kick drum!*

### Recommended M32 Channel Strip Starting Point
| Section | Parameter | Starting Setting | Acoustic Purpose |
| --- | --- | --- | --- |
| **Low Cut (HPF)** | Frequency | **ON @ \`30–40 Hz\`** | Strips waste sub-30 Hz excursion energy (4-string E = \`41.2 Hz\`, 5-string B = \`30.9 Hz\`) to protect subwoofer cones & save amp headroom |
| **EQ Band 1 (Fundamental)** | PEQ \`70–100 Hz\` | \`0 to +2.5 dB\` (\`Q = 1.4\`) *(or dip \`60 Hz\` if Kick owns \`60 Hz\`)* | Gives solid, musical pitch foundation complementary to the kick drum |
| **EQ Band 2 (Mud Zone)** | PEQ \`200–320 Hz\` | \`-2.5 to -4.5 dB\` (\`Q = 1.8\`) | Clears murky "cloudy" resonance that blurs bass note pitches in live rooms |
| **EQ Band 3 (Articulation)** | PEQ \`700 Hz – 1.2 kHz\` | \`+1.5 to +3 dB\` (\`Q = 1.5\`) | **Secret weapon:** Brings out finger/pick growl so every note is audible even off-axis or on livestream phones! |
| **EQ Band 4 (Clack Control)** | HCut or HShv \`4.5–6 kHz\` | \`-2 dB\` shelf or \`HCut @ 5 kHz\` | Tames excessive fret clatter (leave open if bassist plays bright slap/pop styles) |
| **Compressor** | Mode / Ratio / Timing | **\`RMS · 4:1\`** · **\`Atk 18–30 ms\`** · \`Rel 130–180 ms\` · **\`3–6 dB GR\`** | Evens out uneven string-to-string loudness (e.g. booming A/E string vs quiet G string) without killing pluck attack |`,
    why: 'Low bass notes carry huge acoustic energy that triggers room standing waves unevenly (making `G` boom +8 dB louder than `A`). Smooth `4:1` RMS compression with `~20 ms` attack locks every note of a bassline at a rock-solid level.',
    safetyOrTip: 'Blending **Bass DI + Bass Cab Mic**? Always check the **`Ø` Polarity** button AND add `~1–2.5 ms` input delay on the DI channel so both arrive in phase at `80 Hz`!',
    followUps: [
      'What are solid M32 starting EQ, gate, and compressor settings for kick drum?',
      'When should I choose a passive DI vs an active DI box?',
    ],
  },
  {
    id: 'settings-keys',
    capability: 'starting-settings',
    categoryLabel: 'Starting Settings · Keys & Tracks',
    title: 'Keyboards, Piano, Organ & Backing Tracks — M32 Starting Settings',
    summary: 'Stereo odd/even linking on M32, carving space for bass and vocals inside full-range keyboard patches.',
    keywords: ['keys', 'keyboard', 'keyboards', 'piano', 'nord', 'synth', 'pads', 'organ', 'tracks', 'stereo', 'link'],
    phrases: ['keyboards eq', 'piano starting settings', 'stereo link m32', 'synth pads'],
    body: `*All values are **starting points** — full-range keyboards span \`27 Hz\` to \`15 kHz\`, so context with the band is everything.*

### M32 Stereo Linking Tip
Always patch stereo keyboards/tracks onto an **Odd + Even channel pair** (e.g., \`Ch 15 + 16\`, **never** \`Ch 14 + 15\` — M32 stereo \`Link\` only pairs odd-to-even!). Use two channels of a **passive stereo DI**.

### Recommended M32 Channel Strip Starting Point
| Section | Parameter | Starting Setting | Acoustic Purpose |
| --- | --- | --- | --- |
| **Low Cut (HPF)** | Frequency | **\`35–45 Hz\`** (Solo Piano / Synth Bass)<br>**\`75–110 Hz\`** (Full Band with Bassist!) | Stops left-hand piano octaves from fighting the bass guitarist & muddying subwoofers |
| **EQ Band 1 (Left-Hand Mud)** | PEQ \`220–360 Hz\` | \`-2.5 to -4 dB\` (\`Q = 1.6\`) | Clears dense chord voicings right where acoustic guitar & vocal warmth live |
| **EQ Band 2 (Vocal Pocket)** | PEQ \`1.0–2.5 kHz\` | \`-1.5 to -3 dB\` (\`Q = 1.5\`) *on lush synth pads* | Creates a "hollowed cradle" in the stereo center so lead vocals sit effortlessly in front of pads |
| **EQ Band 3 (Hammer Attack)** | PEQ \`3.0–4.5 kHz\` | \`+1.5 to +2.5 dB\` *(rhythmic pop/gospel piano)* | Helps piano chord rhythms cut through drums & guitars |
| **Compressor** | Ratio / Timing | **\`2.5:1\`** · **\`Knee 3\`** · \`Atk 15 ms / Rel 140 ms\` · **\`2–3 dB GR\`** | Gently tames patch-to-patch volume jumps when keyboardists switch from quiet pads to loud brass/leads! |`,
    why: 'Modern stage pianos (Nord, Montage, MainStage) are voiced in headphones to sound massive solo. In a 7-piece band, an unfiltered stereo piano consumes the entire frequency spectrum — high-passing at `90 Hz` and dipping `280 Hz` makes both the piano AND the rest of the band sound cleaner.',
    safetyOrTip: 'Pan stereo keys moderately (`±50 to ±70` rather than hard `±100` in wide rooms) so audience members seated far left still hear right-hand piano melodies clearly!',
    followUps: [
      'When should I choose a passive DI vs an active DI box?',
      'My live band mix sounds muddy in the low-mids — how should I clean it up?',
    ],
  },
  {
    id: 'settings-kick-drum',
    capability: 'starting-settings',
    categoryLabel: 'Starting Settings · Drums',
    title: 'Kick Drum — M32 Starting EQ, Gate & Compressor Settings',
    summary: 'Carving out 280–380 Hz basketball boxiness to reveal visceral 60 Hz chest thump and 3.5 kHz beater snap.',
    keywords: ['kick', 'bassdrum', 'drum', 'drums', 'beater', 'beta52', 'd112', 'beta91', 'punch', 'sub'],
    phrases: ['kick drum', 'eq for kick', 'kick compressor', 'kick gate'],
    body: `*All values are **starting points** — listen to the physical drum tuning, front head port, and PA subwoofer capability first.*

### Recommended M32 Channel Strip Starting Point
| Section | Parameter | Starting Setting | Acoustic Purpose |
| --- | --- | --- | --- |
| **Low Cut (HPF)** | Frequency | **ON @ \`30–38 Hz\`** | Removes sub-30 Hz pedal rumble that eats subwoofer amp watts without adding audible punch |
| **Gate / Expander** | Mode & Key Filter | **\`EXP3\` or \`GATE\`** · \`Range 20–30 dB\` · \`Atk 0.5 ms / Hold 50 ms / Rel 180 ms\` · **Key Filter @ \`55–90 Hz\`** | Silences snare/bass bleed inside the shell while preserving every kick transient cleanly |
| **EQ Band 1 (Chest Thump)** | PEQ \`55–72 Hz\` | \`+2 to +4.5 dB\` (\`Q = 1.6\`) | Visceral chest impact fundamental (don't boost wildly on small 12"-only PAs without subs!) |
| **EQ Band 2 (Cardboard Cut)** | PEQ \`250–380 Hz\` | **\`-4 to -8 dB\`** (\`Q = 1.8–2.5\`) | **The magic move:** Excises hollow "bouncing basketball / wet cardboard box" resonance! |
| **EQ Band 3 (Beater Attack)** | PEQ \`2.8–4.8 kHz\` | \`+2.5 to +5 dB\` (\`Q = 1.5\`) | Beater click/slap (\`~3 kHz\` warm rock click, \`~4.5 kHz\` modern metal/pop snap) so kick cuts on all speakers |
| **Compressor** | Mode / Ratio / Timing | **\`Peak · 4:1\`** · **\`Atk 20–35 ms\`** · \`Rel 80–110 ms\` · **\`3–5 dB GR\`** | **\`20–35 ms\` slow attack** lets initial beater transient punch through before tightening low-end tail! |`,
    why: 'Cutting `280–350 Hz` by `-6 dB` accomplishes 80% of great live kick tone before any boosts: once that boxy midrange masking vanishes, the natural `60 Hz` weight and `3.5 kHz` beater click jump forward automatically without eating headroom.',
    safetyOrTip: 'Using **Kick In (Beta 91A boundary) + Kick Out (Beta 52 / D112)**? Solo both together and toggle **`Ø` Polarity** on Kick Out — let 91A carry `3–5 kHz` click while Kick Out carries `55 Hz` sub weight!',
    followUps: [
      'What are solid M32 starting settings for snare drum and toms?',
      'How do aux-fed subwoofers work using the M/C bus on the M32?',
    ],
  },
  {
    id: 'settings-snare-drum',
    capability: 'starting-settings',
    categoryLabel: 'Starting Settings · Drums',
    title: 'Snare Drum (Top & Bottom) — M32 Starting Settings',
    summary: 'Balancing 180–220 Hz shell fatness, 4 kHz crack, Top/Bottom polarity alignment, and ghost-note-friendly EXP3 dynamics.',
    keywords: ['snare', 'drum', 'drums', 'sm57', 'rimshot', 'ghost', 'wires', 'top', 'bottom'],
    phrases: ['snare drum', 'snare top and bottom', 'eq for snare', 'snare gate'],
    body: `*All values are **starting points** — check drum head tuning and hi-hat bleed angle first!*

### Recommended M32 Channel Strip Starting Point (Snare Top)
| Section | Parameter | Starting Setting | Acoustic Purpose |
| --- | --- | --- | --- |
| **Low Cut (HPF)** | Frequency | **ON @ \`75–95 Hz\`** | Strips kick drum bleed from the snare mic without losing snare body (\`~160–220 Hz\`) |
| **Expander** | Mode & Timing | **\`EXP2\` or \`EXP3\`** · \`Range 8–14 dB\` · \`Atk 0.5 ms / Rel 180 ms\` · Key Filter \`~200 Hz\` | Tucks hi-hat bleed down between backbeats **without chopping off quiet ghost notes!** |
| **EQ Band 1 (Body Weight)** | PEQ \`175–230 Hz\` | \`+1.5 to +3.5 dB\` (\`Q = 1.8\`) | Adds thick, authoritative backbeat punch ("fatness") |
| **EQ Band 2 (Boxy Ring)** | PEQ \`400–750 Hz\` | \`-2.5 to -5 dB\` (\`Q = 3.0–5.0\`) | Tames papery boxiness or obnoxious metallic shell overtone ring (sweep narrow to pinpoint!) |
| **EQ Band 3 (Crack / Snap)** | PEQ \`3.2–5.0 kHz\` | \`+1.5 to +3 dB\` (\`Q = 1.5\`) | Stick impact & snare crispness (watch hi-hat bleed if boosting above \`6 kHz\`!) |
| **Compressor** | Mode / Ratio / Timing | **\`Peak · 4:1\`** · **\`Atk 15–25 ms\`** · \`Rel 60–90 ms\` · **\`2–4 dB GR\`** | \`15–25 ms\` attack lets stick crack pop right out of the PA while controlling rimshot spikes |

### Snare Bottom Mic Essentials
- **HPF @ \`130–160 Hz\`**, gentle dip at \`250 Hz\`, crisp wire sizzle around \`4–8 kHz\`.
- **MANDATORY:** Solo Snare Top + Snare Bottom together and toggle **\`Ø\` Polarity** on Snare Bottom — because the two capsules point directly at each other from opposite sides of the drum, one polarity position sounds thin and paper-flat while the other instantly restores huge low-mid punch!`,
    why: 'Pointing your Snare Top mic\'s **rear null directly away from the Hi-Hat** gains more clean high-end snare clarity than any EQ plugin on earth — if hi-hat bleeds loudly into Snare Top, every treble boost or heavy compressor turns your snare mic into a second hi-hat mic.',
    safetyOrTip: 'Route Snare Top (Post-Fader) lightly into a **Plate or Vintage Room reverb** (`0.8–1.3 s` decay, HPF `200 Hz`) in FX 1 to make dry close-miked snares sound huge in dead rooms.',
    followUps: [
      'What are solid M32 starting settings for kick drum and toms?',
      'Why use an EXP2/EXP3 expander instead of a hard noise gate on live drums?',
    ],
  },
  {
    id: 'settings-toms',
    capability: 'starting-settings',
    categoryLabel: 'Starting Settings · Drums',
    title: 'Rack & Floor Toms — M32 Starting EQ, Key-Filtered Gate & Compression',
    summary: 'Eliminating idle tom resonant rumble and cymbal wash while making tom fills thunder across the stereo field.',
    keywords: ['tom', 'toms', 'rack', 'floor', 'drum', 'drums', 'e604', 'e904', 'fills'],
    phrases: ['tom eq', 'rack and floor toms', 'gating toms', 'toms starting settings'],
    body: `*All values are **starting points** — tune the Gate Key Filter to each individual tom shell!*

### Recommended M32 Channel Strip Starting Point
| Section | Parameter | Rack Toms (\`10" / 12"\`) | Floor Toms (\`14" / 16"\`) | Why It Works |
| --- | --- | --- | --- | --- |
| **Low Cut (HPF)** | Frequency | **\`75–95 Hz\`** | **\`48–65 Hz\`** | Clears kick rumble while keeping each tom's fundamental pitch |
| **Gate / Expander** | Mode & Timing | **\`EXP3\` or \`GATE\`** · \`Range 22–30 dB\` · **\`Atk 0.5 ms\`** · \`Hold 50 ms\` · **\`Rel 250–450 ms\`** | Same (\`Rel 350–500 ms\` for deeper floor sustain) | Idle open tom mics add massive sympathetic drum-ring mud to the whole kit! Smooth release avoids choked tails |
| **Gate Key Filter** | Band-Pass | **\`110–160 Hz\`** | **\`75–105 Hz\`** | Ignores loud crash/ride cymbals inches away so gates open ONLY on tom hits |
| **EQ Band 1 (Weight)** | PEQ | \`+2 dB @ 110–145 Hz\` | \`+2.5 dB @ 75–95 Hz\` | Reinforces fundamental drum chest tone |
| **EQ Band 2 (Cardboard)** | PEQ | **\`-4 to -7 dB @ 320–480 Hz\`** (\`Q = 2.0\`) | **\`-4 to -7 dB @ 260–400 Hz\`** (\`Q = 2.0\`) | Removes hollow plastic/boxy mid buildup instantly |
| **EQ Band 3 (Attack)** | PEQ | \`+2.5 to +4 dB @ 3.5–5.5 kHz\` | \`+2.5 to +4 dB @ 3.2–5.0 kHz\` | Stick attack so tom fills cut cleanly over distorted guitars |
| **Compressor** | Ratio / Timing | \`3.5:1\` · \`Atk 20 ms / Rel 100 ms\` | \`3.5:1\` · \`Atk 20 ms / Rel 120 ms\` | Controls runaway loud fills while preserving initial stick crack |`,
    why: 'Idle tom heads resonate sympathetically every time the kick drum, snare, or bass amp plays a note. Key-filtered expansion/gating keeps 3–4 open tom mics from clouding the mix 95% of the song, then opens in `0.5 ms` with thunderous clarity for every fill.',
    safetyOrTip: 'Panning rule for live venues: Pan toms moderately (**`±30 to ±50`**, not hard `±100`), from audience perspective (or drummer perspective consistently with overheads) so half the audience doesn\'t miss floor tom fills!',
    followUps: [
      'Recommend starting M32 settings for drum overheads and hi-hat.',
      'Why use an EXP2/EXP3 expander instead of a hard noise gate on live drums?',
    ],
  },
  {
    id: 'settings-overheads',
    capability: 'starting-settings',
    categoryLabel: 'Starting Settings · Drums',
    title: 'Drum Overheads & Hi-Hat — M32 Starting Settings & Snare Alignment',
    summary: 'Cymbal-only HPF vs full-kit overhead strategies, equidistant snare measurement, and taming harsh 3.5 kHz cymbal wash.',
    keywords: ['overheads', 'overhead', 'oh', 'cymbals', 'cymbal', 'hihat', 'hi-hat', 'hat', 'condenser', 'drum'],
    phrases: ['drum overheads', 'hi-hat eq', 'overhead mics', 'cymbal bleed'],
    body: `*All values are **starting points** — room size dictates how you treat overheads!*

### Two Live Overhead Strategies
1. **Small / Medium Rooms (Clubs, Churches < 400 seats):** Acoustic cymbals already carry straight off the stage into the room! Use overheads gently for stereo shimmer only → set a **high HPF at \`250–400 Hz\`** ("cymbal-only mode").
2. **Large Halls / Outdoor Festivals / Drum Shield Booths:** PA carries the whole kit → lower **HPF to \`80–120 Hz\`** so overheads capture cohesive natural kit picture alongside close mics.

### Recommended M32 Starting Point (Overheads & Hi-Hat)
| Parameter | Overheads (Odd+Even Linked, +48V) | Hi-Hat (if miked, +48V) | Acoustic Reasoning |
| --- | --- | --- | --- |
| **Low Cut (HPF)** | **\`200–350 Hz\`** (Small room) / **\`90–120 Hz\`** (Outdoor/Booth) | **\`350–450 Hz\`** | Strips snare/tom/kick low-mid wash from cymbal condensers |
| **Boxy Bleed Cut** | \`-2 to -3.5 dB @ 400–650 Hz\` (\`Q = 1.8\`) | \`-3 dB @ 500–700 Hz\` *(chunky stick clank)* | Cleans roomy drum-booth/ceiling reflections |
| **Harsh Wash Cut** | \`-2 to -4 dB @ 2.8–4.2 kHz\` (\`Q = 2.2\`) | \`-2 to -3 dB @ 3.0–4.5 kHz\` | Tames aggressive brass clang so vocals own \`3 kHz\`! |
| **Air Shelf** | \`0 to +2 dB @ 10–12 kHz\` *(only if dark)* | Usually flat | Silky top sheen without harshness |
| **Compression** | **OFF** (or very light \`2:1\` peak catch) | **OFF** | Compressing overheads brings up loud stage wash between hits! |`,
    why: 'Before soundcheck, use a mic cable as a tape measure from the **exact center of the snare head** up to Overhead Left and Overhead Right so both capsules sit at the **exact same distance from the snare**. Equal arrival time keeps the snare locked dead-center with zero stereo phase smear!',
    safetyOrTip: 'In small venues, keep the Hi-Hat mic muted until the mix actually needs it — 90% of the time enough hi-hat already bleeds through vocal and snare mics.',
    followUps: [
      'What are solid M32 starting settings for kick, snare, and toms?',
      '+48V phantom power safety precautions.',
    ],
  },
  {
    id: 'settings-choir',
    capability: 'starting-settings',
    categoryLabel: 'Starting Settings · Vocals & Ensemble',
    title: 'Choir & Ensemble Area Mics — M32 Starting Settings & 3:1 Placement',
    summary: 'Getting maximum choir gain-before-feedback using fewer mics, strict 3:1 spacing, zero monitor bleed, and NO heavy compression.',
    keywords: ['choir', 'ensemble', 'chorus', 'area', 'hanging', 'condensers', 'worship', 'school', 'concert'],
    phrases: ['choir mics', 'eq for choir', 'miking a choir', 'choir feedback'],
    body: `*All values are **starting points** — distant area miking (\`0.8–1.5 m\` working distance) obeys strict acoustic gain-before-feedback laws!*

### Step 1: Placement Wins 90% of the Battle
- **Fewer Mics = Louder Choir!** 2 to 4 well-placed cardioid small-diaphragm condensers outperform 8 crowded mics every time (doubling open mics loses \`3 dB\` GBF and adds comb filtering!).
- **Enforce the 3:1 Rule:** If each mic sits \`1.0 m\` forward/above the front choir row (aimed toward the back/middle row's mouths, since front row is closest!), space adjacent choir mics **at least \`3.0 m\` apart**.
- **Behind the Main PA Plane:** Never hang choir mics in front of FOH loudspeakers, and **NEVER route choir mics into stage floor wedges!**

### Recommended M32 Channel Strip Starting Point
| Section | Parameter | Starting Setting | Acoustic Purpose |
| --- | --- | --- | --- |
| **Low Cut (HPF)** | Frequency | **ON @ \`130–170 Hz\`** | Distant condensers pick up zero proximity warmth — everything below \`140 Hz\` is stage footsteps, sub bleed, and HVAC rumble! |
| **EQ Band 1 (Room Mud)** | PEQ \`250–400 Hz\` | \`-2.5 to -4 dB\` (\`Q = 1.8\`) | Clears boxy room reflections collected at \`1 m\` distance |
| **EQ Band 2–3 (Ring Control)** | Narrow PEQ (\`Q = 6–9\`) | Cut \`-3 to -5 dB\` on top 1–2 feedback rings | Assign all choir channels to a **Choir Subgroup** and ring out the subgroup 6-band PEQ together! |
| **EQ Band 4 (Diction)** | Gentle PEQ \`2.5–3.8 kHz\` | \`0 to +1.5 dB\` *(only if headroom allows)* | Lyric intelligibility (never boost into feedback!) |
| **Compressor** | **LEAVE OFF** (or gentle \`2:1\` safety catch on Choir Subgroup peaks only) | **\`0–2 dB GR\` on triple-forte peaks ONLY** | **CRITICAL:** Normal compression turns gain down while the choir sings, then cranks room gain UP +6 dB when they stop — triggering instant feedback! |`,
    why: 'Aiming raised choir condensers downward at a `~45°` angle toward the **second/third row** naturally balances the rows: the front row is closer (louder by distance) while off-axis, and the back row is farther away while dead on-axis.',
    safetyOrTip: 'Put all choir mics on a dedicated **DCA + Mute Group** and keep them muted whenever the choir isn\'t actively singing so open condensers don\'t wash out the pastor/presenter.',
    followUps: [
      'Explain acoustic feedback physics and gain before feedback.',
      'What is the difference between phase and polarity, and how does the 3:1 rule work?',
    ],
  },

  /* ================================================================== */
  /* 47–50: WORKFLOWS — INPUT LISTS, SOUNDCHECK & SIGNAL ROUTING        */
  /* ================================================================== */
  {
    id: 'workflow-input-list',
    capability: 'input-lists',
    categoryLabel: 'Show Planning',
    title: 'Planning a Clean Live Input List & Stage Patch (M32 & DL16)',
    summary: 'Festival-standard channel order (Drums → Bass → Guitars → Keys → Vocals → Spares), scribble strip colour-coding, and sub-snake grouping.',
    keywords: ['input', 'list', 'patch', 'channel', 'order', 'festival', 'scribble', 'colors', 'colours', 'subsnake', 'stands', 'plan'],
    phrases: ['input list', 'plan input list', 'channel order', 'stage patch', 'scribble strip colours'],
    body: `Following the **international festival channel order** lets any FOH, monitor, or stage tech walk up to your M32/DL16 and immediately know where every source lives without hunting:

### Standard 24–32 Channel Show Template
| Channels | Group & Suggested M32 Scribble Colour | Typical Inputs |
| --- | --- | --- |
| **Ch 1–8 (or 1–10)** | **Drums & Percussion** (\`Yellow\` or \`Red\`) | \`1\` Kick In · \`2\` Kick Out · \`3\` Snare Top · \`4\` Snare Bot · \`5\` Hi-Hat · \`6\` Rack 1 · \`7\` Rack 2 · \`8\` Floor Tom · \`9–10\` OH L/R *(odd+even pair!)* |
| **Ch 11–12** | **Bass** (\`Blue\`) | \`11\` Bass DI · \`12\` Bass Amp / Synth Bass |
| **Ch 13–16** | **Guitars** (\`Green\`) | \`13\` Elec Gtr 1 · \`14\` Elec Gtr 2 · \`15\` Acoustic Gtr 1 · \`16\` Acoustic Gtr 2 |
| **Ch 17–20** | **Keys & Playback Tracks** (\`Cyan\` — *always Odd+Even pairs!*) | \`17–18\` Keys 1 L/R · \`19–20\` Tracks L/R *(or Click on 19, Tracks Mono on 20 — NEVER route Click to Main LR!)* |
| **Ch 21–26** | **Stage Vocals** (\`White\` / \`Magenta\`) | Ordered **Stage Right → Stage Left** (from FOH perspective!): \`21\` SR BGV · \`22\` Lead Vox · \`23\` SL BGV · \`24\` Drummer Vox |
| **Ch 27–30** | **Speech / Host / Spares** (\`Magenta\` / \`Red\`) | \`27\` Host/Pastor Handheld · \`28\` Lavalier · \`29\` Wired Hot-Spare Vocal · \`30\` AV Laptop Stereo/DI |
| **Ch 31–32** | **Audience / Ambience** (\`Cyan\`) | \`31–32\` Room Crowd Mics L/R *(for IEMs & Livestream ONLY — **unassign from Main LR!**)* |

### Golden Patching Habits
1. **Respect Odd/Even Stereo Pairs:** Always start stereo keys, overheads, and tracks on an **ODD** channel (\`9/10, 17/18\`) because M32 only stereo-links odd+even!
2. **Pre-Patch One Hot Spare:** Run a tested wired SM58 coiled neatly at the base of the lead vocal stand into \`Ch 29\` (gain-staged and muted) so a dead wireless battery takes 3 seconds to rescue.
3. **Document +48V, Stand Type & Sub-Snake Drop:** Group stagebox sockets by physical stage zone (e.g. \`DL16 #1\` at Drum Riser = Ch 1–16; \`DL16 #2\` Downstage = Ch 17–32) to eliminate 15 m cable spaghetti across walkways.`,
    why: 'Numbering vocal mics strictly **Left-to-Right as seen from FOH** eliminates fatal hesitation mid-show: when the singer standing second from the left steps up for a surprise solo, your hand reaches straight for the second vocal fader without reading tiny labels.',
    safetyOrTip: 'CRITICAL: Whenever patching a drummer/band **Click Track** channel, immediately select that channel and **UNASSIGN `Stereo Bus (LR)` and `M/C`** before bringing up gain so metronome clicks never blast the audience!',
    followUps: [
      'Give me a disciplined 30-minute band soundcheck workflow.',
      'How do I connect and patch a Midas DL16 stagebox over AES50-A?',
    ],
  },
  {
    id: 'workflow-soundcheck',
    capability: 'soundcheck',
    categoryLabel: 'Show Preparation',
    title: 'Disciplined 30-Minute Live Soundcheck & Pre-Show Workflow',
    summary: 'Phase-by-phase routine: system verification, pre-arrival wedge ring-out, fast line/gain check, monitor build, and full-band balance.',
    keywords: ['soundcheck', 'check', 'linecheck', 'prepare', 'preparation', 'workflow', 'schedule', 'routine', 'order'],
    phrases: ['soundcheck workflow', 'prepare soundcheck', '30-minute soundcheck', 'line check', 'ring out wedges'],
    body: `### Phase 1: Before Musicians Arrive (System & Wedge Prep — 20 min prior)
1. **Recall Baseline Scene & Verify Routing:** Confirm AES50 green sync lock, Recall Safes, and play a trusted **reference song** through FOH, Front Fills, Subs, and Delay speakers — walk the venue to verify coverage and L/R polarity.
2. **Scratch & Ring Out Monitors Yourself:** Take a stage vocal mic, set realistic \`-18 dBFS\` vocal gain, bring each floor wedge up to show loudness + \`3 dB\` margin, speak/sing ("check one-two, hey, sss"), notch the top 2–3 ring peaks on that Bus PEQ, then drop the bus master back \`3 dB\`.
3. **Tap/Scratch Line Check:** Have a stage tech tap every plugged mic so broken cables or missing +48V are fixed *before* the band waits on stage.

### Phase 2: Individual Channel Check (15 min — Loudest / Rhythm First!)
1. **Order:** **Lead Vocal first** (or Drums → Bass → Guitars → Keys → Vocals): checking vocals FIRST while musicians' ears are fresh locks in clear vocal monitor levels before stage amps creep up!
2. **Per Channel (30–45 seconds max — don't mix a studio album soloed!):**
   - Set **HA Preamp Gain** (\`-18 dBFS\` average, \`-12 dBFS\` peaks).
   - Engage **HPF** and fix only obvious resonance/mud (\`1–2\` EQ moves).
   - Dial quick **Pre-Fader Monitor sends** via \`SENDS ON FADER\` (*then turn Sends on Fader OFF!*).

### Phase 3: Full-Band Song & Monitor Trim (10–15 min)
1. Ask the band to play the **loudest chorus of Song 1**.
2. Tell musicians: *"Raise your hand and point up/down if you need a tweak after 30 seconds."* Fix monitors first so they play comfortably.
3. Balance FOH around the **Lead Vocal and Snare/Kick**, unmasking low-mid mud **in context** rather than soloed.
4. **Save Your Soundchecked Scene Immediately** + mute band via Mute Group for doors!`,
    why: 'Spending 12 minutes crafting a massive 100 Hz-heavy solo kick drum and wide solo acoustic guitar guarantees a muddy disaster the moment all 8 musicians play together — reserve 50% of your soundcheck clock for **full-band playing**.',
    safetyOrTip: 'Keep FOH soundcheck SPL ~3 dB below show target: an empty room has far more slap echo than a room filled with 400 sound-absorbing people in coats!',
    followUps: [
      'How do I stop feedback in stage wedges quickly?',
      'How do I structure a logical 24-to-32 channel live band input list?',
      'How do Scenes, Snippets, and Recall Safes work together on the M32?',
    ],
  },
  {
    id: 'workflow-signal-routing',
    capability: 'routing',
    categoryLabel: 'Signal Routing',
    title: 'Complete Live Sound Signal Flow: Stage → DL16 → M32 → PA & Monitors',
    summary: 'Clear end-to-end roadmap of how analog stage audio becomes digital channels, monitor mixes, FX sends, and PA zone feeds.',
    keywords: ['signal', 'routing', 'flow', 'path', 'diagram', 'chain', 'foh', 'amps', 'crossover', 'end-to-end'],
    phrases: ['signal routing', 'complete signal flow', 'stage to foh', 'live sound routing'],
    body: `### End-to-End Live Signal Architecture
\`\`\`
[Stage Mics & DIs (Balanced XLR)]
       │
       ▼
[Midas DL16 Stagebox] ──(Midas PRO Preamps + 24-bit/48kHz ADC)
       │
       ▼  Shielded Cat5e STP (AES50-A, <80m)
[Midas M32 Console — ROUTING → Input 1–32]
       │
       ├──► Input Strip (Ø → HPF → Gate → PEQ → Comp → Fader)
       │        │
       │        ├──► [Pre-Fader Buses 1–8]  ──► Out 1–8 (Stage Wedges & Wireless IEMs)
       │        ├──► [Post-Fader Buses 13–16] ─► FX Slots 1–4 (Reverbs/Delay) ─► FX Returns ─┐
       │        │                                                                            │
       │        ▼ (Channel Fader + DCA Scaling)                                              ▼
       │    [Main Stereo Bus (LR)]  ◄────────────────────────────────────────────────────────┘
       │        │
       │        ├──► [Matrix 1/2: Main PA L/R]   ──► Out 15/16 ──► System DSP / Amps ──► FOH Tops
       │        ├──► [Matrix 3: Front Fills]     ──► Out 11    ──► Delayed Stage Lip Fills
       │        └──► [Matrix 4: Lobby / Record]  ──► USB 2-Track Recorder & Lobby Zones
       │
       └──► [Main Mono/Center (M/C)] (Kick/Bass/Keys/Tracks ONLY) ──► Out 14 ──► Subwoofers
\`\`\`

### Power-On & Power-Off Golden Sequence ("Amps Last On, First Off!")
- **Powering ON:** \`Stage Gear → DL16 Stagebox → M32 Console → System DSP → **Power Amps / Active Speakers LAST**\`.
- **Powering OFF:** \`Power Amps / Active Speakers FIRST → System DSP → M32 Console → Stagebox\`.`,
    why: 'Turning power amplifiers ON last and OFF first ensures digital boot transients, AES50 clock lock clicks, and +48V capacitor surges never hit your loudspeaker voice coils at 2,000 Watts.',
    safetyOrTip: 'Label both ends of your AES50 Cat5e, AC mains feeder, and Main L/R/Sub/Front-Fill XLRs with white console tape before load-in gets busy.',
    followUps: [
      'How do I connect and patch a Midas DL16 stagebox over AES50-A?',
      'How do I route Main LR into M32 Matrices for front fills and delay towers?',
      'How do I route a separate stereo livestream / broadcast mix on the M32?',
    ],
  },
  {
    id: 'workflow-livestream-mix',
    capability: 'routing',
    categoryLabel: 'Broadcast & Streaming',
    title: 'Routing a Dedicated Stereo Livestream / Broadcast Mix on Midas M32',
    summary: 'Why Main LR sounds unbalanced online and how to build a lush, loudness-controlled stereo Bus + Room Mic stream feed.',
    keywords: ['livestream', 'stream', 'streaming', 'broadcast', 'youtube', 'obs', 'video', 'lufs', 'ambient', 'crowd'],
    phrases: ['livestream mix', 'broadcast mix', 'streaming from m32', 'room mics for stream'],
    body: `### Why Splitting Main LR to Your Livestream Sounds Broken
In small-to-medium sanctuaries and clubs, **acoustic drums and guitar amps already project \`95 dB\` directly off the stage**, so the FOH engineer barely puts drums/amps in Main LR while pushing vocals high above the stage wash. Listeners at home hear *only* the console wire: **blaring dry vocals, weak drums, zero guitars, and dead silence between songs!**

### Clean 5-Step M32 Broadcast Bus Recipe
1. **Link Two Unused Mix Buses** (e.g., **\`Bus 11 + 12\`** stereo linked):
   - Tap mode: **\`Post-Fader\`** *(easiest for 1 operator — starts from your FOH balance, then push drums/amps \`+4 to +6 dB\` higher into Bus 11/12 and pull hot speech/lead vocal back \`-2 dB\`!)* OR **\`Pre-Fader (Post-EQ)\`** if a second engineer mixes stream independently on an iPad (M32-Mix).
2. **Remember Your FX Returns!** Select **\`FX1L–FX4R\`** returns, press \`SENDS ON FADER\` for Bus 11/12, and push reverbs/delays up to \`0 dB\` — without FX returns patched into Bus 11/12, your stream vocals will be bone-dry!
3. **Add Stereo Room / Audience Mics (\`Ch 31–32\`):** Place a stereo pair of small condensers facing the room/congregation (HPF \`140 Hz\`), **UNASSIGN them from Main LR**, and blend them purely into **Bus 11/12** so applause, singing, and natural acoustic space breathe on stream!
4. **Bus 11/12 Master Dynamics (Broadcast Glue & Loudness):**
   - Set Bus 11/12 Compressor: **\`Ratio 3:1 to 4:1\`**, \`Attack 10 ms / Release 120 ms\`, targeting \`2–4 dB GR\`, plus Makeup Gain so stream peaks hit **\`-3 to -1 dBFS\`** (average loudness around \`-16 to -14 LUFS\` for YouTube/Facebook).
5. **Patch Output:** Route \`Bus 11/12\` to two XLR outputs (into video switcher / ATEM / audio interface) or channels of the USB card into OBS.`,
    why: 'Phones and laptop speakers lack sub-bass and compress wide dynamic swings poorly: adding `+4 dB` of drums/amps, FX returns, ambient room mics, and `-16 LUFS` bus compression transforms an awkward "board tape" into a cohesive broadcast record.',
    safetyOrTip: 'Monitor Bus 11/12 periodically on **closed-back isolation headphones via `AFL` Solo** (and verify video lip-sync delay in OBS/ATEM — audio usually arrives `40–120 ms` ahead of HDMI cameras and needs video-switcher audio delay!).',
    followUps: [
      'Explain the Sends on Fader workflow on the Midas M32.',
      'Explain PFL vs AFL solo monitoring on the Midas M32.',
    ],
  },
];
