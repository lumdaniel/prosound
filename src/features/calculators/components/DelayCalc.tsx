import { useState } from 'react';
import { Clock, Radio, Thermometer } from 'lucide-react';
import { Badge, Button, Field, Input, Panel, RangeField, Select, Toggle } from '@/components/ui';
import { delayFromDistance, parseNumericInput } from '@/lib/audio/calculators';
import { EngineeringContext, fmtNum, FormulaStrip, LcdReadout } from './CalcShared';

export function DelayCalc() {
  const [distanceInput, setDistanceInput] = useState('15');
  const [unit, setUnit] = useState<'m' | 'ft'>('m');
  const [tempInput, setTempInput] = useState('20');
  const [useHaas, setUseHaas] = useState(true);
  const [haasInput, setHaasInput] = useState('10');

  const distParsed = parseNumericInput(distanceInput, {
    label: `Distance (${unit})`,
    minExclusive: 0,
    max: 5000,
  });
  const tempParsed = parseNumericInput(tempInput, {
    label: 'Temperature (°C)',
    min: -50,
    max: 60,
  });
  const haasParsed = useHaas
    ? parseNumericInput(haasInput, { label: 'Haas offset (ms)', min: 0, max: 50 })
    : { ok: true, value: 0 };

  const valid = distParsed.ok && tempParsed.ok && haasParsed.ok;
  const result = valid
    ? delayFromDistance({
        distance: distParsed.value,
        unit,
        tempC: tempParsed.value,
        haasOffsetMs: useHaas ? haasParsed.value : 0,
      })
    : null;

  return (
    <div className="space-y-6">
      <Panel
        screws
        accent="led"
        icon={Clock}
        title="Delay Speaker & Subwoofer Time Alignment"
        subtitle="Acoustic propagation time (t = d / c × 1000 ms), Haas precedence offset & 48 kHz M32 sample count"
      >
        <div className="space-y-5">
          <div className="grid gap-4 lg:grid-cols-2">
            {/* Distance & Temperature */}
            <div className="panel-inset space-y-3 p-4">
              <div className="grid gap-3 sm:grid-cols-[1fr_130px]">
                <Field
                  label={`Path Difference Distance (${unit})`}
                  error={distParsed.error}
                  hint="Distance from Main PA / backline source to delay speaker (or sub-to-top offset)"
                >
                  <Input
                    type="number"
                    step="any"
                    value={distanceInput}
                    invalid={!distParsed.ok}
                    onChange={(e) => setDistanceInput(e.target.value)}
                    aria-label="Distance to delay speaker"
                  />
                </Field>
                <Field label="Unit">
                  <Select
                    value={unit}
                    onChange={(e) => setUnit(e.target.value as 'm' | 'ft')}
                    aria-label="Distance unit"
                  >
                    <option value="m">Metres (m)</option>
                    <option value="ft">Feet (ft)</option>
                  </Select>
                </Field>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(unit === 'm'
                  ? [
                      { label: 'Sub Offset 1.2 m', d: '1.2', haas: false },
                      { label: 'Front Fill 3 m', d: '3', haas: true },
                      { label: 'Under-Balcony 12 m', d: '12', haas: true },
                      { label: 'Hall Delay 20 m', d: '20', haas: true },
                      { label: 'Outdoor Tower 45 m', d: '45', haas: true },
                    ]
                  : [
                      { label: 'Sub Offset 4 ft', d: '4', haas: false },
                      { label: 'Front Fill 10 ft', d: '10', haas: true },
                      { label: 'Under-Balcony 40 ft', d: '40', haas: true },
                      { label: 'Hall Delay 65 ft', d: '65', haas: true },
                      { label: 'Outdoor Tower 150 ft', d: '150', haas: true },
                    ]
                ).map((p) => (
                  <Button
                    key={p.label}
                    size="xs"
                    variant="secondary"
                    onClick={() => {
                      setDistanceInput(p.d);
                      setUseHaas(p.haas);
                    }}
                  >
                    {p.label}
                  </Button>
                ))}
              </div>

              <Field
                label="Ambient Air Temperature (°C)"
                error={tempParsed.error}
                hint={
                  result
                    ? `Speed of sound c = ${fmtNum(result.speedMps, 2)} m/s (${fmtNum(result.speedFtps, 1)} ft/s)`
                    : 'Enter −50 to +60 °C'
                }
              >
                <div className="flex items-center gap-2">
                  <Thermometer className="h-4 w-4 shrink-0 text-amber" />
                  <Input
                    type="number"
                    step="0.5"
                    value={tempInput}
                    invalid={!tempParsed.ok}
                    onChange={(e) => setTempInput(e.target.value)}
                    aria-label="Ambient temperature in Celsius"
                  />
                </div>
              </Field>
            </div>

            {/* Haas Precedence Control */}
            <div className="panel-inset flex flex-col justify-between space-y-3 p-4">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Toggle
                    checked={useHaas}
                    onChange={setUseHaas}
                    color="led"
                    label="Add Haas Precedence Offset (+5 to +15 ms)"
                  />
                  <Badge tone={useHaas ? 'led' : 'amber'}>
                    {useHaas ? 'Delay Speaker / Fill Mode' : 'Exact Phase / Sub Alignment'}
                  </Badge>
                </div>
                <p className="text-xs leading-relaxed text-muted">
                  {useHaas
                    ? 'Adding +5 to +15 ms past pure acoustic travel time lets the main stage PA wavefront arrive slightly first, keeping the audience’s perceived sound image anchored to the performers on stage.'
                    : 'Haas offset disabled (0 ms). Use exact acoustic time when phase-aligning subwoofers to tops or aligning main PA to acoustic backline.'}
                </p>
              </div>

              {useHaas && (
                <div className="space-y-3 pt-1">
                  <RangeField
                    label="Haas Precedence Offset"
                    min={0}
                    max={25}
                    step={0.5}
                    value={haasParsed.ok ? Math.min(25, haasParsed.value) : 10}
                    format={(v) => `+${fmtNum(v, 1)} ms`}
                    onChange={(v) => setHaasInput(String(v))}
                  />
                  <div className="grid items-start gap-2 sm:grid-cols-[1fr_auto]">
                    <Field label="Custom Haas Offset (ms)" error={haasParsed.error}>
                      <Input
                        type="number"
                        step="0.5"
                        min="0"
                        value={haasInput}
                        invalid={!haasParsed.ok}
                        onChange={(e) => setHaasInput(e.target.value)}
                        aria-label="Haas offset in milliseconds"
                      />
                    </Field>
                    <div className="flex gap-1 sm:pt-5">
                      {['5', '10', '15'].map((ms) => (
                        <Button key={ms} size="sm" variant="secondary" onClick={() => setHaasInput(ms)}>
                          +{ms} ms
                        </Button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* LCD Readout Bar */}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <LcdReadout
              label="Total Processor Delay"
              value={result ? fmtNum(result.totalDelayMs, 2) : '—'}
              unit="ms"
              tone="led"
              invalid={!valid}
              sublabel={
                result
                  ? useHaas && result.haasOffsetMs > 0
                    ? `${fmtNum(result.acousticDelayMs, 2)} ms acoustic + ${fmtNum(result.haasOffsetMs, 1)} ms Haas`
                    : 'Pure acoustic propagation time'
                  : undefined
              }
            />
            <LcdReadout
              label="Samples @ 48 kHz (M32)"
              value={result ? result.samplesAt48k.toLocaleString() : '—'}
              unit="smp"
              tone="accent"
              invalid={!valid}
              sublabel={result ? `96 kHz: ${result.samplesAt96k.toLocaleString()} samples` : undefined}
            />
            <LcdReadout
              label="Pure Acoustic Travel"
              value={result ? fmtNum(result.acousticDelayMs, 2) : '—'}
              unit="ms"
              tone="amber"
              invalid={!valid}
              sublabel={
                result
                  ? `${fmtNum(result.distanceM, 2)} m / ${fmtNum(result.distanceFt, 1)} ft physical`
                  : undefined
              }
            />
            <LcdReadout
              label="M32 Effective Distance"
              value={result ? fmtNum(result.effectiveDistanceM, 2) : '—'}
              unit="m"
              tone="violet"
              invalid={!valid}
              sublabel={result ? `${fmtNum(result.effectiveDistanceFt, 1)} ft shown on M32 screen` : undefined}
            />
          </div>

          {/* Venue Propagation & Precedence Timeline SVG */}
          <div className="rounded-xl border border-line/70 bg-[#05080d] p-4">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-slate-400">
              <span className="flex items-center gap-1.5">
                <Radio className="h-3.5 w-3.5 text-emerald-400" />
                STAGE PA → DELAY FILL ARRIVAL TIMELINE
              </span>
              {result && (
                <span className="text-emerald-400">
                  Set M32 Output Delay → {fmtNum(result.totalDelayMs, 2)} ms ({result.samplesAt48k} samples @ 48 kHz)
                </span>
              )}
            </div>
            <svg
              viewBox="0 0 680 125"
              className="w-full"
              role="img"
              aria-label="Acoustic propagation and Haas precedence timeline from stage PA to delay speaker"
            >
              {/* Main PA box */}
              <rect x="24" y="26" width="38" height="58" rx="4" fill="#1e293b" stroke="#22d3ee" strokeWidth="1.8" />
              <circle cx="43" cy="44" r="7" fill="#0f172a" stroke="#22d3ee" />
              <circle cx="43" cy="66" r="10" fill="#0f172a" stroke="#22d3ee" />
              <text x="43" y="102" textAnchor="middle" fontSize="10" fill="#22d3ee" fontFamily="monospace">
                MAIN PA (0 ms)
              </text>

              {/* Wavefront arcs */}
              {[1, 2, 3, 4].map((k) => (
                <path
                  key={k}
                  d={`M ${65 + k * 75} 26 Q ${82 + k * 75} 55 ${65 + k * 75} 84`}
                  fill="none"
                  stroke="#22d3ee"
                  strokeOpacity={0.6 - k * 0.1}
                  strokeWidth="1.8"
                />
              ))}

              {/* Distance arrow */}
              <line x1="72" y1="55" x2="430" y2="55" stroke="#38bdf8" strokeWidth="1.5" strokeDasharray="5 4" />
              <rect x="190" y="42" width="140" height="22" rx="4" fill="#091520" stroke="#155e75" />
              <text x="260" y="57" textAnchor="middle" fontSize="10" fill="#38bdf8" fontFamily="monospace">
                {result ? `${fmtNum(result.distanceM, 2)} m · ${fmtNum(result.acousticDelayMs, 2)} ms` : 'd / c'}
              </text>

              {/* Delay tower box */}
              <rect x="440" y="30" width="34" height="50" rx="4" fill="#1e293b" stroke="#22c55e" strokeWidth="1.8" />
              <circle cx="457" cy="45" r="6" fill="#0f172a" stroke="#22c55e" />
              <circle cx="457" cy="64" r="8" fill="#0f172a" stroke="#22c55e" />
              <text x="457" y="102" textAnchor="middle" fontSize="10" fill="#22c55e" fontFamily="monospace">
                DELAY FILL
              </text>

              {/* Haas window */}
              <line x1="484" y1="55" x2="635" y2="55" stroke="#f59e0b" strokeWidth="2" />
              <rect x="498" y="28" width="136" height="44" rx="6" fill="#1c1507" stroke="#f59e0b" strokeOpacity="0.7" />
              <text x="566" y="46" textAnchor="middle" fontSize="9.5" fill="#fbbf24" fontFamily="monospace">
                HAAS OFFSET: +{result ? fmtNum(result.haasOffsetMs, 1) : '0'} ms
              </text>
              <text x="566" y="62" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#22c55e" fontFamily="monospace">
                TOTAL: {result ? `${fmtNum(result.totalDelayMs, 2)} ms` : '—'}
              </text>
            </svg>
          </div>

          <FormulaStrip
            formula="t_acoustic = (d / c) × 1000 ms   |   t_total = t_acoustic + t_Haas   |   Samples₄₈ₖ = round(t_total × 48)"
            substituted={
              result
                ? `(${fmtNum(result.distanceM, 2)} m / ${fmtNum(result.speedMps, 2)} m/s) × 1000 + ${fmtNum(result.haasOffsetMs, 1)} = ${fmtNum(result.totalDelayMs, 2)} ms (${result.samplesAt48k} samples @ 48 kHz)`
                : undefined
            }
          />
        </div>
      </Panel>

      <EngineeringContext
        explanation={
          result ? (
            <p>
              Sound takes <strong>{fmtNum(result.acousticDelayMs, 2)} ms</strong> to travel{' '}
              <strong>
                {fmtNum(result.distanceM, 2)} m ({fmtNum(result.distanceFt, 1)} ft)
              </strong>{' '}
              through {fmtNum(result.tempC, 1)} °C air (~2.91 ms per metre / ~0.89 ms per foot).
              {result.haasOffsetMs > 0 ? (
                <>
                  {' '}
                  Including a <strong>+{fmtNum(result.haasOffsetMs, 1)} ms</strong> Haas precedence offset yields{' '}
                  <strong>{fmtNum(result.totalDelayMs, 2)} ms</strong> ({result.samplesAt48k} samples at 48 kHz), so
                  listeners in the delay zone hear clear intelligibility while still localizing the performance toward
                  the stage.
                </>
              ) : (
                <>
                  {' '}
                  With 0 ms Haas offset, the arrivals are time-aligned for coherent summation (ideal for sub/top
                  alignment — verify polarity by ear or transfer-function measurement at crossover).
                </>
              )}
            </p>
          ) : (
            <p>Enter a positive distance and valid ambient temperature to calculate alignment delay.</p>
          )
        }
        liveSoundTips={[
          'On the Midas M32, dial in output delay under ROUTING → Out 1–16 (each physical XLR output has its own dedicated delay line up to 500 ms, shown in ms, m, and ft).',
          'Note that the M32’s internal distance readout assumes a fixed reference temperature — always enter the calculated millisecond value when the venue is very warm or cold!',
          'Beyond ~30–35 ms difference between two equally loud arrivals, the ear stops fusing them (Haas fusion breaks down) and hears a distinct slapback echo.',
        ]}
      />
    </div>
  );
}
