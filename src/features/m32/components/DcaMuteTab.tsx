import { useMemo, useState } from 'react';
import {
  Activity,
  Info,
  Layers,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  VolumeX,
} from 'lucide-react';
import {
  Badge,
  Button,
  dbToFaderPos,
  Fader,
  Input,
  Led,
  Panel,
  SectionTitle,
} from '@/components/ui';
import type { ConsoleConfig } from '@/lib/types';
import { cn, formatDb } from '@/lib/utils';
import {
  DCA_PRACTICAL_SCENARIOS,
  GROUP_COMPARISON_ROWS,
  SCRIBBLE_STYLES,
} from '../m32Data';
import {
  computeEffectiveChannelLevel,
  toggleGroupAssignment,
} from '../m32Helpers';

export interface DcaMuteTabProps {
  config: ConsoleConfig;
  onUpdateDcaName: (index: number, name: string) => void;
  onUpdateMuteGroupName: (index: number, name: string) => void;
  onToggleChannelDca: (chNum: number, dcaNum: number) => void;
  onToggleChannelMuteGroup: (chNum: number, mgNum: number) => void;
}

type MatrixFilter = '1-16' | '17-32' | 'all' | 'active';

export function DcaMuteTab({
  config,
  onUpdateDcaName,
  onUpdateMuteGroupName,
  onToggleChannelDca,
  onToggleChannelMuteGroup,
}: DcaMuteTabProps) {
  const [matrixFilter, setMatrixFilter] = useState<MatrixFilter>('1-16');

  // Live Interactive Sandbox State (does not corrupt saved channel fader gains)
  const [simDcaDb, setSimDcaDb] = useState<number[]>(() => Array(8).fill(0));
  const [simDcaMute, setSimDcaMute] = useState<boolean[]>(() => Array(8).fill(false));
  const [simMuteGroups, setSimMuteGroups] = useState<boolean[]>(() => Array(6).fill(false));

  const resetSimulation = () => {
    setSimDcaDb(Array(8).fill(0));
    setSimDcaMute(Array(8).fill(false));
    setSimMuteGroups(Array(6).fill(false));
  };

  const matrixChannels = useMemo(() => {
    if (matrixFilter === '1-16') return config.channels.slice(0, 16);
    if (matrixFilter === '17-32') return config.channels.slice(16, 32);
    if (matrixFilter === 'active') {
      const active = config.channels.filter(
        (c) => c.dca.length > 0 || c.muteGroups.length > 0 || !/^Ch\s*\d+$/i.test(c.name),
      );
      return active.length > 0 ? active : config.channels.slice(0, 16);
    }
    return config.channels;
  }, [config.channels, matrixFilter]);

  // Channels shown in the live DCA/Mute simulator (channels with any DCA/MG or active fader, up to 16)
  const demoChannels = useMemo(() => {
    const members = config.channels.filter(
      (c) => c.dca.length > 0 || c.muteGroups.length > 0 || c.faderDb > -90,
    );
    return (members.length > 0 ? members : config.channels.slice(0, 8)).slice(0, 16);
  }, [config.channels]);

  return (
    <div className="space-y-6">
      {/* 1. DCA (1–8) & Mute Group (1–6) Naming Panel */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <Panel
          title="DCA Group Scribble Strips (1–8)"
          subtitle="Digitally Controlled Amplifiers — remote fader scaling without passing audio"
          icon={SlidersHorizontal}
          accent="amber"
          className="xl:col-span-7"
        >
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {config.dcaNames.map((name, i) => {
              const dNum = i + 1;
              const count = config.channels.filter((c) => c.dca.includes(dNum)).length;
              return (
                <div key={dNum} className="panel-inset flex items-center gap-2.5 p-2.5">
                  <span className="flex h-8 w-14 shrink-0 items-center justify-center rounded-md border border-amber/40 bg-amber/15 font-lcd text-xs font-bold text-amber">
                    DCA {dNum}
                  </span>
                  <Input
                    aria-label={`DCA ${dNum} name`}
                    value={name}
                    maxLength={24}
                    onChange={(e) => onUpdateDcaName(i, e.target.value)}
                    placeholder={`DCA ${dNum}`}
                    className="h-8 py-1 text-xs"
                  />
                  <Badge tone={count > 0 ? 'amber' : 'neutral'} className="shrink-0">
                    {count} ch
                  </Badge>
                </div>
              );
            })}
          </div>
        </Panel>

        <Panel
          title="Mute Group Labels (1–6)"
          subtitle="Master hard-mute buttons located at the bottom-right corner of the M32"
          icon={VolumeX}
          accent="danger"
          className="xl:col-span-5"
        >
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-1">
            {config.muteGroupNames.map((name, i) => {
              const mNum = i + 1;
              const count = config.channels.filter((c) => c.muteGroups.includes(mNum)).length;
              return (
                <div key={mNum} className="panel-inset flex items-center gap-2.5 p-2.5">
                  <span className="flex h-8 w-14 shrink-0 items-center justify-center rounded-md border border-danger/40 bg-danger/15 font-lcd text-xs font-bold text-danger">
                    MG {mNum}
                  </span>
                  <Input
                    aria-label={`Mute Group ${mNum} name`}
                    value={name}
                    maxLength={24}
                    onChange={(e) => onUpdateMuteGroupName(i, e.target.value)}
                    placeholder={`Mute Group ${mNum}`}
                    className="h-8 py-1 text-xs"
                  />
                  <Badge tone={count > 0 ? 'danger' : 'neutral'} className="shrink-0">
                    {count} ch
                  </Badge>
                </div>
              );
            })}
          </div>
        </Panel>
      </div>

      {/* 2. Live Interactive DCA & Mute Group Demo Simulator */}
      <Panel
        title="Live Interactive DCA & Mute Group Simulator"
        subtitle="Move the 8 DCA faders or engage Mute Groups 1–6 below to see how M32 scales member channel effective audio levels without moving physical channel fader caps."
        icon={Activity}
        accent="accent"
        screws
        actions={
          <Button
            variant="secondary"
            size="xs"
            icon={<RotateCcw className="h-3.5 w-3.5" />}
            onClick={resetSimulation}
          >
            Reset Sim (0 dB / Unmute)
          </Button>
        }
        bodyClassName="space-y-5"
      >
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
          {/* Left: 8 DCA Faders + 6 Hardware Mute Group Buttons */}
          <div className="space-y-4 xl:col-span-6">
            <div className="rounded-xl border border-line/70 bg-surface-2/80 p-3.5">
              <div className="mb-3 flex items-center justify-between">
                <span className="label-caps text-amber">M32 Right Bank: DCA 1–8 Master Faders</span>
                <span className="font-mono text-[10px] text-subtle">0 dB = Unity (No offset)</span>
              </div>
              <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
                {config.dcaNames.map((name, i) => {
                  const muted = simDcaMute[i];
                  return (
                    <div
                      key={i}
                      className="flex flex-col items-center rounded-lg border border-line/60 bg-black/20 p-1.5"
                    >
                      <span className="font-lcd text-[10px] font-bold text-amber">DCA {i + 1}</span>
                      <span className="mb-1.5 w-full truncate text-center font-mono text-[9px] text-muted" title={name}>
                        {name || `Grp ${i + 1}`}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setSimDcaMute((arr) => arr.map((v, idx) => (idx === i ? !v : v)))
                        }
                        className={cn(
                          'mb-2 w-full rounded border py-0.5 font-display text-[10px] font-bold uppercase transition',
                          muted
                            ? 'border-red-400 bg-danger text-white shadow-[0_0_10px_rgb(var(--danger)/0.8)]'
                            : 'border-line bg-surface-3 text-subtle hover:text-fg',
                        )}
                      >
                        Mute
                      </button>
                      <Fader
                        value={simDcaDb[i]}
                        height={122}
                        color="amber"
                        onChange={(db) =>
                          setSimDcaDb((arr) => arr.map((v, idx) => (idx === i ? db : v)))
                        }
                      />
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 6 Hardware Mute Group Buttons */}
            <div className="rounded-xl border border-line/70 bg-surface-2/80 p-3.5">
              <span className="label-caps mb-2.5 block text-danger">
                M32 Master Mute Group Switches (1–6)
              </span>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {config.muteGroupNames.map((name, i) => {
                  const active = simMuteGroups[i];
                  return (
                    <button
                      key={i}
                      type="button"
                      onClick={() =>
                        setSimMuteGroups((arr) => arr.map((v, idx) => (idx === i ? !v : v)))
                      }
                      aria-pressed={active}
                      className={cn(
                        'flex items-center justify-between rounded-xl border px-3 py-2.5 text-left transition active:scale-[0.98]',
                        active
                          ? 'border-red-400 bg-danger text-white shadow-[0_0_18px_rgb(var(--danger)/0.8)]'
                          : 'border-line bg-surface-3 text-muted hover:border-danger/50 hover:text-fg',
                      )}
                    >
                      <div className="min-w-0">
                        <div className="font-lcd text-xs font-bold">MUTE GRP {i + 1}</div>
                        <div className={cn('truncate text-[11px]', active ? 'text-red-100' : 'text-subtle')}>
                          {name || `Group ${i + 1}`}
                        </div>
                      </div>
                      <Led on={active} color="danger" className="shrink-0" />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right: Resulting Member Channel Effective Levels */}
          <div className="rounded-xl border border-line/70 bg-surface-2/80 p-3.5 xl:col-span-6">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <span className="label-caps text-accent">
                Member Channels — Physical Fader vs Effective Audio Output
              </span>
              <div className="flex items-center gap-3 text-[10px] text-subtle">
                <span className="flex items-center gap-1">
                  <span className="inline-block h-2 w-2 rounded-full bg-slate-400" /> Physical Fader Cap
                </span>
                <span className="flex items-center gap-1">
                  <span className="inline-block h-2 w-2 rounded-full bg-accent" /> Effective Scaled Audio
                </span>
              </div>
            </div>

            <div className="space-y-2 max-h-[400px] overflow-y-auto pr-1">
              {demoChannels.map((ch) => {
                const eff = computeEffectiveChannelLevel(ch, simDcaDb, simDcaMute, simMuteGroups);
                const physPct = dbToFaderPos(ch.faderDb) * 100;
                const effPct = dbToFaderPos(eff.effectiveDb) * 100;
                const scribble = SCRIBBLE_STYLES[ch.color] ?? SCRIBBLE_STYLES.off;

                return (
                  <div
                    key={ch.ch}
                    className={cn(
                      'rounded-lg border p-2.5 transition',
                      eff.effectivelyMuted
                        ? 'border-danger/45 bg-danger/10'
                        : 'border-line/60 bg-surface/70',
                    )}
                  >
                    <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2">
                        <span className={cn('rounded border px-1.5 py-0.5 font-lcd text-[10px] font-bold', scribble.lcdClass)}>
                          {String(ch.ch).padStart(2, '0')} · {ch.name}
                        </span>
                        {ch.dca.map((d) => (
                          <span key={`d${d}`} className="rounded bg-amber/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-amber">
                            DCA {d}
                          </span>
                        ))}
                        {ch.muteGroups.map((m) => (
                          <span
                            key={`m${m}`}
                            className={cn(
                              'rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold',
                              simMuteGroups[m - 1]
                                ? 'bg-danger text-white shadow-[0_0_8px_rgb(var(--danger)/0.8)]'
                                : 'bg-danger/15 text-danger',
                            )}
                          >
                            MG {m}
                          </span>
                        ))}
                      </div>

                      <div className="flex items-center gap-2 font-mono text-[11px]">
                        <span className="text-subtle" title="Physical channel fader">
                          Fader: {formatDb(ch.faderDb)}
                        </span>
                        <span>→</span>
                        {eff.effectivelyMuted ? (
                          <Badge tone="danger" dot>
                            MUTED ({eff.muteReasons.join(', ')})
                          </Badge>
                        ) : (
                          <span className="lcd px-2 py-0.5 text-[11px] font-bold">
                            {formatDb(eff.effectiveDb)}
                            {eff.dcaDeltaDb !== null && eff.dcaDeltaDb !== 0
                              ? ` (${eff.dcaDeltaDb > 0 ? '+' : ''}${eff.dcaDeltaDb} DCA)`
                              : ''}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Visual Dual Bar: Effective Audio Fill + Physical Fader Cap Marker */}
                    <div className="relative h-3 w-full overflow-hidden rounded-full bg-black/40">
                      <div
                        className={cn(
                          'h-full rounded-full transition-all duration-150',
                          eff.effectivelyMuted ? 'bg-danger/30' : 'bg-gradient-to-r from-accent/60 to-accent shadow-glow',
                        )}
                        style={{ width: `${eff.effectivelyMuted ? 0 : effPct}%` }}
                      />
                      {/* Physical fader cap vertical marker */}
                      <span
                        title={`Physical fader position: ${formatDb(ch.faderDb)}`}
                        className="absolute top-0 h-full w-1.5 -translate-x-1/2 rounded-sm border border-black bg-slate-200 shadow"
                        style={{ left: `${physPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </Panel>

      {/* 3. Channel × DCA & Mute Group Assignment Matrix Grid */}
      <Panel
        title="Channel Assignment Matrix (Channels × DCA 1–8 & Mute Groups 1–6)"
        subtitle="Click any matrix intersection to assign or unassign a channel in your working configuration."
        icon={Layers}
        actions={
          <div className="inline-flex rounded-lg border border-line bg-surface-2 p-0.5 text-xs">
            {(
              [
                ['1-16', 'Ch 1–16'],
                ['17-32', 'Ch 17–32'],
                ['active', 'Active / Named'],
                ['all', 'All 32'],
              ] as [MatrixFilter, string][]
            ).map(([val, lbl]) => (
              <button
                key={val}
                type="button"
                onClick={() => setMatrixFilter(val)}
                className={cn(
                  'rounded-md px-2.5 py-1 font-mono text-xs font-semibold transition',
                  matrixFilter === val ? 'bg-accent/20 text-accent' : 'text-subtle hover:text-fg',
                )}
              >
                {lbl}
              </button>
            ))}
          </div>
        }
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] border-collapse text-xs">
            <thead>
              <tr className="border-b border-line text-[10px] uppercase tracking-wider text-subtle">
                <th className="py-2 pr-3 text-left">Channel</th>
                {config.dcaNames.map((n, i) => (
                  <th key={`dh${i}`} className="px-1 py-2 text-center text-amber" title={n}>
                    <div>D{i + 1}</div>
                    <div className="mx-auto max-w-[56px] truncate font-normal normal-case text-subtle">
                      {n || '—'}
                    </div>
                  </th>
                ))}
                <th className="w-4" />
                {config.muteGroupNames.map((n, i) => (
                  <th key={`mh${i}`} className="px-1 py-2 text-center text-danger" title={n}>
                    <div>M{i + 1}</div>
                    <div className="mx-auto max-w-[56px] truncate font-normal normal-case text-subtle">
                      {n || '—'}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line/40">
              {matrixChannels.map((ch) => {
                const scribble = SCRIBBLE_STYLES[ch.color] ?? SCRIBBLE_STYLES.off;
                return (
                  <tr key={ch.ch} className="hover:bg-surface-2/60">
                    <td className="py-1.5 pr-3">
                      <div className="flex items-center gap-2">
                        <span className={cn(' h-3 w-1.5 rounded-full', scribble.barClass)} />
                        <span className="w-6 font-mono font-bold text-subtle">
                          {String(ch.ch).padStart(2, '0')}
                        </span>
                        <span className="max-w-[140px] truncate font-medium text-fg">{ch.name}</span>
                      </div>
                    </td>

                    {/* DCA 1-8 cells */}
                    {Array.from({ length: 8 }).map((_, dIdx) => {
                      const dNum = dIdx + 1;
                      const on = ch.dca.includes(dNum);
                      return (
                        <td key={`dc${dNum}`} className="p-1 text-center">
                          <button
                            type="button"
                            aria-label={`Assign Ch ${ch.ch} to DCA ${dNum}`}
                            aria-pressed={on}
                            onClick={() => onToggleChannelDca(ch.ch, dNum)}
                            className={cn(
                              'mx-auto grid h-7 w-9 place-items-center rounded-md border font-mono text-[10px] font-bold transition',
                              on
                                ? 'border-amber bg-amber/20 text-amber shadow-[0_0_10px_rgb(var(--amber)/0.35)]'
                                : 'border-line/70 bg-surface-2/50 text-subtle/40 hover:border-amber/40 hover:text-subtle',
                            )}
                          >
                            {on ? `D${dNum}` : '·'}
                          </button>
                        </td>
                      );
                    })}

                    <td className="w-4" />

                    {/* Mute Group 1-6 cells */}
                    {Array.from({ length: 6 }).map((_, mIdx) => {
                      const mNum = mIdx + 1;
                      const on = ch.muteGroups.includes(mNum);
                      return (
                        <td key={`mc${mNum}`} className="p-1 text-center">
                          <button
                            type="button"
                            aria-label={`Assign Ch ${ch.ch} to Mute Group ${mNum}`}
                            aria-pressed={on}
                            onClick={() => onToggleChannelMuteGroup(ch.ch, mNum)}
                            className={cn(
                              'mx-auto grid h-7 w-9 place-items-center rounded-md border font-mono text-[10px] font-bold transition',
                              on
                                ? 'border-danger bg-danger/20 text-danger shadow-[0_0_10px_rgb(var(--danger)/0.35)]'
                                : 'border-line/70 bg-surface-2/50 text-subtle/40 hover:border-danger/40 hover:text-subtle',
                            )}
                          >
                            {on ? `M${mNum}` : '·'}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Panel>

      {/* 4. Practical Engineering Guide + DCA vs Mute Group vs Subgroup Table */}
      <SectionTitle icon={Info}>Engineering Guide: DCA Groups vs Mute Groups vs Subgroups</SectionTitle>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {DCA_PRACTICAL_SCENARIOS.map((sc) => (
          <Panel
            key={sc.title}
            title={sc.title}
            icon={Sparkles}
            accent="amber"
            actions={<Badge tone="amber">{sc.badge}</Badge>}
          >
            <p className="text-xs leading-relaxed text-muted">{sc.summary}</p>
          </Panel>
        ))}
      </div>

      <Panel
        title="Key Differences: DCA Group vs Mute Group vs Mix Bus Subgroup"
        subtitle="Why a DCA carries zero audio — and when you actually need an audio Subgroup instead"
        icon={SlidersHorizontal}
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-xs">
            <thead>
              <tr className="border-b border-line text-[10px] uppercase tracking-wider text-subtle">
                <th className="py-2.5 pr-4">Characteristic</th>
                <th className="py-2.5 pr-4 text-amber">DCA Group (1–8)</th>
                <th className="py-2.5 pr-4 text-danger">Mute Group (1–6)</th>
                <th className="py-2.5 text-accent">Mix Bus Subgroup (Bus 1–16)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/50 text-muted">
              {GROUP_COMPARISON_ROWS.map((row) => (
                <tr key={row.aspect}>
                  <td className="py-3 pr-4 font-semibold text-fg">{row.aspect}</td>
                  <td className="py-3 pr-4">{row.dca}</td>
                  <td className="py-3 pr-4">{row.muteGroup}</td>
                  <td className="py-3">{row.subgroup}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}

// Re-export helper so callers can use toggleGroupAssignment easily
export { toggleGroupAssignment };
