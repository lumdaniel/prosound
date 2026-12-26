import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  AlertTriangle,
  Copy,
  GripVertical,
  Trash2,
  Wand2,
  Zap,
} from 'lucide-react';
import { MIC_TYPES, STAND_TYPES } from '@/data/stageTemplates';
import type { DuplicateStageboxWarning } from '@/features/inputlists/inputListHelpers';
import { isRibbonPhantomRow } from '@/features/inputlists/inputListHelpers';
import type { InputRow, StandType } from '@/lib/types';
import { clamp, cn } from '@/lib/utils';
import { inferIconKey, PresetIcon } from './PresetIcon';

export const DESKTOP_ROW_GRID =
  'xl:grid xl:grid-cols-[104px_minmax(145px,1.3fr)_138px_minmax(130px,1.1fr)_134px_104px_66px_minmax(115px,1fr)_minmax(135px,1.25fr)_68px] xl:items-center xl:gap-2';

export function SortableInputRow({
  row,
  selected,
  lockChannels,
  duplicateWarning,
  suggestedStagebox,
  onToggleSelect,
  onUpdate,
  onDuplicate,
  onDelete,
}: {
  row: InputRow;
  selected: boolean;
  lockChannels: boolean;
  duplicateWarning?: DuplicateStageboxWarning;
  suggestedStagebox: string;
  onToggleSelect: (id: string) => void;
  onUpdate: (id: string, patch: Partial<InputRow>) => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
    isOver,
  } = useSortable({
    id: row.id,
    data: {
      type: 'row',
      row,
    },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const ribbonPhantom = isRibbonPhantomRow(row);
  const hasDuplicateStagebox = Boolean(duplicateWarning);
  const otherDupChannels =
    duplicateWarning?.channels.filter((c) => c !== row.channel) ?? [];
  const iconKey = inferIconKey(row.instrument, row.micType);

  const micTypesList: string[] = MIC_TYPES.includes(row.micType as never)
    ? [...MIC_TYPES]
    : [row.micType, ...MIC_TYPES];

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        'group relative rounded-xl border bg-surface/90 p-3.5 transition-colors xl:rounded-lg xl:px-3 xl:py-2',
        selected
          ? 'border-accent/60 bg-accent/[0.04]'
          : ribbonPhantom
            ? 'border-danger/60 bg-danger/[0.04]'
            : hasDuplicateStagebox
              ? 'border-amber/60 bg-amber/[0.03]'
              : 'border-line/70 hover:border-line',
        isDragging && 'z-30 opacity-45 shadow-glow ring-2 ring-accent',
        isOver && !isDragging && 'ring-2 ring-accent/70',
      )}
    >
      <div className={cn('space-y-3 xl:space-y-0', DESKTOP_ROW_GRID)}>
        {/* Col 1: Drag handle + Select checkbox + Channel LCD (and mobile actions) */}
        <div className="flex items-center justify-between gap-2 xl:justify-start">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              {...attributes}
              {...listeners}
              aria-label={`Reorder channel ${row.channel}`}
              title="Drag or press Space + Arrow keys to reorder"
              className="flex h-8 w-6 cursor-grab touch-none items-center justify-center rounded-md text-subtle transition-colors hover:bg-surface-3 hover:text-accent active:cursor-grabbing focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <GripVertical className="h-4 w-4" />
            </button>

            <input
              type="checkbox"
              checked={selected}
              onChange={() => onToggleSelect(row.id)}
              aria-label={`Select channel ${row.channel}`}
              className="h-4 w-4 cursor-pointer rounded border-line bg-surface-2 accent-[rgb(var(--accent))]"
            />

            {lockChannels ? (
              <input
                type="number"
                min={1}
                max={128}
                aria-label={`Channel number for ${row.instrument || 'row'}`}
                value={row.channel}
                onChange={(e) => {
                  const n = parseInt(e.target.value, 10);
                  if (!Number.isNaN(n)) {
                    onUpdate(row.id, { channel: clamp(n, 1, 128) });
                  }
                }}
                className="lcd h-7 w-12 px-1 text-center text-xs font-bold focus:outline-none focus:ring-1 focus:ring-accent"
                title="Channel numbering is locked — edit channel number directly"
              />
            ) : (
              <span
                className="lcd inline-flex h-7 min-w-[2.4rem] items-center justify-center px-1.5 text-xs font-bold tracking-wider"
                title={`Console Channel ${row.channel}`}
              >
                {String(row.channel).padStart(2, '0')}
              </span>
            )}
          </div>

          {/* Mobile-only quick row header controls (+48V + duplicate/delete) */}
          <div className="flex items-center gap-1.5 xl:hidden">
            <button
              type="button"
              role="switch"
              aria-checked={row.phantom}
              onClick={() => onUpdate(row.id, { phantom: !row.phantom })}
              className={cn(
                'inline-flex h-7 items-center gap-1 rounded-md border px-2 font-mono text-[11px] font-bold transition-all',
                row.phantom
                  ? ribbonPhantom
                    ? 'animate-pulse border-danger bg-danger/20 text-danger shadow-[0_0_12px_rgb(var(--danger)/0.6)]'
                    : 'border-amber/70 bg-amber/20 text-amber shadow-glow-amber'
                  : 'border-line bg-surface-2 text-subtle hover:text-fg',
              )}
            >
              <Zap className="h-3 w-3" />
              +48V
            </button>
            <button
              type="button"
              onClick={() => onDuplicate(row.id)}
              className="grid h-7 w-7 place-items-center rounded-md border border-line bg-surface-2 text-muted hover:text-accent"
              aria-label={`Duplicate channel ${row.channel}`}
              title="Duplicate row"
            >
              <Copy className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(row.id)}
              className="grid h-7 w-7 place-items-center rounded-md border border-line bg-surface-2 text-muted hover:border-danger/50 hover:text-danger"
              aria-label={`Delete channel ${row.channel}`}
              title="Delete row"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Col 2: Instrument */}
        <div>
          <label className="label-caps mb-1 block xl:hidden">Instrument / Source</label>
          <div className="flex items-center gap-1.5">
            <PresetIcon icon={iconKey} badgeClassName="h-7 w-7 rounded-md" />
            <input
              type="text"
              maxLength={80}
              value={row.instrument}
              placeholder="e.g. Lead Vocal, Kick…"
              aria-label={`Instrument for channel ${row.channel}`}
              onChange={(e) => onUpdate(row.id, { instrument: e.target.value })}
              className="field h-8 px-2.5 py-1 text-xs font-medium"
            />
          </div>
        </div>

        {/* Mobile 2-col grid wrapper -> dissolved via xl:contents on desktop! */}
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:contents">
          {/* Col 3: Mic Type */}
          <div>
            <label className="label-caps mb-1 block xl:hidden">Mic / Source Type</label>
            <select
              value={row.micType}
              aria-label={`Mic type for channel ${row.channel}`}
              onChange={(e) => onUpdate(row.id, { micType: e.target.value })}
              className={cn(
                'field h-8 cursor-pointer px-2 py-1 text-xs',
                row.micType === 'Ribbon' && 'border-violet/50 text-violet font-medium',
              )}
            >
              {micTypesList.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          {/* Col 4: Mic Model */}
          <div>
            <label className="label-caps mb-1 block xl:hidden">Mic / DI Model</label>
            <input
              type="text"
              maxLength={80}
              list="prosound-mic-models"
              value={row.micModel}
              placeholder="e.g. Shure SM58"
              aria-label={`Mic model for channel ${row.channel}`}
              onChange={(e) => onUpdate(row.id, { micModel: e.target.value })}
              className="field h-8 px-2.5 py-1 text-xs"
            />
          </div>

          {/* Col 5: Stand */}
          <div>
            <label className="label-caps mb-1 block xl:hidden">Stand</label>
            <select
              value={row.stand}
              aria-label={`Stand type for channel ${row.channel}`}
              onChange={(e) => onUpdate(row.id, { stand: e.target.value as StandType })}
              className="field h-8 cursor-pointer px-2 py-1 text-xs"
            >
              {STAND_TYPES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          {/* Col 6: Stagebox Input */}
          <div>
            <label className="label-caps mb-1 block xl:hidden">Stagebox Socket</label>
            <div className="relative flex items-center">
              <input
                type="text"
                maxLength={20}
                value={row.stagebox}
                placeholder={suggestedStagebox}
                aria-label={`Stagebox input for channel ${row.channel}`}
                onChange={(e) => onUpdate(row.id, { stagebox: e.target.value })}
                className={cn(
                  'field h-8 px-2 py-1 font-mono text-xs font-semibold',
                  hasDuplicateStagebox &&
                    'border-amber bg-amber/10 pr-6 text-amber focus:border-amber',
                  !row.stagebox.trim() && 'pr-6',
                )}
                title={
                  hasDuplicateStagebox
                    ? `Duplicate stagebox input! Also patched on Ch ${otherDupChannels.join(', ')}`
                    : 'Stagebox socket (e.g. SB 1)'
                }
              />
              {hasDuplicateStagebox ? (
                <AlertTriangle
                  className="pointer-events-none absolute right-1.5 h-3.5 w-3.5 text-amber"
                  aria-hidden
                />
              ) : !row.stagebox.trim() ? (
                <button
                  type="button"
                  onClick={() => onUpdate(row.id, { stagebox: suggestedStagebox })}
                  title={`Auto-fill next free socket (${suggestedStagebox})`}
                  aria-label={`Suggest next free stagebox ${suggestedStagebox}`}
                  className="absolute right-1 rounded p-0.5 text-subtle hover:text-accent"
                >
                  <Wand2 className="h-3.5 w-3.5" />
                </button>
              ) : null}
            </div>
          </div>
        </div>

        {/* Col 7: Desktop +48V Phantom LED Switch */}
        <div className="hidden xl:flex xl:justify-center">
          <button
            type="button"
            role="switch"
            aria-checked={row.phantom}
            aria-label={`+48V phantom power for channel ${row.channel}`}
            onClick={() => onUpdate(row.id, { phantom: !row.phantom })}
            title={
              ribbonPhantom
                ? 'WARNING: +48V enabled on a Ribbon microphone!'
                : row.phantom
                  ? '+48V Phantom ON (click to disable)'
                  : '+48V Phantom OFF (click to enable)'
            }
            className={cn(
              'inline-flex h-8 w-full items-center justify-center gap-1 rounded-lg border font-mono text-[11px] font-bold transition-all',
              row.phantom
                ? ribbonPhantom
                  ? 'animate-pulse border-danger bg-danger/20 text-danger shadow-[0_0_12px_rgb(var(--danger)/0.65)]'
                  : 'border-amber/70 bg-amber/20 text-amber shadow-glow-amber'
                : 'border-line bg-surface-2 text-subtle hover:border-line hover:text-fg',
            )}
          >
            <span
              className={cn(
                'h-1.5 w-1.5 rounded-full',
                row.phantom
                  ? ribbonPhantom
                    ? 'bg-danger'
                    : 'bg-amber'
                  : 'bg-subtle/40',
              )}
            />
            48V
          </button>
        </div>

        {/* Mobile 2-col grid for Monitor + Notes -> dissolved via xl:contents on desktop */}
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:contents">
          {/* Col 8: Monitor Requirement */}
          <div>
            <label className="label-caps mb-1 block xl:hidden">Monitor Mix</label>
            <input
              type="text"
              maxLength={120}
              value={row.monitor}
              placeholder="Wedge 1 / IEM…"
              aria-label={`Monitor requirement for channel ${row.channel}`}
              onChange={(e) => onUpdate(row.id, { monitor: e.target.value })}
              className="field h-8 px-2.5 py-1 text-xs"
            />
          </div>

          {/* Col 9: Notes */}
          <div>
            <label className="label-caps mb-1 block xl:hidden">Patch / Mic Notes</label>
            <input
              type="text"
              maxLength={500}
              value={row.notes}
              placeholder="Placement, pad, Ø…"
              aria-label={`Notes for channel ${row.channel}`}
              onChange={(e) => onUpdate(row.id, { notes: e.target.value })}
              className="field h-8 px-2.5 py-1 text-xs"
            />
          </div>
        </div>

        {/* Col 10: Desktop Duplicate / Delete Row Actions */}
        <div className="hidden items-center justify-end gap-1 xl:flex">
          <button
            type="button"
            onClick={() => onDuplicate(row.id)}
            aria-label={`Duplicate channel ${row.channel}`}
            title="Duplicate row"
            className="grid h-7 w-7 place-items-center rounded-md border border-transparent text-subtle transition-colors hover:border-line hover:bg-surface-2 hover:text-accent"
          >
            <Copy className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(row.id)}
            aria-label={`Delete channel ${row.channel}`}
            title="Delete row"
            className="grid h-7 w-7 place-items-center rounded-md border border-transparent text-subtle transition-colors hover:border-danger/40 hover:bg-danger/10 hover:text-danger"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Inline safety & patch conflict alerts */}
      {(ribbonPhantom || hasDuplicateStagebox) && (
        <div className="mt-2 flex flex-wrap items-center gap-2 border-t border-line/40 pt-2 text-[11px]">
          {ribbonPhantom && (
            <span
              role="alert"
              className="inline-flex items-center gap-1.5 rounded-md border border-danger/50 bg-danger/15 px-2.5 py-0.5 font-medium text-danger"
            >
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
              +48V ON RIBBON MIC: Passive ribbon elements can be damaged by phantom power!
              <button
                type="button"
                onClick={() => onUpdate(row.id, { phantom: false })}
                className="ml-1 underline hover:no-underline"
              >
                Disable +48V
              </button>
            </span>
          )}
          {hasDuplicateStagebox && (
            <span
              role="alert"
              className="inline-flex items-center gap-1.5 rounded-md border border-amber/50 bg-amber/15 px-2.5 py-0.5 font-medium text-amber"
            >
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
              Duplicate stagebox socket &ldquo;{duplicateWarning?.normalizedKey}&rdquo; (shared with Ch{' '}
              {otherDupChannels.join(', ')})
              <button
                type="button"
                onClick={() => onUpdate(row.id, { stagebox: suggestedStagebox })}
                className="ml-1 underline hover:no-underline"
              >
                Use {suggestedStagebox}
              </button>
            </span>
          )}
        </div>
      )}
    </div>
  );
}
