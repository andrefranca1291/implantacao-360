'use strict';

function collectedFields(fields, data, fallback) {
  return fields.flatMap((field) => {
    const [key, question, type, , meta] = field;
    const value = data[key];
    const comment = data[key + 'Comment']?.trim();
    const expected = data[key + 'Expected']?.trim();
    if (!isApplicable(field, data) || (!filled(value) && !comment && !expected)) return [];
    const format = (entry) => entry === otherOption && filled(data[key + 'Other'])
      ? otherOption + ' (' + data[key + 'Other'].trim() + ')' : entry;
    const answer = Array.isArray(value) ? value.map(format) : type === 'date' ? dateLabel(value) : format(value);
    return [{
      question, perspective: meta?.perspective || fallback, answer,
      comment: comment || undefined, expected: expected || undefined
    }];
  });
}

function collectReport() {
  const groups = surveyModules.flatMap((module) => module.groups.map(({ title, fields }) => ({
    module: module.title, title, details: collectedFields(fields, draft.answers)
  })));
  for (const section of recordLists) {
    for (const record of draft[section.key]) {
      groups.push({ module: section.module, title: section.title, details: collectedFields(section.fields, record, 'Dados por unidade') });
    }
  }
  for (const [index, device] of draft.equipment.entries()) {
    const details = collectedFields(equipmentFields, device, 'Infraestrutura existente ou prevista, conforme registrado');
    if (details.length) {
      const checkFields = checksFor(device).map(([key, label]) => [key, label, 'text']);
      details.push({ question: 'Situação da vistoria preliminar', answer: equipmentStatus(device) });
      const results = { ...resultsFor(device) };
      for (const [key] of checkFields) results[key] ||= 'A testar';
      details.push(...collectedFields(checkFields, results, 'Verificação preliminar'));
    }
    groups.push({ module: 'Infraestrutura', title: 'Equipamento ou ponto de rede ' + (index + 1), details });
  }
  for (const item of draft.items) {
    groups.push({ module: 'Escopo', title: item.type, details: collectedFields(trackingFields, item, 'Risco ou pendência do levantamento') });
  }
  groups.push({ module: 'Escopo', title: 'Anotações anteriores', details: collectedFields(previousFields, draft.answers, 'Registro anterior a confirmar') });
  return { etapa: 'Levantamento antes do início da implantação', grupos: groups.filter((group) => group.details.length) };
}

const reportStatus = byId('report-status');
let serviceAvailable = false;
let generatingReport = false;
let copiedReportRevision;
let sessionAccessCode = '';
let offerFallback = false;
const accessDialog = byId('report-access-dialog');
const passwordField = byId('report-access');

function renderReport() {
  const report = byId('report');
  report.replaceChildren();
  const saved = draft.report;
  byId('report-start').hidden = Boolean(saved?.text);
  byId('report-result').hidden = !saved?.text;
  byId('relatorio').setAttribute('aria-labelledby', saved?.text ? 'report-result-title' : 'report-title');
  byId('report-fallback').hidden = !offerFallback || Boolean(saved?.text);
  byId('generate-report').disabled = generatingReport;
  byId('generate-report').textContent = generatingReport ? 'Gerando relatório…' : 'Gerar Relatório';
  byId('regenerate-report').disabled = generatingReport;
  byId('print').disabled = byId('download-pdf').disabled = !saved?.text;
  if (!saved?.text) return;
  const stale = saved.revision !== (draft.revision || 0);
  const source = saved.source === 'ai' ? 'Relatório gerado por IA.' : 'Texto importado.';
  if (stale) report.append(element('p', 'O levantamento foi alterado depois deste relatório. Atualize o texto antes de compartilhá-lo.', 'report-stale'));
  report.append(element('p', source, 'report-source'));
  for (const paragraph of saved.text.split(/\r?\n\s*\r?\n/)) {
    if (paragraph.trim()) report.append(element('p', paragraph.trim()));
  }
}

function storeReport(text, source, revision = draft.revision || 0) {
  draft.report = { text, source, revision };
  save({ reportOnly: true });
  renderReport();
  if (location.hash === '#relatorio') {
    window.scrollTo(0, 0);
    byId('report-result-title').focus({ preventScroll: true });
  }
}

function reportDataOrMessage() {
  const data = collectReport();
  if (!data.grupos.length) {
    reportStatus.textContent = 'Preencha ao menos uma resposta ou comentário antes de preparar o relatório.';
    return null;
  }
  return data;
}

