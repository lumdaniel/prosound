import { useCallback, useEffect, useRef, useState, type PointerEvent as RPointerEvent } from 'react';
import { cn, clamp } from '@/lib/utils';

/* ------------------------------------------------------------------ */
/* Rotary knob – drag vertically, scroll, or use arrow keys            */
/* ------------------------------------------------------------------ */
export function Knob({
  value,
  min,
  max,
  step = 1,
  onChange,
  label,
  format,
  size = 56,
  color = 'accent',
  log = false,
  bipolar = false,
  disabled,
}: {
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange?: (v: number) => void;
  label?: string;
  format?: (v: number) => string;
  size?: number;
  color?: 'accent' | 'amber' | 'led' | 'violet' | 'danger';
  log?: boolean;
  bipolar?: boolean;
  disabled?: boolean;
}) {
  const toNorm = useCallback(
    (v: number) => (log ? Math.log(v / min) / Math.log(max / min) : (v - min) / (max - min)),
    [log, min, max],
  );
  const fromNorm = useCallback(
    (n: number) => {
      const c = clamp(n, 0, 1);
      const raw = log ? min * Math.pow(max / min, c) : min + c * (max - min);
      const stepped = Math.round(raw / step) * step;
      return clamp(Number(stepped.toFixed(4)), min, max);
    },
    [log, min, max, step],
  );

  const drag = useRef<{ y: number; n: number } | null>(null);
  const norm = clamp(toNorm(value), 0, 1);
  const angle = -135 + norm * 270;

  const onPointerDown = (e: RPointerEvent) => {
    if (disabled || !onChange) return;
    (e.target as Element).setPointerCapture(e.pointerId);
    drag.current = { y: e.clientY, n: norm };
  };
  const onPointerMove = (e: RPointerEvent) => {
    if (!drag.current || !onChange) return;
    const dy = drag.current.y - e.clientY;
    const fine = e.shiftKey ? 0.25 : 1;
    onChange(fromNorm(drag.current.n + (dy / 180) * fine));
  };
  const onPointerUp = () => {
    drag.current = null;
  };

  const colors = {
    accent: 'rgb(var(--accent))',
    amber: 'rgb(var(--amber))',
    led: 'rgb(var(--led))',
    violet: 'rgb(var(--violet))',
    danger: 'rgb(var(--danger))',
  };
  const r = size / 2 - 4;
  const circ = 2 * Math.PI * r;
  const arcLen = (270 / 360) * circ;
  const startNorm = bipolar ? 0.5 : 0;
  const from = Math.min(startNorm, norm);
  const to = Math.max(startNorm, norm);

  return (
    <div className={cn('flex select-none flex-col items-center gap-1', disabled && 'opacity-50')}>
      <div
        role="slider"
        tabIndex={disabled ? -1 : 0}
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-valuetext={format ? format(value) : String(value)}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onDoubleClick={() => onChange?.(bipolar ? fromNorm(0.5) : min)}
        onWheel={(e) => {
          if (!onChange || disabled) return;
          onChange(fromNorm(norm + (e.deltaY < 0 ? 0.02 : -0.02)));
        }}
        onKeyDown={(e) => {
          if (!onChange) return;
          if (e.key === 'ArrowUp' || e.key === 'ArrowRight') {
            e.preventDefault();
            onChange(fromNorm(norm + 0.02));
          }
          if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') {
            e.preventDefault();
            onChange(fromNorm(norm - 0.02));
          }
        }}
        className="relative cursor-ns-resize touch-none rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
        style={{ width: size, height: size }}
        title="Drag up/down (Shift = fine), scroll, or use arrow keys. Double-click to reset."
      >
        <svg width={size} height={size} className="absolute inset-0 -rotate-[225deg]">
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgb(var(--surface-3))" strokeWidth={3} strokeDasharray={`${arcLen} ${circ}`} strokeLinecap="round" />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={colors[color]}
            strokeWidth={3}
            strokeLinecap="round"
            strokeDasharray={`${(to - from) * arcLen} ${circ}`}
            strokeDashoffset={-from * arcLen}
            style={{ filter: `drop-shadow(0 0 4px ${colors[color]})`, transition: drag.current ? 'none' : 'stroke-dasharray 0.15s, stroke-dashoffset 0.15s' }}
          />
        </svg>
        <div
          className="absolute rounded-full shadow-knob"
          style={{
            inset: 8,
            background: 'radial-gradient(circle at 35% 30%, #4b5563, #1f2937 55%, #0b0f16)',
            transform: `rotate(${angle}deg)`,
            transition: drag.current ? 'none' : 'transform 0.15s',
          }}
        >
          <span className="absolute left-1/2 top-1 h-[30%] w-[3px] -translate-x-1/2 rounded-full" style={{ background: colors[color], boxShadow: `0 0 6px ${colors[color]}` }} />
        </div>
      </div>
      {label && <span className="label-caps text-center">{label}</span>}
      <span className="font-mono text-[11px] text-accent">{format ? format(value) : value}</span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Vertical fader                                                      */
/* ------------------------------------------------------------------ */
/** Fader law breakpoints [dB, position] approximating a console fader (0 dB ≈ 75 %). */
const FADER_LAW: [number, number][] = [
  [-90, 0],
  [-60, 0.1],
  [-30, 0.3],
  [-10, 0.55],
  [0, 0.75],
  [10, 1],
];

/** Maps dB (-90..+10) to a 0..1 fader position. */
export function dbToFaderPos(db: number): number {
  if (db <= -90) return 0;
  if (db >= 10) return 1;
  for (let i = 1; i < FADER_LAW.length; i++) {
    const [d1, p1] = FADER_LAW[i];
    const [d0, p0] = FADER_LAW[i - 1];
    if (db <= d1) return p0 + ((db - d0) / (d1 - d0)) * (p1 - p0);
  }
  return 1;
}

/** Inverse of dbToFaderPos. */
export function faderPosToDb(p: number): number {
  const c = clamp(p, 0, 1);
  if (c <= 0) return -90;
  for (let i = 1; i < FADER_LAW.length; i++) {
    const [d1, p1] = FADER_LAW[i];
    const [d0, p0] = FADER_LAW[i - 1];
    if (c <= p1) return Math.round((d0 + ((c - p0) / (p1 - p0)) * (d1 - d0)) * 10) / 10;
  }
  return 10;
}

export function Fader({
  value,
  onChange,
  height = 180,
  label,
  color = 'accent',
}: {
  value: number; // dB
  onChange?: (db: number) => void;
  height?: number;
  label?: string;
  color?: 'accent' | 'amber' | 'led';
}) {
  const track = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);
  const pos = dbToFaderPos(value);

  const setFromEvent = (clientY: number) => {
    if (!track.current || !onChange) return;
    const rect = track.current.getBoundingClientRect();
    const p = 1 - (clientY - rect.top) / rect.height;
    onChange(Math.round(faderPosToDb(p) * 10) / 10);
  };

  useEffect(() => {
    if (!dragging) return;
    const move = (e: PointerEvent) => setFromEvent(e.clientY);
    const up = () => setDragging(false);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dragging]);

  const marks = [10, 5, 0, -10, -20, -30, -40, -50, -60, -90];
  const capColor = { accent: 'bg-accent', amber: 'bg-amber', led: 'bg-led' };

  return (
    <div className="flex select-none flex-col items-center gap-2">
      <div className="relative flex" style={{ height }}>
        <div className="mr-1 flex flex-col justify-between py-0 text-right">
          {marks.map((m) => (
            <span
              key={m}
              className="absolute right-full mr-1 -translate-y-1/2 font-mono text-[9px] text-subtle"
              style={{ top: `${(1 - dbToFaderPos(m)) * 100}%` }}
            >
              {m === -90 ? '∞' : m}
            </span>
          ))}
        </div>
        <div
          ref={track}
          role="slider"
          tabIndex={0}
          aria-label={label ?? 'Fader'}
          aria-valuemin={-90}
          aria-valuemax={10}
          aria-valuenow={value}
          className="relative w-8 cursor-pointer touch-none"
          onPointerDown={(e) => {
            if (!onChange) return;
            setDragging(true);
            setFromEvent(e.clientY);
          }}
          onKeyDown={(e) => {
            if (!onChange) return;
            if (e.key === 'ArrowUp') onChange(Math.min(10, value <= -90 ? -60 : value + 1));
            if (e.key === 'ArrowDown') onChange(value <= -60 ? -90 : value - 1);
          }}
        >
          <div className="absolute left-1/2 top-0 h-full w-1.5 -translate-x-1/2 rounded-full bg-black/60 shadow-[inset_0_1px_2px_rgb(0_0_0/0.8)]" />
          <div className="absolute left-1/2 top-[25%] h-px w-5 -translate-x-1/2 bg-line" />
          <div
            className="absolute left-1/2 h-10 w-8 -translate-x-1/2 translate-y-1/2 rounded-md border border-black/60 shadow-[0_4px_10px_rgb(0_0_0/0.6)]"
            style={{
              bottom: `${pos * 100}%`,
              background: 'linear-gradient(180deg,#d1d5db,#6b7280 40%,#1f2937 50%,#6b7280 60%,#9ca3af)',
              transition: dragging ? 'none' : 'bottom 0.15s',
            }}
          >
            <div className={cn('absolute inset-x-1 top-1/2 h-0.5 -translate-y-1/2 rounded', capColor[color])} />
          </div>
        </div>
      </div>
      {label && <span className="label-caps">{label}</span>}
      <span className="lcd px-2 py-0.5 text-[10px]">{value <= -90 ? '-∞' : `${value > 0 ? '+' : ''}${value.toFixed(1)}`}</span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Decorative animated LED meter                                       */
/* ------------------------------------------------------------------ */
export function LedMeter({
  segments = 12,
  level,
  animate = true,
  className,
  vertical = true,
}: {
  segments?: number;
  /** 0..1, omit for animated idle display */
  level?: number;
  animate?: boolean;
  className?: string;
  vertical?: boolean;
}) {
  const [lv, setLv] = useState(level ?? 0.5);
  useEffect(() => {
    if (level !== undefined) {
      setLv(level);
      return;
    }
    if (!animate) return;
    const t = setInterval(() => {
      setLv((p) => clamp(p * 0.6 + Math.random() * 0.55, 0.05, 1));
    }, 140);
    return () => clearInterval(t);
  }, [level, animate]);

  const lit = Math.round(lv * segments);
  return (
    <div className={cn('flex gap-[2px]', vertical ? 'flex-col-reverse' : 'flex-row', className)}>
      {Array.from({ length: segments }).map((_, i) => {
        const ratio = i / segments;
        const color = ratio > 0.85 ? 'bg-danger' : ratio > 0.65 ? 'bg-amber' : 'bg-led';
        const on = i < lit;
        return (
          <span
            key={i}
            className={cn(
              'rounded-[1px] transition-opacity duration-100',
              vertical ? 'h-1.5 w-2.5' : 'h-2.5 w-1.5',
              color,
              on ? 'opacity-100' : 'opacity-15',
            )}
          />
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Animated spectrum bars (decorative)                                 */
/* ------------------------------------------------------------------ */
export function SpectrumBars({ bars = 32, className }: { bars?: number; className?: string }) {
  return (
    <div className={cn('flex h-full items-end gap-[3px]', className)} aria-hidden>
      {Array.from({ length: bars }).map((_, i) => {
        const hue = i / bars;
        return (
          <span
            key={i}
            className="flex-1 origin-bottom animate-meter-bounce rounded-t-sm"
            style={{
              height: `${30 + Math.sin(i * 0.7) * 25 + 40}%`,
              animationDelay: `${(i * 97) % 1200}ms`,
              animationDuration: `${0.9 + ((i * 37) % 9) / 10}s`,
              background: `linear-gradient(to top, rgb(var(--accent) / 0.9), ${hue > 0.6 ? 'rgb(var(--amber) / 0.9)' : 'rgb(var(--accent-2) / 0.6)'})`,
            }}
          />
        );
      })}
    </div>
  );
}
