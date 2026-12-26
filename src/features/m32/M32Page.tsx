import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Bookmark, Cable, Layers, Network, SlidersHorizontal } from 'lucide-react';
import {
  Button,
  EmptyState,
  Page,
  PageHeader,
  Spinner,
  Tabs,
  useConfirm,
  useToast,
} from '@/components/ui';
import { newConsoleConfig } from '@/lib/defaults';
import { useConsoleConfigs, useEvents, usePresets } from '@/lib/hooks';
import { getKV, repo, setKV } from '@/lib/repo';
import type { ChannelPreset, ConsoleConfig, M32Channel, StageboxInput } from '@/lib/types';
import { errorMessage } from '@/lib/utils';
import { ChannelEditorModal } from './components/ChannelEditorModal';
import { ChannelsTab } from './components/ChannelsTab';
import { ConfigManagerBar } from './components/ConfigManagerBar';
import { DcaMuteTab } from './components/DcaMuteTab';
import { OutputsTab } from './components/OutputsTab';
import { PresetsTab } from './components/PresetsTab';
import { StageboxTab } from './components/StageboxTab';
import {
  applyPresetToChannel,
  cloneConsoleConfig,
  copyChannelToTargets,
  createPresetFromChannel,
  createStarterBandConfig,
  duplicateConsoleConfig,
  isConfigDirty,
  pushStageboxToChannels,
  resetChannelInConfig,
  toggleGroupAssignment,
  type CopyChannelOptions,
} from './m32Helpers';

type M32Tab = 'channels' | 'stagebox' | 'outputs' | 'dca-mute' | 'presets';
const LAST_CFG_KEY = 'm32-last-config';

