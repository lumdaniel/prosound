import { useMemo, useState } from 'react';
import { Volume2 } from 'lucide-react';
import { Field, Input, Panel, Select } from '@/components/ui';
import {
  calculateSystemSpl,
  parseNumericInput,
  splAtDistance,
  type BoxCouplingMode,
} from '@/lib/audio/calculators';
import { EngineeringContext, fmtNum, fmtSignedDb, FormulaStrip, LcdReadout } from './CalcShared';

export function SplCalc() {
  const [sensInput, setSensInput] = useState('99');
  const [wattsInput, setWattsInput] = useState('1000');
  const [distInput, setDistInput] = useState('20');
  const [unit, setUnit] = useState<'m' | 'ft'>('m');
  const [boxesInput, setBoxesInput] = useState('2');
  const [coupling, setCoupling] = useState<BoxCouplingMode>('incoherent');
  const [targetInput, setTargetInput] = useState('98');

  const sensP = parseNumericInput(sensInput, { label: 'Sensitivity (dB @ 1W/1m)', min: 60, max: 130 });
  const wattsP = parseNumericInput(wattsInput, { label: 'Power per box (W)', minExclusive: 0, max: 50000 });
  const distP = parseNumericInput(distInput, { label: `Throw distance (${unit})`, minExclusive: 0, max: 2000 });
  const boxesP = parseNumericInput(boxesInput, { label: 'Cabinet count', min: 1, max: 32, integer: true });
  const targetP = parseNumericInput(targetInput, { label: 'Target FOH SPL (dB)', min: 50, max: 130 });

  const result = useMemo(() => {
    if (!sensP.ok || !wattsP.ok || !distP.ok || !boxesP.ok || !targetP.ok) return null;
    try {
      return calculateSystemSpl({
        sensitivityDb: sensP.value,
        powerWatts: wattsP.value,
        distance: distP.value,
        unit,
        boxes: boxesP.value,
        coupling,
        targetSplDb: targetP.value,
      });
    } catch {
      return null;
    }
  }, [sensP, wattsP, distP, unit, boxesP, coupling, targetP]);

  // Distance falloff curve from 1 m to 50 m
  const falloffCurve = useMemo(() => {
    if (!result) return [];
    const maxD = Math.max(40, result.distanceM * 1.4);
    const pts: { d: number; spl: number }[] = [];
    for (let i = 0; i <= 40; i++) {
      const d = 1 + (i / 40) * (maxD - 1);
      pts.push({ d, spl: splAtDistance(result.totalSplAt1mDb, 1, d).splAtD2 });
    }
    return pts;
  }, [result]);

  return (
    <Panel
      title="SPL, Inverse-Square Throw & FOH Headroom Calculator"
      subtitle="Estimate listener SPL from 1W/1m sensitivity, amplifier power, throw distance, multi-box coupling and crest-factor headroom"
      icon={Volume2}
      accent="accent"
      screws
    >
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Field label="Sensitivity (dB SPL @ 1 W / 1 m)" error={sensP.error}>
            <Input value={sensInput} invalid={!sensP.ok} onChange={(e) => setSensInput(e.target.value)} />
          </Field>
          <Field label="Power per Cabinet (Watts)" error={wattsP.error}>
            <Input value={wattsInput} invalid={!wattsP.ok} onChange={(e) => setWattsInput(e.target.value)} />
          </Field>
          <Field label="Throw Distance to FOH" error={distP.error}>
            <div className="flex gap-2">
              <Input value={distInput} invalid={!distP.ok} onChange={(e) => setDistInput(e.target.value)} />
              <Select value={unit} onChange={(e) => setUnit(e.target.value as 'm' | 'ft')} className="w-24">
                <option value="m">m</option>
                <option value="ft">ft</option>
              </Select>
            </div>
          </Field>
          <Field label="Number of Cabinets" error={boxesP.error}>
            <Input value={boxesInput} invalid={!boxesP.ok} onChange={(e) => setBoxesInput(e.target.value)} />
          </Field>
          <Field label="Multi-Box Acoustic Summation">
            <Select value={coupling} onChange={(e) => setCoupling(e.target.value as BoxCouplingMode)}>
              <option value="incoherent">Incoherent L/R Tops (+3 dB per doubling)</option>
              <option value="coherent">Coherent Coupled Subs (+6 dB per doubling)</option>
            </Select>
          </Field>
          <Field label="Target Average Show SPL (dB)" error={targetP.error}>
            <Input value={targetInput} invalid={!targetP.ok} onChange={(e) => setTargetInput(e.target.value)} />
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <LcdReadout
            label="Estimated Max SPL @ FOH"
            value={result ? fmtNum(result.totalSplAtDistanceDb, 1) : '—'}
            unit="dB SPL"
            invalid={!result}
            tone="accent"
            sublabel={
              result
                ? `1 m Peak: ${fmtNum(result.totalSplAt1mDb, 1)} dB · Loss: ${fmtSignedDb(-result.distanceLossDb, 1)} dB`
                : undefined
            }
          />
          <LcdReadout
            label="Power & Coupling Gain"
            value={result ? fmtSignedDb(result.powerGainDb + result.appliedCouplingGainDb, 1) : '—'}
            unit="dB"
            invalid={!result}
            tone="amber"
            sublabel={
              result
                ? `+${fmtNum(result.powerGainDb, 1)} dB watts · +${fmtNum(result.appliedCouplingGainDb, 1)} dB boxes`
                : undefined
            }
          />
          <LcdReadout
            label="Transient Headroom vs Target"
            value={result && result.headroomDb !== null ? fmtSignedDb(result.headroomDb, 1) : '—'}
            unit="dB"
            invalid={!result}
            tone={
              !result || result.headroomDb === null
                ? 'accent'
                : result.headroomDb >= 10
                  ? 'led'
                  : result.headroomDb >= 4
                    ? 'amber'
                    : 'danger'
            }
            sublabel={
              result && result.headroomDb !== null
                ? result.headroomDb >= 10
                  ? 'Healthy ≥10 dB crest-factor headroom'
                  : result.headroomDb >= 0
                    ? 'Tight headroom — limiters may engage on peaks'
                    : 'Rig under-powered for target SPL at this throw!'
                : undefined
            }
          />
        </div>

        {/* Inverse-Square Falloff SVG */}
        {result && falloffCurve.length > 0 && (
          <div className="rounded-xl border border-line/70 bg-[#04070d] p-4">
            <div className="mb-1.5 flex justify-between font-mono text-xs text-slate-400">
              <span>INVERSE-SQUARE DISTANCE FALLOFF (−6 dB per doubling of throw distance)</span>
              <span className="text-accent">
                @ {fmtNum(result.distanceM, 1)} m = {fmtNum(result.totalSplAtDistanceDb, 1)} dB SPL
              </span>
            </div>
            <svg viewBox="0 0 700 150" className="w-full" role="img" aria-label="SPL distance falloff graph">
              <path
                d={falloffCurve
                  .map((p, i) => {
                    const x = 30 + (i / (falloffCurve.length - 1)) * 650;
                    const y = 130 - ((Math.max(70, Math.min(140, p.spl)) - 70) / 70) * 110;
                    return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
                  })
                  .join(' ')}
                fill="none"
                stroke="#22d3ee"
                strokeWidth={2.5}
              />
              {(() => {
                const maxD = falloffCurve[falloffCurve.length - 1].d;
                const mx = 30 + ((result.distanceM - 1) / (maxD - 1)) * 650;
                const my = 130 - ((Math.max(70, Math.min(140, result.totalSplAtDistanceDb)) - 70) / 70) * 110;
                return <circle cx={mx} cy={my} r={5} fill="#f59e0b" stroke="#fff" strokeWidth={2} />;
              })()}
            </svg>
          </div>
        )}

        <FormulaStrip
          formula="SPL(d) = Sens(1W/1m) + 10·log₁₀(Watts) − 20·log₁₀(d_m) + CouplingGain"
          substituted={
            result
              ? `${fmtNum(result.sensitivityDb, 1)} + ${fmtNum(result.powerGainDb, 1)} − ${fmtNum(result.distanceLossDb, 1)} + ${fmtNum(result.appliedCouplingGainDb, 1)} = ${fmtNum(result.totalSplAtDistanceDb, 1)} dB SPL`
              : undefined
          }
        />

        <EngineeringContext
          explanation="Point-source speakers lose 6 dB of SPL every time listener distance doubles (inverse-square law), while cylindrical line-array wavefronts lose closer to 3 dB per doubling in the near field before transitioning to 6 dB in the far field. Live music carries a 12–18 dB crest factor (peak-to-average ratio), so aiming for 96 dB LAeq average FOH loudness requires at least 108–112 dB of clean peak rig capability at FOH."
          liveSoundTips={[
            'Doubling amplifier wattage adds only +3 dB; getting +10 dB ("twice as loud") takes 10× the amplifier power—adding more coupled speaker cabinets or delay fills is far safer than thermal power-compression!',
            'Coherent coupling (+6 dB for 2 boxes) applies only where wavelengths are large compared to driver spacing (e.g. centre-clustered subwoofers below 100 Hz); L/R full-range tops sum incoherently (+3 dB).',
            'General occupational exposure reference (informational only, not medical advice): NIOSH recommends ≤ 85 dBA time-weighted average over 8 hours, halving safe exposure time for every +3 dB increase (e.g. ~15 minutes unattenuated at 100 dBA). Wear musician earplugs when mixing high-SPL shows.',
          ]}
        />
      </div>
    </Panel>
  );
}
