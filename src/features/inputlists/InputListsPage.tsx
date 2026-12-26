import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  CalendarDays,
  Copy,
  FileDown,
  Layers,
  ListOrdered,
  MapPin,
  Plus,
  Sparkles,
  Trash2,
  Zap,
} from 'lucide-react';
import { StageboxArt } from '@/components/art/Illustrations';
import {
  Badge,
  Button,
  EmptyState,
  Led,
  Page,
  PageHeader,
  Panel,
  SearchInput,
  SectionTitle,
  Spinner,
  StatCard,
  Tabs,
  stagger,
  useConfirm,
  useToast,
} from '@/components/ui';
import {
  STAGE_TEMPLATES,
  instantiateStageTemplate,
  type StageTemplate,
} from '@/data/stageTemplates';
import { computeInputListStats } from '@/features/inputlists/inputListHelpers';
import { newInputList } from '@/lib/defaults';
import { useEvents, useInputLists, useSettings } from '@/lib/hooks';
import { downloadInputListPdf } from '@/lib/pdf/inputListPdf';
import { repo } from '@/lib/repo';
import type { EventProject, InputList } from '@/lib/types';
import {
  cn,
  errorMessage,
  formatDate,
  matchesQuery,
  timeAgo,
  uid,
} from '@/lib/utils';
import { TemplateCard, TemplateGalleryModal } from './components/TemplateGalleryModal';

