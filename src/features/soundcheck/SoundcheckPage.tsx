import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  Boxes,
  Cable,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Circle,
  ClipboardCheck,
  Crosshair,
  Headphones,
  Mic,
  Music,
  PartyPopper,
  Plus,
  RotateCcw,
  Server,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Speaker,
  Trash2,
  type LucideIcon,
} from 'lucide-react';
import {
  Badge,
  Button,
  EmptyState,
  Field,
  Input,
  Modal,
  Page,
  PageHeader,
  Panel,
  Select,
  Spinner,
  Textarea,
  useConfirm,
  useToast,
} from '@/components/ui';
import {
  SOUNDCHECK_CATEGORIES,
  calculateSoundcheckProgress,
  getNextIncompleteTask,
  newSoundcheckSession,
  setCategoryCompleted,
  type SoundcheckIconName,
} from '@/data/soundcheck';
import { useEvents, useSoundchecks } from '@/lib/hooks';
import { repo } from '@/lib/repo';
import type { SoundcheckSession } from '@/lib/types';
import { cn, errorMessage, timeAgo } from '@/lib/utils';

const CAT_ICONS: Record<SoundcheckIconName, LucideIcon> = {
  Boxes,
  Cable,
  Mic,
  Server,
  SlidersHorizontal,
  Headphones,
  Speaker,
  AlertTriangle,
  Sparkles,
  Music,
  ShieldCheck,
};

