import { describe, expect, it } from 'vitest';
import {
  boundaryCancellationFreq,
  calculateSystemSpl,
  celsiusToFahrenheit,
  convertSignalLevel,
  crossoverResponseAt,
  DBU_REF_VOLTS,
  DBV_TO_DBU_OFFSET,
  dbToPowerRatio,
  dbToVoltageRatio,
  dbuToDbv,
  dbuToVolts,
  dbvToDbu,
  dbvToVolts,
  delayFromDistance,
  equalParallelImpedance,
  evaluateSpeakerLoad,
  fahrenheitToCelsius,
  feetToMeters,
  frequencyToWavelength,
  gainNeededDb,
  isSupportedCrossover,
  metersToFeet,
  parallelImpedance,
  parseNumericInput,
  planCrossover,
  powerRatioToDb,
  seriesImpedance,
  seriesParallelImpedance,
  speedOfSound,
  splAtDistance,
  splFalloffCurve,
  sumIdenticalSourcesDb,
  sumIncoherentLevelsDb,
  voltsToDbu,
  voltsToDbv,
  voltageRatioToDb,
  wavelengthToFrequency,
} from './calculators';

describe('parseNumericInput', () => {
  it('validates empty, non-numeric, negative, zero, integer and max bounds without leaking NaN', () => {
    expect(parseNumericInput('', { label: 'Distance' })).toEqual({
      ok: false,
      value: 0,
      error: 'Distance is required',
    });
    expect(parseNumericInput('abc', { label: 'Frequency' }).ok).toBe(false);
    expect(parseNumericInput('Infinity', { label: 'Power' }).ok).toBe(false);
    expect(parseNumericInput('0', { label: 'Power', minExclusive: 0 })).toEqual({
      ok: false,
      value: 0,
      error: 'Power must be greater than 0',
    });
    expect(parseNumericInput('-4', { label: 'Offset', min: 0 })).toEqual({
      ok: false,
      value: 0,
      error: 'Offset cannot be negative',
    });
    expect(parseNumericInput('2.5', { label: 'Boxes', integer: true, min: 1 })).toEqual({
      ok: false,
      value: 0,
      error: 'Boxes must be a whole number',
    });
    expect(parseNumericInput('25000', { label: 'Frequency', max: 20000 }).ok).toBe(false);
    expect(parseNumericInput(' 90.5 ', { label: 'Frequency', minExclusive: 0, max: 20000 })).toEqual({
      ok: true,
      value: 90.5,
    });
  });
});