function SavedInputListCard({
  list,
  linkedEvent,
  onDuplicate,
  onDelete,
  onExportPdf,
}: {
  list: InputList;
  linkedEvent?: EventProject;
  onDuplicate: (list: InputList) => void;
  onDelete: (list: InputList) => void;
  onExportPdf: (list: InputList, event?: EventProject) => void;
}) {
  const stats = useMemo(() => computeInputListStats(list.rows), [list.rows]);
  const alertCount =
    stats.duplicateStageboxes.length + stats.ribbonPhantomRows.length;

  return (
    <motion.article
      variants={stagger.item}
      whileHover={{ y: -3 }}
      className="panel group relative flex flex-col justify-between overflow-hidden transition-colors hover:border-accent/45"
    >
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-accent/70 via-accent/20 to-transparent" />

      <div className="space-y-3.5 p-5">
        {/* Title & Venue */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link
              to={`/input-lists/${list.id}`}
              className="block truncate font-display text-lg font-bold text-fg transition-colors group-hover:text-accent"
            >
              {list.name}
            </Link>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-accent" />
                {list.venue || 'No venue specified'}
              </span>
              <span className="text-subtle">•</span>
              <span className="text-subtle">Updated {timeAgo(list.updatedAt)}</span>
            </div>
          </div>

          <span className="lcd shrink-0 px-2.5 py-1 text-xs font-bold">
            {String(stats.totalInputs).padStart(2, '0')} CH
          </span>
        </div>

        {/* Linked event & warning badges */}
        <div className="flex flex-wrap items-center gap-1.5">
          {linkedEvent ? (
            <Link
              to={`/events/${linkedEvent.id}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-accent/35 bg-accent/10 px-2.5 py-0.5 text-[11px] font-semibold text-accent transition-colors hover:bg-accent/20"
            >
              <CalendarDays className="h-3 w-3" />
              {linkedEvent.name} ({formatDate(linkedEvent.date)})
            </Link>
          ) : (
            <Badge tone="neutral">Unlinked event</Badge>
          )}

          {stats.phantomCount > 0 && (
            <Badge tone="amber">
              <Zap className="h-3 w-3" />
              {stats.phantomCount} × +48V
            </Badge>
          )}

          {stats.diCount > 0 && <Badge tone="led">{stats.diCount} DI</Badge>}
          {stats.wirelessCount > 0 && (
            <Badge tone="violet">{stats.wirelessCount} RF</Badge>
          )}

          {alertCount > 0 && (
            <Badge tone="danger">
              <AlertTriangle className="h-3 w-3" />
              {alertCount} {alertCount === 1 ? 'warning' : 'warnings'}
            </Badge>
          )}
        </div>

        {/* Hardware 16-LED mini stagebox occupancy strip */}
        <div className="panel-inset px-3 py-2.5">
          <div className="mb-1.5 flex items-center justify-between">
            <span className="label-caps">Channel Occupancy (1–16)</span>
            <span className="font-mono text-[10px] text-subtle">
              {stats.totalStands} stands · {stats.micsByModel.length} models
            </span>
          </div>
          <div className="grid grid-cols-16 flex-wrap flex gap-1.5">
            {Array.from({ length: 16 }).map((_, idx) => {
              const row = list.rows[idx];
              return (
                <div
                  key={idx}
                  title={
                    row
                      ? `Ch ${row.channel}: ${row.instrument || 'Unnamed'}${row.phantom ? ' (+48V)' : ''}`
                      : `Ch ${idx + 1}: Empty`
                  }
                  className="flex flex-col items-center gap-0.5"
                >
                  <Led
                    on={Boolean(row)}
                    color={row?.phantom ? 'amber' : 'led'}
                    className="h-2 w-2"
                  />
                  <span className="font-mono text-[8px] text-subtle">
                    {idx + 1}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Preview of top instruments */}
        {list.rows.length > 0 && (
          <p className="line-clamp-1 text-xs text-subtle">
            {list.rows
              .slice(0, 6)
              .map((r) => r.instrument || `Ch ${r.channel}`)
              .join(' · ')}
            {list.rows.length > 6 ? ` · +${list.rows.length - 6} more` : ''}
          </p>
        )}
      </div>

      {/* Card footer actions */}
      <div className="flex items-center justify-between gap-2 border-t border-line/50 bg-surface-2/40 px-4 py-2.5">
        <Link to={`/input-lists/${list.id}`}>
          <Button variant="primary" size="xs">
            Open Patch Sheet
          </Button>
        </Link>

        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="xs"
            icon={<FileDown className="h-3.5 w-3.5" />}
            onClick={() => onExportPdf(list, linkedEvent)}
            title="Export PDF patch sheet"
          >
            PDF
          </Button>
          <Button
            variant="ghost"
            size="xs"
            icon={<Copy className="h-3.5 w-3.5" />}
            onClick={() => onDuplicate(list)}
            title="Duplicate input list"
            aria-label={`Duplicate ${list.name}`}
          />
          <Button
            variant="ghost"
            size="xs"
            icon={<Trash2 className="h-3.5 w-3.5 text-danger" />}
            onClick={() => onDelete(list)}
            title="Delete input list"
            aria-label={`Delete ${list.name}`}
          />
        </div>
      </div>
    </motion.article>
  );
}

export default function InputListsPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const confirm = useConfirm();
  const { settings } = useSettings();

  const lists = useInputLists();
  const events = useEvents();

  const [query, setQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'lists' | 'templates'>('lists');
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [creatingBlank, setCreatingBlank] = useState(false);
  const [creatingTemplateId, setCreatingTemplateId] = useState<string | null>(null);

  const eventsById = useMemo(() => {
    const map = new Map<string, EventProject>();
    events?.forEach((e) => map.set(e.id, e));
    return map;
  }, [events]);

  const filteredLists = useMemo(() => {
    if (!lists) return [];
    if (!query.trim()) return lists;
    return lists.filter((list) => {
      const ev = list.eventId ? eventsById.get(list.eventId) : undefined;
      const rowText = list.rows
        .map((r) => `${r.instrument} ${r.micModel} ${r.micType} ${r.stagebox}`)
        .join(' ');
      const haystack = `${list.name} ${list.venue} ${list.notes} ${ev?.name ?? ''} ${rowText}`;
      return matchesQuery(haystack, query);
    });
  }, [lists, query, eventsById]);

  const aggregateStats = useMemo(() => {
    if (!lists) return { totalLists: 0, totalChannels: 0, totalPhantom: 0, linkedLists: 0 };
    return {
      totalLists: lists.length,
      totalChannels: lists.reduce((sum, l) => sum + l.rows.length, 0),
      totalPhantom: lists.reduce(
        (sum, l) => sum + l.rows.filter((r) => r.phantom).length,
        0,
      ),
      linkedLists: lists.filter((l) => Boolean(l.eventId)).length,
    };
  }, [lists]);

  const handleCreateBlank = async () => {
    setCreatingBlank(true);
    try {
      const blank = newInputList('Untitled Stage Input List');
      blank.venue = settings.defaultVenue || '';
      const saved = await repo.inputLists.save(blank);
      toast.success('Created blank input list');
      navigate(`/input-lists/${saved.id}`);
    } catch (e) {
      toast.error('Could not create input list', errorMessage(e));
    } finally {
      setCreatingBlank(false);
    }
  };

  const handleCreateFromTemplate = async (
    template: StageTemplate,
    overrides: { name?: string; venue?: string; eventId?: string | null } = {},
  ) => {
    setCreatingTemplateId(template.id);
    try {
      const instantiated = instantiateStageTemplate(template, {
        name: overrides.name,
        venue: overrides.venue ?? (settings.defaultVenue || template.recommendedVenue),
        eventId: overrides.eventId ?? null,
      });
      const saved = await repo.inputLists.save(instantiated);
      toast.success(
        'Created from template',
        `${saved.name} (${saved.rows.length} channels)`,
      );
      navigate(`/input-lists/${saved.id}`);
    } catch (e) {
      toast.error('Could not create from template', errorMessage(e));
    } finally {
      setCreatingTemplateId(null);
    }
  };

  const handleDuplicate = async (list: InputList) => {
    try {
      const now = Date.now();
      const copy: InputList = {
        ...list,
        id: uid('il'),
        name: `${list.name} (Copy)`.slice(0, 120),
        rows: list.rows.map((r) => ({ ...r, id: uid('row') })),
        createdAt: now,
        updatedAt: now,
      };
      const saved = await repo.inputLists.save(copy);
      toast.success('Duplicated input list', saved.name);
    } catch (e) {
      toast.error('Duplicate failed', errorMessage(e));
    }
  };

  const handleDelete = async (list: InputList) => {
    const ok = await confirm({
      title: 'Delete input list?',
      description: `Are you sure you want to delete "${list.name}" (${list.rows.length} channels)? This action cannot be undone.`,
      confirmLabel: 'Delete List',
      danger: true,
    });
    if (!ok) return;
    try {
      await repo.inputLists.remove(list.id);
      toast.success('Deleted input list', list.name);
    } catch (e) {
      toast.error('Delete failed', errorMessage(e));
    }
  };

  const handleExportPdf = (list: InputList, event?: EventProject) => {
    try {
      const filename = downloadInputListPdf(list, {
        event: event ?? null,
        engineerName: settings.engineerName,
        organisation: settings.organisation,
      });
      toast.success('Exported PDF patch sheet', filename);
    } catch (e) {
      toast.error('PDF export failed', errorMessage(e));
    }
  };

  return (
    <Page>
      <PageHeader
        image="stagebox"
        eyebrow="Stage Patch & DL16 / DL32 Routing"
        icon={ListOrdered}
        title="Stage Input Lists"
        subtitle="Build drag-and-drop microphone & stagebox patch sheets, verify +48V phantom safety, calculate stand & mic pull-lists, and export landscape A4 PDFs for stage crew."
        actions={
          <>
            <Button
              variant="secondary"
              icon={<Sparkles className="h-4 w-4 text-accent" />}
              onClick={() => setGalleryOpen(true)}
            >
              From Template
            </Button>
            <Button
              variant="primary"
              loading={creatingBlank}
              icon={<Plus className="h-4 w-4" />}
              onClick={handleCreateBlank}
            >
              New Blank List
            </Button>
          </>
        }
      >
        <div className="grid grid-cols-1 items-center gap-4 pt-2 lg:grid-cols-[1fr_260px]">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <StatCard
              label="Saved Lists"
              value={lists ? aggregateStats.totalLists : '—'}
              icon={ListOrdered}
              tone="accent"
              hint="Local database"
            />
            <StatCard
              label="Patched Inputs"
              value={lists ? aggregateStats.totalChannels : '—'}
              icon={Layers}
              tone="led"
              hint="Across all lists"
              delay={0.05}
            />
            <StatCard
              label="+48V Channels"
              value={lists ? aggregateStats.totalPhantom : '—'}
              icon={Zap}
              tone="amber"
              hint="Condensers & active DIs"
              delay={0.1}
            />
            <StatCard
              label="Event-Linked"
              value={lists ? aggregateStats.linkedLists : '—'}
              icon={CalendarDays}
              tone="violet"
              hint="Assigned to shows"
              delay={0.15}
            />
          </div>

          <div className="hidden rounded-2xl border border-white/10 bg-black/35 p-2.5 backdrop-blur-sm lg:block">
            <StageboxArt className="h-20" />
          </div>
        </div>
      </PageHeader>

      {/* Toolbar: View Switcher & Search */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Tabs
          layoutId="inputlists-tabs"
          value={activeTab}
          onChange={setActiveTab}
          tabs={[
            {
              value: 'lists',
              label: 'Saved Input Lists',
              icon: ListOrdered,
              count: lists?.length,
            },
            {
              value: 'templates',
              label: 'Stage Template Gallery',
              icon: Sparkles,
              count: STAGE_TEMPLATES.length,
            },
          ]}
        />

        {activeTab === 'lists' && (
          <SearchInput
            value={query}
            onChange={setQuery}
            placeholder="Search lists, venues, events, mics, stagebox…"
            className="w-full sm:w-80"
          />
        )}
      </div>

      {/* Tab 1: Saved Lists */}
      {activeTab === 'lists' && (
        <>
          {lists === undefined ? (
            <Spinner label="Loading saved stage input lists…" className="py-20" />
          ) : lists.length === 0 ? (
            <EmptyState
              icon={ListOrdered}
              title="No stage input lists yet"
              description="Start with a blank channel sheet or pick a ready-made church, concert, corporate, or live band template."
              action={
                <div className="flex flex-wrap justify-center gap-2 pt-2">
                  <Button
                    variant="secondary"
                    icon={<Sparkles className="h-4 w-4 text-accent" />}
                    onClick={() => setGalleryOpen(true)}
                  >
                    Browse Stage Templates
                  </Button>
                  <Button
                    variant="primary"
                    loading={creatingBlank}
                    icon={<Plus className="h-4 w-4" />}
                    onClick={handleCreateBlank}
                  >
                    Create Blank List
                  </Button>
                </div>
              }
            />
          ) : filteredLists.length === 0 ? (
            <EmptyState
              icon={ListOrdered}
              title="No matching input lists"
              description={`No saved input lists matched "${query}".`}
              action={
                <Button variant="secondary" size="sm" onClick={() => setQuery('')}>
                  Clear Search
                </Button>
              }
            />
          ) : (
            <motion.div
              variants={stagger.container}
              initial="hidden"
              animate="show"
              className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3"
            >
              {filteredLists.map((list) => (
                <SavedInputListCard
                  key={list.id}
                  list={list}
                  linkedEvent={
                    list.eventId ? eventsById.get(list.eventId) : undefined
                  }
                  onDuplicate={handleDuplicate}
                  onDelete={handleDelete}
                  onExportPdf={handleExportPdf}
                />
              ))}
            </motion.div>
          )}

          {/* Quick inline Stage Templates teaser below saved lists */}
          <SectionTitle
            icon={Sparkles}
            action={
              <Button
                variant="ghost"
                size="xs"
                onClick={() => setGalleryOpen(true)}
              >
                Open Full Gallery Modal
              </Button>
            }
          >
            Quick-Start from a Stage Setup Template
          </SectionTitle>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {STAGE_TEMPLATES.map((tpl) => (
              <TemplateCard
                key={tpl.id}
                template={tpl}
                creating={creatingTemplateId === tpl.id}
                onSelect={(t) => handleCreateFromTemplate(t)}
              />
            ))}
          </div>
        </>
      )}

      {/* Tab 2: Dedicated Stage Template Gallery */}
      {activeTab === 'templates' && (
        <Panel
          screws
          accent="accent"
          icon={Sparkles}
          title="Engineered Stage Setup Templates"
          subtitle="Production-ready channel plots with mic choices, stands, +48V phantom assignments, and monitor hints. Starting points — adjust to your room and gear."
          actions={
            <Button
              variant="outline"
              size="sm"
              onClick={() => setGalleryOpen(true)}
            >
              Customize Name / Event Before Creating
            </Button>
          }
        >
          <div className={cn('grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3')}>
            {STAGE_TEMPLATES.map((tpl) => (
              <TemplateCard
                key={tpl.id}
                template={tpl}
                creating={creatingTemplateId === tpl.id}
                onSelect={(t) => handleCreateFromTemplate(t)}
              />
            ))}
          </div>
        </Panel>
      )}

      <TemplateGalleryModal
        open={galleryOpen}
        onClose={() => setGalleryOpen(false)}
        events={events}
        defaultVenue={settings.defaultVenue}
        onCreateFromTemplate={handleCreateFromTemplate}
      />
    </Page>
  );
}
