import { useState } from 'react';
import { useDraggable } from '@dnd-kit/core';
import { GripVertical, Layers, Plus, Sparkles, Zap } from 'lucide-react';
import { Badge, Toggle } from '@/components/ui';
import {
  INSTRUMENT_PRESETS,
  type InstrumentPreset,
  type PresetCategory,
} from '@/data/stageTemplates';
import { cn } from '@/lib/utils';
import { PresetIcon } from './PresetIcon';

const CATEGORIES: ('All' | PresetCategory)[] = [
  'All',
  'Drums & Percussion',
  'Guitars & Bass',
  'Keys & Playback',
  'Vocals & Choir',
  'Speech & Utility',
];

function DraggablePresetTile({
  preset,
  expandStereo,
  onQuickAdd,
  disabled,
}: {
  preset: InstrumentPreset;
  expandStereo: boolean;
  onQuickAdd: (preset: InstrumentPreset) => void;
  disabled?: boolean;
}) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `preset:${preset.id}`,
    data: {
      type: 'preset',
      preset,
      expandStereo,
    },
    disabled,
  });

  const isStereo = Boolean(preset.stereoPair && expandStereo);

  return (
    <div
      ref={setNodeRef}
      className={cn(
        'group relative flex items-center gap-2 rounded-xl border border-line/80 bg-surface-2/85 p-2 text-left transition-all hover:border-accent/50 hover:bg-surface-3/80',
        isDragging && 'opacity-40 ring-2 ring-accent',
        disabled && 'pointer-events-none opacity-40',
      )}
    >
      {/* Drag handle area (also allows dragging the whole chip smoothly) */}
      <button
        type="button"
        {...listeners}
        {...attributes}
        aria-label={`Drag ${preset.label} into input list`}
        title="Drag into list at any position, or click tile to append"
        className="flex cursor-grab touch-none items-center rounded p-0.5 text-subtle hover:text-accent active:cursor-grabbing"
      >
        <GripVertical className="h-3.5 w-3.5" />
      </button>

      {/* Click-to-add main body */}
      <button
        type="button"
        onClick={() => onQuickAdd(preset)}
        disabled={disabled}
        className="flex min-w-0 flex-1 items-center gap-2 text-left focus-visible:outline-none"
        title={`Click to add ${preset.label} (${preset.micModel} · ${preset.stand}${preset.phantom ? ' · +48V' : ''})`}
      >
        <PresetIcon icon={preset.icon} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <span className="truncate text-xs font-semibold text-fg group-hover:text-accent">
              {preset.label}
            </span>
            {isStereo && (
              <span className="rounded bg-violet/15 px-1 py-0.2 font-mono text-[9px] font-bold text-violet">
                2CH
              </span>
            )}
            {preset.phantom && (
              <span
                className="inline-flex items-center rounded bg-amber/15 px-1 py-0.2 font-mono text-[9px] font-bold text-amber"
                title="+48V phantom power"
              >
                +48V
              </span>
            )}
          </div>
          <p className="truncate text-[10px] text-subtle">
            {preset.micModel} · {preset.stand === 'None' ? preset.micType : preset.stand}
          </p>
        </div>
        <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md border border-line/70 bg-surface text-subtle transition-colors group-hover:border-accent/40 group-hover:bg-accent/15 group-hover:text-accent">
          <Plus className="h-3.5 w-3.5" />
        </span>
      </button>
    </div>
  );
}

export function QuickAddPalette({
  expandStereo,
  onToggleExpandStereo,
  onQuickAdd,
  disabled,
}: {
  expandStereo: boolean;
  onToggleExpandStereo: (v: boolean) => void;
  onQuickAdd: (preset: InstrumentPreset) => void;
  disabled?: boolean;
}) {
  const [category, setCategory] = useState<'All' | PresetCategory>('All');

  const filtered =
    category === 'All'
      ? INSTRUMENT_PRESETS
      : INSTRUMENT_PRESETS.filter((p) => p.category === category);

  return (
    <div className="panel overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line/50 bg-surface-2/40 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <span className="grid h-7 w-7 place-items-center rounded-lg border border-accent/30 bg-accent/10 text-accent">
            <Sparkles className="h-3.5 w-3.5" />
          </span>
          <div>
            <h3 className="font-display text-sm font-bold tracking-wide text-fg">
              Quick-Add Instrument Palette
            </h3>
            <p className="text-[11px] text-subtle">
              Click any preset to append, or drag the grip handle directly between rows
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Toggle
            size="sm"
            color="accent"
            checked={expandStereo}
            onChange={onToggleExpandStereo}
            label={
              <span className="inline-flex items-center gap-1 text-xs text-muted">
                <Layers className="h-3.5 w-3.5 text-violet" />
                Split stereo L/R (2 ch)
              </span>
            }
          />
          <Badge tone="neutral">
            <Zap className="h-3 w-3 text-amber" /> Auto-patches next free SB n
          </Badge>
        </div>
      </div>

      {/* Category tabs */}
      <div className="flex gap-1.5 overflow-x-auto border-b border-line/40 px-4 py-2">
        {CATEGORIES.map((cat) => {
          const active = cat === category;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={cn(
                'shrink-0 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors',
                active
                  ? 'border-accent/40 bg-accent/15 text-accent'
                  : 'border-transparent bg-surface-2/60 text-muted hover:text-fg',
              )}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Draggable + clickable preset tiles */}
      <div className="grid grid-cols-1 gap-2 p-3.5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {filtered.map((preset) => (
          <DraggablePresetTile
            key={preset.id}
            preset={preset}
            expandStereo={expandStereo}
            onQuickAdd={onQuickAdd}
            disabled={disabled}
          />
        ))}
      </div>
    </div>
  );
}
