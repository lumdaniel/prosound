import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

/**
 * Hand-built animated SVG illustrations used across ProSound to give each
 * module a visual identity (no external assets needed).
 */

const grad = (id: string, a: string, b: string) => (
  <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stopColor={a} />
    <stop offset="1" stopColor={b} />
  </linearGradient>
);

/** Mixing console with moving faders and LED meters. */
export function ConsoleArt({ className }: { className?: string }) {
  const faders = [0.6, 0.45, 0.7, 0.3, 0.55, 0.8, 0.4, 0.65];
  return (
    <svg viewBox="0 0 320 180" className={cn('w-full', className)} aria-hidden>
      <defs>
        {grad('cBody', '#1f2937', '#0b0f16')}
        {grad('cCap', '#e5e7eb', '#4b5563')}
        <filter id="cGlow">
          <feGaussianBlur stdDeviation="2" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <path d="M20 40 L300 40 L315 170 L5 170 Z" fill="url(#cBody)" stroke="#334155" />
      <rect x="40" y="48" width="240" height="22" rx="3" fill="#03141a" stroke="#155e75" />
      {Array.from({ length: 8 }).map((_, i) => (
        <motion.rect
          key={`lcd${i}`}
          x={46 + i * 29}
          y={53}
          width={22}
          height={12}
          rx={1.5}
          fill={['#22d3ee', '#f59e0b', '#22c55e', '#a78bfa', '#ef4444', '#22d3ee', '#f59e0b', '#22c55e'][i]}
          opacity={0.75}
          filter="url(#cGlow)"
          animate={{ opacity: [0.5, 0.9, 0.5] }}
          transition={{ duration: 2 + i * 0.2, repeat: Infinity }}
        />
      ))}
      {faders.map((p, i) => {
        const x = 50 + i * 29;
        return (
          <g key={i}>
            <rect x={x - 1} y={82} width={3} height={76} rx={1.5} fill="#020617" />
            {/* meter */}
            {Array.from({ length: 8 }).map((__, s) => (
              <motion.rect
                key={s}
                x={x + 9}
                y={150 - s * 9}
                width={4}
                height={6}
                rx={1}
                fill={s > 6 ? '#ef4444' : s > 4 ? '#f59e0b' : '#22c55e'}
                animate={{ opacity: [0.15, s < 4 + (i % 4) ? 1 : 0.15, 0.15] }}
                transition={{ duration: 0.6 + (i % 3) * 0.25, repeat: Infinity, delay: s * 0.04 + i * 0.1 }}
              />
            ))}
            <motion.rect
              x={x - 7}
              width={15}
              height={10}
              rx={2}
              fill="url(#cCap)"
              stroke="#111827"
              animate={{ y: [150 - p * 68, 150 - ((p + 0.25) % 1) * 68, 150 - p * 68] }}
              transition={{ duration: 4 + i * 0.4, repeat: Infinity, ease: 'easeInOut' }}
            />
          </g>
        );
      })}
    </svg>
  );
}

/** Studio vocal microphone with radiating waves. */
export function MicArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 200" className={cn('w-full', className)} aria-hidden>
      <defs>
        {grad('mBody', '#9ca3af', '#1f2937')}
        <pattern id="mGrill" width="5" height="5" patternUnits="userSpaceOnUse">
          <circle cx="2.5" cy="2.5" r="1" fill="#0b0f16" />
        </pattern>
      </defs>
      {[0, 1, 2].map((i) => (
        <motion.circle
          key={i}
          cx={100}
          cy={62}
          r={40}
          fill="none"
          stroke="#22d3ee"
          strokeWidth={1.5}
          initial={{ scale: 0.8, opacity: 0.8 }}
          animate={{ scale: 2, opacity: 0 }}
          transition={{ duration: 3, repeat: Infinity, delay: i, ease: 'easeOut' }}
          style={{ transformOrigin: '100px 62px' }}
        />
      ))}
      <ellipse cx="100" cy="62" rx="30" ry="36" fill="#374151" stroke="#9ca3af" strokeWidth="2" />
      <ellipse cx="100" cy="62" rx="27" ry="33" fill="url(#mGrill)" />
      <rect x="84" y="94" width="32" height="10" rx="3" fill="#6b7280" />
      <path d="M86 104 L92 165 L108 165 L114 104 Z" fill="url(#mBody)" />
      <rect x="94" y="165" width="12" height="16" rx="2" fill="#4b5563" />
      <circle cx="100" cy="186" r="5" fill="#f59e0b" opacity="0.8" />
    </svg>
  );
}