describe('1. Decibels & Gain', () => {
  it('converts known voltage ratios to dB and back (20·log10)', () => {
    expect(voltageRatioToDb(1)).toBeCloseTo(0, 6);
    expect(voltageRatioToDb(2)).toBeCloseTo(6.0205999, 5);
    expect(voltageRatioToDb(0.5)).toBeCloseTo(-6.0205999, 5);
    expect(voltageRatioToDb(10)).toBeCloseTo(20, 6);
    expect(voltageRatioToDb(100)).toBeCloseTo(40, 6);
    expect(voltageRatioToDb(Math.SQRT2)).toBeCloseTo(3.0103, 4);

    expect(dbToVoltageRatio(0)).toBeCloseTo(1, 6);
    expect(dbToVoltageRatio(6.0205999)).toBeCloseTo(2, 5);
    expect(dbToVoltageRatio(-6.0205999)).toBeCloseTo(0.5, 5);
    expect(dbToVoltageRatio(20)).toBeCloseTo(10, 6);
    expect(dbToVoltageRatio(-20)).toBeCloseTo(0.1, 6);
  });

  it('converts known power ratios to dB and back (10·log10)', () => {
    expect(powerRatioToDb(1)).toBeCloseTo(0, 6);
    expect(powerRatioToDb(2)).toBeCloseTo(3.0103, 4);
    expect(powerRatioToDb(4)).toBeCloseTo(6.0206, 4);
    expect(powerRatioToDb(10)).toBeCloseTo(10, 6);
    expect(powerRatioToDb(0.5)).toBeCloseTo(-3.0103, 4);

    expect(dbToPowerRatio(0)).toBeCloseTo(1, 6);
    expect(dbToPowerRatio(3.0103)).toBeCloseTo(2, 4);
    expect(dbToPowerRatio(10)).toBeCloseTo(10, 6);
    expect(dbToPowerRatio(-10)).toBeCloseTo(0.1, 6);
  });

  it('converts accurately between dBu, dBV, and Volts (0 dBu ≈ 0.7746 V, 0 dBV = 1 V)', () => {
    expect(DBU_REF_VOLTS).toBeCloseTo(0.7746, 4);
    expect(dbuToVolts(0)).toBeCloseTo(0.77459667, 6);
    expect(voltsToDbu(0.77459667)).toBeCloseTo(0, 5);
    // Pro audio nominal line level +4 dBu ≈ 1.228 V RMS
    expect(dbuToVolts(4)).toBeCloseTo(1.2277, 3);
    expect(voltsToDbu(1.2277)).toBeCloseTo(4, 2);

    // Consumer line level -10 dBV ≈ 0.3162 V RMS ≈ -7.78 dBu
    expect(dbvToVolts(0)).toBeCloseTo(1.0, 6);
    expect(voltsToDbv(1.0)).toBeCloseTo(0, 6);
    expect(dbvToVolts(-10)).toBeCloseTo(0.31622777, 6);
    expect(dbvToDbu(-10)).toBeCloseTo(-7.7815, 3);
    expect(dbuToDbv(4)).toBeCloseTo(4 - DBV_TO_DBU_OFFSET, 6);

    const sig = convertSignalLevel(4, 'dBu');
    expect(sig.voltsRms).toBeCloseTo(1.2277, 3);
    expect(sig.voltsPeak).toBeCloseTo(sig.voltsRms * Math.SQRT2, 6);
    expect(sig.voltsPeakToPeak).toBeCloseTo(sig.voltsPeak * 2, 6);
    expect(sig.dbv).toBeCloseTo(1.7815, 3);

    const fromV = convertSignalLevel(1, 'V');
    expect(fromV.dbv).toBeCloseTo(0, 6);
    expect(fromV.dbu).toBeCloseTo(2.2185, 3);

    const fromDbv = convertSignalLevel(-10, 'dBV');
    expect(fromDbv.voltsRms).toBeCloseTo(0.3162, 3);
    expect(fromDbv.dbu).toBeCloseTo(-7.7815, 3);
  });

  it('sums N identical and arbitrary incoherent levels accurately', () => {
    expect(sumIdenticalSourcesDb(90, 1)).toEqual({ totalDb: 90, addedDb: 0 });
    const twoIncoherent = sumIdenticalSourcesDb(90, 2, 'incoherent');
    expect(twoIncoherent.addedDb).toBeCloseTo(3.0103, 4);
    expect(twoIncoherent.totalDb).toBeCloseTo(93.0103, 4);

    const twoCoherent = sumIdenticalSourcesDb(90, 2, 'coherent');
    expect(twoCoherent.addedDb).toBeCloseTo(6.0206, 4);
    expect(twoCoherent.totalDb).toBeCloseTo(96.0206, 4);

    expect(sumIdenticalSourcesDb(85, 10, 'incoherent').totalDb).toBeCloseTo(95, 6);

    expect(sumIncoherentLevelsDb([80, 80])).toBeCloseTo(83.0103, 4);
    expect(sumIncoherentLevelsDb([80, 80, 80, 80])).toBeCloseTo(86.0206, 4);
    // Source 10 dB lower adds ~0.4139 dB
    expect(sumIncoherentLevelsDb([90, 80])).toBeCloseTo(90.4139, 4);
    expect(sumIncoherentLevelsDb([-50])).toBeCloseTo(-50, 6);
  });

  it('computes gain needed between two levels', () => {
    // Mic -50 dBu -> +4 dBu line = +54 dB
    const g = gainNeededDb(-50, 4);
    expect(g.gainDb).toBeCloseTo(54, 6);
    expect(g.voltageMultiplier).toBeCloseTo(Math.pow(10, 54 / 20), 4);
    expect(g.powerMultiplier).toBeCloseTo(Math.pow(10, 54 / 10), 2);

    // Consumer -7.78 dBu -> +4 dBu = +11.78 dB
    expect(gainNeededDb(-7.7815, 4).gainDb).toBeCloseTo(11.7815, 4);
  });

  it('rejects zero, negative, NaN, and Infinity inputs', () => {
    expect(() => voltageRatioToDb(0)).toThrow(RangeError);
    expect(() => voltageRatioToDb(-2)).toThrow(RangeError);
    expect(() => voltageRatioToDb(Number.NaN)).toThrow(RangeError);
    expect(() => powerRatioToDb(0)).toThrow(RangeError);
    expect(() => voltsToDbu(0)).toThrow(RangeError);
    expect(() => voltsToDbv(-1)).toThrow(RangeError);
    expect(() => dbToVoltageRatio(Number.POSITIVE_INFINITY)).toThrow(RangeError);
    expect(() => sumIdenticalSourcesDb(90, 0)).toThrow(RangeError);
    expect(() => sumIdenticalSourcesDb(90, 1.5)).toThrow(RangeError);
    expect(() => sumIncoherentLevelsDb([])).toThrow(RangeError);
    expect(() => sumIncoherentLevelsDb([80, Number.NaN])).toThrow(RangeError);
  });
});

