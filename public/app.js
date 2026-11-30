'use strict';

const byId = (id) => document.getElementById(id);
const storageKey = 'implantacao360.demo.0.2'; // Keep drafts from Demo 0.2 on the same site.
const emptyDraft = () => ({ answers: {}, items: [], equipment: [], pdvUnits: [], taxEntities: [], feedback: {} });
const statusLabel = byId('storage');
const equipmentPanel = byId('infrastructure-panel');
const trackingPanel = byId('tracking-panel');
const accountingPanel = byId('accounting-panel');
const pdvRecords = {
  key: 'pdvUnits', listId: 'pdv-unit-list', addId: 'add-pdv-unit', prefix: 'pdv-unit',
  fields: pdvUnitFields, name: 'unidade', reportName: 'Unidade', title: 'Quantidade de PDVs por unidade',
  emptyMessage: 'Nenhuma quantidade registrada.'
};
const taxRecords = {
  key: 'taxEntities', listId: 'tax-entity-list', addId: 'add-tax-entity', prefix: 'tax-entity',
  fields: taxEntityFields, name: 'estabelecimento', reportName: 'Estabelecimento', title: 'Regime tributário por CNPJ',
  emptyMessage: 'Nenhum estabelecimento registrado.'
};
const recordLists = [pdvRecords, taxRecords];
let draft = emptyDraft();
const exclusiveOptions = ['Não se aplica', 'A validar', 'Nenhuma contratada'];
const hasOther = (value) => Array.isArray(value) ? value.includes(otherOption) : value === otherOption;
let activeSurveySection = 0;
let selectSurveyArea;
const surveyShortcuts = new Map();

try {
  const stored = JSON.parse(localStorage.getItem(storageKey));
  if (stored?.answers && Array.isArray(stored.items) && stored.feedback) {
    draft = {
      ...stored,
      equipment: Array.isArray(stored.equipment) ? stored.equipment : [],
      pdvUnits: Array.isArray(stored.pdvUnits) ? stored.pdvUnits : [],
      taxEntities: Array.isArray(stored.taxEntities) ? stored.taxEntities : []
    };
    if (Array.isArray(draft.answers.modules)) {
      const renamed = draft.answers.modules.map((module) => module === 'Vendas' ? 'PDV/Vendas' : module);
      const retired = renamed.filter((module) => !moduleOptions.includes(module));
      draft.answers.modules = moduleOptions.filter((module) => renamed.includes(module));
      if (draft.answers.modules.length > 1) {
        draft.answers.modules = draft.answers.modules.filter((module) => module !== 'A definir');
      }
      if (retired.length) {
        draft.answers.previousModules = [draft.answers.previousModules, ...retired].filter(Boolean).join(', ');
      }
    }
  }
  statusLabel.textContent = 'Rascunho neste navegador';
} catch {
  statusLabel.textContent = 'Rascunho indisponível';
}

function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(draft));
    statusLabel.textContent = 'Rascunho salvo neste navegador';
  } catch {
    statusLabel.textContent = 'Falha ao salvar. Mantenha esta página aberta.';
  }
}

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}

const isApplicable = (field, values) => !field[4]?.when || Boolean(field[4].when(values));

