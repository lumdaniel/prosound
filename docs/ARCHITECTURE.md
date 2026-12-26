# ProSound – Architecture & Conventions

ProSound is a single-page **React 19 + TypeScript + Tailwind CSS 3** application built with **Vite 6**.
All data is stored locally in the browser's **IndexedDB** database (via **Dexie**), so the app works fully
offline with no server. Everything is validated with **zod** before it is written.

## Folder layout

```
src/
  App.tsx                 Routes (lazy-loaded feature pages), providers, first-run seeding
  main.tsx                Entry point
  index.css               Theme tokens (CSS variables), hardware-style component classes
  app/
    nav.ts                Sidebar navigation + dashboard quick actions
    searchIndex.ts        Global search (Ctrl/Cmd + K) index – pages, DB records, static content
    staticSearch.ts       Static reference content contributed to global search
  components/
    ui/                   Reusable design system (Button, Panel, Field, Modal, Toast, Knob, Fader…)
    audio/                EqCurve (interactive EQ response), DynamicsCurve (comp/gate transfer curves)
    art/                  Animated SVG illustrations (console, mic, speaker, stagebox, XLR, line array)
    layout/               AppShell (sidebar/topbar), CommandPalette, ErrorBoundary
  data/                   Static reference content (FX library, EQ examples, knowledge topics…)
  features/<module>/      One folder per module; default-exported page components
  lib/
    types.ts              Domain model (single source of truth)
    defaults.ts           Factories for every entity (newEvent, newConsoleConfig, defaultChannel…)
    validation.ts         zod schemas + validate()/fieldErrors()
    db.ts                 Dexie database schema
    repo.ts               Validated CRUD repositories + settings + activity log
    hooks.tsx             SettingsProvider/useSettings + live-query hooks (useEvents, useEquipment…)
    backup.ts             JSON backup export / validated import / reset
    seed.ts               First-run sample data
    audio/eq.ts           RBJ biquad EQ maths, compressor & gate static curves
    utils.ts              cn(), uid(), formatters, downloadFile()…
  test/setup.ts           Vitest setup (jsdom + fake-indexeddb)
```

## Rules

* **Reads**: use the live hooks from `@/lib/hooks` (`useEvents()`, `useEquipment()`…). They return `undefined`
  while loading – render `<Spinner />` / `<Skeleton />` in that case.
* **Writes**: always go through `repo.<table>.save(entity)` / `repo.<table>.remove(id)` from `@/lib/repo`.
  `save` validates (throws `ValidationError`), sets `updatedAt` and logs dashboard activity. Wrap in
  try/catch and report with `useToast()`.
* **Destructive actions** ask first with `const confirm = useConfirm(); if (!(await confirm({...}))) return;`.
* **Pages**: wrap in `<Page>` and start with a `<PageHeader image="console|stage|reverb|spectrum" … />`.
* **Styling**: use theme tokens (`bg-surface`, `text-muted`, `border-line`, `text-accent`, `text-amber`,
  `bg-led`…) so dark & light themes both work. Use `.panel`, `.panel-inset`, `.lcd`, `.label-caps`, `.field`.
* **Animation**: framer-motion (`motion.div`, `stagger` helpers from `@/components/ui`).
* **Icons**: `lucide-react` only.
* **Tests**: colocate `*.test.ts(x)` next to the code; run with `npm test`.