describe('2. Frequency ↔ Wavelength & Speed of Sound', () => {
  it('calculates speed of sound from temperature (331.3 + 0.606·T)', () => {
    expect(speedOfSound(0).mPerSec).toBeCloseTo(331.3, 4);
    expect(speedOfSound(20).mPerSec).toBeCloseTo(343.42, 4);
    expect(speedOfSound(20).ftPerSec).toBeCloseTo(343.42 / 0.3048, 3);
    expect(speedOfSound(25).mPerSec).toBeCloseTo(346.45, 4);
    expect(celsiusToFahrenheit(20)).toBeCloseTo(68, 5);
    expect(fahrenheitToCelsius(68)).toBeCloseTo(20, 5);
    expect(feetToMeters(metersToFeet(10))).toBeCloseTo(10, 6);
  });

  it('converts frequency ↔ wavelength (metric & imperial), period, half & quarter wavelengths', () => {
    // At 20 °C (c = 343.42 m/s), 100 Hz -> λ = 3.4342 m, T = 10 ms
    const res = frequencyToWavelength(100, 20);
    expect(res.wavelengthM).toBeCloseTo(3.4342, 4);
    expect(res.wavelengthFt).toBeCloseTo(11.267, 3);
    expect(res.halfWavelengthM).toBeCloseTo(1.7171, 4);
    expect(res.quarterWavelengthM).toBeCloseTo(0.85855, 4);
    expect(res.periodMs).toBeCloseTo(10, 6);

    // 1 kHz -> λ = 0.34342 m (34.34 cm), T = 1 ms
    const k1 = frequencyToWavelength(1000, 20);
    expect(k1.wavelengthM).toBeCloseTo(0.34342, 5);
    expect(k1.periodMs).toBeCloseTo(1, 6);

    // Inverse round-trip in metres and feet
    const backM = wavelengthToFrequency(res.wavelengthM, 20, 'm');
    expect(backM.freqHz).toBeCloseTo(100, 6);
    const backFt = wavelengthToFrequency(res.wavelengthFt, 20, 'ft');
    expect(backFt.freqHz).toBeCloseTo(100, 6);

    // Boundary cancellation: sub 1 m from wall at 20 °C -> f = 343.42 / 4 = 85.855 Hz
    expect(boundaryCancellationFreq(1, 20)).toBeCloseTo(85.855, 3);
  });

  it('rejects invalid frequencies, wavelengths, and extreme temperatures', () => {
    expect(() => frequencyToWavelength(0)).toThrow(RangeError);
    expect(() => frequencyToWavelength(-80)).toThrow(RangeError);
    expect(() => wavelengthToFrequency(0)).toThrow(RangeError);
    expect(() => speedOfSound(-100)).toThrow(RangeError);
    expect(() => boundaryCancellationFreq(0)).toThrow(RangeError);
  });
});

