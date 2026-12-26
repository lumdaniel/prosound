# ProSound – Professional Live Sound Engineering & Midas M32 Management System

**Live App (GitHub Pages):** https://lumdaniel.github.io/prosound/

**ProSound** is a full-featured live sound engineering, show preparation, and **Midas M32** digital mixing console management workstation designed for FOH & monitor engineers, church sound technicians, live event production crews, and audio students.

Built with **React 19**, **TypeScript 5.7**, **Tailwind CSS 3**, **Framer Motion**, **Dexie (IndexedDB)**, **Zod**, **@dnd-kit**, **Web Audio API**, and **jsPDF**.

---

## Core Modules & Capabilities

1. **FOH Main Dashboard (`/`)**
   - Live project readouts (saved projects, upcoming events, channel presets, equipment inventory).
   - 6-tile **Quick-Access Photo Launchpad** (*New Event, M32 Channel Setup, Effects Reference, Stage Input List, Soundcheck Checklist, Audio Calculator*).
   - Interactive **Event Preparation Checklist** synced to your next upcoming event, Midas M32 console quick-reference cards, saved channel presets, recent equipment configurations, and recent engineering session timeline.
2. **Midas M32 Digital Mixing Console Management (`/m32`)**
   - **Input Channels 1–32:** Scribble strip colours & LCD names, physical input patch (*Local 1–32, AES50-A/B 1–48, Aux In 1–6, USB/Card*), preamp gain knob + notes, `+48V` phantom power toggle with contextual safety reminder, polarity (`Ø`), `20–400 Hz` HPF, interactive 4-band Parametric EQ (`LCut, LShv, PEQ, VEQ, HShv, HCut`), Gate/Expander (`GATE, EXP2, EXP3, EXP4, DUCK`), Compressor, Pan, Fader + notes, Mute, DCA 1–8, and Mute Groups 1–6.
   - **DL16 Stagebox Configuration (1–16):** Assign wired/wireless mics, keyboards, guitars, bass, acoustic/electronic drums, and playback with per-source engineering tips and one-click **Push to Channels**.
   - **Output Management:** Interactive M32 signal-flow architecture SVG, editable Bus 1–16 names, Main LR, Mono/Centre (aux-fed subwoofers), Monitor wedges vs IEMs, Matrix 1–6, and physical XLR/AES50/P16 patching guides.
   - **DCA & Mute Groups:** Interactive 32×8 DCA & 32×6 Mute Group assignment matrices, live DCA fader scaling simulator, practical scenarios, and DCA vs Mute Group vs Subgroup comparison table.
   - **Channel Presets:** Save, search, recall, rename, and manage channel strip presets.
3. **Midas M32 Audio Effects Reference Library (`/fx` & `/fx/:id`)**
   - Complete 9-section technical guides for **Hall Reverb, Vintage Room, Plate Reverb, Room Reverb, Ambience, Stereo Delay, Dual Delay, 3-Tap Delay, Vintage Delay, Stereo Leisure Compressor, Compressor, Expander, and Gate**.
   - Dedicated **Male Vocal**, **Female Vocal**, and instrument starting settings rendered as rotary hardware knobs (framed as starting points to adjust by ear).
   - Interactive Reverb RT60 envelope, Stereo Delay echo-tap timeline with **Tap-Tempo BPM → ms calculator**, Dynamics transfer curves, and interactive **FX1–4 vs FX5–8 / Send & Return vs Insert / Pre- vs Post-Fader** routing diagrams.
4. **Channel EQ & Dynamics Learning Centre (`/eq`)**
   - Real-time draggable 4-band Parametric EQ + HPF curve with **live Web Audio auditioning** (pink noise, acoustic drum groove, synth pad through real `BiquadFilterNode`s + A/B bypass).
   - Time-domain **Compressor & Noise Gate transient ballistics simulators**, 15 visual engineering concept guides, and 10 loadable instrument recipes (*Male/Female Vocals, Acoustic/Electric Guitar, Bass, Keyboard, Kick, Snare, Toms, Overheads*).
