import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, ChevronUp, Layers, MapPin, Plus, Sparkles, Zap } from 'lucide-react';
import {
  Badge,
  Button,
  HERO_IMAGES,
  Input,
  Modal,
  Select,
} from '@/components/ui';
import { STAGE_TEMPLATES, type StageTemplate } from '@/data/stageTemplates';
import type { EventProject } from '@/lib/types';
import { AnimatedInstrumentStrip } from './PresetIcon';

export function TemplateCard({
  template,
  onSelect,
  creating,
}: {
  template: StageTemplate;
  onSelect: (template: StageTemplate) => void;
  creating?: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const phantomCount = template.rows.filter((r) => r.phantom).length;
  const standCount = template.rows.filter((r) => r.stand !== 'None').length;

  return (
    <motion.article
      whileHover={{ y: -3 }}
      className="panel group flex flex-col overflow-hidden transition-colors hover:border-accent/45"
    >
      {/* Photo banner with overlay & badges */}
      <div className="relative h-36 w-full overflow-hidden border-b border-line/60">
        <img
          src={HERO_IMAGES[template.heroImage]}
          alt=""
          aria-hidden
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          onError={(e) => ((e.target as HTMLImageElement).style.display = 'none')}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#06090f] via-[#06090f]/60 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#06090f]/80 via-transparent to-[#06090f]/50" />

        <div className="absolute left-3.5 right-3.5 top-3 flex items-center justify-between gap-2">
          <Badge tone="accent" dot>
            {template.eventType}
          </Badge>
          <div className="flex items-center gap-1.5">
            <span className="lcd px-2 py-0.5 text-[11px] font-bold">
              {template.rows.length} CH
            </span>
            {phantomCount > 0 && (
              <span className="inline-flex items-center gap-1 rounded-md border border-amber/40 bg-[#1a1204]/90 px-2 py-0.5 font-mono text-[10px] font-bold text-amber">
                <Zap className="h-2.5 w-2.5" />
                {phantomCount} × +48V
              </span>
            )}
          </div>
        </div>

        <div className="absolute bottom-3 left-3.5 right-3.5">
          <h3 className="font-display text-lg font-bold leading-snug text-white">
            {template.name}
          </h3>
          <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-slate-300">
            <MapPin className="h-3 w-3 text-accent" />
            Suggested venue: {template.recommendedVenue} · {standCount} stands
          </p>
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col justify-between gap-4 p-4">
        <div className="space-y-3">
          <p className="text-xs leading-relaxed text-muted">{template.description}</p>

          {/* Animated preview of instrument icons */}
          <div className="panel-inset p-2.5">
            <div className="mb-1.5 flex items-center justify-between">
              <span className="label-caps">Animated Stage Patch Preview</span>
              <span className="font-mono text-[10px] text-subtle">Hover icons for mic info</span>
            </div>
            <AnimatedInstrumentStrip rows={template.rows} maxVisible={11} />
          </div>

          {/* Highlight chips */}
          <div className="flex flex-wrap gap-1.5">
            {template.highlights.map((h) => (
              <span
                key={h}
                className="rounded-md border border-line/70 bg-surface-2 px-2 py-0.5 text-[11px] text-muted"
              >
                {h}
              </span>
            ))}
          </div>

          {/* Expandable full channel preview */}
          <div>
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline"
            >
              {expanded ? (
                <>
                  <ChevronUp className="h-3.5 w-3.5" /> Hide full channel list
                </>
              ) : (
                <>
                  <ChevronDown className="h-3.5 w-3.5" /> Inspect all {template.rows.length} channels
                </>
              )}
            </button>

            <AnimatePresence initial={false}>
              {expanded && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <div className="mt-2 max-h-48 overflow-y-auto rounded-lg border border-line/70 bg-surface-2/80 text-[11px]">
                    <table className="w-full text-left">
                      <thead className="sticky top-0 bg-surface-3 text-[10px] uppercase tracking-wider text-subtle">
                        <tr>
                          <th className="px-2 py-1">Ch</th>
                          <th className="px-2 py-1">Instrument</th>
                          <th className="px-2 py-1">Model</th>
                          <th className="px-2 py-1">+48V</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-line/40">
                        {template.rows.map((r, i) => (
                          <tr key={`${r.instrument}-${i}`} className="text-muted">
                            <td className="px-2 py-1 font-mono text-accent">
                              {String(i + 1).padStart(2, '0')}
                            </td>
                            <td className="px-2 py-1 font-medium text-fg">{r.instrument}</td>
                            <td className="px-2 py-1">{r.micModel}</td>
                            <td className="px-2 py-1 font-mono text-amber">
                              {r.phantom ? '+48V' : '—'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <Button
          variant="primary"
          size="sm"
          loading={creating}
          icon={<Plus className="h-4 w-4" />}
          onClick={() => onSelect(template)}
          className="w-full justify-center"
        >
          Use This Stage Template
        </Button>
      </div>
    </motion.article>
  );
}

export function TemplateGalleryModal({
  open,
  onClose,
  events,
  defaultVenue,
  onCreateFromTemplate,
}: {
  open: boolean;
  onClose: () => void;
  events?: EventProject[];
  defaultVenue?: string;
  onCreateFromTemplate: (
    template: StageTemplate,
    overrides: { name?: string; venue?: string; eventId?: string | null },
  ) => Promise<void>;
}) {
  const [customName, setCustomName] = useState('');
  const [customVenue, setCustomVenue] = useState(defaultVenue ?? '');
  const [linkedEventId, setLinkedEventId] = useState<string>('');
  const [busyId, setBusyId] = useState<string | null>(null);

  const handleSelect = async (template: StageTemplate) => {
    setBusyId(template.id);
    try {
      const selectedEvent = events?.find((e) => e.id === linkedEventId);
      await onCreateFromTemplate(template, {
        name: customName.trim() || undefined,
        venue: customVenue.trim() || selectedEvent?.venue || undefined,
        eventId: linkedEventId || null,
      });
      setCustomName('');
      onClose();
    } finally {
      setBusyId(null);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="xl"
      title={
        <span className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-accent" />
          Stage Input List Template Gallery
        </span>
      }
      description="Choose a production-tested stage plot with pre-assigned microphones, stands, phantom power, and monitor mixes."
      footer={
        <Button variant="ghost" onClick={onClose}>
          Cancel
        </Button>
      }
    >
      <div className="space-y-5">
        {/* Optional pre-fill strip */}
        <div className="panel-inset grid grid-cols-1 gap-3 p-3.5 sm:grid-cols-3">
          <div>
            <label className="label-caps mb-1 block" htmlFor="tpl-custom-name">
              Optional Custom Name
            </label>
            <Input
              id="tpl-custom-name"
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              placeholder="Defaults to template name…"
            />
          </div>
          <div>
            <label className="label-caps mb-1 block" htmlFor="tpl-custom-venue">
              Optional Venue Override
            </label>
            <Input
              id="tpl-custom-venue"
              value={customVenue}
              onChange={(e) => setCustomVenue(e.target.value)}
              placeholder="Defaults to template venue…"
            />
          </div>
          <div>
            <label className="label-caps mb-1 block" htmlFor="tpl-linked-event">
              Link to Event (Optional)
            </label>
            <Select
              id="tpl-linked-event"
              value={linkedEventId}
              onChange={(e) => setLinkedEventId(e.target.value)}
            >
              <option value="">— No linked event —</option>
              {events?.map((ev) => (
                <option key={ev.id} value={ev.id}>
                  {ev.name} ({ev.date})
                </option>
              ))}
            </Select>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-subtle">
          <span className="inline-flex items-center gap-1.5">
            <Layers className="h-3.5 w-3.5 text-accent" />
            {STAGE_TEMPLATES.length} engineered templates available
          </span>
          <span>All channels & stagebox patches remain 100% editable after creation</span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {STAGE_TEMPLATES.map((tpl) => (
            <TemplateCard
              key={tpl.id}
              template={tpl}
              creating={busyId === tpl.id}
              onSelect={handleSelect}
            />
          ))}
        </div>
      </div>
    </Modal>
  );
}
