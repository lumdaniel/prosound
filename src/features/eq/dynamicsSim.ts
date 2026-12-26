import type { CompSettings, GateMode, GateSettings } from '@/lib/types';
import { compressorGainReduction, gateOut } from '@/lib/audio/eq';
import { clamp } from '@/lib/utils';

export type DynamicsSignalKind = 'snare' | 'vocal' | 'bass';

export interface EnvelopeSample {
  timeMs: number;
  inputDb: number;
}

export interface CompSimPoint {
  timeMs: number;
  inputDb: number;
  outputDb: number;
  /** Positive dB of gain reduction (0 = no reduction) */
  grDb: number;
}

export type GateStageState = 'OPEN' | 'HOLD' | 'CLOSING' | 'CLOSED';

export interface GateSimPoint {
  timeMs: number;
  inputDb: number;
  outputDb: number;
  /** Positive dB of attenuation applied by gate/expander/ducker */
  attenDb: number;
  state: GateStageState;
}

/**
 * Generates realistic dBFS input envelopes (-75..0 dB) so engineers can visually
 * inspect how attack, hold, release, threshold, and ratio shape live transients.
 */
export function generateTestEnvelope(
  kind: DynamicsSignalKind,
  durationMs = 2400,
  dtMs = 6,
): EnvelopeSample[] {
  const out: EnvelopeSample[] = [];
  const steps = Math.max(2, Math.floor(durationMs / dtMs));

  for (let i = 0; i < steps; i++) {
    const t = i * dtMs;
    let db = -54; // realistic stage noise / bleed floor

    if (kind === 'snare') {
      // Three drum hits (two loud backbeats + one medium ghost/fill hit) over a -50 dB hi-hat bleed floor
      const bleed = -50 + Math.sin(t * 0.045) * 2.2 + Math.cos(t * 0.11) * 1.4;
      db = bleed;
      const hits = [
        { at: 220, peak: -3, bodyDecay: 95 },
        { at: 980, peak: -14, bodyDecay: 80 }, // softer ghost/medium hit
        { at: 1580, peak: -1.5, bodyDecay: 110 },
      ];
      for (const h of hits) {
        const dt = t - h.at;
        if (dt >= 0 && dt < 650) {
          // Ultra-fast 4ms rise, sharp stick spike + shell decay
          const rise = dt < 4 ? dt / 4 : 1;
          const transient = Math.exp(-dt / 18) * 9;
          const shell = Math.exp(-dt / h.bodyDecay) * (h.peak - bleed - 9);
          const hitDb = bleed + rise * (transient + Math.max(0, shell));
          db = Math.max(db, hitDb);
        }
      }
    } else if (kind === 'vocal') {
      // Sung phrase: soft intake -> verse syllable -> sustained loud chorus belt -> gentle tail -> bleed gap
      const floor = -55 + Math.sin(t * 0.03) * 1.5;
      db = floor;
      const phrases = [
        { start: 180, len: 420, peak: -17, vibrato: 1.2 },
        { start: 760, len: 760, peak: -4.5, vibrato: 1.8 }, // belted chorus swell
        { start: 1680, len: 380, peak: -22, vibrato: 0.9 }, // soft ending word
      ];
      for (const p of phrases) {
        const u = (t - p.start) / p.len;
        if (u >= 0 && u <= 1) {
          const env = Math.sin(Math.PI * Math.pow(u, 0.72));
          const vib = Math.sin(t * 0.035) * p.vibrato * u;
          const level = floor + env * (p.peak - floor) + vib;
          db = Math.max(db, level);
        }
      }
    } else {
      // Picked/plucked bass notes: distinct pluck transient + warm sustained note plateau
      const floor = -58 + Math.sin(t * 0.02) * 1.0;
      db = floor;
      const notes = [
        { at: 140, len: 480, peak: -8, sustainOffset: 6 },
        { at: 720, len: 440, peak: -13, sustainOffset: 5 },
        { at: 1260, len: 520, peak: -4, sustainOffset: 6.5 },
        { at: 1880, len: 360, peak: -11, sustainOffset: 5 },
      ];
      for (const n of notes) {
        const dt = t - n.at;
        if (dt >= 0 && dt <= n.len) {
          const rise = dt < 6 ? dt / 6 : 1;
          const pluck = Math.exp(-dt / 26) * n.sustainOffset;
          const tail = dt > n.len - 70 ? (n.len - dt) / 70 : 1;
          const sustain = (n.peak - n.sustainOffset - floor) * Math.exp(-dt / 900) * tail;
          const noteDb = floor + rise * (pluck + Math.max(0, sustain));
          db = Math.max(db, noteDb);
        }
      }
    }

    out.push({ timeMs: t, inputDb: clamp(db, -75, 0) });
  }

  return out;
}

