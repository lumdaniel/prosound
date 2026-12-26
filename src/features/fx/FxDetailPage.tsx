import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardCopy,
  Compass,
  Hand,
  Info,
  Sliders,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  Timer,
  Waves,
} from 'lucide-react';
import { DynamicsCurve } from '@/components/audio/DynamicsCurve';
import {
  Badge,
  Button,
  EmptyState,
  Knob,
  Page,
  PageHeader,
  Panel,
  RangeField,
  Tabs,
  useToast,
} from '@/components/ui';
import {
  FX_LIBRARY,
  calculateDelayTimes,
  formatPresetForClipboard,
  generateEchoTaps,
  getFxById,
  reverbEnvelopeAt,
  tapIntervalsToBpm,
  type FxEffect,
  type FxVisualState,
} from '@/data/fx';
import { cn, formatHz } from '@/lib/utils';

const DEFAULT_VISUAL: FxVisualState = {
  preDelayMs: 30,
  decaySec: 1.8,
  hiCutHz: 7500,
  earlyBalancePct: 50,
  timeMs: 375,
  feedbackPct: 32,
  bpm: 120,
  stereoOffsetMs: 16,
  tapMode: 'stereo',
  dynKind: 'comp',
  threshold: -18,
  ratio: 3.5,
  knee: 2,
  makeup: 3,
  range: 20,
  gateMode: 'GATE',
  leisurePeak: 55,
  leisureGain: 48,
  leisureLimit: false,
};

const SECTIONS = [
  { id: 'sec-overview', label: '1–2. What & Sound' },
  { id: 'sec-when', label: '3–4. When (Not) to Use' },
  { id: 'sec-visualiser', label: 'Interactive DSP Lab' },
  { id: 'sec-presets', label: '8. Vocal & Band Presets' },
  { id: 'sec-important', label: '5. Key Parameters' },
  { id: 'sec-params', label: '6. All Parameters' },
  { id: 'sec-examples', label: '7. Live Examples' },
  { id: 'sec-mistakes', label: '9. Common Mistakes' },
];

