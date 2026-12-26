import { useState } from 'react';
import { motion } from 'framer-motion';
import { XlrArt } from '@/components/art/Illustrations';
import { RangeField, Toggle } from '@/components/ui';
import type { KnowledgeDiagramId } from '@/data/knowledge';

/**
 * Interactive & animated SVG technical diagrams for all 19 Knowledge Centre topics.
 */
export function KnowledgeDiagram({ id }: { id: KnowledgeDiagramId }) {
  const [gainTrim, setGainTrim] = useState(0); // -24..+18 offset around -18 dBFS
  const [phaseDeg, setPhaseDeg] = useState(0); // 0..180 deg
  const [flipped, setFlipped] = useState(false);
  const [xoHz, setXoHz] = useState(90);

  if (id === 'gain-staging' || id === 'headroom') {
    const level = Math.max(-60, Math.min(3, -18 + gainTrim));
    const pct = ((level + 60) / 63) * 100;
    const clipped = level >= 0;
    const tooLow = level < -36;
    return (
      <div className="space-y-3 rounded-xl border border-line/70 bg-[#05080d] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
          <span className="text-accent">DIGITAL dBFS CHANNEL METER & HEADROOM ZONES</span>
          <span className={clipped ? 'text-danger font-bold' : tooLow ? 'text-amber' : 'text-led'}>
            {clipped
              ? `CLIPPING (${level.toFixed(0)} dBFS!)`
              : tooLow
                ? `NEAR NOISE FLOOR (${level.toFixed(0)} dBFS)`
                : `SWEET SPOT (${level.toFixed(0)} dBFS · ${Math.abs(level).toFixed(0)} dB Headroom)`}
          </span>
        </div>
        <div className="relative h-10 overflow-hidden rounded-lg border border-slate-700 bg-slate-950">
          {/* Noise floor, sweet spot, headroom & clip markers */}
          <div className="absolute inset-y-0 left-0 w-[30%] bg-slate-800/50" title="Noise floor zone" />
          <div className="absolute inset-y-0 left-[55%] w-[20%] bg-emerald-500/15 border-x border-emerald-500/40" />
          <div className="absolute inset-y-0 right-0 w-[5%] bg-red-500/30 border-l border-red-500" />
          <motion.div
            className="h-full bg-gradient-to-r from-emerald-500 via-amber-400 to-red-500"
            animate={{ width: `${Math.max(4, Math.min(100, pct))}%` }}
            transition={{ duration: 0.2 }}
          />
        </div>
        <div className="flex justify-between font-mono text-[10px] text-slate-400">
          <span>−60 dBFS (Noise)</span>
          <span className="text-emerald-400">−18 dBFS Nominal</span>
          <span className="text-amber-400">−6 dBFS Peaks</span>
          <span className="text-red-400">0 dBFS Clip</span>
        </div>
        <RangeField
          label="Interactive Preamp Gain Trim Offset"
          min={-28}
          max={21}
          value={gainTrim}
          format={(v) => `${v > 0 ? '+' : ''}${v} dB`}
          onChange={setGainTrim}
        />
      </div>
    );
  }

  if (id === 'signal-flow') {
    const blocks = ['Mic/DI', 'Preamp', 'HPF', 'Gate', '4-Band EQ', 'Comp', 'Fader', 'Bus / LR', 'Amp', 'PA Speaker'];
    return (
      <div className="overflow-x-auto rounded-xl border border-line/70 bg-[#05080d] p-4">
        <svg viewBox="0 0 880 110" className="min-w-[700px] w-full" role="img" aria-label="End-to-end live audio signal flow">
          <line x1={30} y1={55} x2={850} y2={55} stroke="#1e293b" strokeWidth={4} />
          <motion.circle
            cy={55}
            r={6}
            fill="#22d3ee"
            animate={{ cx: [35, 845] }}
            transition={{ duration: 3.5, repeat: Infinity, ease: 'linear' }}
          />
          {blocks.map((b, i) => {
            const x = 14 + i * 86;
            return (
              <g key={b}>
                <rect x={x} y={30} width={76} height={50} rx={8} fill="#0f172a" stroke={i === 6 ? '#f59e0b' : '#22d3ee'} strokeOpacity={0.7} />
                <text x={x + 38} y={59} textAnchor="middle" fill="#e2e8f0" fontSize="10.5" fontWeight="bold">
                  {b}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    );
  }

  if (id === 'phase-cancellation' || id === 'polarity') {
    const rad = id === 'polarity' ? (flipped ? Math.PI : 0) : (phaseDeg * Math.PI) / 180;
    const wave = (offset: number) => {
      const pts: string[] = [];
      for (let x = 0; x <= 600; x += 6) {
        const y = 75 - Math.sin((x / 600) * Math.PI * 4 + offset) * 28;
        pts.push(`${x === 0 ? 'M' : 'L'}${x} ${y.toFixed(1)}`);
      }
      return pts.join(' ');
    };
    const sumWave = () => {
      const pts: string[] = [];
      for (let x = 0; x <= 600; x += 6) {
        const a = Math.sin((x / 600) * Math.PI * 4);
        const b = Math.sin((x / 600) * Math.PI * 4 + rad);
        const y = 75 - (a + b) * 28;
        pts.push(`${x === 0 ? 'M' : 'L'}${x} ${y.toFixed(1)}`);
      }
      return pts.join(' ');
    };

    return (
      <div className="space-y-3 rounded-xl border border-line/70 bg-[#05080d] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
          <span className="text-slate-300">Cyan = Mic A · Amber = Mic B · Green Bold = Acoustic Sum (A + B)</span>
          <span className="text-led">
            Offset: {id === 'polarity' ? (flipped ? '180° (Ø Inverted = Complete Null!)' : '0° (In Polarity = +6 dB Sum)') : `${phaseDeg}°`}
          </span>
        </div>
        <svg viewBox="0 0 600 150" className="w-full" role="img" aria-label="Phase and polarity summation">
          <line x1={0} y1={75} x2={600} y2={75} stroke="#1e293b" />
          <path d={wave(0)} fill="none" stroke="#22d3ee" strokeWidth={1.6} />
          <path d={wave(rad)} fill="none" stroke="#f59e0b" strokeWidth={1.6} strokeDasharray="4 3" />
          <path d={sumWave()} fill="none" stroke="#22c55e" strokeWidth={2.8} />
        </svg>
        {id === 'polarity' ? (
          <Toggle checked={flipped} onChange={setFlipped} label="Engage Channel Ø Polarity Invert Button (180° Flip)" color="amber" />
        ) : (
          <RangeField
            label="Time / Phase Arrival Offset Between Two Microphones"
            min={0}
            max={180}
            value={phaseDeg}
            format={(v) => `${v}°`}
            onChange={setPhaseDeg}
          />
        )}
      </div>
    );
  }

  if (id === 'xlr-trs') {
    return (
      <div className="grid items-center gap-4 rounded-xl border border-line/70 bg-[#05080d] p-4 sm:grid-cols-2">
        <XlrArt className="mx-auto max-w-[260px]" />
        <svg viewBox="0 0 280 120" className="w-full" role="img" aria-label="Balanced 1/4-inch TRS plug pinout">
          <rect x="20" y="42" width="75" height="36" rx="4" fill="#334155" />
          <rect x="95" y="49" width="70" height="22" fill="#94a3b8" />
          <rect x="165" y="49" width="4" height="22" fill="#020617" />
          <rect x="169" y="49" width="32" height="22" fill="#22d3ee" />
          <rect x="201" y="49" width="4" height="22" fill="#020617" />
          <polygon points="205,49 235,53 242,60 235,67 205,71" fill="#ef4444" />
          <text x="130" y="92" textAnchor="middle" fill="#94a3b8" fontSize="10">Sleeve (1 · Shield)</text>
          <text x="185" y="34" textAnchor="middle" fill="#22d3ee" fontSize="10">Ring (3 · Cold −)</text>
          <text x="225" y="92" textAnchor="middle" fill="#ef4444" fontSize="10">Tip (2 · Hot +)</text>
        </svg>
      </div>
    );
  }

  if (id === 'balanced-unbalanced' || id === 'di-boxes' || id === 'phantom-power') {
    return (
      <div className="overflow-x-auto rounded-xl border border-line/70 bg-[#05080d] p-4">
        <svg viewBox="0 0 760 150" className="min-w-[600px] w-full" role="img" aria-label="Balanced line and DI differential rejection">
          <rect x="20" y="32" width="160" height="86" rx="10" fill="#0f172a" stroke="#f59e0b" />
          <text x="100" y="64" textAnchor="middle" fill="#fbbf24" fontSize="12" fontWeight="bold">
            {id === 'di-boxes' ? 'DI Transformer' : id === 'phantom-power' ? 'Condenser Mic' : 'Balanced Source'}
          </text>
          <text x="100" y="85" textAnchor="middle" fill="#94a3b8" fontSize="10">
            {id === 'phantom-power' ? '+48V DC on Pins 2 & 3' : 'Pin 2 (+) & Pin 3 (−)'}
          </text>

          <line x1="180" y1="54" x2="550" y2="54" stroke="#ef4444" strokeWidth="2.2" />
          <line x1="180" y1="96" x2="550" y2="96" stroke="#22d3ee" strokeWidth="2.2" />
          <text x="365" y="44" textAnchor="middle" fill="#ef4444" fontSize="10" fontFamily="monospace">
            Pin 2 Hot (+Audio + Hum Noise)
          </text>
          <text x="365" y="114" textAnchor="middle" fill="#22d3ee" fontSize="10" fontFamily="monospace">
            Pin 3 Cold (−Audio + Same Hum Noise)
          </text>

          <rect x="550" y="32" width="185" height="86" rx="10" fill="#0f172a" stroke="#22c55e" />
          <text x="642" y="64" textAnchor="middle" fill="#22c55e" fontSize="12" fontWeight="bold">
            M32 Diff Preamp
          </text>
          <text x="642" y="84" textAnchor="middle" fill="#e2e8f0" fontSize="10" fontFamily="monospace">
            (Pin 2) − (Pin 3) = 2×Audio, 0 Hum!
          </text>
        </svg>
      </div>
    );
  }

  if (id === 'crossover-frequency' || id === 'subwoofer-configuration' || id === 'active-passive-speakers') {
    const xPct = 100 + ((Math.log10(xoHz / 20) / Math.log10(20000 / 20)) * 520);
    return (
      <div className="space-y-3 rounded-xl border border-line/70 bg-[#05080d] p-4">
        <svg viewBox="0 0 680 155" className="w-full" role="img" aria-label="Loudspeaker crossover frequency split">
          <line x1={40} x2={640} y1={130} y2={130} stroke="#334155" />
          <path d={`M 40 35 L ${xPct - 35} 35 Q ${xPct} 35 ${xPct + 65} 130`} fill="none" stroke="#f59e0b" strokeWidth={2.5} />
          <path d={`M ${xPct - 65} 130 Q ${xPct} 35 ${xPct + 35} 35 L 640 35`} fill="none" stroke="#22d3ee" strokeWidth={2.5} />
          <line x1={xPct} x2={xPct} y1={22} y2={130} stroke="#a78bfa" strokeDasharray="4 3" />
          <text x={70} y={26} fill="#f59e0b" fontSize="11" fontWeight="bold">
            SUBWOOFER LPF
          </text>
          <text x={530} y={26} fill="#22d3ee" fontSize="11" fontWeight="bold">
            MAIN TOPS HPF
          </text>
          <text x={xPct} y={146} textAnchor="middle" fill="#a78bfa" fontSize="10" fontFamily="monospace">
            f_c = {xoHz} Hz (−6 dB LR24)
          </text>
        </svg>
        {id === 'crossover-frequency' && (
          <RangeField
            label="Interactive Sub/Top Crossover Point"
            min={50}
            max={250}
            value={xoHz}
            format={(v) => `${v} Hz`}
            onChange={setXoHz}
          />
        )}
      </div>
    );
  }

  if (id === 'monitor-placement' || id === 'speaker-placement' || id === 'feedback') {
    return (
      <div className="rounded-xl border border-line/70 bg-[#05080d] p-4">
        <svg viewBox="0 0 680 175" className="w-full" role="img" aria-label="Stage monitor and PA placement geometry">
          {/* Stage deck */}
          <rect x="30" y="20" width="290" height="135" rx="10" fill="#0f172a" stroke="#334155" />
          <text x="175" y="42" textAnchor="middle" fill="#94a3b8" fontSize="11" fontFamily="monospace">
            STAGE DECK (KEEP PA DOWNSTAGE OF MICS)
          </text>
          {/* Cardioid mic & wedge at 180 deg null */}
          <circle cx="150" cy="95" r="10" fill="#22d3ee" />
          <text x="150" y="122" textAnchor="middle" fill="#22d3ee" fontSize="10">
            Cardioid Vocal Mic
          </text>
          <rect x="215" y="82" width="38" height="26" rx="4" fill="#f59e0b" />
          <text x="234" y="124" textAnchor="middle" fill="#fbbf24" fontSize="9.5">
            180° Wedge Null
          </text>
          {/* Downstage PA L/R */}
          <rect x="345" y="22" width="34" height="28" rx="4" fill="#22c55e" />
          <rect x="345" y="125" width="34" height="28" rx="4" fill="#22c55e" />
          <polygon points="379,36 650,10 650,90" fill="rgb(34 197 94 / 0.14)" />
          <polygon points="379,139 650,85 650,165" fill="rgb(34 197 94 / 0.14)" />
          <text x="535" y="92" textAnchor="middle" fill="#22c55e" fontSize="11" fontWeight="bold">
            AUDIENCE COVERAGE ZONE
          </text>
        </svg>
      </div>
    );
  }

  // Pink noise, White noise, RTA, Smaart concepts
  return (
    <div className="rounded-xl border border-line/70 bg-[#05080d] p-4">
      <div className="mb-2 flex justify-between font-mono text-[11px] text-slate-400">
        <span>
          {id === 'smaart-concepts'
            ? 'CONCEPTUAL ILLUSTRATION: Transfer Function Magnitude & Coherence γ²(f)'
            : id === 'white-noise'
              ? 'WHITE NOISE (+3 dB/oct on 1/3-Octave RTA)'
              : 'PINK NOISE (Flat Equal Energy per Octave on RTA)'}
        </span>
        <span className="text-accent">20 Hz → 20 kHz</span>
      </div>
      <svg viewBox="0 0 680 140" className="w-full" role="img" aria-label="Spectrum and transfer function illustration">
        {Array.from({ length: 28 }).map((_, i) => {
          const base =
            id === 'white-noise'
              ? 22 + i * 3.4
              : id === 'pink-noise'
                ? 78 + Math.sin(i) * 4
                : 55 + Math.sin(i * 0.55) * 28;
          return (
            <motion.rect
              key={i}
              x={14 + i * 23.5}
              y={128 - base}
              width={17}
              height={base}
              rx={2}
              fill={id === 'white-noise' ? '#f59e0b' : '#22d3ee'}
              opacity={0.8}
              animate={{ opacity: [0.65, 0.95, 0.65] }}
              transition={{ duration: 1.6, repeat: Infinity, delay: i * 0.05 }}
            />
          );
        })}
      </svg>
    </div>
  );
}
