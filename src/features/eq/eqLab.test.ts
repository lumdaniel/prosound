import { describe, expect, it } from 'vitest';
import { EQ_CONCEPTS, INSTRUMENT_EQ_EXAMPLES } from '@/data/eqExamples';
import { generateTestEnvelope, simulateCompressorEnvelope, simulateGateEnvelope } from './dynamicsSim';
import { describeEqMove, freqToPercent } from './eqHelpers';

describe('Channel EQ & Dynamics Learning Centre data & simulators', () => {
  it('provides all 10 required instrument examples within M32 hardware bounds', () => {
    expect(INSTRUMENT_EQ_EXAMPLES.length).toBe(10);
    for (const ex of INSTRUMENT_EQ_EXAMPLES) {
      expect(ex.hpf.freq).toBeGreaterThanOrEqual(20);
      expect(ex.hpf.freq).toBeLessThanOrEqual(400);
      expect(ex.bands.length).toBe(4);
      for (const b of ex.bands) {
        expect(b.freq).toBeGreaterThanOrEqual(20);
        expect(b.freq).toBeLessThanOrEqual(20000);
        expect(b.gain).toBeGreaterThanOrEqual(-15);
        expect(b.gain).toBeLessThanOrEqual(15);
        expect(b.q).toBeGreaterThanOrEqual(0.3);
        expect(b.q).toBeLessThanOrEqual(10);
      }
    }
    expect(EQ_CONCEPTS.length).toBe(15);
  });

  it('simulates compressor gain reduction and gate attenuation over time', () => {
    const env = generateTestEnvelope('snare', 1000, 10);
    const comp = simulateCompressorEnvelope(env, {
      threshold: -25,
      ratio: 4,
      knee: 2,
      attack: 10,
      release: 100,
      makeup: 2,
    });
    expect(comp.some((p) => p.grDb > 2)).toBe(true);

    const gated = simulateGateEnvelope(env, {
      mode: 'GATE',
      threshold: -25,
      range: 30,
      attack: 1,
      hold: 40,
      release: 120,
    });
    expect(gated.some((p) => p.state === 'OPEN')).toBe(true);
    expect(gated.some((p) => p.state === 'CLOSED')).toBe(true);
    expect(freqToPercent(20)).toBeCloseTo(0, 2);
    expect(freqToPercent(20000)).toBeCloseTo(100, 2);
    expect(describeEqMove({ type: 'PEQ', freq: 350, gain: -3, q: 2 }).tone).toBe('cut');
  });
});
