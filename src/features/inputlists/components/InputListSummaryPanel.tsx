import {
  AlertTriangle,
  Cable,
  CheckCircle2,
  Mic,
  Radio,
  Sliders,
  Wand2,
  Zap,
} from 'lucide-react';
import { Badge, Button, Led, Panel } from '@/components/ui';
import {
  normalizeStageboxKey,
  type InputListStats,
} from '@/features/inputlists/inputListHelpers';
import type { InputRow } from '@/lib/types';
import { cn } from '@/lib/utils';

/**
 * Interactive 16/32-socket DL16/DL32 stagebox hardware visualization showing
 * patched channels, +48V phantom power status, and duplicate patch conflicts.
 */
function StageboxPatchMatrix({
  rows,
  stats,
}: {
  rows: InputRow[];
  stats: InputListStats;
}) {
  // Determine whether we need 16 or 32 sockets displayed
  let maxSocket = 16;
  const socketMap = new Map<number, InputRow[]>();

  for (const row of rows) {
    const key = normalizeStageboxKey(row.stagebox);
    const m = /^(?:SB|DL16|DL32|S16|STAGEBOX|IN)\s*(\d+)$/.exec(key);
    if (m) {
      const num = Number(m[1]);
      if (num >= 1 && num <= 32) {
        if (num > 16) maxSocket = 32;
        const arr = socketMap.get(num) ?? [];
        arr.push(row);
        socketMap.set(num, arr);
      }
    }
  }

  const sockets = Array.from({ length: maxSocket }, (_, i) => i + 1);

  return (
    <div className="panel-inset p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="lcd px-2 py-0.5 text-[10px] font-bold">
            {maxSocket === 32 ? 'DL32 · 32-IN' : 'DL16 · 16-IN'}
          </span>
          <span className="label-caps">Stagebox Socket Occupancy Map</span>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-[11px] text-subtle">
          <span className="inline-flex items-center gap-1.5">
            <Led on color="led" className="h-2 w-2" /> Patched
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Led on color="amber" className="h-2 w-2" /> +48V Phantom
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Led on color="danger" pulse className="h-2 w-2" /> Conflict
          </span>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
        {sockets.map((num) => {
          const assigned = socketMap.get(num) ?? [];
          const occupied = assigned.length > 0;
          const conflict = assigned.length > 1;
          const hasPhantom = assigned.some((r) => r.phantom);
          const primary = assigned[0];

          return (
            <div
              key={num}
              title={
                occupied
                  ? assigned
                      .map(
                        (r) =>
                          `Socket ${num} → Ch ${r.channel}: ${r.instrument || 'Unnamed'}${r.phantom ? ' (+48V)' : ''}`,
                      )
                      .join('\n')
                  : `Socket ${num}: Free`
              }
              className={cn(
                'relative flex flex-col items-center rounded-lg border p-2 text-center transition-colors',
                conflict
                  ? 'border-danger/70 bg-danger/10'
                  : occupied
                    ? 'border-accent/35 bg-surface-3/80'
                    : 'border-line/50 bg-surface/50 opacity-65',
              )}
            >
              {/* Socket number & status LED */}
              <div className="mb-1 flex w-full items-center justify-between">
                <span className="font-mono text-[10px] font-bold text-subtle">
                  {String(num).padStart(2, '0')}
                </span>
                <Led
                  on={occupied}
                  color={conflict ? 'danger' : hasPhantom ? 'amber' : 'led'}
                  pulse={conflict}
                  className="h-2 w-2"
                />
              </div>

              {/* Simulated female XLR chassis jack */}
              <div
                className={cn(
                  'grid h-7 w-7 place-items-center rounded-full border-2 bg-[#070a10]',
                  conflict
                    ? 'border-danger'
                    : hasPhantom
                      ? 'border-amber/80'
                      : occupied
                        ? 'border-accent/70'
                        : 'border-slate-700',
                )}
              >
                <div className="grid grid-cols-2 gap-1">
                  <span className="h-1 w-1 rounded-full bg-slate-400" />
                  <span className="h-1 w-1 rounded-full bg-slate-400" />
                  <span className="col-span-2 mx-auto h-1 w-1 rounded-full bg-slate-400" />
                </div>
              </div>

              <span className="mt-1.5 w-full truncate text-[10px] font-medium text-fg">
                {conflict
                  ? `${assigned.length}× DUP!`
                  : primary
                    ? primary.instrument || `Ch ${primary.channel}`
                    : 'Free'}
              </span>
            </div>
          );
        })}
      </div>

      {stats.duplicateStageboxes.length === 0 && stats.ribbonPhantomRows.length === 0 && rows.length > 0 && (
        <p className="mt-3 flex items-center gap-1.5 text-xs text-led">
          <CheckCircle2 className="h-3.5 w-3.5" />
          Clean stage patch — no duplicate stagebox sockets or +48V ribbon hazards detected.
        </p>
      )}
    </div>
  );
}

