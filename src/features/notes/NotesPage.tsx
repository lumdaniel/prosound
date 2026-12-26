import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Copy,
  Download,
  NotebookPen,
  Pin,
  Plus,
  Save,
  Tag,
  Trash2,
} from 'lucide-react';
import {
  Badge,
  Button,
  EmptyState,
  Field,
  Input,
  Page,
  PageHeader,
  Panel,
  SearchInput,
  Spinner,
  Textarea,
  useConfirm,
  useToast,
} from '@/components/ui';
import { useNotes } from '@/lib/hooks';
import { repo } from '@/lib/repo';
import type { Note } from '@/lib/types';
import { cn, downloadFile, errorMessage, matchesQuery, slugify, timeAgo, uid } from '@/lib/utils';

const QUICK_TEMPLATES: { label: string; title: string; tags: string[]; body: string }[] = [
  {
    label: 'Venue Acoustic Notes',
    title: 'Venue Acoustic & Room EQ Notes',
    tags: ['venue', 'tuning', 'PA'],
    body: `Room dimensions & surfaces:\n- \n\nProblem frequencies noticed:\n- Low-mid buildup around: \n- Slapback / reflections: \n\nMain LR system EQ adjustments:\n- \n\nSubwoofer placement & polarity/delay notes:\n- `,
  },
  {
    label: 'Post-Show Debrief',
    title: 'Post-Show Mix & Technical Debrief',
    tags: ['debrief', 'workflow'],
    body: `What worked well:\n- \n\nIssues encountered during show:\n- \n\nEquipment / cables needing attention:\n- \n\nChanges for next service / concert:\n- `,
  },
  {
    label: 'Artist / Pastor Preferences',
    title: 'Performer Monitor & Vocal Preferences',
    tags: ['monitors', 'vocals'],
    body: `Lead Vocal / Speaker:\n- Mic & channel: \n- Wedge / IEM balance preference: \n- Reverb in monitors? (Usually dry for speech, light plate/hall in IEMs): \n\nBand notes:\n- `,
  },
];

