import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Briefcase,
  CalendarDays,
  CheckCircle2,
  Church,
  Clock,
  Copy,
  GraduationCap,
  Guitar,
  LayoutGrid,
  List,
  MapPin,
  Mic2,
  Music2,
  Plus,
  Theater,
  Trash2,
  Trophy,
  type LucideIcon,
} from 'lucide-react';
import {
  Badge,
  Button,
  EmptyState,
  Field,
  HERO_IMAGES,
  Input,
  Modal,
  Page,
  PageHeader,
  SearchInput,
  Select,
  Spinner,
  StatCard,
  Textarea,
  Toggle,
  stagger,
  useConfirm,
  useToast,
} from '@/components/ui';
import {
  EVENT_TEMPLATES,
  applyEventTemplate,
  computeEventStats,
  duplicateEventProject,
  formatCountdown,
  groupEventsByMonth,
  type EventTypeIconName,
} from '@/data/eventTemplates';
import { newEvent } from '@/lib/defaults';
import { useEvents, useSettings } from '@/lib/hooks';
import { repo } from '@/lib/repo';
import { EVENT_TYPES, type EventProject, type EventStatus, type EventType } from '@/lib/types';
import { cn, errorMessage, formatDate, matchesQuery, todayISO } from '@/lib/utils';
import { eventSchema, fieldErrors } from '@/lib/validation';

const TYPE_ICONS: Record<EventTypeIconName, LucideIcon> = {
  Church,
  Music2,
  GraduationCap,
  Theater,
  Mic2,
  Briefcase,
  Trophy,
  Guitar,
};

