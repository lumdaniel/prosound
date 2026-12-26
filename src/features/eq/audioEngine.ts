import type { EqBand } from '@/lib/types';
import { clamp } from '@/lib/utils';

export type ListenSourceKind = 'pink-noise' | 'drum-groove' | 'chord-pad';

export interface EqAudioState {
  eqOn: boolean;
  hpfOn: boolean;
  hpfFreq: number;
  bands: EqBand[];
  bypass: boolean;
}

type AudioContextCtor = typeof AudioContext;

function getAudioContextCtor(): AudioContextCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as { AudioContext?: AudioContextCtor; webkitAudioContext?: AudioContextCtor };
  return w.AudioContext ?? w.webkitAudioContext ?? null;
}

export function isWebAudioSupported(): boolean {
  return getAudioContextCtor() !== null;
}

/**
 * Generates a 4-second seamless pink-noise AudioBuffer (-3 dB/octave) using Paul Kellet's 7-pole filter.
 */
function createPinkNoiseBuffer(ctx: AudioContext): AudioBuffer {
  const seconds = 4;
  const len = ctx.sampleRate * seconds;
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);

  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  let b3 = 0;
  let b4 = 0;
  let b5 = 0;
  let b6 = 0;

  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    b0 = 0.99886 * b0 + white * 0.0555179;
    b1 = 0.99332 * b1 + white * 0.0750759;
    b2 = 0.96900 * b2 + white * 0.1538520;
    b3 = 0.86650 * b3 + white * 0.3104856;
    b4 = 0.55000 * b4 + white * 0.5329522;
    b5 = -0.7616 * b5 - white * 0.0168980;
    const pink = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
    b6 = white * 0.115926;
    // Crossfade last 2048 samples with start envelope for clickless loop
    data[i] = pink * 0.085;
  }

  // Smooth loop seam over 1024 samples
  const fade = 1024;
  for (let i = 0; i < fade; i++) {
    const w = i / fade;
    data[i] = data[i] * w + data[len - fade + i] * (1 - w);
  }
  return buffer;
}

/**
 * Generates a 2-bar live-style acoustic drum groove (kick + snare + hi-hats/shimmer)
 * spanning 40 Hz sub punch through 15 kHz cymbal air so every EQ band is immediately audible.
 */
function createDrumGrooveBuffer(ctx: AudioContext): AudioBuffer {
  const sr = ctx.sampleRate;
  const bpm = 108;
  const beatSec = 60 / bpm;
  const totalBeats = 8; // 2 bars of 4/4
  const len = Math.floor(totalBeats * beatSec * sr);
  const buffer = ctx.createBuffer(1, len, sr);
  const data = buffer.getChannelData(0);

  const addKick = (beat: number, velocity = 1) => {
    const start = Math.floor(beat * beatSec * sr);
    const dur = Math.floor(0.38 * sr);
    let phase = 0;
    for (let i = 0; i < dur && start + i < len; i++) {
      const t = i / sr;
      // Pitch sweep from 145 Hz down to 54 Hz + 3.2 kHz beater click
      const freq = 54 + 95 * Math.exp(-t * 36);
      phase += (2 * Math.PI * freq) / sr;
      const sub = Math.sin(phase) * Math.exp(-t * 8.5);
      const boxy = Math.sin(2 * Math.PI * 310 * t) * Math.exp(-t * 18) * 0.22;
      const click = (Math.random() * 2 - 1) * Math.exp(-t * 110) * 0.45 + Math.sin(2 * Math.PI * 3300 * t) * Math.exp(-t * 95) * 0.28;
      data[start + i] += (sub * 0.68 + boxy + click) * velocity;
    }
  };

  const addSnare = (beat: number, velocity = 1) => {
    const start = Math.floor(beat * beatSec * sr);
    const dur = Math.floor(0.32 * sr);
    let lp = 0;
    for (let i = 0; i < dur && start + i < len; i++) {
      const t = i / sr;
      const body =
        Math.sin(2 * Math.PI * 188 * t) * Math.exp(-t * 16) * 0.46 +
        Math.sin(2 * Math.PI * 515 * t) * Math.exp(-t * 13) * 0.18;
      const white = Math.random() * 2 - 1;
      lp = lp * 0.45 + white * 0.55;
      const hpWire = white - lp;
      const wires = hpWire * Math.exp(-t * 14) * 0.52;
      const crack = white * Math.exp(-t * 85) * 0.35;
      data[start + i] += (body + wires + crack) * velocity;
    }
  };

  const addHat = (beat: number, open = false, velocity = 0.55) => {
    const start = Math.floor(beat * beatSec * sr);
    const dur = Math.floor((open ? 0.34 : 0.085) * sr);
    const freqs = [3410, 4870, 6590, 8430, 11250];
    let prev = 0;
    for (let i = 0; i < dur && start + i < len; i++) {
      const t = i / sr;
      let metallic = 0;
      for (const f of freqs) metallic += Math.sign(Math.sin(2 * Math.PI * f * t));
      const noise = Math.random() * 2 - 1;
      const raw = metallic * 0.07 + noise * 0.45;
      const hp = raw - prev * 0.86;
      prev = raw;
      const decay = Math.exp(-t * (open ? 8.5 : 44));
      data[start + i] += hp * decay * velocity;
    }
  };

  // 2-bar live rock/pop groove
  for (const k of [0, 1.5, 2.5, 4, 4.75, 6, 6.5]) addKick(k, k === 0 || k === 4 ? 0.95 : 0.8);
  for (const s of [1, 3, 5, 7]) addSnare(s, 0.92);
  addSnare(3.75, 0.35); // ghost note
  addSnare(7.5, 0.5);
  for (let h = 0; h < 8; h += 0.5) {
    const isOpen = h === 3.5 || h === 7.5;
    addHat(h, isOpen, h % 1 === 0 ? 0.55 : 0.38);
  }

  // Soft saturation / headroom normalization
  for (let i = 0; i < len; i++) {
    data[i] = Math.tanh(data[i] * 0.9) * 0.55;
  }
  return buffer;
}

