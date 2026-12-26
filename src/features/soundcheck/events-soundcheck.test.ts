import { describe, expect, it } from 'vitest';
import {
  EVENT_TEMPLATES,
  applyEventTemplate,
  computeEventStats,
  formatCountdown,
} from '@/data/eventTemplates';
import {
  SOUNDCHECK_CATEGORIES,
  calculateSoundcheckProgress,
  getNextIncompleteTask,
  setCategoryCompleted,
} from '@/data/soundcheck';
import { newEvent } from '@/lib/defaults';
import { EVENT_TYPES } from '@/lib/types';

describe('Event templates & Soundcheck progress engine', () => {
  it('provides rich templates for all 8 event types and merges without duplicates', () => {
    for (const type of EVENT_TYPES) {
      const tpl = EVENT_TEMPLATES[type];
      expect(tpl).toBeDefined();
      expect(tpl.checklist.length).toBeGreaterThanOrEqual(5);
      expect(tpl.equipment.length).toBeGreaterThanOrEqual(3);
      expect(tpl.outputs.length).toBeGreaterThanOrEqual(2);
    }
    const base = applyEventTemplate(newEvent({ name: 'VIP Keynote', type: 'VIP speech' }), 'VIP speech', 'replace');
    const count1 = base.checklist.length;
    const mergedAgain = applyEventTemplate(base, 'VIP speech', 'merge');
    expect(mergedAgain.checklist.length).toBe(count1);

    expect(formatCountdown('2026-12-25', '2026-12-23').days).toBe(2);
    expect(computeEventStats([base], '2020-01-01').upcoming).toBe(1);
  });

  it('tracks soundcheck completion across all 11 required stages', () => {
    expect(SOUNDCHECK_CATEGORIES.length).toBe(11);
    const p0 = calculateSoundcheckProgress({});
    expect(p0.percentage).toBe(0);
    expect(p0.totalTasks).toBeGreaterThan(50);

    const next0 = getNextIncompleteTask({});
    expect(next0).not.toBeNull();

    const afterCat1 = setCategoryCompleted({}, SOUNDCHECK_CATEGORIES[0].id, true);
    const p1 = calculateSoundcheckProgress(afterCat1);
    expect(p1.completedCategories).toBe(1);
    expect(p1.percentage).toBeGreaterThan(0);
  });
});
