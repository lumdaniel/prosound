import { motion } from 'framer-motion';
import {
  Activity,
  Cable,
  Disc,
  Guitar,
  Headphones,
  Mic,
  Music,
  Piano,
  Play,
  Podcast,
  Radio,
  Users,
  type LucideIcon,
} from 'lucide-react';
import type { PresetIconKey, StageTemplateRow } from '@/data/stageTemplates';
import { cn } from '@/lib/utils';

const ICON_MAP: Record<PresetIconKey, LucideIcon> = {
  drum: Disc,
  mic: Mic,
  guitar: Guitar,
  bass: Activity,
  piano: Piano,
  wireless: Radio,
  lectern: Podcast,
  users: Users,
  play: Play,
  headset: Headphones,
  di: Cable,
  ribbon: Music,
};

const TONE_MAP: Record<PresetIconKey, string> = {
  drum: 'border-amber/40 bg-amber/15 text-amber',
  mic: 'border-accent/40 bg-accent/15 text-accent',
  guitar: 'border-led/40 bg-led/15 text-led',
  bass: 'border-led/40 bg-led/15 text-led',
  piano: 'border-violet/40 bg-violet/15 text-violet',
  wireless: 'border-accent/40 bg-accent/15 text-accent',
  lectern: 'border-amber/40 bg-amber/15 text-amber',
  users: 'border-violet/40 bg-violet/15 text-violet',
  play: 'border-line bg-surface-3 text-fg',
  headset: 'border-accent/40 bg-accent/15 text-accent',
  di: 'border-led/40 bg-led/15 text-led',
  ribbon: 'border-danger/40 bg-danger/15 text-danger',
};

export function inferIconKey(instrument: string, micType: string): PresetIconKey {
  const s = `${instrument} ${micType}`.toLowerCase();
  if (s.includes('ribbon')) return 'ribbon';
  if (s.includes('kick') || s.includes('snare') || s.includes('tom') || s.includes('hat') || s.includes('overhead') || s.includes('drum')) return 'drum';
  if (s.includes('bass')) return 'bass';
  if (s.includes('guitar') || s.includes('gtr') || s.includes('cello')) return 'guitar';
  if (s.includes('key') || s.includes('piano') || s.includes('synth')) return 'piano';
  if (s.includes('choir') || s.includes('string') || s.includes('violin')) return 'users';
  if (s.includes('lectern') || s.includes('podium') || s.includes('gooseneck')) return 'lectern';
  if (s.includes('lapel') || s.includes('headset') || s.includes('lav')) return 'headset';
  if (s.includes('wireless') || s.includes('rf')) return 'wireless';
  if (s.includes('playback') || s.includes('track') || s.includes('sting')) return 'play';
  if (micType.toLowerCase() === 'di') return 'di';
  return 'mic';
}

export function PresetIcon({
  icon,
  className,
  badgeClassName,
}: {
  icon: PresetIconKey;
  className?: string;
  badgeClassName?: string;
}) {
  const Icon = ICON_MAP[icon] ?? Mic;
  return (
    <span
      className={cn(
        'inline-grid h-7 w-7 shrink-0 place-items-center rounded-lg border transition-transform',
        TONE_MAP[icon] ?? TONE_MAP.mic,
        badgeClassName,
      )}
    >
      <Icon className={cn('h-3.5 w-3.5', className)} />
    </span>
  );
}

/**
 * Animated stage instrument icon preview strip for Stage Templates.
 * Displays animated floating instrument badges with phantom +48V LEDs and channel tooltips.
 */
export function AnimatedInstrumentStrip({
  rows,
  maxVisible = 10,
}: {
  rows: StageTemplateRow[];
  maxVisible?: number;
}) {
  const visible = rows.slice(0, maxVisible);
  const extra = rows.length - visible.length;

  return (
    <div className="flex flex-wrap items-center gap-1.5" aria-label="Stage setup instrument preview">
      {visible.map((row, idx) => {
        const Icon = ICON_MAP[row.icon] ?? Mic;
        return (
          <motion.div
            key={`${row.instrument}-${idx}`}
            initial={{ opacity: 0, scale: 0.8, y: 6 }}
            animate={{
              opacity: 1,
              scale: 1,
              y: [0, -2.5, 0],
            }}
            transition={{
              opacity: { delay: idx * 0.04, duration: 0.25 },
              scale: { delay: idx * 0.04, duration: 0.25 },
              y: {
                delay: idx * 0.14,
                duration: 2.6 + (idx % 3) * 0.4,
                repeat: Infinity,
                ease: 'easeInOut',
              },
            }}
            whileHover={{ scale: 1.16, y: -4 }}
            title={`Ch ${idx + 1}: ${row.instrument} (${row.micModel}${row.phantom ? ' · +48V' : ''})`}
            className={cn(
              'group/icon relative flex h-8 w-8 items-center justify-center rounded-lg border shadow-sm transition-shadow hover:shadow-glow',
              TONE_MAP[row.icon] ?? TONE_MAP.mic,
            )}
          >
            <Icon className="h-3.5 w-3.5" />
            {row.phantom && (
              <span
                className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full border border-black/60 bg-amber shadow-glow-amber"
                title="+48V phantom power"
              />
            )}
          </motion.div>
        );
      })}
      {extra > 0 && (
        <motion.span
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.35 }}
          className="inline-flex h-8 items-center rounded-lg border border-line bg-surface-3/90 px-2 font-mono text-[11px] font-semibold text-muted"
        >
          +{extra} ch
        </motion.span>
      )}
    </div>
  );
}
