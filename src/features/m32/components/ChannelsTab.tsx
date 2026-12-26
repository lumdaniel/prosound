import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Filter, Sliders, VolumeX, Zap } from 'lucide-react';
import { Badge, Button, Fader, Led, LedMeter, SearchInput, Select } from '@/components/ui';
import type { ConsoleConfig, M32Channel } from '@/lib/types';
import { cn, formatDb } from '@/lib/utils';
import { SCRIBBLE_STYLES } from '../m32Data';
import { formatPan } from '../m32Helpers';

type BankSize = 8 | 16 | 32;

export interface ChannelsTabProps {
  config: ConsoleConfig;
  selectedCh: number | null;
  onSelectChannel: (chNum: number) => void;
  onPatchChannel: (chNum: number, patch: Partial<M32Channel>) => void;
}

function hasActiveEq(ch: M32Channel): boolean {
  if (!ch.eq.on) return false;
  return ch.eq.bands.some((b) => Math.abs(b.gain) >= 0.25 || b.type === 'LCut' || b.type === 'HCut');
}

export function ChannelsTab({
  config,
  selectedCh,
  onSelectChannel,
  onPatchChannel,
}: ChannelsTabProps) {
  const [bankSize, setBankSize] = useState<BankSize>(8);
  const [bankIndex, setBankIndex] = useState(0);
  const [query, setQuery] = useState('');
  const [dcaFilter, setDcaFilter] = useState<number | 0>(0);
  const [phantomOnly, setPhantomOnly] = useState(false);

  const banks = useMemo(() => {
    if (bankSize === 32) return [{ label: 'CH 1–32', start: 1, end: 32 }];
    if (bankSize === 16) {
      return [
        { label: 'CH 1–16', start: 1, end: 16 },
        { label: 'CH 17–32', start: 17, end: 32 },
      ];
    }
    return [
      { label: 'CH 1–8', start: 1, end: 8 },
      { label: 'CH 9–16', start: 9, end: 16 },
      { label: 'CH 17–24', start: 17, end: 24 },
      { label: 'CH 25–32', start: 25, end: 32 },
    ];
  }, [bankSize]);

  const safeBankIdx = Math.min(bankIndex, banks.length - 1);
  const currentBank = banks[safeBankIdx];
  const isFiltering = query.trim() !== '' || dcaFilter !== 0 || phantomOnly;

  const visibleChannels = useMemo(() => {
    const q = query.trim().toLowerCase();
    return config.channels.filter((c) => {
      if (!isFiltering) {
        return c.ch >= currentBank.start && c.ch <= currentBank.end;
      }
      if (dcaFilter !== 0 && !c.dca.includes(dcaFilter)) return false;
      if (phantomOnly && !c.phantom) return false;
      if (q) {
        const hay = `${c.ch} ${c.name} ${c.source} ${c.notes} ${c.gainNotes}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [config.channels, currentBank, dcaFilter, isFiltering, phantomOnly, query]);

  const handleBankSizeChange = (size: BankSize) => {
    setBankSize(size);
    setBankIndex(0);
  };

  // Summary metrics across all 32 channels
  const activeCount = config.channels.filter((c) => !/^Ch\s*\d+$/i.test(c.name) || c.faderDb > -90).length;
  const phantomCount = config.channels.filter((c) => c.phantom).length;
  const mutedCount = config.channels.filter((c) => c.mute).length;

  return (
    <div className="space-y-4">
      {/* Hardware Fader Layer & Filter Control Bar */}
      <div className="panel bg-brushed p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* M32 Layer Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="label-caps mr-1 flex items-center gap-1.5">
              <Sliders className="h-3.5 w-3.5 text-accent" />
              Fader Bank
            </span>
            <div className="inline-flex rounded-lg border border-line bg-surface-2 p-0.5">
              {([8, 16, 32] as BankSize[]).map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => handleBankSizeChange(sz)}
                  className={cn(
                    'rounded-md px-2.5 py-1 font-mono text-xs font-semibold transition',
                    bankSize === sz
                      ? 'bg-accent/20 text-accent shadow-[0_0_12px_rgb(var(--accent)/0.3)]'
                      : 'text-subtle hover:text-fg',
                  )}
                >
                  {sz === 32 ? 'All 32' : `Banks of ${sz}`}
                </button>
              ))}
            </div>

            {bankSize !== 32 && (
              <div className="flex flex-wrap gap-1.5">
                {banks.map((b, idx) => {
                  const active = !isFiltering && idx === safeBankIdx;
                  return (
                    <button
                      key={b.label}
                      type="button"
                      onClick={() => {
                        setQuery('');
                        setDcaFilter(0);
                        setPhantomOnly(false);
                        setBankIndex(idx);
                      }}
                      className={cn(
                        'flex items-center gap-2 rounded-lg border px-3 py-1.5 font-lcd text-xs font-bold tracking-wider transition',
                        active
                          ? 'border-accent/60 bg-[#04242e] text-accent shadow-glow'
                          : 'border-line bg-surface-3/80 text-muted hover:border-accent/30 hover:text-fg',
                      )}
                    >
                      <Led on={active} color="accent" />
                      {b.label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Search & Quick Filters */}
          <div className="flex flex-wrap items-center gap-2">
            <SearchInput
              value={query}
              onChange={setQuery}
              placeholder="Find channel, source, mic…"
              className="w-48 sm:w-56"
            />
            <Select
              aria-label="Filter by DCA group"
              value={String(dcaFilter)}
              onChange={(e) => setDcaFilter(Number(e.target.value))}
              className="w-40 text-xs"
            >
              <option value="0">All DCA Groups</option>
              {config.dcaNames.map((n, i) => (
                <option key={i} value={i + 1}>
                  DCA {i + 1}: {n || `Group ${i + 1}`}
                </option>
              ))}
            </Select>
            <button
              type="button"
              onClick={() => setPhantomOnly((v) => !v)}
              className={cn(
                'inline-flex h-9 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition',
                phantomOnly
                  ? 'border-danger/60 bg-danger/15 text-danger shadow-[0_0_12px_rgb(var(--danger)/0.35)]'
                  : 'border-line bg-surface-2 text-muted hover:text-fg',
              )}
              title="Show only channels with +48V Phantom Power enabled"
            >
              <Zap className="h-3.5 w-3.5" />
              +48V ({phantomCount})
            </button>
            {isFiltering && (
              <Button
                variant="ghost"
                size="xs"
                onClick={() => {
                  setQuery('');
                  setDcaFilter(0);
                  setPhantomOnly(false);
                }}
              >
                Clear filters
              </Button>
            )}
          </div>
        </div>

        {/* Status ribbon */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-line/50 pt-2.5 text-xs text-subtle">
          <div className="flex flex-wrap items-center gap-3">
            <span>
              Showing <strong className="text-fg">{visibleChannels.length}</strong> of 32 input strips
              {isFiltering ? ' (filtered across all layers)' : ` (${currentBank.label})`}
            </span>
            <span>·</span>
            <span>
              Active/Labeled: <strong className="text-accent">{activeCount}</strong>
            </span>
            <span>·</span>
            <span>
              Muted: <strong className={mutedCount > 0 ? 'text-danger' : 'text-fg'}>{mutedCount}</strong>
            </span>
          </div>
          <span className="text-[11px] text-muted">
            Tip: Click any channel strip or LCD scribble strip to open full preamp, 4-band EQ, gate &amp; compressor controls.
          </span>
        </div>
      </div>

      {/* Console Surface Channel Bays */}
      {visibleChannels.length === 0 ? (
        <div className="panel flex flex-col items-center justify-center gap-2 py-12 text-center">
          <Filter className="h-6 w-6 text-subtle" />
          <p className="font-display text-base font-bold">No channels match current filter</p>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setQuery('');
              setDcaFilter(0);
              setPhantomOnly(false);
            }}
          >
            Reset channel filters
          </Button>
        </div>
      ) : (
        <div className="panel relative overflow-hidden bg-brushed p-3 sm:p-4">
          <span className="screw left-2 top-2" />
          <span className="screw right-2 top-2" />
          <span className="screw bottom-2 left-2" />
          <span className="screw bottom-2 right-2" />

          <div
            className={cn(
              'grid gap-2.5',
              bankSize === 8 && !isFiltering
                ? 'grid-cols-2 sm:grid-cols-4 xl:grid-cols-8'
                : 'grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8',
            )}
          >
            {visibleChannels.map((ch, idx) => {
              const scribble = SCRIBBLE_STYLES[ch.color] ?? SCRIBBLE_STYLES.off;
              const isSelected = selectedCh === ch.ch;
              const eqActive = hasActiveEq(ch);
              const meterActive = !ch.mute && ch.faderDb > -85;
              const meterBase =
                ch.mute || ch.faderDb <= -85
                  ? 0
                  : undefined;

              return (
                <motion.div
                  key={ch.ch}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(idx * 0.02, 0.25), duration: 0.25 }}
                  className={cn(
                    'group relative flex flex-col rounded-xl border bg-surface-2/90 p-2.5 shadow-[inset_0_1px_0_rgb(255_255_255/0.05)] transition-all',
                    isSelected
                      ? 'border-accent ring-2 ring-accent/40'
                      : 'border-line/80 hover:border-accent/50',
                  )}
                >
                  {/* Top SELECT button & Channel Number */}
                  <button
                    type="button"
                    onClick={() => onSelectChannel(ch.ch)}
                    className={cn(
                      'mb-2 flex w-full items-center justify-between rounded-md border px-2 py-1 text-left transition',
                      isSelected
                        ? 'border-accent/70 bg-accent/20 text-accent shadow-glow'
                        : 'border-line bg-surface-3/80 text-muted hover:border-accent/50 hover:text-fg',
                    )}
                    title={`Open Channel ${ch.ch} strip editor`}
                  >
                    <span className="font-lcd text-[11px] font-bold tracking-wider">
                      CH {String(ch.ch).padStart(2, '0')}
                    </span>
                    <span className="flex items-center gap-1 text-[9px] font-semibold uppercase tracking-wider">
                      <Led on={isSelected} color="accent" />
                      SEL
                    </span>
                  </button>

                  {/* Processing LED Matrix (48V / HPF / GATE / COMP / EQ / Ø) */}
                  <button
                    type="button"
                    onClick={() => onSelectChannel(ch.ch)}
                    className="mb-2 grid grid-cols-3 gap-1 rounded-lg border border-line/60 bg-black/25 p-1.5 text-[9px] font-mono"
                    title="Click to edit channel processing"
                  >
                    <span className="flex items-center gap-1 text-subtle">
                      <Led on={ch.phantom} color="danger" className="h-2 w-2" />
                      <span className={ch.phantom ? 'font-bold text-danger' : ''}>48V</span>
                    </span>
                    <span className="flex items-center gap-1 text-subtle">
                      <Led on={ch.hpfOn} color="accent" className="h-2 w-2" />
                      <span className={ch.hpfOn ? 'text-accent' : ''}>HPF</span>
                    </span>
                    <span className="flex items-center gap-1 text-subtle">
                      <Led on={ch.polarity} color="amber" className="h-2 w-2" />
                      <span className={ch.polarity ? 'text-amber' : ''}>Ø</span>
                    </span>
                    <span className="flex items-center gap-1 text-subtle">
                      <Led on={ch.gate.on} color="led" className="h-2 w-2" />
                      <span className={ch.gate.on ? 'text-led' : ''}>GTE</span>
                    </span>
                    <span className="flex items-center gap-1 text-subtle">
                      <Led on={eqActive} color="accent" className="h-2 w-2" />
                      <span className={eqActive ? 'text-accent' : ''}>EQ</span>
                    </span>
                    <span className="flex items-center gap-1 text-subtle">
                      <Led on={ch.comp.on} color="amber" className="h-2 w-2" />
                      <span className={ch.comp.on ? 'text-amber' : ''}>CMP</span>
                    </span>
                  </button>

                  {/* Preamp Gain & Pan mini readout */}
                  <div className="mb-2 flex items-center justify-between px-0.5 font-mono text-[10px] text-subtle">
                    <span title="Preamp gain">
                      {ch.gainDb > 0 ? `+${ch.gainDb}` : ch.gainDb} dB
                    </span>
                    <span title="Stereo pan">{formatPan(ch.pan)}</span>
                  </div>

                  {/* Backlit LCD Scribble Strip */}
                  <button
                    type="button"
                    onClick={() => onSelectChannel(ch.ch)}
                    className={cn(
                      'relative mb-2 flex w-full flex-col overflow-hidden rounded-md border px-2 py-1.5 text-left transition hover:brightness-110',
                      scribble.lcdClass,
                    )}
                    title={`Edit Channel ${ch.ch}: ${ch.name}`}
                  >
                    <span className={cn('absolute inset-x-0 top-0 h-1', scribble.barClass)} />
                    <span className="mt-0.5 truncate font-lcd text-xs font-bold tracking-wide">
                      {ch.name || `Ch ${String(ch.ch).padStart(2, '0')}`}
                    </span>
                    <span className="truncate font-mono text-[9px] opacity-75">
                      {ch.source || 'Off'}
                    </span>
                  </button>

                  {/* DCA & Mute Group Assignment Badges */}
                  <div className="mb-2 flex min-h-[20px] flex-wrap items-center gap-1">
                    {ch.dca.length === 0 && ch.muteGroups.length === 0 ? (
                      <span className="text-[9px] text-subtle/60">No DCA / MG</span>
                    ) : (
                      <>
                        {ch.dca.map((d) => (
                          <span
                            key={`d${d}`}
                            title={`DCA ${d}: ${config.dcaNames[d - 1] || ''}`}
                            className="rounded border border-amber/40 bg-amber/15 px-1 py-0.2 font-mono text-[9px] font-bold text-amber"
                          >
                            D{d}
                          </span>
                        ))}
                        {ch.muteGroups.map((m) => (
                          <span
                            key={`m${m}`}
                            title={`Mute Group ${m}: ${config.muteGroupNames[m - 1] || ''}`}
                            className="rounded border border-danger/40 bg-danger/15 px-1 py-0.2 font-mono text-[9px] font-bold text-danger"
                          >
                            M{m}
                          </span>
                        ))}
                      </>
                    )}
                  </div>

                  {/* Hardware Illuminated MUTE Button */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onPatchChannel(ch.ch, { mute: !ch.mute });
                    }}
                    aria-pressed={ch.mute}
                    className={cn(
                      'mb-3 flex w-full items-center justify-center gap-1.5 rounded-md border py-1.5 font-display text-xs font-bold uppercase tracking-widest transition active:scale-95',
                      ch.mute
                        ? 'border-red-400 bg-danger text-white shadow-[0_0_14px_rgb(var(--danger)/0.8)]'
                        : 'border-line bg-surface-3 text-subtle hover:border-danger/40 hover:text-fg',
                    )}
                  >
                    <VolumeX className="h-3.5 w-3.5" />
                    Mute
                  </button>

                  {/* Mini Fader + Decorative LED Meter */}
                  <div
                    className="mt-auto flex items-center justify-center gap-2 rounded-lg border border-line/50 bg-black/20 px-1 py-2.5"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Fader
                      value={ch.faderDb}
                      height={132}
                      color={ch.mute ? 'amber' : 'accent'}
                      onChange={(db) => onPatchChannel(ch.ch, { faderDb: db })}
                    />
                    <div className="flex flex-col items-center gap-1">
                      <LedMeter
                        segments={12}
                        animate={meterActive}
                        level={meterBase}
                      />
                      <span className="font-mono text-[8px] uppercase text-subtle">SIG</span>
                    </div>
                  </div>

                  {/* Quick Edit Footer */}
                  <button
                    type="button"
                    onClick={() => onSelectChannel(ch.ch)}
                    className="mt-2 flex items-center justify-between rounded px-1 py-0.5 text-[10px] font-medium text-subtle transition hover:text-accent"
                  >
                    <span>Edit strip</span>
                    <span className="font-mono">{formatDb(ch.faderDb, 1)}</span>
                  </button>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}

      {/* Quick Legend */}
      <div className="flex flex-wrap items-center gap-3 px-1 text-[11px] text-subtle">
        <Badge tone="danger">+48V Phantom</Badge>
        <Badge tone="accent">HPF / 4-Band PEQ</Badge>
        <Badge tone="led">Noise Gate</Badge>
        <Badge tone="amber">Compressor / DCA</Badge>
        <span>Double-click knobs in the strip editor to reset; drag faders directly on the surface or inside the strip workbench.</span>
      </div>
    </div>
  );
}
