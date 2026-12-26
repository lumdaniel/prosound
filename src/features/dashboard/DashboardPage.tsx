import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Activity,
  ArrowRight,
  AudioWaveform,
  Bot,
  Boxes,
  Calculator,
  CalendarDays,
  CheckCircle2,
  Circle,
  ClipboardCheck,
  FolderKanban,
  Layers,
  ListOrdered,
  Plus,
  Radio,
  SlidersHorizontal,
  Sparkles,
  Volume2,
} from 'lucide-react';
import {
  Badge,
  Button,
  HERO_IMAGES,
  Input,
  Led,
  LedMeter,
  Page,
  PageHeader,
  Panel,
  SectionTitle,
  Spinner,
  StatCard,
  stagger,
  useToast,
  type HeroImage,
} from '@/components/ui';
import { ConsoleArt, WaveArt } from '@/components/art/Illustrations';
import {
  useActivity,
  useConsoleConfigs,
  useEquipment,
  useEvents,
  useInputLists,
  useLocalState,
  usePresets,
  useSettings,
  useSoundchecks,
} from '@/lib/hooks';
import { repo } from '@/lib/repo';
import type { ChecklistItem } from '@/lib/types';
import { cn, daysUntil, errorMessage, formatDate, timeAgo, uid } from '@/lib/utils';

const QUICK_LAUNCH: {
  label: string;
  desc: string;
  to: string;
  image: HeroImage;
  icon: typeof CalendarDays;
  accent: string;
}[] = [
  {
    label: 'New Event',
    desc: 'Create church, concert, corporate or live band show',
    to: '/events?new=1',
    image: 'events',
    icon: CalendarDays,
    accent: 'from-cyan-400/80 to-sky-500/80',
  },
  {
    label: 'M32 Channel Setup',
    desc: '32 input strips, DL16 stagebox, buses, DCAs & mutes',
    to: '/m32',
    image: 'console',
    icon: SlidersHorizontal,
    accent: 'from-amber-400/80 to-orange-500/80',
  },
  {
    label: 'Effects Reference',
    desc: 'Hall, Plate, Vintage Room, Delay & Leisure Comp guides',
    to: '/fx',
    image: 'reverb',
    icon: Sparkles,
    accent: 'from-violet-400/80 to-fuchsia-500/80',
  },
  {
    label: 'Stage Input List',
    desc: 'Drag-and-drop patch sheet with instant A4 PDF export',
    to: '/input-lists',
    image: 'stagebox',
    icon: ListOrdered,
    accent: 'from-emerald-400/80 to-teal-500/80',
  },
  {
    label: 'Soundcheck Checklist',
    desc: 'Step-by-step line check, gain staging & ring-out flow',
    to: '/soundcheck',
    image: 'soundcheck',
    icon: ClipboardCheck,
    accent: 'from-cyan-400/80 to-teal-500/80',
  },
  {
    label: 'Audio Calculator',
    desc: 'dB gain, wavelength, delay time, impedance, crossover & SPL',
    to: '/calculators',
    image: 'speakers',
    icon: Calculator,
    accent: 'from-amber-400/80 to-yellow-500/80',
  },
];

const M32_QUICK_REFS: { title: string; badge: string; detail: string; to: string }[] = [
  {
    title: 'Channels 1–32 & +48V Gain Staging',
    badge: 'INPUTS',
    detail: 'Preamp trim (−18 dBFS target), HPF 20–400 Hz, 4-band PEQ, Gate & Comp.',
    to: '/m32',
  },
  {
    title: 'DL16 / AES50 Stagebox Patching',
    badge: 'STAGEBOX',
    detail: 'Inputs 1–16 mic/DI assignment, shielded Cat5e rules & channel push.',
    to: '/m32',
  },
  {
    title: 'Buses 1–16, Matrices & Sub Feeds',
    badge: 'OUTPUTS',
    detail: 'Pre-fader wedges/IEMs, post-fader FX 13–16, Main LR & Matrix delay fills.',
    to: '/m32',
  },
  {
    title: 'DCA 1–8 vs Mute Groups 1–6',
    badge: 'CONTROL',
    detail: 'Remote VCA-style level scaling vs instant scene-safe group muting.',
    to: '/m32',
  },
  {
    title: 'FX1–4 Send/Return vs FX5–8 Inserts',
    badge: 'FX RACK',
    detail: 'Reverbs & delays on Bus 13–16; dynamics/GEQ inserted directly.',
    to: '/fx',
  },
  {
    title: 'Interactive Parametric EQ & Comp Lab',
    badge: 'EQ LAB',
    detail: 'Real-time biquad curves, Web Audio pink-noise audition & 10 vocal/band presets.',
    to: '/eq',
  },
];

