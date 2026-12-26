import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Copy,
  FolderOpen,
  Info,
  RotateCcw,
  ShieldAlert,
  SlidersHorizontal,
  VolumeX,
  Zap,
} from 'lucide-react';
import { DynamicsCurve } from '@/components/audio/DynamicsCurve';
import { BAND_COLORS, EqCurve } from '@/components/audio/EqCurve';
import {
  Badge,
  Button,
  Checkbox,
  Fader,
  Field,
  Input,
  Knob,
  Led,
  Modal,
  Select,
  Textarea,
  Toggle,
} from '@/components/ui';
import { describeFrequency } from '@/lib/audio/eq';
import { defaultEq } from '@/lib/defaults';
import type {
  ChannelPreset,
  ConsoleConfig,
  EqBand,
  EqBandType,
  GateMode,
  M32Channel,
} from '@/lib/types';
import { cn, formatDb, formatHz, formatMs } from '@/lib/utils';
import { SCRIBBLE_COLOR_LIST, SCRIBBLE_STYLES } from '../m32Data';
import {
  allowedEqBandTypes,
  DEFAULT_COPY_OPTIONS,
  formatInputSource,
  formatPan,
  INPUT_SOURCE_FAMILIES,
  parseInputSource,
  sanitizeEqBandForSlot,
  toggleGroupAssignment,
  type CopyChannelOptions,
  type InputSourceFamily,
} from '../m32Helpers';

export interface ChannelEditorModalProps {
  open: boolean;
  channel: M32Channel | null;
  config: ConsoleConfig;
  presets: ChannelPreset[];
  onClose: () => void;
  onSelectChannel: (chNum: number) => void;
  onUpdateChannel: (chNum: number, patch: Partial<M32Channel>) => void;
  onCopyToChannels: (sourceCh: number, targetChs: number[], opts: CopyChannelOptions) => void;
  onResetChannel: (chNum: number) => void;
  onSavePreset: (ch: M32Channel, meta: { name: string; category: string; description: string }) => void;
  onApplyPreset: (chNum: number, preset: ChannelPreset, preservePatchAndIdentity: boolean) => void;
}

const BAND_NAMES = ['Band 1 · Low', 'Band 2 · Low-Mid', 'Band 3 · High-Mid', 'Band 4 · High'] as const;
const GATE_MODES: GateMode[] = ['GATE', 'EXP2', 'EXP3', 'EXP4', 'DUCK'];
const PRESET_CATEGORIES = ['Vocal', 'Drums', 'Bass', 'Guitar', 'Keys', 'Speech', 'Playback', 'General'];

