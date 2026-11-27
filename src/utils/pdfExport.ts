import { jsPDF } from 'jspdf';
import { localizeUnknown, TRANSLATIONS } from '../i18n/translations.ts';
import type { CarIdentificationResult, Language } from '../types/car.ts';

export function exportIdentificationPdf(result: CarIdentificationResult, lang: Language) {
  const t = TRANSLATIONS[lang];
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  let y = 48;

  // Header bar
  doc.setFillColor(11, 18, 33);
  doc.rect(0, 0, pageWidth, 86, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.text('CAR AI', 40, 38);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(96, 165, 250);
  doc.text('ONE IMAGE. ONE CAR. POWERFUL AI.', 40, 56);
  doc.setTextColor(203, 213, 225);
  doc.text(new Date(result.analyzedAt).toLocaleString(), pageWidth - 40, 38, { align: 'right' });

  y = 118;
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text(t.result.header, 40, y);

  y += 10;
  doc.setDrawColor(226, 232, 240);
  doc.line(40, y, pageWidth - 40, y);
  y += 22;

  const rows: [string, string][] = [
    [t.result.fields.manufacturer, localizeUnknown(result.manufacturer, lang)],
    [t.result.fields.brand, localizeUnknown(result.brand, lang)],
    [t.result.fields.model, localizeUnknown(result.model, lang)],
    [t.result.fields.generation, localizeUnknown(result.generation, lang)],
    [t.result.fields.productionYear, localizeUnknown(result.productionYear, lang)],
    [t.result.fields.bodyType, localizeUnknown(result.bodyType, lang)],
    [t.result.fields.trim, localizeUnknown(result.trim, lang)],
    [t.result.fields.fuelType, localizeUnknown(result.fuelType, lang)],
    [t.result.fields.engine, localizeUnknown(result.engine, lang)],
    [t.result.fields.transmission, localizeUnknown(result.transmission, lang)],
    [t.result.fields.drivetrain, localizeUnknown(result.drivetrain, lang)],
    [t.result.fields.color, localizeUnknown(result.color, lang)],
    [t.result.fields.faceliftStatus, localizeUnknown(result.faceliftStatus, lang)],
    [t.result.fields.confidenceScore, `${result.confidenceScore}%`],
  ];

  doc.setFontSize(10.5);
  for (const [label, value] of rows) {
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(71, 85, 105);
    doc.text(`${label}:`, 40, y);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(15, 23, 42);
    const wrapped = doc.splitTextToSize(value, pageWidth - 230);
    doc.text(wrapped, 190, y);
    y += Math.max(18, wrapped.length * 14);
  }

  if (result.candidates.length > 0) {
    y += 12;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(15, 23, 42);
    doc.text(t.result.candidatesTitle, 40, y);
    y += 18;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    result.candidates.forEach((c, idx) => {
      const line = `${idx + 1}. ${c.brand} ${c.model} ${c.generation !== 'Unknown' ? c.generation : ''} — ${c.confidence}% (${c.yearRange})`;
      doc.text(line, 48, y);
      y += 16;
    });
  }

  if (result.designElements.length > 0 && y < 710) {
    y += 12;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text(t.result.designElementsTitle, 40, y);
    y += 18;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    for (const el of result.designElements) {
      if (y > 760) break;
      const wrapped = doc.splitTextToSize(`• ${el}`, pageWidth - 96);
      doc.text(wrapped, 48, y);
      y += wrapped.length * 13 + 3;
    }
  }

  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  const disclaimerWrapped = doc.splitTextToSize(t.result.disclaimer, pageWidth - 80);
  doc.text(disclaimerWrapped, 40, 805);

  const safeName = `${result.brand}-${result.model}-${result.generation}`
    .replace(/[^a-z0-9-_]+/gi, '-')
    .toLowerCase();
  doc.save(`car-ai-${safeName}.pdf`);
}
