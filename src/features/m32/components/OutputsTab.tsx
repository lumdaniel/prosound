import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  CheckCircle2,
  Headphones,
  Layers,
  Link2,
  Network,
  SlidersHorizontal,
  Sparkles,
  Speaker,
  Wrench,
} from 'lucide-react';
import { Badge, Button, HERO_IMAGES, Input, Panel, SectionTitle } from '@/components/ui';
import type { ConsoleConfig } from '@/lib/types';
import { cn } from '@/lib/utils';
import {
  BUS_TEMPLATES,
  OUTPUT_GUIDES,
  suggestedBusRole,
  type OutputTopicId,
} from '../m32Data';

export interface OutputsTabProps {
  config: ConsoleConfig;
  onUpdateBusName: (busIndex: number, name: string) => void;
  onApplyBusTemplate: (busNames: string[]) => void;
}

/** Animated interactive M32 Signal-Flow Architecture SVG Diagram */
function M32SignalFlowDiagram({
  activeTopic,
  onSelectTopic,
}: {
  activeTopic: OutputTopicId;
  onSelectTopic: (id: OutputTopicId) => void;
}) {
  const nodes: {
    id: OutputTopicId;
    x: number;
    y: number;
    w: number;
    h: number;
    title: string;
    sub: string;
    color: string;
  }[] = [
    { id: 'monitors', x: 255, y: 26, w: 185, h: 64, title: 'Buses 1–12 (Monitors)', sub: 'Pre-Fader → Wedges & IEMs', color: '#f59e0b' },
    { id: 'mix-buses', x: 255, y: 112, w: 185, h: 64, title: 'Buses 13–16 & Subgroups', sub: 'Post-Fader FX 1–4 & Groups', color: '#a78bfa' },
    { id: 'main-lr', x: 485, y: 50, w: 170, h: 64, title: 'Main Stereo L/R', sub: 'FOH Master (XLR 15/16)', color: '#22d3ee' },
    { id: 'mono-centre', x: 485, y: 138, w: 170, h: 64, title: 'Mono / Centre (M/C)', sub: 'Centre / Aux Subs (XLR 14)', color: '#22c55e' },
    { id: 'subwoofers', x: 485, y: 224, w: 170, h: 56, title: 'Subwoofer Strategy', sub: 'LR Crossover vs M/C Aux-Fed', color: '#fbbf24' },
    { id: 'matrices', x: 695, y: 88, w: 165, h: 72, title: 'Matrix 1–6', sub: 'Delays · Lobby · Stream', color: '#38bdf8' },
    { id: 'physical-patching', x: 895, y: 55, w: 185, h: 148, title: 'Physical Output Patch', sub: 'XLR 1–16 · AES50 · P16 · USB', color: '#22c55e' },
  ];

  const paths = [
    // Input strip to Pre-Fader Monitors
    { d: 'M 205 110 C 230 110, 230 58, 255 58', color: '#f59e0b' },
    // Input strip to Post-Fader / Subgroups
    { d: 'M 205 135 L 255 144', color: '#a78bfa' },
    // Input strip to Main LR
    { d: 'M 205 122 C 340 122, 370 82, 485 82', color: '#22d3ee' },
    // Input strip to M/C
    { d: 'M 205 155 C 330 195, 390 170, 485 170', color: '#22c55e' },
    // Subgroups to Main LR
    { d: 'M 440 144 C 462 144, 462 96, 485 96', color: '#a78bfa' },
    // M/C to Subwoofers
    { d: 'M 570 202 L 570 224', color: '#fbbf24' },
    // Main LR & M/C & Buses to Matrix 1-6
    { d: 'M 655 82 C 675 82, 675 115, 695 115', color: '#22d3ee' },
    { d: 'M 655 170 C 675 170, 675 136, 695 136', color: '#22c55e' },
    // Monitors, Main, Matrix to Physical Patch
    { d: 'M 440 44 C 650 12, 760 22, 895 82', color: '#f59e0b' },
    { d: 'M 860 124 L 895 124', color: '#38bdf8' },
    { d: 'M 655 252 C 780 252, 835 190, 895 175', color: '#fbbf24' },
  ];

  return (
    <div className="overflow-x-auto rounded-2xl border border-line/70 bg-[#05080d] p-3">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2 px-1">
        <span className="font-lcd text-xs uppercase tracking-wider text-cyan-300">
          Midas M32 Output Signal-Flow Matrix (Click any block to inspect configuration &amp; pitfalls)
        </span>
        <span className="font-mono text-[11px] text-slate-400">
          40-Bit Floating Point · 0.8 ms Round-Trip Latency @ 48 kHz
        </span>
      </div>

      <svg
        viewBox="0 0 1100 296"
        className="block min-w-[780px] w-full select-none"
        role="img"
        aria-label="Midas M32 interactive audio output signal-flow diagram"
      >
        <defs>
          <pattern id="sfGrid" width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#1e293b" strokeWidth="0.6" />
          </pattern>
        </defs>
        <rect width="1100" height="296" rx="12" fill="url(#sfGrid)" />

        {/* Input Channel Strip Source Block */}
        <g>
          <rect x="20" y="76" width="185" height="118" rx="10" fill="#0f172a" stroke="#475569" strokeWidth="1.5" />
          <text x="34" y="100" fill="#e2e8f0" fontSize="13" fontWeight="700" fontFamily="Rajdhani, sans-serif">
            32 Input Channels
          </text>
          <text x="34" y="118" fill="#94a3b8" fontSize="10" fontFamily="monospace">
            + 8 Aux In + 8 FX Returns
          </text>
          <text x="34" y="140" fill="#22d3ee" fontSize="10" fontFamily="monospace">
            Preamp → HPF → Gate → PEQ
          </text>
          <text x="34" y="156" fill="#f59e0b" fontSize="10" fontFamily="monospace">
            → Comp → Fader / Pan / Mute
          </text>
          <text x="34" y="178" fill="#64748b" fontSize="9" fontFamily="monospace">
            Pre-EQ · Pre-Fader · Post-Fader
          </text>
        </g>

        {/* Animated Signal Paths */}
        {paths.map((p, idx) => (
          <g key={idx}>
            <path d={p.d} fill="none" stroke={p.color} strokeOpacity={0.25} strokeWidth={2} />
            <motion.path
              d={p.d}
              fill="none"
              stroke={p.color}
              strokeWidth={2.2}
              strokeDasharray="8 16"
              animate={{ strokeDashoffset: [48, 0] }}
              transition={{ duration: 1.8 + (idx % 3) * 0.35, repeat: Infinity, ease: 'linear' }}
            />
          </g>
        ))}

        {/* Clickable Output Architecture Nodes */}
        {nodes.map((n) => {
          const selected = activeTopic === n.id;
          return (
            <g
              key={n.id}
              onClick={() => onSelectTopic(n.id)}
              className="cursor-pointer"
              role="button"
              tabIndex={0}
              aria-label={`Inspect ${n.title}`}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectTopic(n.id);
                }
              }}
            >
              <rect
                x={n.x}
                y={n.y}
                width={n.w}
                height={n.h}
                rx={10}
                fill={selected ? '#0b2230' : '#0f172a'}
                stroke={n.color}
                strokeWidth={selected ? 2.6 : 1.4}
                style={selected ? { filter: `drop-shadow(0 0 10px ${n.color})` } : undefined}
              />
              <circle cx={n.x + 14} cy={n.y + 18} r={4} fill={n.color} />
              <text
                x={n.x + 25}
                y={n.y + 22}
                fill="#f8fafc"
                fontSize="13"
                fontWeight="700"
                fontFamily="Rajdhani, sans-serif"
              >
                {n.title}
              </text>
              <text x={n.x + 14} y={n.y + 42} fill="#94a3b8" fontSize="10" fontFamily="monospace">
                {n.sub}
              </text>
              {n.id === 'physical-patching' && (
                <>
                  <text x={n.x + 14} y={n.y + 66} fill="#cbd5e1" fontSize="10" fontFamily="monospace">
                    • Local XLR Outs 1–16
                  </text>
                  <text x={n.x + 14} y={n.y + 84} fill="#cbd5e1" fontSize="10" fontFamily="monospace">
                    • AES50-A/B → DL16 / DL32
                  </text>
                  <text x={n.x + 14} y={n.y + 102} fill="#cbd5e1" fontSize="10" fontFamily="monospace">
                    • Ultranet P16 (1–16)
                  </text>
                  <text x={n.x + 14} y={n.y + 120} fill="#cbd5e1" fontSize="10" fontFamily="monospace">
                    • Aux TRS 1–6 &amp; Card USB
                  </text>
                </>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export function OutputsTab({
  config,
  onUpdateBusName,
  onApplyBusTemplate,
}: OutputsTabProps) {
  const [activeTopic, setActiveTopic] = useState<OutputTopicId>('main-lr');
  const selectedGuide = OUTPUT_GUIDES.find((g) => g.id === activeTopic) ?? OUTPUT_GUIDES[0];
  const SelectedIcon = selectedGuide.icon;

  return (
    <div className="space-y-6">
      {/* 1. Interactive Signal Flow Diagram + Selected Output Deep-Dive */}
      <Panel
        title="M32 Output Signal Flow & Routing Architecture"
        subtitle="16 Mix Buses · 6 Matrices · Main Stereo L/R + Mono/Centre · Local XLR, AES50, Ultranet P16 & DN32-LIVE USB"
        icon={Network}
        accent="accent"
        screws
        bodyClassName="space-y-5"
      >
        <M32SignalFlowDiagram activeTopic={activeTopic} onSelectTopic={setActiveTopic} />

        {/* Topic Quick Selector Pills */}
        <div className="flex flex-wrap gap-1.5">
          {OUTPUT_GUIDES.map((g) => {
            const active = g.id === activeTopic;
            const Icon = g.icon;
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => setActiveTopic(g.id)}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition',
                  active
                    ? 'border-accent bg-accent/15 text-accent shadow-glow'
                    : 'border-line bg-surface-2 text-muted hover:border-accent/40 hover:text-fg',
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                {g.shortLabel}
              </button>
            );
          })}
        </div>

        {/* Selected Output Topic Deep-Dive Card */}
        <motion.div
          key={selectedGuide.id}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="panel-inset p-5"
        >
          <div className="mb-4 flex flex-wrap items-start justify-between gap-3 border-b border-line/60 pb-3">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl border border-accent/35 bg-accent/15 text-accent">
                <SelectedIcon className="h-5 w-5" />
              </span>
              <div>
                <h3 className="font-display text-xl font-bold text-fg">{selectedGuide.title}</h3>
                <p className="mt-0.5 text-sm text-muted">{selectedGuide.purpose}</p>
              </div>
            </div>
            <Badge tone="accent">{selectedGuide.badge}</Badge>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            {/* When to use */}
            <div className="rounded-xl border border-line/60 bg-surface/60 p-4">
              <h4 className="mb-2 flex items-center gap-1.5 font-display text-sm font-bold uppercase tracking-wider text-accent">
                <CheckCircle2 className="h-4 w-4" />
                When to Use
              </h4>
              <ul className="space-y-2 text-xs leading-relaxed text-muted">
                {selectedGuide.whenToUse.map((item, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Configuration steps */}
            <div className="rounded-xl border border-line/60 bg-surface/60 p-4">
              <h4 className="mb-2 flex items-center gap-1.5 font-display text-sm font-bold uppercase tracking-wider text-led">
                <Wrench className="h-4 w-4" />
                M32 Configuration Steps
              </h4>
              <ol className="space-y-2 text-xs leading-relaxed text-muted">
                {selectedGuide.configSteps.map((step, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="font-mono font-bold text-led">{i + 1}.</span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            {/* Common mistakes */}
            <div className="rounded-xl border border-danger/30 bg-danger/5 p-4">
              <h4 className="mb-2 flex items-center gap-1.5 font-display text-sm font-bold uppercase tracking-wider text-danger">
                <AlertTriangle className="h-4 w-4" />
                Common Live Mistakes
              </h4>
              <ul className="space-y-2 text-xs leading-relaxed text-muted">
                {selectedGuide.commonMistakes.map((err, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-danger" />
                    <span>{err}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </motion.div>
      </Panel>

      {/* 2. Interactive Mix Bus 1–16 Naming & Role Configurator (Saved in Config) */}
      <Panel
        title="Mix Buses 1–16 Configuration (Saved with Scene)"
        subtitle="Name your 16 M32 Mix Buses in odd/even linkable stereo pairs. Remember to press Save Scene (Ctrl+S)."
        icon={SlidersHorizontal}
        accent="amber"
        actions={
          <div className="flex flex-wrap items-center gap-1.5">
            {BUS_TEMPLATES.map((tpl) => (
              <Button
                key={tpl.id}
                variant="secondary"
                size="xs"
                icon={<Sparkles className="h-3 w-3 text-amber" />}
                onClick={() => onApplyBusTemplate(tpl.busNames)}
                title={tpl.description}
              >
                {tpl.name.split(' (')[0]}
              </Button>
            ))}
          </div>
        }
      >
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, pairIdx) => {
            const oddIdx = pairIdx * 2;
            const evenIdx = oddIdx + 1;
            const suggestion = suggestedBusRole(oddIdx + 1);

            return (
              <div
                key={pairIdx}
                className="panel-inset flex flex-col justify-between gap-2.5 p-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 font-lcd text-xs font-bold text-fg">
                    <Link2 className="h-3.5 w-3.5 text-subtle" />
                    PAIR {oddIdx + 1} / {evenIdx + 1}
                  </span>
                  <Badge tone={suggestion.tone}>{suggestion.tap}</Badge>
                </div>

                <div className="space-y-2">
                  {[oddIdx, evenIdx].map((bIdx) => (
                    <div key={bIdx} className="flex items-center gap-2">
                      <span className="lcd w-14 shrink-0 py-1 text-center text-[11px] font-bold">
                        BUS {String(bIdx + 1).padStart(2, '0')}
                      </span>
                      <Input
                        aria-label={`Bus ${bIdx + 1} name`}
                        value={config.busNames[bIdx] ?? ''}
                        maxLength={24}
                        onChange={(e) => onUpdateBusName(bIdx, e.target.value)}
                        placeholder={`Bus ${bIdx + 1}`}
                        className="h-8 py-1 text-xs"
                      />
                    </div>
                  ))}
                </div>

                <p className="text-[11px] text-subtle">
                  Suggested: <strong className="text-muted">{suggestion.role}</strong>
                </p>
              </div>
            );
          })}
        </div>
      </Panel>

      {/* 3. Visual Comparison Cards: Monitors (Wedges vs IEM) & Subwoofers (LR vs Aux-Fed) */}
      <SectionTitle icon={Speaker}>Live Output Strategy Comparisons</SectionTitle>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Wedges vs IEMs */}
        <Panel
          title="Stage Monitors: Floor Wedges vs In-Ear Monitors"
          subtitle="Pre-fader foldback design & gain-before-feedback checklist"
          icon={Headphones}
          accent="amber"
          bodyClassName="space-y-4"
        >
          <div className="relative h-28 overflow-hidden rounded-xl border border-line/60">
            <img
              src={HERO_IMAGES.stage}
              alt=""
              aria-hidden
              className="h-full w-full object-cover opacity-50"
              onError={(e) => ((e.target as HTMLImageElement).style.display = 'none')}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#05080d] via-[#05080d]/50 to-transparent" />
            <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-xs text-slate-200">
              <span className="font-display text-sm font-bold">M32 “Sends on Fader” Fast Foldback Workflow</span>
              <Badge tone="amber">Pre-Fader</Badge>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-amber/30 bg-amber/5 p-3.5 text-xs">
              <h4 className="font-display text-base font-bold text-amber">Floor Wedges (Mono Bus)</h4>
              <ul className="mt-2 list-disc space-y-1.5 pl-4 text-muted">
                <li><strong>Tap:</strong> Pre-Fader (Post-EQ or Pre-EQ so FOH vocal boosts don’t ring wedges).</li>
                <li><strong>HPF &amp; EQ:</strong> Engage 80–100 Hz HPF on wedge bus; notch 2–3 ring frequencies via 6-band PEQ or inserted 31-band TruEQ.</li>
                <li><strong>Mic Nulls:</strong> Cardioid (SM58) = 180° straight behind mic; Supercardioid (Beta 58A/e945) = 2 wedges at 120°–135°!</li>
              </ul>
            </div>

            <div className="rounded-xl border border-accent/30 bg-accent/5 p-3.5 text-xs">
              <h4 className="font-display text-base font-bold text-accent">In-Ear Monitors (Stereo Pair)</h4>
              <ul className="mt-2 list-disc space-y-1.5 pl-4 text-muted">
                <li><strong>Tap:</strong> Odd/Even Stereo Linked Bus Pair (e.g. Bus 5+6) Pre-Fader, or Ultranet P16.</li>
                <li><strong>Ear Safety:</strong> Engage Bus Compressor as a fast limiter (Ratio 10:1+, fast attack) + beltpack limiter.</li>
                <li><strong>Ambience:</strong> Pan band elements wide like FOH and blend stereo Audience mics so singers never pull one ear out!</li>
              </ul>
            </div>
          </div>
        </Panel>

        {/* Subwoofers: LR-Fed vs Aux/M-C Fed */}
        <Panel
          title="Subwoofer Routing: LR-Fed vs Aux / Mono-Fed Subs"
          subtitle="Choosing between simplicity and surgical low-end clarity"
          icon={Speaker}
          accent="led"
          bodyClassName="space-y-4"
        >
          <div className="relative h-28 overflow-hidden rounded-xl border border-line/60">
            <img
              src={HERO_IMAGES.speakers}
              alt=""
              aria-hidden
              className="h-full w-full object-cover opacity-50"
              onError={(e) => ((e.target as HTMLImageElement).style.display = 'none')}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#05080d] via-[#05080d]/50 to-transparent" />
            <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-xs text-slate-200">
              <span className="font-display text-sm font-bold">30–95 Hz Low-Frequency Headroom Control</span>
              <Badge tone="led">Crossover ~80–100 Hz</Badge>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-line bg-surface-2/70 p-3.5 text-xs">
              <h4 className="font-display text-base font-bold text-fg">LR-Fed Subs (Via Crossover)</h4>
              <p className="mt-1 text-[11px] font-semibold text-led">Pros:</p>
              <p className="text-muted">Fastest setup; sub balance tracks Main LR automatically; ideal for DJs, tracks &amp; compact active PA rigs.</p>
              <p className="mt-2 text-[11px] font-semibold text-danger">Cons:</p>
              <p className="text-muted">Vocal stand thumps, acoustic guitar boom, and stage resonance enter subs if any channel HPF is missed.</p>
            </div>

            <div className="rounded-xl border border-led/35 bg-led/5 p-3.5 text-xs">
              <h4 className="font-display text-base font-bold text-led">Aux / M-C Bus-Fed Subs</h4>
              <p className="mt-1 text-[11px] font-semibold text-led">Pros:</p>
              <p className="text-muted">Only Kick, Bass, Keys &amp; Tracks have M/C turned ON — vocal/speech mics physically cannot excite subs! Tighter punch &amp; headroom.</p>
              <p className="mt-2 text-[11px] font-semibold text-amber">Crucial Setup:</p>
              <p className="text-muted">Enable <code>M/C Depends on Main L/R</code> in SETUP → CONFIG and route M/C Post-Fader to XLR 14.</p>
            </div>
          </div>
        </Panel>
      </div>

      {/* 4. Quick Physical Output Patching Cheat-Sheet Table */}
      <Panel
        title="M32 Physical Connector & Routing Quick Reference"
        subtitle="Where every output lives under the M32 ROUTING button"
        icon={Layers}
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-xs">
            <thead>
              <tr className="border-b border-line text-[10px] uppercase tracking-wider text-subtle">
                <th className="py-2.5 pr-4">Physical Output</th>
                <th className="py-2.5 pr-4">Connector &amp; Count</th>
                <th className="py-2.5 pr-4">M32 Routing Menu</th>
                <th className="py-2.5 pr-4">Factory / Recommended Patch</th>
                <th className="py-2.5">Critical Engineer Tip</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/50 text-muted">
              <tr>
                <td className="py-3 pr-4 font-semibold text-fg">Local XLR Outs 1–16</td>
                <td className="py-3 pr-4 font-mono">16× Balanced Male XLR</td>
                <td className="py-3 pr-4 font-mono text-accent">ROUTING → OUT 1–16</td>
                <td className="py-3 pr-4">1–8: Bus 1–8 · 14: M/C · 15–16: Main L/R</td>
                <td className="py-3">Output delay (ms / m / ft) can be set per individual XLR socket for delay fills.</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-semibold text-fg">AES50-A / B Stagebox</td>
                <td className="py-3 pr-4 font-mono">2× SuperMAC EtherCON (48×48)</td>
                <td className="py-3 pr-4 font-mono text-accent">ROUTING → AES50</td>
                <td className="py-3 pr-4">AES50-A 1–8 = Out 1–8 · 9–16 = Out 9–16</td>
                <td className="py-3">Single DL16 outputs Out 1–8 by default; to get Main LR (Out 15/16) on stage, map Out 7/8 = Main L/R or flip DL16 to 9–16!</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-semibold text-fg">Ultranet (P16)</td>
                <td className="py-3 pr-4 font-mono">RJ45 16-Ch 24-bit Digital</td>
                <td className="py-3 pr-4 font-mono text-accent">ROUTING → P16</td>
                <td className="py-3 pr-4">Direct Outs (Vox, Keys, Click, Drums submix)</td>
                <td className="py-3">Always tap Direct Outs <strong>Pre-Fader</strong> so FOH fader moves don’t alter musicians’ P16-M headphones.</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-semibold text-fg">Aux Outs 1–6</td>
                <td className="py-3 pr-4 font-mono">6× 1/4&quot; TRS (+ RCA 5/6)</td>
                <td className="py-3 pr-4 font-mono text-accent">ROUTING → AUX OUT</td>
                <td className="py-3 pr-4">Matrices (Lobby, Stream, Press) or extra IEMs</td>
                <td className="py-3">Great lifesaver when all 16 XLR outs are full — use balanced TRS-to-XLRM adapters!</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-semibold text-fg">DN32-LIVE Card / Top USB</td>
                <td className="py-3 pr-4 font-mono">USB 2.0 (32×32) / Dual SD + Top USB-A</td>
                <td className="py-3 pr-4 font-mono text-accent">ROUTING → CARD / USB VIEW</td>
                <td className="py-3 pr-4">Card: Raw Inputs 1–32 · Top USB: Matrix Stereo</td>
                <td className="py-3">Format top USB stick FAT32; set 2-track USB recorder trim ~-6 dB to avoid broadcast clipping.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}
