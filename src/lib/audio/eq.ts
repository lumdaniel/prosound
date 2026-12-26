import type { ChannelEq, EqBand, EqBandType } from '../types';

/**
 * EQ frequency-response maths using RBJ "Audio EQ Cookbook" biquads.
 * Evaluated at a high virtual sample rate so the curves closely match the
 * analog-prototype shapes a console displays.
 */
export const EQ_FS = 192_000;

export interface Biquad {
  b0: number;
  b1: number;
  b2: number;
  a0: number;
  a1: number;
  a2: number;
}

export type FilterKind = 'peak' | 'lowshelf' | 'highshelf' | 'highpass' | 'lowpass';

export function bandKind(type: EqBandType): FilterKind {
  switch (type) {
    case 'LCut':
      return 'highpass';
    case 'HCut':
      return 'lowpass';
    case 'LShv':
      return 'lowshelf';
    case 'HShv':
      return 'highshelf';
    case 'PEQ':
    case 'VEQ':
    default:
      return 'peak';
  }
}

export function biquad(kind: FilterKind, freq: number, gainDb: number, q: number, fs = EQ_FS): Biquad {
  const A = Math.pow(10, gainDb / 40);
  const w0 = (2 * Math.PI * Math.min(freq, fs / 2.01)) / fs;
  const cos = Math.cos(w0);
  const sin = Math.sin(w0);
  const Q = Math.max(0.05, q);
  const alpha = sin / (2 * Q);
  switch (kind) {
    case 'peak':
      return { b0: 1 + alpha * A, b1: -2 * cos, b2: 1 - alpha * A, a0: 1 + alpha / A, a1: -2 * cos, a2: 1 - alpha / A };
    case 'lowshelf': {
      const s = 2 * Math.sqrt(A) * alpha;
      return {
        b0: A * (A + 1 - (A - 1) * cos + s),
        b1: 2 * A * (A - 1 - (A + 1) * cos),
        b2: A * (A + 1 - (A - 1) * cos - s),
        a0: A + 1 + (A - 1) * cos + s,
        a1: -2 * (A - 1 + (A + 1) * cos),
        a2: A + 1 + (A - 1) * cos - s,
      };
    }
    case 'highshelf': {
      const s = 2 * Math.sqrt(A) * alpha;
      return {
        b0: A * (A + 1 + (A - 1) * cos + s),
        b1: -2 * A * (A - 1 + (A + 1) * cos),
        b2: A * (A + 1 + (A - 1) * cos - s),
        a0: A + 1 - (A - 1) * cos + s,
        a1: 2 * (A - 1 - (A + 1) * cos),
        a2: A + 1 - (A - 1) * cos - s,
      };
    }
    case 'highpass':
      return { b0: (1 + cos) / 2, b1: -(1 + cos), b2: (1 + cos) / 2, a0: 1 + alpha, a1: -2 * cos, a2: 1 - alpha };
    case 'lowpass':
      return { b0: (1 - cos) / 2, b1: 1 - cos, b2: (1 - cos) / 2, a0: 1 + alpha, a1: -2 * cos, a2: 1 - alpha };
  }
}

/** Magnitude response of a biquad in dB at frequency f. */
export function biquadDb(c: Biquad, f: number, fs = EQ_FS): number {
  const w = (2 * Math.PI * f) / fs;
  const cos1 = Math.cos(w);
  const sin1 = Math.sin(w);
  const cos2 = Math.cos(2 * w);
  const sin2 = Math.sin(2 * w);
  const nr = c.b0 + c.b1 * cos1 + c.b2 * cos2;
  const ni = -(c.b1 * sin1 + c.b2 * sin2);
  const dr = c.a0 + c.a1 * cos1 + c.a2 * cos2;
  const di = -(c.a1 * sin1 + c.a2 * sin2);
  const mag = Math.sqrt((nr * nr + ni * ni) / (dr * dr + di * di));
  return 20 * Math.log10(Math.max(mag, 1e-9));
}

/** Response (dB) of a single M32-style band at frequency f. */
export function bandResponseDb(band: EqBand, f: number): number {
  const kind = bandKind(band.type);
  // VEQ ("vintage") behaves like a broader, gain-interactive bell.
  const q = band.type === 'VEQ' ? Math.max(0.3, band.q * (0.5 + Math.abs(band.gain) / 30)) : band.q;
  // Cut filters use a Butterworth Q for a smooth 12 dB/oct slope.
  const effQ = kind === 'highpass' || kind === 'lowpass' ? 0.707 : q;
  return biquadDb(biquad(kind, band.freq, band.gain, effQ), f);
}