/** Two-way speaker cabinet with pulsing woofer. */
export function SpeakerArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 220" className={cn('w-full', className)} aria-hidden>
      <defs>
        {grad('sBox', '#1f2937', '#030712')}
        <radialGradient id="sCone" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#4b5563" />
          <stop offset="0.6" stopColor="#111827" />
          <stop offset="1" stopColor="#374151" />
        </radialGradient>
      </defs>
      <rect x="10" y="10" width="140" height="200" rx="10" fill="url(#sBox)" stroke="#334155" strokeWidth="2" />
      <circle cx="80" cy="55" r="20" fill="#0b0f16" stroke="#475569" strokeWidth="2" />
      <motion.circle cx="80" cy="55" r="9" fill="#22d3ee" opacity={0.6} animate={{ r: [8, 10, 8] }} transition={{ duration: 0.5, repeat: Infinity }} />
      <circle cx="80" cy="140" r="55" fill="#0b0f16" stroke="#475569" strokeWidth="3" />
      <motion.circle
        cx="80"
        cy="140"
        r="48"
        fill="url(#sCone)"
        animate={{ scale: [1, 1.05, 1] }}
        transition={{ duration: 0.45, repeat: Infinity, ease: 'easeInOut' }}
        style={{ transformOrigin: '80px 140px' }}
      />
      <motion.circle cx="80" cy="140" r="14" fill="#1f2937" stroke="#f59e0b" strokeWidth="2" animate={{ scale: [1, 1.12, 1] }} transition={{ duration: 0.45, repeat: Infinity }} style={{ transformOrigin: '80px 140px' }} />
    </svg>
  );
}

