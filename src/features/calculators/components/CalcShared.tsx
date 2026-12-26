import type { ReactNode } from 'react';
import { BookOpen, Info, Terminal } from 'lucide-react';
import { Led } from '@/components/ui';
import { cn } from '@/lib/utils';

export function LcdReadout({
  label,
  value,
  unit,
  sublabel,
  tone = 'accent',
  invalid = false,
  size = 'lg',
  className,
}: {
  label: string;
  value: string;
  unit?: string;
  sublabel?: ReactNode;
  tone?: 'accent' | 'amber' | 'led' | 'danger' | 'violet';
  invalid?: boolean;
  size?: 'md' | 'lg';
  className?: string;
}) {
  const toneText = {
    accent: 'text-accent',
    amber: 'text-amber',
    led: 'text-led',
    danger: 'text-danger',
    violet: 'text-violet',
  };
  const ledColor = tone === 'violet' ? 'accent' : tone;

  return (
    <div className={cn('lcd relative flex flex-col justify-between gap-1.5 p-3.5 sm:p-4', className)}>
      <div className="flex items-center justify-between gap-2">
        <span className="font-sans text-[10px] font-semibold uppercase tracking-[0.2em] text-muted">
          {label}
        </span>
        <Led on={!invalid} color={invalid ? 'danger' : ledColor} pulse={!invalid && tone === 'danger'} />
      </div>
      <div className="flex items-baseline gap-1.5 overflow-hidden">
        <span
          className={cn(
            'truncate font-lcd font-bold tracking-wider',
            size === 'lg' ? 'text-2xl sm:text-3xl' : 'text-xl sm:text-2xl',
            invalid ? 'text-danger' : toneText[tone],
          )}
        >
          {invalid ? '— INPUT —' : value}
        </span>
        {!invalid && unit && (
          <span className="shrink-0 font-mono text-xs font-semibold text-muted">{unit}</span>
        )}
      </div>
      {sublabel && (
        <div className="font-mono text-[11px] leading-snug text-subtle">{invalid ? 'Check highlighted input' : sublabel}</div>
      )}
    </div>
  );
}

export function FormulaStrip({
  formula,
  substituted,
  className,
}: {
  formula: string;
  substituted?: string;
  className?: string;
}) {
  return (
    <div className={cn('panel-inset flex flex-col gap-1.5 p-3.5 font-mono text-xs', className)}>
      <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-subtle">
        <Terminal className="h-3.5 w-3.5 text-accent" />
        <span>Acoustic / Electrical Formula</span>
      </div>
      <div className="overflow-x-auto whitespace-nowrap text-fg">{formula}</div>
      {substituted && (
        <div className="overflow-x-auto whitespace-nowrap text-accent/90">= {substituted}</div>
      )}
    </div>
  );
}

export function EngineeringContext({
  explanation,
  liveSoundTips,
  className,
}: {
  explanation: ReactNode;
  liveSoundTips: ReactNode[];
  className?: string;
}) {
  return (
    <div className={cn('grid gap-4 lg:grid-cols-2', className)}>
      <div className="panel-inset p-4">
        <div className="mb-2 flex items-center gap-2">
          <Info className="h-4 w-4 text-accent" />
          <h4 className="font-display text-sm font-bold uppercase tracking-wider text-fg">
            What This Result Means
          </h4>
        </div>
        <div className="text-sm leading-relaxed text-muted">{explanation}</div>
      </div>
      <div className="panel-inset p-4">
        <div className="mb-2 flex items-center gap-2">
          <BookOpen className="h-4 w-4 text-amber" />
          <h4 className="font-display text-sm font-bold uppercase tracking-wider text-fg">
            Live-Sound & M32 Field Context
          </h4>
        </div>
        <ul className="space-y-1.5 text-xs leading-relaxed text-muted">
          {liveSoundTips.map((tip, i) => (
            <li key={i} className="flex items-start gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber" />
              <span>{tip}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/** Format finite numbers cleanly without ever outputting NaN or Infinity. */
export function fmtNum(n: number | undefined | null, digits = 2): string {
  if (n === undefined || n === null || !Number.isFinite(n)) return '—';
  const f = Math.pow(10, digits);
  const r = Math.round(n * f) / f;
  // Avoid "-0.00"
  const clean = Object.is(r, -0) ? 0 : r;
  return clean.toFixed(digits);
}

export function fmtSignedDb(n: number | undefined | null, digits = 2): string {
  if (n === undefined || n === null || !Number.isFinite(n)) return '—';
  const f = Math.pow(10, digits);
  const r = Math.round(n * f) / f;
  const clean = Object.is(r, -0) ? 0 : r;
  return `${clean > 0 ? '+' : ''}${clean.toFixed(digits)}`;
}
