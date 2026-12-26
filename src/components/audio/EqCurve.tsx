import { useMemo, useRef, useState, type PointerEvent as RPointerEvent } from 'react';
import type { EqBand } from '@/lib/types';
import { bandResponseDb, channelResponse, freqGrid, hpfResponseDb } from '@/lib/audio/eq';
import { cn, clamp, formatHz } from '@/lib/utils';

const BAND_COLORS = ['#f59e0b', '#22c55e', '#a78bfa', '#38bdf8', '#f472b6', '#facc15'];

export interface EqCurveProps {
  bands: EqBand[];
  eqOn?: boolean;
  hpfOn?: boolean;
  hpfFreq?: number;
  height?: number;
  /** dB range shown (±range). Default 18. */
  range?: number;
  /** Show individual band curves + draggable handles. */
  interactive?: boolean;
  showBands?: boolean;
  onBandChange?: (index: number, patch: Partial<EqBand>) => void;
  selectedBand?: number | null;
  onSelectBand?: (index: number) => void;
  className?: string;
  compact?: boolean;
}

const W = 800;

/**
 * Real-time EQ frequency response display (log frequency axis, linear dB).
 * Handles can be dragged: horizontal = frequency, vertical = gain,
 * mouse wheel over a handle = Q.
 */
export function EqCurve({
  bands,
  eqOn = true,
  hpfOn = false,
  hpfFreq = 80,
  height = 260,
  range = 18,
  interactive = false,
  showBands = true,
  onBandChange,
  selectedBand = null,
  onSelectBand,
  className,
  compact = false,
}: EqCurveProps) {
  const H = height;
  const svgRef = useRef<SVGSVGElement>(null);
  const [drag, setDrag] = useState<number | null>(null);

  const fMin = 20;
  const fMax = 20000;
  const xOf = (f: number) => (Math.log10(f / fMin) / Math.log10(fMax / fMin)) * W;
  const fOf = (x: number) => fMin * Math.pow(fMax / fMin, clamp(x / W, 0, 1));
  const yOf = (db: number) => H / 2 - (clamp(db, -range * 1.4, range * 1.4) / range) * (H / 2 - 12);
  const dbOf = (y: number) => ((H / 2 - y) / (H / 2 - 12)) * range;

  const total = useMemo(() => channelResponse({ on: eqOn, bands }, { hpfOn, hpfFreq, points: 260 }), [bands, eqOn, hpfOn, hpfFreq]);
  const grid = useMemo(() => freqGrid(160), []);

  const pathOf = (pts: { f: number; db: number }[]) =>
    pts.map((p, i) => `${i ? 'L' : 'M'}${xOf(p.f).toFixed(1)} ${yOf(p.db).toFixed(1)}`).join(' ');

  const totalPath = pathOf(total);
  const fillPath = `${totalPath} L${W} ${H / 2} L0 ${H / 2} Z`;

  const bandPaths = useMemo(
    () => (showBands && eqOn ? bands.map((b) => pathOf(grid.map((f) => ({ f, db: bandResponseDb(b, f) })))) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [bands, grid, showBands, eqOn, H, range],
  );
  const hpfPath = useMemo(
    () => (hpfOn ? pathOf(grid.map((f) => ({ f, db: hpfResponseDb(hpfFreq, f) }))) : ''),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [hpfOn, hpfFreq, grid, H, range],
  );

  const toLocal = (e: RPointerEvent) => {
    const r = svgRef.current!.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
  };

  const onMove = (e: RPointerEvent) => {
    if (drag === null || !onBandChange) return;
    const { x, y } = toLocal(e);
    const b = bands[drag];
    const patch: Partial<EqBand> = { freq: Math.round(clamp(fOf(x), 20, 20000)) };
    if (b.type !== 'LCut' && b.type !== 'HCut') patch.gain = Math.round(clamp(dbOf(y), -15, 15) * 4) / 4;
    onBandChange(drag, patch);
  };

  const freqLines = [20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000];
  const minorLines = [30, 40, 60, 70, 80, 90, 300, 400, 600, 700, 800, 900, 3000, 4000, 6000, 7000, 8000, 9000];
  const dbLines = [range, range / 2, 0, -range / 2, -range];

  return (
    <div className={cn('relative overflow-hidden rounded-xl border border-line/70 bg-[#05080d]', className)}>
      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="none"
        className={cn('block w-full touch-none select-none', interactive && 'cursor-crosshair')}
        style={{ height: compact ? Math.min(H, 120) : H }}
        onPointerMove={onMove}
        onPointerUp={() => setDrag(null)}
        onPointerLeave={() => setDrag(null)}
        role="img"
        aria-label="EQ frequency response curve"
      >
        <defs>
          <linearGradient id="eqFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="rgb(34 211 238)" stopOpacity="0.35" />
            <stop offset="0.5" stopColor="rgb(34 211 238)" stopOpacity="0.04" />
            <stop offset="1" stopColor="rgb(34 211 238)" stopOpacity="0.35" />
          </linearGradient>
          <filter id="eqGlow">
            <feGaussianBlur stdDeviation="3" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        {/* grid */}
        {minorLines.map((f) => (
          <line key={f} x1={xOf(f)} x2={xOf(f)} y1={0} y2={H} stroke="#1e293b" strokeWidth={0.6} />
        ))}
        {freqLines.map((f) => (
          <line key={f} x1={xOf(f)} x2={xOf(f)} y1={0} y2={H} stroke="#334155" strokeWidth={0.9} />
        ))}
        {dbLines.map((d) => (
          <line key={d} x1={0} x2={W} y1={yOf(d)} y2={yOf(d)} stroke={d === 0 ? '#475569' : '#1e293b'} strokeWidth={d === 0 ? 1.2 : 0.8} strokeDasharray={d === 0 ? '' : '4 4'} />
        ))}
        {/* band curves */}
        {bandPaths.map((p, i) => (
          <path key={i} d={p} fill="none" stroke={BAND_COLORS[i % BAND_COLORS.length]} strokeOpacity={selectedBand === i ? 0.9 : 0.35} strokeWidth={selectedBand === i ? 1.6 : 1} />
        ))}
        {hpfPath && <path d={hpfPath} fill="none" stroke="#ef4444" strokeOpacity={0.5} strokeWidth={1} strokeDasharray="5 4" />}
        {/* total */}
        <path d={fillPath} fill="url(#eqFill)" />
        <path d={totalPath} fill="none" stroke="rgb(34 211 238)" strokeWidth={2.6} filter="url(#eqGlow)" />
        {/* handles */}
        {interactive &&
          eqOn &&
          bands.map((b, i) => {
            const cx = xOf(b.freq);
            const cy = b.type === 'LCut' || b.type === 'HCut' ? yOf(0) : yOf(b.gain);
            const color = BAND_COLORS[i % BAND_COLORS.length];
            return (
              <g
                key={i}
                className="cursor-grab active:cursor-grabbing"
                onPointerDown={(e) => {
                  (e.target as Element).setPointerCapture?.(e.pointerId);
                  setDrag(i);
                  onSelectBand?.(i);
                }}
                onWheel={(e) => {
                  if (!onBandChange) return;
                  const nq = clamp(b.q * (e.deltaY < 0 ? 1.1 : 0.9), 0.3, 10);
                  onBandChange(i, { q: Math.round(nq * 100) / 100 });
                }}
              >
                <circle cx={cx} cy={cy} r={selectedBand === i ? 15 : 12} fill={color} fillOpacity={0.18} stroke={color} strokeWidth={2} />
                <text x={cx} y={cy + 4} textAnchor="middle" fontSize="11" fontWeight="700" fill={color} style={{ pointerEvents: 'none' }}>
                  {i + 1}
                </text>
              </g>
            );
          })}
      </svg>
      {!compact && (
        <>
          <div className="pointer-events-none absolute inset-x-0 bottom-1 flex font-mono text-[9px] text-slate-500">
            {freqLines.map((f) => (
              <span key={f} className="absolute -translate-x-1/2" style={{ left: `${(xOf(f) / W) * 100}%` }}>
                {f >= 1000 ? `${f / 1000}k` : f}
              </span>
            ))}
          </div>
          <div className="pointer-events-none absolute left-1 top-0 flex h-full flex-col font-mono text-[9px] text-slate-500">
            {dbLines.map((d) => (
              <span key={d} className="absolute -translate-y-1/2" style={{ top: `${(yOf(d) / H) * 100}%` }}>
                {d > 0 ? `+${d}` : d}
              </span>
            ))}
          </div>
          {selectedBand !== null && bands[selectedBand] && (
            <div className="lcd pointer-events-none absolute right-2 top-2 px-2 py-1 text-[10px]">
              B{selectedBand + 1} {bands[selectedBand].type} · {formatHz(bands[selectedBand].freq)} · {bands[selectedBand].gain > 0 ? '+' : ''}
              {bands[selectedBand].gain.toFixed(1)} dB · Q {bands[selectedBand].q.toFixed(2)}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export { BAND_COLORS };
