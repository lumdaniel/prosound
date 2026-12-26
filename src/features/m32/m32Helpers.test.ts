import { describe, expect, it } from 'vitest';
import { defaultChannel, newConsoleConfig } from '@/lib/defaults';
import {
  applyPresetToChannel,
  computeEffectiveChannelLevel,
  copyChannelToTargets,
  createPresetFromChannel,
  findStageboxRoutingConflicts,
  isConfigDirty,
  pushStageboxToChannels,
  sanitizeEqBandForSlot,
  toggleGroupAssignment,
} from './m32Helpers';

describe('M32 console helpers', () => {
  it('detects dirty console state ignoring timestamps', () => {
    const a = newConsoleConfig('Scene A');
    const b = { ...newConsoleConfig('Scene A'), id: a.id, channels: a.channels, stagebox: a.stagebox, updatedAt: a.updatedAt + 999 };
    expect(isConfigDirty(a, b)).toBe(false);
    const edited = copyChannelToTargets(
      { ...a, channels: a.channels.map((c, i) => (i === 0 ? { ...c, gainDb: 34, phantom: true } : c)) },
      1,
      [2, 3],
    );
    expect(isConfigDirty(a, edited)).toBe(true);
    expect(edited.channels[1].gainDb).toBe(34);
    expect(edited.channels[2].phantom).toBe(true);
    expect(edited.channels[1].ch).toBe(2);
  });

  it('enforces M32 outer vs inner EQ band filter types', () => {
    // Band 2 (index 1) only permits PEQ / VEQ on M32
    const mid = sanitizeEqBandForSlot({ type: 'HShv', freq: 1200, gain: 4, q: 1.5 }, 1);
    expect(mid.type).toBe('PEQ');
    // Band 4 (index 3) allows HShv
    const high = sanitizeEqBandForSlot({ type: 'HShv', freq: 10000, gain: 2, q: 0.7 }, 3);
    expect(high.type).toBe('HShv');
  });

  it('pushes stagebox inputs to routed channels and detects conflicts', () => {
    const cfg = newConsoleConfig('Patch Test');
    cfg.stagebox[0] = {
      input: 1,
      type: 'Vocal mic (wired)',
      label: 'Lead Vox',
      micModel: 'SM58',
      phantom: false,
      routedToChannel: 1,
      notes: '',
    };
    cfg.stagebox[1] = {
      input: 2,
      type: 'Keyboard',
      label: 'Keys L',
      micModel: 'Active DI',
      phantom: true,
      routedToChannel: 1, // deliberate conflict
      notes: '',
    };
    expect(findStageboxRoutingConflicts(cfg.stagebox)).toEqual([{ channel: 1, inputs: [1, 2] }]);

    cfg.stagebox[1].routedToChannel = 2;
    const pushed = pushStageboxToChannels(cfg.stagebox, cfg.channels, { aesPort: 'AES50-A' });
    expect(pushed.updatedChannels).toEqual([1, 2]);
    expect(pushed.channels[0].name).toBe('Lead Vox');
    expect(pushed.channels[0].source).toBe('AES50-A 1');
    expect(pushed.channels[1].phantom).toBe(true);
    expect(pushed.channels[1].color).toBe('blue');
  });

  it('computes DCA logarithmic summing and mute group overrides accurately', () => {
    const ch = { ...defaultChannel(1), faderDb: -5, dca: [1, 2], muteGroups: [3] };
    const dcaDb = [3, -4, 0, 0, 0, 0, 0, 0];
    const state = computeEffectiveChannelLevel(ch, dcaDb, Array(8).fill(false), Array(6).fill(false));
    expect(state.effectiveDb).toBeCloseTo(-6, 1);
    expect(state.dcaDeltaDb).toBeCloseTo(-1, 1);
    expect(state.effectivelyMuted).toBe(false);

    // Mute group 3 engaged -> muted
    const muted = computeEffectiveChannelLevel(ch, dcaDb, Array(8).fill(false), [false, false, true, false, false, false]);
    expect(muted.effectivelyMuted).toBe(true);
    expect(muted.effectiveDb).toBe(-90);
    expect(muted.muteReasons).toContain('muteGroup');
  });

  it('recalls preset while preserving target patch & custom channel name when requested', () => {
    const src = { ...defaultChannel(1), name: 'Warm Vox', gainDb: 30, hpfOn: true, hpfFreq: 110 };
    const preset = createPresetFromChannel(src, { name: 'Warm Vocal', category: 'Vocal', description: 'Test' });
    const target = { ...defaultChannel(5), name: 'Pastor Mic', source: 'AES50-A 14', color: 'cyan' as const, dca: [6] };
    const recalled = applyPresetToChannel(target, preset, { preservePatchAndIdentity: true });
    expect(recalled.ch).toBe(5);
    expect(recalled.name).toBe('Pastor Mic');
    expect(recalled.source).toBe('AES50-A 14');
    expect(recalled.hpfOn).toBe(true);
    expect(recalled.hpfFreq).toBe(110);
    expect(toggleGroupAssignment([1, 3], 2)).toEqual([1, 2, 3]);
  });
});
