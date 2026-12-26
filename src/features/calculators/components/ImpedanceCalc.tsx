import { useState } from 'react';
import { AlertTriangle, CheckCircle2, Cpu, Plus, Trash2 } from 'lucide-react';
import { Badge, Button, Field, Input, Panel, Select } from '@/components/ui';
import {
  evaluateSpeakerLoad,
  parseNumericInput,
  type ImpedanceEvaluation,
  type WiringMode,
} from '@/lib/audio/calculators';
import { EngineeringContext, fmtNum, FormulaStrip, LcdReadout } from './CalcShared';

export function ImpedanceCalc() {
  const [mode, setMode] = useState<WiringMode>('parallel-equal');
  const [cabinetOhms, setCabinetOhms] = useState('8');
  const [count, setCount] = useState('2');
  const [customLoads, setCustomLoads] = useState<string[]>(['8', '8']);
  const [branches, setBranches] = useState('2');
  const [seriesPerBranch, setSeriesPerBranch] = useState('2');
  const [minAmpOhms, setMinAmpOhms] = useState('4');
  const [ampWatts, setAmpWatts] = useState('1200');
  const [ampRefOhms, setAmpRefOhms] = useState('4');

  const minAmpParsed = parseNumericInput(minAmpOhms, { label: 'Amp min load (Ω)', minExclusive: 0, max: 64 });
  const cabParsed = parseNumericInput(cabinetOhms, { label: 'Cabinet impedance (Ω)', minExclusive: 0, max: 128 });
  const countParsed = parseNumericInput(count, { label: 'Cabinet count', min: 2, max: 16, integer: true });
  const branchParsed = parseNumericInput(branches, { label: 'Parallel branches', min: 2, max: 8, integer: true });
  const seriesParsed = parseNumericInput(seriesPerBranch, { label: 'Series per branch', min: 2, max: 8, integer: true });
  const wattsParsed = parseNumericInput(ampWatts, { label: 'Amp rated power (W)', minExclusive: 0, max: 50000 });
  const refOhmsParsed = parseNumericInput(ampRefOhms, { label: 'Amp rated load (Ω)', minExclusive: 0, max: 64 });

  const customParsed = customLoads.map((v, i) =>
    parseNumericInput(v, { label: `Cabinet ${i + 1} (Ω)`, minExclusive: 0, max: 128 }),
  );
  const customAllOk = customParsed.length >= 2 && customParsed.every((p) => p.ok);

  let evalRes: ImpedanceEvaluation | null = null;
  let errorMsg: string | null = null;

  try {
    if (!minAmpParsed.ok) {
      errorMsg = minAmpParsed.error ?? 'Invalid amp minimum load';
    } else if (mode === 'parallel-equal') {
      if (!cabParsed.ok) errorMsg = cabParsed.error!;
      else if (!countParsed.ok) errorMsg = countParsed.error!;
      else {
        evalRes = evaluateSpeakerLoad({
          mode,
          cabinetOhms: cabParsed.value,
          count: countParsed.value,
          minAmpOhms: minAmpParsed.value,
          ampRatedWatts: wattsParsed.ok ? wattsParsed.value : undefined,
          ampRatedOhms: refOhmsParsed.ok ? refOhmsParsed.value : undefined,
        });
      }
    } else if (mode === 'series' || mode === 'parallel-custom') {
      if (!customAllOk) errorMsg = customParsed.find((p) => !p.ok)?.error ?? 'Enter ≥ 2 valid cabinet loads';
      else {
        evalRes = evaluateSpeakerLoad({
          mode,
          loadsOhms: customParsed.map((p) => p.value),
          minAmpOhms: minAmpParsed.value,
          ampRatedWatts: wattsParsed.ok ? wattsParsed.value : undefined,
          ampRatedOhms: refOhmsParsed.ok ? refOhmsParsed.value : undefined,
        });
      }
    } else {
      if (!cabParsed.ok) errorMsg = cabParsed.error!;
      else if (!branchParsed.ok) errorMsg = branchParsed.error!;
      else if (!seriesParsed.ok) errorMsg = seriesParsed.error!;
      else {
        evalRes = evaluateSpeakerLoad({
          mode,
          cabinetOhms: cabParsed.value,
          branches: branchParsed.value,
          seriesPerBranch: seriesParsed.value,
          minAmpOhms: minAmpParsed.value,
          ampRatedWatts: wattsParsed.ok ? wattsParsed.value : undefined,
          ampRatedOhms: refOhmsParsed.ok ? refOhmsParsed.value : undefined,
        });
      }
    }
  } catch (e) {
    errorMsg = e instanceof Error ? e.message : String(e);
  }

  return (
    <Panel
      title="Speaker Impedance & Amplifier Load Safety Calculator"
      subtitle="Calculate total nominal load for series, parallel and series-parallel arrays with amplifier minimum-impedance protection"
      icon={Cpu}
      accent="amber"
      screws
    >
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Wiring Configuration">
            <Select value={mode} onChange={(e) => setMode(e.target.value as WiringMode)}>
              <option value="parallel-equal">Parallel (Identical Cabinets)</option>
              <option value="parallel-custom">Parallel (Mixed Cabinets)</option>
              <option value="series">Series Chain</option>
              <option value="series-parallel">Series-Parallel Grid</option>
            </Select>
          </Field>

          <Field label="Amp Minimum Load (Ω)" error={minAmpParsed.error}>
            <Input
              value={minAmpOhms}
              invalid={!minAmpParsed.ok}
              onChange={(e) => setMinAmpOhms(e.target.value)}
              placeholder="4"
            />
          </Field>

          <Field label="Amp Reference Watts (W)" error={wattsParsed.error}>
            <Input
              value={ampWatts}
              invalid={!wattsParsed.ok}
              onChange={(e) => setAmpWatts(e.target.value)}
              placeholder="1200"
            />
          </Field>

          <Field label="At Reference Load (Ω)" error={refOhmsParsed.error}>
            <Input
              value={ampRefOhms}
              invalid={!refOhmsParsed.ok}
              onChange={(e) => setAmpRefOhms(e.target.value)}
              placeholder="4"
            />
          </Field>
        </div>

        {/* Mode-specific inputs */}
        {mode === 'parallel-equal' && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Each Cabinet Nominal Impedance (Ω)" error={cabParsed.error}>
              <Input value={cabinetOhms} invalid={!cabParsed.ok} onChange={(e) => setCabinetOhms(e.target.value)} />
            </Field>
            <Field label="Number of Parallel Cabinets (N)" error={countParsed.error}>
              <Input value={count} invalid={!countParsed.ok} onChange={(e) => setCount(e.target.value)} />
            </Field>
          </div>
        )}

        {(mode === 'series' || mode === 'parallel-custom') && (
          <div className="panel-inset p-4">
            <div className="mb-2 flex items-center justify-between">
              <span className="label-caps">Individual Speaker Impedances (Ω)</span>
              <Button
                size="xs"
                variant="secondary"
                icon={<Plus className="h-3.5 w-3.5" />}
                onClick={() => customLoads.length < 8 && setCustomLoads([...customLoads, '8'])}
              >
                Add Cabinet
              </Button>
            </div>
            <div className="grid gap-3 sm:grid-cols-4">
              {customLoads.map((val, idx) => (
                <Field key={idx} label={`Cab ${idx + 1} (Ω)`} error={customParsed[idx]?.error}>
                  <div className="flex gap-1.5">
                    <Input
                      value={val}
                      invalid={!customParsed[idx]?.ok}
                      onChange={(e) =>
                        setCustomLoads(customLoads.map((c, ci) => (ci === idx ? e.target.value : c)))
                      }
                    />
                    {customLoads.length > 2 && (
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => setCustomLoads(customLoads.filter((_, ci) => ci !== idx))}
                      >
                        <Trash2 className="h-4 w-4 text-danger" />
                      </Button>
                    )}
                  </div>
                </Field>
              ))}
            </div>
          </div>
        )}

        {mode === 'series-parallel' && (
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Parallel Branches (B ≥ 2)" error={branchParsed.error}>
              <Input value={branches} invalid={!branchParsed.ok} onChange={(e) => setBranches(e.target.value)} />
            </Field>
            <Field label="Series Cabinets per Branch (S ≥ 2)" error={seriesParsed.error}>
              <Input
                value={seriesPerBranch}
                invalid={!seriesParsed.ok}
                onChange={(e) => setSeriesPerBranch(e.target.value)}
              />
            </Field>
            <Field label="Each Cabinet Impedance (Ω)" error={cabParsed.error}>
              <Input value={cabinetOhms} invalid={!cabParsed.ok} onChange={(e) => setCabinetOhms(e.target.value)} />
            </Field>
          </div>
        )}

        {/* LCD Readouts */}
        <div className="grid gap-4 sm:grid-cols-3">
          <LcdReadout
            label="Total Nominal Impedance"
            value={evalRes ? fmtNum(evalRes.totalOhms, 2) : '—'}
            unit="Ω"
            invalid={!evalRes}
            tone={evalRes?.belowMinimum ? 'danger' : evalRes?.status === 'at-minimum' ? 'amber' : 'led'}
            sublabel={
              evalRes
                ? `${evalRes.totalCabinets} cabinets · Amp min ${fmtNum(evalRes.minAmpOhms, 1)} Ω`
                : errorMsg
            }
          />
          <LcdReadout
            label="Amplifier Safety Status"
            value={
              !evalRes
                ? '—'
                : evalRes.belowMinimum
                  ? 'UNSAFE LOAD'
                  : evalRes.status === 'at-minimum'
                    ? 'AT MIN LIMIT'
                    : 'SAFE LOAD'
            }
            invalid={!evalRes}
            tone={evalRes?.belowMinimum ? 'danger' : evalRes?.status === 'at-minimum' ? 'amber' : 'led'}
            sublabel={
              evalRes?.belowMinimum
                ? 'Below amp minimum! Risk of thermal/over-current trip!'
                : 'Within rated amplifier impedance floor'
            }
          />
          <LcdReadout
            label="Per-Cabinet Share"
            value={
              !evalRes
                ? '—'
                : evalRes.equalPowerSplit
                  ? `${fmtNum(evalRes.cabinetPowerSharesPct[0], 1)}% each`
                  : 'Unequal split'
            }
            invalid={!evalRes}
            tone="accent"
            sublabel={
              evalRes?.estimatedCabinetWatts
                ? `~${Math.round(evalRes.estimatedCabinetWatts[0])} W into Cab 1 (ideal linear estimate)`
                : 'Set amp watts above for power estimate'
            }
          />
        </div>

        {evalRes?.belowMinimum && (
          <div className="flex items-start gap-3 rounded-xl border border-danger/50 bg-danger/10 p-4 text-xs text-fg">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-danger" />
            <div>
              <p className="font-bold text-danger">
                DANGER: {fmtNum(evalRes.totalOhms, 2)} Ω is below your amplifier’s {fmtNum(evalRes.minAmpOhms, 1)} Ω minimum rating!
              </p>
              <p className="mt-1 text-muted">
                Driving too low an impedance draws excessive current, triggering amplifier protect-mute mid-show or permanently damaging output transistors. Split cabinets across two amplifier channels or switch to Series-Parallel wiring.
              </p>
            </div>
          </div>
        )}

        {evalRes && !evalRes.belowMinimum && (
          <div className="flex items-center gap-2 rounded-xl border border-led/30 bg-led/10 px-4 py-2.5 text-xs text-fg">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-led" />
            <span>
              <strong>Load Verified:</strong> {fmtNum(evalRes.totalOhms, 2)} Ω meets or exceeds the{' '}
              {fmtNum(evalRes.minAmpOhms, 1)} Ω amplifier minimum load.
            </span>
          </div>
        )}

        <FormulaStrip
          formula={
            mode === 'series'
              ? 'Z_total = Z₁ + Z₂ + … + Zₙ'
              : mode === 'parallel-equal'
                ? 'Z_total = Z_cabinet / N'
                : mode === 'parallel-custom'
                  ? 'Z_total = 1 / (1/Z₁ + 1/Z₂ + … + 1/Zₙ)'
                  : 'Z_total = (S × Z_cabinet) / B'
          }
          substituted={
            evalRes
              ? `${fmtNum(evalRes.totalOhms, 2)} Ω across ${evalRes.totalCabinets} cabinets`
              : undefined
          }
        />

        <EngineeringContext
          explanation="Passive loudspeakers wired via NL2/NL4 Speakon daisy-chain jacks are almost always wired in PARALLEL inside the speaker jack plate—meaning two 8 Ω wedges daisy-chained on one amp channel present a 4 Ω load, and three 8 Ω wedges drop to 2.67 Ω!"
          liveSoundTips={[
            'Most touring power amplifiers handle 4 Ω per channel effortlessly (8 Ω minimum in Bridged Mono!), while only flagship tour amps safely sustain 2 Ω sub loads all night.',
            'Avoid mixing 4 Ω and 8 Ω passive wedges in parallel on the same amplifier channel: the 4 Ω box draws TWICE the electrical wattage of the 8 Ω box!',
            'Use 12 AWG (2.5 mm² or 4 mm²) copper Speakon cable on low-impedance 4 Ω subwoofer runs to keep damping factor tight and cable power loss minimal.',
          ]}
        />
      </div>
    </Panel>
  );
}
