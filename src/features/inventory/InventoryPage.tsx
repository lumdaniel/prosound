import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  Boxes,
  Cable,
  Copy,
  Cpu,
  Download,
  Edit3,
  Headphones,
  LayoutGrid,
  List,
  Mic,
  Minus,
  Plus,
  Radio,
  Server,
  SlidersHorizontal,
  Speaker,
  Trash2,
  Wrench,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import {
  Badge,
  Button,
  EmptyState,
  Field,
  Input,
  Led,
  Modal,
  Page,
  PageHeader,
  SearchInput,
  Select,
  Spinner,
  StatCard,
  Textarea,
  stagger,
  useConfirm,
  useToast,
} from '@/components/ui';
import { useEquipment } from '@/lib/hooks';
import { repo } from '@/lib/repo';
import {
  EQUIPMENT_CATEGORIES,
  type EquipmentCategory,
  type EquipmentCondition,
  type EquipmentItem,
} from '@/lib/types';
import { cn, downloadFile, errorMessage, matchesQuery, uid } from '@/lib/utils';
import { equipmentSchema, fieldErrors } from '@/lib/validation';

const CAT_ICONS: Record<EquipmentCategory, LucideIcon> = {
  'Digital mixing console': SlidersHorizontal,
  'Analog mixing console': SlidersHorizontal,
  Stagebox: Server,
  Microphone: Mic,
  'DI box': Zap,
  Speaker: Speaker,
  Subwoofer: Speaker,
  Amplifier: Cpu,
  Monitor: Headphones,
  'Wireless system': Radio,
  'Audio cable': Cable,
  'Stand / accessory': Wrench,
};

const CONDITIONS: EquipmentCondition[] = ['Excellent', 'Good', 'Fair', 'Needs repair', 'Out of service'];

function emptyItem(category: EquipmentCategory = 'Microphone'): EquipmentItem {
  const now = Date.now();
  return {
    id: uid('gear'),
    name: '',
    category,
    brand: '',
    model: '',
    quantity: 1,
    serial: '',
    condition: 'Good',
    location: '',
    notes: '',
    createdAt: now,
    updatedAt: now,
  };
}

