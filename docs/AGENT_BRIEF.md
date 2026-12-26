# Brief for module builders (read fully before coding)

You are building one module of **ProSound**, a professional live-sound engineering & Midas M32 management
web app (React 19 + TS + Tailwind 3 + Vite 6, IndexedDB via Dexie). Project root:
`C:\Users\lumda\.gemini\antigravity\scratch\prosound`

## Before you write code
1. Read `docs/ARCHITECTURE.md`.
2. Read these shared files (do NOT modify them – if you truly need a change, message the coordinator):
   `src/lib/types.ts`, `src/lib/defaults.ts`, `src/lib/repo.ts`, `src/lib/hooks.tsx`, `src/lib/utils.ts`,
   `src/lib/validation.ts`, `src/components/ui/*` (index.ts re-exports everything),
   `src/components/audio/EqCurve.tsx`, `src/components/audio/DynamicsCurve.tsx`, `src/lib/audio/eq.ts`,
   `src/components/art/Illustrations.tsx`, `src/index.css`, `tailwind.config.js`, `src/App.tsx` (routes).
3. Your page files already exist as placeholders – overwrite them. Keep the **default export** and file names
   exactly as routed in `src/App.tsx`.

## Ownership
* Only create/modify files inside the folders listed in your assignment. Put module-specific components in
  your feature folder (e.g. `src/features/fx/components/…`). Other agents are editing other folders at the
  same time.
* Do NOT run `npm install` (all deps are installed: react-router-dom 6, framer-motion, lucide-react, dexie,
  dexie-react-hooks, @dnd-kit/core+sortable+utilities, jspdf + jspdf-autotable, zod 4, clsx, tailwind-merge).
* Use Node via: `$env:Path="C:\Users\lumda\.gemini\antigravity\scratch\tools\node;$env:Path"` (PowerShell),
  then run commands from the project root.

## Quality bar – this must look and feel like premium pro-audio software
* "Max out" the design: hardware-inspired panels (`.panel`, screws, `.lcd` readouts, LED indicators, knobs,
  faders, meters), cinematic `PageHeader` with a photo (`image="console" | "stage" | "reverb" | "spectrum" | "worship" | "microphones" | "speakers" | "stagebox" | "soundcheck" | "events" | "inventory" | "knowledge" | "ai"`),
  visual photo banners/cards using `/images/*.jpg` (`HERO_IMAGES` from `@/components/ui`), animated SVG illustrations (from `@/components/art/Illustrations` or your own), framer-motion entrance
  animations, staggered grids, hover lifts, animated tabs, glow accents. Not a generic admin dashboard.
* Fully responsive (mobile → desktop). Use theme tokens so the light theme works too
  (`bg-surface`, `bg-surface-2`, `border-line`, `text-fg`, `text-muted`, `text-subtle`, `text-accent`, `text-amber`,
  `text-led`, `text-danger`, `text-violet`). Hard-coded dark colours are OK only inside "screen" style
  displays (EQ/scope/LCD).
* Real, working functionality only. No fake buttons, no "coming soon". Every button does something.
* Persist user data through `repo.*` (validated) and read through the live hooks. Show loading states
  (`Spinner`/`Skeleton`) while hooks return `undefined`, empty states (`EmptyState`) when lists are empty,
  toasts (`useToast`) for success/errors, `useConfirm` before deleting.
* Technical accuracy matters: these are real engineers. Settings are always "starting points – adjust by
  listening". Never claim the app can hear or measure audio.
* Write vitest unit tests for your non-trivial logic (`*.test.ts` colocated). Run them with
  `npx vitest run <your folder>`.

## Done means
1. `npx tsc --noEmit` reports **no errors in your files** (ignore errors in other agents' folders – they are
   mid-edit; if an error in a shared file blocks you, tell the coordinator).
2. Your tests pass.
3. Reply to the coordinator with: files created, features implemented, any exports other modules can use
   (especially data arrays for global search), and anything you could not finish.
