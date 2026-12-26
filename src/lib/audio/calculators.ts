/**
 * ProSound Audio Engineering Calculators – pure mathematical functions.
 *
 * Every function validates its numerical domain and throws a descriptive
 * `RangeError` rather than ever returning `NaN` or `±Infinity`.
 * UI form helpers (`parseNumericInput`) are also provided to surface inline
 * per-field validation errors before invoking the pure maths.
 */

export const DBU_REF_VOLTS = Math.sqrt(0.6); // ~0.77459667 V (1 mW into 600 Ω)
export const DBV_REF_VOLTS = 1.0; // 1.000 V RMS
export const DBV_TO_DBU_OFFSET = 20 * Math.log10(DBV_REF_VOLTS / DBU_REF_VOLTS); // +2.2184875 dB
export const METERS_PER_FOOT = 0.3048;
export const FEET_PER_METER = 1 / METERS_PER_FOOT;
export const DEFAULT_SAMPLE_RATE = 48_000;
export const MIN_TEMP_C = -60;
export const MAX_TEMP_C = 100;

/* ------------------------------------------------------------------ */
/* Domain & form validation helpers                                    */
/* ------------------------------------------------------------------ */

function assertFinite(value: number, name: string): void {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new RangeError(`${name} must be a finite number`);
  }
}

function assertPositive(value: number, name: string): void {
  assertFinite(value, name);
  if (value <= 0) {
    throw new RangeError(`${name} must be greater than zero`);
  }
}

function assertNonNegative(value: number, name: string): void {
  assertFinite(value, name);
  if (value < 0) {
    throw new RangeError(`${name} cannot be negative`);
  }
}

function assertPositiveInt(value: number, name: string, min = 1): void {
  assertFinite(value, name);
  if (!Number.isInteger(value) || value < min) {
    throw new RangeError(`${name} must be a whole number ≥ ${min}`);
  }
}

function assertFiniteOutput(value: number, label = 'Result'): number {
  if (!Number.isFinite(value)) {
    throw new RangeError(`${label} is out of calculable range`);
  }
  return value;
}

export interface ParsedNumber {
  ok: boolean;
  value: number;
  error?: string;
}

/**
 * Safely parse a text input from a calculator field with clear inline errors
 * so `NaN` or `Infinity` can never reach calculations or readouts.
 */
export function parseNumericInput(
  raw: string,
  opts: {
    label: string;
    min?: number;
    minExclusive?: number;
    max?: number;
    integer?: boolean;
  },
): ParsedNumber {
  const trimmed = raw.trim();
  if (trimmed === '') {
    return { ok: false, value: 0, error: `${opts.label} is required` };
  }
  const num = Number(trimmed);
  if (!Number.isFinite(num)) {
    return { ok: false, value: 0, error: `${opts.label} must be a valid number` };
  }
  if (opts.integer && !Number.isInteger(num)) {
    return { ok: false, value: 0, error: `${opts.label} must be a whole number` };
  }
  if (opts.minExclusive !== undefined && num <= opts.minExclusive) {
    return {
      ok: false,
      value: 0,
      error:
        opts.minExclusive === 0
          ? `${opts.label} must be greater than 0`
          : `${opts.label} must be greater than ${opts.minExclusive}`,
    };
  }
  if (opts.min !== undefined && num < opts.min) {
    return {
      ok: false,
      value: 0,
      error: opts.min === 0 ? `${opts.label} cannot be negative` : `${opts.label} must be at least ${opts.min}`,
    };
  }
  if (opts.max !== undefined && num > opts.max) {
    return { ok: false, value: 0, error: `${opts.label} must be ${opts.max} or less` };
  }
  return { ok: true, value: num };
}

/* ------------------------------------------------------------------ */
/* 1. Decibels & Gain                                                  */
/* ------------------------------------------------------------------ */

/** Convert a linear voltage / amplitude / pressure ratio (V2 / V1 > 0) to dB: 20·log10(ratio). */
export function voltageRatioToDb(ratio: number): number {
  assertPositive(ratio, 'Voltage ratio');
  return assertFiniteOutput(20 * Math.log10(ratio), 'dB value');
}

/** Convert dB change to a linear voltage / amplitude ratio: 10^(dB / 20). */
export function dbToVoltageRatio(db: number): number {
  assertFinite(db, 'dB value');
  if (Math.abs(db) > 2000) throw new RangeError('dB value is out of range');
  const r = Math.pow(10, db / 20);
  if (!Number.isFinite(r) || r <= 0) throw new RangeError('Voltage ratio is out of range');
  return r;
}

/** Convert a linear power ratio (P2 / P1 > 0) to dB: 10·log10(ratio). */
export function powerRatioToDb(ratio: number): number {
  assertPositive(ratio, 'Power ratio');
  return assertFiniteOutput(10 * Math.log10(ratio), 'dB value');
}

/** Convert dB change to a linear power ratio: 10^(dB / 10). */
export function dbToPowerRatio(db: number): number {
  assertFinite(db, 'dB value');
  if (Math.abs(db) > 1000) throw new RangeError('dB value is out of range');
  const r = Math.pow(10, db / 10);
  if (!Number.isFinite(r) || r <= 0) throw new RangeError('Power ratio is out of range');
  return r;
}

/** RMS volts to dBu (ref 0.7746 V = √0.6 V). */
export function voltsToDbu(voltsRms: number): number {
  assertPositive(voltsRms, 'Voltage (V RMS)');
  return assertFiniteOutput(20 * Math.log10(voltsRms / DBU_REF_VOLTS), 'dBu');
}

