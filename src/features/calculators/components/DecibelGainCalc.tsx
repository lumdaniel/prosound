import { useState } from 'react';
import { ArrowLeftRight, Layers, Plus, Sliders, Trash2, Zap } from 'lucide-react';
import { Badge, Button, Field, Input, Panel, Select, Tabs } from '@/components/ui';
import {
  convertSignalLevel,
  dbToPowerRatio,
  dbToVoltageRatio,
  gainNeededDb,
  parseNumericInput,
  powerRatioToDb,
  sumIdenticalSourcesDb,
  sumIncoherentLevelsDb,
  voltageRatioToDb,
  type LevelUnit,
} from '@/lib/audio/calculators';
import { EngineeringContext, fmtNum, fmtSignedDb, FormulaStrip, LcdReadout } from './CalcShared';

const LEVEL_BENCHMARKS = [
  { label: 'Dynamic Mic', dbu: -50, color: '#38bdf8' },
  { label: 'Consumer (−10 dBV)', dbu: -7.78, color: '#a78bfa' },
  { label: '0 dBu (0.775 V)', dbu: 0, color: '#22c55e' },
  { label: '0 dBV (1.000 V)', dbu: 2.22, color: '#10b981' },
  { label: 'Pro Line (+4 dBu)', dbu: 4, color: '#f59e0b' },
  { label: 'M32 Max (+23 dBu)', dbu: 23, color: '#ef4444' },
];

