import { describe, expect, it } from 'vitest';
import { STAGE_TEMPLATES } from '@/data/stageTemplates';
import { newInputList, newInputRow } from '@/lib/defaults';
import { buildInputListPdf } from '@/lib/pdf/inputListPdf';
import {
  computeInputListStats,
  nextStageboxInput,
  reorderRows,
} from './inputListHelpers';

describe('Stage Input List Builder helpers & PDF generator', () => {
  it('reorders rows, renumbers channels, suggests next stagebox socket and detects ribbon +48V & duplicate sockets', () => {
    const rows = [
      newInputRow(1, { instrument: 'Kick', micType: 'Dynamic', micModel: 'Beta 52A', stagebox: 'SB 1', stand: 'Short boom' }),
      newInputRow(2, { instrument: 'Overhead L', micType: 'Condenser', micModel: 'NT5', stagebox: 'SB 3', phantom: true, stand: 'Overhead boom' }),
      newInputRow(3, { instrument: 'Guitar Ribbon', micType: 'Ribbon', micModel: 'R-121', stagebox: 'sb3', phantom: true, stand: 'Short boom' }),
    ];

    expect(nextStageboxInput(rows, 'SB')).toBe('SB 2');

    const moved = reorderRows(rows, 2, 0);
    expect(moved[0].instrument).toBe('Guitar Ribbon');
    expect(moved[0].channel).toBe(1);
    expect(moved[2].channel).toBe(3);

    const stats = computeInputListStats(moved);
    expect(stats.totalInputs).toBe(3);
    expect(stats.phantomCount).toBe(2);
    expect(stats.duplicateStageboxes.length).toBe(1);
    expect(stats.ribbonPhantomRows.length).toBe(1);
    expect(STAGE_TEMPLATES.length).toBeGreaterThanOrEqual(5);
  });

  it('builds a valid landscape A4 PDF patch sheet using jsPDF + autoTable', () => {
    const list = newInputList('Worship Band Stage Patch');
    list.venue = 'Main Sanctuary';
    list.rows = [
      newInputRow(1, { instrument: 'Lead Vocal', micType: 'Dynamic', micModel: 'SM58', stagebox: 'SB 1', monitor: 'Wedge 1' }),
      newInputRow(2, { instrument: 'Keys L', micType: 'DI', micModel: 'Active DI', stagebox: 'SB 2', phantom: true, stand: 'None' }),
    ];
    const doc = buildInputListPdf(list, { engineerName: 'Alex' });
    expect(doc.getNumberOfPages()).toBeGreaterThanOrEqual(1);
    const rawPdf = doc.output();
    expect(rawPdf).toContain('%PDF-');
  });
});