/** dBu to RMS volts. */
export function dbuToVolts(dbu: number): number {
  assertFinite(dbu, 'dBu');
  if (Math.abs(dbu) > 2000) throw new RangeError('dBu is out of range');
  const v = DBU_REF_VOLTS * Math.pow(10, dbu / 20);
  if (!Number.isFinite(v) || v <= 0) throw new RangeError('Voltage is out of range');
  return v;
}

/** RMS volts to dBV (ref 1.0 V). */
export function voltsToDbv(voltsRms: number): number {
  assertPositive(voltsRms, 'Voltage (V RMS)');
  return assertFiniteOutput(20 * Math.log10(voltsRms / DBV_REF_VOLTS), 'dBV');
}

/** dBV to RMS volts. */
export function dbvToVolts(dbv: number): number {
  assertFinite(dbv, 'dBV');
  if (Math.abs(dbv) > 2000) throw new RangeError('dBV is out of range');
  const v = DBV_REF_VOLTS * Math.pow(10, dbv / 20);
  if (!Number.isFinite(v) || v <= 0) throw new RangeError('Voltage is out of range');
  return v;
}

/** dBu to dBV (0 dBu ≈ −2.22 dBV). */
export function dbuToDbv(dbu: number): number {
  assertFinite(dbu, 'dBu');
  return assertFiniteOutput(dbu - DBV_TO_DBU_OFFSET, 'dBV');
}

/** dBV to dBu (0 dBV ≈ +2.22 dBu). */
export function dbvToDbu(dbv: number): number {
  assertFinite(dbv, 'dBV');
  return assertFiniteOutput(dbv + DBV_TO_DBU_OFFSET, 'dBu');
}

export type LevelUnit = 'dBu' | 'dBV' | 'V';

export interface LevelConversionResult {
  dbu: number;
  dbv: number;
  voltsRms: number;
  voltsPeak: number;
  voltsPeakToPeak: number;
}

/** Convert between dBu, dBV, and Volts (RMS + sine peak / peak-to-peak). */
export function convertSignalLevel(value: number, unit: LevelUnit): LevelConversionResult {
  let voltsRms: number;
  let dbu: number;
  let dbv: number;
  if (unit === 'V') {
    assertPositive(value, 'Voltage (V RMS)');
    voltsRms = value;
    dbu = voltsToDbu(voltsRms);
    dbv = voltsToDbv(voltsRms);
  } else if (unit === 'dBu') {
    dbu = value;
    voltsRms = dbuToVolts(dbu);
    dbv = dbuToDbv(dbu);
  } else {
    dbv = value;
    voltsRms = dbvToVolts(dbv);
    dbu = dbvToDbu(dbv);
  }
  const voltsPeak = assertFiniteOutput(voltsRms * Math.SQRT2, 'Peak voltage');
  const voltsPeakToPeak = assertFiniteOutput(voltsPeak * 2, 'Peak-to-peak voltage');
  return { dbu, dbv, voltsRms, voltsPeak, voltsPeakToPeak };
}

/**
 * Combined level of N identical sources at `levelDb`.
 * - Incoherent (uncorrelated signals): L + 10·log10(N) (+3.01 dB per doubling)
 * - Coherent (phase-aligned identical signals): L + 20·log10(N) (+6.02 dB per doubling)
 */
export function sumIdenticalSourcesDb(
  levelDb: number,
  count: number,
  mode: 'incoherent' | 'coherent' = 'incoherent',
): { totalDb: number; addedDb: number } {
  assertFinite(levelDb, 'Source level (dB)');
  assertPositiveInt(count, 'Number of sources', 1);
  const factor = mode === 'coherent' ? 20 : 10;
  const addedDb = factor * Math.log10(count);
  const totalDb = assertFiniteOutput(levelDb + addedDb, 'Combined level');
  return { totalDb, addedDb };
}

/**
 * Combined level of arbitrary incoherent (uncorrelated) sources in dB:
 * L_total = 10·log10( Σ 10^(L_i / 10) ), computed via log-sum-exp for stability.
 */
export function sumIncoherentLevelsDb(levelsDb: number[]): number {
  if (!Array.isArray(levelsDb) || levelsDb.length === 0) {
    throw new RangeError('At least one source level is required');
  }
  let max = -Infinity;
  for (let i = 0; i < levelsDb.length; i++) {
    assertFinite(levelsDb[i], `Source ${i + 1} level`);
    if (levelsDb[i] > max) max = levelsDb[i];
  }
  let sum = 0;
  for (const level of levelsDb) {
    sum += Math.pow(10, (level - max) / 10);
  }
  return assertFiniteOutput(max + 10 * Math.log10(sum), 'Combined level');
}

/** Gain (or attenuation) needed to bring `sourceDb` to `targetDb`. */
export function gainNeededDb(
  sourceDb: number,
  targetDb: number,
): { gainDb: number; voltageMultiplier: number; powerMultiplier: number } {
  assertFinite(sourceDb, 'Source level');
  assertFinite(targetDb, 'Target level');
  const gainDb = assertFiniteOutput(targetDb - sourceDb, 'Gain (dB)');
  return {
    gainDb,
    voltageMultiplier: dbToVoltageRatio(gainDb),
    powerMultiplier: dbToPowerRatio(gainDb),
  };
}