/**
 * Generates a full-spectrum musical chord + bass loop (55 Hz bass root through airy upper harmonics)
 * ideal for hearing tonal warmth, 350 Hz mud, 2.5 kHz presence, and 10 kHz sheen.
 */
function createChordPadBuffer(ctx: AudioContext): AudioBuffer {
  const sr = ctx.sampleRate;
  const seconds = 4.8;
  const len = Math.floor(seconds * sr);
  const buffer = ctx.createBuffer(1, len, sr);
  const data = buffer.getChannelData(0);

  // Two-chord progression (Am9 -> Fmaj9) with bass fundamental + rich harmonic overtones
  const chords = [
    { start: 0, dur: 2.4, notes: [55, 110, 164.81, 220, 261.63, 329.63, 392.0, 493.88] },
    { start: 2.4, dur: 2.4, notes: [43.65, 87.31, 174.61, 220, 261.63, 329.63, 392.0, 523.25] },
  ];

  for (const c of chords) {
    const s0 = Math.floor(c.start * sr);
    const count = Math.floor(c.dur * sr);
    for (let i = 0; i < count && s0 + i < len; i++) {
      const t = i / sr;
      const env = Math.min(1, t / 0.08) * Math.min(1, (c.dur - t) / 0.12);
      let sample = 0;
      for (let n = 0; n < c.notes.length; n++) {
        const f = c.notes[n];
        // Sawtooth-like harmonic series (1..12 harmonics) for rich full-band content up to ~12 kHz
        const maxH = Math.min(14, Math.floor(14000 / f));
        let voice = 0;
        for (let h = 1; h <= maxH; h++) {
          voice += Math.sin(2 * Math.PI * f * h * (t + n * 0.013)) / Math.pow(h, 0.92);
        }
        sample += voice * (n < 2 ? 0.22 : 0.11);
      }
      // Subtle airy breath texture so 10-16 kHz high shelf changes are audible too
      const breath = (Math.random() * 2 - 1) * 0.018;
      data[s0 + i] += (sample * 0.26 + breath) * env;
    }
  }

  return buffer;
}

/**
 * Real-time Web Audio engine mirroring the Midas M32 channel HPF + 4-band EQ.
 * Uses smooth parameter ramping and unity-peaking bypass so toggling EQ/HPF/A-B never clicks.
 */