describe('3. Delay Time from Distance', () => {
  it('computes acoustic delay, Haas offset, feet/metres, and 48 kHz samples', () => {
    // 10 m at 20 °C (343.42 m/s): t = 10 / 343.42 * 1000 = 29.11886 ms
    const d = delayFromDistance({ distance: 10, unit: 'm', tempC: 20, haasOffsetMs: 0 });
    expect(d.acousticDelayMs).toBeCloseTo(29.1189, 3);
    expect(d.totalDelayMs).toBeCloseTo(29.1189, 3);
    expect(d.samplesAt48k).toBe(Math.round((d.totalDelayMs / 1000) * 48000)); // 1398 samples

    // With +10 ms Haas precedence offset
    const haas = delayFromDistance({ distance: 10, unit: 'm', tempC: 20, haasOffsetMs: 10 });
    expect(haas.totalDelayMs).toBeCloseTo(39.1189, 3);
    expect(haas.samplesAt48k).toBe(1878);

    // Feet input matches equivalent metres input
    const ft = delayFromDistance({ distance: metersToFeet(15), unit: 'ft', tempC: 25, haasOffsetMs: 8 });
    const m = delayFromDistance({ distance: 15, unit: 'm', tempC: 25, haasOffsetMs: 8 });
    expect(ft.acousticDelayMs).toBeCloseTo(m.acousticDelayMs, 5);
    expect(ft.samplesAt48k).toBe(m.samplesAt48k);
  });

  it('rejects non-positive distance or negative Haas offset', () => {
    expect(() => delayFromDistance({ distance: 0 })).toThrow(RangeError);
    expect(() => delayFromDistance({ distance: -5 })).toThrow(RangeError);
    expect(() => delayFromDistance({ distance: 10, haasOffsetMs: -2 })).toThrow(RangeError);
  });
});

describe('4. Speaker Impedance', () => {
  it('computes series, parallel (equal & arbitrary), and series-parallel impedances', () => {
    expect(seriesImpedance([8, 8])).toBeCloseTo(16, 6);
    expect(seriesImpedance([4, 8, 4])).toBeCloseTo(16, 6);

    expect(equalParallelImpedance(8, 2)).toBeCloseTo(4, 6);
    expect(equalParallelImpedance(8, 4)).toBeCloseTo(2, 6);
    expect(parallelImpedance([8, 8])).toBeCloseTo(4, 6);
    expect(parallelImpedance([8, 4])).toBeCloseTo(8 / 3, 5); // 2.6667 Ω
    expect(parallelImpedance([8, 8, 8])).toBeCloseTo(8 / 3, 5);

    // 2 branches of 2 × 8 Ω in series = 8 Ω total (4 cabinets)
    const sp = seriesParallelImpedance(2, 2, 8);
    expect(sp.branchOhms).toBe(16);
    expect(sp.totalOhms).toBe(8);
    expect(sp.totalCabinets).toBe(4);

    // 3 branches of 2 × 8 Ω in series = 16 / 3 = 5.333 Ω (6 cabinets)
    const sp6 = seriesParallelImpedance(3, 2, 8);
    expect(sp6.totalOhms).toBeCloseTo(16 / 3, 5);
    expect(sp6.totalCabinets).toBe(6);
  });

  it('flags loads below amplifier minimum and computes power distribution accurately', () => {
    // 4 Ω + 8 Ω in parallel = 2.67 Ω -> unsafe on a 4 Ω minimum amp; 4 Ω takes 66.7%, 8 Ω takes 33.3%
    const unsafe = evaluateSpeakerLoad({
      mode: 'parallel-custom',
      loadsOhms: [4, 8],
      minAmpOhms: 4,
      ampRatedWatts: 1000,
      ampRatedOhms: 4,
    });
    expect(unsafe.totalOhms).toBeCloseTo(2.6667, 3);
    expect(unsafe.belowMinimum).toBe(true);
    expect(unsafe.status).toBe('unsafe');
    expect(unsafe.equalPowerSplit).toBe(false);
    expect(unsafe.cabinetPowerSharesPct[0]).toBeCloseTo(66.6667, 3);
    expect(unsafe.cabinetPowerSharesPct[1]).toBeCloseTo(33.3333, 3);

    // Series: 4 Ω + 8 Ω = 12 Ω -> safe on 4 Ω min amp; 8 Ω cab takes 66.7% in series!
    const seriesEval = evaluateSpeakerLoad({
      mode: 'series',
      loadsOhms: [4, 8],
      minAmpOhms: 4,
    });
    expect(seriesEval.totalOhms).toBe(12);
    expect(seriesEval.belowMinimum).toBe(false);
    expect(seriesEval.status).toBe('safe');
    expect(seriesEval.cabinetPowerSharesPct[0]).toBeCloseTo(33.3333, 3);
    expect(seriesEval.cabinetPowerSharesPct[1]).toBeCloseTo(66.6667, 3);

    // 2 × 8 Ω parallel = 4 Ω on a 4 Ω min amp -> at-minimum (not belowMinimum), 50%/50%
    const atMin = evaluateSpeakerLoad({
      mode: 'parallel-equal',
      cabinetOhms: 8,
      count: 2,
      minAmpOhms: 4,
      ampRatedWatts: 1200,
      ampRatedOhms: 4,
    });
    expect(atMin.belowMinimum).toBe(false);
    expect(atMin.status).toBe('at-minimum');
    expect(atMin.equalPowerSplit).toBe(true);
    expect(atMin.estimatedTotalWatts).toBeCloseTo(1200, 4);
    expect(atMin.estimatedCabinetWatts).toEqual([600, 600]);
  });

  it('rejects unsupported series-parallel topologies and invalid ohm values', () => {
    expect(() => seriesParallelImpedance(1, 2, 8)).toThrow(RangeError);
    expect(() => seriesParallelImpedance(2, 1, 8)).toThrow(RangeError);
    expect(() => parallelImpedance([8, 0])).toThrow(RangeError);
    expect(() => seriesImpedance([-4, 8])).toThrow(RangeError);
    expect(() => evaluateSpeakerLoad({ mode: 'series', loadsOhms: [8], minAmpOhms: 4 })).toThrow(RangeError);
  });
});

