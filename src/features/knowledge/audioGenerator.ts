import { clamp } from '@/lib/utils';

export type SignalMode = 'pink' | 'white' | 'sine' | 'sweep';

/** Convert dBFS (-90..0) to linear Web Audio gain (0..1). */
export function dbToGain(db: number): number {
  if (db <= -90) return 0;
  const clamped = clamp(db, -90, 0);
  return Math.pow(10, clamped / 20);
}

/** Instantaneous frequency (Hz) at normalized progress t in [0, 1] of a logarithmic sweep. */
export function logSweepFreqAt(progress: number, fStart = 20, fEnd = 20000): number {
  const t = clamp(progress, 0, 1);
  return fStart * Math.pow(fEnd / fStart, t);
}

/** Deterministic fast PRNG (Mulberry32) when a seed is provided, else Math.random. */
function makeRng(seed?: number): () => number {
  if (seed === undefined) return Math.random;
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Equal-power crossfade at the end of a looping buffer so loop wrap-around never clicks. */
function crossfadeLoopTail(buf: Float32Array, fadeSamples = 2048) {
  const n = buf.length;
  const f = Math.min(fadeSamples, Math.floor(n / 8));
  if (f < 4) return;
  for (let i = 0; i < f; i++) {
    const alpha = i / f; // 0 -> 1
    const fadeOut = Math.cos(alpha * Math.PI * 0.5);
    const fadeIn = Math.sin(alpha * Math.PI * 0.5);
    const tailIdx = n - f + i;
    buf[i] = buf[i] * fadeIn + buf[tailIdx] * fadeOut;
  }
}

/**
 * Fills `out` with RMS-calibrated white noise (equal energy per Hz),
 * bounded strictly within [-0.95, 0.95].
 */
export function fillWhiteNoiseBuffer(out: Float32Array, seed?: number): void {
  const rng = makeRng(seed);
  // Sum of 3 uniform randoms approximates Gaussian crest factor nicely and avoids harsh flat rail hits
  for (let i = 0; i < out.length; i++) {
    const r = (rng() + rng() + rng()) / 1.5 - 1; // [-1, 1]
    out[i] = clamp(r * 0.5, -0.95, 0.95);
  }
  crossfadeLoopTail(out);
}

/**
 * Fills `out` with calibrated Pink Noise (-3 dB/octave, equal energy per octave)
 * using Paul Kellet's 7-pole pinking filter (±0.05 dB accuracy across 20 Hz – 20 kHz).
 */
export function fillPinkNoiseBuffer(out: Float32Array, seed?: number): void {
  const rng = makeRng(seed);
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  let b3 = 0;
  let b4 = 0;
  let b5 = 0;
  let b6 = 0;

  const step = () => {
    const white = rng() * 2 - 1;
    b0 = 0.99886 * b0 + white * 0.0555179;
    b1 = 0.99332 * b1 + white * 0.0750759;
    b2 = 0.96900 * b2 + white * 0.1538520;
    b3 = 0.86650 * b3 + white * 0.3104856;
    b4 = 0.55000 * b4 + white * 0.5329522;
    b5 = -0.7616 * b5 - white * 0.0168980;
    const pink = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
    b6 = white * 0.115926;
    return pink;
  };

  // Warm up low-frequency poles so buffer starts at steady-state zero-mean
  for (let w = 0; w < 2048; w++) step();

  let maxAbs = 1e-6;
  for (let i = 0; i < out.length; i++) {
    const v = step();
    out[i] = v;
    const a = Math.abs(v);
    if (a > maxAbs) maxAbs = a;
  }

  // Normalize peak to 0.82 so crest factor (~12 dB) matches sine/white safely without digital clip
  const scale = 0.82 / maxAbs;
  for (let i = 0; i < out.length; i++) {
    out[i] = clamp(out[i] * scale, -0.95, 0.95);
  }
  crossfadeLoopTail(out);
}

/* ------------------------------------------------------------------ */
/* Web Audio Engine (Internal Generator + Output Analyser ONLY)        */
/* ------------------------------------------------------------------ */
export class SignalGeneratorEngine {
  private ctx: AudioContext | null = null;
  private gainNode: GainNode | null = null;
  private analyserNode: AnalyserNode | null = null;
  private sourceNode: OscillatorNode | AudioBufferSourceNode | null = null;
  private pinkBuffer: AudioBuffer | null = null;
  private whiteBuffer: AudioBuffer | null = null;

  private playing = false;
  private mode: SignalMode = 'pink';
  private sineFreq = 1000;
  private levelDb = -24;
  private sweepDuration = 8; // seconds
  private sweepStartTime = 0;
  private sweepTimer: ReturnType<typeof setInterval> | null = null;

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const Ctor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) {
        throw new Error('Web Audio API is not supported in this browser.');
      }
      this.ctx = new Ctor();
      this.gainNode = this.ctx.createGain();
      this.gainNode.gain.value = 0;

      this.analyserNode = this.ctx.createAnalyser();
      this.analyserNode.fftSize = 2048;
      this.analyserNode.smoothingTimeConstant = 0.82;
      this.analyserNode.minDecibels = -90;
      this.analyserNode.maxDecibels = -6;

      // Signal path: Generator Source -> Master Gain -> Internal AnalyserNode -> Speakers/Headphones
      // Never requests navigator.mediaDevices.getUserMedia (zero microphone access).
      this.gainNode.connect(this.analyserNode);
      this.analyserNode.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private clearSweepTimer() {
    if (this.sweepTimer) {
      clearInterval(this.sweepTimer);
      this.sweepTimer = null;
    }
  }

  private stopCurrentSource() {
    this.clearSweepTimer();
    if (this.sourceNode) {
      try {
        this.sourceNode.stop();
      } catch {
        /* already stopped */
      }
      try {
        this.sourceNode.disconnect();
      } catch {
        /* ignore */
      }
      this.sourceNode = null;
    }
  }

  start(opts: { mode: SignalMode; freqHz: number; levelDb: number; sweepSeconds?: number }) {
    const ctx = this.ensureContext();
    this.mode = opts.mode;
    this.sineFreq = clamp(opts.freqHz, 20, 20000);
    this.levelDb = clamp(opts.levelDb, -60, -3);
    this.sweepDuration = opts.sweepSeconds ?? 8;

    this.stopCurrentSource();

    const now = ctx.currentTime;
    const gain = this.gainNode!;
    gain.gain.cancelScheduledValues(now);
    gain.gain.setValueAtTime(Math.max(gain.gain.value, 0.0001), now);
    gain.gain.linearRampToValueAtTime(dbToGain(this.levelDb), now + 0.035);

    if (this.mode === 'pink' || this.mode === 'white') {
      const seconds = 5;
      const length = Math.floor(ctx.sampleRate * seconds);
      if (this.mode === 'pink' && !this.pinkBuffer) {
        this.pinkBuffer = ctx.createBuffer(1, length, ctx.sampleRate);
        fillPinkNoiseBuffer(this.pinkBuffer.getChannelData(0));
      }
      if (this.mode === 'white' && !this.whiteBuffer) {
        this.whiteBuffer = ctx.createBuffer(1, length, ctx.sampleRate);
        fillWhiteNoiseBuffer(this.whiteBuffer.getChannelData(0));
      }
      const bufSrc = ctx.createBufferSource();
      bufSrc.buffer = this.mode === 'pink' ? this.pinkBuffer : this.whiteBuffer;
      bufSrc.loop = true;
      bufSrc.connect(gain);
      bufSrc.start(now);
      this.sourceNode = bufSrc;
    } else if (this.mode === 'sine') {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(this.sineFreq, now);
      osc.connect(gain);
      osc.start(now);
      this.sourceNode = osc;
    } else if (this.mode === 'sweep') {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      const scheduleCycle = () => {
        if (!this.ctx || !(this.sourceNode instanceof OscillatorNode)) return;
        const t0 = this.ctx.currentTime;
        this.sweepStartTime = t0;
        this.sourceNode.frequency.cancelScheduledValues(t0);
        this.sourceNode.frequency.setValueAtTime(20, t0);
        this.sourceNode.frequency.exponentialRampToValueAtTime(20000, t0 + this.sweepDuration);
      };
      osc.connect(gain);
      osc.start(now);
      this.sourceNode = osc;
      scheduleCycle();
      this.sweepTimer = setInterval(scheduleCycle, this.sweepDuration * 1000);
    }

    this.playing = true;
  }

  setFrequency(freqHz: number) {
    this.sineFreq = clamp(freqHz, 20, 20000);
    if (this.playing && this.mode === 'sine' && this.ctx && this.sourceNode instanceof OscillatorNode) {
      this.sourceNode.frequency.setTargetAtTime(this.sineFreq, this.ctx.currentTime, 0.015);
    }
  }

  setLevelDb(db: number) {
    this.levelDb = clamp(db, -60, -3);
    if (this.playing && this.ctx && this.gainNode) {
      this.gainNode.gain.setTargetAtTime(dbToGain(this.levelDb), this.ctx.currentTime, 0.02);
    }
  }

  /** Instantaneous sweep frequency for live LCD readout. */
  getCurrentSweepHz(): number {
    if (!this.playing || this.mode !== 'sweep' || !this.ctx) return 20;
    const elapsed = (this.ctx.currentTime - this.sweepStartTime) % this.sweepDuration;
    return logSweepFreqAt(elapsed / this.sweepDuration, 20, 20000);
  }

  /** Populates `out` with FFT byte magnitudes (0..255) from the generator's internal output tap. */
  readOutputSpectrum(out: Uint8Array<ArrayBuffer>): { sampleRate: number; fftSize: number } | null {
    if (!this.ctx || !this.analyserNode || !this.playing) return null;
    this.analyserNode.getByteFrequencyData(out);
    return { sampleRate: this.ctx.sampleRate, fftSize: this.analyserNode.fftSize };
  }

  stop() {
    this.playing = false;
    this.clearSweepTimer();
    if (this.ctx && this.gainNode) {
      const now = this.ctx.currentTime;
      this.gainNode.gain.cancelScheduledValues(now);
      this.gainNode.gain.setValueAtTime(this.gainNode.gain.value, now);
      this.gainNode.gain.linearRampToValueAtTime(0, now + 0.025);
      const nodeToStop = this.sourceNode;
      this.sourceNode = null;
      setTimeout(() => {
        try {
          nodeToStop?.stop();
          nodeToStop?.disconnect();
        } catch {
          /* ignore */
        }
      }, 35);
    } else {
      this.stopCurrentSource();
    }
  }

  dispose() {
    this.stop();
    if (this.ctx) {
      const c = this.ctx;
      this.ctx = null;
      setTimeout(() => {
        void c.close().catch(() => {});
      }, 50);
    }
  }
}
