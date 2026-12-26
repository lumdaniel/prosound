import { useEffect, useRef, useState } from 'react';
import { AlertTriangle, AudioWaveform, Play, ShieldAlert, Square, Volume2 } from 'lucide-react';
import { Badge, Button, Led, Panel, RangeField, Tabs } from '@/components/ui';
import { cn, formatDb, formatHz } from '@/lib/utils';
import { SignalGeneratorEngine, type SignalMode } from '../audioGenerator';

const QUICK_FREQS = [63, 100, 250, 440, 1000, 2500, 4000, 10000];
const LOG_BAR_CENTERS = [
  25, 31.5, 40, 50, 63, 80, 100, 125, 160, 200, 250, 315, 400, 500, 630, 800, 1000, 1250, 1600, 2000, 2500, 3150, 4000,
  5000, 6300, 8000, 10000, 12500, 16000,
];

export function SignalGeneratorPanel({
  defaultMode = 'pink',
  className,
}: {
  defaultMode?: SignalMode;
  className?: string;
}) {
  const engineRef = useRef<SignalGeneratorEngine | null>(null);
  const [mode, setMode] = useState<SignalMode>(defaultMode);
  const [playing, setPlaying] = useState(false);
  const [freqHz, setFreqHz] = useState(1000);
  const [levelDb, setLevelDb] = useState(-24);
  const [sweepDuration, setSweepDuration] = useState(8);
  const [liveSweepHz, setLiveSweepHz] = useState(20);
  const [bars, setBars] = useState<number[]>(() => LOG_BAR_CENTERS.map(() => 0));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setMode(defaultMode);
  }, [defaultMode]);

  useEffect(() => {
    engineRef.current = new SignalGeneratorEngine();
    return () => {
      engineRef.current?.dispose();
      engineRef.current = null;
    };
  }, []);

  // Poll the internal generator output AnalyserNode while playing
  useEffect(() => {
    if (!playing) {
      setBars(LOG_BAR_CENTERS.map(() => 0));
      return;
    }
    const fftBuf = new Uint8Array(new ArrayBuffer(1024));
    let raf = 0;

    const tick = () => {
      const eng = engineRef.current;
      if (eng) {
        if (mode === 'sweep') {
          setLiveSweepHz(eng.getCurrentSweepHz());
        }
        const meta = eng.readOutputSpectrum(fftBuf);
        if (meta) {
          const binHz = meta.sampleRate / meta.fftSize;
          const next = LOG_BAR_CENTERS.map((fc) => {
            const fLow = fc / Math.pow(2, 1 / 6);
            const fHigh = fc * Math.pow(2, 1 / 6);
            const i0 = Math.max(1, Math.floor(fLow / binHz));
            const i1 = Math.min(fftBuf.length - 1, Math.max(i0, Math.ceil(fHigh / binHz)));
            let sum = 0;
            let count = 0;
            for (let i = i0; i <= i1; i++) {
              sum += fftBuf[i];
              count++;
            }
            return count > 0 ? sum / count / 255 : 0;
          });
          setBars(next);
        }
      }
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, mode]);

  const handleStart = (nextMode = mode) => {
    setError(null);
    try {
      engineRef.current?.start({
        mode: nextMode,
        freqHz,
        levelDb,
        sweepSeconds: sweepDuration,
      });
      setPlaying(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to start Web Audio generator.');
      setPlaying(false);
    }
  };

  const handleStop = () => {
    engineRef.current?.stop();
    setPlaying(false);
  };

  const handleModeChange = (next: SignalMode) => {
    setMode(next);
    if (playing) {
      handleStart(next);
    }
  };

  const handleFreqChange = (hz: number) => {
    setFreqHz(hz);
    engineRef.current?.setFrequency(hz);
  };

  const handleLevelChange = (db: number) => {
    setLevelDb(db);
    engineRef.current?.setLevelDb(db);
  };

  return (
    <Panel
      screws
      accent="amber"
      icon={AudioWaveform}
      title="Web Audio Test Signal Generator"
      subtitle="Real-time Pink Noise, White Noise, Sine & Log Sweep output"
      className={className}
      actions={
        <div className="flex items-center gap-2.5">
          <span className="flex items-center gap-1.5 font-mono text-xs text-muted">
            <Led on={playing} color={playing ? 'led' : 'amber'} pulse={playing} />
            {playing ? 'ACTIVE OUT' : 'STANDBY'}
          </span>
          {playing ? (
            <Button
              variant="danger"
              size="sm"
              onClick={handleStop}
              icon={<Square className="h-3.5 w-3.5 fill-current" />}
            >
              STOP AUDIO
            </Button>
          ) : (
            <Button
              variant="amber"
              size="sm"
              onClick={() => handleStart(mode)}
              icon={<Play className="h-3.5 w-3.5 fill-current" />}
            >
              Generate Signal
            </Button>
          )}
        </div>
      }
    >
      {/* Prominent Low-Volume Safety Warning */}
      <div
        role="note"
        className="mb-4 flex items-start gap-3 rounded-xl border border-amber/40 bg-amber/10 px-3.5 py-2.5 text-xs text-fg"
      >
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber" />
        <div className="leading-relaxed">
          <strong className="font-semibold text-amber">LOW-VOLUME SAFETY WARNING:</strong> Turn down your headphones,
          computer volume, or console channel fader before pressing Generate. Continuous high-level test tones, sweeps,
          and especially <strong>White Noise</strong> can damage hearing and high-frequency PA compression drivers.
        </div>
      </div>

      {error && (
        <div className="mb-4 rounded-xl border border-danger/40 bg-danger/10 px-3.5 py-2 text-xs text-danger" role="alert">
          {error}
        </div>
      )}

      {/* Mode Tabs + LCD Readout */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs<SignalMode>
          layoutId="sig-gen-tabs"
          value={mode}
          onChange={handleModeChange}
          tabs={[
            { value: 'pink', label: 'Pink Noise' },
            { value: 'white', label: 'White Noise' },
            { value: 'sine', label: 'Sine Tone' },
            { value: 'sweep', label: 'Log Sweep (20–20k)' },
          ]}
        />

        <div className="lcd flex items-center gap-3 px-3 py-1.5 text-xs">
          <span>
            MODE:{' '}
            <strong>
              {mode === 'pink'
                ? 'PINK (-3 dB/OCT)'
                : mode === 'white'
                  ? 'WHITE (FLAT/HZ)'
                  : mode === 'sine'
                    ? `SINE ${formatHz(freqHz)}`
                    : `SWEEP ${formatHz(playing ? liveSweepHz : 20)}`}
            </strong>
          </span>
          <span className="text-accent/40">|</span>
          <span>GAIN: {formatDb(levelDb, 0)}FS</span>
        </div>
      </div>

      {/* Controls Grid */}
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <div className="panel-inset p-3.5">
          <div className="mb-2 flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-fg">
              <Volume2 className="h-3.5 w-3.5 text-amber" />
              Output Level Trim (starts safely at −24 dBFS)
            </span>
            <Badge tone={levelDb > -10 ? 'danger' : levelDb > -18 ? 'amber' : 'led'}>{formatDb(levelDb, 0)}FS</Badge>
          </div>
          <RangeField
            label="Generator Gain"
            value={levelDb}
            min={-60}
            max={-3}
            step={1}
            onChange={handleLevelChange}
            format={(v) => `${v} dBFS`}
          />
          <div className="mt-3 flex flex-wrap gap-1.5">
            {[-40, -30, -24, -18, -12].map((presetDb) => (
              <button
                key={presetDb}
                type="button"
                onClick={() => handleLevelChange(presetDb)}
                className={cn(
                  'rounded-md border px-2 py-1 font-mono text-[11px] transition-colors',
                  levelDb === presetDb
                    ? 'border-accent/60 bg-accent/15 text-accent'
                    : 'border-line bg-surface-3/60 text-muted hover:text-fg',
                )}
              >
                {presetDb} dBFS
              </button>
            ))}
          </div>
        </div>

        <div className="panel-inset p-3.5">
          {mode === 'sine' ? (
            <>
              <RangeField
                label="Sine Frequency (Logarithmic 20 Hz – 20 kHz)"
                value={freqHz}
                min={20}
                max={20000}
                log
                onChange={handleFreqChange}
                format={(v) => formatHz(v)}
              />
              <div className="mt-3 flex flex-wrap gap-1.5">
                {QUICK_FREQS.map((hz) => (
                  <button
                    key={hz}
                    type="button"
                    onClick={() => handleFreqChange(hz)}
                    className={cn(
                      'rounded-md border px-2 py-1 font-mono text-[11px] transition-colors',
                      Math.abs(freqHz - hz) < 3
                        ? 'border-accent/60 bg-accent/15 text-accent'
                        : 'border-line bg-surface-3/60 text-muted hover:text-fg',
                    )}
                  >
                    {formatHz(hz)}
                  </button>
                ))}
              </div>
            </>
          ) : mode === 'sweep' ? (
            <>
              <RangeField
                label="Log Sweep Cycle Duration"
                value={sweepDuration}
                min={3}
                max={20}
                step={1}
                onChange={(sec) => {
                  setSweepDuration(sec);
                  if (playing) {
                    engineRef.current?.start({ mode: 'sweep', freqHz, levelDb, sweepSeconds: sec });
                  }
                }}
                format={(v) => `${v} sec (20 Hz → 20 kHz)`}
              />
              <p className="mt-2.5 text-xs text-muted">
                Sweeps exponentially across all 10 audible octaves ({sweepDuration}s per pass) so every octave receives
                equal dwell time.
              </p>
            </>
          ) : (
            <div className="flex h-full flex-col justify-between gap-2 text-xs text-muted">
              <p>
                {mode === 'pink' ? (
                  <>
                    <strong className="text-fg">7-Pole Calibrated Pink Noise:</strong> −3 dB/octave power spectral
                    density (±0.05 dB) delivering equal energy in every octave band. Safe reference signal for PA checks.
                  </>
                ) : (
                  <>
                    <strong className="text-amber">Uniform White Noise:</strong> Constant power per individual Hertz,
                    climbing +3 dB/octave on logarithmic RTAs. Keep output level low to protect HF drivers!
                  </>
                )}
              </p>
              <div className="flex items-center justify-between text-[11px] text-subtle">
                <span>Seamless crossfaded Web Audio loop</span>
                <span className="font-mono text-accent">{mode === 'pink' ? '1/f Spectrum' : 'Flat PSD'}</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Internal Generator Output Analyser Display (NEVER uses microphone) */}
      <div className="mt-4 overflow-hidden rounded-xl border border-line/70 bg-[#05080d] p-3">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-cyan-300">
            <ShieldAlert className="h-3.5 w-3.5 text-amber" />
            INTERNAL GENERATOR OUTPUT SPECTRUM (AnalyserNode on Generator Bus — NO Microphone Access)
          </span>
          <span className="font-mono text-[10px] text-slate-400">1/3-OCTAVE LOG BINS · 25 Hz – 16 kHz</span>
        </div>

        <div className="relative flex h-28 items-end gap-[3px] border-b border-slate-800 pb-1 pt-2">
          {/* Horizontal dB grid lines */}
          {[0.25, 0.5, 0.75].map((g) => (
            <div
              key={g}
              className="pointer-events-none absolute inset-x-0 border-t border-dashed border-slate-800/80"
              style={{ bottom: `${g * 100}%` }}
            />
          ))}
          {LOG_BAR_CENTERS.map((fc, idx) => {
            const v = bars[idx] ?? 0;
            const pct = playing ? Math.max(3, Math.round(v * 100)) : 2;
            const barColor =
              v > 0.82
                ? 'from-cyan-400 via-amber-400 to-red-500'
                : v > 0.55
                  ? 'from-cyan-500 to-amber-400'
                  : 'from-cyan-600 to-cyan-300';
            return (
              <div key={fc} className="group relative flex h-full flex-1 flex-col items-center justify-end">
                <div
                  className={cn(
                    'w-full rounded-t-[2px] bg-gradient-to-t transition-[height] duration-75',
                    playing ? barColor : 'bg-slate-800',
                  )}
                  style={{ height: `${pct}%` }}
                />
              </div>
            );
          })}
        </div>

        <div className="mt-1 flex justify-between font-mono text-[9px] text-slate-400">
          <span>25 Hz</span>
          <span>63 Hz</span>
          <span>125 Hz</span>
          <span>250 Hz</span>
          <span>500 Hz</span>
          <span>1 kHz</span>
          <span>2 kHz</span>
          <span>4 kHz</span>
          <span>8 kHz</span>
          <span>16 kHz</span>
        </div>
        <p className="mt-1.5 text-[11px] text-slate-400">
          Displays the real-time FFT of the <strong>generated Web Audio signal above</strong> before it leaves your
          device. ProSound never captures or measures microphone input.
        </p>
      </div>
    </Panel>
  );
}
