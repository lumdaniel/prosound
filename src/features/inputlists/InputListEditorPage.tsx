import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  pointerWithin,
  rectIntersection,
  useDroppable,
  useSensor,
  useSensors,
  type CollisionDetection,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import {
  AlertTriangle,
  ArrowLeft,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  ExternalLink,
  FileDown,
  FileSpreadsheet,
  GripVertical,
  Hash,
  ListOrdered,
  Lock,
  Plus,
  Printer,
  Sparkles,
  Trash2,
  Unlock,
  Wand2,
  Zap,
} from 'lucide-react';
import {
  Badge,
  Button,
  EmptyState,
  Field,
  Input,
  Led,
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
  COMMON_MIC_MODELS,
  type InstrumentPreset,
} from '@/data/stageTemplates';
import {
  computeInputListStats,
  createRowsFromPreset,
  downloadInputListCsv,
  insertRowsAt,
  nextChannelNumber,
  nextStageboxInput,
  normalizeStageboxKey,
  renumberRows,
  reorderRows,
  repatchAllStageboxes,
} from '@/features/inputlists/inputListHelpers';
import { newInputRow } from '@/lib/defaults';
import { useEvents, useInputList, useLocalState, useSettings } from '@/lib/hooks';
import { downloadInputListPdf } from '@/lib/pdf/inputListPdf';
import { repo } from '@/lib/repo';
import type { InputList, InputRow } from '@/lib/types';
import {
  cn,
  errorMessage,
  formatDate,
  uid,
} from '@/lib/utils';
import { ValidationError } from '@/lib/validation';
import { InputListSummaryPanel } from './components/InputListSummaryPanel';
import { PresetIcon } from './components/PresetIcon';
import { QuickAddPalette } from './components/QuickAddPalette';
import { DESKTOP_ROW_GRID, SortableInputRow } from './components/SortableInputRow';

type SaveStatus =
  | { state: 'idle' }
  | { state: 'saving' }
  | { state: 'saved'; at: number }
  | { state: 'error'; message: string; fieldMap: Record<string, string> };

type ActiveDragItem =
  | { type: 'row'; row: InputRow }
  | { type: 'preset'; preset: InstrumentPreset; expandStereo: boolean }
  | null;

function InputRowsDropzone({
  children,
  isOverPreset,
}: {
  children: React.ReactNode;
  isOverPreset: boolean;
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: 'input-list-dropzone',
  });

  return (
    <div
      ref={setNodeRef}
      className={cn(
        'rounded-xl transition-all',
        (isOver || isOverPreset) && 'ring-2 ring-accent/60 ring-offset-2 ring-offset-bg',
      )}
    >
      {children}
    </div>
  );
}

