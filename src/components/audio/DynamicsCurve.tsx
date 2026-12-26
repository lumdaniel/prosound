import { useMemo } from 'react';
import { compressorOut, gateOut } from '@/lib/audio/eq';
import { cn } from '@/lib/utils';

const S = 300;
const MIN = -80;
const MAX = 0;
const pos = (db: number) => ((db - MIN) / (MAX - MIN)) * S;

/**
 * Static transfer-curve display for compressor and gate/expander settings.
 * X = input level, Y = output level (dBFS).
 */
export function DynamicsCurve({
  kind,
  threshold,
  ratio = 4,
  knee = 0,
  makeup = 0,
  range = 40,
  gateMode = 'GATE',
  inputMarker,
  className,
  size = 260,
}: {
  kind: 'comp' | 'gate';
  threshold: number;
  ratio?: number;
  knee?: number;
  makeup?: number;
  range?: number;
  gateMode?: 'GATE' | 'EXP2' | 'EXP3' | 'EXP4' | 'DUCK';
  /** Optional input level (dB) to show a moving operating point. */
  inputMarker?: number;
  className?: string;
  size?: number;
}) {
  const fn = (i: number) => (kind === 'comp' ? compressorOut(i, threshold, ratio, knee, makeup) : gateOut(i, threshold, range, gateMode));
  const path = useMemo(() => {
    let d = '';
    for (let i = MIN; i <= MAX; i += 0.5) {
      const o = Math.max(MIN, Math.min(MAX + 12, fn(i)));
      d += `${d ? 'L' : 'M'}${pos(i).toFixed(1)} ${(S - pos(o)).toFixed(1)}`;
    }
    return d;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind, threshold, ratio, knee, makeup, range, gateMode]);

  const color = kind === 'comp' ? '#f59e0b' : '#22c55e';
  const marker = inputMarker !== undefined ? { x: pos(inputMarker), y: S - pos(Math.max(MIN, fn(inputMarker))) } : null;

  return (
    <div className={cn('relative rounded-xl border border-line/70 bg-[#05080d] p-2', className)} style={{ maxWidth: size + 16 }}>
      <svg viewBox={`-28 -6 ${S + 34} ${S + 30}`} className="block w-full" role="img" aria-label={`${kind === 'comp' ? 'Compressor' : 'Gate'} transfer curve`}>
        {[-80, -60, -40, -20, 0].map((d) => (
          <g key={d}>
            <line x1={pos(d)} x2={pos(d)} y1={0} y2={S} stroke="#1e293b" />
            <line x1={0} x2={S} y1={S - pos(d)} y2={S - pos(d)} stroke="#1e293b" />
            <text x={pos(d)} y={S + 14} fontSize="9" textAnchor="middle" fill="#64748b" fontFamily="monospace">
              {d}
            </text>
            <text x={-6} y={S - pos(d) + 3} fontSize="9" textAnchor="end" fill="#64748b" fontFamily="monospace">
              {d}
            </text>
          </g>
        ))}
        <line x1={0} y1={S} x2={S} y2={0} stroke="#334155" strokeDasharray="4 4" />
        <line x1={pos(threshold)} x2={pos(threshold)} y1={0} y2={S} stroke={color} strokeOpacity={0.4} strokeDasharray="3 3" />
        <text x={pos(threshold) + 4} y={12} fontSize="9" fill={color} fontFamily="monospace">
          THR {threshold} dB
        </text>
        <path d={path} fill="none" stroke={color} strokeWidth={2.5} style={{ filter: `drop-shadow(0 0 5px ${color})` }} />
        {marker && <circle cx={marker.x} cy={marker.y} r={5} fill="#fff" stroke={color} strokeWidth={2} />}
        <text x={S / 2} y={S + 26} fontSize="9" textAnchor="middle" fill="#94a3b8">
          INPUT (dB)
        </text>
      </svg>
    </div>
  );
}
