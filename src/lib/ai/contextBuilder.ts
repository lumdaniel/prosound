import type { ConsoleConfig, EventProject, InputList } from '@/lib/types';
import { formatDb, formatHz } from '@/lib/utils';

export interface ProjectContextSelection {
  event?: EventProject | null;
  consoleConfig?: ConsoleConfig | null;
  inputList?: InputList | null;
}

/**
 * Builds a concise, token-efficient summary of the user's selected Event,
 * M32 Console Configuration, and Stage Input List so online LLMs and the
 * offline engine can tailor advice to their actual show patch.
 */
export function buildProjectContextSummary(sel: ProjectContextSelection): string {
  const sections: string[] = [];

  if (sel.event) {
    const e = sel.event;
    const lines: string[] = [
      `### Event: ${e.name}`,
      `- Type: ${e.type} (${e.status})`,
      `- Date/Time: ${e.date}${e.time ? ` at ${e.time}` : ''}`,
    ];
    if (e.venue.trim()) lines.push(`- Venue: ${e.venue.trim()}`);
    if (e.monitorRequirements.trim()) lines.push(`- Monitor requirements: ${e.monitorRequirements.trim().slice(0, 240)}`);
    if (e.outputs.length > 0) {
      const outs = e.outputs
        .slice(0, 10)
        .map((o) => `${o.output} → ${o.destination}`)
        .join('; ');
      lines.push(`- Outputs (${e.outputs.length}): ${outs}`);
    }
    if (e.equipment.length > 0) {
      const gear = e.equipment
        .slice(0, 10)
        .map((g) => `${g.quantity}× ${g.name}`)
        .join(', ');
      lines.push(`- Key equipment: ${gear}${e.equipment.length > 10 ? ' …' : ''}`);
    }
    if (e.soundcheckNotes.trim()) {
      lines.push(`- Soundcheck notes: ${e.soundcheckNotes.trim().slice(0, 200)}`);
    }
    sections.push(lines.join('\n'));
  }

  if (sel.consoleConfig) {
    const c = sel.consoleConfig;
    const activeChannels = c.channels.filter(
      (ch) =>
        ch.name.trim() !== `Ch ${String(ch.ch).padStart(2, '0')}` ||
        ch.phantom ||
        ch.hpfOn ||
        ch.comp.on ||
        ch.gate.on ||
        ch.faderDb > -85,
    );
    const lines: string[] = [`### M32 Configuration: ${c.name}`];
    if (c.description.trim()) lines.push(`- Description: ${c.description.trim().slice(0, 180)}`);
    lines.push(`-Configured channels: ${activeChannels.length} of 32 customized`);

    if (activeChannels.length > 0) {
      const chSummaries = activeChannels.slice(0, 16).map((ch) => {
        const flags: string[] = [ch.source];
        if (ch.phantom) flags.push('+48V');
        if (ch.polarity) flags.push('Ø');
        if (ch.hpfOn) flags.push(`HPF ${formatHz(ch.hpfFreq)}`);
        if (ch.comp.on) flags.push(`Comp ${ch.comp.ratio}:1 @ ${ch.comp.threshold}dB`);
        if (ch.gate.on) flags.push(`${ch.gate.mode} @ ${ch.gate.threshold}dB`);
        flags.push(`Fader ${formatDb(ch.faderDb)}`);
        return `  - Ch ${ch.ch} "${ch.name}": ${flags.join(', ')}`;
      });
      lines.push(...chSummaries);
      if (activeChannels.length > 16) {
        lines.push(`  - …plus ${activeChannels.length - 16} additional channels`);
      }
    }

    const assignedStagebox = c.stagebox.filter((s) => s.type !== 'Unassigned' || s.label.trim());
    if (assignedStagebox.length > 0) {
      const sbSummary = assignedStagebox
        .slice(0, 10)
        .map((s) => `In ${s.input}: ${s.label || s.type}${s.micModel ? ` (${s.micModel})` : ''}${s.phantom ? ' [+48V]' : ''} → Ch ${s.routedToChannel ?? 'unrouted'}`)
        .join('; ');
      lines.push(`- DL16 Stagebox (${assignedStagebox.length}/16 active): ${sbSummary}`);
    }

    const namedDcas = c.dcaNames.map((n, i) => (n.trim() ? `DCA${i + 1}:${n.trim()}` : null)).filter(Boolean);
    if (namedDcas.length > 0) lines.push(`- DCAs: ${namedDcas.join(', ')}`);

    const customBuses = c.busNames
      .map((n, i) => (n.trim() && n.trim() !== `Bus ${i + 1}` ? `Bus ${i + 1}:${n.trim()}` : null))
      .filter(Boolean);
    if (customBuses.length > 0) lines.push(`- Named Buses: ${customBuses.join(', ')}`);

    sections.push(lines.join('\n'));
  }

  if (sel.inputList) {
    const l = sel.inputList;
    const lines: string[] = [`### Stage Input List: ${l.name}`];
    if (l.venue.trim()) lines.push(`- Venue: ${l.venue.trim()}`);
    lines.push(`- Total patched rows: ${l.rows.length}`);
    const phantomRows = l.rows.filter((r) => r.phantom);
    if (phantomRows.length > 0) {
      lines.push(
        `- +48V Phantom channels (${phantomRows.length}): ${phantomRows.map((r) => `Ch ${r.channel} (${r.instrument || r.micModel || 'Input'})`).join(', ')}`,
      );
    }
    if (l.rows.length > 0) {
      const rowLines = l.rows.slice(0, 20).map((r) => {
        const mic = [r.micType, r.micModel].filter(Boolean).join(' ');
        return `  - Ch ${r.channel}: ${r.instrument || 'Unlabelled'} | ${mic || 'No mic'} | ${r.stagebox || 'Local'}${r.phantom ? ' | +48V' : ''}${r.monitor ? ` | Mon: ${r.monitor}` : ''}`;
      });
      lines.push(...rowLines);
      if (l.rows.length > 20) {
        lines.push(`  - …plus ${l.rows.length - 20} more rows`);
      }
    }
    sections.push(lines.join('\n'));
  }

  return sections.join('\n\n');
}