export default function InventoryPage() {
  const items = useEquipment();
  const [params] = useSearchParams();
  const toast = useToast();
  const confirm = useConfirm();

  const [category, setCategory] = useState<'All' | EquipmentCategory>('All');
  const [condition, setCondition] = useState<'All' | EquipmentCondition>('All');
  const [query, setQuery] = useState(params.get('q') ?? '');
  const [sortBy, setSortBy] = useState<'name' | 'category' | 'quantity' | 'updated'>('category');
  const [view, setView] = useState<'grid' | 'table'>('grid');

  const [modalOpen, setModalOpen] = useState(false);
  const [draft, setDraft] = useState<EquipmentItem>(() => emptyItem());
  const [isEditing, setIsEditing] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const q = params.get('q');
    if (q !== null) setQuery(q);
  }, [params]);

  const countsByCategory = useMemo(() => {
    const m = new Map<string, number>();
    items?.forEach((i) => m.set(i.category, (m.get(i.category) ?? 0) + 1));
    return m;
  }, [items]);

  const stats = useMemo(() => {
    const list = items ?? [];
    return {
      models: list.length,
      units: list.reduce((s, x) => s + x.quantity, 0),
      attention: list.filter((x) => x.condition === 'Needs repair' || x.condition === 'Out of service').length,
      categoriesActive: new Set(list.map((x) => x.category)).size,
    };
  }, [items]);

  const filtered = useMemo(() => {
    if (!items) return [];
    return [...items]
      .filter((x) => (category === 'All' ? true : x.category === category))
      .filter((x) => (condition === 'All' ? true : x.condition === condition))
      .filter((x) => matchesQuery(`${x.name} ${x.brand} ${x.model} ${x.category} ${x.serial} ${x.location} ${x.notes}`, query))
      .sort((a, b) => {
        if (sortBy === 'name') return a.name.localeCompare(b.name);
        if (sortBy === 'category') return a.category.localeCompare(b.category) || a.name.localeCompare(b.name);
        if (sortBy === 'quantity') return b.quantity - a.quantity;
        return b.updatedAt - a.updatedAt;
      });
  }, [items, category, condition, query, sortBy]);

  const openAdd = () => {
    setDraft(emptyItem(category === 'All' ? 'Microphone' : category));
    setIsEditing(false);
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (item: EquipmentItem) => {
    setDraft({ ...item });
    setIsEditing(true);
    setErrors({});
    setModalOpen(true);
  };

  const handleSave = async () => {
    const clean = {
      ...draft,
      name: draft.name.trim(),
      brand: draft.brand.trim(),
      model: draft.model.trim(),
      location: draft.location.trim(),
      serial: draft.serial.trim(),
    };
    const errs = fieldErrors(equipmentSchema, clean);
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    try {
      setSaving(true);
      await repo.equipment.save(clean);
      setModalOpen(false);
      toast.success(isEditing ? 'Equipment updated' : 'Equipment added');
    } catch (e) {
      toast.error('Save failed', errorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  const adjustQty = async (item: EquipmentItem, delta: number) => {
    const nextQty = Math.max(0, item.quantity + delta);
    await repo.equipment.save({ ...item, quantity: nextQty }, { silent: true });
  };

  const handleDuplicate = async (item: EquipmentItem) => {
    const now = Date.now();
    await repo.equipment.save({
      ...item,
      id: uid('gear'),
      name: `${item.name} (Copy)`,
      createdAt: now,
      updatedAt: now,
    });
    toast.success('Item duplicated');
  };

  const handleDelete = async (item: EquipmentItem) => {
    const ok = await confirm({
      title: `Delete "${item.name}"?`,
      description: 'This item will be permanently removed from your equipment inventory.',
      confirmLabel: 'Delete item',
      danger: true,
    });
    if (!ok) return;
    await repo.equipment.remove(item.id);
    toast.info('Equipment removed');
  };

  const exportCsv = () => {
    const header = ['Name', 'Category', 'Brand', 'Model', 'Quantity', 'Condition', 'Location', 'Serial', 'Notes'];
    const esc = (s: string | number) => `"${String(s).replace(/"/g, '""')}"`;
    const lines = [
      header.join(','),
      ...filtered.map((i) =>
        [i.name, i.category, i.brand, i.model, i.quantity, i.condition, i.location, i.serial, i.notes]
          .map(esc)
          .join(','),
      ),
    ];
    downloadFile('prosound-equipment-inventory.csv', lines.join('\n'), 'text/csv');
    toast.success('Exported CSV inventory');
  };

  const conditionLed = (c: EquipmentCondition): 'led' | 'amber' | 'danger' =>
    c === 'Excellent' || c === 'Good' ? 'led' : c === 'Fair' ? 'amber' : 'danger';

  return (
    <Page>
      <PageHeader
        eyebrow="Hardware Asset Database"
        title="Equipment Inventory"
        subtitle="Track digital & analog consoles, AES50 stageboxes, microphones, DIs, line-array tops, subwoofers, amplifiers, wedges, wireless RF systems, cables and stands."
        icon={Boxes}
        image="inventory"
        actions={
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" icon={<Download className="h-4 w-4" />} onClick={exportCsv}>
              Export CSV
            </Button>
            <Button variant="primary" icon={<Plus className="h-4 w-4" />} onClick={openAdd}>
              Add Equipment
            </Button>
          </div>
        }
      />

      {!items ? (
        <Spinner label="Loading equipment warehouse…" />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Gear Models" value={stats.models} icon={Boxes} tone="accent" />
            <StatCard label="Total Units in Stock" value={stats.units} icon={Speaker} tone="led" delay={0.05} />
            <StatCard label="Active Categories" value={`${stats.categoriesActive}/12`} icon={SlidersHorizontal} tone="violet" delay={0.1} />
            <StatCard
              label="Needs Repair / Out"
              value={stats.attention}
              icon={AlertTriangle}
              tone="amber"
              delay={0.15}
              onClick={() => setCondition(condition === 'Needs repair' ? 'All' : 'Needs repair')}
            />
          </div>

          {/* 12 Category Chips */}
          <div className="mt-6 flex gap-2 overflow-x-auto pb-2">
            <button
              type="button"
              onClick={() => setCategory('All')}
              className={cn(
                'shrink-0 rounded-xl border px-3.5 py-2 text-xs font-semibold transition',
                category === 'All'
                  ? 'border-accent bg-accent/15 text-accent shadow-glow'
                  : 'border-line bg-surface-2 text-muted hover:text-fg',
              )}
            >
              All ({items.length})
            </button>
            {EQUIPMENT_CATEGORIES.map((cat) => {
              const Icon = CAT_ICONS[cat];
              const cnt = countsByCategory.get(cat) ?? 0;
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(active ? 'All' : cat)}
                  className={cn(
                    'flex shrink-0 items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition',
                    active
                      ? 'border-accent bg-accent/15 text-accent shadow-glow'
                      : 'border-line bg-surface-2 text-muted hover:border-accent/40 hover:text-fg',
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{cat}</span>
                  <span className="rounded-full bg-surface px-1.5 font-mono text-[10px]">{cnt}</span>
                </button>
              );
            })}
          </div>

          {/* Filter / Sort / View Bar */}
          <div className="panel mt-4 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <Select
                  value={condition}
                  onChange={(e) => setCondition(e.target.value as 'All' | EquipmentCondition)}
                  className="w-44"
                >
                  <option value="All">All Conditions</option>
                  {CONDITIONS.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </Select>
                <Select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                  className="w-44"
                >
                  <option value="category">Sort: Category</option>
                  <option value="name">Sort: Name</option>
                  <option value="quantity">Sort: Quantity</option>
                  <option value="updated">Sort: Recently Updated</option>
                </Select>
              </div>
              <div className="flex items-center gap-2">
                <SearchInput
                  value={query}
                  onChange={setQuery}
                  placeholder="Search brand, model, serial, case…"
                  className="w-64"
                />
                <div className="flex rounded-lg border border-line bg-surface-2 p-0.5">
                  <button
                    type="button"
                    onClick={() => setView('grid')}
                    className={cn(
                      'rounded-md p-2',
                      view === 'grid' ? 'bg-accent text-slate-950' : 'text-subtle hover:text-fg',
                    )}
                    aria-label="Grid view"
                  >
                    <LayoutGrid className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setView('table')}
                    className={cn(
                      'rounded-md p-2',
                      view === 'table' ? 'bg-accent text-slate-950' : 'text-subtle hover:text-fg',
                    )}
                    aria-label="Table view"
                  >
                    <List className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {filtered.length === 0 ? (
            <EmptyState
              icon={Boxes}
              title="No matching equipment"
              description="Add consoles, microphones, speakers or cables to your inventory or clear your search filter."
              action={
                <Button variant="primary" icon={<Plus className="h-4 w-4" />} onClick={openAdd}>
                  Add Equipment
                </Button>
              }
              className="mt-6"
            />
          ) : view === 'grid' ? (
            <motion.div
              variants={stagger.container}
              initial="hidden"
              animate="show"
              className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
            >
              {filtered.map((item) => {
                const Icon = CAT_ICONS[item.category];
                return (
                  <motion.div key={item.id} variants={stagger.item} whileHover={{ y: -3 }}>
                    <div className="panel flex h-full flex-col justify-between p-4 transition hover:border-accent/50">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-accent/30 bg-accent/10 text-accent">
                            <Icon className="h-5 w-5" />
                          </span>
                          <div className="flex items-center gap-1.5">
                            <Led on color={conditionLed(item.condition)} />
                            <span className="text-xs font-medium text-muted">{item.condition}</span>
                          </div>
                        </div>

                        <p className="label-caps mt-3">{item.category}</p>
                        <h3 className="mt-0.5 font-display text-lg font-bold text-fg">{item.name}</h3>
                        <p className="text-xs text-muted">
                          {[item.brand, item.model].filter(Boolean).join(' · ') || 'Standard model'}
                        </p>
                        {item.location && (
                          <p className="mt-1 font-mono text-[11px] text-accent">Location: {item.location}</p>
                        )}
                        {item.notes && <p className="mt-1.5 line-clamp-2 text-xs text-subtle">{item.notes}</p>}
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-line/50 pt-3">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => adjustQty(item, -1)}
                            className="grid h-7 w-7 place-items-center rounded-md border border-line bg-surface-2 hover:border-accent"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="lcd min-w-[44px] px-2 py-0.5 text-center text-xs font-bold">
                            ×{item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => adjustQty(item, 1)}
                            className="grid h-7 w-7 place-items-center rounded-md border border-line bg-surface-2 hover:border-accent"
                            aria-label="Increase quantity"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>

                        <div className="flex items-center gap-1">
                          <Button size="icon" variant="ghost" onClick={() => openEdit(item)} aria-label="Edit item">
                            <Edit3 className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => handleDuplicate(item)}
                            aria-label="Duplicate item"
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => handleDelete(item)}
                            aria-label="Delete item"
                          >
                            <Trash2 className="h-3.5 w-3.5 text-danger" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          ) : (
            <div className="panel mt-6 overflow-x-auto p-0">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-line bg-surface-2/80 text-[11px] uppercase tracking-wider text-subtle">
                    <th className="px-4 py-3">Equipment</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Brand / Model</th>
                    <th className="px-4 py-3">Qty</th>
                    <th className="px-4 py-3">Condition</th>
                    <th className="px-4 py-3">Location</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line/40">
                  {filtered.map((item) => (
                    <tr key={item.id} className="hover:bg-surface-2/40">
                      <td className="px-4 py-3 font-semibold text-fg">{item.name}</td>
                      <td className="px-4 py-3 text-muted">{item.category}</td>
                      <td className="px-4 py-3 text-muted">{[item.brand, item.model].filter(Boolean).join(' ')}</td>
                      <td className="px-4 py-3 font-lcd text-accent">×{item.quantity}</td>
                      <td className="px-4 py-3">
                        <Badge tone={conditionLed(item.condition)}>{item.condition}</Badge>
                      </td>
                      <td className="px-4 py-3 text-muted">{item.location || '—'}</td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex gap-1">
                          <Button size="xs" variant="ghost" onClick={() => openEdit(item)}>
                            Edit
                          </Button>
                          <Button size="xs" variant="ghost" onClick={() => handleDelete(item)}>
                            <Trash2 className="h-3.5 w-3.5 text-danger" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {/* Add / Edit Equipment Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={isEditing ? 'Edit Equipment Item' : 'Add Equipment to Inventory'}
        size="md"
        footer={
          <>
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" loading={saving} onClick={handleSave}>
              {isEditing ? 'Save Changes' : 'Add Equipment'}
            </Button>
          </>
        }
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Equipment Name" error={errors.name} className="sm:col-span-2">
            <Input
              value={draft.name}
              invalid={!!errors.name}
              onChange={(e) => setDraft({ ...draft, name: e.target.value })}
              placeholder="e.g. Shure Beta 58A / Midas DL32"
              autoFocus
            />
          </Field>
          <Field label="Category" error={errors.category}>
            <Select
              value={draft.category}
              onChange={(e) => setDraft({ ...draft, category: e.target.value as EquipmentCategory })}
            >
              {EQUIPMENT_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Condition" error={errors.condition}>
            <Select
              value={draft.condition}
              onChange={(e) => setDraft({ ...draft, condition: e.target.value as EquipmentCondition })}
            >
              {CONDITIONS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Brand">
            <Input
              value={draft.brand}
              onChange={(e) => setDraft({ ...draft, brand: e.target.value })}
              placeholder="Midas / Shure / RCF / Radial"
            />
          </Field>
          <Field label="Model">
            <Input
              value={draft.model}
              onChange={(e) => setDraft({ ...draft, model: e.target.value })}
              placeholder="M32 LIVE / SM58"
            />
          </Field>
          <Field label="Quantity" error={errors.quantity}>
            <Input
              type="number"
              min={0}
              value={draft.quantity}
              invalid={!!errors.quantity}
              onChange={(e) => setDraft({ ...draft, quantity: Number(e.target.value) })}
            />
          </Field>
          <Field label="Storage / Rack Location">
            <Input
              value={draft.location}
              onChange={(e) => setDraft({ ...draft, location: e.target.value })}
              placeholder="Mic Case A / FOH Booth / Stage Left"
            />
          </Field>
          <Field label="Serial Number / Asset Tag" className="sm:col-span-2">
            <Input
              value={draft.serial}
              onChange={(e) => setDraft({ ...draft, serial: e.target.value })}
              placeholder="Optional serial number…"
            />
          </Field>
          <Field label="Notes / Maintenance History" className="sm:col-span-2">
            <Textarea
              rows={3}
              value={draft.notes}
              onChange={(e) => setDraft({ ...draft, notes: e.target.value })}
              placeholder="Firmware version, phantom requirement, maintenance notes…"
            />
          </Field>
        </div>
      </Modal>
    </Page>
  );
}