export function DecibelGainCalc() {
  /* ---- 1. Voltage & Power Ratios ---- */
  const [ratioKind, setRatioKind] = useState<'voltage' | 'power'>('voltage');
  const [ratioDir, setRatioDir] = useState<'ratioToDb' | 'dbToRatio'>('ratioToDb');
  const [ratioInput, setRatioInput] = useState('2');
  const [dbInput, setDbInput] = useState('6');

  const ratioParsed = parseNumericInput(ratioInput, { label: 'Linear ratio', minExclusive: 0, max: 1e9 });
  const dbParsed = parseNumericInput(dbInput, { label: 'dB change', min: -200, max: 200 });

  const ratioActiveValid = ratioDir === 'ratioToDb' ? ratioParsed.ok : dbParsed.ok;
  let computedRatioDb = 0;
  let computedLinearRatio = 1;
  if (ratioActiveValid) {
    if (ratioDir === 'ratioToDb') {
      computedLinearRatio = ratioParsed.value;
      computedRatioDb =
        ratioKind === 'voltage' ? voltageRatioToDb(ratioParsed.value) : powerRatioToDb(ratioParsed.value);
    } else {
      computedRatioDb = dbParsed.value;
      computedLinearRatio =
        ratioKind === 'voltage' ? dbToVoltageRatio(dbParsed.value) : dbToPowerRatio(dbParsed.value);
    }
  }

  /* ---- 2. dBu / dBV / Volts conversion ---- */
  const [levelValue, setLevelValue] = useState('4');
  const [levelUnit, setLevelUnit] = useState<LevelUnit>('dBu');

  const levelParsed = parseNumericInput(
    levelValue,
    levelUnit === 'V'
      ? { label: 'Voltage (V RMS)', minExclusive: 0, max: 10000 }
      : { label: `Level (${levelUnit})`, min: -160, max: 120 },
  );
  const levelResult = levelParsed.ok ? convertSignalLevel(levelParsed.value, levelUnit) : null;

  /* ---- 3. Gain needed between two levels ---- */
  const [sourceLevel, setSourceLevel] = useState('-50');
  const [targetLevel, setTargetLevel] = useState('4');
  const srcParsed = parseNumericInput(sourceLevel, { label: 'Source level', min: -180, max: 120 });
  const tgtParsed = parseNumericInput(targetLevel, { label: 'Target level', min: -180, max: 120 });
  const gainValid = srcParsed.ok && tgtParsed.ok;
  const gainResult = gainValid ? gainNeededDb(srcParsed.value, tgtParsed.value) : null;

  /* ---- 4. Summing multiple sources ---- */
  const [sumMode, setSumMode] = useState<'identical' | 'arbitrary'>('identical');
  const [identicalLevel, setIdenticalLevel] = useState('90');
  const [identicalCount, setIdenticalCount] = useState('4');
  const [arbitrarySources, setArbitrarySources] = useState<string[]>(['90', '88', '85']);

  const idLevelParsed = parseNumericInput(identicalLevel, { label: 'Per-source level (dB)', min: -160, max: 180 });
  const idCountParsed = parseNumericInput(identicalCount, {
    label: 'Number of sources',
    integer: true,
    min: 1,
    max: 512,
  });
  const identicalValid = idLevelParsed.ok && idCountParsed.ok;
  const identicalIncoherent = identicalValid
    ? sumIdenticalSourcesDb(idLevelParsed.value, idCountParsed.value, 'incoherent')
    : null;
  const identicalCoherent = identicalValid
    ? sumIdenticalSourcesDb(idLevelParsed.value, idCountParsed.value, 'coherent')
    : null;

  const parsedArbitrary = arbitrarySources.map((s, idx) =>
    parseNumericInput(s, { label: `Source ${idx + 1} (dB)`, min: -160, max: 180 }),
  );
  const arbitraryValid = parsedArbitrary.length >= 1 && parsedArbitrary.every((p) => p.ok);
  const arbitraryTotal = arbitraryValid ? sumIncoherentLevelsDb(parsedArbitrary.map((p) => p.value)) : null;

  // Position on -60 .. +30 dBu scale for visual meter
  const scalePos = (dbu: number) => Math.max(0, Math.min(100, ((dbu + 60) / 90) * 100));

  return (
    <div className="space-y-6">
      <div className="grid gap-6 xl:grid-cols-2">
        {/* Panel A: Voltage & Power Ratio <-> dB */}
        <Panel
          screws
          accent="accent"
          icon={ArrowLeftRight}
          title="Voltage & Power Ratio ↔ dB"
          subtitle="Amplitude uses 20·log₁₀ (voltage/SPL); electrical/acoustic power uses 10·log₁₀"
        >
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Tabs
                layoutId="db-ratio-kind"
                value={ratioKind}
                onChange={setRatioKind}
                tabs={[
                  { value: 'voltage', label: 'Voltage / Amplitude (20·log₁₀)' },
                  { value: 'power', label: 'Power / Watts (10·log₁₀)' },
                ]}
              />
              <Button
                size="sm"
                variant="outline"
                icon={<ArrowLeftRight className="h-3.5 w-3.5" />}
                onClick={() => setRatioDir((d) => (d === 'ratioToDb' ? 'dbToRatio' : 'ratioToDb'))}
              >
                {ratioDir === 'ratioToDb' ? 'Ratio → dB' : 'dB → Ratio'}
              </Button>
            </div>

            {ratioDir === 'ratioToDb' ? (
              <Field
                label={ratioKind === 'voltage' ? 'Voltage / Pressure Ratio (V₂ / V₁)' : 'Power Ratio (P₂ / P₁)'}
                error={ratioParsed.error}
                hint="e.g. 2 = doubling, 0.5 = halving, 10 = ten-fold"
              >
                <div className="flex gap-2">
                  <Input
                    type="number"
                    step="any"
                    value={ratioInput}
                    invalid={!ratioParsed.ok}
                    onChange={(e) => setRatioInput(e.target.value)}
                    aria-label="Linear ratio"
                  />
                  <div className="flex shrink-0 gap-1">
                    {['0.5', '2', '4', '10'].map((preset) => (
                      <Button key={preset} size="sm" variant="secondary" onClick={() => setRatioInput(preset)}>
                        {preset}×
                      </Button>
                    ))}
                  </div>
                </div>
              </Field>
            ) : (
              <Field label="Level Change (dB)" error={dbParsed.error} hint="Positive = boost, negative = attenuation">
                <div className="flex gap-2">
                  <Input
                    type="number"
                    step="any"
                    value={dbInput}
                    invalid={!dbParsed.ok}
                    onChange={(e) => setDbInput(e.target.value)}
                    aria-label="Level change in dB"
                  />
                  <div className="flex shrink-0 gap-1">
                    {['-6', '+3', '+6', '+10', '+20'].map((preset) => (
                      <Button
                        key={preset}
                        size="sm"
                        variant="secondary"
                        onClick={() => setDbInput(preset.replace('+', ''))}
                      >
                        {preset}
                      </Button>
                    ))}
                  </div>
                </div>
              </Field>
            )}

            <div className="grid gap-3 sm:grid-cols-2">
              <LcdReadout
                label="Decibel Change"
                value={fmtSignedDb(computedRatioDb, 2)}
                unit="dB"
                tone="accent"
                invalid={!ratioActiveValid}
                sublabel={ratioKind === 'voltage' ? '20·log₁₀ amplitude law' : '10·log₁₀ power law'}
              />
              <LcdReadout
                label="Linear Ratio"
                value={`${fmtNum(computedLinearRatio, computedLinearRatio < 1 ? 4 : 3)}×`}
                unit={ratioKind === 'voltage' ? 'V₂/V₁' : 'P₂/P₁'}
                tone="amber"
                invalid={!ratioActiveValid}
                sublabel={
                  ratioActiveValid
                    ? `${fmtNum(computedLinearRatio * 100, 1)}% of reference`
                    : undefined
                }
              />
            </div>

            <FormulaStrip
              formula={
                ratioKind === 'voltage'
                  ? 'ΔL = 20 · log₁₀(V₂ / V₁)   ⇔   V₂ / V₁ = 10^(ΔL / 20)'
                  : 'ΔL = 10 · log₁₀(P₂ / P₁)   ⇔   P₂ / P₁ = 10^(ΔL / 10)'
              }
              substituted={
                ratioActiveValid
                  ? ratioDir === 'ratioToDb'
                    ? `${ratioKind === 'voltage' ? 20 : 10} · log₁₀(${fmtNum(computedLinearRatio, 3)}) = ${fmtSignedDb(computedRatioDb, 2)} dB`
                    : `10^(${fmtNum(computedRatioDb, 2)} / ${ratioKind === 'voltage' ? 20 : 10}) = ${fmtNum(computedLinearRatio, 4)}×`
                  : undefined
              }
            />
          </div>
        </Panel>

        {/* Panel B: dBu / dBV / Volts Converter */}
        <Panel
          screws
          accent="amber"
          icon={Zap}
          title="dBu ↔ dBV ↔ Volts Converter"
          subtitle="0 dBu = 0.7746 V RMS (1 mW @ 600 Ω) · 0 dBV = 1.000 V RMS"
        >
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-[1fr_140px]">
              <Field label={`Input Signal Level (${levelUnit})`} error={levelParsed.error}>
                <Input
                  type="number"
                  step="any"
                  value={levelValue}
                  invalid={!levelParsed.ok}
                  onChange={(e) => setLevelValue(e.target.value)}
                  aria-label="Signal level value"
                />
              </Field>
              <Field label="Unit">
                <Select
                  value={levelUnit}
                  onChange={(e) => {
                    const next = e.target.value as LevelUnit;
                    if (next === 'V' && Number(levelValue) <= 0) setLevelValue('1.228');
                    setLevelUnit(next);
                  }}
                  aria-label="Signal level unit"
                >
                  <option value="dBu">dBu (Pro)</option>
                  <option value="dBV">dBV (Consumer)</option>
                  <option value="V">Volts (RMS)</option>
                </Select>
              </Field>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {[
                { label: 'Mic (−50 dBu)', val: '-50', unit: 'dBu' as LevelUnit },
                { label: '−10 dBV Consumer', val: '-10', unit: 'dBV' as LevelUnit },
                { label: '0 dBu (0.775 V)', val: '0', unit: 'dBu' as LevelUnit },
                { label: '+4 dBu Pro Line', val: '4', unit: 'dBu' as LevelUnit },
                { label: 'M32 Clip (+23 dBu)', val: '23', unit: 'dBu' as LevelUnit },
              ].map((p) => (
                <Button
                  key={p.label}
                  size="xs"
                  variant="secondary"
                  onClick={() => {
                    setLevelUnit(p.unit);
                    setLevelValue(p.val);
                  }}
                >
                  {p.label}
                </Button>
              ))}
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <LcdReadout
                label="Pro Reference"
                value={levelResult ? fmtSignedDb(levelResult.dbu, 2) : '—'}
                unit="dBu"
                tone="accent"
                size="md"
                invalid={!levelParsed.ok}
              />
              <LcdReadout
                label="1V Reference"
                value={levelResult ? fmtSignedDb(levelResult.dbv, 2) : '—'}
                unit="dBV"
                tone="violet"
                size="md"
                invalid={!levelParsed.ok}
              />
              <LcdReadout
                label="RMS Voltage"
                value={
                  levelResult
                    ? levelResult.voltsRms < 0.01
                      ? `${fmtNum(levelResult.voltsRms * 1000, 2)}`
                      : fmtNum(levelResult.voltsRms, 4)
                    : '—'
                }
                unit={levelResult && levelResult.voltsRms < 0.01 ? 'mV' : 'V'}
                tone="amber"
                size="md"
                invalid={!levelParsed.ok}
                sublabel={
                  levelResult
                    ? `Peak: ${fmtNum(levelResult.voltsPeak, 3)} V · Vpp: ${fmtNum(levelResult.voltsPeakToPeak, 3)} V`
                    : undefined
                }
              />
            </div>

            {/* Hardware Signal Level Ruler SVG */}
            <div className="rounded-xl border border-line/70 bg-[#05080d] p-3">
              <div className="mb-1.5 flex items-center justify-between font-mono text-[10px] text-slate-400">
                <span>ANALOG LINE-LEVEL OPERATING SCALE (−60 to +30 dBu)</span>
                {levelResult && (
                  <span className="text-cyan-400">
                    Active: {fmtSignedDb(levelResult.dbu, 1)} dBu ({fmtNum(levelResult.voltsRms, 3)} Vrms)
                  </span>
                )}
              </div>
              <svg viewBox="0 0 500 58" className="w-full" role="img" aria-label="Analog audio dBu reference scale">
                <rect x="12" y="20" width="476" height="8" rx="4" fill="#1e293b" />
                <rect x="12" y="20" width="338" height="8" rx="4" fill="#0e7490" opacity="0.55" />
                <rect x="350" y="20" width="100" height="8" fill="#d97706" opacity="0.6" />
                <rect x="450" y="20" width="38" height="8" rx="2" fill="#dc2626" opacity="0.75" />
                {LEVEL_BENCHMARKS.map((b) => {
                  const x = 12 + (scalePos(b.dbu) / 100) * 476;
                  return (
                    <g key={b.label}>
                      <line x1={x} x2={x} y1={15} y2={33} stroke={b.color} strokeWidth={1.5} />
                      <text x={x} y={48} textAnchor="middle" fontSize="8" fill="#94a3b8" fontFamily="monospace">
                        {b.dbu > 0 ? `+${b.dbu}` : b.dbu}
                      </text>
                    </g>
                  );
                })}
                {levelResult && (
                  <g>
                    <circle
                      cx={12 + (scalePos(levelResult.dbu) / 100) * 476}
                      cy={24}
                      r={6}
                      fill="#22d3ee"
                      stroke="#ffffff"
                      strokeWidth={2}
                    />
                  </g>
                )}
              </svg>
            </div>

            <FormulaStrip
              formula="L_dBu = 20·log₁₀(V / 0.7746)   |   L_dBV = 20·log₁₀(V / 1.0)   |   dBu = dBV + 2.22 dB"
              substituted={
                levelResult
                  ? `${fmtNum(levelResult.voltsRms, 4)} V RMS = ${fmtSignedDb(levelResult.dbu, 2)} dBu = ${fmtSignedDb(levelResult.dbv, 2)} dBV`
                  : undefined
              }
            />
          </div>
        </Panel>

        {/* Panel C: Gain Needed Between Two Levels */}
        <Panel
          screws
          accent="led"
          icon={Sliders}
          title="Gain Needed Between Two Levels"
          subtitle="Preamp / makeup gain or pad attenuation required from source to target level"
        >
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Source Level (dB / dBu / dBFS)" error={srcParsed.error}>
                <Input
                  type="number"
                  step="any"
                  value={sourceLevel}
                  invalid={!srcParsed.ok}
                  onChange={(e) => setSourceLevel(e.target.value)}
                  aria-label="Source level in dB"
                />
              </Field>
              <Field label="Target Level (same dB reference)" error={tgtParsed.error}>
                <Input
                  type="number"
                  step="any"
                  value={targetLevel}
                  invalid={!tgtParsed.ok}
                  onChange={(e) => setTargetLevel(e.target.value)}
                  aria-label="Target level in dB"
                />
              </Field>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {[
                { label: 'Vocal Mic (−50 → +4 dBu)', s: '-50', t: '4' },
                { label: 'Hot Drum Mic (−22 → +4 dBu)', s: '-22', t: '4' },
                { label: 'Consumer → Pro (−7.78 → +4 dBu)', s: '-7.78', t: '4' },
                { label: 'Line Pad (+16 → +4 dBu)', s: '16', t: '4' },
              ].map((p) => (
                <Button
                  key={p.label}
                  size="xs"
                  variant="secondary"
                  onClick={() => {
                    setSourceLevel(p.s);
                    setTargetLevel(p.t);
                  }}
                >
                  {p.label}
                </Button>
              ))}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <LcdReadout
                label={gainResult && gainResult.gainDb < 0 ? 'Attenuation (Pad) Needed' : 'Gain Needed'}
                value={gainResult ? fmtSignedDb(gainResult.gainDb, 2) : '—'}
                unit="dB"
                tone={gainResult && gainResult.gainDb > 60 ? 'amber' : 'led'}
                invalid={!gainValid}
                sublabel={
                  gainResult
                    ? gainResult.gainDb > 60
                      ? 'Exceeds M32 +60 dB preamp range!'
                      : 'Within M32 −12 to +60 dB trim/preamp range'
                    : undefined
                }
              />
              <LcdReadout
                label="Voltage Amplification"
                value={
                  gainResult
                    ? `${fmtNum(gainResult.voltageMultiplier, gainResult.voltageMultiplier < 10 ? 3 : 1)}×`
                    : '—'
                }
                unit="V_out/V_in"
                tone="accent"
                invalid={!gainValid}
                sublabel={gainResult ? `Power ratio: ${fmtNum(gainResult.powerMultiplier, 2)}×` : undefined}
              />
            </div>

            <FormulaStrip
              formula="Gain (dB) = L_target − L_source   |   A_v = 10^(Gain / 20)"
              substituted={
                gainResult
                  ? `${fmtNum(tgtParsed.value, 2)} − (${fmtNum(srcParsed.value, 2)}) = ${fmtSignedDb(gainResult.gainDb, 2)} dB (${fmtNum(gainResult.voltageMultiplier, 2)}× voltage)`
                  : undefined
              }
            />
          </div>
        </Panel>

        {/* Panel D: Summing Levels of N Identical / Arbitrary Sources */}
        <Panel
          screws
          accent="violet"
          icon={Layers}
          title="Summing Multiple Audio Sources"
          subtitle="Combine N identical channels/boxes or arbitrary uncorrelated dB levels"
        >
          <div className="space-y-4">
            <Tabs
              layoutId="db-sum-tabs"
              value={sumMode}
              onChange={setSumMode}
              tabs={[
                { value: 'identical', label: 'N Identical Sources' },
                { value: 'arbitrary', label: 'Arbitrary Incoherent Levels' },
              ]}
            />

            {sumMode === 'identical' ? (
              <>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="Single Source Level (dB)" error={idLevelParsed.error}>
                    <Input
                      type="number"
                      step="any"
                      value={identicalLevel}
                      invalid={!idLevelParsed.ok}
                      onChange={(e) => setIdenticalLevel(e.target.value)}
                      aria-label="Single source level in dB"
                    />
                  </Field>
                  <Field label="Number of Identical Sources (N)" error={idCountParsed.error}>
                    <Input
                      type="number"
                      step="1"
                      min="1"
                      value={identicalCount}
                      invalid={!idCountParsed.ok}
                      onChange={(e) => setIdenticalCount(e.target.value)}
                      aria-label="Number of identical sources"
                    />
                  </Field>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <LcdReadout
                    label="Incoherent Sum (Typical Mix)"
                    value={identicalIncoherent ? fmtNum(identicalIncoherent.totalDb, 2) : '—'}
                    unit="dB"
                    tone="accent"
                    invalid={!identicalValid}
                    sublabel={
                      identicalIncoherent
                        ? `${fmtSignedDb(identicalIncoherent.addedDb, 2)} dB (+3 dB per doubling)`
                        : undefined
                    }
                  />
                  <LcdReadout
                    label="Coherent Sum (Phase-Locked)"
                    value={identicalCoherent ? fmtNum(identicalCoherent.totalDb, 2) : '—'}
                    unit="dB"
                    tone="violet"
                    invalid={!identicalValid}
                    sublabel={
                      identicalCoherent
                        ? `${fmtSignedDb(identicalCoherent.addedDb, 2)} dB (+6 dB per doubling)`
                        : undefined
                    }
                  />
                </div>

                <FormulaStrip
                  formula="L_incoherent = L + 10·log₁₀(N)   |   L_coherent = L + 20·log₁₀(N)"
                  substituted={
                    identicalIncoherent
                      ? `${fmtNum(idLevelParsed.value, 1)} + 10·log₁₀(${idCountParsed.value}) = ${fmtNum(identicalIncoherent.totalDb, 2)} dB`
                      : undefined
                  }
                />
              </>
            ) : (
              <>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="label-caps">Source Levels (dB) — {arbitrarySources.length} active</span>
                    <Button
                      size="xs"
                      variant="outline"
                      icon={<Plus className="h-3.5 w-3.5" />}
                      disabled={arbitrarySources.length >= 12}
                      onClick={() => setArbitrarySources((prev) => [...prev, '85'])}
                    >
                      Add Source
                    </Button>
                  </div>
                  <div className="grid gap-2 sm:grid-cols-3">
                    {arbitrarySources.map((val, idx) => {
                      const p = parsedArbitrary[idx];
                      return (
                        <Field key={idx} label={`Source ${idx + 1}`} error={p.error}>
                          <div className="flex gap-1">
                            <Input
                              type="number"
                              step="any"
                              value={val}
                              invalid={!p.ok}
                              onChange={(e) =>
                                setArbitrarySources((prev) =>
                                  prev.map((item, i) => (i === idx ? e.target.value : item)),
                                )
                              }
                              aria-label={`Source ${idx + 1} level in dB`}
                            />
                            {arbitrarySources.length > 2 && (
                              <Button
                                size="icon"
                                variant="ghost"
                                aria-label={`Remove source ${idx + 1}`}
                                onClick={() => setArbitrarySources((prev) => prev.filter((_, i) => i !== idx))}
                              >
                                <Trash2 className="h-3.5 w-3.5 text-subtle" />
                              </Button>
                            )}
                          </div>
                        </Field>
                      );
                    })}
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <LcdReadout
                    label="Combined Incoherent Level"
                    value={arbitraryTotal !== null ? fmtNum(arbitraryTotal, 2) : '—'}
                    unit="dB"
                    tone="accent"
                    invalid={!arbitraryValid}
                    sublabel={
                      arbitraryTotal !== null
                        ? `${fmtSignedDb(arbitraryTotal - Math.max(...parsedArbitrary.map((p) => p.value)), 2)} dB above loudest source`
                        : undefined
                    }
                  />
                  <div className="panel-inset flex flex-col justify-center gap-1.5 p-3.5 text-xs text-muted">
                    <div className="flex items-center gap-2">
                      <Badge tone="violet">Rule of Thumb</Badge>
                      <span className="font-semibold text-fg">Dominant Source Masking</span>
                    </div>
                    <p>
                      A source <strong>10 dB quieter</strong> than the loudest channel adds only{' '}
                      <strong>+0.41 dB</strong> to the bus meter. Two equal sources add <strong>+3.01 dB</strong>.
                    </p>
                  </div>
                </div>

                <FormulaStrip
                  formula="L_total = 10 · log₁₀( Σ 10^(Lᵢ / 10) )"
                  substituted={
                    arbitraryTotal !== null
                      ? `10 · log₁₀(${parsedArbitrary.map((p) => `10^(${fmtNum(p.value, 1)}/10)`).join(' + ')}) = ${fmtNum(arbitraryTotal, 2)} dB`
                      : undefined
                  }
                />
              </>
            )}
          </div>
        </Panel>
      </div>

      <EngineeringContext
        explanation={
          <p>
            Decibels express ratios logarithmically to match human loudness perception.{' '}
            <strong>Voltage, sound pressure (SPL), and digital dBFS</strong> follow the{' '}
            <code>20·log₁₀</code> rule (+6 dB = 2× amplitude), whereas{' '}
            <strong>electrical watts and acoustic intensity</strong> follow <code>10·log₁₀</code> (+3 dB = 2×
            power). Because <code>P = V² / R</code>, doubling voltage quadruples power (+6 dB in both!).
          </p>
        }
        liveSoundTips={[
          'On the Midas M32, −18 dBFS corresponds roughly to +4 dBu nominal analog line level, leaving 18 dB of clean digital headroom before 0 dBFS clip (+22/+23 dBu).',
          'Connecting consumer gear (−10 dBV ≈ −7.8 dBu) into a pro +4 dBu input loses ~11.8 dB — use a DI or trim gain appropriately.',
          'Every time you double the number of open vocal mics on stage (e.g. 2 → 4 → 8 choir mics), ambient noise and feedback risk rise by +3 dB (losing 3 dB of gain-before-feedback per doubling).',
        ]}
      />
    </div>
  );
}