export function InputListSummaryPanel({
  rows,
  stats,
  onDisableRibbonPhantom,
  onRepatchSequential,
}: {
  rows: InputRow[];
  stats: InputListStats;
  onDisableRibbonPhantom: (rowId: string) => void;
  onRepatchSequential: () => void;
}) {
  const standEntries = Object.entries(stats.standsByType)
    .filter(([, count]) => (count ?? 0) > 0)
    .sort((a, b) => (b[1] ?? 0) - (a[1] ?? 0));

  const totalAlerts =
    stats.duplicateStageboxes.length + stats.ribbonPhantomRows.length;

  return (
    <Panel
      screws
      accent="accent"
      icon={Sliders}
      title="Stage Patch & Hardware Pull Summary"
      subtitle="Live equipment totals, phantom power distribution, stand pull-list, and patch diagnostics"
    >
      <div className="space-y-5">
        {/* Top LCD readout grid */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <div className="panel-inset p-3">
            <span className="label-caps">Total Inputs</span>
            <p className="mt-1 font-lcd text-2xl font-bold text-accent">
              {String(stats.totalInputs).padStart(2, '0')}
            </p>
            <p className="text-[11px] text-subtle">Active channels</p>
          </div>

          <div className="panel-inset p-3">
            <span className="label-caps">+48V Phantom</span>
            <p className="mt-1 flex items-center gap-1.5 font-lcd text-2xl font-bold text-amber">
              {String(stats.phantomCount).padStart(2, '0')}
              <Zap className="h-4 w-4" />
            </p>
            <p className="text-[11px] text-subtle">
              {stats.condenserCount} cond · {stats.diCount} DI
            </p>
          </div>

          <div className="panel-inset p-3">
            <span className="label-caps">DI Boxes</span>
            <p className="mt-1 flex items-center gap-1.5 font-lcd text-2xl font-bold text-led">
              {String(stats.diCount).padStart(2, '0')}
              <Cable className="h-4 w-4" />
            </p>
            <p className="text-[11px] text-subtle">Direct injection</p>
          </div>

          <div className="panel-inset p-3">
            <span className="label-caps">Wireless RF</span>
            <p className="mt-1 flex items-center gap-1.5 font-lcd text-2xl font-bold text-violet">
              {String(stats.wirelessCount).padStart(2, '0')}
              <Radio className="h-4 w-4" />
            </p>
            <p className="text-[11px] text-subtle">HH / lapel / headset</p>
          </div>

          <div className="panel-inset p-3">
            <span className="label-caps">Mic Stands</span>
            <p className="mt-1 font-lcd text-2xl font-bold text-fg">
              {String(stats.totalStands).padStart(2, '0')}
            </p>
            <p className="text-[11px] text-subtle">
              {standEntries.length} stand {standEntries.length === 1 ? 'type' : 'types'}
            </p>
          </div>

          <div className="panel-inset p-3">
            <span className="label-caps">Patch Alerts</span>
            <p
              className={cn(
                'mt-1 font-lcd text-2xl font-bold',
                totalAlerts > 0 ? 'text-danger' : 'text-led',
              )}
            >
              {String(totalAlerts).padStart(2, '0')}
            </p>
            <p className="text-[11px] text-subtle">
              {totalAlerts > 0 ? 'Action recommended' : 'All clear'}
            </p>
          </div>
        </div>

        {/* Active Warnings Strip */}
        {totalAlerts > 0 && (
          <div className="rounded-xl border border-danger/45 bg-danger/10 p-4">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <h4 className="flex items-center gap-2 font-display text-sm font-bold text-danger">
                <AlertTriangle className="h-4 w-4" />
                Stage Patch & Phantom Power Warnings ({totalAlerts})
              </h4>
              {stats.duplicateStageboxes.length > 0 && (
                <Button
                  size="xs"
                  variant="amber"
                  icon={<Wand2 className="h-3.5 w-3.5" />}
                  onClick={onRepatchSequential}
                >
                  Auto-Repatch All (SB 1..{rows.length})
                </Button>
              )}
            </div>
            <ul className="space-y-1.5 text-xs">
              {stats.ribbonPhantomRows.map((r) => (
                <li
                  key={`rib-${r.id}`}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-danger/30 bg-surface/80 px-3 py-1.5 text-danger"
                >
                  <span>
                    <strong>Ch {r.channel} ({r.instrument || 'Ribbon mic'})</strong> has{' '}
                    <strong>+48V phantom power</strong> enabled on a Ribbon microphone ({r.micModel || 'Ribbon'}).
                  </span>
                  <Button
                    size="xs"
                    variant="danger"
                    onClick={() => onDisableRibbonPhantom(r.id)}
                  >
                    Turn Off +48V
                  </Button>
                </li>
              ))}
              {stats.duplicateStageboxes.map((dup) => (
                <li
                  key={`dup-${dup.normalizedKey}`}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber/35 bg-surface/80 px-3 py-1.5 text-amber"
                >
                  <span>
                    Stagebox socket <strong>{dup.normalizedKey}</strong> is assigned to multiple channels:{' '}
                    <strong>Ch {dup.channels.join(', Ch ')}</strong>.
                  </span>
                  <Badge tone="amber">{dup.channels.length}× conflict</Badge>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Stagebox hardware visualization */}
        <StageboxPatchMatrix rows={rows} stats={stats} />

        {/* Stands & Mic Models Pull-Lists */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {/* Stands needed by type */}
          <div className="panel-inset p-4">
            <div className="mb-3 flex items-center justify-between">
              <h4 className="font-display text-sm font-bold tracking-wide text-fg">
                Stands Needed by Type
              </h4>
              <Badge tone="accent">{stats.totalStands} total</Badge>
            </div>

            {standEntries.length === 0 ? (
              <p className="text-xs text-subtle">
                No stands required (all channels set to None / DI / wireless).
              </p>
            ) : (
              <div className="space-y-2.5">
                {standEntries.map(([standType, count]) => {
                  const qty = count ?? 0;
                  const pct =
                    stats.totalStands > 0
                      ? Math.round((qty / stats.totalStands) * 100)
                      : 0;
                  return (
                    <div key={standType} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-fg">{standType}</span>
                        <span className="font-mono font-bold text-accent">
                          ×{qty}
                        </span>
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-surface-3">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-accent to-accent-2"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Mic & DI counts by model */}
          <div className="panel-inset p-4">
            <div className="mb-3 flex items-center justify-between">
              <h4 className="flex items-center gap-1.5 font-display text-sm font-bold tracking-wide text-fg">
                <Mic className="h-4 w-4 text-accent" />
                Microphones & DIs by Model
              </h4>
              <Badge tone="neutral">{stats.micsByModel.length} models</Badge>
            </div>

            {stats.micsByModel.length === 0 ? (
              <p className="text-xs text-subtle">
                Enter microphone or DI models on rows to build your gear pull-list.
              </p>
            ) : (
              <div className="grid max-h-56 grid-cols-1 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-2">
                {stats.micsByModel.map((item) => (
                  <div
                    key={item.model.toLowerCase()}
                    className="flex items-center justify-between gap-2 rounded-lg border border-line/60 bg-surface px-2.5 py-1.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-medium text-fg">
                        {item.model}
                      </p>
                      <p className="text-[10px] text-subtle">{item.micType}</p>
                    </div>
                    <span className="lcd shrink-0 px-2 py-0.5 text-xs font-bold">
                      ×{item.count}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </Panel>
  );
}