describe('5. Crossover Planning', () => {
  it('supports all Butterworth slopes (6/12/18/24/48) and even-order Linkwitz-Riley slopes (12/24/48)', () => {
    expect(isSupportedCrossover(6, 'butterworth')).toBe(true);
    expect(isSupportedCrossover(18, 'butterworth')).toBe(true);
    expect(isSupportedCrossover(24, 'butterworth')).toBe(true);
    expect(isSupportedCrossover(6, 'linkwitz-riley')).toBe(false);
    expect(isSupportedCrossover(18, 'linkwitz-riley')).toBe(false);
    expect(isSupportedCrossover(24, 'linkwitz-riley')).toBe(true);
    expect(isSupportedCrossover(48, 'linkwitz-riley')).toBe(true);
    expect(() => crossoverResponseAt(100, 100, 18, 'linkwitz-riley')).toThrow(RangeError);
  });

  it('matches theoretical filter attenuation and acoustic summation at crossover and 1 octave away', () => {
    // LR24 at fc: LP = -6.02 dB, HP = -6.02 dB, coherent sum = 0 dB!
    const lr24AtFc = crossoverResponseAt(100, 100, 24, 'linkwitz-riley');
    expect(lr24AtFc.lowPassDb).toBeCloseTo(-6.0206, 3);
    expect(lr24AtFc.highPassDb).toBeCloseTo(-6.0206, 3);
    expect(lr24AtFc.coherentSumDb).toBeCloseTo(0, 3);

    // LR24 1 octave above fc (200 Hz): LP = -20*log10(1 + 2^4) = -20*log10(17) ≈ -24.61 dB
    const lr24Octave = crossoverResponseAt(200, 100, 24, 'linkwitz-riley');
    expect(lr24Octave.lowPassDb).toBeCloseTo(-20 * Math.log10(17), 3);
    expect(lr24Octave.coherentSumDb).toBeCloseTo(0, 3);

    // Butterworth 24 dB/oct at fc: LP = -3.01 dB, HP = -3.01 dB, power sum = 0 dB, coherent sum = +3.01 dB
    const bw24AtFc = crossoverResponseAt(100, 100, 24, 'butterworth');
    expect(bw24AtFc.lowPassDb).toBeCloseTo(-3.0103, 3);
    expect(bw24AtFc.highPassDb).toBeCloseTo(-3.0103, 3);
    expect(bw24AtFc.powerSumDb).toBeCloseTo(0, 3);
    expect(bw24AtFc.coherentSumDb).toBeCloseTo(3.0103, 3);

    // LR12 cancels in normal polarity at fc, sums flat to 0 dB when HP is inverted
    const lr12Normal = crossoverResponseAt(100, 100, 12, 'linkwitz-riley', false);
    expect(lr12Normal.coherentSumDb).toBeLessThan(-60);
    const lr12Inverted = crossoverResponseAt(100, 100, 12, 'linkwitz-riley', true);
    expect(lr12Inverted.coherentSumDb).toBeCloseTo(0, 3);
  });

  it('produces complete crossover spacing guidance (1/4 λ and 1/2 λ) and response curve', () => {
    const plan = planCrossover({ crossoverHz: 100, slope: 24, alignment: 'linkwitz-riley', tempC: 20, points: 60 });
    expect(plan.curve).toHaveLength(60);
    expect(plan.maxRecommendedSpacingM).toBeCloseTo(3.4342 / 4, 4);
    expect(plan.cancellationSpacingM).toBeCloseTo(3.4342 / 2, 4);
  });
});