export default function SoundcheckPage() {
  const sessions = useSoundchecks();
  const events = useEvents();
  const [params, setParams] = useSearchParams();
  const toast = useToast();
  const confirm = useConfirm();

  const [selectedId, setSelectedId] = useState<string | null>(params.get('session'));
  const [openCats, setOpenCats] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(SOUNDCHECK_CATEGORIES.map((c, i) => [c.id, i < 3])),
  );
  const [focusMode, setFocusMode] = useState(false);

  // Create modal
  const [createOpen, setCreateOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newEventId, setNewEventId] = useState<string>(params.get('event') ?? '');

  useEffect(() => {
    if (!sessions) return;
    const urlSession = params.get('session');
    if (urlSession && sessions.some((s) => s.id === urlSession)) {
      setSelectedId(urlSession);
    } else if (!selectedId && sessions.length > 0) {
      setSelectedId(sessions[0].id);
    }
  }, [sessions, params, selectedId]);

  const active = useMemo(
    () => sessions?.find((s) => s.id === selectedId) ?? null,
    [sessions, selectedId],
  );

  const progress = useMemo(
    () => calculateSoundcheckProgress(active?.completed ?? {}),
    [active?.completed],
  );

  const nextTask = useMemo(
    () => getNextIncompleteTask(active?.completed ?? {}),
    [active?.completed],
  );

  const saveSession = async (next: SoundcheckSession) => {
    try {
      await repo.soundchecks.save(next, { silent: true });
    } catch (e) {
      toast.error('Could not save progress', errorMessage(e));
    }
  };

  const handleCreate = async () => {
    const linkedEvt = events?.find((e) => e.id === newEventId);
    const title =
      newName.trim() || (linkedEvt ? `${linkedEvt.name} – Soundcheck` : 'Live Soundcheck Session');
    const created = newSoundcheckSession({ name: title, eventId: newEventId || null });
    const saved = await repo.soundchecks.save(created);
    setSelectedId(saved.id);
    setParams({ session: saved.id }, { replace: true });
    setCreateOpen(false);
    setNewName('');
    toast.success('Soundcheck session created');
  };

  const toggleTask = (taskId: string) => {
    if (!active) return;
    const completed = { ...active.completed };
    if (completed[taskId]) delete completed[taskId];
    else completed[taskId] = true;
    saveSession({ ...active, completed });
  };

  const handleMarkCategory = (catId: string, done: boolean) => {
    if (!active) return;
    saveSession({ ...active, completed: setCategoryCompleted(active.completed, catId, done) });
  };

  const handleReset = async () => {
    if (!active) return;
    const ok = await confirm({
      title: 'Reset all ticked soundcheck tasks?',
      description: 'Every checkbox in this session will be unchecked so you can run the check again.',
      confirmLabel: 'Reset Progress',
      danger: true,
    });
    if (!ok) return;
    await repo.soundchecks.save({ ...active, completed: {} });
    toast.info('Soundcheck progress reset');
  };

  const handleDelete = async (session: SoundcheckSession) => {
    const ok = await confirm({
      title: `Delete "${session.name}"?`,
      description: 'This soundcheck session will be permanently removed.',
      confirmLabel: 'Delete session',
      danger: true,
    });
    if (!ok) return;
    await repo.soundchecks.remove(session.id);
    if (selectedId === session.id) setSelectedId(null);
    toast.info('Session deleted');
  };

  return (
    <Page>
      <PageHeader
        eyebrow="Structured Pre-Show Verification"
        title="Interactive Soundcheck Assistant"
        subtitle="11-stage FOH & monitor engineering checklist covering equipment, AES50 stagebox, gain staging, wedges, Main PA, feedback ring-out, FX and final show readiness."
        icon={ClipboardCheck}
        image="soundcheck"
        actions={
          <Button variant="primary" icon={<Plus className="h-4 w-4" />} onClick={() => setCreateOpen(true)}>
            New Soundcheck Session
          </Button>
        }
      />

      {!sessions ? (
        <Spinner label="Loading soundcheck sessions…" />
      ) : sessions.length === 0 ? (
        <EmptyState
          icon={ClipboardCheck}
          title="No soundcheck sessions yet"
          description="Start an interactive 11-stage live soundcheck session and save your progress automatically as you work through the rig."
          action={
            <Button variant="primary" icon={<Plus className="h-4 w-4" />} onClick={handleCreate}>
              Start First Soundcheck
            </Button>
          }
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
          {/* Sessions Sidebar */}
          <Panel title="Saved Sessions" accent="accent" bodyClassName="p-3 space-y-2">
            {sessions.map((s) => {
              const p = calculateSoundcheckProgress(s.completed);
              const isSel = s.id === active?.id;
              return (
                <div
                  key={s.id}
                  className={cn(
                    'rounded-xl border p-3 transition',
                    isSel ? 'border-accent bg-accent/10 shadow-glow' : 'border-line/60 bg-surface-2/60',
                  )}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedId(s.id);
                      setParams({ session: s.id }, { replace: true });
                    }}
                    className="w-full text-left"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-semibold text-fg">{s.name}</span>
                      <span className="font-lcd text-xs text-accent">{p.percentage}%</span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-surface-3">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-accent to-led"
                        style={{ width: `${p.percentage}%` }}
                      />
                    </div>
                    <p className="mt-1.5 text-[10px] text-subtle">
                      {p.completedTasks}/{p.totalTasks} tasks · {timeAgo(s.updatedAt)}
                    </p>
                  </button>
                  <div className="mt-2 flex justify-end">
                    <button
                      type="button"
                      onClick={() => handleDelete(s)}
                      className="text-[11px] text-subtle hover:text-danger"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </Panel>

          {/* Active Session Checklist */}
          {active && (
            <div className="space-y-5">
              {/* Progress Meter Header */}
              <Panel
                title={active.name}
                subtitle={`${progress.completedTasks} of ${progress.totalTasks} checks completed across ${progress.totalCategories} stages`}
                accent={progress.isComplete ? 'led' : 'amber'}
                screws
                actions={
                  <div className="flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      variant={focusMode ? 'amber' : 'secondary'}
                      icon={<Crosshair className="h-3.5 w-3.5" />}
                      onClick={() => setFocusMode((f) => !f)}
                    >
                      {focusMode ? 'Exit Focus Mode' : 'Next-Task Focus'}
                    </Button>
                    <Button size="sm" variant="ghost" icon={<RotateCcw className="h-3.5 w-3.5" />} onClick={handleReset}>
                      Reset
                    </Button>
                  </div>
                }
              >
                <div className="flex flex-wrap items-center gap-6">
                  <div className="lcd flex h-20 w-28 flex-col items-center justify-center">
                    <span className="text-2xl font-bold">{progress.percentage}%</span>
                    <span className="text-[9px] uppercase tracking-widest opacity-80">READY</span>
                  </div>
                  <div className="min-w-[220px] flex-1">
                    <div className="h-3 overflow-hidden rounded-full bg-surface-3">
                      <motion.div
                        className="h-full rounded-full bg-gradient-to-r from-accent via-amber to-led"
                        initial={{ width: 0 }}
                        animate={{ width: `${progress.percentage}%` }}
                        transition={{ duration: 0.4 }}
                      />
                    </div>
                    {progress.isComplete ? (
                      <motion.p
                        initial={{ scale: 0.95, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="mt-2 flex items-center gap-2 text-sm font-bold text-led"
                      >
                        <PartyPopper className="h-4 w-4" /> All 11 soundcheck stages complete — FOH & Stage ready for doors!
                      </motion.p>
                    ) : (
                      nextTask && (
                        <p className="mt-2 text-xs text-muted">
                          <strong className="text-accent">Up next ({nextTask.category.title}):</strong> {nextTask.task.text}
                        </p>
                      )
                    )}
                  </div>
                </div>

                {/* Focus Mode Card */}
                {focusMode && nextTask && (
                  <div className="mt-4 rounded-2xl border border-amber/40 bg-amber/10 p-5">
                    <Badge tone="amber">
                      Stage: {nextTask.category.title} ({nextTask.remainingCount} remaining)
                    </Badge>
                    <h4 className="mt-2 font-display text-xl font-bold text-fg">{nextTask.task.text}</h4>
                    <p className="mt-1.5 text-xs leading-relaxed text-muted">
                      <strong className="text-accent">Pro Engineering Tip:</strong> {nextTask.task.tip}
                    </p>
                    <Button
                      variant="primary"
                      className="mt-4"
                      icon={<CheckCircle2 className="h-4 w-4" />}
                      onClick={() => toggleTask(nextTask.task.id)}
                    >
                      Mark Task Complete & Advance
                    </Button>
                  </div>
                )}
              </Panel>

              {/* 11 Expandable Categories */}
              {SOUNDCHECK_CATEGORIES.map((cat) => {
                const catProg = progress.byCategory[cat.id];
                const Icon = CAT_ICONS[cat.icon];
                const expanded = !!openCats[cat.id];
                return (
                  <section key={cat.id} className="panel overflow-hidden">
                    <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5">
                      <button
                        type="button"
                        onClick={() => setOpenCats((o) => ({ ...o, [cat.id]: !expanded }))}
                        className="flex min-w-0 flex-1 items-center gap-3 text-left"
                      >
                        {expanded ? (
                          <ChevronDown className="h-4 w-4 text-accent" />
                        ) : (
                          <ChevronRight className="h-4 w-4 text-subtle" />
                        )}
                        <span
                          className={cn(
                            'grid h-9 w-9 shrink-0 place-items-center rounded-xl border',
                            catProg.isComplete
                              ? 'border-led/40 bg-led/15 text-led'
                              : 'border-accent/30 bg-accent/10 text-accent',
                          )}
                        >
                          <Icon className="h-4 w-4" />
                        </span>
                        <div className="min-w-0">
                          <h3 className="font-display text-base font-bold text-fg">{cat.title}</h3>
                          <p className="truncate text-xs text-subtle">{cat.summary}</p>
                        </div>
                      </button>

                      <div className="flex items-center gap-2">
                        <Badge tone={catProg.isComplete ? 'led' : 'neutral'}>
                          {catProg.completed}/{catProg.total}
                        </Badge>
                        <Button
                          size="xs"
                          variant="ghost"
                          onClick={() => handleMarkCategory(cat.id, !catProg.isComplete)}
                        >
                          {catProg.isComplete ? 'Uncheck' : 'Complete All'}
                        </Button>
                      </div>
                    </div>

                    {expanded && (
                      <div className="space-y-2 border-t border-line/50 p-4">
                        {cat.tasks.map((task) => {
                          const done = !!active.completed[task.id];
                          return (
                            <div
                              key={task.id}
                              className={cn(
                                'rounded-xl border p-3 transition',
                                done
                                  ? 'border-led/30 bg-led/5'
                                  : 'border-line/60 bg-surface-2/60 hover:border-accent/40',
                              )}
                            >
                              <button
                                type="button"
                                onClick={() => toggleTask(task.id)}
                                className="flex w-full items-start gap-3 text-left"
                              >
                                {done ? (
                                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-led" />
                                ) : (
                                  <Circle className="mt-0.5 h-5 w-5 shrink-0 text-subtle" />
                                )}
                                <div>
                                  <p className={cn('text-sm font-medium text-fg', done && 'text-muted line-through')}>
                                    {task.text}
                                  </p>
                                  <p className="mt-1 text-xs text-muted">{task.tip}</p>
                                </div>
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </section>
                );
              })}

              <Panel title="Soundcheck Session Notes" accent="accent">
                <Textarea
                  rows={4}
                  value={active.notes}
                  onChange={(e) => saveSession({ ...active, notes: e.target.value })}
                  placeholder="Record problem frequencies notched out, bad cables swapped, headamp trims…"
                />
              </Panel>
            </div>
          )}
        </div>
      )}

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="New Soundcheck Session"
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleCreate}>
              Start Session
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Field label="Session Name">
            <Input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="e.g. Sunday Morning Band Check"
              autoFocus
            />
          </Field>
          <Field label="Link to Event (Optional)">
            <Select value={newEventId} onChange={(e) => setNewEventId(e.target.value)}>
              <option value="">— Standalone session —</option>
              {events?.map((ev) => (
                <option key={ev.id} value={ev.id}>
                  {ev.name} ({ev.date})
                </option>
              ))}
            </Select>
          </Field>
        </div>
      </Modal>
    </Page>
  );
}