function bindForm(form, prefix, fields, values, { onInput, placeholder = 'Selecione' } = {}) {
  const conditional = [];
  const refreshVisibility = () => {
    for (const [node, field] of conditional) node.hidden = !isApplicable(field, values);
  };
  const commit = () => {
    refreshVisibility();
    onInput?.();
    save();
  };
  for (const fieldDefinition of fields) {
    const [key, label, type, options, meta] = fieldDefinition;
    const id = prefix + '-' + key;
    const fieldHelp = (node, caption) => {
      if (meta?.hint) {
        const hint = element('p', meta.hint, 'field-help');
        hint.id = id + '-help';
        node.append(hint);
        caption.setAttribute('aria-describedby', hint.id);
      }
      if (meta?.link) {
        const link = element('a', meta.linkLabel, 'field-help');
        link.href = meta.link;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        node.append(link);
      }
    };
    if (type === 'check' || type === 'radio') {
      const exclusive = key === 'modules' ? ['A definir'] : exclusiveOptions;
      const fieldset = element('fieldset', undefined, 'field full');
      const choices = element('div', undefined, 'choices');
      const inputs = [];
      fieldset.append(element('legend', label), choices);
      fieldHelp(fieldset, fieldset);
      const detail = element('div', undefined, 'other-detail');
      if (options.includes(otherOption)) {
        const caption = element('label', 'Especifique a outra opção (opcional)');
        const custom = element('input');
        custom.type = 'text';
        custom.autocomplete = 'off';
        custom.id = id + '-other';
        caption.htmlFor = custom.id;
        custom.value = values[key + 'Other'] || '';
        detail.hidden = !hasOther(values[key]);
        custom.addEventListener('input', () => {
          values[key + 'Other'] = custom.value;
          commit();
        });
        detail.append(caption, custom);
        fieldset.append(detail);
      }
      for (const option of options) {
        const choice = element('label', undefined, 'choice');
        const input = element('input');
        input.type = type === 'check' ? 'checkbox' : 'radio';
        input.name = id;
        input.value = option;
        input.checked = type === 'check' ? (values[key] || []).includes(option) : values[key] === option;
        inputs.push(input);
        input.addEventListener('change', () => {
          if (type === 'check' && input.checked) {
            for (const sibling of inputs) {
              if (sibling !== input && (exclusive.includes(option) || exclusive.includes(sibling.value))) {
                sibling.checked = false;
              }
            }
          }
          values[key] = type === 'check'
            ? inputs.filter((choice) => choice.checked).map((choice) => choice.value)
            : input.value;
          detail.hidden = !hasOther(values[key]);
          commit();
        });
        choice.append(input, document.createTextNode(option));
        choices.append(choice);
      }
      form.append(fieldset);
      if (meta?.when) conditional.push([fieldset, fieldDefinition]);
      continue;
    }
    const field = element('div', undefined, type === 'textarea' ? 'field full' : 'field');
    const caption = element('label', label);
    caption.htmlFor = id;
    const input = element(type === 'textarea' || type === 'select' ? type : 'input');
    input.id = id;
    input.autocomplete = 'off';
    if (type === 'textarea') input.rows = 3;
    if (input.tagName === 'INPUT') input.type = type;
    if (type === 'number') {
      input.min = '0';
      input.step = '1';
    }
    if (type === 'select') {
      for (const option of ['', ...options]) {
        const entry = element('option', option || placeholder);
        entry.value = option;
        input.append(entry);
      }
    }
    input.value = values[key] || '';
    input.addEventListener('input', () => {
      if (type === 'number' && input.validity && !input.validity.valid) return;
      values[key] = input.value;
      commit();
    });
    field.append(caption, input);
    fieldHelp(field, input);
    form.append(field);
    if (meta?.when) conditional.push([field, fieldDefinition]);
  }
  refreshVisibility();
}

function renderRecords(section, focusIndex) {
  const { key, listId, addId, prefix, fields, name } = section;
  const records = draft[key];
  const list = byId(listId);
  const add = byId(addId);
  list.replaceChildren();
  for (const [index, record] of records.entries()) {
    const row = element('div', undefined, 'fields record-row');
    const remove = element('button', 'Remover ' + name, 'danger');
    remove.type = 'button';
    remove.setAttribute('aria-label', 'Remover linha de ' + name + ' ' + (index + 1));
    remove.addEventListener('click', () => {
      if (fields.some(([field]) => filled(record[field])) && !window.confirm('Remover a linha de ' + name + '?')) return;
      records.splice(index, 1);
      save();
      renderRecords(section, Math.min(index, records.length - 1));
    });
    bindForm(row, prefix + '-' + index, fields, record);
    row.append(remove);
    list.append(row);
  }
  if (focusIndex !== undefined) (byId(prefix + '-' + focusIndex + '-' + fields[0][0]) || add).focus();
}

