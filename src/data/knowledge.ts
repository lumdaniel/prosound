/**
 * ProSound Audio Engineering Knowledge Centre – static reference database.
 *
 * Covers 19 essential live-sound engineering topics across signal management,
 * phase & cabling, loudspeakers & stage layout, and acoustic measurement concepts.
 */

export type KnowledgeCategory =
  | 'Signal & Gain'
  | 'Phase & Cabling'
  | 'Loudspeakers & Stage'
  | 'Measurement & Tuning';

export const KNOWLEDGE_CATEGORIES: KnowledgeCategory[] = [
  'Signal & Gain',
  'Phase & Cabling',
  'Loudspeakers & Stage',
  'Measurement & Tuning',
];

export type KnowledgeDiagramId =
  | 'gain-staging'
  | 'headroom'
  | 'signal-flow'
  | 'feedback'
  | 'phase-cancellation'
  | 'polarity'
  | 'balanced-unbalanced'
  | 'xlr-trs'
  | 'phantom-power'
  | 'di-boxes'
  | 'active-passive-speakers'
  | 'subwoofer-configuration'
  | 'crossover-frequency'
  | 'pink-noise'
  | 'white-noise'
  | 'rta'
  | 'smaart-concepts'
  | 'speaker-placement'
  | 'monitor-placement';

export type KnowledgeIconName =
  | 'Gauge'
  | 'BarChart3'
  | 'Workflow'
  | 'Radio'
  | 'Waves'
  | 'GitCompare'
  | 'Shield'
  | 'Cable'
  | 'Zap'
  | 'Box'
  | 'Speaker'
  | 'AudioLines'
  | 'SlidersHorizontal'
  | 'AudioWaveform'
  | 'Sparkles'
  | 'Activity'
  | 'TrendingUp'
  | 'Compass'
  | 'Mic';

export interface KnowledgeTopic {
  id: string;
  title: string;
  category: KnowledgeCategory;
  summary: string;
  difficulty: 'Foundation' | 'Intermediate' | 'Advanced';
  readMinutes: number;
  icon: KnowledgeIconName;
  keywords: string[];
  diagram: KnowledgeDiagramId;
  diagramCaption: string;
  /** Beginner-friendly plain-English explanation (paragraphs). */
  simpleExplanation: string[];
  /** Core technical takeaways for working engineers. */
  keyPoints: string[];
  /** Practical live-sound FOH/monitor scenario. */
  practicalExample: {
    scenario: string;
    walkthrough: string;
    m32Tip?: string;
  };
  /** Step-by-step procedure where applicable. */
  howTo?: {
    title: string;
    steps: string[];
  };
  /** Common pitfalls and their practical solutions. */
  commonMistakes: {
    mistake: string;
    fix: string;
  }[];
  /** IDs of related topics in KNOWLEDGE_TOPICS. */
  relatedTopics: string[];
  /** Embeds the interactive Web Audio Signal Generator on this topic page. */
  hasSignalGenerator?: boolean;
}