byId('copy-report-input').addEventListener('click', async () => {
  const data = reportDataOrMessage();
  if (!data) return;
  const revision = draft.revision || 0;
  try {
    await navigator.clipboard.writeText(reportInstructions + '\n\nDados do levantamento:\n' + JSON.stringify(data, null, 2));
    copiedReportRevision = { draft, revision };
    reportStatus.textContent = 'Material copiado. Cole na sua ferramenta de IA e depois importe o relatório redigido.';
  } catch {
    reportStatus.textContent = 'O navegador bloqueou a cópia. Abra o site por HTTPS e tente novamente.';
  }
});

byId('save-imported-report').addEventListener('click', () => {
  const input = byId('imported-report');
  const text = input.value.trim();
  if (!text) {
    reportStatus.textContent = 'Cole o texto redigido antes de salvá-lo.';
    input.focus();
    return;
  }
  const revision = copiedReportRevision?.draft === draft ? copiedReportRevision.revision : (draft.revision || 0);
  storeReport(text, 'imported', revision);
  input.value = '';
  byId('report-manual').open = false;
  reportStatus.textContent = 'Relatório em texto salvo no rascunho.';
});

function requestReport() {
  if (generatingReport) return;
  if (!serviceAvailable) {
    offerFallback = true;
    renderReport();
    byId('report-fallback').hidden = false;
    byId('report-manual').open = true;
    reportStatus.textContent = 'A geração integrada está indisponível neste endereço. Você pode importar um texto redigido em outra ferramenta.';
    return;
  }
  const data = reportDataOrMessage();
  if (!data) return;
  if (sessionAccessCode) return generateReport(data, sessionAccessCode);
  accessDialog.showModal();
  passwordField.focus();
}

async function generateReport(data, access) {
  const currentDraft = draft;
  const revision = draft.revision || 0;
  generatingReport = true;
  renderReport();
  reportStatus.textContent = 'A IA está redigindo o relatório.';
  try {
    const response = await fetch('/api/report', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ access, data }), signal: AbortSignal.timeout(120000)
    });
    const result = await response.json();
    if (response.status === 403) sessionAccessCode = '';
    if (!response.ok || !result.text?.trim()) throw new Error(result.error || 'A geração não foi concluída.');
    if (draft !== currentDraft || (draft.revision || 0) !== revision) {
      reportStatus.textContent = 'O rascunho mudou durante a geração. Gere o relatório novamente.';
      return;
    }
    storeReport(result.text, 'ai', revision);
    sessionAccessCode = access;
    reportStatus.textContent = 'Relatório gerado e salvo no rascunho.';
  } catch (error) {
    reportStatus.textContent = error.name === 'TimeoutError' ? 'A geração demorou demais. Tente novamente.' : error.message;
  } finally {
    generatingReport = false;
    renderReport();
  }
}

byId('generate-report').addEventListener('click', requestReport);
byId('regenerate-report').addEventListener('click', requestReport);
byId('cancel-report-access').addEventListener('click', () => accessDialog.close());
accessDialog.addEventListener('close', () => { passwordField.value = ''; });
byId('report-access-form').addEventListener('submit', (event) => {
  event.preventDefault();
  if (generatingReport) return;
  const data = reportDataOrMessage();
  const access = passwordField.value;
  if (!access) return;
  accessDialog.close();
  if (data) generateReport(data, access);
});

byId('print').addEventListener('click', () => {
  if (draft.report?.text) window.print();
});
byId('download-pdf').addEventListener('click', () => {
  const saved = draft.report;
  if (!saved?.text) return;
  try {
    const outdated = saved.revision !== (draft.revision || 0);
    createReportPdf(saved.text, outdated).save('implantacao-360-relatorio.pdf');
  } catch {
    reportStatus.textContent = 'O download do PDF falhou. Você pode usar Imprimir para salvar uma cópia.';
  }
});

async function checkReportService() {
  try {
    const response = await fetch('/api/status', { signal: AbortSignal.timeout(5000) });
    const status = response.ok ? await response.json() : null;
    serviceAvailable = status?.ai === true;
    if (serviceAvailable) {
      const caution = status.provider === 'Gemini (Google)' ? ' Use somente dados fictícios na modalidade gratuita.' : '';
      byId('report-provider').textContent = 'Ao gerar, as respostas e comentários serão enviados ao provedor '
        + (status.provider || 'de IA') + ' para redigir o relatório.' + caution;
    }
  } catch {
    serviceAvailable = false;
  }
  offerFallback = !serviceAvailable;
  renderReport();
}

updatePage();
checkReportService();
