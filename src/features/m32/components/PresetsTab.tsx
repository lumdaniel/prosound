import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Bookmark,
  Edit3,
  Plus,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';
import { EqCurve } from '@/components/audio/EqCurve';
import {
  Badge,
  Button,
  Checkbox,
  EmptyState,
  Field,
  Input,
  Modal,
  Panel,
  SearchInput,
  Select,
  Spinner,
  Textarea,
} from '@/components/ui';
import type { ChannelPreset, ConsoleConfig, M32Channel } from '@/lib/types';
import { cn, formatDb, formatHz, matchesQuery, timeAgo } from '@/lib/utils';

export interface PresetsTabProps {
  config: ConsoleConfig;
  presets: ChannelPreset[] | undefined;
  defaultTargetCh?: number;
  onApplyPresetToChannel: (chNum: number, preset: ChannelPreset, preservePatchAndIdentity: boolean) => void;
  onCreatePresetFromChannel: (ch: M32Channel, meta: { name: string; category: string; description: string }) => void;
  onUpdatePresetMeta: (preset: ChannelPreset, patch: { name: string; category: string; description: string }) => void;
  onDeletePreset: (preset: ChannelPreset) => void;
}

const STANDARD_CATEGORIES = ['Vocal', 'Drums', 'Bass', 'Guitar', 'Keys', 'Speech', 'Playback', 'General'];