function InteractiveFxLab({
  fx,
  vis,
  setVis,
}: {
  fx: FxEffect;
  vis: FxVisualState;
  setVis: React.Dispatch<React.SetStateAction<FxVisualState>>;
}) {
  const [taps, setTaps] = useState<number[]>([]);

  const handleTapTempo = () => {
    const now = Date.now();
    const recent = [...taps.filter((t) => now - t < 4000), now].slice(-6);
    setTaps(recent);
    const detected = tapIntervalsToBpm(recent);
    if (detected) {
      const quarterMs = Math.round(60000 / detected);
      setVis((v) => ({ ...v, bpm: detected, timeMs: quarterMs }));
    }
  };

  if (fx.category === 'Reverb') {
    const maxMs = Math.max(1500, vis.decaySec * 1000 * 1.2);
    const hfFactor = 0.35 + (Math.min(vis.hiCutHz, 16000) / 16000) * 0.65;
    const bodyPts: string[] = [];
    const hfPts: string[] = [];
    for (let i = 0; i <= 90; i++) {
      const t = (i / 90) * maxMs;
      const x = (i / 90) * 680;
      const yBody = 170 - reverbEnvelopeAt(t, vis.preDelayMs, vis.decaySec, 1) * 145;
      const yHf = 170 - reverbEnvelopeAt(t, vis.preDelayMs, vis.decaySec, hfFactor) * 130;
      bodyPts.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${yBody.toFixed(1)}`);
      hfPts.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${yHf.toFixed(1)}`);
    }
    const preX = (vis.preDelayMs / maxMs) * 680;

    return (
      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="rounded-xl border border-line/70 bg-[#04070d] p-4">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
            <span className="text-accent">REVERB ENERGY DECAY ENVELOPE (RT60)</span>
            <span className="lcd px-2 py-0.5 text-[11px]">
              Pre-Delay {vis.preDelayMs} ms · Decay {vis.decaySec.toFixed(2)} s · Hi-Cut {formatHz(vis.hiCutHz)}
            </span>
          </div>
          <svg viewBox="0 0 680 195" className="w-full" role="img" aria-label="Reverb decay envelope">
            <line x1={0} x2={680} y1={170} y2={170} stroke="#334155" />
            {/* Dry transient impulse at t=0 */}
            <line x1={4} x2={4} y1={18} y2={170} stroke="#ffffff" strokeWidth={3} />
            <text x={10} y={26} fill="#e2e8f0" fontSize="10" fontFamily="monospace">
              DRY VOCAL
            </text>
            {/* Pre-delay gap marker */}
            <line x1={preX} x2={preX} y1={24} y2={170} stroke="#f59e0b" strokeDasharray="4 3" strokeWidth={1.5} />
            <text x={Math.min(600, preX + 6)} y={38} fill="#f59e0b" fontSize="10" fontFamily="monospace">
              Pre-Delay ({vis.preDelayMs} ms)
            </text>
            {/* Decay body & HF damped tail */}
            <path d={`${bodyPts.join(' ')} L680 170 L0 170 Z`} fill="rgb(34 211 238 / 0.18)" />
            <path d={bodyPts.join(' ')} fill="none" stroke="#22d3ee" strokeWidth={2.5} />
            <path d={hfPts.join(' ')} fill="none" stroke="#a78bfa" strokeWidth={1.8} strokeDasharray="5 3" />
            <text x={672} y={188} textAnchor="end" fill="#64748b" fontSize="10" fontFamily="monospace">
              0 ms → {Math.round(maxMs)} ms (Purple = HF Damped Tail)
            </text>
          </svg>
        </div>

        <div className="space-y-4">
          <RangeField
            label="Pre-Delay (separates dry vocal consonants from wet bloom)"
            min={0}
            max={160}
            step={2}
            value={vis.preDelayMs}
            format={(v) => `${v} ms`}
            onChange={(preDelayMs) => setVis((s) => ({ ...s, preDelayMs }))}
          />
          <RangeField
            label="Decay Time / RT60 (length of reverberant tail)"
            min={0.3}
            max={5.0}
            step={0.05}
            value={vis.decaySec}
            format={(v) => `${v.toFixed(2)} s`}
            onChange={(decaySec) => setVis((s) => ({ ...s, decaySec }))}
          />
          <RangeField
            label="Hi-Cut Filter (rolls off sibilant metallic fizz)"
            min={1500}
            max={16000}
            log
            value={vis.hiCutHz}
            format={formatHz}
            onChange={(hiCutHz) => setVis((s) => ({ ...s, hiCutHz }))}
          />
        </div>
      </div>
    );
  }

  if (fx.category === 'Delay') {
    const echoTaps = generateEchoTaps(vis.timeMs, vis.feedbackPct, 8, vis.stereoOffsetMs);
    const subdivisions = calculateDelayTimes(vis.bpm, 1);
    const maxT = Math.max(2000, ...echoTaps.map((t) => t.timeMs * 1.15));

    return (
      <div className="space-y-5">
        <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <div className="rounded-xl border border-line/70 bg-[#04070d] p-4">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
              <span className="text-violet-400">STEREO ECHO TAP TIMELINE</span>
              <span className="lcd px-2 py-0.5 text-[11px]">
                Time {vis.timeMs} ms · Feedback {vis.feedbackPct}% · L/R Offset {vis.stereoOffsetMs} ms
              </span>
            </div>
            <svg viewBox="0 0 680 180" className="w-full" role="img" aria-label="Delay echo tap timeline">
              <line x1={0} x2={680} y1={155} y2={155} stroke="#334155" />
              <line x1={16} x2={16} y1={18} y2={155} stroke="#fff" strokeWidth={4} />
              <text x={22} y={28} fill="#fff" fontSize="10" fontFamily="monospace">
                DRY (0 ms)
              </text>
              {echoTaps.map((t, idx) => {
                const x = 16 + (t.timeMs / maxT) * 640;
                const h = t.amplitude * 130;
                const col = t.channel === 'R' ? '#f59e0b' : '#22d3ee';
                return (
                  <g key={idx}>
                    <line x1={x} x2={x} y1={155} y2={155 - h} stroke={col} strokeWidth={5} strokeLinecap="round" />
                    <text x={x} y={170} textAnchor="middle" fill="#64748b" fontSize="9" fontFamily="monospace">
                      {Math.round(t.timeMs)}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="space-y-4">
            <RangeField
              label="Base Delay Time"
              min={40}
              max={1200}
              step={5}
              value={vis.timeMs}
              format={(v) => `${v} ms`}
              onChange={(timeMs) => setVis((s) => ({ ...s, timeMs }))}
            />
            <RangeField
              label="Feedback / Repeats"
              min={0}
              max={85}
              step={1}
              value={vis.feedbackPct}
              format={(v) => `${v}%`}
              onChange={(feedbackPct) => setVis((s) => ({ ...s, feedbackPct }))}
            />
            <RangeField
              label="Stereo L/R Haas Offset"
              min={0}
              max={60}
              step={1}
              value={vis.stereoOffsetMs}
              format={(v) => `${v} ms`}
              onChange={(stereoOffsetMs) => setVis((s) => ({ ...s, stereoOffsetMs }))}
            />
          </div>
        </div>

        {/* Tap Tempo BPM -> ms Calculator */}
        <div className="panel-inset p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-display text-base font-bold text-fg">Tap-Tempo BPM → Delay Milliseconds Calculator</p>
              <p className="text-xs text-muted">Click a subdivision card to load its exact ms time into the visualiser above.</p>
            </div>
            <div className="flex items-center gap-3">
              <RangeField
                label="Song Tempo"
                min={50}
                max={200}
                value={vis.bpm}
                format={(v) => `${v} BPM`}
                onChange={(bpm) => setVis((s) => ({ ...s, bpm, timeMs: Math.round(60000 / bpm) }))}
                className="w-44"
              />
              <Button variant="amber" icon={<Hand className="h-4 w-4" />} onClick={handleTapTempo}>
                TAP TEMPO
              </Button>
            </div>
          </div>
          <div className="mt-4 grid gap-2 sm:grid-cols-4 lg:grid-cols-7">
            {subdivisions.map((sub) => (
              <button
                key={sub.id}
                type="button"
                onClick={() => setVis((s) => ({ ...s, timeMs: Math.round(sub.ms) }))}
                className={cn(
                  'rounded-xl border p-2.5 text-left transition',
                  Math.abs(vis.timeMs - sub.ms) < 3
                    ? 'border-accent bg-accent/15 shadow-glow'
                    : 'border-line bg-surface hover:border-accent/40',
                )}
              >
                <p className="text-[11px] font-bold text-fg">{sub.shortLabel}</p>
                <p className="mt-0.5 font-lcd text-sm text-accent">{sub.ms} ms</p>
                <p className="mt-0.5 text-[10px] text-subtle">{sub.m32FactorHint}</p>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Dynamics visualiser
  const isGate = vis.dynKind === 'gate';
  const effThreshold = vis.dynKind === 'leisure' ? -6 - (vis.leisurePeak / 100) * 32 : vis.threshold;
  const effRatio = vis.dynKind === 'leisure' ? (vis.leisureLimit ? 10 : 3.2) : vis.ratio;
  const effMakeup = vis.dynKind === 'leisure' ? ((vis.leisureGain - 40) / 60) * 14 : vis.makeup;

  return (
    <div className="grid items-center gap-6 lg:grid-cols-[290px_1fr]">
      <DynamicsCurve
        kind={isGate ? 'gate' : 'comp'}
        threshold={Math.round(effThreshold)}
        ratio={effRatio}
        knee={vis.dynKind === 'leisure' ? 4 : vis.knee}
        makeup={Math.max(0, Math.round(effMakeup))}
        range={vis.range}
        gateMode={vis.gateMode}
      />
      <div className="space-y-4">
        {vis.dynKind === 'leisure' ? (
          <>
            <RangeField
              label="Peak Reduction (optical threshold / compression amount)"
              min={0}
              max={100}
              value={vis.leisurePeak}
              format={(v) => `${v}`}
              onChange={(leisurePeak) => setVis((s) => ({ ...s, leisurePeak }))}
            />
            <RangeField
              label="Gain (tube output makeup)"
              min={0}
              max={100}
              value={vis.leisureGain}
              format={(v) => `${v}`}
              onChange={(leisureGain) => setVis((s) => ({ ...s, leisureGain }))}
            />
          </>
        ) : isGate ? (
          <>
            <RangeField
              label="Threshold"
              min={-70}
              max={0}
              value={vis.threshold}
              format={(v) => `${v} dB`}
              onChange={(threshold) => setVis((s) => ({ ...s, threshold }))}
            />
            <RangeField
              label="Attenuation Range"
              min={3}
              max={60}
              value={vis.range}
              format={(v) => `${v} dB`}
              onChange={(range) => setVis((s) => ({ ...s, range }))}
            />
          </>
        ) : (
          <>
            <RangeField
              label="Threshold"
              min={-50}
              max={0}
              value={vis.threshold}
              format={(v) => `${v} dB`}
              onChange={(threshold) => setVis((s) => ({ ...s, threshold }))}
            />
            <RangeField
              label="Ratio"
              min={1.2}
              max={20}
              step={0.2}
              value={vis.ratio}
              format={(v) => `${v.toFixed(1)}:1`}
              onChange={(ratio) => setVis((s) => ({ ...s, ratio }))}
            />
            <RangeField
              label="Makeup Gain"
              min={0}
              max={18}
              step={0.5}
              value={vis.makeup}
              format={(v) => `+${v.toFixed(1)} dB`}
              onChange={(makeup) => setVis((s) => ({ ...s, makeup }))}
            />
          </>
        )}
      </div>
    </div>
  );
}

export default function FxDetailPage() {
  const { id } = useParams<{ id: string }>();
  const toast = useToast();
  const fx = useMemo(() => getFxById(id), [id]);

  const [presetId, setPresetId] = useState<string>('');
  const [vis, setVis] = useState<FxVisualState>(DEFAULT_VISUAL);

  useEffect(() => {
    if (!fx) return;
    setPresetId(fx.startingSettings[0]?.id ?? '');
    setVis({ ...DEFAULT_VISUAL, ...fx.visualDefaults });
  }, [fx]);

  if (!fx) {
    return (
      <Page>
        <EmptyState
          icon={Compass}
          title="Effect not found"
          description={`No M32 processor matches "${id ?? ''}".`}
          action={
            <Link to="/fx">
              <Button variant="primary">Back to FX Library</Button>
            </Link>
          }
          className="mt-16"
        />
      </Page>
    );
  }

  const idx = FX_LIBRARY.findIndex((item) => item.id === fx.id);
  const prevFx = idx > 0 ? FX_LIBRARY[idx - 1] : null;
  const nextFx = idx < FX_LIBRARY.length - 1 ? FX_LIBRARY[idx + 1] : null;
  const activePreset = fx.startingSettings.find((p) => p.id === presetId) ?? fx.startingSettings[0];

  const copyPreset = async () => {
    if (!activePreset) return;
    try {
      await navigator.clipboard.writeText(formatPresetForClipboard(fx, activePreset));
      toast.success('Starting settings copied', `${fx.name} · ${activePreset.source}`);
    } catch {
      toast.error('Clipboard unavailable');
    }
  };

  return (
    <Page>
      <PageHeader
        eyebrow={`M32 ${fx.category} Reference · ${fx.m32Algorithm}`}
        title={fx.name}
        subtitle={fx.tagline}
        icon={fx.category === 'Reverb' ? Waves : fx.category === 'Delay' ? Timer : Sliders}
        image="reverb"
        actions={
          <Link to="/fx">
            <Button variant="secondary" icon={<ArrowLeft className="h-4 w-4" />}>
              All Effects
            </Button>
          </Link>
        }
      >
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="accent">{fx.slotCompatibility}</Badge>
          <Badge tone="amber">{fx.routingMode}</Badge>
          <Badge tone="violet">{fx.channelMode}</Badge>
          <span className="text-xs text-slate-300">{fx.slotDetail}</span>
        </div>
      </PageHeader>

      {/* Sticky Section Nav (pins to top of #main-scroll viewport) */}
      <div className="sticky top-2 z-20 mb-6 flex gap-1.5 overflow-x-auto rounded-xl border border-line bg-surface/95 p-2 shadow-panel backdrop-blur-md">
        {SECTIONS.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => document.getElementById(s.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
            className="shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium text-muted transition hover:bg-surface-3 hover:text-accent"
          >
            {s.label}
          </button>
        ))}
      </div>

      <div className="space-y-6">
        {/* Sections 1 & 2 */}
        <div id="sec-overview" className="scroll-mt-16 grid gap-6 lg:grid-cols-2">
          <Panel title="1. What This Effect Does" icon={Info} accent="accent" screws>
            <p className="text-sm leading-relaxed text-muted">{fx.whatItDoes}</p>
          </Panel>
          <Panel title="2. How It Changes the Sound" icon={Sparkles} accent="violet" screws>
            <p className="text-sm leading-relaxed text-muted">{fx.howItChangesSound}</p>
          </Panel>
        </div>

        {/* Sections 3 & 4 */}
        <div id="sec-when" className="scroll-mt-16 grid gap-6 lg:grid-cols-2">
          <Panel title="3. When to Use It" icon={ThumbsUp} accent="led">
            <ul className="space-y-2 text-sm text-muted">
              {fx.whenToUse.map((item, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-led" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </Panel>
          <Panel title="4. When NOT to Use It" icon={ThumbsDown} accent="danger">
            <ul className="space-y-2 text-sm text-muted">
              {fx.whenNotToUse.map((item, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-danger" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </Panel>
        </div>

        {/* Interactive DSP Visualiser */}
        <div id="sec-visualiser" className="scroll-mt-16">
          <Panel
            title={`Interactive ${fx.name} DSP Visualiser`}
            subtitle="Adjust parameters in real time to see how decay envelopes, echo taps, or transfer knees respond"
            icon={Sliders}
            accent="accent"
            screws
          >
            <InteractiveFxLab fx={fx} vis={vis} setVis={setVis} />
          </Panel>
        </div>

        {/* Section 8: Suggested Starting Settings (Male Vocal, Female Vocal & Instruments) */}
        <div id="sec-presets" className="scroll-mt-16">
          <Panel
            title="8. Suggested Starting Settings (Male Vocal, Female Vocal & Live Sources)"
            subtitle="All numbers are starting points only — always adjust by listening in the room with the full mix!"
            icon={Sparkles}
            accent="amber"
            screws
            actions={
              <Button size="sm" variant="secondary" icon={<ClipboardCopy className="h-3.5 w-3.5" />} onClick={copyPreset}>
                Copy Cheat-Sheet
              </Button>
            }
          >
            <Tabs<string>
              layoutId={`fx-preset-tabs-${fx.id}`}
              value={activePreset?.id ?? ''}
              onChange={(pid) => {
                setPresetId(pid);
                const found = fx.startingSettings.find((p) => p.id === pid);
                if (found?.visualPatch) setVis((v) => ({ ...v, ...found.visualPatch }));
              }}
              tabs={fx.startingSettings.map((p) => ({ value: p.id, label: p.source }))}
            />

            {activePreset && (
              <div className="mt-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line/60 bg-surface-2/70 px-4 py-3">
                  <div>
                    <p className="font-display text-lg font-bold text-fg">{activePreset.scenario}</p>
                    <p className="font-mono text-xs text-accent">{activePreset.routingHint}</p>
                  </div>
                  <Badge tone="amber">Starting Point — Adjust By Ear</Badge>
                </div>

                {/* Hardware Rotary Knob Faceplate */}
                <div className="panel-inset grid grid-cols-2 gap-4 p-5 sm:grid-cols-3 md:grid-cols-6">
                  {activePreset.knobs.map((k) => (
                    <Knob
                      key={k.label}
                      label={k.label}
                      value={k.value}
                      min={k.min}
                      max={k.max}
                      step={k.step}
                      color={k.color ?? 'accent'}
                      format={() => k.displayValue}
                    />
                  ))}
                </div>

                {activePreset.switches && activePreset.switches.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {activePreset.switches.map((sw) => (
                      <div key={sw.label} className="rounded-lg border border-line bg-surface-2 px-3 py-1.5 text-xs">
                        <span className="label-caps mr-2">{sw.label}:</span>
                        <span className="font-mono text-accent">{sw.value}</span>
                      </div>
                    ))}
                  </div>
                )}

                <p className="rounded-xl border border-accent/30 bg-accent/10 p-3.5 text-xs leading-relaxed text-fg">
                  <strong>Listening Guide:</strong> {activePreset.notes}
                </p>
              </div>
            )}
          </Panel>
        </div>

        {/* Section 5: Important Parameters */}
        <div id="sec-important" className="scroll-mt-16">
          <Panel title="5. Most Important Soundcheck Parameters" subtitle="Reach for these controls first when time is tight" accent="accent">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {fx.importantParameters.map((p) => (
                <div key={p.name} className="panel-inset p-3.5">
                  <p className="font-mono text-xs font-bold text-accent">{p.name}</p>
                  <p className="mt-1 text-xs leading-relaxed text-muted">{p.whyItMatters}</p>
                </div>
              ))}
            </div>
          </Panel>
        </div>

        {/* Section 6: Every Parameter Explained */}
        <div id="sec-params" className="scroll-mt-16">
          <Panel
            title={`6. Complete M32 Parameter Reference (${fx.parameters.length} Controls)`}
            subtitle="Exact M32 encoder names, hardware ranges, typical live regions and sonic effect"
            accent="violet"
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-line text-[11px] uppercase tracking-wider text-subtle">
                    <th className="py-2.5 pr-4">Parameter</th>
                    <th className="py-2.5 pr-4">M32 Range</th>
                    <th className="py-2.5 pr-4">Typical Starting Region</th>
                    <th className="py-2.5">What It Does</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line/40">
                  {fx.parameters.map((p) => (
                    <tr key={p.name} className="hover:bg-surface-2/50">
                      <td className="whitespace-nowrap py-3 pr-4 font-mono font-semibold text-fg">
                        {p.name}
                        {p.important && (
                          <Badge tone="accent" className="ml-2">
                            Key
                          </Badge>
                        )}
                      </td>
                      <td className="whitespace-nowrap py-3 pr-4 font-mono text-subtle">{p.range}</td>
                      <td className="whitespace-nowrap py-3 pr-4 font-mono text-amber">{p.typicalValue}</td>
                      <td className="py-3 leading-relaxed text-muted">{p.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>
        </div>

        {/* Section 7: Practical Live Sound Examples */}
        <div id="sec-examples" className="scroll-mt-16">
          <Panel title="7. Practical Live Sound Examples" accent="led">
            <div className="grid gap-4 md:grid-cols-2">
              {fx.practicalExamples.map((ex, i) => (
                <div key={i} className="panel-inset p-4">
                  <Badge tone="led">{ex.venueAndSource}</Badge>
                  <h4 className="mt-2 font-display text-lg font-bold text-fg">{ex.title}</h4>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted">
                    <strong className="text-fg">Setup:</strong> {ex.setup}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted">
                    <strong className="text-accent">Sonic Result:</strong> {ex.result}
                  </p>
                </div>
              ))}
            </div>
          </Panel>
        </div>

        {/* Section 9: Common Mistakes */}
        <div id="sec-mistakes" className="scroll-mt-16">
          <Panel title="9. Common Live Sound Mistakes & How to Fix Them" accent="danger">
            <div className="grid gap-4 md:grid-cols-2">
              {fx.commonMistakes.map((m, i) => (
                <div key={i} className="rounded-xl border border-danger/30 bg-danger/5 p-4">
                  <p className="flex items-start gap-2 font-display text-base font-bold text-fg">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-danger" />
                    {m.mistake}
                  </p>
                  <p className="mt-2 text-xs text-muted">
                    <strong className="text-danger">Why it hurts:</strong> {m.whyItHurts}
                  </p>
                  <p className="mt-1.5 text-xs text-fg">
                    <strong className="text-led">Engineering Fix:</strong> {m.fix}
                  </p>
                </div>
              ))}
            </div>
          </Panel>
        </div>

        {/* Prev / Next navigation */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-4">
          {prevFx ? (
            <Link to={`/fx/${prevFx.id}`}>
              <Button variant="secondary" icon={<ArrowLeft className="h-4 w-4" />}>
                {prevFx.name}
              </Button>
            </Link>
          ) : (
            <span />
          )}
          {nextFx && (
            <Link to={`/fx/${nextFx.id}`}>
              <Button variant="secondary" iconRight={<ArrowRight className="h-4 w-4" />}>
                {nextFx.name}
              </Button>
            </Link>
          )}
        </div>
      </div>
    </Page>
  );
}
