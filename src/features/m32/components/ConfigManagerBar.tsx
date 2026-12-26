import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarDays,
  Copy,
  Download,
  Edit3,
  ExternalLink,
  Plus,
  RotateCcw,
  Save,
  SlidersHorizontal,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { Badge, Button, Field, Input, Led, Modal, Select, Textarea } from '@/components/ui';
import type { ConsoleConfig, EventProject } from '@/lib/types';
import { downloadFile, slugify, timeAgo } from '@/lib/utils';

export interface ConfigManagerBarProps {
  configs: ConsoleConfig[];
  working: ConsoleConfig;
  savedBaseline?: ConsoleConfig;
  events: EventProject[];
  isDirty: boolean;
  saving?: boolean;
  onSelectConfig: (id: string) => void;
  onSave: () => void;
  onRevert: () => void;
  onCreateNew: (opts: { name: string; description: string; eventId: string | null; template: 'blank' | 'band' }) => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onUpdateMeta: (patch: { name?: string; description?: string; eventId?: string | null }) => void;
}

export function ConfigManagerBar({
  configs,
  working,
  savedBaseline,
  events,
  isDirty,
  saving,
  onSelectConfig,
  onSave,
  onRevert,
  onCreateNew,
  onDuplicate,
  onDelete,
  onUpdateMeta,
}: ConfigManagerBarProps) {
  const [newOpen, setNewOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newEventId, setNewEventId] = useState<string>('');
  const [newTemplate, setNewTemplate] = useState<'blank' | 'band'>('band');

  const [editOpen, setEditOpen] = useState(false);
  const [editName, setEditName] = useState(working.name);
  const [editDesc, setEditDesc] = useState(working.description);

  const openEditModal = () => {
    setEditName(working.name);
    setEditDesc(working.description);
    setEditOpen(true);
  };

  const handleCreateSubmit = () => {
    const trimmed = newName.trim() || (newTemplate === 'band' ? 'Live Band – DL16 Scene' : 'New M32 Scene');
    onCreateNew({
      name: trimmed,
      description: newDesc.trim(),
      eventId: newEventId || null,
      template: newTemplate,
    });
    setNewOpen(false);
    setNewName('');
    setNewDesc('');
    setNewEventId('');
  };

  const handleEditSubmit = () => {
    const trimmed = editName.trim();
    if (!trimmed) return;
    onUpdateMeta({ name: trimmed.slice(0, 80), description: editDesc.slice(0, 2000) });
    setEditOpen(false);
  };

  const handleExportJson = () => {
    downloadFile(
      `m32-scene-${slugify(working.name)}.json`,
      JSON.stringify(working, null, 2),
      'application/json',
    );
  };

  const linkedEvent = events.find((e) => e.id === working.eventId);

  return (
    <>
      <section className="panel relative mb-5 overflow-hidden p-4 sm:p-5">
        <span className="screw left-2 top-2" />
        <span className="screw right-2 top-2" />
        <span className="screw bottom-2 left-2" />
        <span className="screw bottom-2 right-2" />
        <div
          className={`absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r ${
            isDirty ? 'from-amber via-amber/70 to-transparent' : 'from-accent via-led/60 to-transparent'
          }`}
        />

        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          {/* Left: Scene selector + Save state LCD */}
          <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
            <div className="min-w-[230px] flex-1 sm:max-w-xs">
              <span className="label-caps mb-1 flex items-center gap-1.5">
                <SlidersHorizontal className="h-3 w-3 text-accent" />
                Active M32 Scene / Configuration
              </span>
              <Select
                aria-label="Select M32 configuration"
                value={working.id}
                onChange={(e) => onSelectConfig(e.target.value)}
                className="font-semibold"
              >
                {configs.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.id === working.id ? working.name : c.name}
                    {c.id === working.id && isDirty ? ' • (unsaved)' : ''}
                  </option>
                ))}
              </Select>
            </div>

            {/* Event Linker */}
            <div className="min-w-[200px] sm:max-w-[250px]">
              <span className="label-caps mb-1 flex items-center justify-between gap-1.5">
                <span className="flex items-center gap-1">
                  <CalendarDays className="h-3 w-3 text-amber" />
                  Linked Event
                </span>
                {linkedEvent && (
                  <Link
                    to={`/events/${linkedEvent.id}`}
                    className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-accent hover:underline"
                  >
                    Open <ExternalLink className="h-2.5 w-2.5" />
                  </Link>
                )}
              </span>
              <Select
                aria-label="Link configuration to event"
                value={working.eventId ?? ''}
                onChange={(e) => onUpdateMeta({ eventId: e.target.value || null })}
              >
                <option value="">— No linked event —</option>
                {events.map((ev) => (
                  <option key={ev.id} value={ev.id}>
                    {ev.name} ({ev.date})
                  </option>
                ))}
              </Select>
            </div>

            {/* Status Indicator */}
            <div className="panel-inset flex items-center gap-3 px-3.5 py-2 sm:self-end">
              <Led on color={isDirty ? 'amber' : 'led'} pulse={isDirty} />
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold uppercase tracking-wider text-fg">
                    {isDirty ? 'Unsaved Changes' : 'Saved'}
                  </span>
                  {isDirty && <Badge tone="amber">Ctrl+S</Badge>}
                </div>
                <p className="truncate text-[11px] text-subtle">
                  {isDirty
                    ? 'Working copy modified — save before leaving'
                    : savedBaseline
                      ? `Updated ${timeAgo(savedBaseline.updatedAt)}`
                      : 'Ready'}
                </p>
              </div>
            </div>
          </div>

          {/* Right: Action buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant={isDirty ? 'amber' : 'primary'}
              size="sm"
              icon={<Save className="h-3.5 w-3.5" />}
              loading={saving}
              disabled={!isDirty}
              onClick={onSave}
              title="Save configuration (Ctrl+S)"
            >
              Save Scene
            </Button>
            {isDirty && (
              <Button
                variant="secondary"
                size="sm"
                icon={<RotateCcw className="h-3.5 w-3.5" />}
                onClick={onRevert}
                title="Discard unsaved edits and revert to last saved state"
              >
                Revert
              </Button>
            )}
            <div className="mx-0.5 hidden h-6 w-px bg-line sm:block" />
            <Button
              variant="secondary"
              size="sm"
              icon={<Plus className="h-3.5 w-3.5" />}
              onClick={() => setNewOpen(true)}
            >
              New
            </Button>
            <Button
              variant="secondary"
              size="sm"
              icon={<Copy className="h-3.5 w-3.5" />}
              onClick={onDuplicate}
              title="Duplicate this configuration"
            >
              Duplicate
            </Button>
            <Button
              variant="secondary"
              size="sm"
              icon={<Edit3 className="h-3.5 w-3.5" />}
              onClick={openEditModal}
              title="Rename or edit scene description"
            >
              Rename
            </Button>
            <Button
              variant="ghost"
              size="sm"
              icon={<Download className="h-3.5 w-3.5" />}
              onClick={handleExportJson}
              title="Export M32 configuration as JSON"
            >
              JSON
            </Button>
            <Button
              variant="danger"
              size="sm"
              icon={<Trash2 className="h-3.5 w-3.5" />}
              onClick={onDelete}
              title="Delete configuration"
            >
              Delete
            </Button>
          </div>
        </div>

        {/* Scene description strip */}
        {working.description && (
          <div className="mt-3 flex items-center justify-between gap-2 border-t border-line/50 pt-2.5 text-xs text-muted">
            <p className="line-clamp-2">{working.description}</p>
            <button
              type="button"
              onClick={openEditModal}
              className="shrink-0 font-medium text-accent hover:underline"
            >
              Edit notes
            </button>
          </div>
        )}
      </section>

      {/* Create New Config Modal */}
      <Modal
        open={newOpen}
        onClose={() => setNewOpen(false)}
        title="New Midas M32 Configuration"
        description="Start from a clean 32-channel console initialize or a pre-patched 16-input DL16 live band layout."
        footer={
          <>
            <Button variant="ghost" onClick={() => setNewOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" icon={<Plus className="h-4 w-4" />} onClick={handleCreateSubmit}>
              Create Configuration
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setNewTemplate('band')}
              className={`rounded-xl border p-3.5 text-left transition ${
                newTemplate === 'band'
                  ? 'border-accent bg-accent/10 shadow-glow'
                  : 'border-line bg-surface-2 hover:border-accent/40'
              }`}
            >
              <div className="flex items-center gap-2 font-display text-base font-bold text-fg">
                <Sparkles className="h-4 w-4 text-accent" />
                DL16 Live Band Starter
              </div>
              <p className="mt-1 text-xs text-muted">
                Pre-labeled 16 AES50-A channels (vocals, drums, bass, guitars, stereo keys, speech, playback), DCAs & 16 mix buses.
              </p>
            </button>
            <button
              type="button"
              onClick={() => setNewTemplate('blank')}
              className={`rounded-xl border p-3.5 text-left transition ${
                newTemplate === 'blank'
                  ? 'border-accent bg-accent/10 shadow-glow'
                  : 'border-line bg-surface-2 hover:border-accent/40'
              }`}
            >
              <div className="flex items-center gap-2 font-display text-base font-bold text-fg">
                <SlidersHorizontal className="h-4 w-4 text-amber" />
                Initialized 32-Ch Console
              </div>
              <p className="mt-1 text-xs text-muted">
                Clean factory reset: Local 1–32 unity patch, flat 4-band EQ, +48V OFF, faders at −∞ dB.
              </p>
            </button>
          </div>

          <Field label="Configuration Name" hint="Up to 80 characters (e.g. 'Sunday Worship – Main Auditorium')">
            <Input
              value={newName}
              maxLength={80}
              onChange={(e) => setNewName(e.target.value)}
              placeholder={newTemplate === 'band' ? 'Live Band – DL16 Scene' : 'New M32 Scene'}
              autoFocus
            />
          </Field>

          <Field label="Link to Event (Optional)">
            <Select value={newEventId} onChange={(e) => setNewEventId(e.target.value)}>
              <option value="">— None —</option>
              {events.map((ev) => (
                <option key={ev.id} value={ev.id}>
                  {ev.name} ({ev.date})
                </option>
              ))}
            </Select>
          </Field>

          <Field label="Scene Notes / Description">
            <Textarea
              rows={3}
              maxLength={2000}
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="Stagebox mode, sample rate (48 kHz), firmware or show notes…"
            />
          </Field>
        </div>
      </Modal>

      {/* Rename / Description Modal */}
      <Modal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="Edit Scene Name & Notes"
        description="Updates your working copy. Remember to press Save Scene (Ctrl+S) to commit."
        footer={
          <>
            <Button variant="ghost" onClick={() => setEditOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleEditSubmit} disabled={!editName.trim()}>
              Apply to Working Copy
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Field label="Scene Name">
            <Input
              value={editName}
              maxLength={80}
              onChange={(e) => setEditName(e.target.value)}
              autoFocus
            />
          </Field>
          <Field label="Scene Description & Engineer Notes">
            <Textarea
              rows={4}
              maxLength={2000}
              value={editDesc}
              onChange={(e) => setEditDesc(e.target.value)}
              placeholder="Add routing notes, FOH vs Monitor split details, or soundcheck reminders…"
            />
          </Field>
        </div>
      </Modal>
    </>
  );
}
