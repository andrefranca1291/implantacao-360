'use strict';

function createReportPdf(text, outdated = false, Pdf = globalThis.jspdf?.jsPDF) {
  const doc = new Pdf({ format: 'a4', unit: 'mm', compress: true });
  const margin = 19;
  const lineHeight = 5.5;
  const bottom = 271;
  const textWidth = doc.internal.pageSize.getWidth() - margin * 2;
  let y;

  function startPage(first) {
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(2, 7, 136);
    doc.setFontSize(first ? 17 : 10);
    doc.text(first ? 'Relatório de pré-implantação' : 'Implantação 360°', margin, 19);
    doc.setDrawColor(212, 217, 237);
    doc.line(margin, 23, margin + textWidth, 23);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(11);
    doc.setTextColor(8, 12, 22);
    y = 32;
  }

  doc.setProperties({ title: 'Relatório de pré-implantação', subject: 'Levantamento de processos ERP' });
  doc.setLanguage('pt-BR');
  startPage(true);
  const paragraphs = text.normalize('NFC').replaceAll('→', ' -> ').replaceAll('✓', 'OK')
    .trim().split(/\r?\n\s*\r?\n/);
  if (outdated) paragraphs.unshift('O levantamento foi alterado depois deste relatório. Atualize o texto antes de compartilhá-lo.');
  for (const paragraph of paragraphs) {
    for (const line of doc.splitTextToSize(paragraph, textWidth)) {
      if (y > bottom) {
        doc.addPage();
        startPage(false);
      }
      doc.text(line, margin, y);
      y += lineHeight;
    }
    y += 3;
  }
  const pages = doc.getNumberOfPages();
  for (let page = 1; page <= pages; page++) {
    doc.setPage(page);
    doc.setFontSize(9);
    doc.setTextColor(70, 80, 105);
    doc.text(page + ' / ' + pages, margin + textWidth, 286, { align: 'right' });
  }
  return doc;
}

if (typeof module !== 'undefined') module.exports = { createReportPdf };
