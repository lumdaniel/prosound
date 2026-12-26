import {
  AudioWaveform,
  Calculator,
  Clock,
  Cpu,
  GitFork,
  Sliders,
  Volume2,
  type LucideIcon,
} from 'lucide-react';
import type { SearchResult } from '@/app/searchIndex';

export type CalculatorId = 'db' | 'wavelength' | 'delay' | 'impedance' | 'crossover' | 'spl';

export interface CalculatorMeta {
  id: CalculatorId;
  title: string;
  shortTitle: string;
  tagline: string;
  formulaPreview: string;
  icon: LucideIcon;
  accent: 'accent' | 'amber' | 'led' | 'violet';
  keywords: string;
}

export const CALCULATOR_CATALOG: CalculatorMeta[] = [
  {
    id: 'db',
    title: 'Decibels & Gain Staging',
    shortTitle: 'dB & Gain',
    tagline: 'Voltage/power ratios, dBu/dBV/Volts, incoherent summing & required gain',
    formulaPreview: 'ΔdB = 20·log₁₀(V₂/V₁)  |  0 dBu = 0.7746 V',
    icon: Sliders,
    accent: 'accent',
    keywords: 'decibel db dbu dbv volts rms voltage power ratio gain summing sources incoherent',
  },
  {
    id: 'wavelength',
    title: 'Frequency ↔ Wavelength',
    shortTitle: 'Wavelength',
    tagline: 'Speed of sound vs temperature, period, 1/2 λ & 1/4 λ boundary cancellation',
    formulaPreview: 'λ = c / f  |  c = 331.3 + 0.606·T',
    icon: AudioWaveform,
    accent: 'amber',
    keywords: 'frequency wavelength speed of sound temperature period quarter half sbir sub spacing',
  },
  {
    id: 'delay',
    title: 'Delay Time & Alignment',
    shortTitle: 'Delay Time',
    tagline: 'Delay towers, fills & sub alignment in ms, metres/feet & 48 kHz samples',
    formulaPreview: 't = (d / c) × 1000 ms + t_Haas',
    icon: Clock,
    accent: 'led',
    keywords: 'delay time alignment distance haas precedence samples 48khz fill tower subwoofer',
  },
  {
    id: 'impedance',
    title: 'Speaker Impedance & Load',
    shortTitle: 'Impedance',
    tagline: 'Series, parallel & series-parallel wiring, amp minimum load guard & power split',
    formulaPreview: 'Z_par = 1 / Σ(1/Zᵢ)  |  Z_sp = (S·Z) / B',
    icon: Cpu,
    accent: 'amber',
    keywords: 'speaker impedance ohms series parallel amplifier minimum load power distribution watts',
  },
  {
    id: 'crossover',
    title: 'Crossover Planner',
    shortTitle: 'Crossover',
    tagline: 'Butterworth & Linkwitz-Riley curves, sub/top 1/4 λ spacing & typical points',
    formulaPreview: 'LR24: −6.02 dB @ f_c  |  Δd ≤ λ / 4',
    icon: GitFork,
    accent: 'violet',
    keywords: 'crossover linkwitz riley butterworth slope octave lowpass highpass subwoofer spacing',
  },
  {
    id: 'spl',
    title: 'SPL, Throw & Headroom',
    shortTitle: 'SPL & Throw',
    tagline: 'Inverse-square falloff, sensitivity + watts, multi-box coupling & FOH headroom',
    formulaPreview: 'SPL = Sens + 10·log₁₀(W) − 20·log₁₀(d)',
    icon: Volume2,
    accent: 'accent',
    keywords: 'spl sound pressure level inverse square sensitivity watts distance boxes headroom exposure',
  },
];

const ALIASES: Record<string, CalculatorId> = {
  db: 'db',
  decibel: 'db',
  decibels: 'db',
  gain: 'db',
  wavelength: 'wavelength',
  freq: 'wavelength',
  frequency: 'wavelength',
  delay: 'delay',
  time: 'delay',
  haas: 'delay',
  impedance: 'impedance',
  ohms: 'impedance',
  speaker: 'impedance',
  crossover: 'crossover',
  xo: 'crossover',
  spl: 'spl',
  level: 'spl',
};

export function resolveCalculatorId(raw: string | null | undefined): CalculatorId {
  if (!raw) return 'db';
  const key = raw.trim().toLowerCase();
  return ALIASES[key] ?? 'db';
}

/** Static global-search entries for Ctrl/Cmd + K integration (`src/app/staticSearch.ts`). */
export const CALCULATOR_SEARCH_ITEMS: SearchResult[] = CALCULATOR_CATALOG.map((c) => ({
  id: `calc:${c.id}`,
  group: 'Calculators',
  title: c.title,
  subtitle: c.tagline,
  keywords: `${c.keywords} ${c.formulaPreview} calculator`,
  to: `/calculators?calc=${c.id}`,
  icon: Calculator,
}));
