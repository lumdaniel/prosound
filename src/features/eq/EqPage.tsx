import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  AudioWaveform,
  BookOpen,
  CheckCircle2,
  Mic,
  Play,
  RotateCcw,
  Sliders,
  Square,
  Volume2,
} from 'lucide-react';
import { DynamicsCurve } from '@/components/audio/DynamicsCurve';
import { BAND_COLORS, EqCurve } from '@/components/audio/EqCurve';
import {
  Badge,
  Button,
  Knob,
  Page,
  PageHeader,
  Panel,
  RangeField,
  Select,
  Tabs,
  Toggle,
  useToast,
} from '@/components/ui';
import {
  EQ_CONCEPTS,
  INSTRUMENT_EQ_EXAMPLES,
  INSTRUMENT_FREQUENCY_RANGES,
  type EqConceptGroup,
  type InstrumentExampleCategory,
} from '@/data/eqExamples';
import { defaultComp, defaultEq, defaultGate } from '@/lib/defaults';
import type { CompSettings, EqBand, EqBandType, GateMode, GateSettings } from '@/lib/types';
import { cn, formatDb, formatHz, formatMs } from '@/lib/utils';
import { EqAudioEngine, isWebAudioSupported, type ListenSourceKind } from './audioEngine';
import {
  generateTestEnvelope,
  simulateCompressorEnvelope,
  simulateGateEnvelope,
  type DynamicsSignalKind,
} from './dynamicsSim';
import { BAND_LABELS, EQ_BAND_TYPES, describeEqMove, formatBandwidthOctaves, freqToPercent } from './eqHelpers';

type LabTab = 'lab' | 'dynamics' | 'concepts' | 'examples';

