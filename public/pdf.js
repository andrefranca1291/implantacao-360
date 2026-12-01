'use strict';

function reportBlocks(text) {
  const blocks = [];
  let paragraph = [];
  for (const line of text.trim().split(/\r?\n/)) {
    const heading = line.match(/^#{2,3}\s+(.+)$/);
    if (heading || !line.trim()) {
      if (paragraph.length) blocks.push({ text: paragraph.join('\n').trim() });
      paragraph = [];
      if (heading) blocks.push({ heading: true, text: heading[1].trim() });
    } else {
      paragraph.push(line);
    }
  }
  if (paragraph.length) blocks.push({ text: paragraph.join('\n').trim() });
  return blocks;
}

function createReportPdf(text, outdated = false, Pdf = globalThis.jspdf?.jsPDF, identity = {}) {
  const doc = new Pdf({ format: 'a4', unit: 'mm', compress: true });
  const margin = 19;
  const lineHeight = 5.5;
  const bottom = 271;
  const textWidth = doc.internal.pageSize.getWidth() - margin * 2;
  let y;

  function startPage(first) {
    let headerY = 19;
    doc.setTextColor(8, 12, 22);
    if (first) {
      for (const [label, bold] of [[identity.customer, true], [identity.sponsor && 'Sponsor ' + identity.sponsor, false]]) {
        if (!label) continue;
        doc.setFont('helvetica', bold ? 'bold' : 'normal');
        doc.setFontSize(bold ? 12 : 10);
        for (const line of doc.splitTextToSize(label, textWidth)) {
          doc.text(line, margin, headerY);
          headerY += lineHeight;
        }
      }
    }
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(2, 7, 136);
    doc.setFontSize(first ? 17 : 10);
    doc.text(first ? 'Levantamento de Processos' : 'Implantação 360°', margin, headerY);
    doc.setDrawColor(212, 217, 237);
    doc.line(margin, headerY + 4, margin + textWidth, headerY + 4);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(11);
    doc.setTextColor(8, 12, 22);
    y = headerY + 13;
  }

  doc.setProperties({ title: 'Levantamento de Processos', subject: 'Levantamento de processos ERP' });
  doc.setLanguage('pt-BR');
  startPage(true);
  const blocks = reportBlocks(text.normalize('NFC').replaceAll('→', ' -> ').replaceAll('✓', 'OK'));
  if (outdated) blocks.unshift({ text: 'O levantamento foi alterado depois deste relatório. Atualize o texto antes de compartilhá-lo.' });
  function setBlockFont(heading) {
    doc.setFont('helvetica', heading ? 'bold' : 'normal');
    doc.setFontSize(heading ? 12 : 11);
    doc.setTextColor(...(heading ? [2, 7, 136] : [8, 12, 22]));
  }
  for (const block of blocks) {
    setBlockFont(block.heading);
    const lines = doc.splitTextToSize(block.text, textWidth);
    if (block.heading && y + (lines.length + 1) * lineHeight > bottom) {
      doc.addPage();
      startPage(false);
      setBlockFont(true);
    }
    for (const line of lines) {
      if (y > bottom) {
        doc.addPage();
        startPage(false);
        setBlockFont(block.heading);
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

if (typeof module !== 'undefined') module.exports = { createReportPdf, reportBlocks };