export default function EventsPage() {
  const events = useEvents();
  const { settings } = useSettings();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const toast = useToast();
  const confirm = useConfirm();

  const [view, setView] = useState<'grid' | 'agenda'>('grid');
  const [typeFilter, setTypeFilter] = useState<'All' | EventType>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | EventStatus>('All');
  const [query, setQuery] = useState('');

  // New event modal state
  const [modalOpen, setModalOpen] = useState(params.get('new') === '1');
  const [draft, setDraft] = useState(() =>
    newEvent({ date: todayISO(7), venue: settings.defaultVenue || '', type: 'Church live band' }),
  );
  const [useTemplate, setUseTemplate] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (params.get('new') === '1') {
      setDraft(newEvent({ date: todayISO(7), venue: settings.defaultVenue || '', type: 'Church live band' }));
      setErrors({});
      setModalOpen(true);
      params.delete('new');
      setParams(params, { replace: true });
    }
  }, [params, setParams, settings.defaultVenue]);

  const stats = useMemo(() => computeEventStats(events ?? []), [events]);

  const filtered = useMemo(() => {
    if (!events) return [];
    return [...events]
      .filter((e) => (typeFilter === 'All' ? true : e.type === typeFilter))
      .filter((e) => (statusFilter === 'All' ? true : e.status === statusFilter))
      .filter((e) => matchesQuery(`${e.name} ${e.venue} ${e.type} ${e.description}`, query))
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [events, typeFilter, statusFilter, query]);

  const monthGroups = useMemo(() => groupEventsByMonth(filtered), [filtered]);

  const openNewModal = () => {
    setDraft(newEvent({ date: todayISO(7), venue: settings.defaultVenue || '', type: 'Church live band' }));
    setUseTemplate(true);
    setErrors({});
    setModalOpen(true);
  };

  const handleCreate = async () => {
    let candidate = { ...draft, name: draft.name.trim(), venue: draft.venue.trim() };
    if (useTemplate) candidate = applyEventTemplate(candidate, candidate.type, 'replace');
    const errs = fieldErrors(eventSchema, candidate);
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    try {
      setSaving(true);
      const saved = await repo.events.save(candidate);
      setModalOpen(false);
      toast.success('Event created', `"${saved.name}" is ready for production planning.`);
      navigate(`/events/${saved.id}`);
    } catch (e) {
      toast.error('Could not create event', errorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  const handleDuplicate = async (ev: EventProject) => {
    try {
      const copy = duplicateEventProject(ev);
      const saved = await repo.events.save(copy);
      toast.success('Event duplicated', `Created "${saved.name}".`);
    } catch (e) {
      toast.error('Duplicate failed', errorMessage(e));
    }
  };

  const handleDelete = async (ev: EventProject) => {
    const ok = await confirm({
      title: `Delete "${ev.name}"?`,
      description: 'This event project and its production checklist will be permanently deleted.',
      confirmLabel: 'Delete event',
      danger: true,
    });
    if (!ok) return;
    await repo.events.remove(ev.id);
    toast.info('Event deleted');
  };

  return (
    <Page>
      <PageHeader
        eyebrow="Live Production & Show Planning"
        title="Live Sound Event Management"
        subtitle="Plan church services, live worship bands, school concerts, VIP speeches, corporate events, award ceremonies and touring music shows."
        icon={CalendarDays}
        image="events"
        actions={
          <Button variant="primary" icon={<Plus className="h-4 w-4" />} onClick={openNewModal}>
            New Event Project
          </Button>
        }
      />

      {!events ? (
        <Spinner label="Loading event projects…" />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Upcoming Events" value={stats.upcoming} icon={CalendarDays} tone="accent" />
            <StatCard label="Confirmed Shows" value={stats.confirmed} icon={CheckCircle2} tone="led" delay={0.05} />
            <StatCard label="Scheduled This Month" value={stats.thisMonth} icon={Clock} tone="amber" delay={0.1} />
            <StatCard label="Completed Shows" value={stats.completed} icon={Trophy} tone="violet" delay={0.15} />
          </div>

          {/* Filter & View Controls */}
          <div className="panel mt-6 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <Select
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value as 'All' | EventType)}
                  className="w-48"
                  aria-label="Filter by event type"
                >
                  <option value="All">All 8 Event Types</option>
                  {EVENT_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </Select>
                <Select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as 'All' | EventStatus)}
                  className="w-40"
                  aria-label="Filter by status"
                >
                  <option value="All">All Statuses</option>
                  <option value="planning">Planning</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </Select>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <SearchInput
                  value={query}
                  onChange={setQuery}
                  placeholder="Search venue, event or notes…"
                  className="w-64"
                />
                <div className="flex rounded-lg border border-line bg-surface-2 p-0.5">
                  <button
                    type="button"
                    onClick={() => setView('grid')}
                    className={cn(
                      'rounded-md p-2 transition',
                      view === 'grid' ? 'bg-accent text-slate-950' : 'text-subtle hover:text-fg',
                    )}
                    aria-label="Card grid view"
                  >
                    <LayoutGrid className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setView('agenda')}
                    className={cn(
                      'rounded-md p-2 transition',
                      view === 'agenda' ? 'bg-accent text-slate-950' : 'text-subtle hover:text-fg',
                    )}
                    aria-label="Timeline agenda view"
                  >
                    <List className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {filtered.length === 0 ? (
            <EmptyState
              icon={CalendarDays}
              title="No matching events"
              description="Create a new production event with pre-built equipment, output and checklist templates."
              action={
                <Button variant="primary" icon={<Plus className="h-4 w-4" />} onClick={openNewModal}>
                  Create Event Project
                </Button>
              }
              className="mt-6"
            />
          ) : view === 'grid' ? (
            <motion.div
              variants={stagger.container}
              initial="hidden"
              animate="show"
              className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3"
            >
              {filtered.map((ev) => {
                const tpl = EVENT_TEMPLATES[ev.type];
                const TypeIcon = TYPE_ICONS[tpl.iconName];
                const cd = formatCountdown(ev.date);
                const done = ev.checklist.filter((c) => c.done).length;
                return (
                  <motion.div key={ev.id} variants={stagger.item} whileHover={{ y: -4 }}>
                    <div className="panel group flex h-full flex-col overflow-hidden transition hover:border-accent/60">
                      {/* Cover banner */}
                      <Link to={`/events/${ev.id}`} className="relative h-28 overflow-hidden">
                        <img
                          src={HERO_IMAGES[tpl.heroImage]}
                          alt=""
                          aria-hidden
                          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#07090d] via-[#07090d]/55 to-transparent" />
                        <div className="absolute inset-x-4 bottom-2.5 flex items-center justify-between">
                          <span className={cn('inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold backdrop-blur', tpl.colorClass)}>
                            <TypeIcon className="h-3.5 w-3.5" />
                            {ev.type}
                          </span>
                          <Badge tone={cd.tone} dot>
                            {cd.label}
                          </Badge>
                        </div>
                      </Link>

                      <div className="flex flex-1 flex-col justify-between p-5">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <Link to={`/events/${ev.id}`} className="font-display text-xl font-bold text-fg hover:text-accent">
                              {ev.name}
                            </Link>
                            <Badge
                              tone={
                                ev.status === 'confirmed'
                                  ? 'led'
                                  : ev.status === 'completed'
                                    ? 'violet'
                                    : ev.status === 'cancelled'
                                      ? 'danger'
                                      : 'amber'
                              }
                            >
                              {ev.status}
                            </Badge>
                          </div>

                          <div className="mt-2 flex flex-wrap gap-3 text-xs text-muted">
                            <span className="flex items-center gap-1">
                              <CalendarDays className="h-3.5 w-3.5 text-accent" />
                              {formatDate(ev.date)} {ev.time ? `· ${ev.time}` : ''}
                            </span>
                            <span className="flex items-center gap-1">
                              <MapPin className="h-3.5 w-3.5 text-amber" />
                              {ev.venue || 'Venue TBD'}
                            </span>
                          </div>

                          {ev.description && (
                            <p className="mt-2.5 line-clamp-2 text-xs text-muted">{ev.description}</p>
                          )}
                        </div>

                        <div className="mt-4 border-t border-line/50 pt-3">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-subtle">
                              {ev.equipment.length} gear lines · {done}/{ev.checklist.length} prep
                            </span>
                            <div className="flex items-center gap-1">
                              <Button
                                size="xs"
                                variant="ghost"
                                onClick={() => handleDuplicate(ev)}
                                title="Duplicate event"
                              >
                                <Copy className="h-3.5 w-3.5" />
                              </Button>
                              <Button
                                size="xs"
                                variant="ghost"
                                onClick={() => handleDelete(ev)}
                                title="Delete event"
                              >
                                <Trash2 className="h-3.5 w-3.5 text-danger" />
                              </Button>
                              <Link to={`/events/${ev.id}`}>
                                <Button size="xs" variant="secondary">
                                  Open
                                </Button>
                              </Link>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          ) : (
            <div className="mt-6 space-y-6">
              {monthGroups.map((group) => (
                <div key={group.monthKey}>
                  <h3 className="mb-3 font-display text-lg font-bold text-accent">{group.monthLabel}</h3>
                  <div className="space-y-2.5">
                    {group.events.map((ev) => {
                      const cd = formatCountdown(ev.date);
                      return (
                        <Link
                          key={ev.id}
                          to={`/events/${ev.id}`}
                          className="panel flex flex-wrap items-center justify-between gap-4 p-4 transition hover:border-accent/60"
                        >
                          <div className="flex items-center gap-4">
                            <div className="lcd px-3 py-1.5 text-center font-mono text-xs font-bold">
                              {ev.date}
                            </div>
                            <div>
                              <p className="font-display text-lg font-bold text-fg">{ev.name}</p>
                              <p className="text-xs text-muted">
                                {ev.type} · {ev.venue || 'Venue TBD'} {ev.time ? `· ${ev.time}` : ''}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge tone="neutral">{ev.status}</Badge>
                            <Badge tone={cd.tone} dot>
                              {cd.label}
                            </Badge>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* New Event Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Create Live Sound Event Project"
        description="Choose one of the 8 production templates to pre-populate equipment, outputs, monitor notes and checklists."
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" loading={saving} onClick={handleCreate}>
              Create Event Project
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Event name" error={errors.name} className="sm:col-span-2">
              <Input
                value={draft.name}
                invalid={!!errors.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                placeholder="e.g. Easter Morning Worship / Annual Gala Awards"
                autoFocus
              />
            </Field>
            <Field label="Date" error={errors.date}>
              <Input
                type="date"
                value={draft.date}
                invalid={!!errors.date}
                onChange={(e) => setDraft({ ...draft, date: e.target.value })}
              />
            </Field>
            <Field label="Call / Start Time" error={errors.time}>
              <Input
                type="time"
                value={draft.time}
                invalid={!!errors.time}
                onChange={(e) => setDraft({ ...draft, time: e.target.value })}
              />
            </Field>
            <Field label="Venue" error={errors.venue}>
              <Input
                value={draft.venue}
                onChange={(e) => setDraft({ ...draft, venue: e.target.value })}
                placeholder="e.g. Main Sanctuary / Grand Ballroom"
              />
            </Field>
            <Field label="Status">
              <Select
                value={draft.status}
                onChange={(e) => setDraft({ ...draft, status: e.target.value as EventStatus })}
              >
                <option value="planning">Planning</option>
                <option value="confirmed">Confirmed</option>
                <option value="completed">Completed</option>
              </Select>
            </Field>
          </div>

          <Field label="Event Production Type (8 Live Templates)">
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {EVENT_TYPES.map((t) => {
                const tpl = EVENT_TEMPLATES[t];
                const Icon = TYPE_ICONS[tpl.iconName];
                const active = draft.type === t;
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setDraft({ ...draft, type: t })}
                    className={cn(
                      'rounded-xl border p-3 text-left transition',
                      active ? 'border-accent bg-accent/15 shadow-glow' : 'border-line bg-surface-2 hover:border-accent/40',
                    )}
                  >
                    <Icon className="h-4 w-4 text-accent" />
                    <p className="mt-1.5 text-xs font-bold text-fg">{t}</p>
                    <p className="mt-0.5 line-clamp-2 text-[10px] text-muted">{tpl.summary}</p>
                  </button>
                );
              })}
            </div>
          </Field>

          <Toggle
            checked={useTemplate}
            onChange={setUseTemplate}
            label={`Pre-load "${draft.type}" equipment, M32 outputs, monitor notes & checklist`}
          />

          <Field label="Description / Show Overview">
            <Textarea
              rows={2}
              value={draft.description}
              onChange={(e) => setDraft({ ...draft, description: e.target.value })}
              placeholder="Optional production notes, run-of-show summary…"
            />
          </Field>
        </div>
      </Modal>
    </Page>
  );
}
