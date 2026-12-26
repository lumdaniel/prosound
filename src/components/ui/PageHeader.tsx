import { type ReactNode } from 'react';
import { motion } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { SpectrumBars } from './Hardware';

const BASE = import.meta.env.BASE_URL;

/** Hero images shipped in /public/images (base-path aware for GitHub Pages). */
export const HERO_IMAGES = {
  console: `${BASE}images/hero-console.jpg`,
  stage: `${BASE}images/stage-live.jpg`,
  reverb: `${BASE}images/fx-reverb.jpg`,
  spectrum: `${BASE}images/eq-spectrum.jpg`,
  worship: `${BASE}images/church-worship.jpg`,
  microphones: `${BASE}images/microphones.jpg`,
  speakers: `${BASE}images/speakers.jpg`,
  stagebox: `${BASE}images/stagebox.jpg`,
  soundcheck: `${BASE}images/soundcheck.jpg`,
  events: `${BASE}images/events.jpg`,
  inventory: `${BASE}images/inventory.jpg`,
  knowledge: `${BASE}images/knowledge.jpg`,
  ai: `${BASE}images/ai-assistant.jpg`,
} as const;
export type HeroImage = keyof typeof HERO_IMAGES;

/**
 * Cinematic page header with a photo backdrop, animated light sweep,
 * spectrum bars and optional actions / stats.
 */
export function PageHeader({
  title,
  subtitle,
  eyebrow,
  icon: Icon,
  image = 'console',
  actions,
  children,
  compact = false,
  imagePosition = 'center',
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  eyebrow?: string;
  icon?: LucideIcon;
  image?: HeroImage;
  actions?: ReactNode;
  children?: ReactNode;
  compact?: boolean;
  imagePosition?: string;
}) {
  return (
    <motion.header
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        'relative isolate mb-6 overflow-hidden rounded-3xl border border-line/60 shadow-panel',
        compact ? 'min-h-[150px]' : 'min-h-[210px]',
      )}
    >
      {/* Photo with slow Ken Burns zoom */}
      <motion.img
        src={HERO_IMAGES[image]}
        alt=""
        aria-hidden
        initial={{ scale: 1.12 }}
        animate={{ scale: 1.02 }}
        transition={{ duration: 14, ease: 'easeOut' }}
        className="absolute inset-0 -z-20 h-full w-full object-cover"
        style={{ objectPosition: imagePosition }}
        onError={(e) => ((e.target as HTMLImageElement).style.display = 'none')}
      />
      {/* Gradient overlays for legibility */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#05070b] via-[#05070b]/85 to-[#05070b]/20" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#05070b]/90 via-transparent to-transparent" />
      {/* Light sweep */}
      <motion.div
        aria-hidden
        className="absolute inset-y-0 -z-10 w-1/3 bg-gradient-to-r from-transparent via-white/[0.06] to-transparent"
        initial={{ x: '-120%' }}
        animate={{ x: '420%' }}
        transition={{ duration: 6, repeat: Infinity, repeatDelay: 5, ease: 'easeInOut' }}
      />
      {/* Grid + spectrum */}
      <div className="absolute inset-0 -z-10 bg-grid-lines opacity-[0.07] [background-size:32px_32px]" />
      <div className="absolute bottom-0 right-0 -z-10 h-16 w-1/2 opacity-30 [mask-image:linear-gradient(to_left,black,transparent)]">
        <SpectrumBars bars={40} />
      </div>

      <div className={cn('relative flex h-full flex-col justify-between gap-5 p-6 sm:p-8', compact && 'sm:py-6')}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            {eyebrow && (
              <motion.p
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.15 }}
                className="mb-2 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.3em] text-accent"
              >
                <span className="h-1.5 w-1.5 animate-led-pulse rounded-full bg-accent shadow-glow" />
                {eyebrow}
              </motion.p>
            )}
            <h1 className="flex items-center gap-3 font-display text-3xl font-bold leading-tight text-white sm:text-4xl">
              {Icon && (
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-accent/40 bg-accent/15 text-accent shadow-glow backdrop-blur">
                  <Icon className="h-5 w-5" />
                </span>
              )}
              <span>{title}</span>
            </h1>
            {subtitle && <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-300">{subtitle}</p>}
          </div>
          {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </div>
        {children && <div className="relative">{children}</div>}
      </div>
    </motion.header>
  );
}

/** Animated page wrapper used by every route. */
export function Page({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className={cn('mx-auto w-full max-w-[1600px] px-4 pb-16 pt-4 sm:px-6 lg:px-8', className)}
    >
      {children}
    </motion.div>
  );
}

/** Stagger container for lists/grids of cards. */
export const stagger = {
  container: { hidden: {}, show: { transition: { staggerChildren: 0.05 } } },
  item: { hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: { duration: 0.35 } } },
};

/** Section heading inside pages. */
export function SectionTitle({ children, icon: Icon, action }: { children: ReactNode; icon?: LucideIcon; action?: ReactNode }) {
  return (
    <div className="mb-3 mt-8 flex items-center justify-between gap-3 first:mt-0">
      <h2 className="flex items-center gap-2 font-display text-xl font-bold tracking-wide">
        {Icon && <Icon className="h-5 w-5 text-accent" />}
        {children}
      </h2>
      <div className="mx-2 hidden h-px flex-1 bg-gradient-to-r from-line to-transparent sm:block" />
      {action}
    </div>
  );
}