export default function EqPage() {
  const [params, setParams] = useSearchParams();
  const toast = useToast();

  const initialTab = (params.get('tab') as LabTab) || 'lab';
  const [tab, setTab] = useState<LabTab>(
    ['lab', 'dynamics', 'concepts', 'examples'].includes(initialTab) ? initialTab : 'lab',
  );

  // EQ Lab state
  const [eqOn, setEqOn] = useState(true);
  const [hpfOn, setHpfOn] = useState(true);
  const [hpfFreq, setHpfFreq] = useState(100);
  const [bands, setBands] = useState<[EqBand, EqBand, EqBand, EqBand]>(() => defaultEq().bands);
  const [selectedBand, setSelectedBand] = useState<number>(2);
  const [bypassAB, setBypassAB] = useState(false);

  // Web Audio Listen Engine
  const engineRef = useRef<EqAudioEngine | null>(null);
  const [playing, setPlaying] = useState(false);
  const [sourceKind, setSourceKind] = useState<ListenSourceKind>('drum-groove');
  const [volume, setVolume] = useState(0.2);
  const [spectrum, setSpectrum] = useState<number[]>(() => Array(24).fill(0.05));

  // Dynamics Lab state
  const [dynFocus, setDynFocus] = useState<'comp' | 'gate'>('comp');
  const [signalKind, setSignalKind] = useState<DynamicsSignalKind>('snare');
  const [comp, setComp] = useState<CompSettings>(() => ({ ...defaultComp(), on: true, threshold: -18, ratio: 4, attack: 12, release: 120, knee: 2, makeup: 3 }));
  const [gate, setGate] = useState<GateSettings>(() => ({ ...defaultGate(), on: true, threshold: -34, range: 24, attack: 1, hold: 45, release: 180 }));

  // Filters for Concepts & Instrument Examples
  const [conceptGroup, setConceptGroup] = useState<'All' | EqConceptGroup>('All');
  const [instCategory, setInstCategory] = useState<'All' | InstrumentExampleCategory>('All');

  // Apply ?example=<id> on load
  useEffect(() => {
    const exId = params.get('example');
    if (!exId) return;
    const found = INSTRUMENT_EQ_EXAMPLES.find((e) => e.id === exId);
    if (found) {
      setHpfOn(found.hpf.on);
      setHpfFreq(found.hpf.freq);
      setBands([{ ...found.bands[0] }, { ...found.bands[1] }, { ...found.bands[2] }, { ...found.bands[3] }]);
      if (found.comp) setComp({ ...found.comp.settings });
      if (found.gate) setGate({ ...found.gate.settings });
    }
  }, [params]);

  // Keep Web Audio filters synced in real time
  useEffect(() => {
    engineRef.current?.updateEq({ eqOn, hpfOn, hpfFreq, bands, bypass: bypassAB });
  }, [eqOn, hpfOn, hpfFreq, bands, bypassAB]);

  useEffect(() => {
    engineRef.current?.setVolume(volume);
  }, [volume]);

  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => {
      if (engineRef.current) setSpectrum(engineRef.current.getSpectrumLevels(24));
    }, 65);
    return () => clearInterval(id);
  }, [playing]);

  useEffect(() => {
    return () => engineRef.current?.dispose();
  }, []);

  const toggleListen = async () => {
    if (!isWebAudioSupported()) {
      toast.error('Web Audio API unavailable in this browser');
      return;
    }
    if (!engineRef.current) engineRef.current = new EqAudioEngine();
    if (playing) {
      engineRef.current.stop();
      setPlaying(false);
    } else {
      const ok = await engineRef.current.start(sourceKind, { eqOn, hpfOn, hpfFreq, bands, bypass: bypassAB }, volume);
      if (ok) setPlaying(true);
    }
  };

  const updateBand = (index: number, patch: Partial<EqBand>) => {
    setBands((prev) => {
      const next = [...prev] as [EqBand, EqBand, EqBand, EqBand];
      next[index] = { ...next[index], ...patch };
      return next;
    });
  };

  const resetEq = () => {
    setEqOn(true);
    setHpfOn(false);
    setHpfFreq(80);
    setBands(defaultEq().bands);
    setBypassAB(false);
  };

  const activeBand = bands[selectedBand];
  const moveCommentary = useMemo(() => describeEqMove(activeBand), [activeBand]);

  // Dynamics time-domain simulation
  const testEnvelope = useMemo(() => generateTestEnvelope(signalKind), [signalKind]);
  const compSim = useMemo(() => simulateCompressorEnvelope(testEnvelope, comp), [testEnvelope, comp]);
  const gateSim = useMemo(() => simulateGateEnvelope(testEnvelope, gate), [testEnvelope, gate]);
  const maxGr = useMemo(() => Math.max(0, ...compSim.map((p) => p.grDb)), [compSim]);

  return (
    <Page>
      <PageHeader
        eyebrow="Interactive DSP & Ear Training Lab"
        title="Channel EQ & Dynamics Learning Centre"
        subtitle="Drag Midas M32 4-band parametric curves in real time, audition filters live with Web Audio pink noise & drum grooves, simulate compressor/gate ballistics, and load 10 vocal & band recipes."
        icon={AudioWaveform}
        image="spectrum"
      />

      <Tabs<LabTab>
        layoutId="eq-main-tabs"
        value={tab}
        onChange={(v) => {
          setTab(v);
          setParams({ tab: v }, { replace: true });
        }}
        tabs={[
          { value: 'lab', label: 'Interactive EQ Lab', icon: AudioWaveform },
          { value: 'dynamics', label: 'Compressor & Gate Lab', icon: Activity },
          { value: 'concepts', label: 'Concepts Guide', icon: BookOpen, count: EQ_CONCEPTS.length },
          { value: 'examples', label: 'Instrument Recipes', icon: Mic, count: INSTRUMENT_EQ_EXAMPLES.length },
        ]}
      />

      {/* TAB 1: EQ LAB */}
      {tab === 'lab' && (
        <div className="mt-5 space-y-6">
          <Panel
            title="Midas M32 4-Band Parametric EQ + High-Pass Filter"
            subtitle="Drag numbered band handles (horizontal = Hz, vertical = ±15 dB, scroll wheel = Q bandwidth)"
            accent="accent"
            screws
            actions={
              <div className="flex flex-wrap items-center gap-2">
                <Toggle checked={hpfOn} onChange={setHpfOn} label={`HPF (${hpfFreq} Hz)`} color="danger" size="sm" />
                <Toggle checked={eqOn} onChange={setEqOn} label="EQ In" color="accent" size="sm" />
                <Button
                  size="sm"
                  variant={bypassAB ? 'amber' : 'secondary'}
                  onClick={() => setBypassAB((b) => !b)}
                >
                  {bypassAB ? 'A/B: BYPASSED (Flat)' : 'A/B: ACTIVE'}
                </Button>
                <Button size="sm" variant="ghost" icon={<RotateCcw className="h-3.5 w-3.5" />} onClick={resetEq}>
                  Flat
                </Button>
              </div>
            }
          >
            <EqCurve
              bands={bands}
              eqOn={eqOn && !bypassAB}
              hpfOn={hpfOn && !bypassAB}
              hpfFreq={hpfFreq}
              height={290}
              interactive
              selectedBand={selectedBand}
              onSelectBand={setSelectedBand}
              onBandChange={updateBand}
            />

            {/* Web Audio Live Audition Bar */}
            <div className="panel-inset mt-4 flex flex-wrap items-center justify-between gap-4 p-4">
              <div className="flex flex-wrap items-center gap-3">
                <Button
                  variant={playing ? 'danger' : 'primary'}
                  icon={playing ? <Square className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                  onClick={toggleListen}
                >
                  {playing ? 'Stop Audio' : 'Listen Live (Web Audio)'}
                </Button>
                <Select
                  value={sourceKind}
                  onChange={(e) => {
                    const next = e.target.value as ListenSourceKind;
                    setSourceKind(next);
                    engineRef.current?.switchSource(next, { eqOn, hpfOn, hpfFreq, bands, bypass: bypassAB });
                  }}
                  className="w-48"
                  aria-label="Test audio source"
                >
                  <option value="drum-groove">Acoustic Drum Groove</option>
                  <option value="chord-pad">Warm Synth / Keys Pad</option>
                  <option value="pink-noise">Calibrated Pink Noise</option>
                </Select>
                <div className="flex items-center gap-2">
                  <Volume2 className="h-4 w-4 text-accent" />
                  <input
                    type="range"
                    className="slider w-28"
                    min={0}
                    max={0.8}
                    step={0.01}
                    value={volume}
                    aria-label="Audition master volume"
                    onChange={(e) => setVolume(Number(e.target.value))}
                  />
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex h-8 w-36 items-end gap-[2px] rounded bg-[#05080d] p-1">
                  {spectrum.map((lv, i) => (
                    <span
                      key={i}
                      className="flex-1 rounded-t-sm bg-gradient-to-t from-accent to-amber transition-all duration-75"
                      style={{ height: `${Math.round(lv * 100)}%` }}
                    />
                  ))}
                </div>
                <span className="flex items-center gap-1 text-[11px] text-amber">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0" /> Start at low volume
                </span>
              </div>
            </div>

            {/* HPF + 4 Band Hardware Strips */}
            <div className="mt-5 grid gap-4 md:grid-cols-5">
              {/* HPF Strip */}
              <div className="panel-inset flex flex-col justify-between p-3.5">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="label-caps text-danger">LO CUT (HPF)</span>
                    <Toggle checked={hpfOn} onChange={setHpfOn} color="danger" size="sm" />
                  </div>
                  <p className="mt-1 text-[11px] text-muted">12 dB/oct Butterworth</p>
                </div>
                <div className="my-3 flex justify-center">
                  <Knob
                    label="Cutoff"
                    value={hpfFreq}
                    min={20}
                    max={400}
                    log
                    color="danger"
                    format={formatHz}
                    onChange={setHpfFreq}
                  />
                </div>
                <p className="text-center font-mono text-[10px] text-subtle">Removes sub stage rumble</p>
              </div>

              {/* 4 Parametric Bands */}
              {bands.map((b, i) => {
                const isSelected = selectedBand === i;
                const allowedTypes: EqBandType[] =
                  i === 0 || i === 3 ? ['LCut', 'LShv', 'PEQ', 'VEQ', 'HShv', 'HCut'] : ['PEQ', 'VEQ'];
                return (
                  <div
                    key={i}
                    onClick={() => setSelectedBand(i)}
                    className={cn(
                      'panel-inset cursor-pointer p-3.5 transition',
                      isSelected && 'border-accent shadow-glow',
                    )}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-display text-sm font-bold" style={{ color: BAND_COLORS[i] }}>
                        B{i + 1} · {BAND_LABELS[i]}
                      </span>
                      <select
                        value={b.type}
                        onChange={(e) => updateBand(i, { type: e.target.value as EqBandType })}
                        className="rounded border border-line bg-surface px-1.5 py-0.5 font-mono text-[11px] text-fg"
                        aria-label={`Band ${i + 1} filter type`}
                      >
                        {allowedTypes.map((t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="mt-3 grid grid-cols-3 gap-1">
                      <Knob
                        size={48}
                        label="Freq"
                        value={b.freq}
                        min={20}
                        max={20000}
                        log
                        color="accent"
                        format={formatHz}
                        onChange={(freq) => updateBand(i, { freq })}
                      />
                      <Knob
                        size={48}
                        label="Gain"
                        value={b.gain}
                        min={-15}
                        max={15}
                        step={0.25}
                        bipolar
                        color="amber"
                        disabled={b.type === 'LCut' || b.type === 'HCut'}
                        format={(v) => `${v > 0 ? '+' : ''}${v.toFixed(1)}`}
                        onChange={(gain) => updateBand(i, { gain })}
                      />
                      <Knob
                        size={48}
                        label="Q"
                        value={b.q}
                        min={0.3}
                        max={10}
                        step={0.05}
                        log
                        color="violet"
                        format={(v) => v.toFixed(2)}
                        onChange={(q) => updateBand(i, { q })}
                      />
                    </div>
                    <p className="mt-2 text-center font-mono text-[10px] text-subtle">
                      Width: {formatBandwidthOctaves(b.q)}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Live Engineering Commentary for Selected Band */}
            <div className="mt-4 rounded-xl border border-accent/30 bg-accent/5 p-4 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-display text-base font-bold text-fg">
                  Band {selectedBand + 1} Sonic Region: {moveCommentary.region}
                </span>
                <Badge tone="accent">{moveCommentary.currentMoveSummary}</Badge>
              </div>
              <div className="mt-2 grid gap-3 sm:grid-cols-2">
                <p className="text-muted">
                  <strong className="text-amber">Boosting here:</strong> {moveCommentary.boostEffect}
                </p>
                <p className="text-muted">
                  <strong className="text-led">Cutting here:</strong> {moveCommentary.cutEffect}
                </p>
              </div>
            </div>
          </Panel>

          {/* Aligned Logarithmic Instrument Frequency Chart */}
          <Panel
            title="Live Instrument Frequency Spectrum Map (Aligned 20 Hz – 20 kHz)"
            subtitle="Solid bar = fundamental pitch range · Translucent bar = harmonics, attack & air"
            accent="amber"
          >
            <div className="space-y-2.5">
              {INSTRUMENT_FREQUENCY_RANGES.map((item) => {
                const fStart = freqToPercent(item.fundamental[0]);
                const fWidth = freqToPercent(item.fundamental[1]) - fStart;
                const hStart = freqToPercent(item.harmonics[0]);
                const hWidth = freqToPercent(item.harmonics[1]) - hStart;
                return (
                  <div key={item.id} className="grid items-center gap-3 sm:grid-cols-[120px_1fr_270px]">
                    <span className="font-display text-sm font-bold text-fg">{item.label}</span>
                    <div className="relative h-6 overflow-hidden rounded-md border border-line/60 bg-[#05080d]">
                      <div
                        className="absolute inset-y-1 rounded-sm opacity-35"
                        style={{ left: `${hStart}%`, width: `${hWidth}%`, background: item.color }}
                      />
                      <div
                        className="absolute inset-y-1 rounded-sm"
                        style={{ left: `${fStart}%`, width: `${fWidth}%`, background: item.color }}
                      />
                    </div>
                    <span className="truncate text-[11px] text-muted" title={`${item.sweetSpot} | ${item.watchOut}`}>
                      {item.sweetSpot}
                    </span>
                  </div>
                );
              })}
            </div>
          </Panel>
        </div>
      )}

      {/* TAB 2: DYNAMICS LAB */}
      {tab === 'dynamics' && (
        <div className="mt-5 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Tabs<'comp' | 'gate'>
              layoutId="dyn-subtabs"
              value={dynFocus}
              onChange={setDynFocus}
              tabs={[
                { value: 'comp', label: 'Compressor Workstation' },
                { value: 'gate', label: 'Noise Gate & Expander Workstation' },
              ]}
            />
            <div className="flex items-center gap-2">
              <span className="label-caps">Test Transient Signal:</span>
              <Select
                value={signalKind}
                onChange={(e) => setSignalKind(e.target.value as DynamicsSignalKind)}
                className="w-48"
              >
                <option value="snare">Acoustic Snare + Bleed</option>
                <option value="vocal">Dynamic Vocal Phrase</option>
                <option value="bass">Picked Bass Guitar</option>
              </Select>
            </div>
          </div>

          {dynFocus === 'comp' ? (
            <Panel
              title="M32 Channel Compressor & Time-Domain Ballistics Simulator"
              subtitle="Watch how Attack lets drum/consonant transients punch through and Release recovers before the next note"
              accent="amber"
              screws
              actions={<Badge tone="amber">Peak Gain Reduction: −{maxGr.toFixed(1)} dB</Badge>}
            >
              <div className="grid gap-6 lg:grid-cols-[270px_1fr]">
                <DynamicsCurve
                  kind="comp"
                  threshold={comp.threshold}
                  ratio={comp.ratio}
                  knee={comp.knee}
                  makeup={comp.makeup}
                />

                <div className="space-y-4">
                  {/* Time-domain SVG */}
                  <div className="rounded-xl border border-line/70 bg-[#04070d] p-3">
                    <div className="mb-1.5 flex flex-wrap justify-between font-mono text-[11px]">
                      <span className="text-slate-400">Grey = Dry Input · Amber = Compressed Output · Red Top = Gain Reduction</span>
                      <span className="text-amber">GR max −{maxGr.toFixed(1)} dB</span>
                    </div>
                    <svg viewBox="0 0 700 180" className="w-full" role="img" aria-label="Compressor time domain envelope">
                      <path
                        d={compSim
                          .map((p, i) => `${i === 0 ? 'M' : 'L'}${(i / compSim.length) * 700} ${170 - ((p.inputDb + 75) / 80) * 150}`)
                          .join(' ')}
                        fill="none"
                        stroke="#475569"
                        strokeWidth={1.6}
                      />
                      <path
                        d={compSim
                          .map((p, i) => `${i === 0 ? 'M' : 'L'}${(i / compSim.length) * 700} ${170 - ((p.outputDb + 75) / 80) * 150}`)
                          .join(' ')}
                        fill="none"
                        stroke="#f59e0b"
                        strokeWidth={2.3}
                      />
                      <path
                        d={compSim
                          .map((p, i) => `${i === 0 ? 'M' : 'L'}${(i / compSim.length) * 700} ${8 + p.grDb * 3.5}`)
                          .join(' ')}
                        fill="none"
                        stroke="#ef4444"
                        strokeWidth={2}
                      />
                    </svg>
                  </div>

                  {/* 6 Compressor Hardware Knobs */}
                  <div className="panel-inset grid grid-cols-3 gap-4 p-4 sm:grid-cols-6">
                    <Knob
                      label="Threshold"
                      value={comp.threshold}
                      min={-60}
                      max={0}
                      color="amber"
                      format={(v) => `${v} dB`}
                      onChange={(threshold) => setComp((c) => ({ ...c, threshold }))}
                    />
                    <Knob
                      label="Ratio"
                      value={comp.ratio}
                      min={1.1}
                      max={20}
                      step={0.1}
                      color="amber"
                      format={(v) => `${v.toFixed(1)}:1`}
                      onChange={(ratio) => setComp((c) => ({ ...c, ratio }))}
                    />
                    <Knob
                      label="Attack"
                      value={comp.attack}
                      min={0}
                      max={120}
                      step={1}
                      color="accent"
                      format={formatMs}
                      onChange={(attack) => setComp((c) => ({ ...c, attack }))}
                    />
                    <Knob
                      label="Release"
                      value={comp.release}
                      min={5}
                      max={1500}
                      step={5}
                      log
                      color="accent"
                      format={formatMs}
                      onChange={(release) => setComp((c) => ({ ...c, release }))}
                    />
                    <Knob
                      label="Knee"
                      value={comp.knee}
                      min={0}
                      max={5}
                      step={1}
                      color="violet"
                      format={(v) => (v === 0 ? 'Hard 0' : `Soft ${v}`)}
                      onChange={(knee) => setComp((c) => ({ ...c, knee }))}
                    />
                    <Knob
                      label="Makeup"
                      value={comp.makeup}
                      min={0}
                      max={24}
                      step={0.5}
                      color="led"
                      format={(v) => `+${v.toFixed(1)} dB`}
                      onChange={(makeup) => setComp((c) => ({ ...c, makeup }))}
                    />
                  </div>
                </div>
              </div>
            </Panel>
          ) : (
            <Panel
              title="M32 Channel Gate / Expander Simulator"
              subtitle="Tune Threshold, Range, Hold & Release so drum hits ring naturally while idle stage bleed drops away"
              accent="led"
              screws
            >
              <div className="grid gap-6 lg:grid-cols-[270px_1fr]">
                <DynamicsCurve
                  kind="gate"
                  threshold={gate.threshold}
                  range={gate.range}
                  gateMode={gate.mode}
                />

                <div className="space-y-4">
                  <div className="rounded-xl border border-line/70 bg-[#04070d] p-3">
                    <div className="mb-1.5 flex justify-between font-mono text-[11px] text-slate-400">
                      <span>Grey = Raw Input + Bleed · Green = Gated Output</span>
                      <span className="text-led">Mode: {gate.mode}</span>
                    </div>
                    <svg viewBox="0 0 700 180" className="w-full" role="img" aria-label="Gate time domain envelope">
                      <path
                        d={gateSim
                          .map((p, i) => `${i === 0 ? 'M' : 'L'}${(i / gateSim.length) * 700} ${170 - ((p.inputDb + 75) / 80) * 150}`)
                          .join(' ')}
                        fill="none"
                        stroke="#475569"
                        strokeWidth={1.6}
                      />
                      <path
                        d={gateSim
                          .map((p, i) => `${i === 0 ? 'M' : 'L'}${(i / gateSim.length) * 700} ${170 - ((Math.max(-75, p.outputDb) + 75) / 80) * 150}`)
                          .join(' ')}
                        fill="none"
                        stroke="#22c55e"
                        strokeWidth={2.3}
                      />
                    </svg>
                  </div>

                  <div className="panel-inset grid grid-cols-2 gap-4 p-4 sm:grid-cols-6">
                    <div>
                      <span className="label-caps block">Mode</span>
                      <Select
                        value={gate.mode}
                        onChange={(e) => setGate((g) => ({ ...g, mode: e.target.value as GateMode }))}
                        className="mt-2"
                      >
                        {(['GATE', 'EXP2', 'EXP3', 'EXP4', 'DUCK'] as GateMode[]).map((m) => (
                          <option key={m} value={m}>
                            {m}
                          </option>
                        ))}
                      </Select>
                    </div>
                    <Knob
                      label="Threshold"
                      value={gate.threshold}
                      min={-80}
                      max={0}
                      color="led"
                      format={(v) => `${v} dB`}
                      onChange={(threshold) => setGate((g) => ({ ...g, threshold }))}
                    />
                    <Knob
                      label="Range"
                      value={gate.range}
                      min={3}
                      max={60}
                      color="amber"
                      format={(v) => `${v} dB`}
                      onChange={(range) => setGate((g) => ({ ...g, range }))}
                    />
                    <Knob
                      label="Attack"
                      value={gate.attack}
                      min={0}
                      max={120}
                      step={0.5}
                      color="accent"
                      format={formatMs}
                      onChange={(attack) => setGate((g) => ({ ...g, attack }))}
                    />
                    <Knob
                      label="Hold"
                      value={gate.hold}
                      min={1}
                      max={1000}
                      log
                      color="violet"
                      format={formatMs}
                      onChange={(hold) => setGate((g) => ({ ...g, hold }))}
                    />
                    <Knob
                      label="Release"
                      value={gate.release}
                      min={5}
                      max={2000}
                      log
                      color="accent"
                      format={formatMs}
                      onChange={(release) => setGate((g) => ({ ...g, release }))}
                    />
                  </div>
                </div>
              </div>
            </Panel>
          )}
        </div>
      )}

      {/* TAB 3: CONCEPTS */}
      {tab === 'concepts' && (
        <div className="mt-5 space-y-4">
          <Tabs<'All' | EqConceptGroup>
            layoutId="eq-concept-groups"
            value={conceptGroup}
            onChange={setConceptGroup}
            tabs={[
              { value: 'All', label: 'All 15 Concepts' },
              { value: 'EQ Bands & Filters', label: 'EQ Bands & Filters' },
              { value: 'EQ Parameters', label: 'Freq, Gain & Q' },
              { value: 'Compression', label: 'Compression' },
              { value: 'Noise Gates', label: 'Noise Gates' },
            ]}
          />

          <div className="grid gap-5 lg:grid-cols-2">
            {EQ_CONCEPTS.filter((c) => (conceptGroup === 'All' ? true : c.group === conceptGroup)).map((c) => (
              <Panel
                key={c.id}
                title={c.title}
                subtitle={c.summary}
                accent="accent"
                actions={
                  <Button
                    size="xs"
                    variant="outline"
                    onClick={() => {
                      if (c.demo.eqPreset) {
                        setHpfOn(c.demo.eqPreset.hpfOn);
                        setHpfFreq(c.demo.eqPreset.hpfFreq);
                        setBands([...c.demo.eqPreset.bands] as [EqBand, EqBand, EqBand, EqBand]);
                        setSelectedBand(c.demo.eqPreset.selectedBand);
                      }
                      if (c.demo.dynamicsFocus) setDynFocus(c.demo.dynamicsFocus);
                      setTab(c.demo.tab);
                    }}
                  >
                    {c.demo.label}
                  </Button>
                }
              >
                <div className="space-y-2.5 text-xs leading-relaxed text-muted">
                  <p>
                    <strong className="text-fg">What it is:</strong> {c.whatItIs}
                  </p>
                  <p>
                    <strong className="text-accent">What it sounds like:</strong> {c.whatItSoundsLike}
                  </p>
                  <p>
                    <strong className="text-led">Typical live starting points:</strong> {c.typicalLiveSettings}
                  </p>
                  <p className="rounded-lg border border-danger/30 bg-danger/5 p-2.5 text-fg">
                    <strong className="text-danger">Mistake to avoid:</strong> {c.mistakeToAvoid}
                  </p>
                </div>
              </Panel>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: INSTRUMENT EXAMPLES */}
      {tab === 'examples' && (
        <div className="mt-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Tabs<'All' | InstrumentExampleCategory>
              layoutId="eq-inst-cats"
              value={instCategory}
              onChange={setInstCategory}
              tabs={[
                { value: 'All', label: 'All 10 Sources' },
                { value: 'Vocals', label: 'Vocals' },
                { value: 'Guitars & Bass', label: 'Guitars & Bass' },
                { value: 'Keys', label: 'Keyboard' },
                { value: 'Drums', label: 'Drum Kit' },
              ]}
            />
            <Badge tone="amber">Starting Points Only — Cut Mud First & Adjust By Ear</Badge>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {INSTRUMENT_EQ_EXAMPLES.filter((e) => (instCategory === 'All' ? true : e.category === instCategory)).map(
              (ex) => (
                <Panel
                  key={ex.id}
                  title={ex.instrument}
                  subtitle={ex.summary}
                  accent="amber"
                  screws
                  actions={
                    <div className="flex gap-1.5">
                      <Button
                        size="xs"
                        variant="primary"
                        icon={<Sliders className="h-3.5 w-3.5" />}
                        onClick={() => {
                          setHpfOn(ex.hpf.on);
                          setHpfFreq(ex.hpf.freq);
                          setBands([{ ...ex.bands[0] }, { ...ex.bands[1] }, { ...ex.bands[2] }, { ...ex.bands[3] }]);
                          if (ex.comp) setComp({ ...ex.comp.settings });
                          if (ex.gate) setGate({ ...ex.gate.settings });
                          setTab('lab');
                          toast.success(`Loaded ${ex.instrument} into EQ Lab`);
                        }}
                      >
                        Load EQ Lab
                      </Button>
                      {(ex.comp || ex.gate) && (
                        <Button
                          size="xs"
                          variant="secondary"
                          onClick={() => {
                            if (ex.comp) {
                              setComp({ ...ex.comp.settings });
                              setDynFocus('comp');
                            } else if (ex.gate) {
                              setGate({ ...ex.gate.settings });
                              setDynFocus('gate');
                            }
                            setTab('dynamics');
                            toast.success(`Loaded ${ex.instrument} into Dynamics Lab`);
                          }}
                        >
                          Dynamics
                        </Button>
                      )}
                    </div>
                  }
                >
                  <EqCurve bands={ex.bands} eqOn hpfOn={ex.hpf.on} hpfFreq={ex.hpf.freq} height={120} compact />

                  <div className="mt-4 space-y-2 text-xs">
                    <div className="rounded-lg border border-danger/30 bg-danger/5 px-3 py-2">
                      <strong className="text-danger">
                        HPF {ex.hpf.on ? `${ex.hpf.freq} Hz` : 'Off'}:
                      </strong>{' '}
                      <span className="text-muted">{ex.hpf.reason}</span>
                    </div>

                    {ex.bands.map((b, bi) => (
                      <div key={bi} className="rounded-lg border border-line/60 bg-surface-2/60 px-3 py-2">
                        <span className="font-mono font-bold" style={{ color: BAND_COLORS[bi] }}>
                          B{bi + 1} ({b.type} {formatHz(b.freq)}, {formatDb(b.gain)}, Q {b.q}):
                        </span>{' '}
                        <span className="text-muted">{ex.bandReasons[bi]}</span>
                      </div>
                    ))}

                    {ex.comp && (
                      <div className="rounded-lg border border-amber/30 bg-amber/5 px-3 py-2">
                        <strong className="text-amber">
                          Compressor ({ex.comp.settings.ratio}:1, Thr {ex.comp.settings.threshold} dB, Att{' '}
                          {ex.comp.settings.attack} ms, Rel {ex.comp.settings.release} ms):
                        </strong>{' '}
                        <span className="text-muted">{ex.comp.reason}</span>
                      </div>
                    )}

                    {ex.gate && (
                      <div className="rounded-lg border border-led/30 bg-led/5 px-3 py-2">
                        <strong className="text-led">
                          Gate ({ex.gate.settings.mode}, Thr {ex.gate.settings.threshold} dB, Range{' '}
                          {ex.gate.settings.range} dB):
                        </strong>{' '}
                        <span className="text-muted">{ex.gate.reason}</span>
                      </div>
                    )}

                    <div className="pt-1">
                      <p className="label-caps mb-1">Stage Mic & Placement Tips</p>
                      <ul className="space-y-1 text-muted">
                        {ex.micTips.map((tip, ti) => (
                          <li key={ti} className="flex items-start gap-1.5">
                            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
                            <span>{tip}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </Panel>
              ),
            )}
          </div>
        </div>
      )}
    </Page>
  );
}
