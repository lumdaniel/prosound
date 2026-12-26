import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Boxes,
  CalendarDays,
  CheckCircle2,
  Circle,
  ClipboardCheck,
  Compass,
  ExternalLink,
  Headphones,
  ListOrdered,
  Network,
  Plus,
  Printer,
  Save,
  Sparkles,
  Trash2,
  Users,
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
  Select,
  Spinner,
  Tabs,
  Textarea,
  useConfirm,
  useToast,
} from '@/components/ui';
import { EVENT_TEMPLATES, applyEventTemplate, formatCountdown } from '@/data/eventTemplates';
import { newSoundcheckSession } from '@/data/soundcheck';
import { newInputList } from '@/lib/defaults';
import { useEquipment, useEvent, useInputLists } from '@/lib/hooks';
import { repo } from '@/lib/repo';
import { EVENT_TYPES, type EventProject, type EventStatus, type EventType } from '@/lib/types';
import { cn, errorMessage, formatDate, uid } from '@/lib/utils';

type DetailTab = 'overview' | 'equipment' | 'inputs' | 'outputs' | 'monitors' | 'soundcheck' | 'crew' | 'checklist';

export default function EventDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const toast = useToast();
  const confirm = useConfirm();

  const event = useEvent(id);
  const inputLists = useInputLists();
  const inventory = useEquipment();

  const [tab, setTab] = useState<DetailTab>('overview');
  const [draft, setDraft] = useState<EventProject | null>(null);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);

  // Quick-add inputs
  const [newGearName, setNewGearName] = useState('');
  const [newGearQty, setNewGearQty] = useState(1);
  const [selectedInvId, setSelectedInvId] = useState('');
  const [newOutName, setNewOutName] = useState('Main LR');
  const [newOutDest, setNewOutDest] = useState('');
  const [newCrewName, setNewCrewName] = useState('');
  const [newCrewRole, setNewCrewRole] = useState('FOH Engineer');
  const [newCrewContact, setNewCrewContact] = useState('');
  const [newCheckText, setNewCheckText] = useState('');

  useEffect(() => {
    if (event && (!draft || draft.id !== event.id)) {
      setDraft(structuredClone(event));
      setDirty(false);
    }
  }, [event, draft]);

  // Debounced autosave
  useEffect(() => {
    if (!dirty || !draft || !draft.name.trim()) return;
    const t = setTimeout(async () => {
      try {
        setSaving(true);
        await repo.events.save(draft, { silent: true });
        setDirty(false);
      } catch (e) {
        toast.error('Autosave error', errorMessage(e));
      } finally {
        setSaving(false);
      }
    }, 600);
    return () => clearTimeout(t);
  }, [dirty, draft, toast]);

  if (event === undefined && !draft) {
    return (
      <Page>
        <Spinner label="Loading event production sheet…" />
      </Page>
    );
  }

  if (!draft) {
    return (
      <Page>
        <EmptyState
          icon={Compass}
          title="Event not found"
          description="This event may have been deleted."
          action={
            <Link to="/events">
              <Button variant="primary">Back to Events</Button>
            </Link>
          }
          className="mt-16"
        />
      </Page>
    );
  }

  const patch = (p: Partial<EventProject>) => {
    setDraft((prev) => (prev ? { ...prev, ...p } : prev));
    setDirty(true);
  };

  const saveNow = async () => {
    try {
      setSaving(true);
      await repo.events.save(draft);
      setDirty(false);
      toast.success('Event saved');
    } catch (e) {
      toast.error('Validation failed', errorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  const linkedList = inputLists?.find((l) => l.id === draft.inputListId) ?? null;
  const tpl = EVENT_TEMPLATES[draft.type];
  const cd = formatCountdown(draft.date);
  const checkDone = draft.checklist.filter((c) => c.done).length;
  const checkPct = draft.checklist.length ? Math.round((checkDone / draft.checklist.length) * 100) : 0;

  const createLinkedInputList = async () => {
    const list = newInputList(`${draft.name} – Stage Patch`);
    list.venue = draft.venue;
    list.eventId = draft.id;
    const savedList = await repo.inputLists.save(list);
    const updated = { ...draft, inputListId: savedList.id };
    await repo.events.save(updated);
    setDraft(updated);
    toast.success('Created & linked Stage Input List');
    navigate(`/input-lists/${savedList.id}`);
  };

  const launchSoundcheck = async () => {
    const session = newSoundcheckSession({
      name: `${draft.name} – Soundcheck`,
      eventId: draft.id,
      notes: draft.soundcheckNotes,
    });
    const saved = await repo.soundchecks.save(session);
    toast.success('Soundcheck session started');
    navigate(`/soundcheck?session=${saved.id}`);
  };

  return (
    <Page>
      <PageHeader
        eyebrow={`${draft.type} · ${formatDate(draft.date)}${draft.time ? ` @ ${draft.time}` : ''}`}
        title={draft.name}
        subtitle={`${draft.venue || 'Venue TBD'} · ${draft.description || tpl.summary}`}
        icon={CalendarDays}
        image={tpl.heroImage}
        actions={
          <div className="no-print flex flex-wrap items-center gap-2">
            <Link to="/events">
              <Button variant="secondary" icon={<ArrowLeft className="h-4 w-4" />}>
                Events
              </Button>
            </Link>
            <Button variant="secondary" icon={<Printer className="h-4 w-4" />} onClick={() => window.print()}>
              Print Sheet
            </Button>
            <Button variant="primary" icon={<Save className="h-4 w-4" />} loading={saving} onClick={saveNow}>
              {dirty ? 'Save Now' : 'Saved'}
            </Button>
          </div>
        }
      >
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={cd.tone} dot>
            {cd.label}
          </Badge>
          <Badge tone={draft.status === 'confirmed' ? 'led' : 'amber'}>{draft.status.toUpperCase()}</Badge>
          <Badge tone="neutral">
            Checklist: {checkDone}/{draft.checklist.length} ({checkPct}%)
          </Badge>
        </div>
      </PageHeader>

      <Tabs<DetailTab>
        layoutId="event-detail-tabs"
        className="no-print mb-5"
        value={tab}
        onChange={setTab}
        tabs={[
          { value: 'overview', label: 'Overview', icon: CalendarDays },
          { value: 'equipment', label: 'Equipment', icon: Boxes, count: draft.equipment.length },
          { value: 'inputs', label: 'Stage Input List', icon: ListOrdered, count: linkedList?.rows.length },
          { value: 'outputs', label: 'Outputs', icon: Network, count: draft.outputs.length },
          { value: 'monitors', label: 'Monitors', icon: Headphones },
          { value: 'soundcheck', label: 'Soundcheck', icon: ClipboardCheck },
          { value: 'crew', label: 'Crew', icon: Users, count: draft.crew.length },
          { value: 'checklist', label: 'Checklist', icon: CheckCircle2, count: draft.checklist.length },
        ]}
      />

      {tab === 'overview' && (
        <Panel
          title="Event Overview & Production Details"
          accent="accent"
          screws
          actions={
            <Button
              size="xs"
              variant="outline"
              icon={<Sparkles className="h-3.5 w-3.5" />}
              onClick={async () => {
                const ok = await confirm({
                  title: `Merge "${draft.type}" template defaults?`,
                  description: 'Appends any missing equipment lines, output feeds, monitor notes and checklist tasks for this event type.',
                  confirmLabel: 'Merge Template',
                });
                if (!ok) return;
                patch(applyEventTemplate(draft, draft.type, 'merge'));
                toast.success('Merged template items');
              }}
            >
              Load {draft.type} Template
            </Button>
          }
        >
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Field label="Event Name" className="sm:col-span-2">
              <Input value={draft.name} onChange={(e) => patch({ name: e.target.value })} />
            </Field>
            <Field label="Status">
              <Select
                value={draft.status}
                onChange={(e) => patch({ status: e.target.value as EventStatus })}
              >
                <option value="planning">Planning</option>
                <option value="confirmed">Confirmed</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </Select>
            </Field>
            <Field label="Date">
              <Input type="date" value={draft.date} onChange={(e) => patch({ date: e.target.value })} />
            </Field>
            <Field label="Time">
              <Input type="time" value={draft.time} onChange={(e) => patch({ time: e.target.value })} />
            </Field>
            <Field label="Event Type">
              <Select value={draft.type} onChange={(e) => patch({ type: e.target.value as EventType })}>
                {EVENT_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Venue" className="sm:col-span-3">
              <Input value={draft.venue} onChange={(e) => patch({ venue: e.target.value })} placeholder="Venue & room…" />
            </Field>
            <Field label="Event Description" className="sm:col-span-3">
              <Textarea rows={3} value={draft.description} onChange={(e) => patch({ description: e.target.value })} />
            </Field>
            <Field label="General Production Notes" className="sm:col-span-3">
              <Textarea rows={4} value={draft.notes} onChange={(e) => patch({ notes: e.target.value })} placeholder="Run of show, load-in dock access, power notes…" />
            </Field>
          </div>
        </Panel>
      )}

      {tab === 'equipment' && (
        <Panel title="Show Equipment List" subtitle="Pull directly from Equipment Inventory or add custom rental lines" accent="amber" screws>
          <div className="mb-4 grid gap-3 rounded-xl border border-line/60 bg-surface-2/60 p-3.5 sm:grid-cols-[1fr_1fr_90px_auto]">
            <Select
              value={selectedInvId}
              onChange={(e) => {
                const inv = inventory?.find((g) => g.id === e.target.value);
                setSelectedInvId(e.target.value);
                if (inv) setNewGearName(inv.name);
              }}
              aria-label="Pick from inventory"
            >
              <option value="">Pick from Equipment Inventory…</option>
              {inventory?.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name} ({g.category} · {g.quantity} avail)
                </option>
              ))}
            </Select>
            <Input
              value={newGearName}
              onChange={(e) => setNewGearName(e.target.value)}
              placeholder="Or type custom gear item…"
            />
            <Input
              type="number"
              min={1}
              value={newGearQty}
              onChange={(e) => setNewGearQty(Math.max(1, Number(e.target.value) || 1))}
            />
            <Button
              variant="primary"
              icon={<Plus className="h-4 w-4" />}
              onClick={() => {
                if (!newGearName.trim()) return;
                patch({
                  equipment: [
                    ...draft.equipment,
                    {
                      id: uid('eq'),
                      name: newGearName.trim(),
                      quantity: newGearQty,
                      equipmentId: selectedInvId || null,
                      notes: '',
                    },
                  ],
                });
                setNewGearName('');
                setSelectedInvId('');
                setNewGearQty(1);
              }}
            >
              Add Gear
            </Button>
          </div>

          <div className="space-y-2">
            {draft.equipment.map((item) => (
              <div key={item.id} className="grid items-center gap-2 rounded-xl border border-line/60 bg-surface-2/50 p-2.5 sm:grid-cols-[1fr_90px_1fr_auto]">
                <Input
                  value={item.name}
                  onChange={(e) =>
                    patch({
                      equipment: draft.equipment.map((x) => (x.id === item.id ? { ...x, name: e.target.value } : x)),
                    })
                  }
                />
                <Input
                  type="number"
                  min={0}
                  value={item.quantity}
                  onChange={(e) =>
                    patch({
                      equipment: draft.equipment.map((x) =>
                        x.id === item.id ? { ...x, quantity: Math.max(0, Number(e.target.value) || 0) } : x,
                      ),
                    })
                  }
                />
                <Input
                  value={item.notes}
                  placeholder="Notes…"
                  onChange={(e) =>
                    patch({
                      equipment: draft.equipment.map((x) => (x.id === item.id ? { ...x, notes: e.target.value } : x)),
                    })
                  }
                />
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => patch({ equipment: draft.equipment.filter((x) => x.id !== item.id) })}
                  aria-label="Remove gear line"
                >
                  <Trash2 className="h-4 w-4 text-danger" />
                </Button>
              </div>
            ))}
            {draft.equipment.length === 0 && <p className="py-6 text-center text-xs text-muted">No equipment added yet.</p>}
          </div>
        </Panel>
      )}

      {tab === 'inputs' && (
        <Panel title="Linked Stage Input List" subtitle="Connect or create a drag-and-drop patch sheet for this event" accent="led" screws>
          <div className="flex flex-wrap items-end gap-3">
            <Field label="Linked Stage Input List" className="min-w-[260px] flex-1">
              <Select
                value={draft.inputListId ?? ''}
                onChange={(e) => patch({ inputListId: e.target.value || null })}
              >
                <option value="">— None linked —</option>
                {inputLists?.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name} ({l.rows.length} channels)
                  </option>
                ))}
              </Select>
            </Field>
            <Button variant="primary" icon={<Plus className="h-4 w-4" />} onClick={createLinkedInputList}>
              Create New Input List
            </Button>
            {linkedList && (
              <Link to={`/input-lists/${linkedList.id}`}>
                <Button variant="secondary" iconRight={<ExternalLink className="h-4 w-4" />}>
                  Open in Builder
                </Button>
              </Link>
            )}
          </div>

          {linkedList ? (
            <div className="mt-5 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-line text-subtle">
                    <th className="py-2 pr-3">Ch</th>
                    <th className="py-2 pr-3">Instrument</th>
                    <th className="py-2 pr-3">Mic / DI</th>
                    <th className="py-2 pr-3">Stagebox</th>
                    <th className="py-2 pr-3">+48V</th>
                    <th className="py-2">Monitor</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line/40">
                  {linkedList.rows.map((r) => (
                    <tr key={r.id}>
                      <td className="py-2 pr-3 font-mono text-accent">{r.channel}</td>
                      <td className="py-2 pr-3 font-semibold text-fg">{r.instrument || '—'}</td>
                      <td className="py-2 pr-3 text-muted">
                        {r.micType} {r.micModel ? `(${r.micModel})` : ''}
                      </td>
                      <td className="py-2 pr-3 font-mono">{r.stagebox}</td>
                      <td className="py-2 pr-3">{r.phantom ? <Badge tone="danger">+48V</Badge> : '—'}</td>
                      <td className="py-2 text-muted">{r.monitor || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="mt-4 text-xs text-muted">Link an existing input list or click "Create New Input List" to start patching.</p>
          )}
        </Panel>
      )}

      {tab === 'outputs' && (
        <Panel title="M32 Output & Bus Configuration" subtitle="Document Main LR, Monitor Buses 1–12, FX Buses 13–16 and Matrix 1–6 destinations" accent="accent" screws>
          <div className="mb-4 grid gap-3 sm:grid-cols-[180px_1fr_auto]">
            <Select value={newOutName} onChange={(e) => setNewOutName(e.target.value)}>
              <option value="Main LR">Main LR</option>
              <option value="Mono / Centre">Mono / Centre (Subs)</option>
              {Array.from({ length: 16 }, (_, i) => (
                <option key={`b${i}`} value={`Bus ${i + 1}`}>
                  Bus {i + 1}
                </option>
              ))}
              {Array.from({ length: 6 }, (_, i) => (
                <option key={`m${i}`} value={`Matrix ${i + 1}`}>
                  Matrix {i + 1}
                </option>
              ))}
            </Select>
            <Input
              value={newOutDest}
              onChange={(e) => setNewOutDest(e.target.value)}
              placeholder="Destination (e.g. FOH Line Array, Lead Vocal Wedge, Livestream)…"
            />
            <Button
              variant="primary"
              icon={<Plus className="h-4 w-4" />}
              onClick={() => {
                if (!newOutDest.trim()) return;
                patch({
                  outputs: [
                    ...draft.outputs,
                    { id: uid('out'), output: newOutName, destination: newOutDest.trim(), notes: '' },
                  ],
                });
                setNewOutDest('');
              }}
            >
              Add Output
            </Button>
          </div>

          <div className="space-y-2">
            {draft.outputs.map((o) => (
              <div key={o.id} className="grid items-center gap-2 rounded-xl border border-line/60 bg-surface-2/50 p-2.5 sm:grid-cols-[160px_1fr_1fr_auto]">
                <Input
                  value={o.output}
                  onChange={(e) =>
                    patch({ outputs: draft.outputs.map((x) => (x.id === o.id ? { ...x, output: e.target.value } : x)) })
                  }
                />
                <Input
                  value={o.destination}
                  onChange={(e) =>
                    patch({ outputs: draft.outputs.map((x) => (x.id === o.id ? { ...x, destination: e.target.value } : x)) })
                  }
                />
                <Input
                  value={o.notes}
                  placeholder="Tap point / XLR socket notes…"
                  onChange={(e) =>
                    patch({ outputs: draft.outputs.map((x) => (x.id === o.id ? { ...x, notes: e.target.value } : x)) })
                  }
                />
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => patch({ outputs: draft.outputs.filter((x) => x.id !== o.id) })}
                >
                  <Trash2 className="h-4 w-4 text-danger" />
                </Button>
              </div>
            ))}
          </div>
        </Panel>
      )}

      {tab === 'monitors' && (
        <Panel title="Stage Monitor & IEM Requirements" accent="amber" screws>
          <Textarea
            rows={8}
            value={draft.monitorRequirements}
            onChange={(e) => patch({ monitorRequirements: e.target.value })}
            placeholder="Detail wedge positions, stereo IEM mixes, click/guide routing, and feedback precautions…"
          />
        </Panel>
      )}

      {tab === 'soundcheck' && (
        <Panel
          title="Soundcheck Schedule & Notes"
          accent="led"
          screws
          actions={
            <Button variant="primary" icon={<ClipboardCheck className="h-4 w-4" />} onClick={launchSoundcheck}>
              Launch Interactive Soundcheck Session
            </Button>
          }
        >
          <Textarea
            rows={8}
            value={draft.soundcheckNotes}
            onChange={(e) => patch({ soundcheckNotes: e.target.value })}
            placeholder="Band call time, line check order, ring-out notes, transition cues…"
          />
        </Panel>
      )}

      {tab === 'crew' && (
        <Panel title="Technical Crew & Roles" accent="violet" screws>
          <div className="mb-4 grid gap-3 sm:grid-cols-[1fr_1fr_1fr_auto]">
            <Input value={newCrewName} onChange={(e) => setNewCrewName(e.target.value)} placeholder="Name…" />
            <Input value={newCrewRole} onChange={(e) => setNewCrewRole(e.target.value)} placeholder="Role (FOH, Monitors, Stage Tech)…" />
            <Input value={newCrewContact} onChange={(e) => setNewCrewContact(e.target.value)} placeholder="Phone / Radio Ch…" />
            <Button
              variant="primary"
              icon={<Plus className="h-4 w-4" />}
              onClick={() => {
                if (!newCrewName.trim()) return;
                patch({
                  crew: [
                    ...draft.crew,
                    { id: uid('crew'), name: newCrewName.trim(), role: newCrewRole.trim(), contact: newCrewContact.trim() },
                  ],
                });
                setNewCrewName('');
                setNewCrewContact('');
              }}
            >
              Add Crew
            </Button>
          </div>
          <div className="space-y-2">
            {draft.crew.map((c) => (
              <div key={c.id} className="grid items-center gap-2 rounded-xl border border-line/60 bg-surface-2/50 p-2.5 sm:grid-cols-[1fr_1fr_1fr_auto]">
                <Input value={c.name} onChange={(e) => patch({ crew: draft.crew.map((x) => (x.id === c.id ? { ...x, name: e.target.value } : x)) })} />
                <Input value={c.role} onChange={(e) => patch({ crew: draft.crew.map((x) => (x.id === c.id ? { ...x, role: e.target.value } : x)) })} />
                <Input value={c.contact} onChange={(e) => patch({ crew: draft.crew.map((x) => (x.id === c.id ? { ...x, contact: e.target.value } : x)) })} />
                <Button size="icon" variant="ghost" onClick={() => patch({ crew: draft.crew.filter((x) => x.id !== c.id) })}>
                  <Trash2 className="h-4 w-4 text-danger" />
                </Button>
              </div>
            ))}
          </div>
        </Panel>
      )}

      {tab === 'checklist' && (
        <Panel
          title={`Event Preparation Checklist (${checkDone}/${draft.checklist.length})`}
          accent="led"
          screws
        >
          <div className="mb-4 flex gap-2">
            <Input
              value={newCheckText}
              onChange={(e) => setNewCheckText(e.target.value)}
              placeholder="Add checklist item…"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && newCheckText.trim()) {
                  patch({ checklist: [...draft.checklist, { id: uid('chk'), text: newCheckText.trim(), done: false }] });
                  setNewCheckText('');
                }
              }}
            />
            <Button
              variant="primary"
              onClick={() => {
                if (!newCheckText.trim()) return;
                patch({ checklist: [...draft.checklist, { id: uid('chk'), text: newCheckText.trim(), done: false }] });
                setNewCheckText('');
              }}
            >
              Add Task
            </Button>
          </div>
          <div className="space-y-2">
            {draft.checklist.map((item) => (
              <div
                key={item.id}
                className={cn(
                  'flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 transition',
                  item.done ? 'border-led/30 bg-led/5' : 'border-line/60 bg-surface-2/60',
                )}
              >
                <button
                  type="button"
                  onClick={() =>
                    patch({
                      checklist: draft.checklist.map((x) => (x.id === item.id ? { ...x, done: !x.done } : x)),
                    })
                  }
                  className="flex flex-1 items-center gap-3 text-left text-sm"
                >
                  {item.done ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-led" />
                  ) : (
                    <Circle className="h-4 w-4 shrink-0 text-subtle" />
                  )}
                  <span className={cn(item.done && 'text-muted line-through')}>{item.text}</span>
                </button>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => patch({ checklist: draft.checklist.filter((x) => x.id !== item.id) })}
                >
                  <Trash2 className="h-3.5 w-3.5 text-danger" />
                </Button>
              </div>
            ))}
          </div>
        </Panel>
      )}
    </Page>
  );
}