/** Response of the channel HPF (12 dB/oct Butterworth). */
export function hpfResponseDb(freq: number, f: number): number {
  return biquadDb(biquad('highpass', freq, 0, 0.707), f);
}

/** Log-spaced frequency grid from 20 Hz to 20 kHz. */
export function freqGrid(points = 240, fMin = 20, fMax = 20000): number[] {
  const out: number[] = [];
  for (let i = 0; i < points; i++) out.push(fMin * Math.pow(fMax / fMin, i / (points - 1)));
  return out;
}

/** Total channel response (EQ bands + optional HPF) across a frequency grid. */
export function channelResponse(
  eq: Pick<ChannelEq, 'on' | 'bands'> | { on: boolean; bands: EqBand[] },
  opts: { hpfOn?: boolean; hpfFreq?: number; points?: number } = {},
): { f: number; db: number }[] {
  const grid = freqGrid(opts.points ?? 240);
  return grid.map((f) => {
    let db = 0;
    if (eq.on) for (const b of eq.bands) db += bandResponseDb(b, f);
    if (opts.hpfOn && opts.hpfFreq) db += hpfResponseDb(opts.hpfFreq, f);
    return { f, db };
  });
}

/** Convert a bandwidth in octaves to Q, and back. */
export const octavesToQ = (n: number) => Math.sqrt(Math.pow(2, n)) / (Math.pow(2, n) - 1);
export const qToOctaves = (q: number) => (2 / Math.LN2) * Math.asinh(1 / (2 * q));

/** Frequency-band naming used by the learning centre. */
export function describeFrequency(f: number): string {
  if (f < 60) return 'Sub-bass – felt more than heard (kick/bass fundamentals, rumble)';
  if (f < 250) return 'Bass – warmth and body; too much sounds boomy';
  if (f < 500) return 'Low-mids – fullness; excess sounds muddy or boxy';
  if (f < 2000) return 'Mids – presence of most instruments; excess sounds honky/nasal';
  if (f < 4000) return 'Upper-mids – intelligibility and attack; excess sounds harsh';
  if (f < 8000) return 'Presence – clarity, consonants and sibilance region';
  return 'Air / brilliance – sparkle and openness; excess sounds hissy';
}

/* ------------------------------------------------------------------ */
/* Dynamics static curves                                              */
/* ------------------------------------------------------------------ */

/** Knee value (M32 0..5) mapped to a soft-knee width in dB (approximation for visualisation). */
export const kneeWidthDb = (knee: number) => knee * 5;

/** Compressor static transfer curve: output level for a given input level (dB). */
export function compressorOut(input: number, threshold: number, ratio: number, knee = 0, makeup = 0): number {
  const W = kneeWidthDb(knee);
  let out: number;
  if (W > 0 && 2 * Math.abs(input - threshold) <= W) {
    const x = input - threshold + W / 2;
    out = input + ((1 / ratio - 1) * x * x) / (2 * W);
  } else if (input > threshold) {
    out = threshold + (input - threshold) / ratio;
  } else {
    out = input;
  }
  return out + makeup;
}

/** Gain reduction (positive dB) applied by the compressor for an input level. */
export function compressorGainReduction(input: number, threshold: number, ratio: number, knee = 0): number {
  return input - compressorOut(input, threshold, ratio, knee, 0);
}

/** Gate / expander static curve. */
export function gateOut(input: number, threshold: number, range: number, mode: 'GATE' | 'EXP2' | 'EXP3' | 'EXP4' | 'DUCK' = 'GATE'): number {
  if (mode === 'DUCK') {
    // Ducker: attenuates when the (key) signal is ABOVE threshold.
    return input > threshold ? input - range : input;
  }
  if (input >= threshold) return input;
  if (mode === 'GATE') return input - range;
  const ratio = mode === 'EXP2' ? 2 : mode === 'EXP3' ? 3 : 4;
  const expanded = threshold + (input - threshold) * ratio;
  return Math.max(expanded, input - range);
}