/* ------------------------------------------------------------------ */
/* 2. Frequency ↔ Wavelength & Speed of Sound                          */
/* ------------------------------------------------------------------ */

export const metersToFeet = (meters: number): number => {
  assertFinite(meters, 'Meters');
  return meters * FEET_PER_METER;
};

export const feetToMeters = (feet: number): number => {
  assertFinite(feet, 'Feet');
  return feet * METERS_PER_FOOT;
};

export const celsiusToFahrenheit = (tempC: number): number => {
  assertFinite(tempC, 'Temperature (°C)');
  return (tempC * 9) / 5 + 32;
};

export const fahrenheitToCelsius = (tempF: number): number => {
  assertFinite(tempF, 'Temperature (°F)');
  return ((tempF - 32) * 5) / 9;
};

export interface SpeedOfSoundResult {
  mPerSec: number;
  ftPerSec: number;
  tempC: number;
  tempF: number;
}

/**
 * Speed of sound in dry air as a function of temperature:
 * c ≈ 331.3 + 0.606 · T(°C) m/s.
 */
export function speedOfSound(tempC = 20): SpeedOfSoundResult {
  assertFinite(tempC, 'Temperature (°C)');
  if (tempC < MIN_TEMP_C || tempC > MAX_TEMP_C) {
    throw new RangeError(`Temperature must be between ${MIN_TEMP_C} °C and ${MAX_TEMP_C} °C`);
  }
  const mPerSec = 331.3 + 0.606 * tempC;
  if (mPerSec <= 0) throw new RangeError('Calculated speed of sound must be positive');
  return {
    mPerSec,
    ftPerSec: mPerSec * FEET_PER_METER,
    tempC,
    tempF: celsiusToFahrenheit(tempC),
  };
}

export interface WavelengthResult {
  freqHz: number;
  periodMs: number;
  speedMps: number;
  speedFtps: number;
  tempC: number;
  wavelengthM: number;
  wavelengthFt: number;
  halfWavelengthM: number;
  halfWavelengthFt: number;
  quarterWavelengthM: number;
  quarterWavelengthFt: number;
}

/** Compute wavelength (full, 1/2, 1/4) and period from frequency (Hz) and temperature (°C). */
export function frequencyToWavelength(freqHz: number, tempC = 20): WavelengthResult {
  assertPositive(freqHz, 'Frequency (Hz)');
  const spd = speedOfSound(tempC);
  const wavelengthM = assertFiniteOutput(spd.mPerSec / freqHz, 'Wavelength (m)');
  const wavelengthFt = wavelengthM * FEET_PER_METER;
  const periodMs = assertFiniteOutput(1000 / freqHz, 'Period (ms)');
  return {
    freqHz,
    periodMs,
    speedMps: spd.mPerSec,
    speedFtps: spd.ftPerSec,
    tempC,
    wavelengthM,
    wavelengthFt,
    halfWavelengthM: wavelengthM / 2,
    halfWavelengthFt: wavelengthFt / 2,
    quarterWavelengthM: wavelengthM / 4,
    quarterWavelengthFt: wavelengthFt / 4,
  };
}

/** Compute frequency (Hz), period, and sub-wavelengths from wavelength (m or ft) and temperature (°C). */
export function wavelengthToFrequency(
  wavelength: number,
  tempC = 20,
  unit: 'm' | 'ft' = 'm',
): WavelengthResult {
  assertPositive(wavelength, `Wavelength (${unit})`);
  const wavelengthM = unit === 'ft' ? feetToMeters(wavelength) : wavelength;
  const spd = speedOfSound(tempC);
  const freqHz = assertFiniteOutput(spd.mPerSec / wavelengthM, 'Frequency (Hz)');
  return frequencyToWavelength(freqHz, tempC);
}

/**
 * First quarter-wave Speaker Boundary Interference Response (SBIR) cancellation notch frequency
 * when a speaker/subwoofer acoustic centre is `wallDistanceM` from a rigid boundary: f = c / (4·d).
 */
export function boundaryCancellationFreq(wallDistanceM: number, tempC = 20): number {
  assertPositive(wallDistanceM, 'Boundary distance (m)');
  const spd = speedOfSound(tempC);
  return assertFiniteOutput(spd.mPerSec / (4 * wallDistanceM), 'Cancellation frequency');
}

/* ------------------------------------------------------------------ */
/* 3. Delay Time from Distance                                         */
/* ------------------------------------------------------------------ */

export interface DelayOptions {
  distance: number;
  unit?: 'm' | 'ft';
  tempC?: number;
  /** Optional Haas / precedence offset in ms (typically 0, or 5–15 ms for delay speakers). */
  haasOffsetMs?: number;
  sampleRate?: number;
}

export interface DelayResult {
  distanceM: number;
  distanceFt: number;
  tempC: number;
  speedMps: number;
  speedFtps: number;
  acousticDelayMs: number;
  haasOffsetMs: number;
  totalDelayMs: number;
  sampleRate: number;
  acousticSamples: number;
  totalSamples: number;
  samplesAt48k: number;
  samplesAt96k: number;
  effectiveDistanceM: number;
  effectiveDistanceFt: number;
}

/**
 * Calculate acoustic delay time (t = d / c × 1000 ms), optional Haas precedence
 * offset, equivalent distance, and sample counts (48 kHz M32 native + custom rate).
 */
