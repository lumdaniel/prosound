import type { EqBand, EqBandType } from '@/lib/types';
import { describeFrequency, octavesToQ, qToOctaves } from '@/lib/audio/eq';
import { clamp, formatHz, round } from '@/lib/utils';

export const BAND_LABELS = ['Low', 'Low-Mid', 'High-Mid', 'High'] as const;

export const EQ_BAND_TYPES: { value: EqBandType; short: string; label: string; usesGain: boolean }[] = [
  { value: 'LCut', short: 'LCut', label: 'Low Cut (12 dB/oct HPF)', usesGain: false },
  { value: 'LShv', short: 'LShv', label: 'Low Shelf', usesGain: true },
  { value: 'PEQ', short: 'PEQ', label: 'Parametric Bell (PEQ)', usesGain: true },
  { value: 'VEQ', short: 'VEQ', label: 'Vintage Proportional Bell (VEQ)', usesGain: true },
  { value: 'HShv', short: 'HShv', label: 'High Shelf', usesGain: true },
  { value: 'HCut', short: 'HCut', label: 'High Cut (12 dB/oct LPF)', usesGain: false },
];

/**
 * Maps a frequency in Hz (20..20000) to a 0..100 percentage matching EqCurve's exact logarithmic x-axis.
 */
export function freqToPercent(freq: number, fMin = 20, fMax = 20000): number {
  const f = clamp(freq, fMin, fMax);
  return (Math.log10(f / fMin) / Math.log10(fMax / fMin)) * 100;
}

/**
 * Format Q as bandwidth in octaves (e.g. "1.01 oct").
 */
export function formatBandwidthOctaves(q: number): string {
  const oct = qToOctaves(clamp(q, 0.3, 10));
  return `${round(oct, 2).toFixed(2)} oct`;
}

/**
 * Convert octaves back to clamped M32 Q (0.3..10).
 */
export function clampedOctavesToQ(octaves: number): number {
  const q = octavesToQ(clamp(octaves, 0.14, 3.6));
  return round(clamp(q, 0.3, 10), 2);
}

export interface EqMoveDescription {
  region: string;
  boostEffect: string;
  cutEffect: string;
  currentMoveSummary: string;
  tone: 'cut' | 'boost' | 'filter' | 'flat';
}

/**
 * Produces live engineering commentary for a channel EQ band:
 * uses describeFrequency(f) from src/lib/audio/eq.ts plus specific boost/cut sonic guidance.
 */
export function describeEqMove(band: EqBand): EqMoveDescription {
  const region = describeFrequency(band.freq);
  const f = band.freq;

  let boostEffect: string;
  let cutEffect: string;

  if (f < 60) {
    boostEffect =
      'Adds physical subwoofer chest impact on kick or 5-string bass, but quickly eats amplifier headroom and excites room modes.';
    cutEffect =
      'Strips sub-sonic stage rumble, HVAC drone, and wasted cone excursion so PA subwoofers hit tighter and cleaner.';
  } else if (f < 250) {
    boostEffect =
      'Reinforces fundamental warmth, drum body, and bass note fullness; over-boosting makes the mix boomy and sluggish.';
    cutEffect =
      'Tames cardioid close-mic proximity boom, acoustic guitar body feedback, and thick left-hand keyboard buildup.';
  } else if (f < 500) {
    boostEffect =
      'Thickens thin or distant sources, though boosting here rarely helps in live rooms and easily causes boxy "cardboard" mud.';
    cutEffect =
      'Unveils immediate mix clarity by scooping hollow drum-shell boxiness and muffled lower-mid congestion.';
  } else if (f < 2000) {
    boostEffect =
      'Pushes bass finger growl or midrange instrument bark forward, but excess quickly sounds nasal, honky, or horn-like.';
    cutEffect =
      'Removes nasal vocal resonance, piezo pickup "quack", and midrange clutter so lead elements sit naturally.';
  } else if (f < 4000) {
    boostEffect =
      'Maximises speech intelligibility, kick beater click, and snare crack—use sparingly because human ears fatigue fastest here.';
    cutEffect =
      'Softens piercing vocal belt glare, ice-pick guitar cab bite, and harsh crash-cymbal clang while reducing feedback risk.';
  } else if (f < 8000) {
    boostEffect =
      'Sharpens consonant definition, acoustic string edge, and snare-wire snap, though excess accentuates "S/T" sibilance.';
    cutEffect =
      'Tames sharp vocal sibilance, brittle string squeak, and plastic beater click.';
  } else {
    boostEffect =
      'Opens up silky breath air, cymbal shimmer, and hi-fi spaciousness above the harshness zone (watch for cymbal bleed).';
    cutEffect =
      'Rolls off amplifier hiss, digital amp-sim fizz, and high-frequency stage bleed on close drum mics.';
  }

  const hz = formatHz(f);
  const oct = formatBandwidthOctaves(band.q);

  if (band.type === 'LCut') {
    return {
      region,
      boostEffect,
      cutEffect,
      tone: 'filter',
      currentMoveSummary: `Low-Cut filter rolling off below ${hz} at 12 dB/oct — clears low-frequency energy and tightens headroom.`,
    };
  }

  if (band.type === 'HCut') {
    return {
      region,
      boostEffect,
      cutEffect,
      tone: 'filter',
      currentMoveSummary: `High-Cut filter rolling off above ${hz} at 12 dB/oct — tames top-end fizz, hiss, and cymbal spill.`,
    };
  }

  if (Math.abs(band.gain) < 0.25) {
    return {
      region,
      boostEffect,
      cutEffect,
      tone: 'flat',
      currentMoveSummary: `Band parked flat (0.0 dB) at ${hz} (${band.type}, Q ${band.q.toFixed(2)} / ${oct}) — drag handle up to boost or down to cut.`,
    };
  }

  const widthDesc =
    band.type === 'LShv' || band.type === 'HShv'
      ? band.type === 'LShv'
        ? 'broad low-shelf tilt'
        : 'broad high-shelf tilt'
      : band.q >= 3.5
        ? `surgical narrow notch (${oct})`
        : band.q >= 1.4
          ? `focused medium bell (${oct})`
          : `wide musical bell (${oct})`;

  if (band.gain < 0) {
    return {
      region,
      boostEffect,
      cutEffect,
      tone: 'cut',
      currentMoveSummary: `Cutting ${band.gain.toFixed(1)} dB at ${hz} with a ${widthDesc} — subtractive cleanup that increases clarity and headroom.`,
    };
  }

  return {
    region,
    boostEffect,
    cutEffect,
    tone: 'boost',
    currentMoveSummary: `Boosting +${band.gain.toFixed(1)} dB at ${hz} with a ${widthDesc} — verify with A/B bypass that tonal detail improved without harshness.`,
  };
}