/** 16-channel stagebox front panel with blinking signal LEDs. */
export function StageboxArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 340 120" className={cn('w-full', className)} aria-hidden>
      <defs>{grad('sbBody', '#374151', '#111827')}</defs>
      <rect x="5" y="10" width="330" height="100" rx="8" fill="url(#sbBody)" stroke="#4b5563" />
      <rect x="14" y="18" width="40" height="10" rx="2" fill="#03141a" />
      <text x="18" y="26" fontSize="7" fill="#22d3ee" fontFamily="monospace">
        DL16
      </text>
      {Array.from({ length: 16 }).map((_, i) => {
        const col = i % 8;
        const row = Math.floor(i / 8);
        const cx = 40 + col * 38;
        const cy = 50 + row * 40;
        return (
          <g key={i}>
            <circle cx={cx} cy={cy} r={13} fill="#0b0f16" stroke="#6b7280" strokeWidth="1.5" />
            <circle cx={cx - 4} cy={cy - 3} r={2} fill="#4b5563" />
            <circle cx={cx + 4} cy={cy - 3} r={2} fill="#4b5563" />
            <circle cx={cx} cy={cy + 4} r={2} fill="#4b5563" />
            <motion.circle
              cx={cx + 15}
              cy={cy - 12}
              r={2}
              fill={i % 5 === 0 ? '#ef4444' : '#22c55e'}
              animate={{ opacity: [0.2, 1, 0.2] }}
              transition={{ duration: 0.8 + (i % 4) * 0.3, repeat: Infinity, delay: i * 0.08 }}
            />
            <text x={cx - 3} y={cy + 23} fontSize="7" fill="#94a3b8" fontFamily="monospace">
              {i + 1}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/** Animated sine/complex waveform line. */
export function WaveArt({ className, color = '#22d3ee' }: { className?: string; color?: string }) {
  const path = (phase: number) => {
    let d = 'M0 50';
    for (let x = 0; x <= 400; x += 4) {
      const y = 50 + Math.sin((x / 400) * Math.PI * 6 + phase) * 22 * Math.sin((x / 400) * Math.PI) + Math.sin(x / 9 + phase * 2) * 4;
      d += ` L${x} ${y.toFixed(1)}`;
    }
    return d;
  };
  return (
    <svg viewBox="0 0 400 100" preserveAspectRatio="none" className={cn('w-full', className)} aria-hidden>
      <motion.path
        d={path(0)}
        fill="none"
        stroke={color}
        strokeWidth={2}
        animate={{ d: [path(0), path(Math.PI), path(Math.PI * 2)] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
        style={{ filter: `drop-shadow(0 0 6px ${color})` }}
      />
      <motion.path
        d={path(1)}
        fill="none"
        stroke="#f59e0b"
        strokeOpacity={0.5}
        strokeWidth={1.2}
        animate={{ d: [path(1), path(1 + Math.PI), path(1 + Math.PI * 2)] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}
      />
    </svg>
  );
}

/** XLR connector pinout diagram (male, front view). */
export function XlrArt({ className, labels = true }: { className?: string; labels?: boolean }) {
  return (
    <svg viewBox="0 0 220 160" className={cn('w-full', className)} role="img" aria-label="XLR connector pinout: pin 1 ground, pin 2 hot, pin 3 cold">
      <circle cx="80" cy="80" r="62" fill="#1f2937" stroke="#9ca3af" strokeWidth="3" />
      <circle cx="80" cy="80" r="50" fill="#0b0f16" stroke="#4b5563" />
      <rect x="74" y="16" width="12" height="10" rx="2" fill="#9ca3af" />
      {[
        { x: 58, y: 70, n: 1, c: '#94a3b8' },
        { x: 102, y: 70, n: 2, c: '#ef4444' },
        { x: 80, y: 108, n: 3, c: '#22d3ee' },
      ].map((p) => (
        <g key={p.n}>
          <circle cx={p.x} cy={p.y} r={9} fill={p.c} opacity={0.9} />
          <text x={p.x} y={p.y + 3.5} textAnchor="middle" fontSize="10" fontWeight="bold" fill="#0b0f16">
            {p.n}
          </text>
        </g>
      ))}
      {labels && (
        <g fontSize="10" fontFamily="Inter, sans-serif">
          <text x="150" y="58" fill="#94a3b8">1 · Ground</text>
          <text x="150" y="80" fill="#ef4444">2 · Hot (+)</text>
          <text x="150" y="102" fill="#22d3ee">3 · Cold (−)</text>
        </g>
      )}
    </svg>
  );
}

/** Line array + sub stack. */
export function LineArrayArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 240" className={cn('w-full', className)} aria-hidden>
      <line x1="80" y1="0" x2="80" y2="18" stroke="#64748b" strokeWidth="2" />
      {Array.from({ length: 6 }).map((_, i) => {
        const angle = i * 2.2;
        return (
          <g key={i} transform={`translate(${80 + i * 1.5} ${22 + i * 22}) rotate(${angle})`}>
            <rect x="-48" y="0" width="96" height="20" rx="3" fill="#111827" stroke="#334155" />
            <rect x="-40" y="5" width="80" height="10" rx="2" fill="#0b0f16" />
            <motion.rect
              x="-6"
              y="7"
              width="12"
              height="6"
              rx="1"
              fill="#22d3ee"
              animate={{ opacity: [0.3, 0.9, 0.3] }}
              transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.15 }}
            />
          </g>
        );
      })}
      <rect x="30" y="170" width="100" height="62" rx="4" fill="#0b0f16" stroke="#334155" />
      <motion.circle cx="80" cy="201" r="22" fill="#1f2937" stroke="#f59e0b" strokeWidth="2" animate={{ r: [21, 24, 21] }} transition={{ duration: 0.55, repeat: Infinity }} />
    </svg>
  );
}