export default function M32Page() {
  const configs = useConsoleConfigs();
  const presets = usePresets();
  const events = useEvents();
  const [params, setParams] = useSearchParams();
  const toast = useToast();
  const confirm = useConfirm();

  const [tab, setTab] = useState<M32Tab>('channels');
  const [selectedConfigId, setSelectedConfigId] = useState<string | null>(params.get('config'));
  const [working, setWorking] = useState<ConsoleConfig | null>(null);
  const [editingChNum, setEditingChNum] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);

  // Restore last selected config on boot
  useEffect(() => {
    if (!configs || configs.length === 0) return;
    const urlId = params.get('config');
    if (urlId && configs.some((c) => c.id === urlId)) {
      if (selectedConfigId !== urlId) setSelectedConfigId(urlId);
      return;
    }
    if (selectedConfigId && configs.some((c) => c.id === selectedConfigId)) return;
    getKV<string | null>(LAST_CFG_KEY, null).then((last) => {
      const target = (last && configs.find((c) => c.id === last)) ?? configs[0];
      if (target) setSelectedConfigId(target.id);
    });
  }, [configs, params, selectedConfigId]);

  const savedBaseline = useMemo(
    () => configs?.find((c) => c.id === selectedConfigId),
    [configs, selectedConfigId],
  );

  // Sync working copy when switching config IDs (or initial load)
  useEffect(() => {
    if (!savedBaseline) return;
    setWorking((prev) => {
      if (prev && prev.id === savedBaseline.id) return prev;
      return cloneConsoleConfig(savedBaseline);
    });
    setKV(LAST_CFG_KEY, savedBaseline.id);
  }, [savedBaseline]);

  const dirty = useMemo(() => isConfigDirty(savedBaseline, working), [savedBaseline, working]);

  // Warn before closing tab with unsaved console edits
  useEffect(() => {
    if (!dirty) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [dirty]);

  const handleSave = useCallback(async () => {
    if (!working) return;
    try {
      setSaving(true);
      const saved = await repo.consoleConfigs.save(working);
      setWorking(cloneConsoleConfig(saved));
      toast.success('M32 scene saved', `"${saved.name}" persisted to local database.`);
    } catch (e) {
      toast.error('Could not save M32 scene', errorMessage(e));
    } finally {
      setSaving(false);
    }
  }, [working, toast]);

  // Ctrl/Cmd + S shortcut
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        if (working && dirty) handleSave();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [working, dirty, handleSave]);

  const handleSelectConfig = async (nextId: string) => {
    if (nextId === selectedConfigId) return;
    if (dirty) {
      const ok = await confirm({
        title: 'Discard unsaved console edits?',
        description: `You have unsaved changes in "${working?.name}". Switching scenes will discard them.`,
        confirmLabel: 'Discard & Switch',
        danger: true,
      });
      if (!ok) return;
    }
    const target = configs?.find((c) => c.id === nextId);
    if (target) {
      setSelectedConfigId(target.id);
      setWorking(cloneConsoleConfig(target));
      setParams({ config: target.id }, { replace: true });
    }
  };

  const handleRevert = async () => {
    if (!savedBaseline || !dirty) return;
    const ok = await confirm({
      title: 'Revert unsaved changes?',
      description: 'Restore all 32 channels, stagebox inputs, bus names and DCA assignments to the last saved state.',
      confirmLabel: 'Revert changes',
      danger: true,
    });
    if (!ok) return;
    setWorking(cloneConsoleConfig(savedBaseline));
    toast.info('Reverted to last saved scene');
  };

  const handleCreateNew = async (opts: {
    name: string;
    description: string;
    eventId: string | null;
    template: 'blank' | 'band';
  }) => {
    if (dirty) {
      const ok = await confirm({
        title: 'Discard unsaved edits before creating a new scene?',
        description: 'Save your current scene first if you want to keep your recent channel edits.',
        confirmLabel: 'Discard & Create',
        danger: true,
      });
      if (!ok) return;
    }
    const cfg =
      opts.template === 'band' ? createStarterBandConfig(opts.name) : newConsoleConfig(opts.name);
    if (opts.description) cfg.description = opts.description;
    cfg.eventId = opts.eventId;
    try {
      const saved = await repo.consoleConfigs.save(cfg);
      setSelectedConfigId(saved.id);
      setWorking(cloneConsoleConfig(saved));
      setParams({ config: saved.id }, { replace: true });
      toast.success('New M32 scene created');
    } catch (e) {
      toast.error('Could not create scene', errorMessage(e));
    }
  };

  const handleDuplicate = async () => {
    if (!working) return;
    try {
      const dup = duplicateConsoleConfig(working);
      const saved = await repo.consoleConfigs.save(dup);
      setSelectedConfigId(saved.id);
      setWorking(cloneConsoleConfig(saved));
      setParams({ config: saved.id }, { replace: true });
      toast.success('Scene duplicated', `Created "${saved.name}".`);
    } catch (e) {
      toast.error('Duplicate failed', errorMessage(e));
    }
  };

  const handleDelete = async () => {
    if (!working) return;
    const ok = await confirm({
      title: `Delete "${working.name}"?`,
      description: 'This M32 console scene and all 32 channel strips inside it will be permanently removed.',
      confirmLabel: 'Delete scene',
      danger: true,
    });
    if (!ok) return;
    await repo.consoleConfigs.remove(working.id);
    const remaining = (configs ?? []).filter((c) => c.id !== working.id);
    if (remaining.length > 0) {
      setSelectedConfigId(remaining[0].id);
      setWorking(cloneConsoleConfig(remaining[0]));
      setParams({ config: remaining[0].id }, { replace: true });
    } else {
      setSelectedConfigId(null);
      setWorking(null);
      setParams({}, { replace: true });
    }
    toast.info('M32 scene deleted');
  };

  const updateChannel = (chNum: number, patch: Partial<M32Channel>) => {
    setWorking((prev) =>
      prev
        ? {
            ...prev,
            channels: prev.channels.map((c) => (c.ch === chNum ? { ...c, ...patch, ch: chNum } : c)),
          }
        : prev,
    );
  };

  const handleCopyToChannels = (sourceCh: number, targetChs: number[], opts: CopyChannelOptions) => {
    setWorking((prev) => (prev ? copyChannelToTargets(prev, sourceCh, targetChs, opts) : prev));
    toast.success(`Copied Ch ${sourceCh} settings to ${targetChs.length} channel(s)`);
  };

  const handleResetChannel = async (chNum: number) => {
    const ok = await confirm({
      title: `Reset Channel ${chNum} to factory defaults?`,
      description: 'Clears channel name, preamp gain, +48V, EQ, gate, compressor, fader and group assignments.',
      confirmLabel: 'Reset Channel',
      danger: true,
    });
    if (!ok) return;
    setWorking((prev) => (prev ? resetChannelInConfig(prev, chNum) : prev));
    toast.info(`Channel ${chNum} reset`);
  };

  const handleSavePreset = async (
    ch: M32Channel,
    meta: { name: string; category: string; description: string },
  ) => {
    try {
      const preset = createPresetFromChannel(ch, meta);
      await repo.presets.save(preset);
      toast.success('Channel preset saved', `"${preset.name}" added to your preset library.`);
    } catch (e) {
      toast.error('Could not save preset', errorMessage(e));
    }
  };

  const handleApplyPreset = (
    chNum: number,
    preset: ChannelPreset,
    preservePatchAndIdentity: boolean,
  ) => {
    setWorking((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        channels: prev.channels.map((c) =>
          c.ch === chNum ? applyPresetToChannel(c, preset, { preservePatchAndIdentity }) : c,
        ),
      };
    });
    toast.success(`Recalled "${preset.name}" onto Ch ${chNum}`);
  };

  const handleUpdatePresetMeta = async (
    preset: ChannelPreset,
    patch: { name: string; category: string; description: string },
  ) => {
    try {
      await repo.presets.save({ ...preset, ...patch });
      toast.success('Preset updated');
    } catch (e) {
      toast.error('Could not update preset', errorMessage(e));
    }
  };

  const handleDeletePreset = async (preset: ChannelPreset) => {
    const ok = await confirm({
      title: `Delete preset "${preset.name}"?`,
      description: 'Existing console scenes will not be affected.',
      confirmLabel: 'Delete preset',
      danger: true,
    });
    if (!ok) return;
    await repo.presets.remove(preset.id);
    toast.info('Preset deleted');
  };

  const updateStagebox = (inputNum: number, patch: Partial<StageboxInput>) => {
    setWorking((prev) =>
      prev
        ? {
            ...prev,
            stagebox: prev.stagebox.map((s) =>
              s.input === inputNum ? { ...s, ...patch, input: inputNum } : s,
            ),
          }
        : prev,
    );
  };

  const handleAutoRouteStagebox = () => {
    setWorking((prev) =>
      prev
        ? {
            ...prev,
            stagebox: prev.stagebox.map((s) => ({ ...s, routedToChannel: s.input })),
          }
        : prev,
    );
    toast.info('Stagebox inputs 1–16 routed 1:1 to Channels 1–16');
  };

  const handlePushStagebox = async (aesPort: 'AES50-A' | 'AES50-B', overwriteColors: boolean) => {
    if (!working) return;
    const ok = await confirm({
      title: `Push DL16 stagebox patch (${aesPort}) to M32 channels?`,
      description:
        'Copies assigned stagebox labels, +48V phantom flags and AES50 input sources onto their routed M32 channels.',
      confirmLabel: 'Push to Channels',
    });
    if (!ok) return;
    const res = pushStageboxToChannels(working.stagebox, working.channels, { aesPort, overwriteColors });
    setWorking({ ...working, channels: res.channels });
    toast.success(`Updated ${res.updatedChannels.length} M32 channel(s) from stagebox`);
  };

  const activeChannel = useMemo(
    () => (editingChNum && working ? working.channels.find((c) => c.ch === editingChNum) ?? null : null),
    [editingChNum, working],
  );

  return (
    <Page>
      <PageHeader
        eyebrow="Digital Mixing Console Surface"
        title="Midas M32 Console Management"
        subtitle="Configure all 32 input channels, DL16 AES50 stagebox sockets, 16 mix buses & 6 matrices, 8 DCA groups, 6 mute groups and recallable channel presets."
        icon={SlidersHorizontal}
        image="console"
        compact
      />

      {!configs ? (
        <Spinner label="Initialising Midas M32 console surface…" />
      ) : configs.length === 0 || !working ? (
        <EmptyState
          icon={SlidersHorizontal}
          title="No M32 console scenes saved"
          description="Create a blank 32-channel M32 configuration or start from our 16-input DL16 live band scene."
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <Button
                variant="primary"
                onClick={() =>
                  handleCreateNew({
                    name: 'Live Band – DL16 Scene',
                    description: '',
                    eventId: null,
                    template: 'band',
                  })
                }
              >
                Create Live Band Scene
              </Button>
              <Button
                variant="secondary"
                onClick={() =>
                  handleCreateNew({ name: 'Blank M32 Scene', description: '', eventId: null, template: 'blank' })
                }
              >
                Create Blank 32-Ch Scene
              </Button>
            </div>
          }
        />
      ) : (
        <div className="space-y-5">
          <ConfigManagerBar
            configs={configs}
            working={working}
            savedBaseline={savedBaseline}
            events={events ?? []}
            isDirty={dirty}
            saving={saving}
            onSelectConfig={handleSelectConfig}
            onSave={handleSave}
            onRevert={handleRevert}
            onCreateNew={handleCreateNew}
            onDuplicate={handleDuplicate}
            onDelete={handleDelete}
            onUpdateMeta={(patch) =>
              setWorking((prev) =>
                prev
                  ? {
                      ...prev,
                      name: patch.name ?? prev.name,
                      description: patch.description ?? prev.description,
                      eventId: patch.eventId !== undefined ? patch.eventId : prev.eventId,
                    }
                  : prev,
              )
            }
          />

          <Tabs<M32Tab>
            layoutId="m32-main-tabs"
            value={tab}
            onChange={setTab}
            tabs={[
              { value: 'channels', label: 'Input Channels (1–32)', icon: SlidersHorizontal, count: 32 },
              { value: 'stagebox', label: 'Stagebox (DL16 1–16)', icon: Cable, count: 16 },
              { value: 'outputs', label: 'Outputs, Buses & Matrix', icon: Network },
              { value: 'dca-mute', label: 'DCA & Mute Groups', icon: Layers },
              { value: 'presets', label: 'Channel Presets', icon: Bookmark, count: presets?.length },
            ]}
          />

          {tab === 'channels' && (
            <ChannelsTab
              config={working}
              selectedCh={editingChNum}
              onSelectChannel={setEditingChNum}
              onPatchChannel={updateChannel}
            />
          )}

          {tab === 'stagebox' && (
            <StageboxTab
              config={working}
              onUpdateStageboxInput={updateStagebox}
              onAutoRouteOneToOne={handleAutoRouteStagebox}
              onPushToChannels={handlePushStagebox}
            />
          )}

          {tab === 'outputs' && (
            <OutputsTab
              config={working}
              onUpdateBusName={(busIdx, name) =>
                setWorking((prev) => {
                  if (!prev) return prev;
                  const busNames = [...prev.busNames];
                  busNames[busIdx] = name.slice(0, 24);
                  return { ...prev, busNames };
                })
              }
              onApplyBusTemplate={(busNames) =>
                setWorking((prev) => (prev ? { ...prev, busNames: busNames.slice(0, 16) } : prev))
              }
            />
          )}

          {tab === 'dca-mute' && (
            <DcaMuteTab
              config={working}
              onUpdateDcaName={(idx, name) =>
                setWorking((prev) => {
                  if (!prev) return prev;
                  const dcaNames = [...prev.dcaNames];
                  dcaNames[idx] = name.slice(0, 24);
                  return { ...prev, dcaNames };
                })
              }
              onUpdateMuteGroupName={(idx, name) =>
                setWorking((prev) => {
                  if (!prev) return prev;
                  const muteGroupNames = [...prev.muteGroupNames];
                  muteGroupNames[idx] = name.slice(0, 24);
                  return { ...prev, muteGroupNames };
                })
              }
              onToggleChannelDca={(chNum, dcaNum) =>
                setWorking((prev) =>
                  prev
                    ? {
                        ...prev,
                        channels: prev.channels.map((c) =>
                          c.ch === chNum ? { ...c, dca: toggleGroupAssignment(c.dca, dcaNum) } : c,
                        ),
                      }
                    : prev,
                )
              }
              onToggleChannelMuteGroup={(chNum, mgNum) =>
                setWorking((prev) =>
                  prev
                    ? {
                        ...prev,
                        channels: prev.channels.map((c) =>
                          c.ch === chNum
                            ? { ...c, muteGroups: toggleGroupAssignment(c.muteGroups, mgNum) }
                            : c,
                        ),
                      }
                    : prev,
                )
              }
            />
          )}

          {tab === 'presets' && (
            <PresetsTab
              config={working}
              presets={presets}
              defaultTargetCh={editingChNum ?? 1}
              onApplyPresetToChannel={handleApplyPreset}
              onCreatePresetFromChannel={handleSavePreset}
              onUpdatePresetMeta={handleUpdatePresetMeta}
              onDeletePreset={handleDeletePreset}
            />
          )}

          <ChannelEditorModal
            open={editingChNum !== null && activeChannel !== null}
            channel={activeChannel}
            config={working}
            presets={presets ?? []}
            onClose={() => setEditingChNum(null)}
            onSelectChannel={setEditingChNum}
            onUpdateChannel={updateChannel}
            onCopyToChannels={handleCopyToChannels}
            onResetChannel={handleResetChannel}
            onSavePreset={handleSavePreset}
            onApplyPreset={handleApplyPreset}
          />
        </div>
      )}
    </Page>
  );
}
