import { AI_KNOWLEDGE_BASE, type KnowledgeEntry } from './knowledgeBase';

const HEARING_PATTERNS: RegExp[] = [
  /\b(does|how does)\s+(my|this|the)\s+(mix|vocal|sound|eq|band|audio)\s+sound\b/i,
  /\bcan you (hear|listen|measure|check my audio|analys[ez]e my mix)\b/i,
  /\blisten to (this|my|the)\b/i,
  /\bis (it|there) (clipping|feeding back|feedback|out of phase) right now\b/i,
  /\bmeasure my (room|pa|spl|rta)\b/i,
];

const SYNONYMS: Record<string, string[]> = {
  vox: ['vocal', 'vocals', 'singer'],
  singer: ['vocal', 'vocals'],
  wedge: ['monitor', 'wedges', 'foldback'],
  wedges: ['monitor', 'foldback'],
  iem: ['monitor', 'in-ear'],
  howl: ['feedback', 'ring', 'ringing'],
  squeal: ['feedback', 'ring'],
  ringing: ['feedback', 'wedges'],
  hum: ['ground', 'loop', 'buzz', 'di'],
  buzz: ['ground', 'hum', 'di'],
  '48v': ['phantom', 'condenser'],
  vca: ['dca', 'group'],
  locut: ['hpf', 'high', 'pass', 'cut'],
  hpf: ['low', 'cut', 'filter'],
  mud: ['muddy', 'low-mid', 'boxy'],
  muddy: ['mud', 'low-mid', '300'],
};

function tokenize(text: string): string[] {
  const raw = text
    .toLowerCase()
    .replace(/[^a-z0-9+-]+/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 2);
  const expanded = new Set(raw);
  for (const token of raw) {
    const syns = SYNONYMS[token];
    if (syns) syns.forEach((s) => expanded.add(s));
  }
  return [...expanded];
}

export function isLiveHearingRequest(question: string): boolean {
  return HEARING_PATTERNS.some((re) => re.test(question));
}

export interface OfflineAnswerResult {
  markdown: string;
  matchedIds: string[];
  followUps: string[];
  refusedLiveHearing: boolean;
}

export function scoreEntry(entry: KnowledgeEntry, queryLower: string, tokens: string[]): number {
  let score = 0;
  for (const phrase of entry.phrases) {
    if (queryLower.includes(phrase.toLowerCase())) score += 14;
  }
  const titleLower = entry.title.toLowerCase();
  if (queryLower.includes(titleLower)) score += 18;

  for (const t of tokens) {
    if (titleLower.includes(t)) score += 5;
    if (entry.keywords.some((k) => k.toLowerCase() === t)) score += 6;
    else if (entry.keywords.some((k) => k.toLowerCase().includes(t))) score += 2.5;
    if (entry.summary.toLowerCase().includes(t)) score += 1.5;
  }
  return score;
}

/**
 * Answer live-sound & Midas M32 engineering questions 100% offline using
 * ProSound's curated 50-entry knowledge base.
 */
export function answerOffline(question: string, projectContext?: string): OfflineAnswerResult {
  const trimmed = question.trim();
  const queryLower = trimmed.toLowerCase();
  const tokens = tokenize(trimmed);
  const hearingCheck = isLiveHearingRequest(trimmed);

  const ranked = AI_KNOWLEDGE_BASE.map((entry) => ({
    entry,
    score: scoreEntry(entry, queryLower, tokens),
  }))
    .filter((x) => x.score > 4)
    .sort((a, b) => b.score - a.score);

  if (hearingCheck) {
    const helper = ranked[0]?.entry;
    const parts: string[] = [
      `## I Cannot Hear or Measure Live Audio`,
      `ProSound does **not** have a microphone feed, live console audio stream, RTA, or Smaart measurement rig connected, so I **cannot hear your mix or measure your room**—and I will never pretend to.`,
      `### How You Can Check Right Now at FOH`,
      `- **Check M32 Input & Bus Meters:** Solo (\`PFL\`) suspect channels and verify average peaks sit around **\`-18 to -12 dBFS\`** with zero red clip LEDs.`,
      `- **Use M32 Built-in 100-Band RTA Overlay:** Open any Channel or Bus **EQ** screen and enable the RTA overlay to spot sustained feedback spikes or \`250–450 Hz\` low-mid buildup visually while listening.`,
      `- **A/B Against a Trusted Reference Track:** Play a familiar well-mixed song at show SPL before or after soundcheck to calibrate your ears to the room.`,
    ];
    if (helper) {
      parts.push(`---\n## Related Guide: ${helper.title}\n${helper.body}\n\n### Why This Is Recommended\n${helper.why}`);
    }
    return {
      markdown: parts.join('\n\n'),
      matchedIds: helper ? [helper.id] : [],
      followUps: helper?.followUps ?? [
        'My live band mix sounds muddy in the low-mids and the lead vocal is harsh. How should I clean it up?',
        'Explain digital gain staging and why -18 dBFS headroom matters on the Midas M32.',
      ],
      refusedLiveHearing: true,
    };
  }

  if (ranked.length === 0) {
    return {
      markdown: [
        `## Live Sound & Midas M32 Engineering Guidance`,
        `I couldn't match a specific article in the offline library to **"${trimmed.slice(0, 100)}"**, so here is a reliable FOH engineering framework to narrow it down:`,
        `- **If you are setting up a channel:** Start with clean preamp gain (\`-18 dBFS\` nominal), engage the **HPF (Low Cut)** to clear stage rumble, cut boxy/muddy frequencies (\`250–450 Hz\`) before boosting highs, and treat all numbers as **starting points to adjust by ear**.`,
        `- **If you are troubleshooting:** Check physical patching, +48V phantom status, AES50 sync LEDs, Mute Groups/DCAs, and \`SENDS ON FADER\` state first.`,
        `### Clarifying Details That Help`,
        `- What **source / instrument** and **microphone or DI** are you using?`,
        `- Are musicians on **floor wedges** or **in-ear monitors (IEMs)**?`,
        `- Which **M32 bus, matrix, or FX slot** is involved?`,
      ].join('\n\n'),
      matchedIds: [],
      followUps: [
        'What is a DCA on the Midas M32, and when should I use a DCA versus a Subgroup?',
        'How do I stop feedback in stage wedges quickly without destroying vocal clarity?',
        'Give me starting compressor and EQ settings for a female lead vocal on the Midas M32, and explain why.',
      ],
      refusedLiveHearing: false,
    };
  }

  const top = ranked.slice(0, ranked[1] && ranked[1].score >= ranked[0].score * 0.68 ? 2 : 1);
  const sections: string[] = [];

  for (const { entry } of top) {
    sections.push(`## ${entry.title}\n*${entry.categoryLabel} — Starting points & engineering guide (adjust by listening)*\n\n${entry.body}`);
    sections.push(`### Why This Is Recommended\n${entry.why}`);
    if (entry.safetyOrTip) {
      sections.push(`> **Pro Tip & Safety:** ${entry.safetyOrTip}`);
    }
  }

  if (projectContext?.trim()) {
    sections.push(
      `### Attached Project Context Note\nYour selected ProSound project metadata is attached above for reference (static planning data only—no live audio signal is measured). Double-check +48V phantom channels and pre-fader monitor bus assignments against your stage patch.`,
    );
  }

  const followUps = [...new Set(top.flatMap((t) => t.entry.followUps))].slice(0, 3);
  return {
    markdown: sections.join('\n\n'),
    matchedIds: top.map((t) => t.entry.id),
    followUps,
    refusedLiveHearing: false,
  };
}
