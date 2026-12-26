import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Bot,
  Database,
  Download,
  HardDrive,
  KeyRound,
  Moon,
  Palette,
  RotateCcw,
  Settings as SettingsIcon,
  Sparkles,
  Sun,
  Upload,
  User,
} from 'lucide-react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  Badge,
  Button,
  Field,
  Input,
  Modal,
  Page,
  PageHeader,
  Panel,
  Select,
  TextField,
  Toggle,
  useConfirm,
  useToast,
} from '@/components/ui';
import { useSettings } from '@/lib/hooks';
import { clearAllData, createBackup, importBackup, parseBackup, type ImportReport } from '@/lib/backup';
import { ensureSeeded } from '@/lib/seed';
import { db } from '@/lib/db';
import { cn, downloadFile, errorMessage } from '@/lib/utils';

export default function SettingsPage() {
  const { settings, update } = useSettings();
  const toast = useToast();
  const confirm = useConfirm();
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [includeSecrets, setIncludeSecrets] = useState(false);
  const [importMode, setImportMode] = useState<'merge' | 'replace'>('merge');
  const [report, setReport] = useState<ImportReport | null>(null);

  const counts = useLiveQuery(async () => ({
    events: await db.events.count(),
    consoleConfigs: await db.consoleConfigs.count(),
    presets: await db.presets.count(),
    inputLists: await db.inputLists.count(),
    soundchecks: await db.soundchecks.count(),
    equipment: await db.equipment.count(),
    notes: await db.notes.count(),
    chats: await db.chats.count(),
  }));

  const save = async (patch: Parameters<typeof update>[0], msg?: string) => {
    try {
      await update(patch);
      if (msg) toast.success(msg);
    } catch (e) {
      toast.error('Could not save settings', errorMessage(e));
    }
  };

  const doExport = async () => {
    setBusy('export');
    try {
      const backup = await createBackup({ includeSecrets });
      const stamp = new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-');
      downloadFile(`prosound-backup-${stamp}.json`, JSON.stringify(backup, null, 2));
      toast.success('Backup exported', 'Keep the JSON file somewhere safe.');
    } catch (e) {
      toast.error('Export failed', errorMessage(e));
    } finally {
      setBusy(null);
    }
  };

  const doImport = async (file: File) => {
    setBusy('import');
    try {
      const text = await file.text();
      const backup = parseBackup(text);
      if (importMode === 'replace') {
        const ok = await confirm({
          title: 'Replace all data?',
          description:
            'Existing events, configurations, lists, inventory and notes will be replaced by the backup contents.',
          confirmLabel: 'Replace data',
          danger: true,
        });
        if (!ok) return;
      }
      const r = await importBackup(backup, importMode);
      setReport(r);
      toast.success('Backup imported');
    } catch (e) {
      toast.error('Import failed', errorMessage(e));
    } finally {
      setBusy(null);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const doReset = async () => {
    const ok = await confirm({
      title: 'Reset all data?',
      description:
        'This permanently deletes every event, configuration, list, inventory item, note and chat on this device. Export a backup first if you might need it.',
      confirmLabel: 'Delete everything',
      danger: true,
    });
    if (!ok) return;
    setBusy('reset');
    try {
      await clearAllData();
      localStorage.removeItem('prosound-theme');
      toast.success('All data deleted');
    } catch (e) {
      toast.error('Reset failed', errorMessage(e));
    } finally {
      setBusy(null);
    }
  };

  const restoreSamples = async () => {
    setBusy('seed');
    try {
      await db.settings.delete('kv:seeded-v1');
      await ensureSeeded();
      toast.success('Sample data added');
    } catch (e) {
      toast.error('Could not add samples', errorMessage(e));
    } finally {
      setBusy(null);
    }
  };

  return (
    <Page>
      <PageHeader
        eyebrow="System Preferences & Storage"
        title="Settings & Backup"
        subtitle="Personalise your FOH workstation, connect an optional cloud or local AI model, and back up or restore your local IndexedDB database."
        icon={SettingsIcon}
        image="console"
        compact
      />

      <div className="grid gap-6 xl:grid-cols-2">
        <Panel title="Appearance & Motion" subtitle="FOH dark booth mode or daylight mode" icon={Palette} accent="accent" screws>
          <div className="grid gap-4 sm:grid-cols-2">
            {(['dark', 'light'] as const).map((t) => (
              <motion.button
                key={t}
                type="button"
                whileHover={{ y: -2 }}
                onClick={() => save({ theme: t }, `Switched to ${t} theme`)}
                className={cn(
                  'relative overflow-hidden rounded-xl border p-4 text-left transition',
                  settings.theme === t ? 'border-accent shadow-glow' : 'border-line hover:border-accent/40',
                )}
              >
                <div
                  className={cn(
                    'mb-3 h-16 rounded-lg border',
                    t === 'dark' ? 'border-slate-700 bg-[#0b0f16]' : 'border-slate-300 bg-slate-100',
                  )}
                >
                  <div className="flex h-full items-end gap-1 p-2">
                    {[40, 70, 55, 90, 35, 60].map((h, i) => (
                      <span
                        key={i}
                        className={cn('flex-1 rounded-sm', t === 'dark' ? 'bg-cyan-400/70' : 'bg-cyan-600/70')}
                        style={{ height: `${h}%` }}
                      />
                    ))}
                  </div>
                </div>
                <p className="flex items-center gap-2 text-sm font-semibold">
                  {t === 'dark' ? <Moon className="h-4 w-4 text-accent" /> : <Sun className="h-4 w-4 text-amber" />}
                  {t === 'dark' ? 'Dark (FOH booth)' : 'Light (daylight)'}
                </p>
                {settings.theme === t && (
                  <Badge tone="accent" className="absolute right-3 top-3">
                    Active
                  </Badge>
                )}
              </motion.button>
            ))}
          </div>
          <div className="mt-5 flex flex-col gap-3">
            <Toggle
              checked={settings.animations}
              onChange={(v) => save({ animations: v })}
              label="Hardware animations & motion effects"
            />
            <Toggle
              checked={settings.sidebarCollapsed}
              onChange={(v) => save({ sidebarCollapsed: v })}
              label="Compact icon-only sidebar on desktop"
            />
          </div>
        </Panel>

        <Panel title="Engineer Profile" subtitle="Displayed on reports and pre-filled into new events" icon={User} accent="amber" screws>
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              label="Engineer name"
              value={settings.engineerName}
              maxLength={60}
              onChange={(e) => save({ engineerName: e.target.value })}
              placeholder="e.g. Alex Rivera"
            />
            <TextField
              label="Organisation / church / company"
              value={settings.organisation}
              maxLength={80}
              onChange={(e) => save({ organisation: e.target.value })}
              placeholder="e.g. Grace Community Production"
            />
            <TextField
              label="Default venue"
              className="sm:col-span-2"
              value={settings.defaultVenue}
              maxLength={120}
              onChange={(e) => save({ defaultVenue: e.target.value })}
              placeholder="Pre-filled when creating new events"
            />
          </div>
          <p className="mt-3 text-xs text-subtle">All profile changes persist automatically to your local database.</p>
        </Panel>

        <Panel
          title="AI Sound Engineering Assistant Provider"
          subtitle="Works out-of-the-box offline, or connect Gemini / OpenAI-compatible endpoints"
          icon={Bot}
          accent="violet"
          className="xl:col-span-2"
          screws
        >
          <div className="grid gap-4 lg:grid-cols-3">
            {(
              [
                {
                  id: 'offline',
                  title: 'Offline Knowledge Engine',
                  desc: 'Built-in, private, instant. Answers M32, EQ, dynamics, routing and troubleshooting questions offline.',
                  icon: HardDrive,
                },
                {
                  id: 'gemini',
                  title: 'Google Gemini API',
                  desc: 'Live conversational answers using your own Google AI Studio API key.',
                  icon: Sparkles,
                },
                {
                  id: 'openai',
                  title: 'OpenAI-Compatible',
                  desc: 'Connect OpenAI or a local server (Ollama / LM Studio) exposing /v1/chat/completions.',
                  icon: Bot,
                },
              ] as const
            ).map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => save({ aiProvider: p.id })}
                className={cn(
                  'rounded-xl border p-4 text-left transition',
                  settings.aiProvider === p.id ? 'border-violet bg-violet/10' : 'border-line hover:border-violet/50',
                )}
              >
                <div className="flex items-center justify-between">
                  <p className="flex items-center gap-2 font-semibold">
                    <p.icon className="h-4 w-4 text-violet" /> {p.title}
                  </p>
                  {settings.aiProvider === p.id && <Badge tone="violet">Selected</Badge>}
                </div>
                <p className="mt-1.5 text-xs text-muted">{p.desc}</p>
              </button>
            ))}
          </div>

          {settings.aiProvider === 'gemini' && (
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Field label="Gemini API key" hint="Stored locally on this device only. Excluded from backups unless enabled.">
                <div className="relative">
                  <KeyRound className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-subtle" />
                  <Input
                    type="password"
                    className="pl-9"
                    value={settings.geminiApiKey}
                    onChange={(e) => save({ geminiApiKey: e.target.value.trim() })}
                    placeholder="AIza…"
                    autoComplete="off"
                  />
                </div>
              </Field>
              <Field label="Gemini model">
                <Input
                  value={settings.geminiModel}
                  onChange={(e) => save({ geminiModel: e.target.value.trim() })}
                  placeholder="gemini-2.5-flash"
                />
              </Field>
            </div>
          )}
          {settings.aiProvider === 'openai' && (
            <div className="mt-5 grid gap-4 sm:grid-cols-3">
              <Field label="Base URL" hint="e.g. https://api.openai.com/v1 or http://localhost:11434/v1">
                <Input
                  value={settings.openaiBaseUrl}
                  onChange={(e) => save({ openaiBaseUrl: e.target.value.trim() })}
                />
              </Field>
              <Field label="API key" hint="Leave blank for local Ollama/LM Studio servers.">
                <Input
                  type="password"
                  value={settings.openaiApiKey}
                  onChange={(e) => save({ openaiApiKey: e.target.value.trim() })}
                  autoComplete="off"
                />
              </Field>
              <Field label="Model">
                <Input
                  value={settings.openaiModel}
                  onChange={(e) => save({ openaiModel: e.target.value.trim() })}
                  placeholder="gpt-4o-mini / llama3.1"
                />
              </Field>
            </div>
          )}
        </Panel>

        <Panel
          title="Database, Validation & Backup"
          subtitle="Transactional IndexedDB local storage with Zod schema validation on every write and import"
          icon={Database}
          accent="led"
          className="xl:col-span-2"
          screws
        >
          <div className="grid gap-6 lg:grid-cols-[1fr_1fr_1.2fr]">
            <div className="panel-inset flex flex-col justify-between p-4">
              <div>
                <p className="flex items-center gap-2 font-semibold">
                  <Download className="h-4 w-4 text-led" /> Export Full Backup
                </p>
                <p className="mt-1 text-xs text-muted">
                  Downloads a portable JSON archive containing all events, M32 console configurations, channel presets,
                  stage input lists, soundchecks, equipment inventory, notes and AI chats.
                </p>
                <Toggle
                  className="mt-3"
                  size="sm"
                  checked={includeSecrets}
                  onChange={setIncludeSecrets}
                  label={<span className="text-xs">Include API keys in export</span>}
                />
              </div>
              <Button
                variant="primary"
                className="mt-4 w-full justify-center"
                loading={busy === 'export'}
                icon={<Download className="h-4 w-4" />}
                onClick={doExport}
              >
                Export JSON Backup
              </Button>
            </div>

            <div className="panel-inset flex flex-col justify-between p-4">
              <div>
                <p className="flex items-center gap-2 font-semibold">
                  <Upload className="h-4 w-4 text-accent" /> Validate & Import Backup
                </p>
                <p className="mt-1 text-xs text-muted">
                  Every record is schema-validated before writing. Corrupted rows are safely skipped and reported.
                </p>
                <Field label="Import mode" className="mt-3">
                  <Select value={importMode} onChange={(e) => setImportMode(e.target.value as 'merge' | 'replace')}>
                    <option value="merge">Merge (upsert matching IDs, keep existing)</option>
                    <option value="replace">Replace (clear tables before importing)</option>
                  </Select>
                </Field>
              </div>
              <input
                ref={fileRef}
                type="file"
                accept="application/json,.json"
                className="hidden"
                onChange={(e) => e.target.files?.[0] && doImport(e.target.files[0])}
              />
              <Button
                className="mt-4 w-full justify-center"
                loading={busy === 'import'}
                icon={<Upload className="h-4 w-4" />}
                onClick={() => fileRef.current?.click()}
              >
                Select Backup File…
              </Button>
            </div>

            <div className="panel-inset p-4">
              <div className="flex items-center justify-between">
                <p className="font-semibold">Records Stored on Device</p>
                <Badge tone="led" dot>
                  IndexedDB Active
                </Badge>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
                {counts
                  ? Object.entries({
                      Events: counts.events,
                      'M32 configs': counts.consoleConfigs,
                      Presets: counts.presets,
                      'Input lists': counts.inputLists,
                      Soundchecks: counts.soundchecks,
                      Equipment: counts.equipment,
                      Notes: counts.notes,
                      'AI chats': counts.chats,
                    }).map(([k, v]) => (
                      <div key={k} className="flex items-center justify-between rounded-lg bg-surface px-3 py-1.5">
                        <span className="text-xs text-muted">{k}</span>
                        <span className="font-lcd text-xs text-accent">{v}</span>
                      </div>
                    ))
                  : null}
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  icon={<RotateCcw className="h-3.5 w-3.5" />}
                  loading={busy === 'seed'}
                  onClick={restoreSamples}
                >
                  Restore Sample Projects
                </Button>
                <Button size="sm" variant="danger" loading={busy === 'reset'} onClick={doReset}>
                  Reset All Data
                </Button>
              </div>
            </div>
          </div>
        </Panel>
      </div>

      <Modal
        open={!!report}
        onClose={() => setReport(null)}
        title="Backup Import Report"
        footer={
          <Button variant="primary" onClick={() => setReport(null)}>
            Done
          </Button>
        }
      >
        {report && (
          <div className="space-y-3 text-sm">
            <div className="grid grid-cols-2 gap-2">
              {Object.keys(report.imported).map((k) => (
                <div key={k} className="flex justify-between rounded-lg bg-surface-2 px-3 py-2">
                  <span className="text-muted">{k}</span>
                  <span>
                    <span className="font-mono text-led">{report.imported[k]} imported</span>
                    {report.skipped[k] > 0 && <span className="font-mono text-danger"> / {report.skipped[k]} skipped</span>}
                  </span>
                </div>
              ))}
            </div>
            {report.errors.length > 0 && (
              <pre className="max-h-40 overflow-auto rounded-lg bg-surface-2 p-3 font-mono text-xs text-danger">
                {report.errors.join('\n')}
              </pre>
            )}
          </div>
        )}
      </Modal>
    </Page>
  );
}