function renderForms() {
  const form = byId('survey');
  const sections = byId('survey-sections');
  const controls = byId('survey-controls');
  form.replaceChildren();
  sections.replaceChildren();
  controls.replaceChildren();
  const carriedNotes = previousFields.filter(([key]) => filled(draft.answers[key]));
  const areas = [...survey];
  if (carriedNotes.length) areas.push(['Anotações de versões anteriores', carriedNotes]);
  const panels = [];
  const buttons = [];
  surveyShortcuts.clear();
  areas.push(['Riscos e pendências', [], 'Registre os pontos identificados durante o levantamento. Informe impacto, responsável e prazo.', 'acompanhamento']);
  const back = element('button', 'Área anterior');
  const next = element('button', 'Próxima área', 'primary');
  const reportLink = element('a', 'Conferir relatório', 'button primary');
  reportLink.href = '#relatorio';
  back.type = next.type = 'button';
  back.addEventListener('click', () => navigateArea(activeSurveySection - 1));
  next.addEventListener('click', () => navigateArea(activeSurveySection + 1));
  controls.append(back, next, reportLink);

  function showArea(index, focus = false) {
    activeSurveySection = index;
    for (const [position, panel] of panels.entries()) {
      const active = position === index;
      panel.hidden = !active;
      if (active) buttons[position].setAttribute('aria-current', 'step');
      else buttons[position].removeAttribute('aria-current');
    }
    back.hidden = index === 0;
    next.hidden = index === panels.length - 1;
    reportLink.hidden = !next.hidden;
    if (focus) {
      const heading = panels[index].querySelector('h2');
      heading.focus({ preventScroll: true });
      heading.scrollIntoView({ block: 'start' });
    }
  }

  function navigateArea(index) {
    showArea(index, true);
    if (surveyShortcuts.has(location.hash.slice(1))) history.replaceState(null, '', '#levantamento');
  }

  for (const [index, [title, fields, description, shortcut]] of areas.entries()) {
    const group = element('section', undefined, 'card survey-area');
    group.id = 'survey-area-' + index;
    const grid = element('div', undefined, 'fields');
    const heading = element('h2', title);
    heading.id = group.id + '-title';
    heading.tabIndex = -1;
    group.setAttribute('aria-labelledby', heading.id);
    const jump = element('button', title);
    jump.type = 'button';
    jump.setAttribute('aria-controls', group.id);
    jump.addEventListener('click', () => navigateArea(index));
    buttons.push(jump);
    panels.push(group);
    sections.append(jump);
    group.append(heading);
    if (description) group.append(element('p', description, 'area-description'));
    if (fields.length) {
      group.append(grid);
      bindForm(grid, index < survey.length ? 'area-' + index : 'legacy', fields, draft.answers);
    }
    if (shortcut) surveyShortcuts.set(shortcut, index);
    if (shortcut === 'infraestrutura') group.append(equipmentPanel);
    if (shortcut === 'acompanhamento') group.append(trackingPanel);
    if (shortcut === 'fiscal-contabil') group.append(accountingPanel);
    form.append(group);
  }
  equipmentPanel.hidden = trackingPanel.hidden = accountingPanel.hidden = false;
  selectSurveyArea = showArea;
  showArea(Math.min(activeSurveySection, panels.length - 1));
  const feedback = byId('feedback');
  feedback.replaceChildren();
  feedback.classList.add('fields');
  bindForm(feedback, 'feedback', feedbackFields, draft.feedback);
  for (const section of recordLists) renderRecords(section);
  renderEquipment();
  renderTracking();
}

