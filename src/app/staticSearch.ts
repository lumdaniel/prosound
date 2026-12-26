import { AudioWaveform, BookOpen, Sparkles } from 'lucide-react';
import type { SearchResult } from './searchIndex';
import { FX_LIBRARY } from '@/data/fx';
import { INSTRUMENT_EQ_EXAMPLES } from '@/data/eqExamples';
import { KNOWLEDGE_TOPICS } from '@/data/knowledge';
import { CALCULATOR_SEARCH_ITEMS } from '@/features/calculators/calculatorCatalog';

/**
 * Static reference content (FX processors, EQ recipes, knowledge topics & calculators)
 * indexed into global Ctrl/Cmd + K search.
 */
export const STATIC_SEARCH: SearchResult[] = [
  ...FX_LIBRARY.map((fx) => ({
    id: `fx:${fx.id}`,
    group: 'M32 FX Reference',
    title: fx.name,
    subtitle: `${fx.category} · ${fx.slotCompatibility} · ${fx.tagline}`,
    keywords: `${fx.m32Algorithm} ${fx.parameters.map((p) => p.name).join(' ')}`,
    to: `/fx/${fx.id}`,
    icon: Sparkles,
  })),
  ...INSTRUMENT_EQ_EXAMPLES.map((ex) => ({
    id: `eq:${ex.id}`,
    group: 'EQ & Dynamics Recipes',
    title: `${ex.instrument} – EQ & Dynamics`,
    subtitle: ex.summary,
    keywords: ex.keywords.join(' '),
    to: `/eq?tab=examples&example=${ex.id}`,
    icon: AudioWaveform,
  })),
  ...KNOWLEDGE_TOPICS.map((t) => ({
    id: `know:${t.id}`,
    group: 'Knowledge Centre',
    title: t.title,
    subtitle: `${t.category} · ${t.summary}`,
    keywords: t.keywords.join(' '),
    to: `/knowledge/${t.id}`,
    icon: BookOpen,
  })),
  ...CALCULATOR_SEARCH_ITEMS,
];
