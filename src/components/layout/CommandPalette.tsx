import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { CornerDownLeft, Search } from 'lucide-react';
import { useSearchIndex, type SearchResult } from '@/app/searchIndex';
import { cn, matchesQuery } from '@/lib/utils';

export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [q, setQ] = useState('');
  const [active, setActive] = useState(0);
  const navigate = useNavigate();
  const index = useSearchIndex();
  const listRef = useRef<HTMLDivElement>(null);

  const results = useMemo<SearchResult[]>(() => {
    const filtered = index.filter((r) => matchesQuery(`${r.title} ${r.subtitle ?? ''} ${r.group} ${r.keywords ?? ''}`, q));
    return filtered.slice(0, 60);
  }, [index, q]);

  useEffect(() => {
    if (open) {
      setQ('');
      setActive(0);
    }
  }, [open]);
  useEffect(() => setActive(0), [q]);

  const go = (r?: SearchResult) => {
    if (!r) return;
    navigate(r.to);
    onClose();
  };

  useEffect(() => {
    const el = listRef.current?.querySelector(`[data-idx="${active}"]`);
    el?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  const grouped = useMemo(() => {
    const m = new Map<string, { r: SearchResult; i: number }[]>();
    results.forEach((r, i) => {
      if (!m.has(r.group)) m.set(r.group, []);
      m.get(r.group)!.push({ r, i });
    });
    return [...m.entries()];
  }, [results]);

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[150] flex items-start justify-center p-4 pt-[10vh]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
          <motion.div
            initial={{ opacity: 0, y: -16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 420, damping: 34 }}
            className="panel relative w-full max-w-2xl overflow-hidden"
            role="dialog"
            aria-label="Global search"
          >
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent to-transparent" />
            <div className="flex items-center gap-3 border-b border-line/60 px-4">
              <Search className="h-5 w-5 text-accent" />
              <input
                autoFocus
                value={q}
                onChange={(e) => setQ(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    setActive((a) => Math.min(results.length - 1, a + 1));
                  } else if (e.key === 'ArrowUp') {
                    e.preventDefault();
                    setActive((a) => Math.max(0, a - 1));
                  } else if (e.key === 'Enter') {
                    go(results[active]);
                  } else if (e.key === 'Escape') onClose();
                }}
                placeholder="Search pages, events, FX, EQ examples, knowledge topics, gear…"
                className="h-14 flex-1 bg-transparent text-base outline-none placeholder:text-subtle"
                aria-label="Search"
              />
              <kbd className="rounded-md border border-line px-1.5 py-0.5 font-mono text-[10px] text-subtle">ESC</kbd>
            </div>
            <div ref={listRef} className="max-h-[60vh] overflow-y-auto p-2">
              {results.length === 0 && <p className="px-4 py-10 text-center text-sm text-muted">No results for “{q}”.</p>}
              {grouped.map(([group, items]) => (
                <div key={group} className="mb-2">
                  <p className="label-caps px-3 py-1.5">{group}</p>
                  {items.map(({ r, i }) => {
                    const Icon = r.icon;
                    return (
                      <button
                        key={`${r.group}-${r.id}`}
                        data-idx={i}
                        onMouseEnter={() => setActive(i)}
                        onClick={() => go(r)}
                        className={cn(
                          'flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left transition-colors',
                          i === active ? 'bg-accent/10 text-fg' : 'text-muted hover:bg-surface-3/60',
                        )}
                      >
                        <span className={cn('grid h-8 w-8 shrink-0 place-items-center rounded-lg border', i === active ? 'border-accent/40 text-accent' : 'border-line')}>
                          <Icon className="h-4 w-4" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium text-fg">{r.title}</span>
                          {r.subtitle && <span className="block truncate text-xs text-subtle">{r.subtitle}</span>}
                        </span>
                        {i === active && <CornerDownLeft className="h-4 w-4 text-accent" />}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
