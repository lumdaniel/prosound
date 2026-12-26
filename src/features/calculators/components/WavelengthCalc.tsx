import { useState } from 'react';
import { ArrowLeftRight, AudioWaveform, Thermometer } from 'lucide-react';
import { Badge, Button, Field, Input, Panel, RangeField, Select } from '@/components/ui';
import {
  boundaryCancellationFreq,
  frequencyToWavelength,
  parseNumericInput,
  wavelengthToFrequency,
} from '@/lib/audio/calculators';
import { EngineeringContext, fmtNum, FormulaStrip, LcdReadout } from './CalcShared';

function formatMetricLen(meters: number): { val: string; unit: string } {
  if (meters < 0.01) return { val: fmtNum(meters * 1000, 2), unit: 'mm' };
  if (meters < 1) return { val: fmtNum(meters * 100, 2), unit: 'cm' };
  return { val: fmtNum(meters, 2), unit: 'm' };
}

function formatImperialLen(feet: number): string {
  if (feet < 1) return `${fmtNum(feet * 12, 2)} in`;
  return `${fmtNum(feet, 2)} ft`;
}

export function WavelengthCalc() {
  const [mode, setMode] = useState<'freqToWl' | 'wlToFreq'>('freqToWl');
  const [freqInput, setFreqInput] = useState('80');
  const [wlInput, setWlInput] = useState('4.29');
  const [wlUnit, setWlUnit] = useState<'m' | 'ft'>('m');
  const [tempInput, setTempInput] = useState('20');
  const [wallDistM, setWallDistM] = useState('0.85');

  const tempParsed = parseNumericInput(tempInput, { label: 'Temperature (°C)', min: -50, max: 60 });
  const freqParsed = parseNumericInput(freqInput, { label: 'Frequency (Hz)', minExclusive: 0, max: 100000 });
  const wlParsed = parseNumericInput(wlInput, { label: `Wavelength (${wlUnit})`, minExclusive: 0, max: 500 });
  const wallParsed = parseNumericInput(wallDistM, { label: 'Sub-to-wall distance (m)', minExclusive: 0, max: 50 });

  const primaryValid = tempParsed.ok && (mode === 'freqToWl' ? freqParsed.ok : wlParsed.ok);
  const result = primaryValid
    ? mode === 'freqToWl'
      ? frequencyToWavelength(freqParsed.value, tempParsed.value)
      : wavelengthToFrequency(wlParsed.value, tempParsed.value, wlUnit)
    : null;

  const sbirFreq = tempParsed.ok && wallParsed.ok ? boundaryCancellationFreq(wallParsed.value, tempParsed.value) : null;

  const fullMetric = result ? formatMetricLen(result.wavelengthM) : { val: '—', unit: 'm' };
  const halfMetric = result ? formatMetricLen(result.halfWavelengthM) : { val: '—', unit: 'm' };
  const quarterMetric = result ? formatMetricLen(result.quarterWavelengthM) : { val: '—', unit: 'm' };

  return (
    <div className="space-y-6">
      <Panel
        screws
        accent="amber"
        icon={AudioWaveform}
        title="Frequency ↔ Wavelength & Acoustic Dimensions"
        subtitle="Temperature-compensated speed of sound (c ≈ 331.3 + 0.606·T), period, 1/2 λ and 1/4 λ dimensions"
        actions={
          <Button
            size="sm"
            variant="outline"
            icon={<ArrowLeftRight className="h-3.5 w-3.5" />}
            onClick={() => {
              if (mode === 'freqToWl' && result) {
                setWlInput(fmtNum(wlUnit === 'ft' ? result.wavelengthFt : result.wavelengthM, 3));
              } else if (mode === 'wlToFreq' && result) {
                setFreqInput(fmtNum(result.freqHz, 1));
              }
              setMode((m) => (m === 'freqToWl' ? 'wlToFreq' : 'freqToWl'));
            }}
          >
            {mode === 'freqToWl' ? 'Switch to Wavelength → Hz' : 'Switch to Hz → Wavelength'}
          </Button>
        }
      >
        <div className="space-y-5">
          <div className="grid gap-4 lg:grid-cols-2">
            {/* Primary Input */}
            <div className="panel-inset space-y-3 p-4">
              {mode === 'freqToWl' ? (
                <>
                  <Field
                    label="Frequency (Hz)"
                    error={freqParsed.error}
                    hint="Audible spectrum: 20 Hz (deep sub) to 20,000 Hz (air)"
                  >
                    <Input
                      type="number"
                      step="any"
                      value={freqInput}
                      invalid={!freqParsed.ok}
                      onChange={(e) => setFreqInput(e.target.value)}
                      aria-label="Frequency in Hz"
                    />
                  </Field>
                  {freqParsed.ok && freqParsed.value >= 20 && freqParsed.value <= 20000 && (
                    <RangeField
                      label="Log Frequency Sweep"
                      log
                      min={20}
                      max={20000}
                      value={freqParsed.value}
                      format={(v) => (v >= 1000 ? `${fmtNum(v / 1000, 2)} kHz` : `${Math.round(v)} Hz`)}
                      onChange={(v) => setFreqInput(String(v))}
                    />
                  )}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {[
                      { label: '40 Hz Low B', hz: '40' },
                      { label: '63 Hz Kick', hz: '63' },
                      { label: '80 Hz Sub XO', hz: '80' },
                      { label: '100 Hz', hz: '100' },
                      { label: '250 Hz Mud', hz: '250' },
                      { label: '1 kHz', hz: '1000' },
                      { label: '4 kHz Presence', hz: '4000' },
                      { label: '10 kHz Air', hz: '10000' },
                    ].map((p) => (
                      <Button key={p.hz} size="xs" variant="secondary" onClick={() => setFreqInput(p.hz)}>
                        {p.label}
                      </Button>
                    ))}
                  </div>
                </>
              ) : (
                <div className="grid gap-3 sm:grid-cols-[1fr_130px]">
                  <Field
                    label={`Full Wavelength λ (${wlUnit})`}
                    error={wlParsed.error}
                    hint="Enter measured physical wavelength or room null spacing"
                  >
                    <Input
                      type="number"
                      step="any"
                      value={wlInput}
                      invalid={!wlParsed.ok}
                      onChange={(e) => setWlInput(e.target.value)}
                      aria-label="Wavelength"
                    />
                  </Field>
                  <Field label="Length Unit">
                    <Select
                      value={wlUnit}
                      onChange={(e) => setWlUnit(e.target.value as 'm' | 'ft')}
                      aria-label="Wavelength unit"
                    >
                      <option value="m">Metres (m)</option>
                      <option value="ft">Feet (ft)</option>
                    </Select>
                  </Field>
                </div>
              )}
            </div>

            {/* Temperature & Speed of Sound */}
            <div className="panel-inset space-y-3 p-4">
              <Field
                label="Air Temperature (°C)"
                error={tempParsed.error}
                hint={
                  result
                    ? `${fmtNum((tempParsed.value * 9) / 5 + 32, 1)} °F  →  Speed of sound c = ${fmtNum(result.speedMps, 2)} m/s (${fmtNum(result.speedFtps, 1)} ft/s)`
                    : 'Valid range: −50 °C to +60 °C'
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
                    aria-label="Air temperature in Celsius"
                  />
                </div>
              </Field>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { label: 'Winter Outdoor (5 °C)', t: '5' },
                  { label: 'Cool Hall (18 °C)', t: '18' },
                  { label: 'Standard (20 °C)', t: '20' },
                  { label: 'Full Crowd (26 °C)', t: '26' },
                  { label: 'Hot Festival (35 °C)', t: '35' },
                ].map((p) => (
                  <Button key={p.t} size="xs" variant="secondary" onClick={() => setTempInput(p.t)}>
                    {p.label}
                  </Button>
                ))}
              </div>
            </div>
          </div>

          {/* LCD Readout Grid */}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <LcdReadout
              label="Frequency"
              value={
                result
                  ? result.freqHz >= 1000
                    ? fmtNum(result.freqHz / 1000, 3)
                    : fmtNum(result.freqHz, 2)
                  : '—'
              }
              unit={result && result.freqHz >= 1000 ? 'kHz' : 'Hz'}
              tone="accent"
              invalid={!primaryValid}
              sublabel={result ? `c = ${fmtNum(result.speedMps, 1)} m/s` : undefined}
            />
            <LcdReadout
              label="Full Wavelength (λ)"
              value={fullMetric.val}
              unit={fullMetric.unit}
              tone="amber"
              invalid={!primaryValid}
              sublabel={result ? `${formatImperialLen(result.wavelengthFt)} (360° cycle)` : undefined}
            />
            <LcdReadout
              label="Half Wave (λ / 2)"
              value={halfMetric.val}
              unit={halfMetric.unit}
              tone="violet"
              invalid={!primaryValid}
              sublabel={result ? `${formatImperialLen(result.halfWavelengthFt)} (180° null)` : undefined}
            />
            <LcdReadout
              label="Quarter Wave (λ / 4)"
              value={quarterMetric.val}
              unit={quarterMetric.unit}
              tone="led"
              invalid={!primaryValid}
              sublabel={result ? `${formatImperialLen(result.quarterWavelengthFt)} (90° / SBIR)` : undefined}
            />
            <LcdReadout
              label="Wave Period (T)"
              value={result ? (result.periodMs < 1 ? fmtNum(result.periodMs * 1000, 1) : fmtNum(result.periodMs, 2)) : '—'}
              unit={result && result.periodMs < 1 ? 'µs' : 'ms'}
              tone="accent"
              invalid={!primaryValid}
              sublabel={result ? `1/4 cycle = ${fmtNum(result.periodMs / 4, 2)} ms` : undefined}
            />
          </div>

          {/* Scaled Acoustic Wave & Sub/Boundary Visual */}
          <div className="rounded-xl border border-line/70 bg-[#05080d] p-4">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-slate-400">
              <span>ACOUSTIC PRESSURE WAVE & CRITICAL PHASE DISTANCES</span>
              {result && (
                <span className="text-amber-400">
                  1λ = {fullMetric.val} {fullMetric.unit} ({formatImperialLen(result.wavelengthFt)})
                </span>
              )}
            </div>
            <svg
              viewBox="0 0 680 155"
              className="w-full"
              role="img"
              aria-label="Sinusoidal acoustic wavelength diagram showing quarter, half, and full wavelength"
            >
              {/* Reference axis */}
              <line x1="40" y1="75" x2="640" y2="75" stroke="#334155" strokeWidth="1" />
              {[0, 0.25, 0.5, 0.75, 1].map((frac, idx) => {
                const x = 40 + frac * 560;
                return (
                  <g key={idx}>
                    <line x1={x} y1="22" x2={x} y2="128" stroke="#1e293b" strokeDasharray="3 3" />
                    <text x={x} y="146" textAnchor="middle" fontSize="10" fill="#64748b" fontFamily="monospace">
                      {idx * 90}°
                    </text>
                  </g>
                );
              })}
              {/* Sine cycle */}
              <path
                d={Array.from({ length: 121 })
                  .map((_, i) => {
                    const t = i / 120;
                    const x = 40 + t * 560;
                    const y = 75 - Math.sin(t * Math.PI * 2) * 44;
                    return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
                  })
                  .join(' ')}
                fill="none"
                stroke="#22d3ee"
                strokeWidth="2.8"
                style={{ filter: 'drop-shadow(0 0 6px #22d3ee)' }}
              />
              {/* 1/4 λ bracket */}
              <line x1="40" y1="24" x2="180" y2="24" stroke="#22c55e" strokeWidth="2" />
              <circle cx="180" cy="31" r="4" fill="#22c55e" />
              <text x="110" y="17" textAnchor="middle" fontSize="10" fill="#22c55e" fontFamily="monospace">
                1/4 λ: {result ? `${quarterMetric.val} ${quarterMetric.unit}` : '—'} (Max Sub Coupling / Wall Null)
              </text>

              {/* 1/2 λ bracket */}
              <line x1="40" y1="118" x2="320" y2="118" stroke="#a78bfa" strokeWidth="2" />
              <circle cx="320" cy="75" r="4.5" fill="#a78bfa" />
              <text x="180" y="131" textAnchor="middle" fontSize="10" fill="#a78bfa" fontFamily="monospace">
                1/2 λ: {result ? `${halfMetric.val} ${halfMetric.unit}` : '—'} (180° Cancellation Offset)
              </text>

              {/* Full λ label */}
              <line x1="325" y1="118" x2="600" y2="118" stroke="#f59e0b" strokeWidth="2" />
              <text x="462" y="131" textAnchor="middle" fontSize="10" fill="#f59e0b" fontFamily="monospace">
                Full λ: {result ? `${fullMetric.val} ${fullMetric.unit} (${formatImperialLen(result.wavelengthFt)})` : '—'}
              </text>
            </svg>
          </div>

          {/* SBIR Boundary Cancellation & Sub Spacing Mini-Tool */}
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="panel-inset space-y-2.5 p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-sm font-bold uppercase tracking-wider text-fg">
                  Boundary Cancellation (SBIR) Checker
                </span>
                <Badge tone="amber">1/4 λ Wall Reflection</Badge>
              </div>
              <p className="text-xs leading-relaxed text-muted">
                A subwoofer placed distance <code>d</code> from a solid rear wall reflects sound back an extra{' '}
                <code>2·d</code>. When <code>d = λ / 4</code>, the round-trip is <code>λ / 2</code> (180° out of phase),
                digging a deep cancellation notch that EQ cannot fix.
              </p>
              <div className="grid items-start gap-3 pt-1 sm:grid-cols-[1fr_190px]">
                <Field label="Sub Acoustic Centre to Wall (m)" error={wallParsed.error}>
                  <Input
                    type="number"
                    step="0.05"
                    value={wallDistM}
                    invalid={!wallParsed.ok}
                    onChange={(e) => setWallDistM(e.target.value)}
                    aria-label="Subwoofer distance from rear wall in metres"
                  />
                </Field>
                <LcdReadout
                  label="1st Cancellation Null"
                  value={sbirFreq !== null ? fmtNum(sbirFreq, 1) : '—'}
                  unit="Hz"
                  size="md"
                  tone="danger"
                  invalid={sbirFreq === null}
                />
              </div>
            </div>

            <div className="panel-inset space-y-2 p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-sm font-bold uppercase tracking-wider text-fg">
                  Subwoofer Array & Cardioid Spacing Notes
                </span>
                <Badge tone="led">Sub Placement</Badge>
              </div>
              <ul className="space-y-1.5 text-xs leading-relaxed text-muted">
                <li>
                  <strong>Horizontal Sub Array Coupling:</strong> Keep centre-to-centre sub spacing{' '}
                  <strong className="text-fg">
                    ≤ 1/4 λ ({result ? `${quarterMetric.val} ${quarterMetric.unit}` : '—'})
                  </strong>{' '}
                  (and never wider than 1/2 λ = {result ? `${halfMetric.val} ${halfMetric.unit}` : '—'}) at your upper
                  crossover frequency to eliminate ”power alley” comb-filtering across the audience.
                </li>
                <li>
                  <strong>Cardioid Sub Stack / End-Fire:</strong> A 1/4 λ front-to-back spacing (
                  {result ? `${quarterMetric.val} ${quarterMetric.unit}` : '—'}) combined with{' '}
                  {result ? `${fmtNum(result.periodMs / 4, 2)} ms` : '—'} delay and polarity inversion cancels rear stage
                  wash while summing forward.
                </li>
                <li>
                  <strong>Wall Placement Fix:</strong> Either push subs tight against the wall (pushing the null above
                  crossover) or pull them far enough out that the null drops below ~35 Hz.
                </li>
              </ul>
            </div>
          </div>

          <FormulaStrip
            formula="c = 331.3 + 0.606 · T(°C) m/s   |   λ = c / f   |   T_period = 1000 / f ms"
            substituted={
              result
                ? `λ = ${fmtNum(result.speedMps, 2)} / ${fmtNum(result.freqHz, 2)} = ${fmtNum(result.wavelengthM, 4)} m (${fmtNum(result.wavelengthFt, 3)} ft), T = ${fmtNum(result.periodMs, 3)} ms`
                : undefined
            }
          />
        </div>
      </Panel>

      <EngineeringContext
        explanation={
          result ? (
            <p>
              At <strong>{fmtNum(result.tempC, 1)} °C</strong>, sound travels at{' '}
              <strong>{fmtNum(result.speedMps, 1)} m/s</strong> ({fmtNum(result.speedFtps, 0)} ft/s). A{' '}
              <strong>{fmtNum(result.freqHz, 1)} Hz</strong> tone completes one full acoustic wave every{' '}
              <strong>
                {fullMetric.val} {fullMetric.unit}
              </strong>{' '}
              ({formatImperialLen(result.wavelengthFt)}) in <strong>{fmtNum(result.periodMs, 2)} ms</strong>. Two
              sources separated by half that distance (<strong>{halfMetric.val} {halfMetric.unit}</strong>) cancel
              completely on-axis.
            </p>
          ) : (
            <p>Enter a positive frequency or wavelength and valid air temperature to compute acoustic dimensions.</p>
          )
        }
        liveSoundTips={[
          'Low frequencies have huge wavelengths (80 Hz ≈ 4.3 m / 14 ft) that wrap around stage objects, whereas 8 kHz is only ~4.3 cm (1.7 in) — easily blocked by a lectern or music stand.',
          'Air temperature rises significantly once an indoor venue fills with an audience, speeding sound up by ~0.6 m/s per °C and shifting long-throw delay tower alignment.',
          'When ringing out room modes, compare problematic low-end resonances against room length/width: standing waves occur at multiples of f = c / (2 · L).',
        ]}
      />
    </div>
  );
}
