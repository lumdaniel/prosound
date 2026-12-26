import { describe, expect, it } from 'vitest';
import { FX_CONCEPTS, FX_LIBRARY, bpmToMs, generateEchoTaps, reverbEnvelopeAt, tapIntervalsToBpm } from '@/data/fx';

describe('M32 FX Reference Library completeness & DSP helpers', () => {
  it('contains all 13 required M32 reverb, delay and dynamics processors with all 9 sections and male/female vocal presets', () => {
    const requiredNames = [
      'Hall Reverb',
      'Vintage Room',
      'Plate Reverb',
      'Room Reverb',
      'Ambience',
      'Stereo Delay',
      'Dual Delay',
      '3-Tap Delay',
      'Vintage Delay',
      'Stereo Leisure Compressor',
      'Compressor',
      'Expander',
      'Gate',
    ];
    for (const name of requiredNames) {
      const fx = FX_LIBRARY.find((f) => f.name === name);
      expect(fx, `Missing effect: ${name}`).toBeDefined();
      expect(fx!.whatItDoes.length).toBeGreaterThan(30);
      expect(fx!.howItChangesSound.length).toBeGreaterThan(30);
      expect(fx!.whenToUse.length).toBeGreaterThan(0);
      expect(fx!.whenNotToUse.length).toBeGreaterThan(0);
      expect(fx!.importantParameters.length).toBeGreaterThan(0);
      expect(fx!.parameters.length).toBeGreaterThanOrEqual(4);
      expect(fx!.practicalExamples.length).toBeGreaterThan(0);
      expect(fx!.commonMistakes.length).toBeGreaterThan(0);
      expect(fx!.startingSettings.some((s) => s.sourceKind === 'male-vocal')).toBe(true);
      expect(fx!.startingSettings.some((s) => s.sourceKind === 'female-vocal')).toBe(true);
    }
    expect(FX_CONCEPTS.length).toBeGreaterThanOrEqual(6);
  });

  it('converts BPM to rhythmic delay times and detects tap tempo accurately', () => {
    expect(bpmToMs(120, '1/4')).toBe(500);
    expect(bpmToMs(120, 'dotted-1/8')).toBe(375);
    expect(bpmToMs(120, '1/8')).toBe(250);
    expect(bpmToMs(0, '1/4')).toBe(0);
    expect(tapIntervalsToBpm([1000, 1500, 2000, 2500])).toBe(120);
    expect(generateEchoTaps(300, 50, 4, 15).length).toBeGreaterThan(2);
    expect(reverbEnvelopeAt(10, 30, 1.8)).toBe(0);
    expect(reverbEnvelopeAt(50, 30, 1.8)).toBeGreaterThan(0.5);
  });
});