export function delayFromDistance({
  distance,
  unit = 'm',
  tempC = 20,
  haasOffsetMs = 0,
  sampleRate = DEFAULT_SAMPLE_RATE,
}: DelayOptions): DelayResult {
  assertPositive(distance, `Distance (${unit})`);
  assertNonNegative(haasOffsetMs, 'Haas offset (ms)');
  assertPositive(sampleRate, 'Sample rate (Hz)');
  const spd = speedOfSound(tempC);
  const distanceM = unit === 'ft' ? feetToMeters(distance) : distance;
  const distanceFt = unit === 'ft' ? distance : metersToFeet(distance);
  const acousticDelayMs = assertFiniteOutput((distanceM / spd.mPerSec) * 1000, 'Acoustic delay (ms)');
  const totalDelayMs = assertFiniteOutput(acousticDelayMs + haasOffsetMs, 'Total delay (ms)');

  const acousticSamples = Math.round((acousticDelayMs / 1000) * sampleRate);
  const totalSamples = Math.round((totalDelayMs / 1000) * sampleRate);
  const samplesAt48k = Math.round((totalDelayMs / 1000) * 48_000);
  const samplesAt96k = Math.round((totalDelayMs / 1000) * 96_000);

  const effectiveDistanceM = (totalDelayMs / 1000) * spd.mPerSec;
  const effectiveDistanceFt = metersToFeet(effectiveDistanceM);

  return {
    distanceM,
    distanceFt,
    tempC,
    speedMps: spd.mPerSec,
    speedFtps: spd.ftPerSec,
    acousticDelayMs,
    haasOffsetMs,
    totalDelayMs,
    sampleRate,
    acousticSamples,
    totalSamples,
    samplesAt48k,
    samplesAt96k,
    effectiveDistanceM,
    effectiveDistanceFt,
  };
}

/* ------------------------------------------------------------------ */
/* 4. Speaker Impedance                                                */
/* ------------------------------------------------------------------ */

export type WiringMode = 'series' | 'parallel-equal' | 'parallel-custom' | 'series-parallel';

/** Total impedance of cabinets wired in series: Z_total = Z1 + Z2 + … + Zn. */
export function seriesImpedance(loadsOhms: number[]): number {
  if (!Array.isArray(loadsOhms) || loadsOhms.length === 0) {
    throw new RangeError('At least one speaker load is required');
  }
  let sum = 0;
  for (let i = 0; i < loadsOhms.length; i++) {
    assertPositive(loadsOhms[i], `Speaker ${i + 1} impedance (Ω)`);
    sum += loadsOhms[i];
  }
  return assertFiniteOutput(sum, 'Total series impedance');
}

/** Total impedance of arbitrary cabinets wired in parallel: Z_total = 1 / Σ(1 / Zi). */
export function parallelImpedance(loadsOhms: number[]): number {
  if (!Array.isArray(loadsOhms) || loadsOhms.length === 0) {
    throw new RangeError('At least one speaker load is required');
  }
  let conductance = 0;
  for (let i = 0; i < loadsOhms.length; i++) {
    assertPositive(loadsOhms[i], `Speaker ${i + 1} impedance (Ω)`);
    conductance += 1 / loadsOhms[i];
  }
  return assertFiniteOutput(1 / conductance, 'Total parallel impedance');
}

/** Total impedance of N identical cabinets wired in parallel: Z_total = Z / N. */
export function equalParallelImpedance(cabinetOhms: number, count: number): number {
  assertPositive(cabinetOhms, 'Cabinet impedance (Ω)');
  assertPositiveInt(count, 'Number of cabinets', 1);
  return assertFiniteOutput(cabinetOhms / count, 'Total parallel impedance');
}

/**
 * Total impedance of a balanced series-parallel grid:
 * `branches` (≥ 2) parallel branches, each containing `seriesPerBranch` (≥ 2)
 * identical cabinets of `cabinetOhms` wired in series.
 * Z_branch = seriesPerBranch × Z, Z_total = Z_branch / branches.
 */
export function seriesParallelImpedance(
  branches: number,
  seriesPerBranch: number,
  cabinetOhms: number,
): { totalOhms: number; branchOhms: number; totalCabinets: number } {
  assertPositiveInt(branches, 'Parallel branches', 2);
  assertPositiveInt(seriesPerBranch, 'Series cabinets per branch', 2);
  assertPositive(cabinetOhms, 'Cabinet impedance (Ω)');
  const branchOhms = assertFiniteOutput(seriesPerBranch * cabinetOhms, 'Branch impedance');
  const totalOhms = assertFiniteOutput(branchOhms / branches, 'Total impedance');
  return {
    totalOhms,
    branchOhms,
    totalCabinets: branches * seriesPerBranch,
  };
}

export type AmpLoadStatus = 'safe' | 'at-minimum' | 'unsafe';

export interface ImpedanceEvaluation {
  mode: WiringMode;
  totalOhms: number;
  minAmpOhms: number;
  belowMinimum: boolean;
  status: AmpLoadStatus;
  totalCabinets: number;
  /** Percentage of total amplifier power delivered to each cabinet. */
  cabinetPowerSharesPct: number[];
  /** Equal share flag (true when all cabinets receive identical power). */
  equalPowerSplit: boolean;
  /** Optional estimated total power & per-cabinet watts if reference amp power is supplied. */
  estimatedTotalWatts?: number;
  estimatedCabinetWatts?: number[];
}