function renderTracking(focusIndex) {
  const form = byId('tracking');
  form.replaceChildren();
  if (!draft.items.length) form.append(element('p', 'Nenhum registro adicionado.', 'empty'));
  draft.items.forEach((item, index) => {
    const card = element('section', undefined, 'card');
    const head = element('div', undefined, 'section-head');
    const remove = element('button', 'Excluir', 'danger');
    remove.type = 'button';
    const title = item.type + ' · ' + (index + 1);
    remove.setAttribute('aria-label', 'Excluir ' + title);
    remove.addEventListener('click', () => {
      if (!window.confirm('Excluir este registro do rascunho?')) return;
      draft.items.splice(index, 1);
      save();
      renderTracking(Math.min(index, draft.items.length - 1));
    });
    head.append(element('h3', title), remove);
    const grid = element('div', undefined, 'fields');
    bindForm(grid, 'item-' + index, trackingFields, item);
    card.append(head, grid);
    form.append(card);
  });
  if (focusIndex !== undefined) {
    (byId('item-' + focusIndex + '-title') || document.querySelector('[data-add]')).focus();
  }
}

const filled = (value) => Array.isArray(value) ? value.length > 0 : Boolean(value?.trim());
const applicableQuestions = (fields) => fields.filter((field) => isApplicable(field, draft.answers));
const answered = (applicable) => applicable.filter(([key]) => filled(draft.answers[key])).length;
const openItems = () => draft.items.filter((item) => item.status !== 'Concluído');
const dateLabel = (date) => date ? date.split('-').reverse().join('/') : '';

function renderDashboard() {
  const fields = applicableQuestions(survey.flatMap(([, questions]) => questions));
  const open = openItems();
  byId('project').textContent = draft.answers.project || 'Levantamento de requisitos e acompanhamento do projeto.';
  const metrics = byId('metrics');
  metrics.replaceChildren();
  for (const [label, value] of [
    ['Respostas preenchidas', answered(fields) + ' / ' + fields.length],
    ['Riscos em aberto', open.filter((item) => item.type === 'Risco').length],
    ['Pendências em aberto', open.filter((item) => item.type === 'Pendência').length],
    ['Avaliação', draft.feedback.rating?.split(' ')[0] || '—']
  ]) {
    const card = element('div', undefined, 'metric');
    card.append(element('span', label), element('strong', value));
    metrics.append(card);
  }
  const progress = byId('progress');
  progress.replaceChildren();
  for (const [index, [title, questions]] of survey.entries()) {
    const row = element('div', undefined, 'progress-row');
    const label = element('label', title);
    const bar = element('progress');
    bar.id = 'progress-' + index;
    label.htmlFor = bar.id;
    const applicable = applicableQuestions(questions);
    bar.max = applicable.length;
    bar.value = answered(applicable);
    row.append(label, bar, element('span', bar.value + '/' + bar.max));
    progress.append(row);
  }
  const items = byId('open-items');
  byId('dashboard-infrastructure').textContent = equipmentSummary(draft.equipment);
  items.replaceChildren();
  if (!open.length) items.append(element('p', 'Nenhum risco ou pendência em aberto.', 'empty'));
  for (const item of open) {
    const row = element('div', undefined, 'item-summary');
    row.append(element('strong', item.title?.trim() || item.type + ' sem título'));
    row.append(element('span', [item.type, item.priority || 'Prioridade a definir', item.owner || 'Responsável a definir', dateLabel(item.due) || 'Sem prazo'].join(' · ')));
    items.append(row);
  }
}

function reportGroup(title, fields, data, emptyMessage) {
  const section = element('section', undefined, 'card report-group');
  section.append(element('h2', title));
  const list = element('dl');
  let count = 0;
  for (const field of fields) {
    const [key, label, type] = field;
    const value = data[key];
    if (!isApplicable(field, data) || !filled(value)) continue;
    const row = element('div', undefined, 'report-row');
    const custom = data[key + 'Other']?.trim();
    const options = (Array.isArray(value) ? value : [value]).map((option) => option === otherOption && custom
      ? otherOption + ' (' + custom + ')'
      : option);
    const formatted = type === 'date' ? dateLabel(value) : options.join(', ');
    row.append(element('dt', label), element('dd', formatted));
    list.append(row);
    count++;
  }
  section.append(count ? list : element('p', emptyMessage));
  return section;
}

