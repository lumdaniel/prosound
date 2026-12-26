import { useMemo } from 'react';
import { Boxes, CalendarDays, ListOrdered, NotebookPen, SlidersHorizontal, type LucideIcon } from 'lucide-react';
import { ALL_NAV_ITEMS } from './nav';
import { useConsoleConfigs, useEquipment, useEvents, useInputLists, useNotes } from '@/lib/hooks';
import { STATIC_SEARCH } from './staticSearch';

export interface SearchResult {
  id: string;
  group: string;
  title: string;
  subtitle?: string;
  keywords?: string;
  to: string;
  icon: LucideIcon;
}

/** Combines navigation, static reference content and live database records. */
export function useSearchIndex(): SearchResult[] {
  const events = useEvents();
  const equipment = useEquipment();
  const lists = useInputLists();
  const notes = useNotes();
  const configs = useConsoleConfigs();

  return useMemo(() => {
    const out: SearchResult[] = ALL_NAV_ITEMS.map((n) => ({
      id: n.to,
      group: 'Pages',
      title: n.label,
      subtitle: n.description,
      keywords: n.keywords,
      to: n.to,
      icon: n.icon,
    }));
    events?.forEach((e) =>
      out.push({ id: e.id, group: 'Events', title: e.name, subtitle: `${e.type} · ${e.venue || 'No venue'} · ${e.date}`, to: `/events/${e.id}`, icon: CalendarDays }),
    );
    lists?.forEach((l) =>
      out.push({ id: l.id, group: 'Input lists', title: l.name, subtitle: `${l.rows.length} inputs`, keywords: l.rows.map((r) => r.instrument).join(' '), to: `/input-lists/${l.id}`, icon: ListOrdered }),
    );
    configs?.forEach((c) =>
      out.push({ id: c.id, group: 'M32 configurations', title: c.name, subtitle: c.description || '32 channels', to: `/m32?config=${c.id}`, icon: SlidersHorizontal }),
    );
    equipment?.forEach((q) =>
      out.push({ id: q.id, group: 'Equipment', title: q.name, subtitle: `${q.category} · ${q.brand} ${q.model}`.trim(), keywords: q.serial, to: `/inventory?q=${encodeURIComponent(q.name)}`, icon: Boxes }),
    );
    notes?.forEach((n) => out.push({ id: n.id, group: 'Notes', title: n.title, subtitle: n.tags.join(', '), keywords: n.body.slice(0, 200), to: `/notes?id=${n.id}`, icon: NotebookPen }));
    out.push(...STATIC_SEARCH);
    return out;
  }, [events, equipment, lists, notes, configs]);
}