/**
 * Evaluate a calculated speaker load against an amplifier's minimum rated load,
 * including per-cabinet power distribution percentages and optional wattage split.
 */
export function evaluateSpeakerLoad(opts: {
  mode: WiringMode;
  loadsOhms?: number[];
  cabinetOhms?: number;
  count?: number;
  branches?: number;
  seriesPerBranch?: number;
  minAmpOhms: number;
  ampRatedWatts?: number;
  ampRatedOhms?: number;
}): ImpedanceEvaluation {
  assertPositive(opts.minAmpOhms, 'Amplifier minimum load (Ω)');
  let totalOhms: number;
  let totalCabinets: number;
  let cabinetPowerSharesPct: number[];

  switch (opts.mode) {
    case 'series': {
      const loads = opts.loadsOhms ?? [];
      if (loads.length < 2) throw new RangeError('Series wiring requires at least 2 cabinets');
      totalOhms = seriesImpedance(loads);
      totalCabinets = loads.length;
      // Same current I through all cabinets: P_i = I^2 * Z_i => share = Z_i / Z_total
      cabinetPowerSharesPct = loads.map((z) => (z / totalOhms) * 100);
      break;
    }
    case 'parallel-equal': {
      const count = opts.count ?? 0;
      const cabOhms = opts.cabinetOhms ?? 0;
      assertPositiveInt(count, 'Number of cabinets', 2);
      totalOhms = equalParallelImpedance(cabOhms, count);
      totalCabinets = count;
      cabinetPowerSharesPct = Array.from({ length: count }, () => 100 / count);
      break;
    }
    case 'parallel-custom': {
      const loads = opts.loadsOhms ?? [];
      if (loads.length < 2) throw new RangeError('Parallel wiring requires at least 2 cabinets');
      totalOhms = parallelImpedance(loads);
      totalCabinets = loads.length;
      // Same voltage V across all cabinets: P_i = V^2 / Z_i => share = (1/Z_i) / (1/Z_total) = Z_total / Z_i
      cabinetPowerSharesPct = loads.map((z) => (totalOhms / z) * 100);
      break;
    }
    case 'series-parallel': {
      const sp = seriesParallelImpedance(opts.branches ?? 0, opts.seriesPerBranch ?? 0, opts.cabinetOhms ?? 0);
      totalOhms = sp.totalOhms;
      totalCabinets = sp.totalCabinets;
      cabinetPowerSharesPct = Array.from({ length: totalCabinets }, () => 100 / totalCabinets);
      break;
    }
  }

  const eps = 1e-6;
  const belowMinimum = totalOhms < opts.minAmpOhms - eps;
  const atMinimum = !belowMinimum && Math.abs(totalOhms - opts.minAmpOhms) <= 0.05;
  const status: AmpLoadStatus = belowMinimum ? 'unsafe' : atMinimum ? 'at-minimum' : 'safe';

  const firstShare = cabinetPowerSharesPct[0] ?? 100;
  const equalPowerSplit = cabinetPowerSharesPct.every((s) => Math.abs(s - firstShare) < 0.01);

  let estimatedTotalWatts: number | undefined;
  let estimatedCabinetWatts: number[] | undefined;
  if (opts.ampRatedWatts !== undefined && opts.ampRatedOhms !== undefined) {
    assertPositive(opts.ampRatedWatts, 'Amplifier rated power (W)');
    assertPositive(opts.ampRatedOhms, 'Amplifier reference load (Ω)');
    estimatedTotalWatts = assertFiniteOutput(
      opts.ampRatedWatts * (opts.ampRatedOhms / totalOhms),
      'Estimated total power',
    );
    estimatedCabinetWatts = cabinetPowerSharesPct.map((pct) => (estimatedTotalWatts! * pct) / 100);
  }

  return {
    mode: opts.mode,
    totalOhms,
    minAmpOhms: opts.minAmpOhms,
    belowMinimum,
    status,
    totalCabinets,
    cabinetPowerSharesPct,
    equalPowerSplit,
    estimatedTotalWatts,
    estimatedCabinetWatts,
  };
}

/* ------------------------------------------------------------------ */
/* 5. Crossover Planning                                               */
/* ------------------------------------------------------------------ */

export type CrossoverSlope = 6 | 12 | 18 | 24 | 48;
export type CrossoverAlignment = 'butterworth' | 'linkwitz-riley';

export const CROSSOVER_SLOPES: CrossoverSlope[] = [6, 12, 18, 24, 48];
export const LR_SUPPORTED_SLOPES: CrossoverSlope[] = [12, 24, 48];

/**
 * Linkwitz-Riley crossovers are cascaded pairs of identical Butterworth filters,
 * so only even filter orders (12, 24, 48 dB/oct) exist for Linkwitz-Riley.
 */
export function isSupportedCrossover(slope: CrossoverSlope, alignment: CrossoverAlignment): boolean {
  if (!CROSSOVER_SLOPES.includes(slope)) return false;
  if (alignment === 'linkwitz-riley') return LR_SUPPORTED_SLOPES.includes(slope);
  return true;
}

interface Complex {
  re: number;
  im: number;
}

const cMul = (a: Complex, b: Complex): Complex => ({
  re: a.re * b.re - a.im * b.im,
  im: a.re * b.im + a.im * b.re,
});

const cDiv = (a: Complex, b: Complex): Complex => {
  const denom = b.re * b.re + b.im * b.im;
  return {
    re: (a.re * b.re + a.im * b.im) / denom,
    im: (a.im * b.re - a.re * b.im) / denom,
  };
};

