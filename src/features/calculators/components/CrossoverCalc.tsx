import { useMemo, useState } from 'react';
import { GitFork } from 'lucide-react';
import { Badge, Button, Field, Input, Panel, Select, Toggle } from '@/components/ui';
import {
  CROSSOVER_SLOPES,
  LR_SUPPORTED_SLOPES,
  TYPICAL_CROSSOVER_PRESETS,
  parseNumericInput,
  planCrossover,
  type CrossoverAlignment,
  type CrossoverSlope,
} from '@/lib/audio/calculators';
import { EngineeringContext, fmtNum, fmtSignedDb, FormulaStrip, LcdReadout } from './CalcShared';

export function CrossoverCalc() {
  const [freqInput, setFreqInput] = useState('90');
  const [alignment, setAlignment] = useState<CrossoverAlignment>('linkwitz-riley');
  const [slope, setSlope] = useState<CrossoverSlope>(24);
  const [tempInput, setTempInput] = useState('20');
  const [invertHp, setInvertHp] = useState(false);

  const freqParsed = parseNumericInput(freqInput, { label: 'Crossover freq (Hz)', min: 25, max: 12000 });
  const tempParsed = parseNumericInput(tempInput, { label: 'Air temp (°C)', min: -40, max: 60 });

  const availableSlopes = alignment === 'linkwitz-riley' ? LR_SUPPORTED_SLOPES : CROSSOVER_SLOPES;
  const safeSlope = availableSlopes.includes(slope) ? slope : 24;

  const plan = useMemo(() => {
    if (!freqParsed.ok || !tempParsed.ok) return null;
    try {
      return planCrossover({
        crossoverHz: freqParsed.value,
        slope: safeSlope,
        alignment,
        tempC: tempParsed.value,
        invertHighPass: invertHp,
        points: 180,
      });
    } catch {
      return null;
    }
  }, [freqParsed, tempParsed, safeSlope, alignment, invertHp]);

  // SVG plot helpers
  const W = 720;
  const H = 220;
  const xOf = (f: number) => (Math.log10(f / 20) / Math.log10(20000 / 20)) * W;
  const yOf = (db: number) => 28 + ((6 - Math.max(-42, Math.min(6, db))) / 48) * (H - 52);

  return (
    <Panel
      title="Active Crossover & Sub/Top Alignment Planner"
      subtitle="Compare Linkwitz-Riley & Butterworth filter slopes, acoustic summation, and maximum 1/4-wavelength driver spacing"
      icon={GitFork}
      accent="violet"
      screws
    >
      <div className="space-y-6">
        {/* Preset Buttons */}
        <div className="flex flex-wrap gap-2">
          {TYPICAL_CROSSOVER_PRESETS.map((p) => (
            <Button
              key={p.id}
              size="xs"
              variant="secondary"
              onClick={() => {
                setFreqInput(String(p.crossoverHz));
                setAlignment(p.alignment);
                setSlope(p.slope);
                setInvertHp(false);
              }}
            >
              {p.label} ({p.crossoverHz} Hz)
            </Button>
          ))}
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Crossover Frequency (Hz)" error={freqParsed.error}>
            <Input value={freqInput} invalid={!freqParsed.ok} onChange={(e) => setFreqInput(e.target.value)} />
          </Field>
          <Field label="Filter Topology">
            <Select
              value={alignment}
              onChange={(e) => {
                const next = e.target.value as CrossoverAlignment;
                setAlignment(next);
                if (next === 'linkwitz-riley' && !LR_SUPPORTED_SLOPES.includes(slope)) setSlope(24);
              }}
            >
              <option value="linkwitz-riley">Linkwitz-Riley (LR)</option>
              <option value="butterworth">Butterworth (BW)</option>
            </Select>
          </Field>
          <Field label="Filter Slope (dB / octave)">
            <Select value={safeSlope} onChange={(e) => setSlope(Number(e.target.value) as CrossoverSlope)}>
              {availableSlopes.map((s) => (
                <option key={s} value={s}>
                  {s} dB/oct ({s / 6}th order)
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Room Temp (°C)" error={tempParsed.error}>
            <Input value={tempInput} invalid={!tempParsed.ok} onChange={(e) => setTempInput(e.target.value)} />
          </Field>
        </div>

        <Toggle
          checked={invertHp}
          onChange={setInvertHp}
          label="Invert High-Pass Polarity (Ø 180° — useful for LR12 compensation or LR24 acoustic null delay alignment)"
        />

        {/* Log-Frequency Crossover Response Graph */}
        {plan && (
          <div className="rounded-xl border border-line/70 bg-[#04070d] p-4">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
              <span className="text-slate-300">
                Amber = Sub LPF · Cyan = Top HPF · Green Dashed = Coherent Acoustic Sum
              </span>
              <Badge tone="violet">
                {alignment === 'linkwitz-riley' ? `LR${safeSlope}` : `BW${safeSlope}`} @ {plan.crossoverHz} Hz
              </Badge>
            </div>
            <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Crossover frequency response plot">
              {[20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000].map((f) => (
                <g key={f}>
                  <line x1={xOf(f)} x2={xOf(f)} y1={14} y2={H - 24} stroke="#1e293b" />
                  <text x={xOf(f)} y={H - 8} textAnchor="middle" fill="#64748b" fontSize="9" fontFamily="monospace">
                    {f >= 1000 ? `${f / 1000}k` : f}
                  </text>
                </g>
              ))}
              {[0, -6, -12, -24, -36].map((d) => (
                <g key={d}>
                  <line x1={0} x2={W} y1={yOf(d)} y2={yOf(d)} stroke={d === 0 ? '#334155' : '#1e293b'} strokeDasharray={d === -6 ? '3 3' : ''} />
                  <text x={6} y={yOf(d) - 3} fill="#64748b" fontSize="9" fontFamily="monospace">
                    {d} dB
                  </text>
                </g>
              ))}
              <line
                x1={xOf(plan.crossoverHz)}
                x2={xOf(plan.crossoverHz)}
                y1={14}
                y2={H - 24}
                stroke="#a78bfa"
                strokeDasharray="4 3"
              />
              <path
                d={plan.curve.map((p, i) => `${i === 0 ? 'M' : 'L'}${xOf(p.f).toFixed(1)} ${yOf(p.lowPassDb).toFixed(1)}`).join(' ')}
                fill="none"
                stroke="#f59e0b"
                strokeWidth={2.3}
              />
              <path
                d={plan.curve.map((p, i) => `${i === 0 ? 'M' : 'L'}${xOf(p.f).toFixed(1)} ${yOf(p.highPassDb).toFixed(1)}`).join(' ')}
                fill="none"
                stroke="#22d3ee"
                strokeWidth={2.3}
              />
              <path
                d={plan.curve.map((p, i) => `${i === 0 ? 'M' : 'L'}${xOf(p.f).toFixed(1)} ${yOf(p.coherentSumDb).toFixed(1)}`).join(' ')}
                fill="none"
                stroke="#22c55e"
                strokeWidth={2}
                strokeDasharray="6 3"
              />
            </svg>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-3">
          <LcdReadout
            label="Band Level @ Crossover"
            value={plan ? fmtSignedDb(plan.attenuationAtXoDb, 2) : '—'}
            unit="dB"
            invalid={!plan}
            tone="violet"
            sublabel={plan ? `Coherent Sum: ${fmtSignedDb(plan.sumAtXoDb, 2)} dB` : undefined}
          />
          <LcdReadout
            label="Wavelength @ f_c"
            value={plan ? fmtNum(plan.wavelength.wavelengthM, 2) : '—'}
            unit="m"
            invalid={!plan}
            tone="accent"
            sublabel={plan ? `${fmtNum(plan.wavelength.wavelengthFt, 2)} ft · Period ${fmtNum(plan.wavelength.periodMs, 2)} ms` : undefined}
          />
          <LcdReadout
            label="Max Sub/Top Spacing (1/4 λ)"
            value={plan ? fmtNum(plan.maxRecommendedSpacingM, 2) : '—'}
            unit="m"
            invalid={!plan}
            tone="amber"
            sublabel={
              plan
                ? `${fmtNum(plan.maxRecommendedSpacingFt, 2)} ft (1/2 λ null @ ${fmtNum(plan.cancellationSpacingM, 2)} m)`
                : undefined
            }
          />
        </div>

        <FormulaStrip
          formula="LR24 = Cascaded 2nd-Order Butterworth (−6.02 dB @ f_c, 360° in-phase)  |  Δd_max ≤ λ / 4"
          substituted={plan?.phaseNote}
        />

        <EngineeringContext
          explanation={
            plan?.phaseNote ??
            'Linkwitz-Riley 24 dB/oct (LR24) is the universal live-sound system-processor standard because both the Subwoofer Low-Pass and Top High-Pass sit at −6.02 dB and 0° relative phase at the crossover point, summing cleanly to 0.0 dB.'
          }
          liveSoundTips={[
            'Keep physical path-length offset between subwoofer and main top acoustic centres within 1/4 wavelength (or add output delay to the closer box on your system DSP / M32 Matrix!).',
            'Classic field alignment trick for LR24: temporarily invert Top polarity (Ø), play pink noise or a sine tone at f_c, adjust Sub/Top delay until you hear the DEEPEST cancellation null, then flip Top polarity back to normal for maximum coherent punch!',
            'Typical live band Sub ↔ Top crossover sits between 80 Hz and 100 Hz so male vocals (fundamental ~110 Hz) stay completely out of the subwoofers.',
          ]}
        />
      </div>
    </Panel>
  );
}