/**
 * Time-domain compressor envelope simulator using standard 1-pole attack/release ballistics.
 * Scaled so ~90% of step response settles within the nominal attack/release time (tau = T / 2.2).
 */
export function simulateCompressorEnvelope(
  points: EnvelopeSample[],
  settings: Pick<CompSettings, 'threshold' | 'ratio' | 'knee' | 'attack' | 'release' | 'makeup'>,
): CompSimPoint[] {
  if (points.length === 0) return [];
  const dtMs = points.length > 1 ? Math.max(0.5, points[1].timeMs - points[0].timeMs) : 5;
  const attTau = Math.max(0, settings.attack) / 2.2;
  const relTau = Math.max(1, settings.release) / 2.2;
  const attAlpha = attTau <= 0.08 ? 1 : 1 - Math.exp(-dtMs / attTau);
  const relAlpha = relTau <= 0.08 ? 1 : 1 - Math.exp(-dtMs / relTau);

  let currentGr = 0;
  return points.map((p) => {
    const targetGr = Math.max(
      0,
      compressorGainReduction(p.inputDb, settings.threshold, settings.ratio, settings.knee),
    );
    const alpha = targetGr > currentGr ? attAlpha : relAlpha;
    currentGr = currentGr + alpha * (targetGr - currentGr);
    if (currentGr < 0.01) currentGr = 0;

    return {
      timeMs: p.timeMs,
      inputDb: p.inputDb,
      outputDb: clamp(p.inputDb - currentGr + settings.makeup, -80, 12),
      grDb: currentGr,
    };
  });
}

/**
 * Time-domain noise gate / downward expander / ducker simulator with Attack, Hold, and Release stages.
 */
export function simulateGateEnvelope(
  points: EnvelopeSample[],
  settings: {
    mode: GateMode;
    threshold: number;
    range: number;
    attack: number;
    hold: number;
    release: number;
  },
): GateSimPoint[] {
  if (points.length === 0) return [];
  const dtMs = points.length > 1 ? Math.max(0.5, points[1].timeMs - points[0].timeMs) : 5;
  const attTau = Math.max(0, settings.attack) / 2.2;
  const relTau = Math.max(1, settings.release) / 2.2;
  const attAlpha = attTau <= 0.08 ? 1 : 1 - Math.exp(-dtMs / attTau);
  const relAlpha = relTau <= 0.08 ? 1 : 1 - Math.exp(-dtMs / relTau);

  const isDucker = settings.mode === 'DUCK';
  // Start in steady state matching the first sample
  const firstStaticOut = gateOut(points[0].inputDb, settings.threshold, settings.range, settings.mode);
  let currentAtten = clamp(points[0].inputDb - firstStaticOut, 0, settings.range);
  let holdRemaining = 0;

  return points.map((p) => {
    const staticOut = gateOut(p.inputDb, settings.threshold, settings.range, settings.mode);
    const targetAtten = clamp(p.inputDb - staticOut, 0, settings.range);
    let state: GateStageState = 'CLOSED';

    if (!isDucker) {
      const triggered = p.inputDb >= settings.threshold;
      if (triggered) {
        holdRemaining = settings.hold;
        // Gate opening toward 0 dB attenuation
        currentAtten = currentAtten + attAlpha * (targetAtten - currentAtten);
        state = 'OPEN';
      } else if (holdRemaining > 0 && currentAtten < settings.range - 0.5) {
        // Hold stage keeps the gate at its open attenuation before release starts
        holdRemaining = Math.max(0, holdRemaining - dtMs);
        state = 'HOLD';
      } else {
        holdRemaining = 0;
        const alpha = targetAtten > currentAtten ? relAlpha : attAlpha;
        currentAtten = currentAtten + alpha * (targetAtten - currentAtten);
        state = currentAtten >= settings.range - 0.5 ? 'CLOSED' : 'CLOSING';
      }
    } else {
      // Ducker attenuates when input exceeds threshold, holds, then recovers
      const triggered = p.inputDb > settings.threshold;
      if (triggered) {
        holdRemaining = settings.hold;
        currentAtten = currentAtten + attAlpha * (targetAtten - currentAtten);
        state = 'OPEN'; // Ducker active
      } else if (holdRemaining > 0 && currentAtten > 0.5) {
        holdRemaining = Math.max(0, holdRemaining - dtMs);
        state = 'HOLD';
      } else {
        holdRemaining = 0;
        currentAtten = currentAtten + relAlpha * (0 - currentAtten);
        state = currentAtten <= 0.5 ? 'CLOSED' : 'CLOSING';
      }
    }

    currentAtten = clamp(currentAtten, 0, settings.range);
    return {
      timeMs: p.timeMs,
      inputDb: p.inputDb,
      outputDb: clamp(p.inputDb - currentAtten, -90, 6),
      attenDb: currentAtten,
      state,
    };
  });
}