const cMag = (a: Complex): number => Math.hypot(a.re, a.im);

/**
 * Exact normalized analog Butterworth complex frequency response H(j·r) for order n,
 * evaluated via left-half-plane Butterworth poles.
 */
function butterworthComplex(r: number, order: number, kind: 'lp' | 'hp'): Complex {
  let acc: Complex = { re: 1, im: 0 };
  const s: Complex = { re: 0, im: r };
  for (let m = 1; m <= order; m++) {
    const phi = (Math.PI * (2 * m - 1 - order)) / (2 * order);
    const pole: Complex = { re: -Math.cos(phi), im: Math.sin(phi) };
    const num: Complex = kind === 'lp' ? { re: -pole.re, im: -pole.im } : s;
    const den: Complex = { re: s.re - pole.re, im: s.im - pole.im };
    acc = cMul(acc, cDiv(num, den));
  }
  return acc;
}

export interface CrossoverPointResponse {
  f: number;
  lowPassDb: number;
  highPassDb: number;
  coherentSumDb: number;
  powerSumDb: number;
}

/**
 * Evaluate Low-Pass, High-Pass, coherent acoustic sum, and incoherent power sum (in dB)
 * at frequency `freqHz` for a crossover at `crossoverHz`.
 */
export function crossoverResponseAt(
  freqHz: number,
  crossoverHz: number,
  slope: CrossoverSlope,
  alignment: CrossoverAlignment,
  invertHighPass = false,
): CrossoverPointResponse {
  assertPositive(freqHz, 'Frequency (Hz)');
  assertPositive(crossoverHz, 'Crossover frequency (Hz)');
  if (!isSupportedCrossover(slope, alignment)) {
    throw new RangeError(
      `${slope} dB/oct is not valid for ${alignment === 'linkwitz-riley' ? 'Linkwitz-Riley (even orders 12/24/48 dB/oct only)' : 'Butterworth'}`,
    );
  }

  const order = slope / 6;
  const r = freqHz / crossoverHz;

  let lpC: Complex;
  let hpC: Complex;
  if (alignment === 'butterworth') {
    lpC = butterworthComplex(r, order, 'lp');
    hpC = butterworthComplex(r, order, 'hp');
  } else {
    const halfOrder = order / 2;
    const bwLp = butterworthComplex(r, halfOrder, 'lp');
    const bwHp = butterworthComplex(r, halfOrder, 'hp');
    lpC = cMul(bwLp, bwLp);
    hpC = cMul(bwHp, bwHp);
  }

  if (invertHighPass) {
    hpC = { re: -hpC.re, im: -hpC.im };
  }

  const lpMag = cMag(lpC);
  const hpMag = cMag(hpC);
  const sumMag = cMag({ re: lpC.re + hpC.re, im: lpC.im + hpC.im });
  const powerMagSq = lpMag * lpMag + hpMag * hpMag;

  const toDb = (mag: number) => 20 * Math.log10(Math.max(mag, 1e-6));
  return {
    f: freqHz,
    lowPassDb: assertFiniteOutput(toDb(lpMag), 'Low-pass dB'),
    highPassDb: assertFiniteOutput(toDb(hpMag), 'High-pass dB'),
    coherentSumDb: assertFiniteOutput(toDb(sumMag), 'Coherent sum dB'),
    powerSumDb: assertFiniteOutput(10 * Math.log10(Math.max(powerMagSq, 1e-12)), 'Power sum dB'),
  };
}

export interface CrossoverPlan {
  crossoverHz: number;
  slope: CrossoverSlope;
  alignment: CrossoverAlignment;
  order: number;
  invertHighPass: boolean;
  attenuationAtXoDb: number;
  sumAtXoDb: number;
  wavelength: WavelengthResult;
  maxRecommendedSpacingM: number;
  maxRecommendedSpacingFt: number;
  cancellationSpacingM: number;
  cancellationSpacingFt: number;
  phaseNote: string;
  curve: CrossoverPointResponse[];
}

