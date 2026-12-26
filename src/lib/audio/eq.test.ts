import { describe, expect, it } from 'vitest';
import {
  bandResponseDb,
  channelResponse,
  compressorGainReduction,
  compressorOut,
  describeFrequency,
  gateOut,
  hpfResponseDb,
  octavesToQ,
  qToOctaves,
} from './eq';

describe('EQ & dynamics core audio maths', () => {
  it('computes 0 dB flat response when all PEQ gains are 0 dB and HPF is off', () => {
    const curve = channelResponse(
      {
        on: true,
        bands: [
          { type: 'LShv', freq: 100, gain: 0, q: 0.7 },
          { type: 'PEQ', freq: 400, gain: 0, q: 1.4 },
          { type: 'PEQ', freq: 2500, gain: 0, q: 1.4 },
          { type: 'HShv', freq: 10000, gain: 0, q: 0.7 },
        ],
      },
      { hpfOn: false, points: 32 },
    );
    for (const pt of curve) {
      expect(Math.abs(pt.db)).toBeLessThan(1e-4);
    }
  });

  it('produces exact peak gain at centre frequency for PEQ', () => {
    const atCentre = bandResponseDb({ type: 'PEQ', freq: 1000, gain: 6, q: 2 }, 1000);
    expect(atCentre).toBeCloseTo(6, 1);
    const cutAtCentre = bandResponseDb({ type: 'PEQ', freq: 350, gain: -4.5, q: 1.8 }, 350);
    expect(cutAtCentre).toBeCloseTo(-4.5, 1);
  });

  it('attenuates -3 dB at Butterworth HPF cutoff frequency', () => {
    const atCutoff = hpfResponseDb(100, 100);
    expect(atCutoff).toBeCloseTo(-3.01, 1);
    expect(hpfResponseDb(100, 25)).toBeLessThan(-20);
    expect(Math.abs(hpfResponseDb(100, 4000))).toBeLessThan(0.05);
  });

  it('round-trips Q and octave bandwidth conversions', () => {
    const q = octavesToQ(1);
    expect(q).toBeCloseTo(1.414, 2);
    expect(qToOctaves(q)).toBeCloseTo(1, 3);
  });

  it('computes hard-knee and soft-knee compressor transfer curves accurately', () => {
    // Below threshold (-30 dB input, -20 dB threshold, hard knee)
    expect(compressorOut(-30, -20, 4, 0, 0)).toBeCloseTo(-30, 3);
    // 12 dB above threshold at 4:1 => threshold + 3 dB = -17 dB (+2 dB makeup => -15 dB)
    expect(compressorOut(-8, -20, 4, 0, 2)).toBeCloseTo(-15, 3);
    expect(compressorGainReduction(-8, -20, 4, 0)).toBeCloseTo(9, 3);
    // Soft knee introduces gentle reduction right at threshold
    expect(compressorGainReduction(-20, -20, 4, 2)).toBeGreaterThan(0);
  });

  it('computes gate and expander attenuation below threshold', () => {
    expect(gateOut(-10, -30, 40, 'GATE')).toBe(-10);
    expect(gateOut(-35, -30, 40, 'GATE')).toBe(-75);
    expect(gateOut(-35, -30, 40, 'EXP2')).toBe(-40);
  });

  it('describes frequency bands meaningfully', () => {
    expect(describeFrequency(45)).toContain('Sub-bass');
    expect(describeFrequency(350)).toContain('Low-mids');
    expect(describeFrequency(3000)).toContain('Upper-mids');
    expect(describeFrequency(12000)).toContain('Air');
  });
});