export default function InputListEditorPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const toast = useToast();
  const confirm = useConfirm();
  const { settings } = useSettings();

  const liveList = useInputList(id);
  const events = useEvents();

  const [checkingDb, setCheckingDb] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [draft, setDraft] = useState<InputList | null>(null);
  const [revision, setRevision] = useState(0);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>({ state: 'idle' });

  // Editor preferences persisted per device
  const [lockChannels, setLockChannels] = useLocalState<boolean>('il-lock-channels', false);
  const [expandStereo, setExpandStereo] = useLocalState<boolean>('il-expand-stereo', true);
  const [paletteOpen, setPaletteOpen] = useLocalState<boolean>('il-palette-open', true);

  // Multi-select state & active drag overlay item
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set());
  const [activeDrag, setActiveDrag] = useState<ActiveDragItem>(null);

  const initializedIdRef = useRef<string | null>(null);
  const latestDraftRef = useRef<InputList | null>(null);
  const dirtyRef = useRef(false);

  // Load initial draft when id changes
  useEffect(() => {
    let cancelled = false;
    initializedIdRef.current = null;
    dirtyRef.current = false;
    setDraft(null);
    setSelectedIds(new Set());
    setCheckingDb(true);
    setNotFound(false);

    if (!id) {
      setCheckingDb(false);
      setNotFound(true);
      return;
    }

    repo.inputLists
      .get(id)
      .then((found) => {
        if (cancelled) return;
        if (!found) {
          setNotFound(true);
        } else {
          initializedIdRef.current = found.id;
          latestDraftRef.current = found;
          setDraft(found);
          setSaveStatus({ state: 'saved', at: found.updatedAt });
        }
      })
      .catch((e) => {
        if (!cancelled) toast.error('Failed to load input list', errorMessage(e));
      })
      .finally(() => {
        if (!cancelled) setCheckingDb(false);
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // Also adopt liveList if it arrives before get() completes
  useEffect(() => {
    if (liveList && initializedIdRef.current !== liveList.id) {
      initializedIdRef.current = liveList.id;
      latestDraftRef.current = liveList;
      setDraft(liveList);
      setNotFound(false);
      setCheckingDb(false);
      setSaveStatus({ state: 'saved', at: liveList.updatedAt });
    }
  }, [liveList]);

  // Helper to update draft and trigger debounced autosave
  const applyChange = useCallback((updater: (prev: InputList) => InputList) => {
    setDraft((prev) => {
      if (!prev) return prev;
      const next = updater(prev);
      latestDraftRef.current = next;
      dirtyRef.current = true;
      return next;
    });
    setSaveStatus({ state: 'saving' });
    setRevision((r) => r + 1);
  }, []);

  // Debounced autosave through repo.inputLists.save with ValidationError handling
  useEffect(() => {
    if (revision === 0 || !draft) return;
    let active = true;

    const timer = setTimeout(async () => {
      const toSave = latestDraftRef.current;
      if (!toSave) return;
      try {
        const saved = await repo.inputLists.save(toSave);
        dirtyRef.current = false;
        if (active) {
          setSaveStatus({ state: 'saved', at: saved.updatedAt });
        }
      } catch (e) {
        if (!active) return;
        if (e instanceof ValidationError) {
          const fieldMap: Record<string, string> = {};
          for (const issue of e.issues) {
            const key = issue.path || '_';
            if (!fieldMap[key]) fieldMap[key] = issue.message;
          }
          setSaveStatus({
            state: 'error',
            message: e.message,
            fieldMap,
          });
        } else {
          const msg = errorMessage(e);
          setSaveStatus({ state: 'error', message: msg, fieldMap: {} });
          toast.error('Autosave failed', msg);
        }
      }
    }, 450);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [revision, draft, toast]);

  // Flush unsaved valid edits on unmount
  useEffect(() => {
    return () => {
      if (dirtyRef.current && latestDraftRef.current) {
        repo.inputLists.save(latestDraftRef.current, { silent: true }).catch(() => {
          /* ignore unmount validation error */
        });
      }
    };
  }, []);

  const linkedEvent = useMemo(
    () => (draft?.eventId ? events?.find((e) => e.id === draft.eventId) : undefined),
    [draft?.eventId, events],
  );

  const stats = useMemo(
    () => computeInputListStats(draft?.rows ?? []),
    [draft?.rows],
  );

  const duplicateByNormalizedKey = useMemo(() => {
    const map = new Map<string, (typeof stats.duplicateStageboxes)[number]>();
    for (const d of stats.duplicateStageboxes) {
      map.set(d.normalizedKey, d);
    }
    return map;
  }, [stats.duplicateStageboxes]);

  const suggestedNextSb = useMemo(
    () => nextStageboxInput(draft?.rows ?? []),
    [draft?.rows],
  );

  /* ------------------------------------------------------------------ */
  /* DnD Sensors & Collision Detection (Sortable Rows + Palette Presets)*/
  /* ------------------------------------------------------------------ */
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const collisionDetection: CollisionDetection = useCallback((args) => {
    if (args.active.data.current?.type === 'preset') {
      const pointerHits = pointerWithin(args);
      if (pointerHits.length > 0) {
        const specificRow = pointerHits.find((c) => c.id !== 'input-list-dropzone');
        return specificRow ? [specificRow] : pointerHits;
      }
      const rectHits = rectIntersection(args);
      if (rectHits.length > 0) {
        const specificRow = rectHits.find((c) => c.id !== 'input-list-dropzone');
        return specificRow ? [specificRow] : rectHits;
      }
      return [];
    }

    // Row reordering (pointer & keyboard): only collide against sortable rows
    const sortableOnly = args.droppableContainers.filter(
      (c) => c.id !== 'input-list-dropzone',
    );
    return closestCenter({
      ...args,
      droppableContainers: sortableOnly,
    });
  }, []);

  const handleDragStart = (event: DragStartEvent) => {
    const data = event.active.data.current;
    if (data?.type === 'row') {
      setActiveDrag({ type: 'row', row: data.row as InputRow });
    } else if (data?.type === 'preset') {
      setActiveDrag({
        type: 'preset',
        preset: data.preset as InstrumentPreset,
        expandStereo: Boolean(data.expandStereo),
      });
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveDrag(null);
    if (!over || !draft) return;

    const activeData = active.data.current;

    // Case 1: Dragging a preset from QuickAddPalette into the list
    if (activeData?.type === 'preset') {
      const preset = activeData.preset as InstrumentPreset;
      const shouldExpand = Boolean(activeData.expandStereo);
      if (draft.rows.length >= 128) {
        toast.warning('Maximum 128 channels reached');
        return;
      }

      applyChange((prev) => {
        const created = createRowsFromPreset(preset, prev.rows, {
          expandStereo: shouldExpand,
        }).slice(0, 128 - prev.rows.length);

        const targetIndex = prev.rows.findIndex((r) => r.id === String(over.id));
        const nextRows = insertRowsAt(
          prev.rows,
          created,
          targetIndex >= 0 ? targetIndex : prev.rows.length,
          { lockChannels },
        );
        return { ...prev, rows: nextRows };
      });
      return;
    }

    // Case 2: Reordering an existing sortable row
    if (active.id !== over.id) {
      applyChange((prev) => {
        const oldIndex = prev.rows.findIndex((r) => r.id === String(active.id));
        const newIndex = prev.rows.findIndex((r) => r.id === String(over.id));
        if (oldIndex < 0 || newIndex < 0) return prev;
        return {
          ...prev,
          rows: reorderRows(prev.rows, oldIndex, newIndex, { lockChannels }),
        };
      });
    }
  };

  /* ------------------------------------------------------------------ */
  /* Row CRUD Handlers                                                  */
  /* ------------------------------------------------------------------ */
  const handleAddBlankRow = () => {
    if (!draft) return;
    if (draft.rows.length >= 128) {
      toast.warning('Maximum 128 channels reached');
      return;
    }
    applyChange((prev) => {
      const ch = nextChannelNumber(prev.rows);
      const sb = nextStageboxInput(prev.rows);
      const blank = newInputRow(ch, { stagebox: sb });
      return {
        ...prev,
        rows: insertRowsAt(prev.rows, [blank], prev.rows.length, { lockChannels }),
      };
    });
  };

  const handleQuickAddPreset = (preset: InstrumentPreset) => {
    if (!draft) return;
    if (draft.rows.length >= 128) {
      toast.warning('Maximum 128 channels reached');
      return;
    }
    applyChange((prev) => {
      const created = createRowsFromPreset(preset, prev.rows, {
        expandStereo,
      }).slice(0, 128 - prev.rows.length);
      return {
        ...prev,
        rows: insertRowsAt(prev.rows, created, prev.rows.length, { lockChannels }),
      };
    });
  };

  const handleUpdateRow = useCallback(
    (rowId: string, patch: Partial<InputRow>) => {
      applyChange((prev) => ({
        ...prev,
        rows: prev.rows.map((r) => (r.id === rowId ? { ...r, ...patch } : r)),
      }));
    },
    [applyChange],
  );

  const handleDuplicateRow = useCallback(
    (rowId: string) => {
      applyChange((prev) => {
        if (prev.rows.length >= 128) return prev;
        const idx = prev.rows.findIndex((r) => r.id === rowId);
        if (idx < 0) return prev;
        const source = prev.rows[idx];
        const copy: InputRow = {
          ...source,
          id: uid('row'),
          channel: nextChannelNumber(prev.rows),
          stagebox: nextStageboxInput(prev.rows),
        };
        return {
          ...prev,
          rows: insertRowsAt(prev.rows, [copy], idx + 1, { lockChannels }),
        };
      });
    },
    [applyChange, lockChannels],
  );

  const handleDeleteRow = useCallback(
    (rowId: string) => {
      setSelectedIds((prev) => {
        const next = new Set(prev);
        next.delete(rowId);
        return next;
      });
      applyChange((prev) => ({
        ...prev,
        rows: renumberRows(
          prev.rows.filter((r) => r.id !== rowId),
          lockChannels,
        ),
      }));
    },
    [applyChange, lockChannels],
  );

  const handleToggleSelect = useCallback((rowId: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(rowId)) next.delete(rowId);
      else next.add(rowId);
      return next;
    });
  }, []);

  const handleToggleSelectAll = () => {
    if (!draft) return;
    if (selectedIds.size === draft.rows.length && draft.rows.length > 0) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(draft.rows.map((r) => r.id)));
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.size === 0) return;
    const ok = await confirm({
      title: `Delete ${selectedIds.size} selected ${selectedIds.size === 1 ? 'channel' : 'channels'}?`,
      description: 'Remaining channels will be renumbered automatically unless channel lock is enabled.',
      confirmLabel: 'Delete Selected',
      danger: true,
    });
    if (!ok) return;
    applyChange((prev) => ({
      ...prev,
      rows: renumberRows(
        prev.rows.filter((r) => !selectedIds.has(r.id)),
        lockChannels,
      ),
    }));
    setSelectedIds(new Set());
    toast.success(`Removed ${selectedIds.size} channels`);
  };

  const handleBulkPhantom = (enable: boolean) => {
    if (selectedIds.size === 0) return;
    applyChange((prev) => ({
      ...prev,
      rows: prev.rows.map((r) =>
        selectedIds.has(r.id) ? { ...r, phantom: enable } : r,
      ),
    }));
  };

  const handleRenumberChannels = () => {
    applyChange((prev) => ({
      ...prev,
      rows: renumberRows(prev.rows, false),
    }));
    toast.info('Renumbered channels 1..' + (draft?.rows.length ?? 0));
  };

  const handleRepatchSequential = () => {
    applyChange((prev) => ({
      ...prev,
      rows: repatchAllStageboxes(prev.rows, 'SB'),
    }));
    toast.success('Repatched stagebox inputs sequentially (SB 1..N)');
  };

  /* ------------------------------------------------------------------ */
  /* Export, Print, Duplicate, Delete Whole List                        */
  /* ------------------------------------------------------------------ */
  const handleExportPdf = () => {
    if (!draft) return;
    try {
      const filename = downloadInputListPdf(draft, {
        event: linkedEvent ?? null,
        engineerName: settings.engineerName,
        organisation: settings.organisation,
      });
      toast.success('Exported Landscape A4 PDF', filename);
    } catch (e) {
      toast.error('PDF export failed', errorMessage(e));
    }
  };

  const handleExportCsv = () => {
    if (!draft) return;
    try {
      const filename = downloadInputListCsv(draft, linkedEvent?.name);
      toast.success('Exported CSV patch sheet', filename);
    } catch (e) {
      toast.error('CSV export failed', errorMessage(e));
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDuplicateList = async () => {
    if (!draft) return;
    try {
      const now = Date.now();
      const copy: InputList = {
        ...draft,
        id: uid('il'),
        name: `${draft.name.trim() || 'Input List'} (Copy)`.slice(0, 120),
        rows: draft.rows.map((r) => ({ ...r, id: uid('row') })),
        createdAt: now,
        updatedAt: now,
      };
      const saved = await repo.inputLists.save(copy);
      toast.success('Duplicated list', saved.name);
      navigate(`/input-lists/${saved.id}`);
    } catch (e) {
      toast.error('Duplicate failed', errorMessage(e));
    }
  };

  const handleDeleteList = async () => {
    if (!draft) return;
    const ok = await confirm({
      title: 'Delete this input list?',
      description: `Permanently delete "${draft.name || 'Untitled'}" and all ${draft.rows.length} channels?`,
      confirmLabel: 'Delete Input List',
      danger: true,
    });
    if (!ok) return;
    try {
      dirtyRef.current = false;
      await repo.inputLists.remove(draft.id);
      toast.success('Input list deleted');
      navigate('/input-lists');
    } catch (e) {
      toast.error('Delete failed', errorMessage(e));
    }
  };

  /* ------------------------------------------------------------------ */
  /* Loading / Not Found States                                         */
  /* ------------------------------------------------------------------ */
  if (checkingDb && !draft) {
    return (
      <Page>
        <Spinner label="Loading stage input list…" className="py-32" />
      </Page>
    );
  }

  if (notFound || !draft) {
    return (
      <Page>
        <EmptyState
          icon={ListOrdered}
          title="Stage input list not found"
          description="This input list may have been deleted or does not exist in your local database."
          action={
            <Link to="/input-lists">
              <Button variant="primary" icon={<ArrowLeft className="h-4 w-4" />}>
                Back to Input Lists
              </Button>
            </Link>
          }
        />
      </Page>
    );
  }

  const nameError =
    saveStatus.state === 'error' ? saveStatus.fieldMap['name'] : undefined;
  const allSelected =
    draft.rows.length > 0 && selectedIds.size === draft.rows.length;

  return (
    <Page>
      {/* Shared autocomplete list for microphone/DI models */}
      <datalist id="prosound-mic-models">
        {COMMON_MIC_MODELS.map((m) => (
          <option key={m} value={m} />
        ))}
      </datalist>

      {/* Print-Only Dedicated Landscape Patch Sheet */}
      <div className="hidden print:block print:text-black">
        <div className="mb-4 border-b-2 border-black pb-3">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest">
                ProSound // Stage Input &amp; Patch Sheet
              </p>
              <h1 className="text-2xl font-bold">{draft.name || 'Untitled Input List'}</h1>
              <p className="text-xs">
                Venue: {draft.venue || '—'} | Linked Event:{' '}
                {linkedEvent ? `${linkedEvent.name} (${linkedEvent.date})` : '—'} | Printed:{' '}
                {formatDate(Date.now())}
              </p>
            </div>
            <div className="text-right text-xs font-semibold">
              <p>
                Inputs: {stats.totalInputs} | +48V: {stats.phantomCount} | DI:{' '}
                {stats.diCount} | Wireless: {stats.wirelessCount}
              </p>
              <p>Stands needed: {stats.totalStands}</p>
            </div>
          </div>
          {draft.notes.trim() && (
            <p className="mt-2 text-xs italic">Notes: {draft.notes}</p>
          )}
        </div>

        <table className="w-full border-collapse text-left text-[11px]">
          <thead>
            <tr className="border-b border-black bg-slate-100">
              <th className="p-1.5">Ch</th>
              <th className="p-1.5">Instrument</th>
              <th className="p-1.5">Mic type</th>
              <th className="p-1.5">Model</th>
              <th className="p-1.5">Stand</th>
              <th className="p-1.5">Stagebox</th>
              <th className="p-1.5">+48V</th>
              <th className="p-1.5">Monitor</th>
              <th className="p-1.5">Notes</th>
            </tr>
          </thead>
          <tbody>
            {draft.rows.map((r) => (
              <tr key={r.id} className="border-b border-slate-300">
                <td className="p-1.5 font-mono font-bold">
                  {String(r.channel).padStart(2, '0')}
                </td>
                <td className="p-1.5 font-semibold">{r.instrument || '—'}</td>
                <td className="p-1.5">{r.micType}</td>
                <td className="p-1.5">{r.micModel || '—'}</td>
                <td className="p-1.5">{r.stand}</td>
                <td className="p-1.5 font-mono">{r.stagebox || '—'}</td>
                <td className="p-1.5 font-mono font-bold">
                  {r.phantom ? '+48V' : '—'}
                </td>
                <td className="p-1.5">{r.monitor || '—'}</td>
                <td className="p-1.5">{r.notes}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="mt-4 border-t border-black pt-2 text-xs">
          <p>
            <strong>Stands:</strong>{' '}
            {Object.entries(stats.standsByType)
              .map(([t, c]) => `${t}: ${c}`)
              .join(' · ') || 'None'}
          </p>
          <p className="mt-1">
            <strong>Mic / DI Models:</strong>{' '}
            {stats.micsByModel.map((m) => `${m.model} ×${m.count}`).join(', ') ||
              'None specified'}
          </p>
        </div>
      </div>

      {/* Interactive Screen UI */}
      <div className="no-print space-y-6">
        {/* Top Back Navigation + Live Autosave Status Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/input-lists"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted transition-colors hover:text-accent"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All Stage Input Lists
          </Link>

          {/* Autosave status LED pill */}
          <div
            role="status"
            aria-live="polite"
            className={cn(
              'inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium',
              saveStatus.state === 'error'
                ? 'border-danger/50 bg-danger/10 text-danger'
                : saveStatus.state === 'saving'
                  ? 'border-amber/40 bg-amber/10 text-amber'
                  : 'border-led/35 bg-led/10 text-led',
            )}
          >
            <Led
              on
              color={
                saveStatus.state === 'error'
                  ? 'danger'
                  : saveStatus.state === 'saving'
                    ? 'amber'
                    : 'led'
              }
              pulse={saveStatus.state === 'saving' || saveStatus.state === 'error'}
              className="h-2 w-2"
            />
            {saveStatus.state === 'saving' && 'Saving…'}
            {saveStatus.state === 'saved' && (
              <span className="inline-flex items-center gap-1">
                <Check className="h-3.5 w-3.5" /> Saved
              </span>
            )}
            {saveStatus.state === 'idle' && 'Saved'}
            {saveStatus.state === 'error' && (
              <span className="inline-flex items-center gap-1">
                <AlertTriangle className="h-3.5 w-3.5" />
                Not saved: {saveStatus.message}
              </span>
            )}
          </div>
        </div>

        {/* Cinematic Compact Header */}
        <PageHeader
          compact
          image="stagebox"
          eyebrow="Stage Input & Patch Builder"
          icon={ListOrdered}
          title={draft.name.trim() || 'Untitled Input List'}
          subtitle={`${stats.totalInputs} channels · ${stats.phantomCount} × +48V · ${stats.diCount} DI · ${stats.wirelessCount} Wireless${draft.venue ? ` · ${draft.venue}` : ''}`}
          actions={
            <>
              <Button
                variant="primary"
                size="sm"
                icon={<FileDown className="h-4 w-4" />}
                onClick={handleExportPdf}
              >
                Export PDF
              </Button>
              <Button
                variant="secondary"
                size="sm"
                icon={<FileSpreadsheet className="h-4 w-4" />}
                onClick={handleExportCsv}
              >
                CSV
              </Button>
              <Button
                variant="secondary"
                size="sm"
                icon={<Printer className="h-4 w-4" />}
                onClick={handlePrint}
              >
                Print
              </Button>
              <Button
                variant="ghost"
                size="sm"
                icon={<Copy className="h-4 w-4" />}
                onClick={handleDuplicateList}
                title="Duplicate list"
              >
                Duplicate
              </Button>
              <Button
                variant="danger"
                size="sm"
                icon={<Trash2 className="h-4 w-4" />}
                onClick={handleDeleteList}
                title="Delete list"
              >
                Delete
              </Button>
            </>
          }
        />

        {/* List Metadata Hardware Panel */}
        <Panel
          screws
          title="Patch Sheet Metadata"
          subtitle="List title, venue, linked event project, and stage crew setup notes"
        >
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <Field label="Input List Name *" error={nameError} htmlFor="il-name">
              <Input
                id="il-name"
                maxLength={120}
                invalid={Boolean(nameError)}
                value={draft.name}
                placeholder="e.g. Sunday Worship Band – Main Hall"
                onChange={(e) =>
                  applyChange((prev) => ({ ...prev, name: e.target.value }))
                }
              />
            </Field>

            <Field label="Venue / Stage" htmlFor="il-venue">
              <Input
                id="il-venue"
                maxLength={160}
                value={draft.venue}
                placeholder="e.g. Main Sanctuary, Stage A…"
                onChange={(e) =>
                  applyChange((prev) => ({ ...prev, venue: e.target.value }))
                }
              />
            </Field>

            <Field
              label={
                <span className="flex items-center justify-between">
                  <span>Linked Event</span>
                  {linkedEvent && (
                    <Link
                      to={`/events/${linkedEvent.id}`}
                      className="inline-flex items-center gap-1 font-sans text-[11px] font-medium normal-case tracking-normal text-accent hover:underline"
                    >
                      View Event <ExternalLink className="h-3 w-3" />
                    </Link>
                  )}
                </span>
              }
              htmlFor="il-event"
            >
              <Select
                id="il-event"
                value={draft.eventId ?? ''}
                onChange={(e) => {
                  const nextEventId = e.target.value || null;
                  const ev = events?.find((x) => x.id === nextEventId);
                  applyChange((prev) => ({
                    ...prev,
                    eventId: nextEventId,
                    venue: prev.venue.trim() || ev?.venue || '',
                  }));
                }}
              >
                <option value="">— Not linked to an event —</option>
                {events?.map((ev) => (
                  <option key={ev.id} value={ev.id}>
                    {ev.name} ({ev.date}
                    {ev.venue ? ` · ${ev.venue}` : ''})
                  </option>
                ))}
              </Select>
            </Field>

            <Field
              label="Stage & Patching Notes"
              className="md:col-span-3"
              htmlFor="il-notes"
            >
              <Textarea
                id="il-notes"
                rows={2}
                maxLength={4000}
                value={draft.notes}
                placeholder="Stagebox placement, AES50 routing notes, sub-snake drops, RF frequency reminders…"
                onChange={(e) =>
                  applyChange((prev) => ({ ...prev, notes: e.target.value }))
                }
              />
            </Field>
          </div>
        </Panel>

        {/* Shared Drag-and-Drop Workspace (Palette -> List + Sortable List) */}
        <DndContext
          sensors={sensors}
          collisionDetection={collisionDetection}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          onDragCancel={() => setActiveDrag(null)}
        >
          {/* Quick-Add Instrument Palette (Collapsible) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setPaletteOpen(!paletteOpen)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-accent hover:underline"
              >
                <Sparkles className="h-3.5 w-3.5" />
                {paletteOpen
                  ? 'Hide Quick-Add Instrument Palette'
                  : 'Show Quick-Add Instrument Palette'}
                {paletteOpen ? (
                  <ChevronUp className="h-3.5 w-3.5" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5" />
                )}
              </button>

              {linkedEvent && (
                <Badge tone="accent">
                  <CalendarDays className="h-3 w-3" />
                  {linkedEvent.name} · {formatDate(linkedEvent.date)}
                </Badge>
              )}
            </div>

            {paletteOpen && (
              <QuickAddPalette
                expandStereo={expandStereo}
                onToggleExpandStereo={setExpandStereo}
                onQuickAdd={handleQuickAddPreset}
                disabled={draft.rows.length >= 128}
              />
            )}
          </div>

          {/* Main Channel Patch Table / Card List */}
          <Panel
            screws
            accent="accent"
            icon={ListOrdered}
            title={`Channel Patch Sheet (${draft.rows.length} / 128)`}
            subtitle={
              lockChannels
                ? 'Channel numbering LOCKED — reordering keeps assigned channel numbers'
                : 'Drag rows to reorder and auto-renumber channels 1..N'
            }
            actions={
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  size="sm"
                  variant={lockChannels ? 'amber' : 'secondary'}
                  icon={
                    lockChannels ? (
                      <Lock className="h-3.5 w-3.5" />
                    ) : (
                      <Unlock className="h-3.5 w-3.5" />
                    )
                  }
                  onClick={() => setLockChannels(!lockChannels)}
                  title="When locked, reordering rows preserves their current channel numbers and lets you edit channel numbers manually"
                >
                  {lockChannels ? 'Ch # Locked' : 'Lock Ch #'}
                </Button>

                {lockChannels && draft.rows.length > 0 && (
                  <Button
                    size="sm"
                    variant="ghost"
                    icon={<Hash className="h-3.5 w-3.5" />}
                    onClick={handleRenumberChannels}
                    title="Reset channel numbers sequentially 1..N"
                  >
                    Renumber 1..N
                  </Button>
                )}

                {draft.rows.length > 0 && (
                  <Button
                    size="sm"
                    variant="ghost"
                    icon={<Wand2 className="h-3.5 w-3.5" />}
                    onClick={handleRepatchSequential}
                    title="Sequentially patch stagebox inputs SB 1..N"
                  >
                    Patch SB 1..{draft.rows.length}
                  </Button>
                )}

                <Button
                  size="sm"
                  variant="primary"
                  icon={<Plus className="h-4 w-4" />}
                  onClick={handleAddBlankRow}
                  disabled={draft.rows.length >= 128}
                >
                  Add Row
                </Button>
              </div>
            }
          >
            {/* Multi-select Bulk Action Bar */}
            {selectedIds.size > 0 && (
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-accent/40 bg-accent/10 px-3.5 py-2 text-xs">
                <span className="font-semibold text-accent">
                  {selectedIds.size}{' '}
                  {selectedIds.size === 1 ? 'channel' : 'channels'} selected
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  <Button
                    size="xs"
                    variant="secondary"
                    icon={<Zap className="h-3 w-3 text-amber" />}
                    onClick={() => handleBulkPhantom(true)}
                  >
                    +48V On
                  </Button>
                  <Button
                    size="xs"
                    variant="secondary"
                    onClick={() => handleBulkPhantom(false)}
                  >
                    +48V Off
                  </Button>
                  <Button
                    size="xs"
                    variant="danger"
                    icon={<Trash2 className="h-3.5 w-3.5" />}
                    onClick={handleBulkDelete}
                  >
                    Delete Selected ({selectedIds.size})
                  </Button>
                  <Button
                    size="xs"
                    variant="ghost"
                    onClick={() => setSelectedIds(new Set())}
                  >
                    Clear
                  </Button>
                </div>
              </div>
            )}

            {/* Desktop Column Header Row */}
            {draft.rows.length > 0 && (
              <div
                className={cn(
                  'mb-2 hidden rounded-lg border border-line/60 bg-surface-2/80 px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-subtle xl:grid',
                  DESKTOP_ROW_GRID,
                )}
              >
                <div className="flex items-center gap-2 pl-6">
                  <input
                    type="checkbox"
                    checked={allSelected}
                    onChange={handleToggleSelectAll}
                    aria-label="Select all channels"
                    className="h-3.5 w-3.5 cursor-pointer rounded border-line bg-surface accent-[rgb(var(--accent))]"
                  />
                  <span>Ch</span>
                </div>
                <div>Instrument</div>
                <div>Mic Type</div>
                <div>Model</div>
                <div>Stand</div>
                <div>Stagebox</div>
                <div className="text-center">+48V</div>
                <div>Monitor</div>
                <div>Notes</div>
                <div className="text-right">Actions</div>
              </div>
            )}

            {/* Droppable + Sortable Rows List */}
            <InputRowsDropzone isOverPreset={activeDrag?.type === 'preset'}>
              {draft.rows.length === 0 ? (
                <div className="rounded-2xl border-2 border-dashed border-line/80 bg-surface-2/30 px-6 py-12 text-center">
                  <p className="font-display text-lg font-bold text-fg">
                    Drop an instrument preset here or add your first channel
                  </p>
                  <p className="mx-auto mt-1 max-w-md text-xs text-muted">
                    Click or drag presets from the Quick-Add Palette above, or click{' '}
                    <strong>Add Row</strong> to build a custom patch from scratch.
                  </p>
                  <div className="mt-4 flex justify-center gap-2">
                    <Button
                      variant="primary"
                      size="sm"
                      icon={<Plus className="h-4 w-4" />}
                      onClick={handleAddBlankRow}
                    >
                      Add First Channel
                    </Button>
                  </div>
                </div>
              ) : (
                <SortableContext
                  items={draft.rows.map((r) => r.id)}
                  strategy={verticalListSortingStrategy}
                >
                  <div className="space-y-2">
                    {draft.rows.map((row) => {
                      const normKey = normalizeStageboxKey(row.stagebox);
                      const dupWarn = normKey
                        ? duplicateByNormalizedKey.get(normKey)
                        : undefined;
                      return (
                        <SortableInputRow
                          key={row.id}
                          row={row}
                          selected={selectedIds.has(row.id)}
                          lockChannels={lockChannels}
                          duplicateWarning={dupWarn}
                          suggestedStagebox={suggestedNextSb}
                          onToggleSelect={handleToggleSelect}
                          onUpdate={handleUpdateRow}
                          onDuplicate={handleDuplicateRow}
                          onDelete={handleDeleteRow}
                        />
                      );
                    })}
                  </div>
                </SortableContext>
              )}

              {/* Bottom quick-add bar */}
              {draft.rows.length > 0 && (
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-dashed border-line/70 bg-surface-2/30 px-3.5 py-2.5">
                  <span className="text-xs text-subtle">
                    Next auto-suggested stagebox socket:{' '}
                    <strong className="font-mono text-accent">{suggestedNextSb}</strong>
                  </span>
                  <Button
                    size="xs"
                    variant="secondary"
                    icon={<Plus className="h-3.5 w-3.5" />}
                    onClick={handleAddBlankRow}
                    disabled={draft.rows.length >= 128}
                  >
                    Add Channel {nextChannelNumber(draft.rows)}
                  </Button>
                </div>
              )}
            </InputRowsDropzone>
          </Panel>

          {/* DragOverlay for tactile dragging of both rows and presets */}
          <DragOverlay>
            {activeDrag?.type === 'row' ? (
              <div className="panel flex items-center gap-3 border-accent bg-surface px-4 py-2.5 shadow-glow">
                <GripVertical className="h-4 w-4 text-accent" />
                <span className="lcd px-2 py-0.5 text-xs font-bold">
                  CH {String(activeDrag.row.channel).padStart(2, '0')}
                </span>
                <span className="font-display text-sm font-bold text-fg">
                  {activeDrag.row.instrument || 'Unnamed channel'}
                </span>
                <span className="text-xs text-muted">
                  {activeDrag.row.micModel || activeDrag.row.micType}
                </span>
                {activeDrag.row.stagebox && (
                  <Badge tone="neutral">{activeDrag.row.stagebox}</Badge>
                )}
                {activeDrag.row.phantom && <Badge tone="amber">+48V</Badge>}
              </div>
            ) : activeDrag?.type === 'preset' ? (
              <div className="panel flex items-center gap-2.5 border-accent bg-surface px-3.5 py-2 shadow-glow">
                <PresetIcon icon={activeDrag.preset.icon} />
                <div>
                  <p className="text-xs font-bold text-fg">
                    Drop to insert: {activeDrag.preset.label}
                    {activeDrag.preset.stereoPair && activeDrag.expandStereo
                      ? ' (L + R)'
                      : ''}
                  </p>
                  <p className="text-[10px] text-accent">
                    {activeDrag.preset.micModel} · Next socket {suggestedNextSb}
                  </p>
                </div>
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>

        {/* Summary & Hardware Diagnostics Panel */}
        <InputListSummaryPanel
          rows={draft.rows}
          stats={stats}
          onDisableRibbonPhantom={(rowId) =>
            handleUpdateRow(rowId, { phantom: false })
          }
          onRepatchSequential={handleRepatchSequential}
        />
      </div>
    </Page>
  );
}