/** Generate complete crossover planning metrics, spacing guidance, and log-frequency curves. */
export function planCrossover(opts: {
  crossoverHz: number;
  slope: CrossoverSlope;
  alignment: CrossoverAlignment;
  tempC?: number;
  invertHighPass?: boolean;
  points?: number;
  fMin?: number;
  fMax?: number;
}): CrossoverPlan {
  const {
    crossoverHz,
    slope,
    alignment,
    tempC = 20,
    invertHighPass = false,
    points = 180,
    fMin = 20,
    fMax = 20_000,
  } = opts;
  assertPositive(crossoverHz, 'Crossover frequency (Hz)');
  assertPositiveInt(points, 'Curve points', 10);
  assertPositive(fMin, 'Minimum frequency');
  assertPositive(fMax, 'Maximum frequency');
  if (fMax <= fMin) throw new RangeError('Maximum frequency must exceed minimum frequency');

  const atXo = crossoverResponseAt(crossoverHz, crossoverHz, slope, alignment, invertHighPass);
  const wl = frequencyToWavelength(crossoverHz, tempC);
  const order = slope / 6;

  let phaseNote: string;
  if (alignment === 'linkwitz-riley') {
    if (slope === 12) {
      phaseNote = invertHighPass
        ? 'LR12 (2nd order): LP and HP are 180° apart at crossover — with High-Pass polarity inverted, on-axis coherent sum is flat (0 dB).'
        : 'LR12 (2nd order): LP and HP are 180° out of phase at crossover, creating a deep cancellation null unless one band has its polarity inverted.';
    } else {
      phaseNote = invertHighPass
        ? `LR${slope} (${order}th order): Normally in-phase (0 dB flat sum) at crossover — inverting High-Pass creates an intentional cancellation notch (useful for acoustic phase-check alignment).`
        : `LR${slope} (${order}th order): Both bands are −6.02 dB and in-phase at crossover, summing to a flat 0 dB coherent response. Industry standard for live PA crossovers.`;
    }
  } else {
    if (slope === 12) {
      phaseNote = invertHighPass
        ? 'Butterworth 12 dB/oct: 180° phase shift compensated by polarity inversion; produces a +3.01 dB coherent bump at crossover.'
        : 'Butterworth 12 dB/oct: 180° phase difference causes cancellation at crossover in normal polarity.';
    } else if (slope === 24 || slope === 48) {
      phaseNote = invertHighPass
        ? `Butterworth ${slope} dB/oct: Polarity inversion causes cancellation because bands are naturally 360°/in-phase at crossover.`
        : `Butterworth ${slope} dB/oct: Both bands are −3.01 dB and in-phase at crossover, producing a +3.01 dB coherent peak (0 dB incoherent power sum).`;
    } else {
      phaseNote = `Butterworth ${slope} dB/oct (odd order): LP and HP maintain a 90° phase quadrature across all frequencies — flat 0 dB magnitude sum, though vertical polar lobe tilts.`;
    }
  }

  const curve: CrossoverPointResponse[] = [];
  for (let i = 0; i < points; i++) {
    const f = fMin * Math.pow(fMax / fMin, i / (points - 1));
    curve.push(crossoverResponseAt(f, crossoverHz, slope, alignment, invertHighPass));
  }

  return {
    crossoverHz,
    slope,
    alignment,
    order,
    invertHighPass,
    attenuationAtXoDb: atXo.lowPassDb,
    sumAtXoDb: atXo.coherentSumDb,
    wavelength: wl,
    maxRecommendedSpacingM: wl.quarterWavelengthM,
    maxRecommendedSpacingFt: wl.quarterWavelengthFt,
    cancellationSpacingM: wl.halfWavelengthM,
    cancellationSpacingFt: wl.halfWavelengthFt,
    phaseNote,
    curve,
  };
}

export interface CrossoverPreset {
  id: string;
  label: string;
  rangeLabel: string;
  crossoverHz: number;
  slope: CrossoverSlope;
  alignment: CrossoverAlignment;
  useCase: string;
}

export const TYPICAL_CROSSOVER_PRESETS: CrossoverPreset[] = [
  {
    id: 'infra-sub',
    label: 'Infra Sub ↔ Low Bin',
    rangeLabel: '60 – 70 Hz',
    crossoverHz: 65,
    slope: 24,
    alignment: 'linkwitz-riley',
    useCase: '21" infra subwoofers handing off to 15"/18" kick bins.',
  },
  {
    id: 'sub-top-18',
    label: '18" Sub ↔ 12"/15" Top',
    rangeLabel: '80 – 100 Hz',
    crossoverHz: 90,
    slope: 24,
    alignment: 'linkwitz-riley',
    useCase: 'Standard FOH live-band sub/top crossover (keeps vocals out of subs, punchy kick handoff).',
  },
  {
    id: 'sub-top-compact',
    label: 'Compact Sub ↔ 8"/10" Top',
    rangeLabel: '100 – 120 Hz',
    crossoverHz: 110,
    slope: 24,
    alignment: 'linkwitz-riley',
    useCase: 'Smaller tops that need extra low-frequency excursion protection.',
  },
  {
    id: 'biamp-2way',
    label: '2-Way Bi-Amp (LF ↔ HF Horn)',
    rangeLabel: '1.2 – 1.8 kHz',
    crossoverHz: 1400,
    slope: 24,
    alignment: 'linkwitz-riley',
    useCase: '12"/15" woofer to 1.4" exit compression driver.',
  },
  {
    id: 'triamp-mid-hi',
    label: '3-Way Mid ↔ High',
    rangeLabel: '2.5 – 4.0 kHz',
    crossoverHz: 3200,
    slope: 24,
    alignment: 'linkwitz-riley',
    useCase: 'Dedicated midrange cone driver handing off to HF compression driver.',
  },
];

/* ------------------------------------------------------------------ */
/* 6. Basic SPL & Inverse Square Law                                   */
/* ------------------------------------------------------------------ */

export type BoxCouplingMode = 'incoherent' | 'coherent';
export type HeadroomStatus = 'healthy' | 'moderate' | 'tight' | 'deficit';

/**
 * Inverse-square law (free-field point source):
 * SPL(d2) = SPL(d1) − 20·log10(d2 / d1)  (−6.02 dB per doubling of distance).
 */
export function splAtDistance(
  splAtD1: number,
  d1: number,
  d2: number,
): { splAtD2: number; deltaDb: number; distanceRatio: number } {
  assertFinite(splAtD1, 'Reference SPL (dB)');
  assertPositive(d1, 'Reference distance d1');
  assertPositive(d2, 'Target distance d2');
  const distanceRatio = d2 / d1;
  const deltaDb = assertFiniteOutput(-20 * Math.log10(distanceRatio), 'SPL change (dB)');
  const splAtD2 = assertFiniteOutput(splAtD1 + deltaDb, 'Target SPL (dB)');
  return { splAtD2, deltaDb, distanceRatio };
}

