import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  Cable,
  CheckCircle2,
  Info,
  RefreshCw,
  ShieldAlert,
  Zap,
} from 'lucide-react';
import { StageboxArt } from '@/components/art/Illustrations';
import {
  Badge,
  Button,
  Field,
  HERO_IMAGES,
  Input,
  Led,
  Panel,
  Select,
  Toggle,
} from '@/components/ui';
import type { ConsoleConfig, StageboxInput, StageboxSourceType } from '@/lib/types';
import { cn } from '@/lib/utils';
import { STAGEBOX_SOURCE_INFO, STAGEBOX_SOURCE_TYPES } from '../m32Data';
import { findStageboxRoutingConflicts } from '../m32Helpers';

export interface StageboxTabProps {
  config: ConsoleConfig;
  onUpdateStageboxInput: (inputNum: number, patch: Partial<StageboxInput>) => void;
  onAutoRouteOneToOne: () => void;
  onPushToChannels: (aesPort: 'AES50-A' | 'AES50-B', overwriteColors: boolean) => void;
}

export function StageboxTab({
  config,
  onUpdateStageboxInput,
  onAutoRouteOneToOne,
  onPushToChannels,
}: StageboxTabProps) {
  const [aesPort, setAesPort] = useState<'AES50-A' | 'AES50-B'>('AES50-A');
  const [overwriteColors, setOverwriteColors] = useState(false);
  const [selectedSocket, setSelectedSocket] = useState<number | null>(null);

  const assignedCount = config.stagebox.filter((s) => s.type !== 'Unassigned' || s.label.trim() !== '').length;
  const phantomCount = config.stagebox.filter((s) => s.phantom).length;
  const routedCount = config.stagebox.filter((s) => s.routedToChannel !== null && (s.type !== 'Unassigned' || s.label.trim() !== '')).length;
  const conflicts = findStageboxRoutingConflicts(config.stagebox);

  return (
    <div className="space-y-5">
      {/* Stagebox Photo + StageboxArt Hardware Banner */}
      <section className="panel relative overflow-hidden">
        <img
          src={HERO_IMAGES.stagebox}
          alt=""
          aria-hidden
          className="absolute inset-0 h-full w-full object-cover opacity-25"
          onError={(e) => ((e.target as HTMLImageElement).style.display = 'none')}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#05080d]/95 via-[#05080d]/85 to-[#05080d]/70" />

        <div className="relative grid grid-cols-1 gap-6 p-5 sm:p-6 lg:grid-cols-12 lg:items-center">
          <div className="space-y-3 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="led" dot>
                {aesPort} SYNC · 48 kHz
              </Badge>
              <Badge tone="accent">Midas DL16 · 16 In / 8 Out</Badge>
              <Badge tone="neutral">Shielded STP Cat5e + EtherCON</Badge>
            </div>

            <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
              DL16 Stagebox Patchbay (Inputs 1–16)
            </h2>
            <p className="max-w-2xl text-xs leading-relaxed text-slate-300 sm:text-sm">
              Plan every XLR socket on stage before pulling cable: choose source type for tailored mic/DI &amp; +48V guidance, assign target M32 channel, then push labels, AES50 sources and phantom states directly to the console surface.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <div className="lcd px-3 py-1.5 text-xs">
                PATCHED: <strong>{assignedCount}/16</strong>
              </div>
              <div className="lcd px-3 py-1.5 text-xs">
                ROUTED: <strong>{routedCount}</strong>
              </div>
              <div className="lcd px-3 py-1.5 text-xs text-red-300">
                +48V SOCKETS: <strong>{phantomCount}</strong>
              </div>
            </div>
          </div>

          {/* Animated StageboxArt + Interactive 16-Socket Quick Map */}
          <div className="space-y-2 lg:col-span-5">
            <div className="rounded-2xl border border-slate-700/70 bg-[#080d14]/90 p-3 shadow-panel">
              <StageboxArt className="max-h-32" />
              <div className="mt-2 grid grid-cols-8 gap-1">
                {config.stagebox.map((sb) => {
                  const active = sb.type !== 'Unassigned' || sb.label.trim() !== '';
                  return (
                    <button
                      key={sb.input}
                      type="button"
                      onClick={() => {
                        setSelectedSocket(sb.input);
                        document.getElementById(`sb-card-${sb.input}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                      }}
                      title={`DL16 In ${sb.input}: ${sb.label || sb.type}${sb.phantom ? ' (+48V)' : ''}`}
                      className={cn(
                        'flex flex-col items-center rounded border py-1 font-mono text-[9px] transition',
                        selectedSocket === sb.input
                          ? 'border-accent bg-accent/20 text-white'
                          : active
                            ? 'border-emerald-500/40 bg-emerald-950/40 text-emerald-200 hover:border-accent'
                            : 'border-slate-800 bg-slate-900/60 text-slate-500 hover:text-slate-300',
                      )}
                    >
                      <span className="flex items-center gap-0.5 font-bold">
                        {sb.input}
                        {sb.phantom && <span className="h-1.5 w-1.5 rounded-full bg-red-500" />}
                      </span>
                      <span className="max-w-full truncate px-0.5 text-[8px] opacity-80">
                        {sb.routedToChannel ? `→C${sb.routedToChannel}` : '—'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Action Toolbar: AES50 Port + Push to Channels */}
        <div className="relative flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 bg-[#070b12]/90 px-5 py-3">
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300">
            <label className="flex items-center gap-2">
              <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400">AES50 Port:</span>
              <Select
                aria-label="AES50 port for stagebox push"
                value={aesPort}
                onChange={(e) => setAesPort(e.target.value as 'AES50-A' | 'AES50-B')}
                className="h-8 w-32 py-1 text-xs"
              >
                <option value="AES50-A">AES50-A</option>
                <option value="AES50-B">AES50-B</option>
              </Select>
            </label>

            <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-slate-300">
              <input
                type="checkbox"
                checked={overwriteColors}
                onChange={(e) => setOverwriteColors(e.target.checked)}
                className="h-3.5 w-3.5 rounded accent-[rgb(var(--accent))]"
              />
              Auto-colour scribble strips by instrument family
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              icon={<RefreshCw className="h-3.5 w-3.5" />}
              onClick={onAutoRouteOneToOne}
              title="Set Inputs 1–16 to route 1:1 to Channels 1–16"
            >
              Route 1:1 (In 1–16 → Ch 1–16)
            </Button>
            <Button
              variant="primary"
              size="sm"
              icon={<ArrowRight className="h-3.5 w-3.5" />}
              disabled={routedCount === 0}
              onClick={() => onPushToChannels(aesPort, overwriteColors)}
            >
              Push to Channels ({routedCount})
            </Button>
          </div>
        </div>
      </section>

      {/* Routing Conflict Alert */}
      {conflicts.length > 0 && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber/50 bg-amber/10 p-4 text-xs text-fg">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber" />
          <div>
            <p className="font-semibold text-amber">Duplicate Channel Routing Detected</p>
            <p className="mt-0.5 text-muted">
              {conflicts
                .map((c) => `Channel ${c.channel} is targeted by Stagebox inputs ${c.inputs.join(' & ')}`)
                .join('; ')}
              . Pushing to channels will apply the higher-numbered input last.
            </p>
          </div>
        </div>
      )}

      {/* 16 Stagebox Input Cards */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        {config.stagebox.map((sb, idx) => {
          const meta = STAGEBOX_SOURCE_INFO[sb.type] ?? STAGEBOX_SOURCE_INFO.Other;
          const Icon = meta.icon;
          const routedCh = sb.routedToChannel ? config.channels.find((c) => c.ch === sb.routedToChannel) : null;

          const phantomHazard =
            sb.phantom && (meta.phantomAdvice === 'caution' || meta.phantomAdvice === 'off');
          const phantomMissing = !sb.phantom && meta.phantomAdvice === 'required';

          return (
            <motion.div
              key={sb.input}
              id={`sb-card-${sb.input}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(idx * 0.025, 0.25), duration: 0.25 }}
            >
              <Panel
                className={cn(
                  'transition',
                  selectedSocket === sb.input && 'border-accent ring-2 ring-accent/40',
                )}
                bodyClassName="space-y-3.5 p-4"
              >
                {/* Card Header: XLR Socket Badge + Source Type + Phantom Toggle */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line/60 pb-3">
                  <div className="flex items-center gap-3">
                    <div className="relative grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-line bg-surface-3 font-lcd text-sm font-bold text-accent">
                      IN {String(sb.input).padStart(2, '0')}
                      <span className="absolute -right-1 -top-1">
                        <Led
                          on={sb.type !== 'Unassigned' || !!sb.label.trim()}
                          color={sb.phantom ? 'danger' : 'led'}
                        />
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="grid h-8 w-8 place-items-center rounded-lg border border-accent/30 bg-accent/10 text-accent">
                        <Icon className="h-4 w-4" />
                      </span>
                      <div>
                        <Select
                          aria-label={`Stagebox input ${sb.input} source type`}
                          value={sb.type}
                          onChange={(e) => {
                            const nextType = e.target.value as StageboxSourceType;
                            onUpdateStageboxInput(sb.input, { type: nextType });
                          }}
                          className="h-8 py-1 pr-7 text-xs font-semibold"
                        >
                          {STAGEBOX_SOURCE_TYPES.map((t) => (
                            <option key={t} value={t}>
                              {t}
                            </option>
                          ))}
                        </Select>
                      </div>
                    </div>
                  </div>

                  {/* +48V Toggle + Routed Channel */}
                  <div className="flex items-center gap-3">
                    <Toggle
                      checked={sb.phantom}
                      onChange={(phantom) => onUpdateStageboxInput(sb.input, { phantom })}
                      color="danger"
                      size="sm"
                      label={
                        <span className={cn('font-mono text-xs font-bold', sb.phantom ? 'text-danger' : 'text-muted')}>
                          +48V
                        </span>
                      }
                    />

                    <div className="flex items-center gap-1.5">
                      <Cable className="h-3.5 w-3.5 text-subtle" />
                      <Select
                        aria-label={`Stagebox input ${sb.input} routed channel`}
                        value={sb.routedToChannel === null ? '' : String(sb.routedToChannel)}
                        onChange={(e) =>
                          onUpdateStageboxInput(sb.input, {
                            routedToChannel: e.target.value === '' ? null : Number(e.target.value),
                          })
                        }
                        className="h-8 w-36 py-1 text-xs font-mono"
                      >
                        <option value="">Unrouted</option>
                        {config.channels.map((c) => (
                          <option key={c.ch} value={c.ch}>
                            Ch {String(c.ch).padStart(2, '0')} · {c.name}
                          </option>
                        ))}
                      </Select>
                    </div>
                  </div>
                </div>

                {/* Fields: Label, Mic/DI Model, Notes */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <Field label="Stage Label / Performer">
                    <Input
                      value={sb.label}
                      maxLength={40}
                      onChange={(e) => onUpdateStageboxInput(sb.input, { label: e.target.value })}
                      placeholder={sb.type === 'Unassigned' ? 'Spare socket' : `e.g. ${sb.type.split(' ')[0]} 1`}
                    />
                  </Field>

                  <Field label="Mic / DI Model">
                    <Input
                      value={sb.micModel}
                      maxLength={60}
                      onChange={(e) => onUpdateStageboxInput(sb.input, { micModel: e.target.value })}
                      placeholder={meta.commonGear[0] ?? 'e.g. Shure SM58 / Radial ProDI'}
                    />
                  </Field>

                  <Field label="Patch / Stand Notes">
                    <Input
                      value={sb.notes}
                      maxLength={500}
                      onChange={(e) => onUpdateStageboxInput(sb.input, { notes: e.target.value })}
                      placeholder="Stage left sub-snake, tall boom…"
                    />
                  </Field>
                </div>

                {/* Quick suggested mic/DI model chips */}
                {meta.commonGear.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[10px] uppercase tracking-wider text-subtle">Quick gear:</span>
                    {meta.commonGear.map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => onUpdateStageboxInput(sb.input, { micModel: g })}
                        className={cn(
                          'rounded-md border px-2 py-0.5 text-[11px] transition',
                          sb.micModel === g
                            ? 'border-accent/60 bg-accent/15 text-accent'
                            : 'border-line bg-surface-2 text-muted hover:border-accent/40 hover:text-fg',
                        )}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                )}

                {/* Contextual Smart Engineering Tip + Phantom Safety Check */}
                {sb.type !== 'Unassigned' && (
                  <div
                    className={cn(
                      'rounded-xl border p-3 text-xs leading-relaxed',
                      phantomHazard
                        ? 'border-danger/50 bg-danger/10 text-fg'
                        : phantomMissing
                          ? 'border-amber/50 bg-amber/10 text-fg'
                          : 'border-line/70 bg-surface-2/70 text-muted',
                    )}
                  >
                    <div className="flex items-start gap-2">
                      {phantomHazard ? (
                        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-danger" />
                      ) : phantomMissing ? (
                        <Zap className="mt-0.5 h-4 w-4 shrink-0 text-amber" />
                      ) : (
                        <Info className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                      )}
                      <div className="space-y-1">
                        <p>{meta.tip}</p>
                        {(phantomHazard || phantomMissing) && (
                          <p className={cn('font-semibold', phantomHazard ? 'text-danger' : 'text-amber')}>
                            {meta.phantomNote}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Sync status with routed channel */}
                {routedCh && sb.type !== 'Unassigned' && (
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-subtle">
                    <span className="flex items-center gap-1.5">
                      {routedCh.source === `${aesPort} ${sb.input}` &&
                      routedCh.phantom === sb.phantom &&
                      (!sb.label.trim() || routedCh.name === sb.label.trim()) ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5 text-led" />
                          <span>Synced with Ch {routedCh.ch} ({routedCh.name})</span>
                        </>
                      ) : (
                        <>
                          <AlertTriangle className="h-3.5 w-3.5 text-amber" />
                          <span>
                            Differs from Ch {routedCh.ch} ({routedCh.name}, {routedCh.source}, +48V{' '}
                            {routedCh.phantom ? 'ON' : 'OFF'}) — click “Push to Channels” to sync
                          </span>
                        </>
                      )}
                    </span>
                  </div>
                )}
              </Panel>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
