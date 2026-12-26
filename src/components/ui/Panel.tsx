import { type ReactNode, type HTMLAttributes } from 'react';
import { motion } from 'framer-motion';
import { Loader2, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

/* ------------------------------------------------------------------ */
/* Panel – the hardware-style card used everywhere                     */
/* ------------------------------------------------------------------ */
export function Panel({
  title,
  subtitle,
  icon: Icon,
  actions,
  children,
  className,
  bodyClassName,
  screws = false,
  accent,
  ...rest
}: {
  title?: ReactNode;
  subtitle?: ReactNode;
  icon?: LucideIcon;
  actions?: ReactNode;
  children?: ReactNode;
  className?: string;
  bodyClassName?: string;
  screws?: boolean;
  accent?: 'accent' | 'amber' | 'led' | 'violet' | 'danger';
} & Omit<HTMLAttributes<HTMLDivElement>, 'title'>) {
  const accentBar = {
    accent: 'from-accent/80',
    amber: 'from-amber/80',
    led: 'from-led/80',
    violet: 'from-violet/80',
    danger: 'from-danger/80',
  };
  return (
    <section className={cn('panel overflow-hidden', className)} {...rest}>
      {accent && <div className={cn('absolute inset-x-0 top-0 h-px bg-gradient-to-r to-transparent', accentBar[accent])} />}
      {screws && (
        <>
          <span className="screw left-2 top-2" />
          <span className="screw right-2 top-2" />
          <span className="screw bottom-2 left-2" />
          <span className="screw bottom-2 right-2" />
        </>
      )}
      {(title || actions) && (
        <header className="flex items-start justify-between gap-3 border-b border-line/50 px-5 py-3.5">
          <div className="flex min-w-0 items-center gap-3">
            {Icon && (
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-accent/25 bg-accent/10 text-accent">
                <Icon className="h-4 w-4" />
              </span>
            )}
            <div className="min-w-0">
              {title && <h3 className="truncate font-display text-base font-bold tracking-wide text-fg">{title}</h3>}
              {subtitle && <p className="truncate text-xs text-subtle">{subtitle}</p>}
            </div>
          </div>
          {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
        </header>
      )}
      <div className={cn('p-5', bodyClassName)}>{children}</div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Badge                                                               */
/* ------------------------------------------------------------------ */
type Tone = 'neutral' | 'accent' | 'amber' | 'led' | 'danger' | 'violet';
const tones: Record<Tone, string> = {
  neutral: 'border-line bg-surface-3 text-muted',
  accent: 'border-accent/40 bg-accent/10 text-accent',
  amber: 'border-amber/40 bg-amber/10 text-amber',
  led: 'border-led/40 bg-led/10 text-led',
  danger: 'border-danger/40 bg-danger/10 text-danger',
  violet: 'border-violet/40 bg-violet/10 text-violet',
};
export function Badge({ tone = 'neutral', children, className, dot }: { tone?: Tone; children: ReactNode; className?: string; dot?: boolean }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2 py-0.5 text-[11px] font-semibold',
        tones[tone],
        className,
      )}
    >
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current" />}
      {children}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* LED                                                                 */
/* ------------------------------------------------------------------ */
export function Led({ on, color = 'led', pulse, className }: { on: boolean; color?: 'led' | 'amber' | 'danger' | 'accent'; pulse?: boolean; className?: string }) {
  const c = {
    led: 'bg-led shadow-glow-led',
    amber: 'bg-amber shadow-glow-amber',
    danger: 'bg-danger shadow-[0_0_10px_rgb(var(--danger)/0.8)]',
    accent: 'bg-accent shadow-glow',
  };
  return (
    <span
      className={cn(
        'inline-block h-2.5 w-2.5 rounded-full border border-black/40',
        on ? c[color] : 'bg-surface-3',
        on && pulse && 'animate-led-pulse',
        className,
      )}
    />
  );
}

/* ------------------------------------------------------------------ */
/* Tabs                                                                */
/* ------------------------------------------------------------------ */
export function Tabs<T extends string>({
  tabs,
  value,
  onChange,
  className,
  layoutId = 'tabs',
}: {
  tabs: { value: T; label: ReactNode; icon?: LucideIcon; count?: number }[];
  value: T;
  onChange: (v: T) => void;
  className?: string;
  layoutId?: string;
}) {
  return (
    <div className={cn('flex gap-1 overflow-x-auto rounded-xl border border-line/70 bg-surface-2/70 p-1', className)} role="tablist">
      {tabs.map((t) => {
        const active = t.value === value;
        const Icon = t.icon;
        return (
          <button
            key={t.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(t.value)}
            className={cn(
              'relative flex shrink-0 items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors',
              active ? 'text-fg' : 'text-subtle hover:text-fg',
            )}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                className="absolute inset-0 rounded-lg border border-accent/30 bg-surface-3 shadow-[0_0_18px_-6px_rgb(var(--accent)/0.6)]"
                transition={{ type: 'spring', stiffness: 400, damping: 32 }}
              />
            )}
            <span className="relative flex items-center gap-2">
              {Icon && <Icon className={cn('h-4 w-4', active && 'text-accent')} />}
              {t.label}
              {typeof t.count === 'number' && (
                <span className="rounded-full bg-surface px-1.5 text-[10px] text-muted">{t.count}</span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Loading / empty states                                              */
/* ------------------------------------------------------------------ */
export function Spinner({ label, className }: { label?: string; className?: string }) {
  return (
    <div className={cn('flex items-center justify-center gap-3 py-10 text-sm text-muted', className)} role="status">
      <div className="flex h-6 items-end gap-0.5">
        {[0, 1, 2, 3, 4].map((i) => (
          <span
            key={i}
            className="w-1 origin-bottom animate-meter-bounce rounded-full bg-accent"
            style={{ height: '100%', animationDelay: `${i * 0.12}s` }}
          />
        ))}
      </div>
      {label ?? 'Loading…'}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn('animate-shimmer rounded-lg bg-surface-3', className)}
      style={{
        backgroundImage: 'linear-gradient(90deg, transparent, rgb(255 255 255 / 0.05), transparent)',
        backgroundSize: '400px 100%',
        backgroundRepeat: 'no-repeat',
      }}
    />
  );
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: {
  icon: LucideIcon;
  title: string;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn('flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-line px-6 py-12 text-center', className)}
    >
      <div className="relative">
        <div className="absolute inset-0 animate-ping rounded-full bg-accent/10" />
        <span className="relative grid h-14 w-14 place-items-center rounded-full border border-accent/30 bg-accent/10 text-accent">
          <Icon className="h-6 w-6" />
        </span>
      </div>
      <h3 className="font-display text-lg font-bold">{title}</h3>
      {description && <p className="max-w-md text-sm text-muted">{description}</p>}
      {action}
    </motion.div>
  );
}

export function InlineLoader({ className }: { className?: string }) {
  return <Loader2 className={cn('h-4 w-4 animate-spin text-accent', className)} />;
}

/* ------------------------------------------------------------------ */
/* Stat card                                                           */
/* ------------------------------------------------------------------ */
export function StatCard({
  label,
  value,
  icon: Icon,
  hint,
  tone = 'accent',
  onClick,
  delay = 0,
}: {
  label: string;
  value: ReactNode;
  icon: LucideIcon;
  hint?: ReactNode;
  tone?: 'accent' | 'amber' | 'led' | 'violet';
  onClick?: () => void;
  delay?: number;
}) {
  const toneMap = {
    accent: 'text-accent border-accent/30 bg-accent/10',
    amber: 'text-amber border-amber/30 bg-amber/10',
    led: 'text-led border-led/30 bg-led/10',
    violet: 'text-violet border-violet/30 bg-violet/10',
  };
  const glow = {
    accent: 'bg-accent/20',
    amber: 'bg-amber/20',
    led: 'bg-led/20',
    violet: 'bg-violet/20',
  };
  const valueTone = {
    accent: 'text-accent',
    amber: 'text-amber-400',
    led: 'text-led',
    violet: 'text-violet-400',
  };
  return (
    <motion.button
      type="button"
      onClick={onClick}
      initial={{ opacity: 0.95, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: delay * 0.4, duration: 0.22 }}
      whileHover={{ y: -3 }}
      className={cn(
        'panel group relative w-full overflow-hidden p-4 text-left',
        !onClick && 'cursor-default',
      )}
    >
      <div className={cn('absolute -right-8 -top-8 h-24 w-24 rounded-full blur-2xl transition-opacity group-hover:opacity-100 opacity-60', glow[tone])} />
      <div className="relative flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="label-caps text-muted">{label}</p>
          <p className={cn('mt-2 font-lcd text-3xl font-bold tracking-wider drop-shadow-sm', valueTone[tone])}>
            {value}
          </p>
          {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
        </div>
        <span className={cn('grid h-10 w-10 shrink-0 place-items-center rounded-xl border', toneMap[tone])}>
          <Icon className="h-5 w-5" />
        </span>
      </div>
    </motion.button>
  );
}