function appendRecordsReport(report, section) {
  const { key, title, fields, reportName, emptyMessage } = section;
  report.append(element('h2', title));
  const records = draft[key].filter((record) => fields.some(([field]) => filled(record[field])));
  if (!records.length) report.append(element('p', emptyMessage));
  for (const [index, record] of records.entries()) {
    report.append(reportGroup(reportName + ' ' + (index + 1), fields, record, ''));
  }
}

function renderReport() {
  const report = byId('report');
  const fields = applicableQuestions(survey.flatMap(([, questions]) => questions));
  report.replaceChildren(element('p', answered(fields) + ' de ' + fields.length + ' perguntas respondidas · ' + openItems().length + ' registros em aberto.', 'report-summary'));
  for (const [title, questions, , shortcut] of survey) {
    report.append(reportGroup(title, questions, draft.answers, 'Área sem respostas.'));
    if (shortcut === 'fiscal-contabil') appendRecordsReport(report, taxRecords);
    if (shortcut === 'infraestrutura') {
      appendRecordsReport(report, pdvRecords);
      appendEquipmentReport(report);
    }
  }
  if (previousFields.some(([key]) => filled(draft.answers[key]))) {
    report.append(reportGroup('Anotações de versões anteriores', previousFields, draft.answers, ''));
  }
  report.append(element('h2', 'Riscos e pendências'));
  if (!draft.items.length) report.append(element('p', 'Nenhum registro adicionado.'));
  draft.items.forEach((item, index) => {
    report.append(reportGroup(item.type + ' · ' + (index + 1), trackingFields, item, 'Registro sem detalhes.'));
  });
  report.append(reportGroup('Avaliação do coordenador', feedbackFields, draft.feedback, 'Avaliação ainda não preenchida.'));
}