export interface SplSystemOptions {
  /** Speaker sensitivity in dB SPL @ 1 W / 1 m. */
  sensitivityDb: number;
  /** Amplifier power delivered per cabinet in Watts (> 0). */
  powerWatts: number;
  /** Listener distance (> 0). */
  distance: number;
  unit?: 'm' | 'ft';
  /** Number of identical boxes (≥ 1). */
  boxes?: number;
  /** Acoustic summation mode across multiple boxes. */
  coupling?: BoxCouplingMode;
  /** Optional target average FOH SPL to evaluate transient headroom against. */
  targetSplDb?: number;
}

export interface SplSystemResult {
  sensitivityDb: number;
  powerWatts: number;
  distanceM: number;
  distanceFt: number;
  boxes: number;
  coupling: BoxCouplingMode;
  powerGainDb: number;
  distanceLossDb: number;
  singleBoxAt1mDb: number;
  singleBoxAtDistanceDb: number;
  incoherentBoxesGainDb: number;
  coherentBoxesGainDb: number;
  appliedCouplingGainDb: number;
  totalSplAt1mDb: number;
  totalSplAtDistanceDb: number;
  targetSplDb: number | null;
  headroomDb: number | null;
  headroomStatus: HeadroomStatus | null;
}

/**
 * Calculate continuous/peak SPL at listener distance from sensitivity (1W/1m),
 * amplifier power, inverse-square distance loss, multi-box coupling, and headroom.
 */
export function calculateSystemSpl({
  sensitivityDb,
  powerWatts,
  distance,
  unit = 'm',
  boxes = 1,
  coupling = 'incoherent',
  targetSplDb,
}: SplSystemOptions): SplSystemResult {
  assertFinite(sensitivityDb, 'Sensitivity (dB @ 1W/1m)');
  assertPositive(powerWatts, 'Amplifier power (W)');
  assertPositive(distance, `Distance (${unit})`);
  assertPositiveInt(boxes, 'Number of boxes', 1);
  if (targetSplDb !== undefined) assertFinite(targetSplDb, 'Target SPL (dB)');

  const distanceM = unit === 'ft' ? feetToMeters(distance) : distance;
  const distanceFt = unit === 'ft' ? distance : metersToFeet(distance);

  const powerGainDb = assertFiniteOutput(10 * Math.log10(powerWatts), 'Power gain (dB)');
  const distanceLossDb = assertFiniteOutput(20 * Math.log10(distanceM), 'Distance attenuation (dB)');
  const singleBoxAt1mDb = assertFiniteOutput(sensitivityDb + powerGainDb, '1m SPL');
  const singleBoxAtDistanceDb = assertFiniteOutput(singleBoxAt1mDb - distanceLossDb, 'Single-box SPL');

  const incoherentBoxesGainDb = 10 * Math.log10(boxes);
  const coherentBoxesGainDb = 20 * Math.log10(boxes);
  const appliedCouplingGainDb = coupling === 'coherent' ? coherentBoxesGainDb : incoherentBoxesGainDb;

  const totalSplAt1mDb = assertFiniteOutput(singleBoxAt1mDb + appliedCouplingGainDb, 'Total 1m SPL');
  const totalSplAtDistanceDb = assertFiniteOutput(
    singleBoxAtDistanceDb + appliedCouplingGainDb,
    'Total listener SPL',
  );

  let headroomDb: number | null = null;
  let headroomStatus: HeadroomStatus | null = null;
  if (targetSplDb !== undefined) {
    headroomDb = assertFiniteOutput(totalSplAtDistanceDb - targetSplDb, 'Headroom (dB)');
    if (headroomDb >= 12) headroomStatus = 'healthy';
    else if (headroomDb >= 6) headroomStatus = 'moderate';
    else if (headroomDb >= 0) headroomStatus = 'tight';
    else headroomStatus = 'deficit';
  }

  return {
    sensitivityDb,
    powerWatts,
    distanceM,
    distanceFt,
    boxes,
    coupling,
    powerGainDb,
    distanceLossDb,
    singleBoxAt1mDb,
    singleBoxAtDistanceDb,
    incoherentBoxesGainDb,
    coherentBoxesGainDb,
    appliedCouplingGainDb,
    totalSplAt1mDb,
    totalSplAtDistanceDb,
    targetSplDb: targetSplDb ?? null,
    headroomDb,
    headroomStatus,
  };
}

/** Generate an inverse-square SPL falloff curve from 1 m out to `maxDistanceM`. */
export function splFalloffCurve(
  splAt1mDb: number,
  maxDistanceM: number,
  points = 50,
): { distanceM: number; splDb: number }[] {
  assertFinite(splAt1mDb, 'SPL at 1 m');
  assertPositive(maxDistanceM, 'Maximum distance (m)');
  assertPositiveInt(points, 'Curve points', 2);
  const startM = Math.min(1, maxDistanceM * 0.25);
  const endM = Math.max(maxDistanceM, startM * 2);
  const out: { distanceM: number; splDb: number }[] = [];
  for (let i = 0; i < points; i++) {
    const d = startM + ((endM - startM) * i) / (points - 1);
    out.push({ distanceM: d, splDb: splAt1mDb - 20 * Math.log10(d) });
  }
  return out;
}