export class EqAudioEngine {
  private ctx: AudioContext | null = null;
  private sourceNode: AudioBufferSourceNode | null = null;
  private preGain: GainNode | null = null;
  private hpfNode: BiquadFilterNode | null = null;
  private bandNodes: BiquadFilterNode[] = [];
  private analyser: AnalyserNode | null = null;
  private masterGain: GainNode | null = null;
  private limiter: DynamicsCompressorNode | null = null;
  private buffers: Partial<Record<ListenSourceKind, AudioBuffer>> = {};
  private freqBins: Uint8Array<ArrayBuffer> | null = null;

  private playing = false;
  private currentSource: ListenSourceKind = 'pink-noise';
  private volume = 0.18;

  isPlaying(): boolean {
    return this.playing;
  }

  private ensureGraph(): AudioContext | null {
    if (this.ctx) return this.ctx;
    const Ctor = getAudioContextCtor();
    if (!Ctor) return null;

    const ctx = new Ctor();
    this.ctx = ctx;

    // -10 dB pre-EQ headroom so even +15 dB EQ boosts won't clip internal stages
    const preGain = ctx.createGain();
    preGain.gain.value = 0.32;
    this.preGain = preGain;

    const hpf = ctx.createBiquadFilter();
    hpf.type = 'peaking';
    hpf.frequency.value = 80;
    hpf.gain.value = 0;
    hpf.Q.value = 0.7071;
    this.hpfNode = hpf;

    const bandNodes = Array.from({ length: 4 }, () => {
      const node = ctx.createBiquadFilter();
      node.type = 'peaking';
      node.frequency.value = 1000;
      node.gain.value = 0;
      node.Q.value = 1.4;
      return node;
    });
    this.bandNodes = bandNodes;

    const analyser = ctx.createAnalyser();
    analyser.fftSize = 256;
    analyser.smoothingTimeConstant = 0.8;
    this.analyser = analyser;
    this.freqBins = new Uint8Array(analyser.frequencyBinCount);

    const masterGain = ctx.createGain();
    masterGain.gain.value = this.volume;
    this.masterGain = masterGain;

    // Safety brickwall limiter at -1.5 dBFS to protect ears/speakers
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -1.5;
    limiter.knee.value = 0;
    limiter.ratio.value = 20;
    limiter.attack.value = 0.001;
    limiter.release.value = 0.08;
    this.limiter = limiter;

    preGain.connect(hpf);
    let prev: AudioNode = hpf;
    for (const b of bandNodes) {
      prev.connect(b);
      prev = b;
    }
    prev.connect(analyser);
    analyser.connect(masterGain);
    masterGain.connect(limiter);
    limiter.connect(ctx.destination);

    return ctx;
  }

  private getBuffer(ctx: AudioContext, kind: ListenSourceKind): AudioBuffer {
    const cached = this.buffers[kind];
    if (cached) return cached;
    const created =
      kind === 'pink-noise'
        ? createPinkNoiseBuffer(ctx)
        : kind === 'drum-groove'
          ? createDrumGrooveBuffer(ctx)
          : createChordPadBuffer(ctx);
    this.buffers[kind] = created;
    return created;
  }

  async start(source: ListenSourceKind, state: EqAudioState, volume: number): Promise<boolean> {
    const ctx = this.ensureGraph();
    if (!ctx || !this.preGain) return false;
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }

    this.stopSourceOnly();
    this.currentSource = source;
    this.setVolume(volume);
    this.updateEq(state);

