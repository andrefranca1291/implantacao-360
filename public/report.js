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
const reportService = location.origin === 'https://implantacao-360.onrender.com'
  ? 'https://implantacao-360-ia.onrender.com' : '';
let checkingService = false;
let generatingReport = false;
let sessionAccessCode = '';
let offerFallback = false;
const accessDialog = byId('report-access-dialog');
const passwordField = byId('report-access');

function renderReport() {
  const report = byId('report');
  report.replaceChildren();
  const saved = draft.report;
  const identity = saved?.identity || {};
  const company = byId('report-company');
  const sponsor = byId('report-sponsor');
  company.textContent = identity.customer || '';
  sponsor.textContent = identity.sponsor ? 'Sponsor ' + identity.sponsor : '';
  company.hidden = !company.textContent;
  sponsor.hidden = !sponsor.textContent;
  byId('report-start').hidden = Boolean(saved?.text);
  byId('report-result').hidden = !saved?.text;
  byId('relatorio').setAttribute('aria-labelledby', saved?.text ? 'report-result-title' : 'report-title');
  byId('report-fallback').hidden = !offerFallback || Boolean(saved?.text);
  byId('generate-report').disabled = byId('regenerate-report').disabled = checkingService || generatingReport;
  byId('generate-report').textContent = generatingReport ? 'Gerando relatório…'
    : checkingService ? 'Conectando à IA…' : 'Gerar Relatório';
  byId('print').disabled = byId('download-pdf').disabled = !saved?.text;
  if (!saved?.text) return;
  const stale = saved.revision !== (draft.revision || 0);
  const source = saved.source === 'ai' ? 'Relatório gerado por IA.' : 'Texto importado.';
  if (stale) report.append(element('p', 'O levantamento foi alterado depois deste relatório. Atualize o texto antes de compartilhá-lo.', 'report-stale'));
  report.append(element('p', source, 'report-source'));
  for (const block of reportBlocks(saved.text)) {
    report.append(element(block.heading ? 'h2' : 'p', block.text));
  }
}

function storeReport(text, source, revision = draft.revision || 0) {
  const customer = draft.answers.customerName?.trim() || draft.answers.project?.trim() || '';
  const sponsor = draft.answers.sponsorName?.trim() || '';
  const identity = { customer: customer.slice(0, 200), sponsor: sponsor.slice(0, 200) };
  draft.report = { text, source, revision, identity };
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
    reportStatus.textContent = 'Preencha ao menos uma resposta ou comentário antes de gerar o relatório.';
    return null;
  }
  return data;
}

byId('save-imported-report').addEventListener('click', () => {
  const input = byId('imported-report');
  const text = input.value.trim();
  if (!text) {
    reportStatus.textContent = 'Cole o texto redigido antes de salvá-lo.';
    input.focus();
    return;
  }
  storeReport(text, 'imported');
  input.value = '';
  byId('report-manual').open = false;
  reportStatus.textContent = 'Relatório em texto salvo no rascunho.';
});

async function requestReport() {
  if (generatingReport || checkingService || !reportDataOrMessage()) return;
  checkingService = true;
  offerFallback = false;
  reportStatus.textContent = 'Conectando ao serviço de geração.';
  renderReport();
  try {
    const response = await fetch(reportService + '/api/status', { signal: AbortSignal.timeout(60000), cache: 'no-store' });
    if (!response.ok) throw new Error('Serviço indisponível');
    const status = await response.json();
    if (status?.ai !== true) {
      offerFallback = true;
      reportStatus.textContent = 'A geração por IA precisa ser ativada nas configurações do serviço.';
      return;
    }
    if (location.hash !== '#relatorio') return;
    reportStatus.textContent = '';
    if (sessionAccessCode) {
      const data = reportDataOrMessage();
      if (data) generateReport(data, sessionAccessCode);
      return;
    }
    const caution = status.provider === 'Gemini (Google)' ? ' Na modalidade gratuita, use somente dados fictícios.' : '';
    byId('report-provider').textContent = 'As respostas e os comentários serão enviados a '
      + (status.provider || 'um provedor de IA') + ' para redigir o relatório.' + caution;
    accessDialog.showModal();
    passwordField.focus();
  } catch {
    offerFallback = true;
    reportStatus.textContent = 'Não foi possível conectar à geração por IA neste endereço. Tente novamente.';
  } finally {
    checkingService = false;
    renderReport();
  }
}

async function generateReport(data, access) {
  const currentDraft = draft;
  const revision = draft.revision || 0;
  generatingReport = true;
  renderReport();
  reportStatus.textContent = 'A IA está redigindo o relatório.';
  try {
    const response = await fetch(reportService + '/api/report', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ access, data }), signal: AbortSignal.timeout(120000)
    });
    const result = await response.json().catch(() => ({}));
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
  if (data) return generateReport(data, access);
});

byId('print').addEventListener('click', () => {
  if (draft.report?.text) window.print();
});
byId('download-pdf').addEventListener('click', () => {
  const saved = draft.report;
  if (!saved?.text) return;
  try {
    const outdated = saved.revision !== (draft.revision || 0);
    createReportPdf(saved.text, outdated, undefined, saved.identity).save('implantacao-360-relatorio.pdf');
  } catch {
    reportStatus.textContent = 'O download do PDF falhou. Você pode usar Imprimir para salvar uma cópia.';
  }
});

updatePage();
