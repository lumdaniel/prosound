import { beforeEach, describe, expect, it } from 'vitest';
import { clearAllData, createBackup, importBackup, parseBackup } from './backup';
import { repo, updateSettings, getSettings } from './repo';
import { newConsoleConfig, newEvent, newInputList } from './defaults';
import { ValidationError } from './validation';

describe('Database persistence, Zod validation & JSON backup/restore', () => {
  beforeEach(async () => {
    await clearAllData();
  });

  it('validates and persists events, console configs and input lists', async () => {
    const evt = newEvent({ name: 'Sunday Service', venue: 'Main Sanctuary' });
    await repo.events.save(evt);

    const cfg = newConsoleConfig('FOH Worship Scene');
    await repo.consoleConfigs.save(cfg);

    const list = newInputList('Stage Patch A');
    await repo.inputLists.save(list);

    expect(await repo.events.count()).toBe(1);
    expect((await repo.events.get(evt.id))?.venue).toBe('Main Sanctuary');
    expect(await repo.consoleConfigs.count()).toBe(1);
    expect(await repo.inputLists.count()).toBe(1);
  });

  it('rejects invalid records with ValidationError', async () => {
    const badEvent = newEvent({ name: '   ', date: 'not-a-date' });
    await expect(repo.events.save(badEvent)).rejects.toThrow(ValidationError);
    expect(await repo.events.count()).toBe(0);
  });

  it('exports a backup excluding API keys by default and restores cleanly while skipping bad rows', async () => {
    await updateSettings({ engineerName: 'Jordan', geminiApiKey: 'secret-key-123' });
    const evt = newEvent({ name: 'Gala Night', venue: 'Ballroom' });
    await repo.events.save(evt);

    const backup = await createBackup({ includeSecrets: false });
    expect(backup.settings?.engineerName).toBe('Jordan');
    expect(backup.settings?.geminiApiKey).toBeUndefined();

    // Corrupt one extra row to verify partial-skip resilience
    const json = JSON.stringify({
      ...backup,
      tables: {
        ...backup.tables,
        events: [...(backup.tables.events ?? []), { id: 'broken', name: '' }],
      },
    });

    await clearAllData();
    expect(await repo.events.count()).toBe(0);

    const parsed = parseBackup(json);
    const report = await importBackup(parsed, 'replace');
    expect(report.imported.events).toBe(1);
    expect(report.skipped.events).toBe(1);
    expect(await repo.events.count()).toBe(1);
    expect((await getSettings()).engineerName).toBe('Jordan');
  });
});