5. **Live Sound Event Management (`/events` & `/events/:id`)**
   - 8 production templates (*Church service, Church live band, School concert, Stage performance, VIP speech, Corporate event, Award ceremony, Live music performance*) with equipment lists, linked stage input lists, output routing, monitor notes, crew roster, checklists, and print-ready event sheets.
6. **Drag-and-Drop Stage Input List Builder (`/input-lists` & `/input-lists/:id`)**
   - Drag-and-drop channel reordering (`@dnd-kit`), quick-add instrument palette, 5 complete stage templates, automatic stagebox socket suggestion, duplicate socket & ribbon `+48V` safety warnings, stand/mic/phantom summary, CSV export, and **Landscape A4 PDF export**.
7. **Interactive Soundcheck Assistant (`/soundcheck`)**
   - 11-stage FOH & monitor verification workflow (*Equipment, Cables, Microphones, Stagebox, Gain Staging, Monitors, Main PA, Feedback Ring-Out, Effects, Playback, Final System Check*) with Next-Task Focus Mode and persistent progress.
8. **Audio Engineering Knowledge Centre (`/knowledge` & `/knowledge/:topicId`)**
   - 19 illustrated articles (*Gain staging, Headroom, Signal flow, Feedback, Phase cancellation, Polarity, Balanced/unbalanced, XLR/TRS, Phantom power, DI boxes, Active/passive speakers, Subwoofers, Crossovers, Pink/White noise, RTA, Smaart concepts, Speaker & Monitor placement*) plus an integrated Web Audio test signal generator.
9. **Audio Calculators (`/calculators`)**
   - Validated calculators with formulas, charts, and field explanations for **dB & Gain Staging**, **Frequency ↔ Wavelength & SBIR**, **Delay Time & Haas Alignment**, **Speaker Impedance & Amp Minimum Load**, **Linkwitz-Riley / Butterworth Crossover Planning**, and **SPL Throw & Headroom**.
10. **Equipment Inventory (`/inventory`)**
    - Searchable asset database across all 12 live-sound hardware categories with condition LEDs, quick stock `+/-` controls, Zod validation, and CSV export.
11. **AI Sound Engineering Assistant (`/assistant`)**
    - Works **100% offline out of the box** via a 50-playbook M32 & live-sound knowledge engine, or connects to **Google Gemini** or **OpenAI-compatible / local Ollama** endpoints. Explains *why* every starting point is recommended, supports attaching saved project context, and never pretends to hear or measure live audio.
12. **Database, Validation & Backup (`/settings`)**
    - Transactional browser **IndexedDB** persistence via Dexie, runtime **Zod** validation on every write/import, Dark & Light themes, global `Ctrl/Cmd + K` search, and full JSON backup/restore.

---

## Installation & Running Locally

### Prerequisites
- **Node.js 20+** and **npm 10+**

> **Note for this workspace:** A portable Node.js LTS binary is already installed at `C:\Users\lumda\.gemini\antigravity\scratch\tools\node`. If `node` is not in your system `PATH`, prepend it in PowerShell:
> ```powershell
> $env:Path = "C:\Users\lumda\.gemini\antigravity\scratch\tools\node;$env:Path"
> ```

### 1. Install Dependencies
```bash
cd prosound
npm install
```

### 2. Start the Development Server
```bash
npm run dev
```
Open **http://localhost:5173** in your browser. Sample worship band, concert, awards night, M32 scene, stage input list, channel presets, and 16 inventory items are seeded automatically on first launch.

### 3. Run Typecheck, Unit Tests & Production Build
```bash
# TypeScript strict check
npm run typecheck

# Run Vitest unit & component test suite
npm test

# Build optimised production bundle into dist/
npm run build

# Preview production bundle locally
npm run preview
```