const DEFAULT_PREP_ITEMS: ChecklistItem[] = [
  { id: 'prep-1', text: 'Verify M32 firmware, sample rate (48 kHz) & AES50 clock sync LED', done: true },
  { id: 'prep-2', text: 'Inspect stage power distribution, XLR trunks & shielded Cat5e snake', done: true },
  { id: 'prep-3', text: 'Fresh batteries in all wireless handhelds / beltpacks & RF scan', done: false },
  { id: 'prep-4', text: 'Confirm stage input list & monitor mix count with band / stage manager', done: false },
  { id: 'prep-5', text: 'Walk venue with reference track + pink noise before band arrival', done: false },
];

export default function DashboardPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const { settings } = useSettings();

  const events = useEvents();
  const configs = useConsoleConfigs();
  const presets = usePresets();
  const inputLists = useInputLists();
  const soundchecks = useSoundchecks();
  const equipment = useEquipment();
  const activity = useActivity(10);

  const [fallbackChecklist, setFallbackChecklist] = useLocalState<ChecklistItem[]>(
    'dashboard-prep-checklist',
    DEFAULT_PREP_ITEMS,
  );
  const [newTaskText, setNewTaskText] = useState('');

  const loading = !events || !configs || !presets || !inputLists || !soundchecks || !equipment;

  const upcomingEvents = useMemo(() => {
    if (!events) return [];
    return [...events]
      .filter((e) => e.status !== 'cancelled' && daysUntil(e.date) >= -1)
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [events]);

  const activePrepEvent = upcomingEvents[0] ?? null;
  const prepItems = activePrepEvent && activePrepEvent.checklist.length > 0 ? activePrepEvent.checklist : fallbackChecklist;
  const prepDone = prepItems.filter((i) => i.done).length;
  const prepPct = prepItems.length > 0 ? Math.round((prepDone / prepItems.length) * 100) : 0;

  const togglePrepItem = async (itemId: string) => {
    if (activePrepEvent && activePrepEvent.checklist.length > 0) {
      const nextList = activePrepEvent.checklist.map((c) => (c.id === itemId ? { ...c, done: !c.done } : c));
      try {
        await repo.events.save({ ...activePrepEvent, checklist: nextList }, { silent: true });
      } catch (e) {
        toast.error('Could not update checklist', errorMessage(e));
      }
    } else {
      setFallbackChecklist((prev) => prev.map((c) => (c.id === itemId ? { ...c, done: !c.done } : c)));
    }
  };

  const addPrepItem = async () => {
    const text = newTaskText.trim();
    if (!text) return;
    const item: ChecklistItem = { id: uid('chk'), text, done: false };
    if (activePrepEvent && activePrepEvent.checklist.length > 0) {
      try {
        await repo.events.save({ ...activePrepEvent, checklist: [...activePrepEvent.checklist, item] });
        setNewTaskText('');
      } catch (e) {
        toast.error('Could not add checklist item', errorMessage(e));
      }
    } else {
      setFallbackChecklist((prev) => [...prev, item]);
      setNewTaskText('');
    }
  };

  const totalProjects =
    (events?.length ?? 0) + (configs?.length ?? 0) + (inputLists?.length ?? 0) + (soundchecks?.length ?? 0);
  const totalGearUnits = equipment?.reduce((sum, g) => sum + g.quantity, 0) ?? 0;

  const activityRoute = (kind: string, refId?: string) => {
    switch (kind) {
      case 'event':
        return refId ? `/events/${refId}` : '/events';
      case 'console':
        return refId ? `/m32?config=${refId}` : '/m32';
      case 'preset':
        return '/m32';
      case 'inputList':
        return refId ? `/input-lists/${refId}` : '/input-lists';
      case 'soundcheck':
        return refId ? `/soundcheck?session=${refId}` : '/soundcheck';
      case 'equipment':
        return '/inventory';
      case 'note':
        return refId ? `/notes?id=${refId}` : '/notes';
      default:
        return '/settings';
    }
  };

  return (
    <Page>
      <PageHeader
        eyebrow={
          settings.engineerName
            ? `FOH Control Room · ${settings.engineerName}${settings.organisation ? ` · ${settings.organisation}` : ''}`
            : 'FOH Control Room · Midas M32 & Live Production Suite'
        }
        title={
          <span>
            Pro<span className="text-gradient">Sound</span> Workstation
          </span>
        }
        subtitle="Manage Midas M32 scenes & channel strips, design drag-and-drop stage patch sheets, run structured soundchecks, calculate live acoustics, and consult the AI sound engineer."
        icon={Radio}
        image="console"
        actions={
          <div className="flex flex-wrap items-center gap-2.5">
            <Button variant="primary" icon={<Plus className="h-4 w-4" />} onClick={() => navigate('/events?new=1')}>
              New Event
            </Button>
            <Button variant="amber" icon={<SlidersHorizontal className="h-4 w-4" />} onClick={() => navigate('/m32')}>
              Open M32 Console
            </Button>
            <Button variant="secondary" icon={<Bot className="h-4 w-4 text-accent" />} onClick={() => navigate('/assistant')}>
              Ask AI Engineer
            </Button>
          </div>
        }
      >
        {/* Hardware telemetry ribbon inside hero */}
        <div className="mt-2 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-black/45 px-4 py-2.5 backdrop-blur-md">
          <div className="flex flex-wrap items-center gap-5 text-xs text-slate-300">
            <span className="flex items-center gap-2 font-mono">
              <Led on color="led" pulse /> AES50-A · DL16 READY
            </span>
            <span className="hidden items-center gap-2 font-mono sm:flex">
              <Led on color="accent" /> 48.0 kHz / 24-BIT
            </span>
            <span className="hidden items-center gap-2 font-mono md:flex">
              <Volume2 className="h-3.5 w-3.5 text-amber" /> HEADROOM TARGET: −18 dBFS
            </span>
          </div>
          <div className="flex items-center gap-3">
            <WaveArt className="h-6 w-32 opacity-85" />
            <div className="flex gap-1">
              <LedMeter segments={10} vertical={false} />
            </div>
          </div>
        </div>
      </PageHeader>

      {loading ? (
        <Spinner label="Loading live production workspace…" />
      ) : (
        <>
          {/* Top KPI LCD Readouts */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Total Saved Projects"
              value={totalProjects}
              icon={FolderKanban}
              tone="accent"
              delay={0}
              hint={`${events.length} events · ${configs.length} M32 scenes · ${inputLists.length} patch lists`}
              onClick={() => navigate('/events')}
            />
            <StatCard
              label="Upcoming Events"
              value={upcomingEvents.length}
              icon={CalendarDays}
              tone="amber"
              delay={0.06}
              hint={
                activePrepEvent
                  ? `Next: ${activePrepEvent.name} (${formatDate(activePrepEvent.date)})`
                  : 'No upcoming shows scheduled'
              }
              onClick={() => navigate('/events')}
            />
            <StatCard
              label="Saved Channel Presets"
              value={presets.length}
              icon={AudioWaveform}
              tone="violet"
              delay={0.12}
              hint="Recallable vocal, drum & instrument strips"
              onClick={() => navigate('/m32')}
            />
            <StatCard
              label="Equipment & Configs"
              value={totalGearUnits}
              icon={Boxes}
              tone="led"
              delay={0.18}
              hint={`${equipment.length} gear models · ${configs.length} console configs`}
              onClick={() => navigate('/inventory')}
            />
          </div>

          {/* Quick-Access Photo Launchpad */}
          <SectionTitle
            icon={Layers}
            action={
              <span className="font-mono text-xs text-subtle">6 DIRECT WORKFLOWS</span>
            }
          >
            Quick-Access Launchpad
          </SectionTitle>

          <motion.div
            variants={stagger.container}
            initial="hidden"
            animate="show"
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          >
            {QUICK_LAUNCH.map((item) => {
              const Icon = item.icon;
              return (
                <motion.div key={item.label} variants={stagger.item} whileHover={{ y: -4 }}>
                  <Link
                    to={item.to}
                    className="group relative flex h-40 flex-col justify-between overflow-hidden rounded-2xl border border-line/70 p-5 shadow-panel transition hover:border-accent/60"
                  >
                    <img
                      src={HERO_IMAGES[item.image]}
                      alt=""
                      aria-hidden
                      className="absolute inset-0 -z-20 h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#05070c]/95 via-[#05070c]/80 to-[#05070c]/35" />
                    <div className={cn('absolute inset-x-0 top-0 h-1 bg-gradient-to-r opacity-80', item.accent)} />

                    <div className="flex items-center justify-between">
                      <span className="grid h-10 w-10 place-items-center rounded-xl border border-white/15 bg-white/10 text-accent backdrop-blur">
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-black/50 px-2.5 py-1 font-mono text-[10px] text-slate-300 transition group-hover:border-accent/50 group-hover:text-accent">
                        OPEN <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                      </span>
                    </div>

                    <div>
                      <h3 className="font-display text-xl font-bold text-white group-hover:text-accent transition-colors">
                        {item.label}
                      </h3>
                      <p className="mt-0.5 line-clamp-2 text-xs text-slate-300">{item.desc}</p>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </motion.div>

          {/* Row 2: Upcoming Events + Interactive Event Preparation Checklist */}
          <div className="mt-8 grid gap-6 lg:grid-cols-12">
            <Panel
              title="Upcoming Events"
              subtitle="Live productions, church services & concerts"
              icon={CalendarDays}
              accent="amber"
              className="lg:col-span-7"
              screws
              actions={
                <Link to="/events">
                  <Button size="xs" variant="ghost" iconRight={<ArrowRight className="h-3.5 w-3.5" />}>
                    All Events
                  </Button>
                </Link>
              }
            >
              {upcomingEvents.length === 0 ? (
                <div className="py-8 text-center">
                  <p className="text-sm text-muted">No upcoming events scheduled.</p>
                  <Button
                    size="sm"
                    variant="primary"
                    className="mt-3"
                    icon={<Plus className="h-4 w-4" />}
                    onClick={() => navigate('/events?new=1')}
                  >
                    Schedule Event
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  {upcomingEvents.slice(0, 4).map((ev) => {
                    const diff = daysUntil(ev.date);
                    const pill =
                      diff === 0 ? 'Today' : diff === 1 ? 'Tomorrow' : diff < 0 ? 'In progress' : `In ${diff} days`;
                    const doneCnt = ev.checklist.filter((c) => c.done).length;
                    return (
                      <Link
                        key={ev.id}
                        to={`/events/${ev.id}`}
                        className="group flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line/60 bg-surface-2/60 p-3.5 transition hover:border-accent/50 hover:bg-surface-2"
                      >
                        <div className="flex min-w-0 items-center gap-3.5">
                          <div className="lcd flex h-12 w-14 shrink-0 flex-col items-center justify-center text-center leading-tight">
                            <span className="text-[10px] uppercase opacity-75">
                              {new Date(`${ev.date}T00:00:00`).toLocaleDateString(undefined, { month: 'short' })}
                            </span>
                            <span className="text-base font-bold">{ev.date.slice(8, 10)}</span>
                          </div>
                          <div className="min-w-0">
                            <p className="truncate font-display text-base font-bold text-fg group-hover:text-accent">
                              {ev.name}
                            </p>
                            <p className="truncate text-xs text-muted">
                              {ev.type} · {ev.venue || 'Venue TBD'} {ev.time ? `· ${ev.time}` : ''}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {ev.checklist.length > 0 && (
                            <Badge tone="neutral">
                              {doneCnt}/{ev.checklist.length} prep
                            </Badge>
                          )}
                          <Badge tone={diff <= 3 ? 'amber' : 'accent'} dot>
                            {pill}
                          </Badge>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </Panel>

            <Panel
              title="Event Preparation Checklist"
              subtitle={activePrepEvent ? `Linked to: ${activePrepEvent.name}` : 'Standard FOH Pre-Show Checklist'}
              icon={ClipboardCheck}
              accent="led"
              className="lg:col-span-5"
              screws
              actions={
                <Badge tone={prepPct === 100 ? 'led' : 'accent'}>
                  {prepDone}/{prepItems.length} ({prepPct}%)
                </Badge>
              }
            >
              {/* Progress bar */}
              <div className="mb-4 h-2 overflow-hidden rounded-full bg-surface-3">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-accent to-led"
                  initial={{ width: 0 }}
                  animate={{ width: `${prepPct}%` }}
                  transition={{ duration: 0.5 }}
                />
              </div>

              <ul className="max-h-60 space-y-2 overflow-y-auto pr-1">
                {prepItems.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => togglePrepItem(item.id)}
                      className={cn(
                        'flex w-full items-start gap-2.5 rounded-lg border px-3 py-2 text-left text-xs transition',
                        item.done
                          ? 'border-led/30 bg-led/5 text-muted line-through'
                          : 'border-line/60 bg-surface-2/60 text-fg hover:border-accent/40',
                      )}
                    >
                      {item.done ? (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-led" />
                      ) : (
                        <Circle className="mt-0.5 h-4 w-4 shrink-0 text-subtle" />
                      )}
                      <span>{item.text}</span>
                    </button>
                  </li>
                ))}
              </ul>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  addPrepItem();
                }}
                className="mt-3 flex gap-2"
              >
                <Input
                  value={newTaskText}
                  onChange={(e) => setNewTaskText(e.target.value)}
                  placeholder="Add preparation task…"
                  className="h-9 text-xs"
                />
                <Button type="submit" size="sm" variant="secondary">
                  Add
                </Button>
              </form>
            </Panel>
          </div>

          {/* Row 3: Quick Access to Midas M32 References */}
          <SectionTitle
            icon={SlidersHorizontal}
            action={
              <Link to="/m32">
                <Button size="xs" variant="outline" iconRight={<ArrowRight className="h-3.5 w-3.5" />}>
                  Full M32 Surface
                </Button>
              </Link>
            }
          >
            Midas M32 Console Quick Reference
          </SectionTitle>

          <div className="grid gap-6 lg:grid-cols-12">
            <Panel
              title="Live Console Surface Monitor"
              subtitle="Motorised faders, scribble strips & signal metering"
              accent="accent"
              className="lg:col-span-5"
              screws
            >
              <ConsoleArt className="rounded-xl border border-line/50 bg-[#05080d] p-2" />
              <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                <div className="panel-inset p-2.5">
                  <p className="font-lcd text-lg font-bold text-accent">32</p>
                  <p className="label-caps mt-0.5">Mic/Line Ins</p>
                </div>
                <div className="panel-inset p-2.5">
                  <p className="font-lcd text-lg font-bold text-amber">16 + 6</p>
                  <p className="label-caps mt-0.5">Buses + Matrix</p>
                </div>
                <div className="panel-inset p-2.5">
                  <p className="font-lcd text-lg font-bold text-led">8 / 6</p>
                  <p className="label-caps mt-0.5">DCAs / Mutes</p>
                </div>
              </div>
            </Panel>

            <div className="grid gap-3 sm:grid-cols-2 lg:col-span-7">
              {M32_QUICK_REFS.map((ref) => (
                <Link
                  key={ref.title}
                  to={ref.to}
                  className="panel group flex flex-col justify-between p-4 transition hover:-translate-y-0.5 hover:border-accent/50"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <Badge tone="accent">{ref.badge}</Badge>
                      <ArrowRight className="h-4 w-4 text-subtle transition-transform group-hover:translate-x-1 group-hover:text-accent" />
                    </div>
                    <h3 className="mt-2.5 font-display text-base font-bold text-fg group-hover:text-accent">
                      {ref.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-muted">{ref.detail}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Row 4: Saved Channel Presets + Recent Equipment Configurations + Recent Sound Engineering Sessions */}
          <div className="mt-8 grid gap-6 xl:grid-cols-3">
            {/* Saved Channel Presets */}
            <Panel
              title="Saved Channel Presets"
              subtitle="Starting-point strips ready to recall"
              icon={AudioWaveform}
              accent="violet"
              screws
              actions={
                <Link to="/m32">
                  <Button size="xs" variant="ghost">
                    Manage
                  </Button>
                </Link>
              }
            >
              {presets.length === 0 ? (
                <p className="py-6 text-center text-xs text-muted">
                  Save any M32 channel strip as a preset to see it here.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {presets.slice(0, 5).map((p) => (
                    <Link
                      key={p.id}
                      to="/m32"
                      className="flex items-start justify-between gap-3 rounded-xl border border-line/60 bg-surface-2/60 p-3 transition hover:border-violet/50"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-fg">{p.name}</p>
                        <p className="mt-0.5 line-clamp-1 text-xs text-muted">{p.description || 'Channel strip preset'}</p>
                        <div className="mt-1.5 flex flex-wrap gap-1.5 font-mono text-[10px] text-subtle">
                          {p.channel.hpfOn && <span>HPF {p.channel.hpfFreq}Hz</span>}
                          {p.channel.eq.on && <span>· 4-Band EQ</span>}
                          {p.channel.comp.on && <span>· {p.channel.comp.ratio}:1 Comp</span>}
                        </div>
                      </div>
                      <Badge tone="violet">{p.category || 'Strip'}</Badge>
                    </Link>
                  ))}
                </div>
              )}
            </Panel>

            {/* Recent Equipment Configurations */}
            <Panel
              title="Recent Equipment Configurations"
              subtitle="Saved M32 scenes & FOH hardware inventory"
              icon={Boxes}
              accent="accent"
              screws
              actions={
                <Link to="/inventory">
                  <Button size="xs" variant="ghost">
                    Inventory
                  </Button>
                </Link>
              }
            >
              <div className="space-y-2.5">
                {configs.slice(0, 2).map((cfg) => {
                  const activeCh = cfg.channels.filter((c) => !c.name.startsWith('Ch ')).length || 32;
                  const phantomCh = cfg.channels.filter((c) => c.phantom).length;
                  return (
                    <Link
                      key={cfg.id}
                      to={`/m32?config=${cfg.id}`}
                      className="block rounded-xl border border-accent/30 bg-accent/5 p-3 transition hover:border-accent"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-sm font-semibold text-fg">{cfg.name}</p>
                        <Badge tone="accent">M32 Scene</Badge>
                      </div>
                      <p className="mt-1 text-xs text-muted">
                        {activeCh} labelled channels · {phantomCh} with +48V · {timeAgo(cfg.updatedAt)}
                      </p>
                    </Link>
                  );
                })}
                {equipment.slice(0, 3).map((item) => (
                  <Link
                    key={item.id}
                    to={`/inventory?q=${encodeURIComponent(item.name)}`}
                    className="flex items-center justify-between gap-2 rounded-xl border border-line/60 bg-surface-2/60 px-3 py-2.5 transition hover:border-accent/40"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-fg">{item.name}</p>
                      <p className="truncate text-[11px] text-subtle">
                        {item.category} · {item.location || 'Storage'}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span className="font-lcd text-xs text-accent">×{item.quantity}</span>
                      <Led
                        on
                        color={
                          item.condition === 'Excellent' || item.condition === 'Good'
                            ? 'led'
                            : item.condition === 'Fair'
                              ? 'amber'
                              : 'danger'
                        }
                      />
                    </div>
                  </Link>
                ))}
              </div>
            </Panel>

            {/* Recent Sound Engineering Sessions */}
            <Panel
              title="Recent Engineering Sessions"
              subtitle="Soundchecks & live workspace activity"
              icon={Activity}
              accent="led"
              screws
              actions={
                <Link to="/soundcheck">
                  <Button size="xs" variant="ghost">
                    Soundcheck
                  </Button>
                </Link>
              }
            >
              <div className="space-y-2.5">
                {soundchecks.slice(0, 2).map((sc) => {
                  const doneCount = Object.values(sc.completed).filter(Boolean).length;
                  return (
                    <Link
                      key={sc.id}
                      to={`/soundcheck?session=${sc.id}`}
                      className="flex items-center justify-between rounded-xl border border-led/30 bg-led/5 p-3 transition hover:border-led"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-fg">{sc.name}</p>
                        <p className="text-[11px] text-muted">{doneCount} tasks checked · {timeAgo(sc.updatedAt)}</p>
                      </div>
                      <Badge tone="led">Session</Badge>
                    </Link>
                  );
                })}
                {(activity ?? []).slice(0, 5).map((act) => (
                  <Link
                    key={act.id}
                    to={activityRoute(act.kind, act.refId)}
                    className="flex items-center justify-between gap-2 rounded-lg border border-line/50 bg-surface-2/50 px-3 py-2 text-xs transition hover:border-accent/40"
                  >
                    <div className="min-w-0">
                      <span className="font-medium text-fg">{act.label}</span>
                      <span className="ml-1.5 text-[11px] text-subtle">({act.action})</span>
                    </div>
                    <span className="shrink-0 font-mono text-[10px] text-subtle">{timeAgo(act.at)}</span>
                  </Link>
                ))}
                {(!activity || activity.length === 0) && soundchecks.length === 0 && (
                  <p className="py-6 text-center text-xs text-muted">Your recent sound engineering sessions appear here.</p>
                )}
              </div>
            </Panel>
          </div>
        </>
      )}
    </Page>
  );
}
