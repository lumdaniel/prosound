import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { computeInputListStats, isRibbonPhantomRow } from '@/features/inputlists/inputListHelpers';
import type { EventProject, InputList } from '@/lib/types';
import { formatDate, slugify } from '@/lib/utils';

export interface InputListPdfOptions {
  event?: Pick<EventProject, 'name' | 'date' | 'time' | 'venue'> | null;
  generatedAt?: Date | number;
  engineerName?: string;
  organisation?: string;
}

interface AutoTableDoc extends jsPDF {
  lastAutoTable?: {
    finalY?: number;
  };
}

/**
 * Pure PDF builder for a Stage Input List (Landscape A4).
 * Includes ProSound branding header band, metadata, full channel patch table,
 * hardware/stand/microphone summary section, safety warnings, and page numbers.
 */
export function buildInputListPdf(
  list: InputList,
  options: InputListPdfOptions = {},
): jsPDF {
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4',
    compress: false,
  }) as AutoTableDoc;

  const pageWidth = doc.internal.pageSize.getWidth(); // 297 mm
  const pageHeight = doc.internal.pageSize.getHeight(); // 210 mm
  const marginX = 12;
  const contentWidth = pageWidth - marginX * 2; // 273 mm

  const stats = computeInputListStats(list.rows);
  const generatedTs =
    options.generatedAt instanceof Date
      ? options.generatedAt.getTime()
      : (options.generatedAt ?? Date.now());
  const generatedStr = formatDate(generatedTs, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  const venueLabel = list.venue.trim() || options.event?.venue?.trim() || 'Unspecified Venue';
  const eventLabel = options.event
    ? `${options.event.name}${options.event.date ? ` (${formatDate(options.event.date)})` : ''}`
    : 'Unlinked';

  /* ------------------------------------------------------------------ */
  /* Header Band                                                        */
  /* ------------------------------------------------------------------ */
  const headerHeight = 28;
  doc.setFillColor(11, 15, 22);
  doc.rect(0, 0, pageWidth, headerHeight, 'F');

  // Cyan ProSound accent bar along bottom of header band
  doc.setFillColor(34, 211, 238);
  doc.rect(0, headerHeight, pageWidth, 1.2, 'F');

  // Brand eyebrow
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(34, 211, 238);
  const orgSuffix = options.organisation?.trim()
    ? `  //  ${options.organisation.trim().toUpperCase()}`
    : '';
  doc.text(`PROSOUND  //  STAGE INPUT & PATCH SHEET${orgSuffix}`, marginX, 8);

  // List title
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(245, 248, 252);
  const safeTitle = list.name.trim() || 'Untitled Input List';
  doc.text(safeTitle, marginX, 16.5);

  // Metadata line inside header
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(180, 192, 210);
  const engineerPart = options.engineerName?.trim()
    ? `   |   Engineer: ${options.engineerName.trim()}`
    : '';
  doc.text(
    `Venue: ${venueLabel}   |   Event: ${eventLabel}   |   Generated: ${generatedStr}${engineerPart}`,
    marginX,
    23.5,
  );

  // Right-aligned quick hardware summary box in header
  const pillW = 78;
  const pillX = pageWidth - marginX - pillW;
  doc.setFillColor(20, 27, 38);
  doc.setDrawColor(46, 58, 76);
  doc.roundedRect(pillX, 5.5, pillW, 17, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(34, 211, 238);
  doc.text(`INPUTS: ${stats.totalInputs}`, pillX + 4, 11.8);
  doc.setTextColor(245, 158, 11);
  doc.text(`+48V: ${stats.phantomCount}`, pillX + 27, 11.8);
  doc.setTextColor(230, 236, 245);
  doc.text(`DI: ${stats.diCount}  |  RF: ${stats.wirelessCount}`, pillX + 47, 11.8);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(148, 163, 184);
  doc.text(
    `Stands: ${stats.totalStands}   |   Warnings: ${
      stats.duplicateStageboxes.length + stats.ribbonPhantomRows.length
    }`,
    pillX + 4,
    18.5,
  );

  let cursorY = headerHeight + 5.5;

  // Optional list-level engineering notes banner
  if (list.notes.trim()) {
    const wrappedNotes = doc.splitTextToSize(`Stage Notes: ${list.notes.trim()}`, contentWidth - 6);
    const boxH = Math.min(20, wrappedNotes.length * 4 + 4);
    doc.setFillColor(244, 247, 251);
    doc.setDrawColor(208, 216, 228);
    doc.roundedRect(marginX, cursorY, contentWidth, boxH, 1.5, 1.5, 'FD');
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(8);
    doc.setTextColor(51, 65, 85);
    doc.text(wrappedNotes.slice(0, 4), marginX + 3, cursorY + 4.5);
    cursorY += boxH + 3.5;
  }

  /* ------------------------------------------------------------------ */
  /* Channel Table (Ch | Instrument | Mic type | Model | Stand | ...)   */
  /* ------------------------------------------------------------------ */
  const duplicateRowIds = new Set(stats.duplicateStageboxes.flatMap((d) => d.rowIds));

  const tableHead = [
    ['Ch', 'Instrument', 'Mic type', 'Model', 'Stand', 'Stagebox', '+48V', 'Monitor', 'Notes'],
  ];

  const tableBody =
    list.rows.length > 0
      ? list.rows.map((row) => {
          const ribbonWarn = isRibbonPhantomRow(row);
          const dupWarn = duplicateRowIds.has(row.id);
          return [
            String(row.channel).padStart(2, '0'),
            row.instrument.trim() || '—',
            row.micType.trim() || '—',
            row.micModel.trim() || '—',
            row.stand || 'None',
            dupWarn ? `${row.stagebox.trim()} (!)` : row.stagebox.trim() || '—',
            row.phantom ? (ribbonWarn ? '+48V !!' : '+48V') : '—',
            row.monitor.trim() || '—',
            row.notes.trim() || '',
          ];
        })
      : [['—', 'No channels configured', '—', '—', '—', '—', '—', '—', '']];

  autoTable(doc, {
    startY: cursorY,
    margin: { left: marginX, right: marginX, top: 14, bottom: 16 },
    head: tableHead,
    body: tableBody,
    theme: 'grid',
    showHead: 'everyPage',
    styles: {
      font: 'helvetica',
      fontSize: 8,
      cellPadding: { top: 2, right: 2.2, bottom: 2, left: 2.2 },
      textColor: [20, 28, 40],
      lineColor: [215, 222, 232],
      lineWidth: 0.2,
      valign: 'middle',
    },
    headStyles: {
      fillColor: [18, 25, 38],
      textColor: [240, 246, 255],
      fontStyle: 'bold',
      fontSize: 8,
      lineColor: [38, 50, 68],
    },
    alternateRowStyles: {
      fillColor: [247, 249, 252],
    },
    columnStyles: {
      0: { cellWidth: 11, halign: 'center', fontStyle: 'bold' }, // Ch
      1: { cellWidth: 42, fontStyle: 'bold' }, // Instrument
      2: { cellWidth: 27 }, // Mic type
      3: { cellWidth: 37 }, // Model
      4: { cellWidth: 26 }, // Stand
      5: { cellWidth: 21, halign: 'center', fontStyle: 'bold' }, // Stagebox
      6: { cellWidth: 15, halign: 'center', fontStyle: 'bold' }, // +48V
      7: { cellWidth: 36 }, // Monitor
      8: { cellWidth: 58 }, // Notes (sum = 273 mm)
    },
    didParseCell: (hookData) => {
      if (hookData.section !== 'body') return;
      const row = list.rows[hookData.row.index];
      if (!row) return;

      // Highlight +48V cells
      if (hookData.column.index === 6 && row.phantom) {
        if (isRibbonPhantomRow(row)) {
          hookData.cell.styles.fillColor = [254, 226, 226];
          hookData.cell.styles.textColor = [185, 28, 28];
        } else {
          hookData.cell.styles.fillColor = [254, 243, 199];
          hookData.cell.styles.textColor = [180, 83, 9];
        }
      }

      // Highlight duplicate stagebox cells
      if (hookData.column.index === 5 && duplicateRowIds.has(row.id)) {
        hookData.cell.styles.fillColor = [254, 226, 226];
        hookData.cell.styles.textColor = [185, 28, 28];
      }
    },
  });

  /* ------------------------------------------------------------------ */
  /* Summary Section (Stands, Phantom, Mic Counts, Warnings)            */
  /* ------------------------------------------------------------------ */
  let summaryY = (doc.lastAutoTable?.finalY ?? cursorY + 20) + 6;
  const standEntries = Object.entries(stats.standsByType).filter(([, c]) => (c ?? 0) > 0);
  const standSummary =
    standEntries.length > 0
      ? standEntries.map(([type, count]) => `${type}: ${count}`).join('   |   ')
      : 'None required';

  const micSummary =
    stats.micsByModel.length > 0
      ? stats.micsByModel.map((m) => `${m.model} x${m.count}`).join(', ')
      : 'No specific models listed';

  const warningsList: string[] = [];
  for (const dup of stats.duplicateStageboxes) {
    warningsList.push(
      `Duplicate stagebox "${dup.normalizedKey}" on Ch ${dup.channels.join(', ')}`,
    );
  }
  for (const rib of stats.ribbonPhantomRows) {
    warningsList.push(
      `CAUTION: +48V phantom enabled on Ribbon mic (Ch ${rib.channel} ${rib.instrument || rib.micModel})`,
    );
  }

  const micLines = doc.splitTextToSize(`Microphones & DIs: ${micSummary}`, contentWidth - 8);
  const standLines = doc.splitTextToSize(`Stands (${stats.totalStands}): ${standSummary}`, contentWidth - 8);
  const warningLines =
    warningsList.length > 0
      ? doc.splitTextToSize(`Patch Alerts: ${warningsList.join('  •  ')}`, contentWidth - 8)
      : [];

  const summaryBoxHeight =
    14 +
    standLines.length * 3.8 +
    micLines.length * 3.8 +
    (warningLines.length > 0 ? warningLines.length * 3.8 + 2 : 0);

  if (summaryY + summaryBoxHeight > pageHeight - 15) {
    doc.addPage();
    summaryY = 16;
  }

  doc.setFillColor(246, 248, 252);
  doc.setDrawColor(195, 205, 220);
  doc.roundedRect(marginX, summaryY, contentWidth, summaryBoxHeight, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(15, 23, 42);
  doc.text(
    `EQUIPMENT & PATCH SUMMARY   —   Total Inputs: ${stats.totalInputs}   |   Phantom (+48V): ${stats.phantomCount}   |   DI Boxes: ${stats.diCount}   |   Wireless: ${stats.wirelessCount}`,
    marginX + 4,
    summaryY + 6,
  );

  let lineY = summaryY + 11.5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(51, 65, 85);
  doc.text(standLines, marginX + 4, lineY);
  lineY += standLines.length * 3.8 + 1;

  doc.text(micLines, marginX + 4, lineY);
  lineY += micLines.length * 3.8 + 1;

  if (warningLines.length > 0) {
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(185, 28, 28);
    doc.text(warningLines, marginX + 4, lineY);
  }

  /* ------------------------------------------------------------------ */
  /* Footer with Page Numbers on Every Page                             */
  /* ------------------------------------------------------------------ */
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p += 1) {
    doc.setPage(p);
    doc.setDrawColor(215, 222, 232);
    doc.setLineWidth(0.2);
    doc.line(marginX, pageHeight - 10, pageWidth - marginX, pageHeight - 10);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text(
      `ProSound Stage Input List  •  ${safeTitle}  •  ${venueLabel}`,
      marginX,
      pageHeight - 6,
    );
    doc.text(
      `Page ${p} of ${totalPages}`,
      pageWidth - marginX,
      pageHeight - 6,
      { align: 'right' },
    );
  }

  return doc;
}

/**
 * Generates and triggers a browser PDF download for the given InputList.
 * Returns the generated filename.
 */
export function downloadInputListPdf(
  list: InputList,
  options: InputListPdfOptions = {},
): string {
  const doc = buildInputListPdf(list, options);
  const filename = `${slugify(list.name || 'input-list')}-input-list.pdf`;
  doc.save(filename);
  return filename;
}