    const src = ctx.createBufferSource();
    src.buffer = this.getBuffer(ctx, source);
    src.loop = true;
    src.connect(this.preGain);
    src.start();
    this.sourceNode = src;
    this.playing = true;
    return true;
  }

  switchSource(source: ListenSourceKind, state: EqAudioState): void {
    this.currentSource = source;
    if (!this.playing || !this.ctx || !this.preGain) return;
    this.stopSourceOnly();
    const src = this.ctx.createBufferSource();
    src.buffer = this.getBuffer(this.ctx, source);
    src.loop = true;
    src.connect(this.preGain);
    src.start();
    this.sourceNode = src;
    this.updateEq(state);
  }

  setVolume(v: number): void {
    this.volume = clamp(v, 0, 1);
    if (!this.ctx || !this.masterGain) return;
    // Perceptual quadratic taper
    const gain = Math.pow(this.volume, 1.8) * 1.1;
    this.masterGain.gain.setTargetAtTime(gain, this.ctx.currentTime, 0.015);
  }

  updateEq(state: EqAudioState): void {
    if (!this.ctx || !this.hpfNode || this.bandNodes.length < 4) return;
    const now = this.ctx.currentTime;
    const nyquistSafe = Math.min(20000, this.ctx.sampleRate * 0.48);

    // HPF node: peaking at 0 dB gain is an exact unity pass-through
    if (state.hpfOn && !state.bypass) {
      if (this.hpfNode.type !== 'highpass') this.hpfNode.type = 'highpass';
      this.hpfNode.frequency.setTargetAtTime(clamp(state.hpfFreq, 20, 400), now, 0.012);
      this.hpfNode.Q.setTargetAtTime(0.7071, now, 0.012);
    } else {
      if (this.hpfNode.type !== 'peaking') this.hpfNode.type = 'peaking';
      this.hpfNode.gain.setTargetAtTime(0, now, 0.012);
    }

    // 4 parametric/shelf/cut bands
    for (let i = 0; i < 4; i++) {
      const node = this.bandNodes[i];
      const b = state.bands[i];
      if (!b || !state.eqOn || state.bypass) {
        if (node.type !== 'peaking') node.type = 'peaking';
        node.gain.setTargetAtTime(0, now, 0.012);
        continue;
      }

      const freq = clamp(b.freq, 20, nyquistSafe);
      const gain = clamp(b.gain, -15, 15);
      const effQ =
        b.type === 'VEQ' ? clamp(b.q * (0.5 + Math.abs(gain) / 30), 0.3, 10) : clamp(b.q, 0.3, 10);

      switch (b.type) {
        case 'LCut':
          if (node.type !== 'highpass') node.type = 'highpass';
          node.frequency.setTargetAtTime(freq, now, 0.012);
          node.Q.setTargetAtTime(0.7071, now, 0.012);
          break;
        case 'HCut':
          if (node.type !== 'lowpass') node.type = 'lowpass';
          node.frequency.setTargetAtTime(freq, now, 0.012);
          node.Q.setTargetAtTime(0.7071, now, 0.012);
          break;
        case 'LShv':
          if (node.type !== 'lowshelf') node.type = 'lowshelf';
          node.frequency.setTargetAtTime(freq, now, 0.012);
          node.gain.setTargetAtTime(gain, now, 0.012);
          break;
        case 'HShv':
          if (node.type !== 'highshelf') node.type = 'highshelf';
          node.frequency.setTargetAtTime(freq, now, 0.012);
          node.gain.setTargetAtTime(gain, now, 0.012);
          break;
        case 'PEQ':
        case 'VEQ':
        default:
          if (node.type !== 'peaking') node.type = 'peaking';
          node.frequency.setTargetAtTime(freq, now, 0.012);
          node.gain.setTargetAtTime(gain, now, 0.012);
          node.Q.setTargetAtTime(effQ, now, 0.012);
          break;
      }
    }
  }

  /**
   * Reads post-EQ output spectrum bars (0..1) from the Web Audio AnalyserNode for visual feedback.
   */
  getSpectrumLevels(barCount = 24): number[] {
    if (!this.playing || !this.analyser || !this.freqBins) {
      return Array.from({ length: barCount }, () => 0.04);
    }
    this.analyser.getByteFrequencyData(this.freqBins);
    const n = this.freqBins.length;
    const out: number[] = [];
    for (let i = 0; i < barCount; i++) {
      // Log-ish bin grouping so low and high frequencies both display nicely
      const start = Math.min(n - 1, Math.floor(Math.pow(i / barCount, 1.7) * (n - 1)) + 1);
      const end = Math.min(n, Math.max(start + 1, Math.floor(Math.pow((i + 1) / barCount, 1.7) * (n - 1)) + 2));
      let sum = 0;
      for (let k = start; k < end; k++) sum += this.freqBins[k];
      out.push(clamp(sum / ((end - start) * 255), 0.04, 1));
    }
    return out;
  }

  private stopSourceOnly(): void {
    if (this.sourceNode) {
      try {
        this.sourceNode.stop();
        this.sourceNode.disconnect();
      } catch {
        /* ignore already stopped */
      }
      this.sourceNode = null;
    }
  }

  stop(): void {
    this.stopSourceOnly();
    this.playing = false;
  }

  dispose(): void {
    this.stop();
    if (this.ctx) {
      try {
        void this.ctx.close();
      } catch {
        /* ignore */
      }
      this.ctx = null;
    }
  }
}
