import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  GitBranch,
  Layers,
  Sliders,
  Sparkles,
  Timer,
  Waves,
} from 'lucide-react';
import {
  Badge,
  Button,
  Page,
  PageHeader,
  Panel,
  SearchInput,
  SectionTitle,
  Tabs,
  stagger,
} from '@/components/ui';
import {
  FX_CATEGORIES,
  FX_CONCEPTS,
  FX_LIBRARY,
  M32_DEFAULT_RACK,
  generateEchoTaps,
  reverbEnvelopeAt,
  type FxCategory,
  type FxEffect,
} from '@/data/fx';
import { compressorOut, gateOut } from '@/lib/audio/eq';
import { cn, matchesQuery } from '@/lib/utils';

/** Mini animated scope preview rendered inside each effect card. */
function EffectMiniScope({ fx }: { fx: FxEffect }) {
  if (fx.category === 'Reverb') {
    const pre = fx.visualDefaults.preDelayMs ?? 25;
    const dec = fx.visualDefaults.decaySec ?? 1.8;
    const maxMs = Math.max(1200, dec * 1000 * 1.15);
    const pts: string[] = [];
    for (let i = 0; i <= 48; i++) {
      const t = (i / 48) * maxMs;
      const y = 52 - reverbEnvelopeAt(t, pre, dec) * 42;
      pts.push(`${i === 0 ? 'M' : 'L'}${(i / 48) * 200} ${y.toFixed(1)}`);
    }
    const d = pts.join(' ');
    return (
      <svg viewBox="0 0 200 60" className="h-14 w-full rounded-lg border border-line/60 bg-[#04070d] p-1" aria-hidden>
        <path d={`${d} L200 52 L0 52 Z`} fill="rgb(34 211 238 / 0.18)" />
        <path d={d} fill="none" stroke="#22d3ee" strokeWidth={2} />
        <line
          x1={(pre / maxMs) * 200}
          x2={(pre / maxMs) * 200}
          y1={6}
          y2={52}
          stroke="#f59e0b"
          strokeDasharray="3 2"
          strokeWidth={1.2}
        />
      </svg>
    );
  }

  if (fx.category === 'Delay') {
    const taps = generateEchoTaps(
      fx.visualDefaults.timeMs ?? 380,
      fx.visualDefaults.feedbackPct ?? 35,
      6,
      fx.visualDefaults.stereoOffsetMs ?? 18,
    );
    const maxT = Math.max(1500, ...taps.map((t) => t.timeMs * 1.15));
    return (
      <svg viewBox="0 0 200 60" className="h-14 w-full rounded-lg border border-line/60 bg-[#04070d] p-1" aria-hidden>
        <line x1={8} x2={8} y1={10} y2={52} stroke="#fff" strokeWidth={2.5} />
        {taps.map((t, idx) => {
          const x = 8 + (t.timeMs / maxT) * 184;
          const h = t.amplitude * 40;
          const color = t.channel === 'R' ? '#f59e0b' : '#a78bfa';
          return (
            <motion.line
              key={idx}
              x1={x}
              x2={x}
              y1={52}
              y2={52 - h}
              stroke={color}
              strokeWidth={3}
              strokeLinecap="round"
              initial={{ opacity: 0.4 }}
              animate={{ opacity: [0.45, 1, 0.45] }}
              transition={{ duration: 1.8, repeat: Infinity, delay: idx * 0.15 }}
            />
          );
        })}
      </svg>
    );
  }

  // Dynamics transfer curve
  const isGate = fx.visualDefaults.dynKind === 'gate';
  const thr = fx.visualDefaults.threshold ?? -20;
  const ratio = fx.visualDefaults.ratio ?? 3.5;
  const range = fx.visualDefaults.range ?? 20;
  const pts: string[] = [];
  for (let i = 0; i <= 40; i++) {
    const inp = -60 + (i / 40) * 60;
    const out = isGate ? gateOut(inp, thr, range, fx.visualDefaults.gateMode ?? 'GATE') : compressorOut(inp, thr, ratio, 2, 2);
    const x = (i / 40) * 200;
    const y = 54 - ((Math.max(-60, Math.min(4, out)) + 60) / 64) * 46;
    pts.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  const stroke = isGate ? '#22c55e' : '#f59e0b';
  return (
    <svg viewBox="0 0 200 60" className="h-14 w-full rounded-lg border border-line/60 bg-[#04070d] p-1" aria-hidden>
      <line x1={0} y1={54} x2={200} y2={8} stroke="#1e293b" strokeDasharray="3 3" />
      <path d={pts.join(' ')} fill="none" stroke={stroke} strokeWidth={2.2} />
    </svg>
  );
}

/** Interactive Signal-Flow Topology SVG (Send & Return vs Insert + Post vs Pre-Fader). */
function FxRoutingVisualizer() {
  const [topology, setTopology] = useState<'send-return' | 'insert'>('send-return');
  const [tapPoint, setTapPoint] = useState<'post-fader' | 'pre-fader'>('post-fader');

  return (
    <Panel
      title="Interactive M32 FX Signal-Flow & Tap-Point Diagram"
      subtitle="Toggle between Parallel Send & Return (FX1–4) vs Series Insert (FX5–8), and inspect Pre- vs Post-Fader behaviour"
      icon={GitBranch}
      accent="accent"
      screws
      actions={
        <div className="flex flex-wrap gap-2">
          <div className="flex rounded-lg border border-line bg-surface-2 p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setTopology('send-return')}
              className={cn(
                'rounded-md px-2.5 py-1 font-medium transition',
                topology === 'send-return' ? 'bg-accent text-slate-950 font-semibold' : 'text-muted hover:text-fg',
              )}
            >
              Send & Return (FX1–4)
            </button>
            <button
              type="button"
              onClick={() => setTopology('insert')}
              className={cn(
                'rounded-md px-2.5 py-1 font-medium transition',
                topology === 'insert' ? 'bg-amber text-slate-950 font-semibold' : 'text-muted hover:text-fg',
              )}
            >
              Series Insert (FX5–8)
            </button>
          </div>
          {topology === 'send-return' && (
            <div className="flex rounded-lg border border-line bg-surface-2 p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setTapPoint('post-fader')}
                className={cn(
                  'rounded-md px-2.5 py-1 font-medium transition',
                  tapPoint === 'post-fader' ? 'bg-led text-slate-950 font-semibold' : 'text-muted hover:text-fg',
                )}
              >
                Post-Fader (Correct FX)
              </button>
              <button
                type="button"
                onClick={() => setTapPoint('pre-fader')}
                className={cn(
                  'rounded-md px-2.5 py-1 font-medium transition',
                  tapPoint === 'pre-fader' ? 'bg-danger text-white font-semibold' : 'text-muted hover:text-fg',
                )}
              >
                Pre-Fader (Wedges / Warning)
              </button>
            </div>
          )}
        </div>
      }
    >
      <div className="overflow-x-auto rounded-xl border border-line/70 bg-[#05080d] p-4">
        {topology === 'send-return' ? (
          <svg viewBox="0 0 860 210" className="min-w-[680px] w-full" role="img" aria-label="Send and return FX routing diagram">
            {/* Dry path */}
            <rect x="20" y="34" width="145" height="54" rx="8" fill="#0f172a" stroke="#334155" />
            <text x="92" y="57" textAnchor="middle" fill="#e2e8f0" fontSize="12" fontWeight="bold">
              Ch 1–32 Preamp + EQ
            </text>
            <text x="92" y="74" textAnchor="middle" fill="#94a3b8" fontSize="10">
              HPF + 4-Band PEQ + Comp
            </text>

            <rect x="240" y="34" width="135" height="54" rx="8" fill="#0f172a" stroke="#22d3ee" />
            <text x="307" y="57" textAnchor="middle" fill="#22d3ee" fontSize="12" fontWeight="bold">
              Channel Fader
            </text>
            <text x="307" y="74" textAnchor="middle" fill="#94a3b8" fontSize="10">
              Dry Mix Balance
            </text>

            <rect x="690" y="54" width="145" height="72" rx="10" fill="#0f172a" stroke="#22c55e" strokeWidth="1.8" />
            <text x="762" y="84" textAnchor="middle" fill="#22c55e" fontSize="13" fontWeight="bold">
              Main Stereo LR
            </text>
            <text x="762" y="104" textAnchor="middle" fill="#94a3b8" fontSize="10">
              Dry + Wet Blended
            </text>

            {/* Parallel FX branch */}
            <rect x="240" y="132" width="155" height="56" rx="8" fill="#0f172a" stroke="#a78bfa" />
            <text x="317" y="155" textAnchor="middle" fill="#a78bfa" fontSize="12" fontWeight="bold">
              Mix Bus 13–16
            </text>
            <text x="317" y="172" textAnchor="middle" fill="#94a3b8" fontSize="10">
              Shared FX Send Bus
            </text>

            <rect x="435" y="132" width="145" height="56" rx="8" fill="#1e1b4b" stroke="#22d3ee" />
            <text x="507" y="155" textAnchor="middle" fill="#22d3ee" fontSize="12" fontWeight="bold">
              FX1–4 Processor
            </text>
            <text x="507" y="172" textAnchor="middle" fill="#fbbf24" fontSize="10">
              Mix = 100% WET
            </text>

            <rect x="615" y="132" width="125" height="56" rx="8" fill="#0f172a" stroke="#38bdf8" />
            <text x="677" y="155" textAnchor="middle" fill="#38bdf8" fontSize="11" fontWeight="bold">
              FX1L/R Return
            </text>
            <text x="677" y="172" textAnchor="middle" fill="#94a3b8" fontSize="9.5">
              NEVER send to Bus 13!
            </text>

            {/* Wires */}
            <line x1="165" y1="61" x2="240" y2="61" stroke="#22d3ee" strokeWidth="2.5" />
            <line x1="375" y1="61" x2="690" y2="75" stroke="#22d3ee" strokeWidth="2.5" />
            <line x1="395" y1="160" x2="435" y2="160" stroke="#a78bfa" strokeWidth="2.5" />
            <line x1="580" y1="160" x2="615" y2="160" stroke="#22d3ee" strokeWidth="2.5" />
            <path d="M 740 160 C 762 160, 762 145, 762 126" fill="none" stroke="#38bdf8" strokeWidth="2.5" />

            {/* Dynamic tap point wire */}
            {tapPoint === 'post-fader' ? (
              <>
                <path d="M 405 62 L 405 110 L 210 110 L 210 160 L 240 160" fill="none" stroke="#22c55e" strokeWidth="2.5" strokeDasharray="6 3" />
                <circle cx="405" cy="62" r="5" fill="#22c55e" />
                <text x="416" y="106" fill="#22c55e" fontSize="10.5" fontFamily="monospace">
                  POST-FADER TAP: Reverb tracks channel fader smoothly
                </text>
              </>
            ) : (
              <>
                <path d="M 200 61 L 200 160 L 240 160" fill="none" stroke="#ef4444" strokeWidth="2.5" strokeDasharray="6 3" />
                <circle cx="200" cy="61" r="5" fill="#ef4444" />
                <text x="212" y="114" fill="#ef4444" fontSize="10.5" fontFamily="monospace">
                  PRE-FADER TAP: Pulling fader to -∞ leaves "ghost reverb" audible!
                </text>
              </>
            )}
          </svg>
        ) : (
          <svg viewBox="0 0 860 150" className="min-w-[680px] w-full" role="img" aria-label="Series insert FX routing diagram">
            <rect x="20" y="44" width="170" height="60" rx="8" fill="#0f172a" stroke="#334155" />
            <text x="105" y="70" textAnchor="middle" fill="#e2e8f0" fontSize="12" fontWeight="bold">
              Channel or Bus Strip
            </text>
            <text x="105" y="88" textAnchor="middle" fill="#94a3b8" fontSize="10">
              100% of signal broken open
            </text>

            <rect x="255" y="38" width="240" height="72" rx="10" fill="#271a05" stroke="#f59e0b" strokeWidth="2" />
            <text x="375" y="68" textAnchor="middle" fill="#fbbf24" fontSize="13" fontWeight="bold">
              FX5–8 Insert Processor
            </text>
            <text x="375" y="88" textAnchor="middle" fill="#fde68a" fontSize="10">
              Leisure Comp · 31-Band GEQ · Combinator
            </text>

            <rect x="560" y="44" width="135" height="60" rx="8" fill="#0f172a" stroke="#22d3ee" />
            <text x="627" y="70" textAnchor="middle" fill="#22d3ee" fontSize="12" fontWeight="bold">
              Strip Fader
            </text>
            <text x="627" y="88" textAnchor="middle" fill="#94a3b8" fontSize="10">
              INS LED Lit Green
            </text>

            <rect x="735" y="44" width="105" height="60" rx="8" fill="#0f172a" stroke="#22c55e" />
            <text x="787" y="78" textAnchor="middle" fill="#22c55e" fontSize="12" fontWeight="bold">
              Bus / Main LR
            </text>

            <line x1="190" y1="74" x2="255" y2="74" stroke="#f59e0b" strokeWidth="3" />
            <line x1="495" y1="74" x2="560" y2="74" stroke="#f59e0b" strokeWidth="3" />
            <line x1="695" y1="74" x2="735" y2="74" stroke="#22c55e" strokeWidth="3" />
          </svg>
        )}
      </div>
    </Panel>
  );
}

export default function FxPage() {
  const [category, setCategory] = useState<'All' | FxCategory>('All');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    return FX_LIBRARY.filter((fx) => (category === 'All' ? true : fx.category === category)).filter((fx) =>
      matchesQuery(
        `${fx.name} ${fx.m32Algorithm} ${fx.category} ${fx.tagline} ${fx.whatItDoes} ${fx.parameters.map((p) => p.name).join(' ')}`,
        query,
      ),
    );
  }, [category, query]);

  return (
    <Page>
      <PageHeader
        eyebrow="Midas M32 Virtual FX Rack & Inline Dynamics"
        title="Audio Effects Reference Library"
        subtitle="Deep technical guides, every parameter explained, male & female vocal starting points, interactive visualisers, and Bus 13–16 / FX1–8 routing workflows."
        icon={Sparkles}
        image="reverb"
      />

      {/* 8-Slot M32 Virtual FX Rack Strip */}
      <Panel
        title="Midas M32 8-Slot Virtual FX Rack Map"
        subtitle="FX1–4 support Reverbs & Delays via Mix Buses 13–16 (or Insert); FX5–8 are Insert-only slots for Dynamics & GEQ"
        icon={Layers}
        accent="violet"
        screws
      >
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {M32_DEFAULT_RACK.map((slot) => {
            const isSend = slot.group === 'FX1-4';
            const inner = (
              <div
                className={cn(
                  'panel-inset flex h-full flex-col justify-between p-3.5 transition',
                  slot.typicalEffectId && 'hover:border-accent/60',
                )}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="lcd px-2 py-0.5 text-xs font-bold">FX {slot.slot}</span>
                    <Badge tone={isSend ? 'accent' : 'amber'}>{isSend ? 'Send/Ret or Ins' : 'Insert Only'}</Badge>
                  </div>
                  <p className="mt-2 font-display text-base font-bold text-fg">{slot.typicalLoadedName}</p>
                  <p className="mt-0.5 font-mono text-[11px] text-accent">{slot.busFeed}</p>
                  <p className="mt-1.5 text-xs text-muted">{slot.typicalRole}</p>
                </div>
                {slot.typicalEffectId && (
                  <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-accent">
                    Open effect guide <ArrowRight className="h-3 w-3" />
                  </span>
                )}
              </div>
            );
            return slot.typicalEffectId ? (
              <Link key={slot.slot} to={`/fx/${slot.typicalEffectId}`}>
                {inner}
              </Link>
            ) : (
              <div key={slot.slot}>{inner}</div>
            );
          })}
        </div>
      </Panel>

      {/* Filter & Search Bar */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <Tabs<'All' | FxCategory>
          layoutId="fx-cat-tabs"
          value={category}
          onChange={setCategory}
          tabs={[
            { value: 'All', label: 'All Processors', count: FX_LIBRARY.length },
            ...FX_CATEGORIES.map((c) => ({
              value: c,
              label: c,
              icon: c === 'Reverb' ? Waves : c === 'Delay' ? Timer : Sliders,
              count: FX_LIBRARY.filter((f) => f.category === c).length,
            })),
          ]}
        />
        <SearchInput
          value={query}
          onChange={setQuery}
          placeholder="Search effect, algorithm or parameter…"
          className="w-full sm:w-80"
        />
      </div>

      {/* Effects Grid */}
      <motion.div
        variants={stagger.container}
        initial="hidden"
        animate="show"
        className="mt-5 grid gap-5 md:grid-cols-2 xl:grid-cols-3"
      >
        {filtered.map((fx) => (
          <motion.div key={fx.id} variants={stagger.item} whileHover={{ y: -4 }}>
            <Link
              to={`/fx/${fx.id}`}
              className="panel group flex h-full flex-col justify-between p-5 transition hover:border-accent/60"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge
                    tone={fx.category === 'Reverb' ? 'accent' : fx.category === 'Delay' ? 'violet' : 'amber'}
                  >
                    {fx.category}
                  </Badge>
                  <div className="flex items-center gap-1.5">
                    <Badge tone="neutral">{fx.slotCompatibility}</Badge>
                    <Badge tone="neutral">{fx.routingMode}</Badge>
                  </div>
                </div>

                <h3 className="mt-3 font-display text-2xl font-bold text-fg transition-colors group-hover:text-accent">
                  {fx.name}
                </h3>
                <p className="font-mono text-xs text-subtle">M32 Algorithm: {fx.m32Algorithm}</p>
                <p className="mt-2 line-clamp-2 text-sm text-muted">{fx.tagline}</p>

                <div className="mt-4">
                  <EffectMiniScope fx={fx} />
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-line/50 pt-3 text-xs">
                <span className="text-subtle">
                  {fx.parameters.length} parameters · {fx.startingSettings.length} vocal/band presets
                </span>
                <span className="inline-flex items-center gap-1 font-semibold text-accent">
                  Inspect <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </span>
              </div>
            </Link>
          </motion.div>
        ))}
      </motion.div>

      {/* Routing & Concepts Section */}
      <SectionTitle icon={GitBranch}>M32 FX Routing, Tap Points & Monitor Rules</SectionTitle>
      <div className="space-y-6">
        <FxRoutingVisualizer />

        <div className="grid gap-5 lg:grid-cols-2">
          {FX_CONCEPTS.map((concept) => (
            <Panel
              key={concept.id}
              title={concept.title}
              subtitle={concept.summary}
              accent="accent"
              actions={<Badge tone="accent">{concept.badge}</Badge>}
            >
              <p className="text-sm leading-relaxed text-muted">{concept.body}</p>
              <div className="panel-inset mt-4 p-3.5">
                <p className="label-caps mb-2">M32 Console Steps</p>
                <ul className="space-y-1.5 text-xs text-fg">
                  {concept.m32Steps.map((step, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-led" />
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-3 flex items-start gap-2 rounded-lg border border-amber/30 bg-amber/10 px-3 py-2 text-xs text-amber">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  <strong>Golden Rule:</strong> {concept.goldenRule}
                </span>
              </div>
            </Panel>
          ))}
        </div>
      </div>
    </Page>
  );
}