export default function NotesPage() {
  const notes = useNotes();
  const [params, setParams] = useSearchParams();
  const toast = useToast();
  const confirm = useConfirm();

  const [query, setQuery] = useState('');
  const [tagFilter, setTagFilter] = useState<string>('all');
  const [selectedId, setSelectedId] = useState<string | null>(params.get('id'));
  const [draft, setDraft] = useState<Note | null>(null);
  const [tagInput, setTagInput] = useState('');
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);

  const allTags = useMemo(() => {
    const s = new Set<string>();
    notes?.forEach((n) => n.tags.forEach((t) => s.add(t)));
    return [...s].sort();
  }, [notes]);

  const filtered = useMemo(() => {
    if (!notes) return [];
    return [...notes]
      .filter((n) => (tagFilter === 'all' ? true : n.tags.includes(tagFilter)))
      .filter((n) => matchesQuery(`${n.title} ${n.body} ${n.tags.join(' ')}`, query))
      .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.updatedAt - a.updatedAt);
  }, [notes, query, tagFilter]);

  useEffect(() => {
    const urlId = params.get('id');
    if (urlId && notes?.some((n) => n.id === urlId)) {
      setSelectedId(urlId);
    } else if (!selectedId && filtered.length > 0) {
      setSelectedId(filtered[0].id);
    }
  }, [params, notes, filtered, selectedId]);

  useEffect(() => {
    if (!notes) return;
    const found = notes.find((n) => n.id === selectedId) ?? null;
    setDraft(found ? { ...found, tags: [...found.tags] } : null);
    setDirty(false);
  }, [selectedId, notes]);

  // Debounced autosave
  useEffect(() => {
    if (!dirty || !draft || !draft.title.trim()) return;
    const timer = setTimeout(async () => {
      try {
        setSaving(true);
        await repo.notes.save(draft, { silent: true });
        setDirty(false);
      } catch (e) {
        toast.error('Autosave failed', errorMessage(e));
      } finally {
        setSaving(false);
      }
    }, 650);
    return () => clearTimeout(timer);
  }, [draft, dirty, toast]);

  const createNote = async (preset?: (typeof QUICK_TEMPLATES)[number]) => {
    const now = Date.now();
    const fresh: Note = {
      id: uid('note'),
      title: preset?.title ?? 'Untitled Engineering Note',
      body: preset?.body ?? '',
      tags: preset?.tags ?? ['general'],
      pinned: false,
      createdAt: now,
      updatedAt: now,
    };
    try {
      await repo.notes.save(fresh);
      setSelectedId(fresh.id);
      setParams({ id: fresh.id }, { replace: true });
      toast.success('Note created');
    } catch (e) {
      toast.error('Could not create note', errorMessage(e));
    }
  };

  const saveNow = async () => {
    if (!draft) return;
    try {
      setSaving(true);
      await repo.notes.save(draft);
      setDirty(false);
      toast.success('Note saved');
    } catch (e) {
      toast.error('Validation error', errorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  const togglePin = async (note: Note) => {
    try {
      await repo.notes.save({ ...note, pinned: !note.pinned });
    } catch (e) {
      toast.error('Could not update pin', errorMessage(e));
    }
  };

  const duplicateNote = async () => {
    if (!draft) return;
    const now = Date.now();
    const copy: Note = {
      ...draft,
      id: uid('note'),
      title: `${draft.title} (Copy)`,
      createdAt: now,
      updatedAt: now,
    };
    await repo.notes.save(copy);
    setSelectedId(copy.id);
    toast.success('Note duplicated');
  };

  const deleteNote = async (note: Note) => {
    const ok = await confirm({
      title: `Delete "${note.title}"?`,
      description: 'This note will be permanently removed from your local database.',
      confirmLabel: 'Delete note',
      danger: true,
    });
    if (!ok) return;
    await repo.notes.remove(note.id);
    if (selectedId === note.id) setSelectedId(null);
    toast.info('Note deleted');
  };

  const addTag = () => {
    if (!draft) return;
    const clean = tagInput.trim().toLowerCase().slice(0, 24);
    if (!clean || draft.tags.includes(clean)) {
      setTagInput('');
      return;
    }
    setDraft({ ...draft, tags: [...draft.tags, clean] });
    setDirty(true);
    setTagInput('');
  };

  const removeTag = (t: string) => {
    if (!draft) return;
    setDraft({ ...draft, tags: draft.tags.filter((x) => x !== t) });
    setDirty(true);
  };

  const exportMarkdown = () => {
    if (!draft) return;
    const md = `# ${draft.title}\n\nTags: ${draft.tags.join(', ') || 'none'}\nUpdated: ${new Date(draft.updatedAt).toLocaleString()}\n\n---\n\n${draft.body}\n`;
    downloadFile(`${slugify(draft.title)}.md`, md, 'text/markdown');
    toast.success('Exported Markdown file');
  };

  return (
    <Page>
      <PageHeader
        eyebrow="Engineering Logbook"
        title="Show & Venue Notes"
        subtitle="Record room resonances, performer monitor preferences, console recall reminders and post-show debriefs."
        icon={NotebookPen}
        image="console"
        compact
        actions={
          <div className="flex flex-wrap gap-2">
            {QUICK_TEMPLATES.map((tpl) => (
              <Button key={tpl.label} size="sm" variant="secondary" onClick={() => createNote(tpl)}>
                + {tpl.label}
              </Button>
            ))}
            <Button variant="primary" icon={<Plus className="h-4 w-4" />} onClick={() => createNote()}>
              New Note
            </Button>
          </div>
        }
      />

      {!notes ? (
        <Spinner label="Loading engineering notes…" />
      ) : notes.length === 0 ? (
        <EmptyState
          icon={NotebookPen}
          title="No engineering notes yet"
          description="Keep a logbook of room EQ curves, pastor/singer monitor requests, wireless frequencies and post-show reminders."
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <Button variant="primary" icon={<Plus className="h-4 w-4" />} onClick={() => createNote()}>
                Create Blank Note
              </Button>
              <Button variant="secondary" onClick={() => createNote(QUICK_TEMPLATES[0])}>
                Use Venue Acoustic Template
              </Button>
            </div>
          }
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
          <Panel title={`Logbook (${filtered.length})`} bodyClassName="p-3 space-y-3" accent="accent">
            <SearchInput value={query} onChange={setQuery} placeholder="Search notes or tags…" />
            {allTags.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setTagFilter('all')}
                  className={cn(
                    'rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition',
                    tagFilter === 'all' ? 'border-accent bg-accent/15 text-accent' : 'border-line text-subtle hover:text-fg',
                  )}
                >
                  All
                </button>
                {allTags.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTagFilter(t === tagFilter ? 'all' : t)}
                    className={cn(
                      'rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition',
                      tagFilter === t ? 'border-accent bg-accent/15 text-accent' : 'border-line text-subtle hover:text-fg',
                    )}
                  >
                    #{t}
                  </button>
                ))}
              </div>
            )}

            <div className="max-h-[62vh] space-y-2 overflow-y-auto pr-1">
              {filtered.map((n) => {
                const active = n.id === selectedId;
                return (
                  <motion.button
                    key={n.id}
                    type="button"
                    layout
                    onClick={() => {
                      setSelectedId(n.id);
                      setParams({ id: n.id }, { replace: true });
                    }}
                    className={cn(
                      'w-full rounded-xl border p-3 text-left transition',
                      active
                        ? 'border-accent/60 bg-accent/10 shadow-glow'
                        : 'border-line/70 bg-surface-2/60 hover:border-accent/30',
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="truncate text-sm font-semibold text-fg">{n.title}</p>
                      {n.pinned && <Pin className="h-3.5 w-3.5 shrink-0 text-amber" />}
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs text-muted">{n.body || 'Empty note…'}</p>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <div className="flex flex-wrap gap-1">
                        {n.tags.slice(0, 3).map((t) => (
                          <span key={t} className="rounded bg-surface-3 px-1.5 py-0.5 font-mono text-[10px] text-subtle">
                            #{t}
                          </span>
                        ))}
                      </div>
                      <span className="text-[10px] text-subtle">{timeAgo(n.updatedAt)}</span>
                    </div>
                  </motion.button>
                );
              })}
              {filtered.length === 0 && <p className="py-6 text-center text-xs text-muted">No notes match your filter.</p>}
            </div>
          </Panel>

          {draft ? (
            <Panel
              title={
                <div className="flex items-center gap-2">
                  <span>Editor</span>
                  <Badge tone={dirty ? 'amber' : 'led'} dot>
                    {saving ? 'Saving…' : dirty ? 'Unsaved changes' : 'Saved'}
                  </Badge>
                </div>
              }
              actions={
                <div className="flex flex-wrap items-center gap-1.5">
                  <Button
                    size="sm"
                    variant={draft.pinned ? 'amber' : 'ghost'}
                    icon={<Pin className="h-3.5 w-3.5" />}
                    onClick={() => togglePin(draft)}
                  >
                    {draft.pinned ? 'Pinned' : 'Pin'}
                  </Button>
                  <Button size="sm" variant="ghost" icon={<Copy className="h-3.5 w-3.5" />} onClick={duplicateNote}>
                    Duplicate
                  </Button>
                  <Button size="sm" variant="ghost" icon={<Download className="h-3.5 w-3.5" />} onClick={exportMarkdown}>
                    .md
                  </Button>
                  <Button size="sm" variant="primary" icon={<Save className="h-3.5 w-3.5" />} loading={saving} onClick={saveNow}>
                    Save
                  </Button>
                  <Button size="sm" variant="danger" icon={<Trash2 className="h-3.5 w-3.5" />} onClick={() => deleteNote(draft)}>
                    Delete
                  </Button>
                </div>
              }
              accent="amber"
              screws
            >
              <div className="space-y-4">
                <Field label="Note title">
                  <Input
                    value={draft.title}
                    onChange={(e) => {
                      setDraft({ ...draft, title: e.target.value });
                      setDirty(true);
                    }}
                    placeholder="Note title…"
                    className="font-display text-lg font-bold"
                  />
                </Field>

                <div className="flex flex-wrap items-center gap-2">
                  <Tag className="h-3.5 w-3.5 text-subtle" />
                  {draft.tags.map((t) => (
                    <Badge key={t} tone="accent">
                      #{t}
                      <button
                        type="button"
                        onClick={() => removeTag(t)}
                        className="ml-1 text-xs opacity-70 hover:opacity-100"
                        aria-label={`Remove tag ${t}`}
                      >
                        ×
                      </button>
                    </Badge>
                  ))}
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      addTag();
                    }}
                    className="inline-flex items-center gap-1"
                  >
                    <input
                      value={tagInput}
                      onChange={(e) => setTagInput(e.target.value)}
                      placeholder="Add tag + Enter"
                      className="h-7 rounded-md border border-line bg-surface-2 px-2 text-xs text-fg outline-none focus:border-accent"
                    />
                  </form>
                </div>

                <Field label="Engineering notes">
                  <Textarea
                    rows={16}
                    value={draft.body}
                    onChange={(e) => {
                      setDraft({ ...draft, body: e.target.value });
                      setDirty(true);
                    }}
                    placeholder="Write room tuning measurements, channel notes, monitor cues, wireless frequencies…"
                    className="font-mono text-xs leading-relaxed"
                  />
                </Field>
              </div>
            </Panel>
          ) : (
            <EmptyState icon={NotebookPen} title="Select a note" description="Choose a note from the logbook or create a new one." />
          )}
        </div>
      )}
    </Page>
  );
}