export const KNOWLEDGE_TOPICS: KnowledgeTopic[] = [
  /* ================================================================== */
  /* 1. GAIN STAGING                                                    */
  /* ================================================================== */
  {
    id: 'gain-staging',
    title: 'Gain staging',
    category: 'Signal & Gain',
    summary:
      'Setting optimal signal level at every stage of the audio path so sources stay cleanly above the noise floor without clipping.',
    difficulty: 'Foundation',
    readMinutes: 5,
    icon: 'Gauge',
    keywords: ['preamp', 'trim', 'unity', 'dbfs', 'pfl', 'solo', 'clipping', 'noise floor', 'fader'],
    diagram: 'gain-staging',
    diagramCaption:
      'Interactive gain-staging meter: drag the preamp gain trim to position the signal inside the -18 dBFS nominal sweet spot—well above the noise floor while preserving headroom below 0 dBFS clip.',
    simpleExplanation: [
      'Think of gain staging like adjusting water pressure through a chain of pipes and valves. If pressure at the first valve is barely a trickle, turning open a valve at the end mostly amplifies pipe hiss. If pressure at the first valve bursts the pipe, turning down the final tap only gives you a quieter broken signal.',
      'In a live mixing console, every stage—microphone preamp, EQ, compressor, channel fader, mix bus, system processor, and power amplifier—has a "sweet spot" operating window. Setting preamp gain properly right at the input ensures clean, punchy audio throughout the entire show AND puts your channel faders near the 0 dB (unity) mark where fader resolution is finest.',
    ],
    keyPoints: [
      'On digital consoles like the Midas M32, 0 dBFS is absolute digital clipping. Aim for average loud playing at roughly -18 dBFS, with strongest transient peaks reaching -12 to -6 dBFS.',
      'Preamp gain (HA Gain) sets input sensitivity and feeds pre-fader monitor sends; the channel fader controls how much of that channel enters the FOH mix.',
      'Logarithmic console faders have their highest precision around 0 dB (unity): moving 3 dB near unity takes ~10 mm of travel, whereas down at -40 dB the same 10 mm changes level by 15+ dB.',
      'Maintain unity gain across processors: if a compressor reduces peaks by 6 dB or a heavy EQ boost adds 8 dB, check post-processing meters so downstream stages neither starve nor clip.',
      'Once monitor mixes are dialled in during soundcheck, avoid grabbing preamp gain mid-show—changing HA Gain changes every musician’s stage wedge and IEM mix simultaneously!',
    ],
    practicalExample: {
      scenario: 'Soundchecking a dynamic worship lead vocal (Shure Beta 58A into DL16 Stagebox Input 1 → M32 Ch 1).',
      walkthrough:
        'Ask the vocalist to sing the loudest chorus section—not a polite "check one-two". Solo Ch 1 and watch the main PFL meter. Turn up HA Gain until sustained loud phrases hover around -18 dBFS (where green meets amber LEDs) and sudden consonant peaks tickle -12 dBFS. Un-solo, bring Main LR up to show level, and raise Ch 1 fader smoothly toward 0 dB.',
      m32Tip:
        'On the M32, enable "Digital Trim" (HA Gain Split) once stageboxes are shared or monitors are set—this lets you trim channel level digitally without disturbing preamp gain feeding monitor buses.',
    },
    howTo: {
      title: 'How to gain-stage an input channel from scratch',
      steps: [
        'Mute the channel (or pull its fader down) and engage +48V phantom power first if using a condenser mic or active DI.',
        'Disengage heavy EQ boosts and dynamics so you meter the raw preamp signal after the high-pass filter.',
        'Press SOLO (PFL) on the channel and ask the performer to play or sing at realistic performance intensity.',
        'Adjust preamp gain until average loud passages read around -18 dBFS and transient peaks stay safely below -6 dBFS.',
        'Engage EQ and compression, matching compressor makeup gain so bypassed vs engaged loudness stays similar.',
        'Clear SOLO, unmute, and bring the channel fader up into the mix—ideally resting between -10 dB and +5 dB.',
      ],
    },
    commonMistakes: [
      {
        mistake: 'Cranking preamp gain too hot during a quiet line-check, then running channel faders buried at -30 dB.',
        fix: 'Re-check gain during full-band rehearsal when musicians naturally play 6–10 dB louder, keeping faders near unity.',
      },
      {
        mistake: 'Using preamp gain as a volume control mid-song while musicians are on IEMs or floor wedges.',
        fix: 'Use the channel fader (or digital trim) during the show so pre-fader monitor mixes stay rock-solid.',
      },
      {
        mistake: 'Thinking turning down the Master LR fader fixes an input clip LED.',
        fix: 'Once an A/D converter clips at the preamp, distortion is baked into the signal—turn down HA Gain or engage the DI pad.',
      },
    ],
    relatedTopics: ['headroom', 'signal-flow', 'di-boxes', 'phantom-power'],
  },

  /* ================================================================== */
  /* 2. HEADROOM                                                        */
  /* ================================================================== */
  {
    id: 'headroom',
    title: 'Headroom',
    category: 'Signal & Gain',
    summary:
      'The safety margin in decibels between your normal operating audio level and the maximum undistorted clipping limit of a device.',
    difficulty: 'Foundation',
    readMinutes: 5,
    icon: 'BarChart3',
    keywords: ['dbfs', 'dbu', 'crest factor', 'transients', 'clipping', 'saturation', 'limiter', 'dynamic range'],
    diagram: 'headroom',
    diagramCaption:
      'Digital dBFS vs Analog dBu alignment: adjust transient crest factor to see why leaving 18 dB of headroom above -18 dBFS keeps fast drum and vocal peaks clean.',
    simpleExplanation: [
      'Imagine driving through a tunnel in a tall truck: headroom is the clearance between the roof of your truck and the concrete ceiling of the tunnel. On a smooth road you might only need a little space, but when you hit a sudden bump—like a drummer rim-shotting a snare—that extra clearance keeps you from smashing into the ceiling.',
      'Live music is full of fast, unpredictable peaks called transients. Because live instruments aren’t pre-mastered like Spotify tracks, a snare hit or passionate vocal shout can instantaneously jump 12 to 18 dB higher than the average level. Headroom is what lets those peaks punch cleanly through the PA instead of crunching into harsh distortion.',
    ],
    keyPoints: [
      'Headroom = Maximum Clip Level minus Nominal Operating Level. If nominal is -18 dBFS and digital clip is 0 dBFS, you have 18 dB of headroom.',
      'Analog gear typically aligns 0 VU (+4 dBu) with ~18–20 dB of headroom before rail clipping (+22 to +24 dBu), saturating gradually near the top.',
      'Digital converters have zero forgiveness above 0 dBFS: exceeding full-scale chops waveform peaks flat into square-wave harmonic distortion.',
      'Crest factor is the dB difference between peak level and average RMS level—raw snare drums can have an 18 dB crest factor, whereas mastered playback tracks may only have 6–8 dB.',
      'System headroom matters at the amplifiers and speakers too: running amps constantly pinned into their limiters destroys transient impact and overheats voice coils through sustained high average power.',
    ],
    practicalExample: {
      scenario: 'Mixing a dynamic funk band where the snare sounds thin and harsh whenever the chorus hits.',
      walkthrough:
        'Checking the M32 Main LR bus and amplifier rack reveals the mix bus hovering at -2 dBFS and the PA processor limiters flashing solid amber/red on every backbeat. Pulling the group/DCA faders back 6 dB restores mix-bus headroom (-12 to -8 dBFS peaks), and if more room SPL is truly needed without clipping, you need larger PA deployment rather than slamming the limiters.',
      m32Tip:
        'The M32 internal floating-point mix engine has massive internal bus headroom, but the physical XLR D/A outputs still clip hard at 0 dBFS (+21 dBu)—always keep your Main LR and Matrix output meters out of the red!',
    },
    howTo: {
      title: 'How to preserve headroom from stage to PA',
      steps: [
        'Stage input preamps around -18 dBFS nominal so raw mic transients have 12–18 dB of breathing room.',
        'Summing 16–32 channels naturally adds level on the Main LR bus; pull channel faders or DCAs down slightly rather than pulling the Main LR fader down to -20 dB while the bus clips internally.',
        'Watch power amplifier / active speaker limit LEDs: occasional brief flickers on huge kick hits are acceptable, continuous limiting means your PA has run out of acoustic headroom.',
        'Use high-pass filters on non-bass channels so inaudible 30–60 Hz stage rumble doesn’t eat up amplifier and woofer headroom.',
      ],
    },
    commonMistakes: [
      {
        mistake: 'Staging digital console meters like old analog tape decks ("pushing into the yellow/red for warmth").',
        fix: '24-bit converters have >110 dB dynamic range—recording or mixing at -18 dBFS is completely noise-free and never risks digital splatter.',
      },
      {
        mistake: 'Stage-gaining pre-mastered walk-in music to the same peak meter height (-6 dBFS) as a snare drum.',
        fix: 'Compressed playback tracks have a tiny crest factor and will sound deafeningly loud at -6 dBFS; stage playback around -24 to -20 dBFS.',
      },
    ],
    relatedTopics: ['gain-staging', 'signal-flow', 'active-passive-speakers', 'crossover-frequency'],
  },

  /* ================================================================== */
  /* 3. SIGNAL FLOW                                                     */
  /* ================================================================== */
  {
    id: 'signal-flow',
    title: 'Signal flow',
    category: 'Signal & Gain',
    summary:
      'The exact step-by-step path audio travels from microphone capsule through console processing, buses, and amplifiers to the loudspeakers.',
    difficulty: 'Foundation',
    readMinutes: 6,
    icon: 'Workflow',
    keywords: ['channel strip', 'pre-fader', 'post-fader', 'bus', 'aux', 'matrix', 'hpf', 'gate', 'eq', 'compressor'],
    diagram: 'signal-flow',
    diagramCaption:
      'Animated M32-style live signal path: click any block in the chain to inspect what happens to the signal at that stage.',
    simpleExplanation: [
      'Signal flow is the road map of your sound system. Audio always travels in one direction—from a source on stage, down cables into a stagebox, through a sequence of processing blocks inside the mixer channel, out through buses and outputs, and finally into amplifiers and speakers.',
      'Under pressure during a live show, 90% of troubleshooting is simply knowing signal flow. When a vocal disappears from FOH but is still loud in the singer’s floor monitor, knowing that monitor sends tap BEFORE the channel fader immediately tells you the mic, cable, and preamp are fine—the issue is at the channel mute, fader, DCA, or LR routing assign!',
    ],
    keyPoints: [
      'Standard channel strip order: Source → Preamp (+48V) → Polarity (Ø) → High-Pass Filter (Low Cut) → Gate → EQ → Compressor → Fader & Mute → Pan & Bus Assign.',
      'On the Midas M32, you can toggle whether the Compressor sits pre-EQ or post-EQ, and where mix-bus sends tap the channel (IN/LC, Pre-EQ, Post-EQ, Pre-Fader, Post-Fader, or Subgroup).',
      'Pre-Fader sends ignore the channel fader—essential for stage monitors and IEMs so FOH balance tweaks don’t startle performers.',
      'Post-Fader sends follow the channel fader—essential for Reverb and Delay FX sends so pushing a vocal up or pulling it to silence keeps the wet/dry ratio intact.',
      'Power sequence follows signal flow: turn ON front-to-back (Console → DSP → Amps/Powered Speakers LAST); turn OFF back-to-front (Amps FIRST → Console LAST) to avoid destructive power pops!',
    ],
    practicalExample: {
      scenario: 'During line check, Ch 5 (Acoustic Guitar DI) meters healthy green on the channel strip, is loud in the wedges, yet produces zero sound in the Main PA.',
      walkthrough:
        'Because the channel meter and pre-fader wedge send both work, everything up to the fader is healthy. Walking downstream: Fader is at 0 dB, Channel Mute is off, DCA 2 (Band) is unmuted—aha! On the M32 HOME/MAIN tab, the "Main Stereo (LR)" assign button was accidentally switched off when routing the guitar to a subgroup.',
      m32Tip:
        'Check DCA and Mute Group assignments fast on the M32: if a channel is unmuted locally but Assigned to a muted DCA, its mute LED flashes or dims depending on mute-group config, silencing post-fader audio while pre-fader wedges keep playing!',
    },
    howTo: {
      title: 'How to trace a silent channel in 15 seconds (Half-Split Method)',
      steps: [
        'SOLO/PFL the channel on the console: do you see meter activity? This immediately splits the problem into "Stage/Input side" vs "Console/Output side".',
        'If NO input meter: check Stagebox routing patch, +48V phantom power (for condensers/active DIs), instrument volume/mute pedal, DI pad, and XLR cable.',
        'If input meter IS present: check Channel Mute, DCA mutes/faders, Subgroup/Main LR assign switch, and Channel Fader.',
        'If Main LR meter is bouncing but the room is silent: check Matrix routing, physical XLR Out patch, system DSP mute, and power amps / speaker power.',
      ],
    },
    commonMistakes: [
      {
        mistake: 'Sending channels to a Reverb FX bus Pre-Fader, leaving ghostly disembodied reverb echoing in the hall when the channel fader is pulled down.',
        fix: 'Always set FX buses (Buses 13–16 on M32 by default) to Post-Fader.',
      },
      {
        mistake: 'Shutting down the mixing console before turning off powered speakers or power racks.',
        fix: 'Remember "Amps ON last, Amps OFF first"—every single gig, without exception.',
      },
    ],
    relatedTopics: ['gain-staging', 'xlr-trs', 'di-boxes', 'active-passive-speakers'],
  },

  /* ================================================================== */
  /* 4. FEEDBACK                                                        */
  /* ================================================================== */
  {
    id: 'feedback',
    title: 'Feedback',
    category: 'Signal & Gain',
    summary:
      'A runaway acoustic loop caused when sound from a speaker re-enters an open microphone in phase at equal or greater level than the original signal.',
    difficulty: 'Foundation',
    readMinutes: 6,
    icon: 'Radio',
    keywords: ['ringing out', 'gain before feedback', 'gbf', 'geq', 'peq', 'notch', 'monitors', 'howl'],
    diagram: 'feedback',
    diagramCaption:
      'Acoustic loop gain simulation: push loop gain toward the 0 dB unity threshold to see resonant frequencies ring, then engage a narrow PEQ notch filter to restore Gain Before Feedback.',
    simpleExplanation: [
      'Feedback happens when a microphone "hears" its own speaker loud enough to re-amplify itself in an endless circle. Within milliseconds, whichever frequency travels most efficiently around that Speaker → Air → Mic → Mixer → Speaker loop builds into a familiar low howl or piercing whistle.',
      'Beginners often reach straight for heavy EQ to fight feedback, but physics always wins first: moving a singer’s lips twice as close to the microphone gives you +6 dB more vocal before feedback—equivalent to quadrupling amplifier power—without cutting a single frequency!',
    ],
    keyPoints: [
      'Gain Before Feedback (GBF) is governed first by acoustics: source-to-mic distance, mic-to-speaker distance, microphone polar null alignment, and room reflections.',
      'Every doubling of open identical microphones reduces system GBF by ~3 dB (NOM – Number of Open Microphones rule). Mute unused speech and vocal mics!',
      'Use narrow high-Q Parametric EQ cuts (Q = 6 to 10, -3 to -6 dB) to notch specific resonant rings cleanly rather than carving huge wide holes out of vocal intelligibility.',
      'Learn common frequency rings by ear: 200–350 Hz ("wooo" hollow mud), 800 Hz–1 kHz ("aaah" nasal horn), 2.5–4 kHz ("eeee" piercing pain zone), 6.3–8 kHz ("ssss" metallic whistle).',
      'Heavy compression on live vocal mics reduces Gain Before Feedback in monitors! Never compress a channel inside a floor-wedge monitor path if stage volume is tight—tap monitor sends Pre-Compressor.',
    ],
    practicalExample: {
      scenario: 'A corporate VIP presenter wearing a lavalier lapel mic walks downstage in front of the FOH speakers and triggers a 630 Hz ring.',
      walkthrough:
        'First, pull the presenter channel or Speech Group down 2–3 dB immediately to stop the ring. Engage a 120 Hz high-pass filter on the lavalier, watch the channel RTA or listen for the 630 Hz honk, and apply a surgical -4 dB PEQ cut at 630 Hz with Q = 7. Keep compression gentle (2:1, high threshold) so pause make-up gain doesn’t invite another ring.',
      m32Tip:
        'Turn on the M32 EQ RTA overlay ("RTA" button above the EQ screen in Pre/Post spectrograph mode)—feedback spikes light up as bright vertical lines right behind your 4-band PEQ handles!',
    },
    howTo: {
      title: 'How to ring out a stage monitor wedge safely',
      steps: [
        'Position the vocal mic on its stand at realistic performance height and aim the floor wedge straight into the microphone’s polar null (180° for cardioid, ~126° for supercardioid).',
        'Engage the vocal channel HPF (100–120 Hz) and verify the monitor bus EQ starts flat.',
        'Slowly raise the monitor master fader (keep a finger right on the mute/fader!) until you hear the first faint ring sustain—do NOT push into a full deafening squeal.',
        'Identify that frequency by ear or RTA and pull a narrow PEQ notch (-3 to -5 dB, Q ≈ 6–8) on the monitor bus until the ring stops.',
        'Push the monitor master up slightly until the 2nd and 3rd resonant modes appear and notch them similarly. Stop after 3–4 surgical cuts—if everything starts ringing at once, you have reached the physical acoustic limit of that stage!',
        'Pull the monitor master back down 3–6 dB to normal show level so you retain a clean safety margin.',
      ],
    },
    commonMistakes: [
      {
        mistake: 'Pulling down 12 adjacent sliders on a 31-band Graphic EQ until the monitor sounds dull, quiet, and hollow.',
        fix: 'If you have cut 10 bands across the spectrum, simply turn the overall monitor master down 4 dB and flatten the EQ—you’ll get cleaner clarity at the same gain!',
      },
      {
        mistake: 'Ringing out an empty microphone stand without standing behind it, then wondering why feedback returns when the singer steps up.',
        fix: 'A human head, chest, and cupped hands reflect high-mids straight back into the mic capsule! Always stand in the singer’s position (at arm’s length from your ears) while ringing out.',
      },
    ],
    relatedTopics: ['monitor-placement', 'speaker-placement', 'rta', 'gain-staging'],
  },

  /* ================================================================== */
  /* 5. PHASE CANCELLATION                                              */
  /* ================================================================== */
  {
    id: 'phase-cancellation',
    title: 'Phase cancellation',
    category: 'Phase & Cabling',
    summary:
      'Frequency-dependent constructive and destructive interference (comb filtering) when two time-offset copies of the same signal combine.',
    difficulty: 'Intermediate',
    readMinutes: 7,
    icon: 'Waves',
    keywords: ['comb filtering', 'time alignment', 'delay', '3:1 rule', 'interference', 'wavelength', 'nulls'],
    diagram: 'phase-cancellation',
    diagramCaption:
      'Interactive Phase & Comb-Filter Lab: drag the arrival delay slider (0–5 ms) to watch two sine waves cancel in real time and observe the classic repeating comb-filter notches across 20 Hz – 20 kHz.',
    simpleExplanation: [
      'Sound is a wave of alternating high pressure (peaks) and low pressure (troughs). When the exact same sound arrives via two paths at slightly different times—for example, a guitar amp picked up by both a close mic and a distant mic—the wave peaks no longer line up at every frequency.',
      'At frequencies where the delay happens to equal half a wavelength (180° out of phase), one wave pushes while the other pulls and the sound vanishes! At frequencies where the delay equals a full wavelength (360°), they double up (+6 dB). Plotting this across all frequencies looks just like the teeth of a hair comb—hence the name "comb filtering", which sounds thin, hollow, and swishy.',
    ],
    keyPoints: [
      'Phase shift depends on BOTH time offset (Δt) and frequency (f): φ = 360° × f × Δt. A 1 ms delay is only 36° at 100 Hz, but a full 180° cancellation at 500 Hz, 1500 Hz, 2500 Hz, and every odd multiple!',
      'First comb-filter cancellation notch occurs at f₁ = 1 / (2 × Δt), and notches repeat every Δf = 1 / Δt Hz.',
      'The 3:1 Rule for multi-miking: place any second open microphone at least 3× farther from the first sound source than the first mic is from its source so bleed stays ≥9.5 dB lower (limiting comb-filter ripple to under ±1.5 dB).',
      'Unlike polarity (a simple +/- wire flip), true phase offset comes from time/distance differences and requires physical mic repositioning or digital time delay to fix across all frequencies.',
      'Sound travels roughly 343 m/s (~0.343 m or 1.13 ft per millisecond at 20 °C)—just 17 cm (6.7 in) of path difference creates a 0.5 ms offset and a deep notch at 1 kHz!',
    ],
    practicalExample: {
      scenario: 'Blending a bass guitar DI (instant electrical arrival) with a bass cabinet microphone sitting 30 cm off the speaker cone + speaker DSP latency (total 2.2 ms late).',
      walkthrough:
        'Pushing both faders up together unexpectedly makes the bass lose punch around 227 Hz! Instead of boosting EQ, dial 2.2 ms of input delay onto the faster Bass DI channel so both transient wavefronts hit the mix bus at the exact same sample—suddenly the low-end locks together with huge weight.',
      m32Tip:
        'Every M32 input channel has a built-in Line Delay right on the CONFIG tab (0.3 ms up to 500 ms, displayed simultaneously in ms, meters, and feet)—perfect for aligning DI + amp mics!',
    },
    howTo: {
      title: 'How to hear and eliminate comb filtering on dual-source instruments',
      steps: [
        'Stage both channels (e.g., Guitar Mic A and Mic B, or Bass DI and Amp Mic) to equal loudness when soloed individually in mono.',
        'Unmute both channels panned dead-center and listen critically: if the combined tone sounds thinner, hollow, or quieter than one channel alone, you have phase/polarity cancellation.',
        'First test the Polarity (Ø) button on one channel—if one Position is dramatically fuller, keep that position.',
        'Next, adjust physical mic capsule alignment (lining both capsules flush to the speaker grille) OR gently sweep the M32 input delay (0.3–5 ms) on the earlier signal (usually the DI) until low-mid punch snaps into maximum focus.',
      ],
    },
    commonMistakes: [
      {
        mistake: 'Trying to boost a phase-cancellation dip with +12 dB of EQ.',
        fix: 'Two equal out-of-phase waves sum to zero no matter how hard you boost them—align time/mic distance or mute one of the redundant mics instead.',
      },
      {
        mistake: 'Placing two podium/lectern mics 25 cm apart summed equally to mono "for backup".',
        fix: 'As the speaker turns their head slightly, comb-filter notches sweep violently across their voice. Use ONE primary mic and keep the backup mic muted (or -15 dB down) until needed!',
      },
    ],
    relatedTopics: ['polarity', 'crossover-frequency', 'smaart-concepts', 'speaker-placement'],
  },

  /* ================================================================== */
  /* 6. POLARITY                                                        */
  /* ================================================================== */
  {
    id: 'polarity',
    title: 'Polarity',
    category: 'Phase & Cabling',
    summary:
      'The instantaneous positive (+) versus negative (−) orientation of an electrical audio waveform, toggled 180° at all frequencies by the Ø button.',
    difficulty: 'Foundation',
    readMinutes: 5,
    icon: 'GitCompare',
    keywords: ['invert', '180 degrees', 'snare bottom', 'pin 2 hot', 'polarity switch', 'phase button'],
    diagram: 'polarity',
    diagramCaption:
      'Snare Top + Bottom Mic Polarity Demo: toggle the Ø Polarity Invert button on the bottom snare mic to turn destructive low-end cancellation into +6 dB punchy summation.',
    simpleExplanation: [
      'When a drummer hits the top skin of a snare drum, BOTH drumheads move downward together toward the floor. For the top microphone pointing down, the head moves AWAY from it (creating low air pressure / negative voltage). At that exact same instant, for the bottom microphone pointing UP, the bottom head moves TOWARD it (creating high air pressure / positive voltage)!',
      'Because the two mics sit on opposite sides of the same moving drum, their electrical waveforms are exact mirror images—one goes up (+) while the other goes down (−). Summed together on your mixer, the fat low-end body of the snare cancels out! Pressing the Polarity Invert button (marked Ø) on the bottom snare channel simply flips + and − instantaneously, locking both waveforms together.',
    ],
    keyPoints: [
      'Console manufacturers historically labelled the Ø button "Phase", but technically it is Polarity Inversion: it multiplies the signal by −1, flipping every frequency by 180° with ZERO time delay.',
      'Polarity cannot fix a time-delay problem across all frequencies, and time delay cannot fix a pure polarity flip across all frequencies—they are distinct phenomena that often work together.',
      'Classic places to check Ø: Snare Top vs Snare Bottom, Kick In (inside shell) vs Kick Out (front head), front + open-back guitar cabinet mics, and dual-element acoustic guitar setups (pickup + mic).',
      'A miswired XLR cable with Pin 2 and Pin 3 swapped on one end inverts signal polarity—catastrophic if one main PA speaker is wired inverted relative to the other (center bass disappears!).',
      'Flipping Ø on a completely isolated solo source (like an unaccompanied vocal with zero stage bleed) has virtually no audible effect, though in tiny IEM/headphone mixes bone-conduction with a singer’s own skull can make one polarity feel more natural!',
    ],
    practicalExample: {
      scenario: 'Soundchecking a rock drum kit: Snare Top (SM57) sounds beefy alone, Snare Bottom (e904) sounds crisp alone, but raising Snare Bottom makes the drum sound papery and gutless.',
      walkthrough:
        'Leave both Snare Top and Snare Bottom unmuted at equal level and press the Ø Polarity button on the Snare Bottom channel while the drummer plays steady quarter-notes. Instantly, 160–220 Hz chest punch jumps back into the snare! Leave Ø engaged on Snare Bottom for the rest of the gig.',
      m32Tip:
        'On the M32 physical surface, the dedicated Ø button sits right in the CONFIG/PREAMP top-left encoder section (and on the on-screen CONFIG tab right next to +48V).',
    },
    howTo: {
      title: 'The 3-second Polarity A/B Check',
      steps: [
        'Whenever two channels capture opposite sides of an instrument—or whenever blending any two mics/DIs on one instrument—bring both channels to roughly equal volume in mono.',
        'Toggle Ø on the secondary channel back and forth while listening specifically to the low-frequency body (80–250 Hz), where long wavelengths overlap most strongly.',
        'Keep whichever switch position gives louder, fuller low-end punch. Trust your ears over assumptions—internal mic wiring or drum spacing occasionally surprises you!',
      ],
    },
    commonMistakes: [
      {
        mistake: 'Automatically flipping Ø on snare bottom by habit without listening.',
        fix: 'Always A/B by ear! Depending on overhead mic distance and drum depth, flipping snare bottom occasionally cancels against the overheads even when it sums with snare top—check the whole kit together.',
      },
      {
        mistake: 'Calling every time-alignment issue "out of polarity" or expecting Ø alone to fix a 15-meter delay tower.',
        fix: 'Use delay (time alignment) for distance offsets, and Ø (polarity) for physical push/pull or Pin 2/3 inversions.',
      },
    ],
    relatedTopics: ['phase-cancellation', 'balanced-unbalanced', 'xlr-trs', 'subwoofer-configuration'],
  },

  /* ================================================================== */
  /* 7. BALANCED AND UNBALANCED SIGNALS                                 */
  /* ================================================================== */
  {
    id: 'balanced-unbalanced',
    title: 'Balanced and unbalanced signals',
    category: 'Phase & Cabling',
    summary:
      'How three-conductor differential signalling cancels electromagnetic hum and interference over long stage cable runs.',
    difficulty: 'Foundation',
    readMinutes: 6,
    icon: 'Shield',
    keywords: ['cmrr', 'common mode rejection', 'differential', 'hot', 'cold', 'shield', 'hum', 'buzz', 'interference'],
    diagram: 'balanced-unbalanced',
    diagramCaption:
      'Common-Mode Rejection (CMRR) in action: toggle between Balanced and Unbalanced transmission to see how a differential input subtracts Cold from Hot—doubling the audio while cancelling cable noise.',
    simpleExplanation: [
      'A live stage is an obstacle course of invisible electrical noise: lighting dimmers, LED walls, power strips, and radio transmitters all induce buzz into audio cables acting like antennas. On a two-wire unbalanced guitar cable (Signal + Ground), any buzz picked up along the wire mixes permanently with the music.',
      'Balanced audio solves this with a clever trick using two signal wires twisted tightly together inside a shield: Hot (+) carries the audio upright, while Cold (−) carries an inverted mirror-image copy (with matched impedance on both lines). Any interference hits both twisted wires identically (+Noise on Hot, +Noise on Cold). At the mixer input, a differential amplifier subtracts Cold from Hot: subtracting a negative audio wave DOUBLES the music, while subtracting identical noise from itself cancels the buzz to silence!',
    ],
    keyPoints: [
      'Unbalanced cables use 2 conductors (Signal + Ground/Shield): simple and standard for guitars, pedals, and short synth patch cords—keep runs under 3–5 meters (10–15 ft) to avoid hum and capacitive HF roll-off.',
      'Balanced cables use 3 conductors (Hot +, Cold −, and Shield/Ground) via XLR or 1/4" TRS connectors, enabling clean 50–100+ meter analog snake runs.',
      'Common-Mode Rejection Ratio (CMRR, typically 60–90 dB on Midas preamps) measures how effectively equal noise on both signal conductors is rejected. True rejection fundamentally relies on matched impedance across the two twisted-pair conductors.',
      'Differential subtraction math: ( +Audio + Noise ) − ( −Audio + Noise ) = 2 × Audio + 0 × Noise (+6 dB clean signal gain, cancelled interference!).',
      'Plugging an unbalanced TS plug into a balanced line-input shorts Cold (−) to Ground—it will pass audio, but drops 6 dB and loses all balanced noise rejection across the cable length.',
    ],
    practicalExample: {
      scenario: 'A keyboardist runs a 15-meter unbalanced guitar cable from their stage piano straight across a lighting power distro into the stagebox via an adapter—producing loud 50/60 Hz dimmer buzz.',
      walkthrough:
        'Replace the long 15 m unbalanced run: plug a short 1.5 m TS patch cord from the keyboard straight into a stereo Passive DI box right at the keyboard stand, then run a 15 m balanced XLR cable from the DI out across the stage to the stagebox. The dimmer buzz vanishes completely.',
      m32Tip:
        'All 32 XLR mic inputs and 16 XLR main outputs on the M32 are electronically balanced; the Aux 1–6 1/4" jacks are also Impedance-Balanced TRS—use TRS-to-TRS or TRS-to-XLR cables for balanced noise rejection!',
    },
    howTo: {
      title: 'How to choose balanced vs unbalanced cabling on stage',
      steps: [
        'Use Balanced XLR for all microphones, stagebox trunks, DI outputs, active speakers, and amp rack feeds regardless of length.',
        'Use Balanced 1/4" TRS for console Aux/Insert line patches and studio monitors that have balanced TRS jacks.',
        'Keep Unbalanced 1/4" TS cables strictly under 3–5 meters (instrument to pedalboard/amp/DI box) and cross AC power cords at 90° angles rather than bundling them parallel.',
        'Never run consumer 3.5 mm laptop/phone outputs long distances unbalanced—drop a stereo laptop DI box right beside the laptop!',
      ],
    },
    commonMistakes: [
      {
        mistake: 'Assuming any cable with an XLR connector on one end is automatically balanced.',
        fix: 'An unbalanced TS-to-XLR adapter cable is completely unbalanced the entire way! Use a DI box to truly balance an unbalanced source.',
      },
      {
        mistake: 'Coiling excess unbalanced audio cable right on top of a power strip or lighting transformer.',
        fix: 'A coiled cable next to an AC transformer acts as the secondary winding of an air-core transformer—separate audio and AC power runs and cross at 90° when unavoidable.',
      },
    ],
    relatedTopics: ['xlr-trs', 'di-boxes', 'polarity', 'phantom-power'],
  },

  /* ================================================================== */
  /* 8. XLR AND TRS CONNECTIONS                                         */
  /* ================================================================== */
  {
    id: 'xlr-trs',
    title: 'XLR and TRS connections',
    category: 'Phase & Cabling',
    summary:
      'Pinouts, wiring standards, and critical differences between 3-pin XLR, balanced 1/4" TRS, unbalanced TS, and stereo headphone TRS.',
    difficulty: 'Foundation',
    readMinutes: 6,
    icon: 'Cable',
    keywords: ['pin 1', 'pin 2 hot', 'pin 3', 'tip ring sleeve', 'ts', 'connector', 'headphone cancellation', 'aes14'],
    diagram: 'xlr-trs',
    diagramCaption:
      'Standard AES14 XLR Pinout (1 = Shield/Ground, 2 = Hot +, 3 = Cold −) paired with 1/4" Balanced TRS versus Unbalanced TS cutaway anatomy.',
    simpleExplanation: [
      'Audio connectors look similar on the outside, which causes one of the most common disasters in live sound. A 3-pin XLR cable is the locking workhorse of professional audio: its pins always follow the international standard Pin 1 = Ground/Shield, Pin 2 = Hot (+), and Pin 3 = Cold (−), with male pins pointing in the direction audio flows.',
      'Quarter-inch (6.35 mm) plugs come in two flavours: TS (Tip-Sleeve, one black insulating ring = 2 conductors, unbalanced mono) and TRS (Tip-Ring-Sleeve, two black rings = 3 conductors). Here is the trap: a 3-conductor TRS cable can carry EITHER one balanced mono signal (Tip+, Ring−, Sleeve) OR two unbalanced stereo Left/Right signals (Tip=Left, Ring=Right, Sleeve)! Plugging a stereo TRS cable straight into ONE balanced mono mixer input subtracts Left minus Right—wiping out the lead vocal and kick drum!',
    ],
    keyPoints: [
      'Universal XLR Pinout (AES14 / IEC 60268-12): Pin 1 = Shield / Chassis Ground, Pin 2 = Hot (+ / Non-Inverting), Pin 3 = Cold (− / Inverting). Mnemonic: "1 = Earth, 2 = Positive, 3 = Negative" (X-L-R: External, Line, Return).',
      'XLR gender follows signal direction: Microphone/DI outputs are Male (pins); Mixer/Stagebox inputs are Female (sockets).',
      'Balanced 1/4" TRS maps 1-to-1 with XLR: Tip ↔ Pin 2 (Hot +), Ring ↔ Pin 3 (Cold −), Sleeve ↔ Pin 1 (Shield/Ground).',
      'Unbalanced 1/4" TS has only Tip (Signal) and Sleeve (Ground)—standard for electric guitars, bass, and mono synth outputs.',
      'Stereo 3.5 mm / 1/4" TRS (phones/laptops) carries Tip = Left, Ring = Right, Sleeve = Ground. Always split stereo TRS into TWO separate mono Left + Right TS feeds (via a Y-breakout or stereo laptop DI) into two panned console channels!',
    ],
    practicalExample: {
      scenario: 'During a wedding soundcheck, the DJ plugs a single 3.5 mm TRS-to-XLR cable from a laptop straight into Ch 16—the backing music plays eerie hollow reverb while the lead singer completely disappears!',
      walkthrough:
        'Ch 16’s balanced preamp took Tip (Left) as Hot (+) and Ring (Right) as Cold (−) and subtracted Left − Right! Everything panned center in the song (lead vocal, kick, bass, snare) cancelled out, leaving only hard-panned stereo reverb. Swapping to a 3.5 mm TRS-to-Dual-1/4" TS Y-cable feeding a Stereo DI box into Ch 15 (panned L) & Ch 16 (panned R) restores full stereo music.',
      m32Tip:
        'Need quick laptop/phone playback on an M32 surface? Use the RCA / 1/4" Aux In 5 & 6 jacks on the back of the console (link Aux 5–6 as a stereo pair)—never jam a stereo 3.5 mm-to-single-XLR adapter into a mic channel (especially if +48V might be on!).',
    },
    howTo: {
      title: 'How to inspect and verify unfamiliar 1/4" and XLR cables',
      steps: [
        'Count the black insulating bands on any 1/4" or 3.5 mm plug: 1 band = TS (2 conductors, mono unbalanced); 2 bands = TRS (3 conductors, either balanced mono OR unbalanced stereo); 3 bands = TRRS (headset with mic—avoid using directly into pro audio!).',
        'Before connecting a consumer phone/laptop via any XLR adapter, double-check that +48V Phantom Power is OFF on those mixer channels (better yet, always go through a transformer DI box).',
        'Keep a pocket cable tester in your toolbag to catch swapped Pin 2/Pin 3 polarity or lifted Pin 1 shields before showtime.',
      ],
    },
    commonMistakes: [
      {
        mistake: 'Using a single 3.5 mm TRS-to-XLR Male cable from a laptop or phone into one balanced mic input.',
        fix: 'Never feed stereo TRS into a single balanced differential input—split Left and Right with a stereo DI box (e.g. Radial ProAV2 / PC-DI) into two channels (or a mono-summing transformer DI).',
      },
      {
        mistake: 'Using thin shielded 1/4" TS guitar cable to connect a power amplifier to a passive speaker.',
        fix: 'Instrument cable tiny 24–28 AWG core wire can melt and damage the amp output stage! Passive speakers require unshielded heavy-gauge 12–14 AWG two-conductor speaker cable (typically NL4 Speakon).',
      },
    ],
    relatedTopics: ['balanced-unbalanced', 'phantom-power', 'di-boxes', 'polarity'],
  },

  /* ================================================================== */
  /* 9. PHANTOM POWER                                                   */
  /* ================================================================== */
  {
    id: 'phantom-power',
    title: 'Phantom power',
    category: 'Phase & Cabling',
    summary:
      'How +48V DC travels invisibly down standard XLR microphone cables to power condenser mics and active DI boxes—and how to use it safely.',
    difficulty: 'Foundation',
    readMinutes: 5,
    icon: 'Zap',
    keywords: ['+48v', '48 volts', 'condenser', 'ribbon mic', 'active di', 'iec 61938', '6.81k'],
    diagram: 'phantom-power',
    diagramCaption:
      'IEC 61938 +48V Phantom Circuit: toggle +48V ON to watch equal DC voltage travel up matched 6.81 kΩ resistors onto BOTH Pin 2 and Pin 3 (returning via Pin 1 shield), leaving 0 V potential difference across a balanced dynamic mic coil.',
    simpleExplanation: [
      'Condenser microphones and active DI boxes contain tiny internal amplifiers that need power to work, yet they don’t have power cords. Instead, the mixing console sends +48 Volts of DC electricity "invisibly" down the exact same 3-pin XLR cable carrying the audio back to the mixer.',
      'Why is it called "phantom" power, and why doesn’t +48V fry a standard dynamic vocal mic like an SM58? Because the mixer puts the exact same +48 Volts onto BOTH audio wires (Pin 2 and Pin 3) relative to the Ground shield (Pin 1). A balanced dynamic mic sits only across Pin 2 and Pin 3—and since 48 minus 48 equals 0 Volts difference, zero DC current flows through its voice coil! Condenser mics tap the 48V drop between Pins 2/3 and Pin 1 Ground to run their electronics.',
    ],
    keyPoints: [
      'Standard IEC 61938 P48 supplies +48V DC (±4V) through precision-matched 6.81 kΩ resistors onto Pin 2 and Pin 3 (max ~10–14 mA per channel), returning via Pin 1 shield—so a lifted/broken Pin 1 shield kills phantom power completely!',
      'Devices that REQUIRE +48V: Condenser microphones (small/large diaphragm, overheads, gooseneck podium mics, choir mics), Active DI boxes (without 9V batteries), and inline mic boosters (Cloudlifter / FetHead).',
      'Devices that DO NOT need +48V: Dynamic mics (SM58, SM57, e835, Beta 52A), Passive DI boxes, Wireless mic receivers (powered by AC mains!), and Active powered speakers.',
      'Devices ENDANGERED by +48V: Vintage/passive Ribbon microphones (if patched via TRS patchbays or miswired cables!) and unbalanced consumer devices (laptops, smartphones, iPads plugged in via direct 3.5 mm-to-XLR cables!).',
      'Always MUTE the channel (or master outputs) before switching +48V ON or OFF, and wait 5–10 seconds for DC blocking capacitors to stabilise before unmuting—otherwise a massive thump hits the subwoofers!',
    ],
    practicalExample: {
      scenario: 'Setting up drum overheads (pair of small-diaphragm condensers on Ch 9–10) alongside dynamic tom mics (Ch 5–8) and a laptop playback feed (Ch 15–16).',
      walkthrough:
        'Mute Ch 9 & 10 first, press +48V individually on Ch 9 and Ch 10, wait 5 seconds for the meter charging spike to settle to silence, then unmute and set gain. Keep +48V OFF on the dynamic tom channels and—most critically—isolate the laptop through a passive transformer DI so +48V can never reach the laptop’s headphone DAC.',
      m32Tip:
        'Unlike small budget mixers that switch +48V globally in blocks of 8 channels, the Midas M32 and DL16/DL32 stageboxes switch +48V independently per individual XLR preamp!',
    },
    howTo: {
      title: 'Safe +48V Phantom Power Routine (Mute → Plug → Power → Wait → Unmute)',
      steps: [
        'MUTE the channel on the console before plugging or unplugging any XLR cable on stage.',
        'Connect the condenser microphone or active DI box with a verified 3-pin balanced XLR cable (intact Pin 1 shield!).',
        'Engage +48V on that specific channel.',
        'Watch the channel input meter: you will see a brief spike as coupling capacitors charge—wait 5 seconds until the meter drops back to zero.',
        'Before tearing down after the show, MUTE the channel, turn +48V OFF, wait 5 seconds for discharge, and then unplug the mic.',
      ],
    },
    commonMistakes: [
      {
        mistake: 'Hot-plugging a condenser mic into a live unmuted channel with +48V already active while the PA is turned up.',
        fix: 'The gunshot-loud DC transient pop can trip amp protection or damage tweeters and ears—always mute before patching or toggling +48V!',
      },
      {
        mistake: 'Turning on +48V into a phone/MacBook connected via a cheap 3.5 mm-to-XLR adapter.',
        fix: '48V fed straight into an unbalanced consumer headphone chip frequently burns out the device’s audio output permanently. Always put a passive DI box in between!',
      },
    ],
    relatedTopics: ['xlr-trs', 'di-boxes', 'balanced-unbalanced', 'signal-flow'],
  },

  /* ================================================================== */
  /* 10. DI BOXES                                                       */
  /* ================================================================== */
  {
    id: 'di-boxes',
    title: 'DI boxes',
    category: 'Phase & Cabling',
    summary:
      'Direct Injection boxes convert high-impedance unbalanced instruments into low-impedance balanced mic-level XLR feeds and eliminate ground-loop hum.',
    difficulty: 'Foundation',
    readMinutes: 6,
    icon: 'Box',
    keywords: ['direct box', 'hi-z', 'lo-z', 'impedance', 'passive di', 'active di', 'ground lift', 'pad', 'thru'],
    diagram: 'di-boxes',
    diagramCaption:
      'Interactive DI Box Architecture: toggle the GROUND LIFT switch to break a 50/60 Hz ground-loop hum path between stage amp and FOH console, or engage the -15 dB PAD for hot line inputs.',
    simpleExplanation: [
      'If you plug an electric bass or acoustic guitar pickup directly into a long cable to the mixer, two bad things happen: the mixer’s low-impedance mic input "loads down" the delicate pickup (stealing all its treble and punch), and the long unbalanced wire picks up terrible electrical hum.',
      'A DI (Direct Injection) box sits right at the musician’s feet as a translator. It welcomes the guitar with a friendly high-impedance (Hi-Z) 1/4" input, splits off a parallel "THRU" jack to feed the musician’s stage amplifier, and converts the signal into a rugged, low-impedance (Lo-Z) balanced XLR mic signal that glides 100 meters to the mixing desk crystal-clear!',
    ],
    keyPoints: [
      'Three core jobs of a DI box: (1) Impedance matching (Hi-Z ~1 MΩ down to Lo-Z ~150 Ω), (2) Unbalanced-to-Balanced conversion, and (3) Level matching + galvanic ground isolation.',
      'Rule of opposites for choosing Active vs Passive DI: Passive instrument pickup (vintage P-Bass, passive acoustic piezo) → ACTIVE DI (+48V powered FET buffer won’t load the pickup). Active high-output source (keyboards, active 9V bass, DJ mixer, laptop) → PASSIVE DI (transformer handles huge signal swings without clipping and needs no power!).',
      'The THRU jack is wired directly in parallel with the INPUT jack so the player’s stage amp still receives the untouched raw instrument signal.',
      'The PAD switch (-15 dB or -20 dB) attenuates hot keyboard, amp-modeler, or DJ outputs so they don’t saturate the DI transformer or active buffer.',
      'The GROUND LIFT switch safely disconnects Pin 1 XLR shield continuity inside the DI box to cure 50/60 Hz AC ground loops between stage power and FOH power—never lift the third safety-earth prong on an AC mains plug!',
    ],
    practicalExample: {
      scenario: 'A bassist connects their pedalboard into a DI box, runs THRU into their Ampeg stage combo amp, and XLR out to the stagebox—suddenly a loud 60 Hz hum buzzes through FOH.',
      walkthrough:
        'Because the stage amp is grounded to a stage wall outlet and the console/stagebox is grounded to a separate FOH power circuit, a ground loop current flows down the XLR Pin 1 shield! Flipping the GROUND LIFT button on the DI box breaks the audio-shield loop while keeping both AC safety earths 100% intact—the hum drops straight to dead silence.',
      m32Tip:
        'Remember: if you are using an ACTIVE DI powered by +48V phantom power from the M32, +48V requires Pin 1 ground continuity to return current! Most pro active DIs lift audio ground via an internal DC-DC isolator, but cheap active DIs can lose power when Ground Lift is pressed—passive transformer DIs (like Radial ProDI/JDI) lift ground effortlessly with zero power dependency.',
    },
    howTo: {
      title: 'How to patch an instrument through a DI box on stage',
      steps: [
        'Plug a short (< 3 m) 1/4" TS instrument cable from the instrument or pedalboard output into the DI box INPUT jack.',
        'If the musician also uses a stage amp, run a second short 1/4" TS cable from the DI box THRU jack into the amp input.',
        'Connect a balanced XLR cable from the DI box XLR OUTPUT to your stagebox input (mute the console channel first!).',
        'If using an Active DI, engage +48V phantom power on that console channel and check the DI’s power LED.',
        'If the source sounds distorted even at low console preamp gain, press the -15 dB PAD on the DI box; if you hear 50/60 Hz mains buzz, engage GROUND LIFT.',
      ],
    },
    commonMistakes: [
      {
        mistake: 'Plugging the guitar into the THRU jack and the stage amp into INPUT (or plugging a speaker-level amp head output into a normal instrument DI!).',
        fix: 'Verify INPUT vs THRU labels clearly—and NEVER connect a 100W tube amp’s SPEAKER OUT into a standard DI unless it is specifically rated as a speaker-level load/DI!',
      },
      {
        mistake: 'Leaving the -15 dB / -20 dB PAD engaged by accident on a quiet passive acoustic guitar, forcing +55 dB of noisy console preamp hiss.',
        fix: 'Always reset DI box PAD and GROUND LIFT switches to 0 dB / Normal during stage prep, engaging them intentionally only when needed.',
      },
    ],
    relatedTopics: ['balanced-unbalanced', 'phantom-power', 'xlr-trs', 'gain-staging'],
  },

  /* ================================================================== */
  /* 11. ACTIVE AND PASSIVE SPEAKERS                                    */
  /* ================================================================== */
  {
    id: 'active-passive-speakers',
    title: 'Active and passive speakers',
    category: 'Loudspeakers & Stage',
    summary:
      'Comparing self-powered bi-amped loudspeakers with built-in DSP against external amplifier racks driving passive Speakon speaker cabinets.',
    difficulty: 'Foundation',
    readMinutes: 6,
    icon: 'Speaker',
    keywords: ['powered', 'unpowered', 'bi-amp', 'speakon', 'nl4', 'amplifier', 'impedance', 'ohms', 'dsp'],
    diagram: 'active-passive-speakers',
    diagramCaption:
      'Active vs Passive Signal & Power Chain: switch views to compare self-powered bi-amped cabinets (Line XLR + AC Mains at every box) against external amp racks feeding passive cabinets via heavy NL4 Speakon.',
    simpleExplanation: [
      'Every loudspeaker driver needs an amplifier to turn tiny line-level mixer voltages into powerful electrical current that moves speaker cones. The difference between Active and Passive speakers is simply WHERE that amplifier and crossover live.',
      'An Active (powered) speaker builds matched amplifiers and a digital processor right inside the wooden or moulded cabinet—you feed it a standard balanced XLR cable from your mixer plus an AC power cord. A Passive speaker contains no electronics except drivers and a passive crossover coil/capacitor network—you place external power amplifiers in a rack at the side of the stage and run one thick locking Speakon speaker cable out to each speaker, with no AC power outlets needed at the speaker stand!',
    ],
    keyPoints: [
      'Active (Powered) Advantages: Factory-matched bi-amping (dedicated HF and LF amps), built-in FIR/IIR time-alignment DSP and driver protection limiters, fast portable setup with zero amp-matching guesswork.',
      'Passive Advantages: Lighter cabinets for overhead flying, zero AC mains power cables needed at downstage rain-exposed floor wedges or high truss hangs, and centralized amp/DSP monitoring at one rack.',
      'Active crossovers split frequencies at line-level BEFORE separate LF/HF power amps (high efficiency, sharp DSP slopes); Passive crossovers split high-power signal AFTER a single amp channel using heavy inductors and capacitors.',
      'Touring line arrays frequently combine both worlds ("Bi-Amped Passive"): no AC power or amp inside the flown box, AND no lossy passive crossover—multi-pin NL4/NL8 cables carry separate LF and HF amp channels from DSP amp racks!',
      'Impedance law for passive rigs: wiring two 8 Ω passive wedges in parallel (daisy-chained) presents a 4 Ω total load to the amp channel (1/R = 1/8 + 1/8); three 8 Ω boxes drop to 2.67 Ω—never drop below the amplifier’s minimum rated load (typically 4 Ω or 2 Ω)!',
    ],
    practicalExample: {
      scenario: 'Deploying 4 passive 8 Ω floor wedges when you only have a 2-channel power amplifier (rated 800 W/ch @ 4 Ω) and need 2 independent monitor mixes.',
      walkthrough:
        'Assign Amp Ch 1 to "Front Vocal Mix" and daisy-chain two 8 Ω wedges in parallel via NL4 Speakon (creating a safe 4 Ω load receiving 400 W per wedge). Assign Amp Ch 2 to "Backline Mix" driving the other two daisy-chained 8 Ω wedges (also 4 Ω total). All 4 wedges run cleanly off two amp channels without overheating.',
      m32Tip:
        'When driving active powered speakers from M32 XLR outputs, set the active speaker’s input switch to LINE (0 dB / unity)—NEVER leave an active speaker switched to "MIC" sensitivity or your console’s +4 dBu output will violently clip the speaker input!',
    },
    howTo: {
      title: 'Pre-flight checklist for Active vs Passive PA deployment',
      steps: [
        'For Active Speakers: verify the input sensitivity switch is set to LINE (not MIC!), disengage accidental on-box "Vocal Boost / DJ Contour" EQ presets unless intended, and power them ON only AFTER the console is booted.',
        'For Passive Speakers: check cabinet nominal impedance (usually 8 Ω) and calculate parallel daisy-chain impedance so no amp channel drops below its minimum ohm rating.',
        'Use proper locking NL2/NL4 Speakon speaker cables (12 AWG or 14 AWG) for passive runs—verify NL4 pin wiring (1+/1− is standard full-range; 2+/2− is often sub or bi-amp HF!).',
        'Set clean peak/RMS limiters in your system DSP when running passive speakers; typical pro amp sizing is ~1.5× the cabinet’s continuous RMS/AES power rating for clean transient headroom.',
      ],
    },
    commonMistakes: [
      {
        mistake: 'Leaving a powered speaker’s rear MIC/LINE button pushed in to "MIC" while feeding it from a mixing console.',
        fix: 'MIC mode adds +30 to +40 dB of extra gain, causing loud hiss and instant clipping even with console faders barely cracked open—always verify LINE mode!',
      },
      {
        mistake: 'Daisy-chaining four 8 Ω passive speakers onto one 4 Ω-minimum amplifier channel.',
        fix: 'Four 8 Ω loads in parallel equal 2 Ω—drawing excessive current that trips thermal/overcurrent protection mid-show!',
      },
    ],
    relatedTopics: ['crossover-frequency', 'subwoofer-configuration', 'speaker-placement', 'headroom'],
  },

  /* ================================================================== */
  /* 12. SUBWOOFER CONFIGURATION                                        */
  /* ================================================================== */
  {
    id: 'subwoofer-configuration',
    title: 'Subwoofer configuration',
    category: 'Loudspeakers & Stage',
    summary:
      'Routing subs via Main LR versus Aux/Matrix feeds, avoiding L/R "power alley" comb filtering, and steering bass off stage with cardioid arrays.',
    difficulty: 'Intermediate',
    readMinutes: 7,
    icon: 'AudioLines',
    keywords: ['aux fed subs', 'cardioid sub', 'power alley', 'center cluster', 'end fire', 'matrix', 'low end'],
    diagram: 'subwoofer-configuration',
    diagramCaption:
      'Interactive Subwoofer Topology Explorer: switch between LR-Fed Subs, Aux-Fed Subs, and a Cardioid Sub Array (CSA) to compare console routing and room/stage bass energy.',
    simpleExplanation: [
      'Most venues instinctively stack one subwoofer under the Left speaker and one under the Right speaker because it looks tidy. Unfortunately, low-frequency wavelengths are huge (an 80 Hz wave is 4.3 meters long!). Down the center aisle where Left and Right distances match, bass doubles up ("the power alley"), while just a couple of meters off-center one sub arrives half a wavelength late and cancels the bass out ("the dead valley")!',
      'Similarly, on the mixing console you can feed subwoofers two ways: either splitting off the full Main LR mix through a crossover (LR-Fed), or feeding subs from a dedicated Aux/Mono Bus (Aux-Fed Subs) so ONLY true bass instruments—kick, bass guitar, floor tom, keys, tracks—ever enter the subwoofers, keeping vocal mic plosives and stage footsteps completely out of the sub stacks!',
    ],
    keyPoints: [
      'Physical placement: Coupling subs together in a Center Mono Cluster (touching side-by-side in front of stage) eliminates Left/Right horizontal interference valleys AND gains up to +3 to +6 dB of free mutual acoustic coupling!',
      'LR-Fed Subs: Simplest workflow—Main LR feeds a system crossover splitting <90 Hz to subs and >90 Hz to tops. Every channel balances naturally with one fader, provided you engage aggressive HPFs (100+ Hz) on non-bass channels.',
      'Aux-Fed (or Mono/Center Bus-Fed) Subs: Only bass-bearing channels are assigned to the Sub bus. Speech mics, acoustic guitars, snare, overheads, and vocal mics have zero path to the subwoofers—tightening low-end clarity dramatically on resonant stages.',
      'Cardioid Sub Array (CSA): Placing 2 or 3 subs together with one cabinet facing backward toward the stage, delayed by cabinet depth (~d/c) and polarity-inverted (Ø), cancels rear-radiating bass on stage by 12–18 dB while summing forward into the audience!',
      'Keep subs off hollow wooden stages whenever possible—place them on solid concrete floor in front of the stage so the stage deck doesn’t resonate like a giant acoustic guitar body into every mic stand.',
    ],
    practicalExample: {
      scenario: 'A church auditorium with a hollow timber stage suffers from muddy low-end rumble feeding back through choir and pulpit mics whenever the subs are turned up.',
      walkthrough:
        'Move the two 18" subs off the stage wings into a coupled center mono block on the concrete floor downstage center (or deploy them in a front/back Cardioid pair if DSP channels allow). On the M32, route Main Mono (M/C) bus to Matrix 3 → Sub XLR Out, and enable M/C assign ONLY on Kick, Bass, Keys, Pads, and Playback tracks.',
      m32Tip:
        'On the M32, enable "M/C Depends on Main L/R" in SETUP → CONFIG! That turns the dedicated Center/Mono knob & fader into an effortless post-fader Aux-Fed Sub send that automatically follows your Main LR channel faders and DCAs!',
    },
    howTo: {
      title: 'How to configure clean M/C (Aux-Fed) Subwoofers on Midas M32',
      steps: [
        'Go to SETUP → CONFIG on the M32 and tick "M/C Depends on Main L/R" so sub sends track your main fader moves.',
        'Patch the M/C (Mono/Center) bus—or a Matrix fed by M/C—to a dedicated physical XLR Output (e.g., Out 14 → Sub Amp/Active Sub Input).',
        'Set an 80–100 Hz Low-Pass Filter (24 dB/oct Linkwitz-Riley if available in system DSP, or HCut on M32 M/C Matrix EQ) on the sub output, and a matching 80–100 Hz HPF on the Main LR Tops.',
        'Select each input channel: switch "Mono Bus" ON at 0 dB ONLY for Kick, Floor Tom, Bass, Synth/Keys, and Playback tracks; leave Mono Bus OFF on all vocals, speech, guitars, snare, and cymbals!',
        'Play familiar reference music routed to both LR and M/C, balance overall Sub M/C master level, and verify polarity (Ø) alignment at the crossover frequency.',
      ],
    },
    commonMistakes: [
      {
        mistake: 'Using a Pre-Fader Aux bus for Aux-Fed Subs, causing thunderous sub bass to keep booming when you pull a channel or band DCA fader down!',
        fix: 'Aux-Fed Subs MUST be Post-Fader (and ideally via M/C Depends on LR or DCA-grouped) so sub balance always rides with your FOH mix.',
      },
      {
        mistake: 'Running Main Tops full-range down to 35 Hz overlapping on top of Subwoofers instead of high-passing the Tops.',
        fix: 'Overlapping full-range tops and subs muddies 60–120 Hz with random phase cancellations and wastes woofer excursion in your tops—always use a proper HPF/LPF crossover!',
      },
    ],
    relatedTopics: ['crossover-frequency', 'speaker-placement', 'phase-cancellation', 'polarity'],
  },

  /* ================================================================== */
  /* 13. CROSSOVER FREQUENCY                                            */
  /* ================================================================== */
  {
    id: 'crossover-frequency',
    title: 'Crossover frequency',
    category: 'Loudspeakers & Stage',
    summary:
      'Dividing the audio spectrum with matched Low-Pass and High-Pass filter slopes so subwoofers, woofers, and tweeters each operate in their sweet spot.',
    difficulty: 'Intermediate',
    readMinutes: 6,
    icon: 'SlidersHorizontal',
    keywords: ['lpf', 'hpf', 'linkwitz-riley', 'lr24', 'butterworth', '24 db/oct', 'slope', 'sub top alignment'],
    diagram: 'crossover-frequency',
    diagramCaption:
      'Interactive Crossover Plot: sweep the crossover frequency (60–200 Hz) and filter slope (LR24, BW18, BW12) to inspect Sub LPF, Top HPF, and summed passband response.',
    simpleExplanation: [
      'No single speaker cone can reproduce both earth-shaking 35 Hz sub-bass and shimmering 16 kHz cymbal air well: a massive heavy 18-inch cone moves tons of low-end air but is far too heavy to vibrate 16,000 times per second, while a tiny feather-light tweeter diaphragm would tear itself apart if hit with a 50 Hz kick drum wave.',
      'A crossover acts as a traffic splitter for frequencies. A Low-Pass Filter (LPF) sends everything BELOW the crossover frequency (typically 80–100 Hz) to the subwoofers, while a matching High-Pass Filter (HPF) sends everything ABOVE that frequency to the main top speakers. Because filters slope gradually rather than stopping like a brick wall, both speakers play together through a transition zone around the crossover point—making matched slopes and phase alignment essential!',
    ],
    keyPoints: [
      'Typical live PA Sub-to-Top crossover range: 80 Hz – 100 Hz (80–90 Hz for large 18" subs under 12"/15" tops; 100–120 Hz for compact 8"/10" tops that need extra low-end excursion relief).',
      'Internal 2-way top speaker crossover (Woofer-to-Compression Driver horn) usually sits around 1.2 kHz – 2.2 kHz, handled by the manufacturer’s DSP or passive network.',
      'Linkwitz-Riley 24 dB/octave (LR24, 4th-order) is the live-sound standard: both LPF and HPF sit at −6 dB right at the crossover frequency and stay phase-coherent (360°), summing to a dead-flat 0 dB transition!',
      'Butterworth filters sit at −3 dB at the crossover point: coherent voltage summation produces a +3 dB bump at fc unless asymmetric offsets or polarity/phase compensations are designed in.',
      'Phase alignment matters most across the ±1 octave "crossover overlap zone" (e.g., 45–180 Hz for a 90 Hz crossover): if subs and tops arrive out of phase at 90 Hz, you get a thin hole right where kick-drum punch lives!',
    ],
    practicalExample: {
      scenario: 'Pairing active 12" FOH tops with active 18" subwoofers from two different brands at a small outdoor stage.',
      walkthrough:
        'Check both cabinets’ rear DSP menus instead of guessing: engage the 100 Hz HPF preset on the 12" tops and set the 18" subs’ LPF to 100 Hz (matching Linkwitz-Riley 24 dB/oct slopes). Play a 100 Hz sine tone (or bass-heavy track) at low volume and flip the Sub Polarity (0° / 180°) switch: if 0° is dramatically louder at FOH than 180°, keep 0°—they are summing constructively through the crossover!',
      m32Tip:
        'If your amps lack an external DSP crossover, M32 Matrix outputs offer dedicated Linkwitz-Riley (LR12/LR24) and Butterworth (BW6–BW24) crossover filter types on Matrix EQ bands 1 and 6!',
    },
    howTo: {
      title: 'Quick ear-and-tone Sub/Top Crossover Alignment check (no measurement rig required)',
      steps: [
        'Set identical electrical crossover frequency and slope (e.g. 90 Hz or 100 Hz LR24) on both Sub LPF and Top HPF.',
        'Balance Sub and Top volumes roughly equally in the crossover region.',
        'Play a steady low-volume sine tone right AT the crossover frequency (e.g., 100 Hz using the ProSound Test Signal Generator!).',
        'Stand at your primary audience listening position and have an assistant toggle Sub Polarity (Ø)—or sweep Sub delay—until you find the sharpest cancellation NULL (quietest 100 Hz point).',
        'Once you locate the deepest cancellation null in inverted polarity, flip Sub Polarity BACK to normal: a deep 180° null proves the two sources are equal in amplitude and locked 180° apart, so flipping Ø back guarantees maximum constructive 0° summation!',
      ],
    },
    commonMistakes: [
      {
        mistake: 'Leaving an underlap gap ("Sub LPF at 70 Hz, Top HPF at 120 Hz") thinking filters are brick walls that shouldn’t touch.',
        fix: 'An 80–110 Hz gap sucks all upper-bass punch out of kick drums and bass guitars! Set symmetric LR24 filters to the SAME crossover frequency (e.g., 90 Hz & 90 Hz) unless following a manufacturer’s verified asymmetric alignment preset.',
      },
      {
        mistake: 'Engaging BOTH the subwoofer’s internal crossover AND an external DSP/Matrix crossover on top of each other.',
        fix: 'Cascading two 24 dB/oct filters creates a steep 48 dB/oct 360°-shifted filter with a -12 dB hole at crossover—use ONE crossover processor per path and bypass the duplicate!',
      },
    ],
    relatedTopics: ['subwoofer-configuration', 'active-passive-speakers', 'phase-cancellation', 'smaart-concepts'],
  },

  /* ================================================================== */
  /* 14. PINK NOISE                                                     */
  /* ================================================================== */
  {
    id: 'pink-noise',
    title: 'Pink noise',
    category: 'Measurement & Tuning',
    summary:
      'Broadband reference noise carrying equal acoustic energy in every octave (-3 dB/octave power density), appearing flat on an octave RTA and sounding naturally balanced.',
    difficulty: 'Foundation',
    readMinutes: 5,
    icon: 'AudioWaveform',
    keywords: ['1/f noise', '-3 db/octave', 'equal energy per octave', 'system check', 'calibration', 'test tone'],
    diagram: 'pink-noise',
    diagramCaption:
      'Pink Noise Spectral Distribution: power per single Hertz slopes gently downward at −3 dB/octave so that every doubling of frequency (every octave bar on an RTA) contains identical total energy.',
    hasSignalGenerator: true,
    simpleExplanation: [
      'Human hearing works in octaves—doublings of frequency—not equal steps of Hertz. To your ear, jumping from 100 Hz to 200 Hz (a span of 100 Hz) sounds like the exact same musical interval as jumping from 5,000 Hz to 10,000 Hz (a span of 5,000 Hz!).',
      'Pink noise is engineered specifically to match human octave perception: as frequency doubles, the energy per individual Hertz drops by half (-3 dB per octave), neatly offsetting the fact that each higher octave contains twice as many Hertz. The result? Every octave from deep sub-bass to airy 16 kHz treble receives the EXACT same energy—making pink noise sound like a warm, balanced waterfall and display as a straight horizontal line on an RTA!',
    ],
    keyPoints: [
      'Spectral slope: −3 dB/octave (−10 dB/decade) in power per Hz (1/f noise), yielding 0 dB/octave (flat!) on 1/1-octave and 1/3-octave Real-Time Analysers.',
      'Why live engineers love pink noise: it excites 20 Hz to 20 kHz simultaneously with balanced energy across lows, mids, and highs without overheating HF tweeters.',
      'Practical stage uses: walking the venue to check Left/Right/Front-Fill coverage transitions, spotting a blown horn driver or buzzing woofer in 5 seconds, level-matching multi-zone speakers, and feeding dual-channel FFT measurements.',
      'Crest factor of standard unfiltered pink noise is roughly 12 dB (peaks sit ~12 dB higher than RMS average), closely mimicking live ensemble music dynamics.',
      'Courtesy rule on gig sites: warn crew ("Pink noise in the room in 3, 2, 1…") and keep bursts brief—blasting continuous loud pink noise while lighting and staging crews work on ladders causes fatigue and communication hazards!',
    ],
    practicalExample: {
      scenario: 'Ten minutes after hanging Left and Right FOH arrays and placing two front-fill speakers on the stage lip, you need to verify every driver works and set front-fill gain.',
      walkthrough:
        'Announce "Low-level pink noise check" to the room. Unmute Left PA alone for 4 seconds—listen for smooth full-range waterfall tone. Repeat on Right PA alone—immediately you notice Right sounds dull above 3 kHz, revealing an unplugged NL4 HF pin before the band even arrives! Fix the connector, match Left & Right, then bring Front Fills up on pink noise until walking onto the front row feels seamless without drawing localization away from the stage.',
      m32Tip:
        'The Midas M32 has a built-in Oscillator/Noise Generator under MONITOR → OSCILLATOR offering Pink Noise, White Noise, and Sine Waves routable to any Mix Bus, Main LR, or Matrix!',
    },
    howTo: {
      title: 'How to run a 60-second PA walk-around check with Pink Noise',
      steps: [
        'Start with Main LR and Zone Matrix faders all the way down, then start Pink Noise at -24 to -18 dBFS.',
        'Warn crew in the room, then raise ONLY one speaker zone at a comfortable conversational volume (~75–80 dBA).',
        'Listen up close to each cabinet: confirm clean HF air, smooth midrange, and rattle-free low end—Repeat individually for Left, Right, Subs, Front Fills, and Delays so one working side never masks a dead driver on the other!',
        'Walk horizontally across the seating area with Left + Right active: listen for sudden dark HF holes (coverage gaps) or obvious Left/Right tonal mismatches.',
        'Stop the noise generator immediately once verified—save your ears and crew’s sanity!',
      ],
    },
    commonMistakes: [
      {
        mistake: 'Leaving pink noise roaring at 95 dB SPL for 20 minutes straight while catering and lighting crews try to talk.',
        fix: 'Use short 5–10 second bursts at moderate volume, or switch to familiar well-recorded reference tracks once technical verification is complete.',
      },
      {
        mistake: 'Auto-EQing a PA with pink noise until a single mic in the center of an empty reverberant hall reads ruler-flat up to 20 kHz.',
        fix: 'At 25 meters indoors, natural air absorption and room reverb mean a pleasant live PA curve rolls off gently in the highs (+3 to +6 dB warmer in the lows than highs)—ruler-flat at FOH sounds painfully bright!',
      },
    ],
    relatedTopics: ['white-noise', 'rta', 'smaart-concepts', 'speaker-placement'],
  },

  /* ================================================================== */
  /* 15. WHITE NOISE                                                    */
  /* ================================================================== */
  {
    id: 'white-noise',
    title: 'White noise',
    category: 'Measurement & Tuning',
    summary:
      'Random noise with equal energy per individual Hertz across linear frequency—rising +3 dB per octave on an RTA and sounding intensely bright.',
    difficulty: 'Foundation',
    readMinutes: 5,
    icon: 'Sparkles',
    keywords: ['equal energy per hz', '+3 db/octave', 'tweeter safety', 'hf power', 'linear spectrum', 'pink vs white'],
    diagram: 'white-noise',
    diagramCaption:
      'White Noise vs Pink Noise on a Log/Octave RTA: because higher octaves contain exponentially more Hertz, White Noise climbs at +3 dB/octave—concentrating massive energy into high-frequency drivers.',
    hasSignalGenerator: true,
    simpleExplanation: [
      'Just as white light mixes all visible light wavelengths equally, white noise contains equal electrical power at every single Hertz from 20 Hz to 20,000 Hz: 1 Hz of bandwidth around 100 Hz has the exact same power as 1 Hz of bandwidth around 10,000 Hz.',
      'Why then does white noise sound like a blindingly bright hiss ("escaping steam" or old TV static) with almost no bass? Do the math on octave widths: the low bass octave from 40 Hz to 80 Hz spans only 40 individual Hertz, while the top treble octave from 10,000 Hz to 20,000 Hz spans 10,000 Hertz—250 times more energy! Half of ALL the electrical power in a 20 kHz white-noise signal sits above 10,000 Hz!',
    ],
    keyPoints: [
      'Spectral distribution: Constant energy per Hz (0 dB/oct on a linear-Hz FFT), which translates to a +3 dB/octave (+10 dB/decade) upward slope on a logarithmic octave or 1/3-octave RTA.',
      '50% of total power in a 0–20 kHz white-noise signal resides between 10 kHz and 20 kHz, and 75% resides above 5 kHz—whereas everything below 200 Hz receives only 1% of total power!',
      'CRITICAL PA SAFETY: Never turn up loud white noise through a live PA expecting to hear deep bass! Long before the subwoofers even move, delicate 1–3 inch titanium HF compression driver voice coils will receive hundreds of watts of pure continuous HF power and burn out.',
      'Valid uses for white noise: electronics bench testing (linear FFT transfer checks of preamps, cables, and A/D converters), high-frequency impulse/arrival checks at very low volume, and synthesizing snare/hi-hat transients.',
      'Whenever testing loudspeakers or room acoustics in live sound, ALWAYS reach for Pink Noise—not White Noise!',
    ],
    practicalExample: {
      scenario: 'An assistant opens the console Oscillator page to test the FOH PA, accidentally selects "White Noise" instead of "Pink Noise", and wonders why there is zero bass coming from the 18" subs.',
      walkthrough:
        'Resist the urge to push the fader higher! Recognize the thin, piercing "sssshhh" hiss immediately as White Noise (+3 dB/oct). Mute/stop the oscillator, switch the generator mode to Pink Noise, and re-test at the exact same -24 dBFS meter level—instantly rich low end fills the subs safely while HF energy drops to a safe, balanced octave proportion.',
      m32Tip:
        'On the M32 MONITOR → OSCILLATOR tab, "Pink Noise" and "White Noise" sit right next to each other on the Type rotary encoder—always glance at the LCD label before pressing Oscillator ON!',
    },
    howTo: {
      title: 'How to safely compare Pink vs White Noise using the Signal Generator above',
      steps: [
        'Keep your headphones or studio monitors turned LOW and confirm the generator output fader starts at -24 dBFS or lower.',
        'Select Pink Noise and press Generate: notice the warm, balanced waterfall tone and flat-ish distribution across low and high octaves.',
        'Switch directly to White Noise at the same safe low volume: hear how low bass seems to vanish while bright "steam hiss" dominates, and watch the spectrum analyser climb steeply toward the right!',
        'Press Stop when finished—never run high-level white noise into live PA compression horns.',
      ],
    },
    commonMistakes: [
      {
        mistake: 'Selecting White Noise to test subwoofers and cranking the master fader because the subs sound quiet.',
        fix: 'Below 100 Hz sits less than 0.5% of white noise energy! Always use Pink Noise or a low-volume 50–80 Hz Sine wave to test subwoofers.',
      },
      {
        mistake: 'Reading a flat white-noise trace on an RTA and assuming your PA is horribly bright (+10 dB treble Tilt).',
        fix: 'An octave RTA is calibrated to display PINK noise flat—feeding white noise into an octave RTA is supposed to tilt upward at +3 dB per octave!',
      },
    ],
    relatedTopics: ['pink-noise', 'rta', 'active-passive-speakers', 'headroom'],
  },

  /* ================================================================== */
  /* 16. RTA                                                            */
  /* ================================================================== */
  {
    id: 'rta',
    title: 'RTA',
    category: 'Measurement & Tuning',
    summary:
      'Real-Time Analysers split audio into fractional-octave frequency bars (typically 31 ISO 1/3-octave bands) for instant feedback spotting and tonal reference.',
    difficulty: 'Intermediate',
    readMinutes: 6,
    icon: 'Activity',
    keywords: ['real time analyser', '1/3 octave', '31 band', 'iso frequencies', 'spectrum', 'ringing out', 'blind to time'],
    diagram: 'rta',
    diagramCaption:
      'Interactive 31-Band ISO 1/3-Octave RTA Simulator: switch acoustic scenarios and hover any frequency bar to inspect its ISO band center and live-sound tonal character.',
    hasSignalGenerator: true,
    simpleExplanation: [
      'A Real-Time Analyser (RTA) is a visual speedometer for frequencies. It chops the audible spectrum from 20 Hz to 20,000 Hz into neat vertical bars—classically 31 bars spaced 1/3 of an octave apart, matching the 31 sliders on a standard Graphic EQ—and shows how much energy is hitting each band right this instant.',
      'During soundcheck and live shows, an RTA is an unbeatable "second pair of eyes" for your ears: when a monitor starts to ring at 2.5 kHz, the 2.5 kHz bar shoots straight up like a beacon so you can notch it out in a split second. However, seasoned engineers always remember an RTA’s blind spot: it only measures HOW MUCH energy exists at a frequency, with zero idea WHEN it arrived (direct speaker vs late wall echo vs crowd cheering) or its PHASE!',
    ],
    keyPoints: [
      'Standard 31-band ISO 1/3-octave centers repeat a familiar pattern every decade: 20, 25, 31.5, 40, 50, 63, 80, 100, 125, 160, 200, 250, 315, 400, 500, 630, 800, 1k, 1.25k, 1.6k, 2k, 2.5k, 3.15k, 4k, 5k, 6.3k, 8k, 10k, 12.5k, 16k, 20k Hz.',
      'Best live uses for an RTA: pinpointing exact feedback frequencies during monitor checks or live speech, training your ears to recognize frequencies, and spotting hidden 30 Hz subsonic rumble or ultrasonic 18 kHz oscillation your ears/headphones missed.',
      'Critical RTA limitation #1 (Time-Blind): An RTA integrates direct sound and room reverb together. Cutting 400 Hz because a lively gymnasium has long 400 Hz reverb decay will make the direct vocal sound thin and harsh while barely changing the room decay!',
      'Critical RTA limitation #2 (Single-Point Comb Trap): A dip on an RTA at one mic position is almost always a local floor/wall phase cancellation—boosting +10 dB at that frequency wastes massive amp headroom and creates a painful +10 dB peak three seats away!',
      'Mix with your ears, verify problems with the RTA—never mix a live band with your eyes trying to make every song look like a flat horizontal line!',
    ],
    practicalExample: {
      scenario: 'Mid-sermon at a large conference, a faint high-pitched metallic ring begins hovering behind the keynote speaker’s headset mic.',
      walkthrough:
        'Instead of sweeping a boosted EQ filter during a live broadcast (which would howl publicly!), solo or select the headset channel on the M32 with the EQ RTA Spectrograph active. You immediately see a thin persistent bright line sitting squarely at 3.8 kHz even between syllables. Drop a surgical Q = 8 cut of -3.5 dB right on 3.8 kHz—the ring vanishes transparently while the audience never notices a thing.',
      m32Tip:
        'The M32 built-in 100-band RTA overlays directly behind every channel and bus EQ screen! Set RTA mode to "Spectrograph" (scrolling waterfall) during live shows—sustained feedback draws a razor-straight vertical line while normal speech/music dances around.',
    },
    howTo: {
      title: 'How to train your frequency recognition using an RTA',
      steps: [
        'Keep the console channel RTA visible while mixing familiar vocalists and instruments during rehearsal.',
        'Before looking at the screen when you hear boxiness, muddiness, nasal honk, or sibilance, guess the frequency out loud first ("sounds like ~350 Hz boxiness" or "~6.3 kHz sibilance").',
        'Glance at the RTA / Spectrograph to confirm where the energy peak actually sits, then cut 3–4 dB and listen with eyes closed to confirm musical improvement.',
        'Use the Sine Tone mode in the ProSound Signal Generator above (at low volume!) to quiz yourself on key ISO centers: 63, 125, 250, 500, 1k, 2.5k, 4k, 8k Hz.',
      ],
    },
    commonMistakes: [
      {
        mistake: 'Boosting deep narrow dips seen on an RTA during a pink-noise room check.',
        fix: 'Cut wide tonal resonances gently if confirmed at multiple seats; leave narrow acoustic phase-cancellation dips alone (or solve them via speaker/sub placement).',
      },
      {
        mistake: 'Forgetting microphone weighting (A-weighting vs Z/flat weighting) when reading a phone/tablet RTA app.',
        fix: 'A-weighting rolls off low bass dramatically (-26 dB at 63 Hz!) to approximate quiet human hearing, making flat bass look missing on an RTA—always use Z-weighting (Flat/Unweighted) for frequency-balance RTA views!',
      },
    ],
    relatedTopics: ['pink-noise', 'white-noise', 'feedback', 'smaart-concepts'],
  },

  /* ================================================================== */
  /* 17. SMAART MEASUREMENT CONCEPTS                                    */
  /* ================================================================== */
  {
    id: 'smaart-concepts',
    title: 'Smaart measurement concepts',
    category: 'Measurement & Tuning',
    summary:
      'Conceptual guide to dual-channel FFT system measurement: Transfer Function, Phase, Coherence, Delay Finder, and Live Averaging (conceptual reference—this app does not measure audio).',
    difficulty: 'Advanced',
    readMinutes: 8,
    icon: 'TrendingUp',
    keywords: ['transfer function', 'coherence', 'phase trace', 'delay finder', 'dual fft', 'live averaging', 'impulse response', 'system tuning'],
    diagram: 'smaart-concepts',
    diagramCaption:
      'CONCEPTUAL ILLUSTRATION (App does not measure audio): Dual-Channel FFT Transfer Function showing Magnitude, Coherence (γ²), and Wrapped Phase—drag the Delay Finder slider to synchronize Reference and Measurement timing and flatten the phase slope.',
    simpleExplanation: [
      'NOTE: ProSound is an offline planning and learning workbench—it never accesses a microphone or performs acoustic room measurements. This guide teaches the core concepts behind dual-channel FFT analysers (such as Rational Acoustics Smaart, Open Sound Meter, or RiTA) so you understand what system engineers are doing when tuning a PA!',
      'Remember how a basic single-channel RTA only looks at what comes into a room mic, so it requires steady pink noise? Dual-channel FFT measurement solves that by taking TWO inputs into an audio interface: Channel 1 (Reference) taps a direct electrical copy of the console output, while Channel 2 (Measurement) listens through a calibrated measurement mic out in the venue. By dividing Measurement by Reference (Output ÷ Input), the analyser subtracts the music itself and reveals ONLY what the PA and room did to the sound—letting engineers monitor system EQ and alignment using pink noise OR live music!',
    ],
    keyPoints: [
      'Transfer Function (Magnitude + Phase): Compares Measurement mic against Console Reference (H(f) = Meas / Ref). Magnitude shows frequency-by-frequency dB gain/loss relative to flat; Phase shows frequency-by-frequency phase angle (−180° to +180°).',
      'Delay Finder (Impulse Response): Sound takes ~2.9 ms per meter to travel from the PA to the FOH mic! Delay Finder cross-correlates Reference and Measurement to measure exact acoustic propagation time (e.g. 43.8 ms) and delays the internal Reference channel to match—and also gives exact delay times to align delay towers and front fills!',
      'Phase Trace Slope: Once Delay Finder synchronizes arrival time, an in-time frequency band displays a flat horizontal phase trace! A downward phase slope means the speaker arrives LATER than the reference; an upward slope means it arrives EARLIER. Matching Sub and Top phase slopes across the 60–120 Hz crossover region guarantees maximum bass punch.',
      'Coherence (γ², 0% to 100%): Your "trust meter"! Coherence measures how much of the mic signal actually came linearly from the console reference versus room reverb, wind, crowd noise, or cancellation nulls. Golden Rule of System Tuning: NEVER make EQ decisions where Coherence drops low (<50–70%)!',
      'Live Averaging (Temporal & Spatial): Rolling time averaging (e.g., 1–8 s FIFO/exponential) smooths transient fluctuations, while Spatial Averaging combines multiple microphone positions across front, middle, back, and off-axis seats so you only EQ true loudspeaker trends—never a one-seat reflection!',
    ],
    practicalExample: {
      scenario: 'A system tech is aligning a pair of ground-stacked 18" subwoofers to flown 12" main arrays at an arena before FOH soundcheck.',
      walkthrough:
        'Because the flown mains sit 6 meters higher up than the ground subs, at FOH the subs arrive 3.4 ms EARLIER than the mains. Looking at the dual-FFT Phase plot through the 85 Hz crossover zone, the Sub phase trace sits 110° apart from the Main trace (costing 4 dB of kick punch!). Adding 3.4 ms of delay to the Sub DSP output aligns both phase traces right on top of each other from 65 Hz to 115 Hz—Magnitude jumps up +5 dB smoothly without touching a single EQ band.',
      m32Tip:
        'When working alongside a system engineer running Smaart, offer them a dedicated post-Main-LR Matrix XLR output from your M32 as their clean Reference feed so any soloing or monitor work stays isolated from their analyser.',
    },
    howTo: {
      title: 'Conceptual 5-Step Dual-FFT System Verification Workflow',
      steps: [
        'Verify & Splice: Confirm every speaker cabinet works individually (polarity, HF/LF drivers healthy, array splay angles match prediction) BEFORE opening an EQ.',
        'Spatial Capture of Main PA: Place the measurement mic at 4–6 representative audience positions (on-axis center, off-axis mid-throw, nearfield, rear), running Delay Finder at each spot to capture and spatially average the Main PA Transfer Function.',
        'Apply Broad Musical Contour Only on High-Coherence Data: Gently address broad array coupling buildup (e.g., low-mid 160–400 Hz coupling) where all spatial traces agree AND coherence is solid—ignore narrow low-coherence notches.',
        'Sub-to-Main Phase Alignment: Measure Subs solo and Mains solo at the acoustic crossover point, then adjust Sub DSP delay (and Ø polarity if needed) until both Phase traces overlay with matching slopes through the crossover octave.',
        'Fill & Delay-Tower Alignment: Measure Front Fills and Delay Towers against the Main PA at their audience handoff zones, setting Delay + ~2–5 ms Precedence (Haas effect) so listeners still localize visually toward the stage!',
      ],
    },
    commonMistakes: [
      {
        mistake: 'Tuning an entire venue from ONE stationary measurement microphone parked right next to the FOH mix booth (often trapped against a rear wall or under a balcony!).',
        fix: 'FOH is frequently an acoustically compromised spot! Always capture multiple microphone positions out where the paying audience actually sits.',
      },
      {
        mistake: 'Ignoring the Coherence trace and trying to EQ out a sharp -15 dB notch where Coherence crashed to 15%.',
        fix: 'Low coherence at a sharp magnitude dip screams "floor/wall reflection comb filter"—no EQ on earth can fill an acoustic cancellation null.',
      },
    ],
    relatedTopics: ['rta', 'pink-noise', 'phase-cancellation', 'crossover-frequency'],
  },

  /* ================================================================== */
  /* 18. SPEAKER PLACEMENT                                              */
  /* ================================================================== */
  {
    id: 'speaker-placement',
    title: 'Speaker placement',
    category: 'Loudspeakers & Stage',
    summary:
      'Positioning, elevating, and aiming main PA cabinets and front fills to maximize direct-to-reverberant clarity while keeping energy off walls and open mics.',
    difficulty: 'Foundation',
    readMinutes: 6,
    icon: 'Compass',
    keywords: ['dispersion', 'coverage', 'toe-in', 'splay', 'front fill', 'inverse square law', 'reflections', 'line of sight'],
    diagram: 'speaker-placement',
    diagramCaption:
      'Interactive Top-Down Venue Coverage Plan: adjust speaker toe-in angle and stage offset to keep vocal mics behind the main PA plane, eliminate side-wall slapback, and inspect the center front-fill zone.',
    simpleExplanation: [
      'The best EQ in the world cannot fix a speaker aimed straight at a concrete wall or behind a lead singer’s microphone. High frequencies (>2 kHz—where all speech consonant clarity lives!) beam out of speaker horns like flashlight beams and get blocked instantly by the heads and shoulders of the front row if speakers are set too low.',
      'Good speaker placement follows three simple rules: (1) Place main PA speakers DOWNSTAGE (in front) of the stage microphones, (2) Raise the horns above audience head height and tilt them slightly down toward listener ears (not the back wall or ceiling!), and (3) Aim the horn coverage pattern onto soft human seats and away from bare side walls.',
    ],
    keyPoints: [
      'Keep Main PA cabinets downstage (ahead) of all open vocal and speech microphones—putting PA speakers behind the presenter line slashes Gain Before Feedback immediately.',
      'Elevate point-source tops so the HF horn sits ~2.0 to 2.5 m high (safely above standing heads) with a slight 5°–10° downward tilt adapter so front-to-back loudness evens out and ceiling/rear-wall reflections drop.',
      'Know your cabinet’s horizontal dispersion (commonly 90° × 50° or 75° × 50°): in narrow rectangular halls, toe speakers inward ~10°–15° so the outer −6 dB horn edge grazes the seating perimeter rather than splashing off hard side walls.',
      'Inverse-Square Law for point sources: every doubling of distance from a point-source speaker drops free-field SPL by ~6 dB (line arrays drop ~3 dB per doubling in their nearfield). Raising and tilting speakers shortens the front-row vs back-row distance ratio, preventing deafened front rows!',
      'Wide stages (>8–10 m between Left & Right PA stacks) leave a dark triangular "center gap" in rows 1–3 where listeners only hear distant stage amps—place small low-level Front Fill speakers on the stage lip to restore vocal presence there.',
    ],
    practicalExample: {
      scenario: 'Setting up two 12" active tops on tripod stands in a reflective brick-walled school hall (12 m wide × 24 m long) for an awards night speech + band.',
      walkthrough:
        'Position both tripods 1.2 meters IN FRONT of the podium/band mic line (with sandbags/gaff tape on tripod legs for safety). Crank stands up so the HF horns sit at 2.2 m height using 7° tilt-down pole adapters aimed at the middle rows. Toe both cabinets inward 15° toward center aisle so the 90° horns miss the bare brick side walls—speech intelligibility jumps dramatically before touching EQ!',
      m32Tip:
        'Feed stage-lip Front Fills from a dedicated M32 Matrix (fed by Main LR, or Main LR + extra Vocal Subgroup boost if stage guitar amps already dominate center-front!) with ~100 Hz HPF and delay matched to the Main PA.',
    },
    howTo: {
      title: 'The "Flashlight Sight-Line" Speaker Aiming Check',
      steps: [
        'Walk to the very back row of the audience seating and look toward the stage: can you clearly see the high-frequency horn of the main speaker over the heads of people in front of you? If you can’t SEE the horn, you won’t HEAR clear consonants above 3 kHz!',
        'Stand along the left and right side walls mid-room: you should be looking off-axis at the side of the cabinet rather than staring straight down the throat of the HF horn.',
        'Stand at the lead vocal / lectern mic position on stage: verify you are safely BEHIND the front baffle plane of both main speakers.',
        'Secure tripod legs wide, lock safety pins (never rely solely on friction clamps!), and mark walk zones with high-visibility tape.',
      ],
    },
    commonMistakes: [
      {
        mistake: 'Setting speakers low at chest height (1.3 m) flat on stage cases, blasting the front row at 105 dB while row 10 hears only muffled bass.',
        fix: 'Raise horns above 2 meters and tilt slightly downward so treble clears the front row and reaches the rear cleanly.',
      },
      {
        mistake: 'Placing two 90°-horizontal speakers directly side-by-side per side with parallel horns to "get twice as loud".',
        fix: 'Two overlapping 90° HF horns side-by-side create vicious high-frequency comb filtering across the room! Only array narrow point-source boxes splayed at their exact horn angle, or use true constant-curvature/line-array boxes.',
      },
    ],
    relatedTopics: ['monitor-placement', 'subwoofer-configuration', 'feedback', 'phase-cancellation'],
  },

  /* ================================================================== */
  /* 19. MONITOR PLACEMENT                                              */
  /* ================================================================== */
  {
    id: 'monitor-placement',
    title: 'Monitor placement',
    category: 'Loudspeakers & Stage',
    summary:
      'Aligning floor monitor wedges precisely with Cardioid (180°) versus Supercardioid (~126°) microphone polar nulls for maximum Gain Before Feedback.',
    difficulty: 'Foundation',
    readMinutes: 6,
    icon: 'Mic',
    keywords: ['wedge', 'polar pattern', 'cardioid', 'supercardioid', 'hypercardioid', 'null', '126 degrees', '180 degrees', 'stage volume'],
    diagram: 'monitor-placement',
    diagramCaption:
      'Interactive Microphone Polar Null & Wedge Alignment: switch between Cardioid (single rear null at 180°) and Supercardioid (rear pickup lobe at 180°, twin nulls at ~126°!) to see where floor wedges MUST sit.',
    simpleExplanation: [
      'Not all vocal microphones ignore sound from behind them in the same direction! Every directional stage microphone has a "blind spot" (called a polar null) where it hears almost nothing—and placing your floor monitor wedge right inside that blind spot gives you massive, crystal-clear monitor volume without feedback.',
      'Here is the #1 mistake on live stages: a standard Cardioid mic (like a Shure SM58 or Sennheiser e835) has its blind spot straight out the back (180°, right down the XLR cable), so ONE floor wedge placed straight in front of the singer is perfect. However, a Supercardioid mic (like a Shure Beta 58A, Beta 57A, Sennheiser e945, or Audix OM5) actually HAS a sensitive pickup tail pointing straight out the back at 180°! Its true blind spots sit angled off to the sides (~126° from the front, or ~54° off the rear)—so you MUST slide the monitor wedge off to the side instead of straight behind the mic!',
    ],
    keyPoints: [
      'Cardioid Polar Pattern (SM58, SM57, e835, e935, KSM9 cardioid): Maximum rejection null is at 180° directly behind the capsule. Place ONE floor wedge straight on-axis in front of the mic stand aimed up toward the singer’s ears.',
      'Supercardioid Polar Pattern (Beta 58A, Beta 57A, Beta 87A, e945, sE V7): Tighter side rejection for loud stages, BUT features a rear pickup lobe at 180°! Deepest nulls sit at ~126° off-axis (~54° left/right of the rear XLR tail). Place a single wedge angled ~50–55° to one side, or a pair of wedges splayed at ±55°.',
      'Hypercardioid Polar Pattern (Audix OM5/OM6/OM7, Beyer M88): Even tighter front focus with a larger rear lobe and nulls around ~110° off-axis (~70° off the rear!). Never park a single wedge straight at 180° behind a hypercardioid mic.',
      'Vertical tilt matters too: angle the mic slightly downward toward the singer’s mouth so the rear null points DOWN at the floor wedge rather than up at the ceiling!',
      'Floor wedges also radiate low-mids (150–400 Hz) off the rear stage wall back out into the audience, muddying your FOH mix—always engage a 100–120 Hz HPF on vocal wedge mixes and keep stage volume disciplined.',
    ],
    practicalExample: {
      scenario: 'A lead singer brings their own Shure Beta 58A (Supercardioid) to a loud rock club stage and complains their straight-center floor wedge squeals before they can hear themselves.',
      walkthrough:
        'Without touching a single EQ knob yet, slide the floor wedge 60 cm to the singer’s left and rotate it inward ~50° so its horn aims past the singer’s ear straight into the Beta 58A’s 126° polar null (missing the 180° rear pickup lobe completely!). Immediately you gain +6 to +8 dB of clean vocal monitor headroom before any hint of feedback.',
      m32Tip:
        'Tap stage monitor buses Pre-EQ or Post-EQ/Pre-Fader on the M32—NEVER Post-Compressor! Heavy FOH vocal compression pulls quiet stage bleed up by 6–10 dB between lyrics and triggers instant wedge feedback.',
    },
    howTo: {
      title: 'How to set up leak-free, high-gain stage monitors',
      steps: [
        'Check the exact model printed on every vocal mic BEFORE positioning floor wedges: Cardioid → 180° dead-ahead wedge; Supercardioid → ~55° off-center wedge(s).',
        'Aim the wedge horn up at the performer’s EARS—not at their knees! If a wedge sits too close to a tall singer, pull it back 30–40 cm so their ears sit inside the horn’s vertical axis.',
        'High-pass vocal floor wedges around 100–120 Hz (only drum-fill and bass wedges need deep 50 Hz punch!).',
        'Start monitor mixes by giving each musician ONLY their own voice and primary pitch/time reference (e.g. acoustic guitar or kick/keys)—putting "everything in every wedge" turns the stage into muddy soup!',
      ],
    },
    commonMistakes: [
      {
        mistake: 'Putting a single floor wedge straight dead-center (180°) in front of a Shure Beta 58A, Sennheiser e945, or sE V7.',
        fix: 'All three are Supercardioids with a 180° rear pickup lobe! Shift the wedge ~50–55° off-axis into the 126° null.',
      },
      {
        mistake: 'Giving a singer two dual wedges wired to the same mix placed close together while they sway left and right.',
        fix: 'Dual mono wedges create comb filtering at the singer’s ears unless properly spaced; often ONE properly placed high-output wedge in the mic null sounds far clearer and louder than two comb-filtering wedges!',
      },
    ],
    relatedTopics: ['feedback', 'speaker-placement', 'phase-cancellation', 'rta'],
  },
];

/** Fast O(1)-friendly lookup by topic ID. */
export function getKnowledgeTopic(id: string | undefined): KnowledgeTopic | undefined {
  if (!id) return undefined;
  return KNOWLEDGE_TOPICS.find((t) => t.id === id);
}