export function PresetsTab({
  config,
  presets,
  defaultTargetCh = 1,
  onApplyPresetToChannel,
  onCreatePresetFromChannel,
  onUpdatePresetMeta,
  onDeletePreset,
}: PresetsTabProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [targetCh, setTargetCh] = useState<number>(defaultTargetCh);
  const [preservePatch, setPreservePatch] = useState(true);

  // Create preset from current scene channel modal
  const [createOpen, setCreateOpen] = useState(false);
  const [sourceChNum, setSourceChNum] = useState<number>(defaultTargetCh);
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState('Vocal');
  const [newDesc, setNewDesc] = useState('');

  // Rename / Edit preset modal
  const [editingPreset, setEditingPreset] = useState<ChannelPreset | null>(null);
  const [editName, setEditName] = useState('');
  const [editCategory, setEditCategory] = useState('Vocal');
  const [editDesc, setEditDesc] = useState('');

  const allCategories = useMemo(() => {
    const set = new Set<string>(['All']);
    presets?.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    STANDARD_CATEGORIES.forEach((c) => set.add(c));
    return Array.from(set);
  }, [presets]);

  const filtered = useMemo(() => {
    if (!presets) return [];
    return presets.filter((p) => {
      if (category !== 'All' && p.category.toLowerCase() !== category.toLowerCase()) return false;
      if (query.trim()) {
        return matchesQuery(`${p.name} ${p.category} ${p.description}`, query);
      }
      return true;
    });
  }, [presets, category, query]);

  if (presets === undefined) {
    return <Spinner label="Loading channel preset library…" />;
  }

  const openCreateModal = () => {
    const ch = config.channels.find((c) => c.ch === targetCh) ?? config.channels[0];
    setSourceChNum(ch.ch);
    setNewName(ch.name && !/^Ch\s*\d+$/i.test(ch.name) ? `${ch.name} – Starting Point` : `Channel ${ch.ch} Preset`);
    setNewDesc('');
    setCreateOpen(true);
  };

  const openEditModal = (p: ChannelPreset) => {
    setEditingPreset(p);
    setEditName(p.name);
    setEditCategory(p.category || 'General');
    setEditDesc(p.description);
  };

  const selectedChannelObj = config.channels.find((c) => c.ch === targetCh) ?? config.channels[0];

  return (
    <div className="space-y-5">
      {/* Recall Target & Search Toolbar */}
      <Panel
        title="M32 Channel Strip Preset Library"
        subtitle="Reusable starting-point channel strips (HPF, 4-band PEQ, Gate & Compressor). Always refine by listening in the room."
        icon={Bookmark}
        accent="accent"
        actions={
          <Button
            variant="primary"
            size="sm"
            icon={<Plus className="h-3.5 w-3.5" />}
            onClick={openCreateModal}
          >
            Save Scene Channel as Preset
          </Button>
        }
        bodyClassName="space-y-4"
      >
        {/* Target Channel Recall Bar */}
        <div className="panel-inset flex flex-col gap-3 p-3.5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <span className="label-caps text-accent">Recall Target Channel:</span>
            <Select
              aria-label="Target channel to apply preset"
              value={String(targetCh)}
              onChange={(e) => setTargetCh(Number(e.target.value))}
              className="w-60 font-mono text-xs font-semibold"
            >
              {config.channels.map((c) => (
                <option key={c.ch} value={c.ch}>
                  Ch {String(c.ch).padStart(2, '0')} · {c.name} ({c.source})
                </option>
              ))}
            </Select>
          </div>

          <Checkbox
            checked={preservePatch}
            onChange={setPreservePatch}
            label="Keep target channel's physical input source, custom name/colour & DCA/Mute groups"
          />
        </div>

        {/* Search + Category Pills */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-1.5">
            {allCategories
              .filter((c) => c === 'All' || presets.some((p) => p.category.toLowerCase() === c.toLowerCase()))
              .map((cat) => {
                const active = category === cat;
                const count =
                  cat === 'All'
                    ? presets.length
                    : presets.filter((p) => p.category.toLowerCase() === cat.toLowerCase()).length;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition',
                      active
                        ? 'border-accent bg-accent/15 text-accent shadow-glow'
                        : 'border-line bg-surface-2 text-muted hover:border-accent/40 hover:text-fg',
                    )}
                  >
                    {cat}
                    <span className="rounded-full bg-surface px-1.5 text-[10px] text-subtle">{count}</span>
                  </button>
                );
              })}
          </div>

          <SearchInput
            value={query}
            onChange={setQuery}
            placeholder="Search presets (vocal, kick, bass…)"
            className="w-full sm:w-64"
          />
        </div>
      </Panel>

      {/* Preset Cards Grid */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={Bookmark}
          title={presets.length === 0 ? 'No channel presets saved yet' : 'No presets match your filter'}
          description={
            presets.length === 0
              ? 'Save any dialed M32 channel from your active configuration to build your reusable strip library.'
              : 'Try clearing your search query or switching category filters.'
          }
          action={
            presets.length === 0 ? (
              <Button variant="primary" icon={<Plus className="h-4 w-4" />} onClick={openCreateModal}>
                Save Channel as Preset
              </Button>
            ) : (
              <Button
                variant="secondary"
                onClick={() => {
                  setQuery('');
                  setCategory('All');
                }}
              >
                Reset filters
              </Button>
            )
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((preset, idx) => {
            const c = preset.channel;
            return (
              <motion.div
                key={preset.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(idx * 0.03, 0.25), duration: 0.25 }}
              >
                <Panel
                  className="flex h-full flex-col justify-between"
                  bodyClassName="flex h-full flex-col justify-between gap-4 p-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-display text-lg font-bold text-fg">{preset.name}</h3>
                        <p className="text-[11px] text-subtle">Updated {timeAgo(preset.updatedAt)}</p>
                      </div>
                      <Badge tone="accent">{preset.category || 'General'}</Badge>
                    </div>

                    {preset.description && (
                      <p className="text-xs leading-relaxed text-muted">{preset.description}</p>
                    )}

                    {/* Mini EQ Curve Preview */}
                    <EqCurve
                      compact
                      height={84}
                      bands={c.eq.bands}
                      eqOn={c.eq.on}
                      hpfOn={c.hpfOn}
                      hpfFreq={c.hpfFreq}
                    />

                    {/* Processing Summary Pills */}
                    <div className="flex flex-wrap gap-1.5">
                      <Badge tone="neutral">Gain {c.gainDb > 0 ? `+${c.gainDb}` : c.gainDb} dB</Badge>
                      {c.phantom && <Badge tone="danger">+48V</Badge>}
                      {c.hpfOn && <Badge tone="accent">HPF {formatHz(c.hpfFreq)}</Badge>}
                      {c.gate.on && (
                        <Badge tone="led">
                          {c.gate.mode} {c.gate.threshold} dB
                        </Badge>
                      )}
                      {c.comp.on && (
                        <Badge tone="amber">
                          Comp {c.comp.ratio}:1 @ {c.comp.threshold} dB
                        </Badge>
                      )}
                      <Badge tone="neutral">Fader {formatDb(c.faderDb)}</Badge>
                    </div>
                  </div>

                  {/* Card Footer Actions */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line/60 pt-3">
                    <Button
                      variant="primary"
                      size="sm"
                      icon={<SlidersHorizontal className="h-3.5 w-3.5" />}
                      onClick={() => onApplyPresetToChannel(targetCh, preset, preservePatch)}
                    >
                      Apply to Ch {String(targetCh).padStart(2, '0')} ({selectedChannelObj.name.slice(0, 12)})
                    </Button>

                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openEditModal(preset)}
                        title="Rename / edit preset"
                        aria-label={`Edit preset ${preset.name}`}
                      >
                        <Edit3 className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => onDeletePreset(preset)}
                        title="Delete preset"
                        aria-label={`Delete preset ${preset.name}`}
                        className="text-danger hover:bg-danger/15 hover:text-danger"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </Panel>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Create Preset from Scene Channel Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Save Scene Channel as Library Preset"
        description="Captures the selected channel's preamp, HPF, 4-band EQ, gate, compressor & fader settings."
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              icon={<Bookmark className="h-4 w-4" />}
              disabled={!newName.trim()}
              onClick={() => {
                const src = config.channels.find((c) => c.ch === sourceChNum);
                if (!src) return;
                onCreatePresetFromChannel(src, {
                  name: newName,
                  category: newCategory,
                  description: newDesc,
                });
                setCreateOpen(false);
              }}
            >
              Save Preset
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Field label="Source Channel from Current Scene">
            <Select
              value={String(sourceChNum)}
              onChange={(e) => {
                const num = Number(e.target.value);
                setSourceChNum(num);
                const found = config.channels.find((c) => c.ch === num);
                if (found) {
                  setNewName(
                    found.name && !/^Ch\s*\d+$/i.test(found.name)
                      ? `${found.name} – Starting Point`
                      : `Channel ${found.ch} Preset`,
                  );
                }
              }}
            >
              {config.channels.map((c) => (
                <option key={c.ch} value={c.ch}>
                  Ch {String(c.ch).padStart(2, '0')} · {c.name} ({c.source})
                </option>
              ))}
            </Select>
          </Field>

          <Field label="Preset Name">
            <Input
              value={newName}
              maxLength={60}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="e.g. Snare Top – Punch & Snap"
              autoFocus
            />
          </Field>

          <Field label="Category">
            <Select value={newCategory} onChange={(e) => setNewCategory(e.target.value)}>
              {STANDARD_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </Select>
          </Field>

          <Field label="Description">
            <Textarea
              rows={3}
              maxLength={1000}
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="Notes on microphone, HPF, EQ cuts/boosts, dynamics…"
            />
          </Field>
        </div>
      </Modal>

      {/* Edit / Rename Preset Modal */}
      <Modal
        open={!!editingPreset}
        onClose={() => setEditingPreset(null)}
        title="Rename / Edit Channel Preset"
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setEditingPreset(null)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              disabled={!editName.trim()}
              onClick={() => {
                if (!editingPreset) return;
                onUpdatePresetMeta(editingPreset, {
                  name: editName,
                  category: editCategory,
                  description: editDesc,
                });
                setEditingPreset(null);
              }}
            >
              Save Changes
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Field label="Preset Name">
            <Input
              value={editName}
              maxLength={60}
              onChange={(e) => setEditName(e.target.value)}
              autoFocus
            />
          </Field>
          <Field label="Category">
            <Select value={editCategory} onChange={(e) => setEditCategory(e.target.value)}>
              {Array.from(new Set([...STANDARD_CATEGORIES, editCategory])).map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Description">
            <Textarea
              rows={3}
              maxLength={1000}
              value={editDesc}
              onChange={(e) => setEditDesc(e.target.value)}
            />
          </Field>
        </div>
      </Modal>
    </div>
  );
}