export function ChannelEditorModal({
  open,
  channel,
  config,
  presets,
  onClose,
  onSelectChannel,
  onUpdateChannel,
  onCopyToChannels,
  onResetChannel,
  onSavePreset,
  onApplyPreset,
}: ChannelEditorModalProps) {
  const [selectedBand, setSelectedBand] = useState<number>(0);

  // Sub-modals: Copy, Save Preset, Load Preset
  const [copyOpen, setCopyOpen] = useState(false);
  const [copyTargets, setCopyTargets] = useState<number[]>([]);
  const [copyOpts, setCopyOpts] = useState<Required<CopyChannelOptions>>(DEFAULT_COPY_OPTIONS);

  const [savePresetOpen, setSavePresetOpen] = useState(false);
  const [presetName, setPresetName] = useState('');
  const [presetCategory, setPresetCategory] = useState('Vocal');
  const [presetDesc, setPresetDesc] = useState('');

  const [loadPresetOpen, setLoadPresetOpen] = useState(false);
  const [preservePatch, setPreservePatch] = useState(true);
  const [presetFilterCat, setPresetFilterCat] = useState('All');

  useEffect(() => {
    if (channel) {
      setCopyTargets([]);
    }
  }, [channel?.ch]);

  if (!channel) return null;

  const ch = channel;
  const patch = (p: Partial<M32Channel>) => onUpdateChannel(ch.ch, p);
  const parsedSource = parseInputSource(ch.source);
  const scribble = SCRIBBLE_STYLES[ch.color] ?? SCRIBBLE_STYLES.off;

  const updateBand = (index: number, bandPatch: Partial<EqBand>) => {
    const nextBands = ch.eq.bands.map((b, i) =>
      i === index ? sanitizeEqBandForSlot({ ...b, ...bandPatch }, i) : b,
    ) as M32Channel['eq']['bands'];
    patch({ eq: { ...ch.eq, bands: nextBands } });
  };

  const handleOpenSavePreset = () => {
    setPresetName(ch.name && !/^Ch\s*\d+$/i.test(ch.name) ? `${ch.name} Strip` : `Channel ${ch.ch} Preset`);
    setPresetDesc('');
    setSavePresetOpen(true);
  };

  const filteredPresets = presets.filter(
    (p) => presetFilterCat === 'All' || p.category.toLowerCase() === presetFilterCat.toLowerCase(),
  );

  const prevCh = ch.ch > 1 ? ch.ch - 1 : 32;
  const nextCh = ch.ch < 32 ? ch.ch + 1 : 1;

  return (
    <>
      <Modal
        open={open}
        onClose={onClose}
        size="xl"
        title={
          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center rounded-lg border border-line bg-surface-2 p-0.5">
              <button
                type="button"
                onClick={() => onSelectChannel(prevCh)}
                className="rounded p-1.5 text-muted hover:bg-surface-3 hover:text-fg"
                title={`Previous channel (Ch ${prevCh})`}
                aria-label="Previous channel"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="px-2.5 font-lcd text-sm font-bold text-accent">
                CH {String(ch.ch).padStart(2, '0')}
              </span>
              <button
                type="button"
                onClick={() => onSelectChannel(nextCh)}
                className="rounded p-1.5 text-muted hover:bg-surface-3 hover:text-fg"
                title={`Next channel (Ch ${nextCh})`}
                aria-label="Next channel"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <div className={cn('rounded-md border px-3 py-1 font-lcd text-sm font-bold', scribble.lcdClass)}>
              {ch.name || `Ch ${String(ch.ch).padStart(2, '0')}`}
            </div>

            <Badge tone="neutral">{ch.source || 'Off'}</Badge>
            {ch.phantom && <Badge tone="danger" dot>+48V ON</Badge>}
            {ch.mute && <Badge tone="danger">MUTED</Badge>}
          </div>
        }
        description="Starting-point strip workbench — dial settings by ear during line check & soundcheck."
        footer={
          <div className="flex w-full flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                icon={<Copy className="h-3.5 w-3.5" />}
                onClick={() => setCopyOpen(true)}
              >
                Copy to Channel(s)…
              </Button>
              <Button
                variant="secondary"
                size="sm"
                icon={<FolderOpen className="h-3.5 w-3.5" />}
                onClick={() => setLoadPresetOpen(true)}
              >
                Load Preset
              </Button>
              <Button
                variant="secondary"
                size="sm"
                icon={<Bookmark className="h-3.5 w-3.5" />}
                onClick={handleOpenSavePreset}
              >
                Save as Preset
              </Button>
              <Button
                variant="danger"
                size="sm"
                icon={<RotateCcw className="h-3.5 w-3.5" />}
                onClick={() => onResetChannel(ch.ch)}
              >
                Reset Strip
              </Button>
            </div>
            <Button variant="primary" size="sm" onClick={onClose}>
              Done
            </Button>
          </div>
        }
      >
        <div className="space-y-6">
          {/* 1. Scribble Strip Identity & Physical Input Source */}
          <div className="panel-inset p-4">
            <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
              <div>
                <h3 className="font-display text-base font-bold text-fg">
                  1. Scribble Strip &amp; Input Routing
                </h3>
                <p className="text-xs text-muted">
                  <strong>Why:</strong> Clear color-coded scribble labels prevent wrong-fader grabs in a dark booth; physical source selects which mic preamp feeds this processing channel.
                </p>
              </div>
              <div className={cn('min-w-[140px] rounded-md border px-3 py-1.5 text-center', scribble.lcdClass)}>
                <div className="font-lcd text-xs font-bold">{ch.name || `Ch ${ch.ch}`}</div>
                <div className="font-mono text-[10px] opacity-75">{ch.source || 'Off'}</div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <Field label="Channel Name (LCD)" hint="Max 12 chars fits M32 hardware LCD best (up to 32 stored)">
                <Input
                  value={ch.name}
                  maxLength={32}
                  onChange={(e) => patch({ name: e.target.value })}
                  placeholder={`Ch ${String(ch.ch).padStart(2, '0')}`}
                />
              </Field>

              <Field label="Scribble Strip Colour">
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {SCRIBBLE_COLOR_LIST.map((col) => {
                    const st = SCRIBBLE_STYLES[col];
                    const active = ch.color === col;
                    return (
                      <button
                        key={col}
                        type="button"
                        onClick={() => patch({ color: col })}
                        title={st.label}
                        aria-label={`Scribble colour ${st.label}`}
                        className={cn(
                          'h-7 w-7 rounded-lg border-2 transition',
                          st.swatchClass,
                          active ? 'scale-110 ring-2 ring-accent ring-offset-2 ring-offset-surface' : 'opacity-70 hover:opacity-100',
                        )}
                      />
                    );
                  })}
                </div>
              </Field>

              <Field label="Physical Input Source">
                <div className="flex gap-2">
                  <Select
                    aria-label="Input source family"
                    value={parsedSource.family === 'Custom' ? 'Custom' : parsedSource.family}
                    onChange={(e) => {
                      const fam = e.target.value as InputSourceFamily;
                      if (fam === 'Custom') return;
                      patch({ source: formatInputSource(fam, Math.min(ch.ch, 32)) });
                    }}
                    className="flex-1"
                  >
                    {INPUT_SOURCE_FAMILIES.map((f) => (
                      <option key={f.family} value={f.family}>
                        {f.label}
                      </option>
                    ))}
                    {parsedSource.family === 'Custom' && <option value="Custom">Custom ({ch.source})</option>}
                  </Select>

                  {parsedSource.family !== 'Off' && parsedSource.family !== 'Custom' && (
                    <Select
                      aria-label="Input source number"
                      value={String(parsedSource.index)}
                      onChange={(e) =>
                        patch({
                          source: formatInputSource(
                            parsedSource.family as Exclude<InputSourceFamily, 'Custom'>,
                            Number(e.target.value),
                          ),
                        })
                      }
                      className="w-24 font-mono"
                    >
                      {Array.from({
                        length: INPUT_SOURCE_FAMILIES.find((f) => f.family === parsedSource.family)?.count ?? 32,
                      }).map((_, i) => (
                        <option key={i + 1} value={i + 1}>
                          #{i + 1}
                        </option>
                      ))}
                    </Select>
                  )}
                </div>
              </Field>
            </div>
          </div>

          {/* 2. Preamp Gain, +48V Phantom Power, Polarity & HPF */}
          <div className="panel-inset p-4">
            <div className="mb-3">
              <h3 className="font-display text-base font-bold text-fg">
                2. Midas PRO Preamp, +48V Phantom, Polarity &amp; High-Pass Filter
              </h3>
              <p className="text-xs text-muted">
                <strong>Why:</strong> Gain staging sets signal-to-noise ratio before digital processing (aim for peaks around −18 to −12 dBFS). HPF strips rumble and plosives before they trigger your gate or compressor.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
              {/* Knobs & switches */}
              <div className="flex flex-wrap items-center justify-around gap-4 rounded-xl border border-line/60 bg-surface/60 p-4 lg:col-span-7">
                <Knob
                  label="Preamp Gain"
                  value={ch.gainDb}
                  min={-12}
                  max={60}
                  step={0.5}
                  color="amber"
                  size={64}
                  format={(v) => `${v > 0 ? '+' : ''}${v.toFixed(1)} dB`}
                  onChange={(gainDb) => patch({ gainDb })}
                />

                <div className="flex flex-col items-center gap-2">
                  <Toggle
                    checked={ch.phantom}
                    onChange={(phantom) => patch({ phantom })}
                    color="danger"
                    label={<span className="font-mono text-xs font-bold">+48V</span>}
                  />
                  <span className="text-[10px] text-subtle">Phantom Power</span>
                </div>

                <div className="flex flex-col items-center gap-2">
                  <Toggle
                    checked={ch.polarity}
                    onChange={(polarity) => patch({ polarity })}
                    color="amber"
                    label={<span className="font-mono text-xs font-bold">Ø 180°</span>}
                  />
                  <span className="text-[10px] text-subtle">Polarity Invert</span>
                </div>

                <div className="flex items-center gap-3 border-l border-line/60 pl-4">
                  <div className="flex flex-col items-center gap-2">
                    <Toggle
                      checked={ch.hpfOn}
                      onChange={(hpfOn) => patch({ hpfOn })}
                      color="accent"
                      label={<span className="font-mono text-xs font-bold">LCut</span>}
                    />
                    <span className="text-[10px] text-subtle">HPF 24dB/oct</span>
                  </div>
                  <Knob
                    label="HPF Freq"
                    value={ch.hpfFreq}
                    min={20}
                    max={400}
                    step={1}
                    log
                    disabled={!ch.hpfOn}
                    color="accent"
                    size={60}
                    format={(v) => formatHz(v)}
                    onChange={(hpfFreq) => patch({ hpfFreq })}
                  />
                </div>
              </div>

              {/* Contextual +48V Phantom Reminder + Gain Notes */}
              <div className="space-y-3 lg:col-span-5">
                <div
                  className={cn(
                    'rounded-xl border p-3 text-xs leading-relaxed transition',
                    ch.phantom
                      ? 'border-danger/50 bg-danger/10 text-fg'
                      : 'border-amber/35 bg-amber/5 text-muted',
                  )}
                >
                  <div className="mb-1 flex items-center gap-1.5 font-semibold text-fg">
                    {ch.phantom ? (
                      <ShieldAlert className="h-4 w-4 shrink-0 text-danger" />
                    ) : (
                      <AlertTriangle className="h-4 w-4 shrink-0 text-amber" />
                    )}
                    <span>
                      +48V Phantom Power Reminder {ch.phantom ? '(ACTIVE)' : ''}
                    </span>
                  </div>
                  <ul className="list-disc space-y-0.5 pl-4 text-[11px]">
                    <li>
                      <strong>Required for:</strong> Condenser mics (overheads, choir, Beta 87A) &amp; active DI boxes (J48, AR-133, DI800).
                    </li>
                    <li>
                      <strong>Mute first:</strong> Always <strong>MUTE the channel</strong> (and verify stage patching) before toggling +48V to prevent loud PA pops.
                    </li>
                    <li>
                      <strong>Caution:</strong> Keep OFF for vintage/passive ribbon mics, unbalanced 3.5mm laptop/phone adapters, and amp modellers unless transformer-isolated.
                    </li>
                  </ul>
                </div>

                <Field label="Gain Staging Notes">
                  <Input
                    value={ch.gainNotes}
                    maxLength={500}
                    onChange={(e) => patch({ gainNotes: e.target.value })}
                    placeholder="e.g. SM58 – peaks at -12 dBFS on chorus; pad OFF"
                  />
                </Field>
              </div>
            </div>
          </div>

          {/* 3. 4-Band Parametric EQ */}
          <div className="panel-inset p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="flex items-center gap-2 font-display text-base font-bold text-fg">
                  3. 4-Band Parametric Equalizer (±15 dB, Q 10–0.3)
                  <Led on={ch.eq.on} color="accent" />
                </h3>
                <p className="text-xs text-muted">
                  <strong>Why:</strong> Cut boxy/muddy resonances narrow (higher Q) to create clarity; apply gentle musical boosts broad (lower Q). Drag handles on the graph (scroll wheel = Q).
                </p>
              </div>
              <div className="flex items-center gap-3">
                <Toggle
                  checked={ch.eq.on}
                  onChange={(on) => patch({ eq: { ...ch.eq, on } })}
                  label="EQ Active"
                  color="accent"
                  size="sm"
                />
                <Button
                  variant="ghost"
                  size="xs"
                  icon={<RotateCcw className="h-3 w-3" />}
                  onClick={() => patch({ eq: { ...defaultEq(), on: ch.eq.on } })}
                >
                  Flatten EQ
                </Button>
              </div>
            </div>

            <EqCurve
              bands={ch.eq.bands}
              eqOn={ch.eq.on}
              hpfOn={ch.hpfOn}
              hpfFreq={ch.hpfFreq}
              interactive
              height={230}
              selectedBand={selectedBand}
              onSelectBand={setSelectedBand}
              onBandChange={updateBand}
            />

            {ch.eq.bands[selectedBand] && (
              <div className="mt-2 flex items-center gap-2 text-xs text-muted">
                <Info className="h-3.5 w-3.5 shrink-0 text-accent" />
                <span>
                  <strong className="text-fg">{BAND_NAMES[selectedBand]}</strong> ({formatHz(ch.eq.bands[selectedBand].freq)}):{' '}
                  {describeFrequency(ch.eq.bands[selectedBand].freq)}
                </span>
              </div>
            )}

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {ch.eq.bands.map((band, idx) => {
                const allowedTypes = allowedEqBandTypes(idx);
                const isCut = band.type === 'LCut' || band.type === 'HCut';
                const colorHex = BAND_COLORS[idx];
                const selected = selectedBand === idx;

                return (
                  <div
                    key={idx}
                    onClick={() => setSelectedBand(idx)}
                    className={cn(
                      'rounded-xl border p-3 transition',
                      selected ? 'border-accent/60 bg-surface shadow-glow' : 'border-line/60 bg-surface/50',
                      !ch.eq.on && 'opacity-60',
                    )}
                  >
                    <div className="mb-2.5 flex items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5 font-display text-sm font-bold" style={{ color: colorHex }}>
                        <span className="h-2.5 w-2.5 rounded-full" style={{ background: colorHex }} />
                        {BAND_NAMES[idx]}
                      </span>
                      <Select
                        aria-label={`${BAND_NAMES[idx]} filter type`}
                        value={band.type}
                        onChange={(e) => updateBand(idx, { type: e.target.value as EqBandType })}
                        className="h-7 w-24 px-2 py-0 text-xs font-mono"
                      >
                        {allowedTypes.map((t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ))}
                      </Select>
                    </div>

                    <div className="flex items-center justify-around gap-2 pt-1">
                      <Knob
                        label="Freq"
                        value={band.freq}
                        min={20}
                        max={20000}
                        step={1}
                        log
                        size={48}
                        color="accent"
                        format={(v) => formatHz(v)}
                        onChange={(freq) => updateBand(idx, { freq })}
                      />
                      <Knob
                        label="Gain"
                        value={band.gain}
                        min={-15}
                        max={15}
                        step={0.25}
                        bipolar
                        disabled={isCut}
                        size={48}
                        color="amber"
                        format={(v) => (isCut ? 'Cut' : `${v > 0 ? '+' : ''}${v.toFixed(1)} dB`)}
                        onChange={(gain) => updateBand(idx, { gain })}
                      />
                      <Knob
                        label="Q"
                        value={band.q}
                        min={0.3}
                        max={10}
                        step={0.05}
                        log
                        disabled={isCut}
                        size={48}
                        color="violet"
                        format={(v) => v.toFixed(2)}
                        onChange={(q) => updateBand(idx, { q })}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 4. Gate & 5. Compressor side-by-side */}
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            {/* Gate / Expander */}
            <div className="panel-inset p-4">
              <div className="mb-3 flex items-start justify-between gap-2">
                <div>
                  <h3 className="flex items-center gap-2 font-display text-base font-bold text-fg">
                    4. Noise Gate / Expander
                    <Led on={ch.gate.on} color="led" />
                  </h3>
                  <p className="text-xs text-muted">
                    <strong>Why:</strong> Tames drum/amp stage bleed between hits. Use <code>EXP2/EXP3</code> for smoother, natural decay instead of choppy hard gating.
                  </p>
                </div>
                <Toggle
                  checked={ch.gate.on}
                  onChange={(on) => patch({ gate: { ...ch.gate, on } })}
                  color="led"
                  size="sm"
                  label="On"
                />
              </div>

              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <DynamicsCurve
                  kind="gate"
                  threshold={ch.gate.threshold}
                  range={ch.gate.range}
                  gateMode={ch.gate.mode}
                  size={170}
                  className="mx-auto shrink-0 sm:mx-0"
                />

                <div className="flex-1 space-y-3">
                  <Field label="Gate / Ducker Mode">
                    <div className="flex flex-wrap gap-1">
                      {GATE_MODES.map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => patch({ gate: { ...ch.gate, mode: m } })}
                          className={cn(
                            'rounded-md border px-2 py-1 font-mono text-xs font-semibold transition',
                            ch.gate.mode === m
                              ? 'border-led/60 bg-led/15 text-led'
                              : 'border-line bg-surface-2 text-subtle hover:text-fg',
                          )}
                        >
                          {m}
                        </button>
                      ))}
                    </div>
                  </Field>

                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                    <Knob
                      label="Thresh"
                      value={ch.gate.threshold}
                      min={-80}
                      max={0}
                      step={0.5}
                      size={46}
                      color="led"
                      format={(v) => `${v} dB`}
                      onChange={(threshold) => patch({ gate: { ...ch.gate, threshold } })}
                    />
                    <Knob
                      label="Range"
                      value={ch.gate.range}
                      min={3}
                      max={60}
                      step={1}
                      size={46}
                      color="led"
                      format={(v) => `${v} dB`}
                      onChange={(range) => patch({ gate: { ...ch.gate, range } })}
                    />
                    <Knob
                      label="Attack"
                      value={ch.gate.attack}
                      min={0}
                      max={120}
                      step={0.5}
                      size={46}
                      color="accent"
                      format={(v) => `${v} ms`}
                      onChange={(attack) => patch({ gate: { ...ch.gate, attack } })}
                    />
                    <Knob
                      label="Hold"
                      value={ch.gate.hold}
                      min={0.02}
                      max={2000}
                      step={0.02}
                      log
                      size={46}
                      color="accent"
                      format={(v) => formatMs(v)}
                      onChange={(hold) => patch({ gate: { ...ch.gate, hold } })}
                    />
                    <Knob
                      label="Release"
                      value={ch.gate.release}
                      min={5}
                      max={4000}
                      step={1}
                      log
                      size={46}
                      color="accent"
                      format={(v) => formatMs(v)}
                      onChange={(release) => patch({ gate: { ...ch.gate, release } })}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Compressor */}
            <div className="panel-inset p-4">
              <div className="mb-3 flex items-start justify-between gap-2">
                <div>
                  <h3 className="flex items-center gap-2 font-display text-base font-bold text-fg">
                    5. Compressor / Dynamics
                    <Led on={ch.comp.on} color="amber" />
                  </h3>
                  <p className="text-xs text-muted">
                    <strong>Why:</strong> Evens out loud peaks so vocals, bass, and acoustic instruments sit consistently on top of the mix (aim for 3–6 dB gain reduction on peaks).
                  </p>
                </div>
                <Toggle
                  checked={ch.comp.on}
                  onChange={(on) => patch({ comp: { ...ch.comp, on } })}
                  color="amber"
                  size="sm"
                  label="On"
                />
              </div>

              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <DynamicsCurve
                  kind="comp"
                  threshold={ch.comp.threshold}
                  ratio={ch.comp.mode === 'EXP' ? 1.5 : ch.comp.ratio}
                  knee={ch.comp.knee}
                  makeup={ch.comp.makeup}
                  size={170}
                  className="mx-auto shrink-0 sm:mx-0"
                />

                <div className="flex-1 space-y-3">
                  <Field label="Dynamics Mode">
                    <div className="flex gap-1.5">
                      {(['COMP', 'EXP'] as const).map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => patch({ comp: { ...ch.comp, mode: m } })}
                          className={cn(
                            'rounded-md border px-2.5 py-1 font-mono text-xs font-semibold transition',
                            ch.comp.mode === m
                              ? 'border-amber/60 bg-amber/15 text-amber'
                              : 'border-line bg-surface-2 text-subtle hover:text-fg',
                          )}
                        >
                          {m === 'COMP' ? 'COMP (Compressor)' : 'EXP (Expander)'}
                        </button>
                      ))}
                    </div>
                  </Field>

                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                    <Knob
                      label="Thresh"
                      value={ch.comp.threshold}
                      min={-60}
                      max={0}
                      step={0.5}
                      size={46}
                      color="amber"
                      format={(v) => `${v} dB`}
                      onChange={(threshold) => patch({ comp: { ...ch.comp, threshold } })}
                    />
                    <Knob
                      label="Ratio"
                      value={ch.comp.ratio}
                      min={1.1}
                      max={100}
                      step={0.1}
                      log
                      size={46}
                      color="amber"
                      format={(v) => `${v >= 20 ? Math.round(v) : v.toFixed(1)}:1`}
                      onChange={(ratio) => patch({ comp: { ...ch.comp, ratio } })}
                    />
                    <Knob
                      label="Knee"
                      value={ch.comp.knee}
                      min={0}
                      max={5}
                      step={1}
                      size={46}
                      color="amber"
                      format={(v) => (v === 0 ? 'Hard' : `K${v}`)}
                      onChange={(knee) => patch({ comp: { ...ch.comp, knee } })}
                    />
                    <Knob
                      label="Attack"
                      value={ch.comp.attack}
                      min={0}
                      max={120}
                      step={0.5}
                      size={46}
                      color="accent"
                      format={(v) => `${v} ms`}
                      onChange={(attack) => patch({ comp: { ...ch.comp, attack } })}
                    />
                    <Knob
                      label="Release"
                      value={ch.comp.release}
                      min={5}
                      max={4000}
                      step={1}
                      log
                      size={46}
                      color="accent"
                      format={(v) => formatMs(v)}
                      onChange={(release) => patch({ comp: { ...ch.comp, release } })}
                    />
                    <Knob
                      label="Makeup"
                      value={ch.comp.makeup}
                      min={0}
                      max={24}
                      step={0.5}
                      size={46}
                      color="led"
                      format={(v) => `+${v.toFixed(1)} dB`}
                      onChange={(makeup) => patch({ comp: { ...ch.comp, makeup } })}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 6. Output Stage: Pan, Fader, Mute, DCA 1–8, Mute Groups 1–6, Notes */}
          <div className="panel-inset p-4">
            <div className="mb-3">
              <h3 className="font-display text-base font-bold text-fg">
                6. Fader, Stereo Pan, DCA Groups (1–8), Mute Groups (1–6) &amp; Notes
              </h3>
              <p className="text-xs text-muted">
                <strong>Why:</strong> Keep active lead faders near 0 dB unity where fader resolution is finest; assign channels to DCAs for effortless group mixing and Mute Groups for instant stage transitions.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              {/* Fader + Pan + Mute Hardware Pod */}
              <div className="flex items-center justify-around gap-4 rounded-xl border border-line/60 bg-surface/60 p-4 lg:col-span-4">
                <div className="flex flex-col items-center gap-3">
                  <Knob
                    label="Stereo Pan"
                    value={ch.pan}
                    min={-100}
                    max={100}
                    step={2}
                    bipolar
                    size={58}
                    color="accent"
                    format={(v) => formatPan(v)}
                    onChange={(pan) => patch({ pan })}
                  />
                  <Button variant="ghost" size="xs" onClick={() => patch({ pan: 0 })}>
                    Center
                  </Button>

                  <button
                    type="button"
                    onClick={() => patch({ mute: !ch.mute })}
                    className={cn(
                      'mt-2 flex items-center gap-1.5 rounded-lg border px-4 py-2 font-display text-xs font-bold uppercase tracking-widest transition',
                      ch.mute
                        ? 'border-red-400 bg-danger text-white shadow-[0_0_14px_rgb(var(--danger)/0.85)]'
                        : 'border-line bg-surface-3 text-muted hover:text-fg',
                    )}
                  >
                    <VolumeX className="h-4 w-4" />
                    {ch.mute ? 'Muted' : 'Mute'}
                  </button>
                </div>

                <div className="flex flex-col items-center gap-2">
                  <Fader
                    label="Channel Fader"
                    value={ch.faderDb}
                    height={170}
                    onChange={(faderDb) => patch({ faderDb })}
                  />
                  <div className="flex gap-1">
                    <Button variant="ghost" size="xs" onClick={() => patch({ faderDb: 0 })}>
                      0 dB
                    </Button>
                    <Button variant="ghost" size="xs" onClick={() => patch({ faderDb: -90 })}>
                      −∞
                    </Button>
                  </div>
                </div>
              </div>

              {/* DCA, Mute Groups & Notes */}
              <div className="space-y-4 lg:col-span-8">
                <div>
                  <span className="label-caps mb-1.5 block">DCA Group Assignment (1–8)</span>
                  <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                    {config.dcaNames.map((dName, i) => {
                      const num = i + 1;
                      const active = ch.dca.includes(num);
                      return (
                        <button
                          key={num}
                          type="button"
                          onClick={() => patch({ dca: toggleGroupAssignment(ch.dca, num) })}
                          className={cn(
                            'flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-left text-xs transition',
                            active
                              ? 'border-amber/70 bg-amber/15 font-semibold text-amber shadow-[0_0_10px_rgb(var(--amber)/0.25)]'
                              : 'border-line bg-surface-2 text-muted hover:border-amber/40 hover:text-fg',
                          )}
                        >
                          <Led on={active} color="amber" />
                          <span className="truncate">
                            <strong>DCA {num}</strong> {dName ? `· ${dName}` : ''}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <span className="label-caps mb-1.5 block">Mute Group Assignment (1–6)</span>
                  <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                    {config.muteGroupNames.map((mName, i) => {
                      const num = i + 1;
                      const active = ch.muteGroups.includes(num);
                      return (
                        <button
                          key={num}
                          type="button"
                          onClick={() => patch({ muteGroups: toggleGroupAssignment(ch.muteGroups, num) })}
                          className={cn(
                            'flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-left text-xs transition',
                            active
                              ? 'border-danger/70 bg-danger/15 font-semibold text-danger shadow-[0_0_10px_rgb(var(--danger)/0.25)]'
                              : 'border-line bg-surface-2 text-muted hover:border-danger/40 hover:text-fg',
                          )}
                        >
                          <Led on={active} color="danger" />
                          <span className="truncate">
                            <strong>MG {num}</strong> {mName ? `· ${mName}` : ''}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <Field label="Fader / Mix Ride Notes">
                    <Input
                      value={ch.faderNotes}
                      maxLength={500}
                      onChange={(e) => patch({ faderNotes: e.target.value })}
                      placeholder="e.g. Ride +2 dB during acoustic bridge"
                    />
                  </Field>
                  <Field label="Channel Engineer Notes">
                    <Textarea
                      rows={2}
                      maxLength={2000}
                      value={ch.notes}
                      onChange={(e) => patch({ notes: e.target.value })}
                      placeholder="Mic placement, stand, monitor requests, IEM notes…"
                    />
                  </Field>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Modal>

      {/* Sub-modal: Copy Channel Settings to Other Channel(s) */}
      <Modal
        open={copyOpen}
        onClose={() => setCopyOpen(false)}
        title={`Copy Ch ${String(ch.ch).padStart(2, '0')} (${ch.name}) to Other Channels`}
        description="Choose which processing blocks to copy and select one or more destination channels."
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setCopyOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              icon={<Copy className="h-4 w-4" />}
              disabled={copyTargets.length === 0}
              onClick={() => {
                onCopyToChannels(ch.ch, copyTargets, copyOpts);
                setCopyOpen(false);
              }}
            >
              Copy to {copyTargets.length} Channel{copyTargets.length === 1 ? '' : 's'}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <span className="label-caps mb-2 block">Sections to Copy</span>
            <div className="grid grid-cols-2 gap-2 rounded-xl border border-line bg-surface-2 p-3 sm:grid-cols-4">
              <Checkbox
                checked={copyOpts.preamp}
                onChange={(v) => setCopyOpts((o) => ({ ...o, preamp: v }))}
                label="Preamp / +48V / HPF"
              />
              <Checkbox
                checked={copyOpts.eq}
                onChange={(v) => setCopyOpts((o) => ({ ...o, eq: v }))}
                label="4-Band EQ"
              />
              <Checkbox
                checked={copyOpts.gate}
                onChange={(v) => setCopyOpts((o) => ({ ...o, gate: v }))}
                label="Noise Gate"
              />
              <Checkbox
                checked={copyOpts.comp}
                onChange={(v) => setCopyOpts((o) => ({ ...o, comp: v }))}
                label="Compressor"
              />
              <Checkbox
                checked={copyOpts.faderPan}
                onChange={(v) => setCopyOpts((o) => ({ ...o, faderPan: v }))}
                label="Fader / Pan / Mute"
              />
              <Checkbox
                checked={copyOpts.groups}
                onChange={(v) => setCopyOpts((o) => ({ ...o, groups: v }))}
                label="DCA & Mute Groups"
              />
              <Checkbox
                checked={copyOpts.identity}
                onChange={(v) => setCopyOpts((o) => ({ ...o, identity: v }))}
                label="Name & Colour"
              />
              <Checkbox
                checked={copyOpts.notes}
                onChange={(v) => setCopyOpts((o) => ({ ...o, notes: v }))}
                label="Channel Notes"
              />
            </div>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="label-caps">Destination Channels (1–32)</span>
              <div className="flex gap-2">
                <Button
                  variant="ghost"
                  size="xs"
                  onClick={() =>
                    setCopyTargets(config.channels.filter((c) => c.ch !== ch.ch).map((c) => c.ch))
                  }
                >
                  Select All
                </Button>
                <Button variant="ghost" size="xs" onClick={() => setCopyTargets([])}>
                  Clear
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
              {config.channels.map((target) => {
                const isSelf = target.ch === ch.ch;
                const selected = copyTargets.includes(target.ch);
                return (
                  <button
                    key={target.ch}
                    type="button"
                    disabled={isSelf}
                    onClick={() =>
                      setCopyTargets((curr) =>
                        curr.includes(target.ch)
                          ? curr.filter((n) => n !== target.ch)
                          : [...curr, target.ch].sort((a, b) => a - b),
                      )
                    }
                    className={cn(
                      'flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-left text-xs transition',
                      isSelf && 'cursor-not-allowed opacity-35',
                      selected
                        ? 'border-accent bg-accent/15 font-semibold text-accent'
                        : 'border-line bg-surface-2 text-muted hover:border-accent/40 hover:text-fg',
                    )}
                  >
                    <span className="font-mono font-bold">{String(target.ch).padStart(2, '0')}</span>
                    <span className="truncate">{target.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </Modal>

      {/* Sub-modal: Save Channel as Preset */}
      <Modal
        open={savePresetOpen}
        onClose={() => setSavePresetOpen(false)}
        title={`Save Ch ${String(ch.ch).padStart(2, '0')} as Library Preset`}
        description="Stores EQ, dynamics, HPF, preamp & strip settings in your reusable M32 preset library."
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setSavePresetOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              icon={<Bookmark className="h-4 w-4" />}
              disabled={!presetName.trim()}
              onClick={() => {
                onSavePreset(ch, {
                  name: presetName,
                  category: presetCategory,
                  description: presetDesc,
                });
                setSavePresetOpen(false);
              }}
            >
              Save Preset
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Field label="Preset Name">
            <Input
              value={presetName}
              maxLength={60}
              onChange={(e) => setPresetName(e.target.value)}
              placeholder="e.g. Lead Vocal – Warm & Controlled"
              autoFocus
            />
          </Field>
          <Field label="Category">
            <Select value={presetCategory} onChange={(e) => setPresetCategory(e.target.value)}>
              {PRESET_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Description / Engineering Notes">
            <Textarea
              rows={3}
              maxLength={1000}
              value={presetDesc}
              onChange={(e) => setPresetDesc(e.target.value)}
              placeholder="Describe mic type, HPF, key EQ moves & compression starting point…"
            />
          </Field>
        </div>
      </Modal>

      {/* Sub-modal: Load Preset onto Current Channel */}
      <Modal
        open={loadPresetOpen}
        onClose={() => setLoadPresetOpen(false)}
        title={`Load Library Preset onto Ch ${String(ch.ch).padStart(2, '0')} (${ch.name})`}
        description="Recalls starting-point processing onto this channel. Always fine-tune by ear."
        size="lg"
        footer={
          <Button variant="ghost" onClick={() => setLoadPresetOpen(false)}>
            Close
          </Button>
        }
      >
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface-2 p-3">
            <Checkbox
              checked={preservePatch}
              onChange={setPreservePatch}
              label="Keep current input source, existing channel label/colour & DCA/Mute groups"
            />
            <Select
              aria-label="Filter presets by category"
              value={presetFilterCat}
              onChange={(e) => setPresetFilterCat(e.target.value)}
              className="w-40 text-xs"
            >
              <option value="All">All Categories</option>
              {Array.from(new Set([...PRESET_CATEGORIES, ...presets.map((p) => p.category)])).map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </Select>
          </div>

          {filteredPresets.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted">
              No presets found in this category. Use “Save as Preset” to add your own.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {filteredPresets.map((p) => (
                <div
                  key={p.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-line bg-surface-2/70 p-3.5"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="font-display text-base font-bold text-fg">{p.name}</h4>
                      <Badge tone="accent">{p.category}</Badge>
                    </div>
                    {p.description && <p className="mt-1 text-xs text-muted">{p.description}</p>}
                    <div className="mt-2 flex flex-wrap gap-1.5 text-[10px]">
                      {p.channel.hpfOn && <Badge tone="neutral">HPF {formatHz(p.channel.hpfFreq)}</Badge>}
                      {p.channel.gate.on && <Badge tone="led">Gate {p.channel.gate.mode}</Badge>}
                      {p.channel.comp.on && <Badge tone="amber">Comp {p.channel.comp.ratio}:1</Badge>}
                      {p.channel.phantom && <Badge tone="danger">+48V</Badge>}
                    </div>
                  </div>

                  <EqCurve
                    compact
                    height={72}
                    bands={p.channel.eq.bands}
                    eqOn={p.channel.eq.on}
                    hpfOn={p.channel.hpfOn}
                    hpfFreq={p.channel.hpfFreq}
                  />

                  <Button
                    variant="primary"
                    size="sm"
                    icon={<SlidersHorizontal className="h-3.5 w-3.5" />}
                    onClick={() => {
                      onApplyPreset(ch.ch, p, preservePatch);
                      setLoadPresetOpen(false);
                    }}
                  >
                    Recall onto Ch {String(ch.ch).padStart(2, '0')}
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>
      </Modal>
    </>
  );
}