describe('6. Basic SPL & Inverse Square Law', () => {
  it('applies inverse-square law (−6.02 dB per doubling of distance)', () => {
    const r1 = splAtDistance(100, 1, 2);
    expect(r1.deltaDb).toBeCloseTo(-6.0206, 4);
    expect(r1.splAtD2).toBeCloseTo(93.9794, 4);

    const r10 = splAtDistance(120, 1, 10);
    expect(r10.deltaDb).toBeCloseTo(-20, 6);
    expect(r10.splAtD2).toBeCloseTo(100, 6);

    // Moving closer increases SPL
    const closer = splAtDistance(94, 20, 10);
    expect(closer.deltaDb).toBeCloseTo(6.0206, 4);
    expect(closer.splAtD2).toBeCloseTo(100.0206, 4);
  });

  it('calculates SPL from sensitivity + power − distance loss + multi-box coupling + headroom', () => {
    // 98 dB @ 1W/1m, 1000 W (+30 dB) => 128 dB @ 1m; at 20 m (−26.02 dB) => 101.98 dB
    const single = calculateSystemSpl({
      sensitivityDb: 98,
      powerWatts: 1000,
      distance: 20,
      unit: 'm',
      boxes: 1,
      targetSplDb: 95,
    });
    expect(single.powerGainDb).toBeCloseTo(30, 6);
    expect(single.singleBoxAt1mDb).toBeCloseTo(128, 6);
    expect(single.distanceLossDb).toBeCloseTo(26.0206, 4);
    expect(single.totalSplAtDistanceDb).toBeCloseTo(101.9794, 4);
    expect(single.headroomDb).toBeCloseTo(6.9794, 4);
    expect(single.headroomStatus).toBe('moderate');

    // Adding 2nd box: +3.01 dB incoherent, +6.02 dB coherent (e.g. coupled subs)
    const twoCoherent = calculateSystemSpl({
      sensitivityDb: 98,
      powerWatts: 1000,
      distance: 20,
      boxes: 2,
      coupling: 'coherent',
      targetSplDb: 95,
    });
    expect(twoCoherent.incoherentBoxesGainDb).toBeCloseTo(3.0103, 4);
    expect(twoCoherent.coherentBoxesGainDb).toBeCloseTo(6.0206, 4);
    expect(twoCoherent.totalSplAtDistanceDb).toBeCloseTo(108, 3);
    expect(twoCoherent.headroomDb).toBeCloseTo(13, 2);
    expect(twoCoherent.headroomStatus).toBe('healthy');

    //Falloff curve generates finite points
    const curve = splFalloffCurve(128, 30, 25);
    expect(curve).toHaveLength(25);
    expect(curve.every((p) => Number.isFinite(p.splDb) && p.distanceM > 0)).toBe(true);
  });

  it('rejects invalid power, distance, or box count', () => {
    expect(() => splAtDistance(100, 0, 10)).toThrow(RangeError);
    expect(() => splAtDistance(100, 1, -5)).toThrow(RangeError);
    expect(() => calculateSystemSpl({ sensitivityDb: 98, powerWatts: 0, distance: 10 })).toThrow(RangeError);
    expect(() => calculateSystemSpl({ sensitivityDb: 98, powerWatts: 500, distance: 0 })).toThrow(RangeError);
    expect(() => calculateSystemSpl({ sensitivityDb: 98, powerWatts: 500, distance: 10, boxes: 0 })).toThrow(
      RangeError,
    );
  });
});