function updatePage(moveFocus = false) {
  const screens = [...document.querySelectorAll('.screen')];
  const shortcut = surveyShortcuts.get(location.hash.slice(1));
  const hash = shortcut === undefined ? location.hash : '#levantamento';
  const page = screens.find((screen) => '#' + screen.id === hash) || screens[0];
  for (const screen of screens) screen.hidden = screen !== page;
  for (const link of document.querySelectorAll('nav a')) {
    if (link.hash === '#' + page.id) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  if (page.id === 'painel') renderDashboard();
  if (page.id === 'relatorio') renderReport();
  if (shortcut !== undefined) {
    selectSurveyArea(shortcut, moveFocus);
    return;
  }
  if (moveFocus && location.hash !== '#main') {
    window.scrollTo(0, 0);
    page.querySelector('h1').focus({ preventScroll: true });
  }
}

for (const form of document.forms) form.addEventListener('submit', (event) => event.preventDefault());
byId('add-equipment').addEventListener('click', () => {
  draft.equipment.push({});
  save();
  renderEquipment(draft.equipment.length - 1);
});
for (const section of recordLists) {
  byId(section.addId).addEventListener('click', () => {
    const records = draft[section.key];
    records.push({});
    save();
    renderRecords(section, records.length - 1);
  });
}
for (const button of document.querySelectorAll('[data-add]')) {
  button.addEventListener('click', () => {
    draft.items.push({ type: button.dataset.add, priority: 'Média', status: 'Aberto' });
    save();
    renderTracking(draft.items.length - 1);
  });
}

byId('print').addEventListener('click', () => {
  renderReport();
  window.print();
});
window.addEventListener('beforeprint', renderReport);
byId('reset').addEventListener('click', () => {
  if (!window.confirm('Limpar respostas, vistoria, riscos, pendências e avaliação deste navegador?')) return;
  draft = emptyDraft();
  save();
  renderForms();
  renderDashboard();
});
byId('example').addEventListener('click', () => {
  if (!window.confirm('Substituir o rascunho atual pelo exemplo fictício?')) return;
  draft = {
    answers: {
      project: 'Projeto Horizonte Azul', company: 'Comercial Horizonte Azul (empresa fictícia)',
      phase: 'Descoberta', unitTypes: ['Fábrica', 'Lojas próprias'],
      modules: ['PDV/Vendas', 'Estoque', 'Compras', 'Fiscal', 'Produção'],
      goalTypes: ['Integrar vendas e estoque', 'Rastrear lotes'],
      salesChannels: ['PDV de loja', 'Telefone ou WhatsApp'],
      salesIntake: ['Direto no PDV/ERP'], salesPayment: ['Pix', 'Cartão de crédito'],
      salesDocuments: ['NFC-e'], salesStock: 'Ao concluir a venda',
      paymentApproval: 'Sim', paymentApprovalRules: ['Por faixa de valor', 'Por centro de custo'],
      bankReconciliation: 'Importação de extrato OFX',
      receivableCnab: ['Remessa CNAB para registrar boletos de cobrança', 'Retorno CNAB para baixa automática de recebimentos'],
      payableCnab: ['Consulta ou importação de boletos via DDA'],
      xmlManifestDiscussed: 'Sim', nonSaleFiscalOperations: ['Transferência entre filiais', 'Bonificação'],
      costCenterDimensions: ['Por filial'], stocktakeFrequency: ['Mensal'],
      cashierRoles: ['Operador de caixa', 'Gerente de loja', 'Supervisor de lojas'],
      cashierEscalation: 'Operador → gerente de loja → supervisor',
      cashierCredential: 'Senha individual do autorizador',
      cashierCancellationApproval: ['Gerente de loja'],
      cashierDiscountApproval: ['Operador dentro de limite por perfil', 'Gerente de loja acima do limite'],
      replenishment: 'Pedido da loja', transferRoute: 'Fábrica direto para a loja',
      transferOrderSources: ['Lojas próprias', 'Lojas franqueadas'],
      productionFlow: ['Receber pedidos de lojas próprias', 'Receber pedidos de lojas franqueadas', 'Expedir pedidos para as lojas'],
      transferPicking: ['Quantidade por loja', 'Lote e validade'],
      transferReceipt: ['Conferência por NF-e', 'Validação de quantidades'],
      fiscalTransferIssue: 'A partir do pedido de transferência no ERP',
      fiscalTransferFiles: ['DANFE com a carga', 'XML importado no destino'],
      datasets: ['Produtos', 'Saldos de estoque'], integrationRequired: 'A definir',
      cutover: 'Piloto', criticality: 'Alta', inventoryCoverage: 'Conferida parcialmente'
    },
    pdvUnits: [{ unit: 'Loja Demo', count: '2' }],
    taxEntities: [{ entity: 'Fábrica Demo', regime: 'Lucro Real' }, { entity: 'Loja Demo', regime: 'Simples Nacional' }],
    equipment: [
      {
        type: 'Leitor de código de barras', label: 'LEITOR-01', unit: 'Loja Demo', location: 'Caixa 1',
        results: { 'Leitor de código de barras': { connection: 'Aprovado', read: 'Aprovado' } }
      },
      {
        type: 'Tablet ou coletor de pedidos', label: 'TABLET-01', unit: 'Loja Demo', location: 'Salão',
        notes: 'Repetir o envio do pedido depois da revisão da cobertura Wi-Fi.',
        results: { 'Tablet ou coletor de pedidos': { compatibility: 'Aprovado', network: 'Reprovado' } }
      }
    ],
    items: [
      { type: 'Risco', title: 'Cadastros de teste duplicados', priority: 'Alta', status: 'Aberto', owner: 'Equipe Dados Demo', action: 'Validar a chave de produto antes da carga piloto.' },
      { type: 'Pendência', title: 'Definir roteiro de inventário', priority: 'Média', status: 'Em andamento', owner: 'Equipe Operação Demo' }
    ],
    feedback: {}
  };
  save();
  renderForms();
  renderDashboard();
});

window.addEventListener('hashchange', () => updatePage(true));
renderForms();
updatePage();
