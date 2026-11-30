'use strict';

const byId = (id) => document.getElementById(id);
const storageKey = 'implantacao360.demo.0.2'; // Keep drafts from Demo 0.2 on the same site.
const emptyDraft = () => ({ answers: {}, items: [], feedback: {} });
const statusLabel = byId('storage');
let draft = emptyDraft();
const exclusiveOptions = ['Não se aplica', 'A validar'];
const hasOther = (value) => Array.isArray(value) ? value.includes(otherOption) : value === otherOption;

try {
  const stored = JSON.parse(localStorage.getItem(storageKey));
  if (stored?.answers && Array.isArray(stored.items) && stored.feedback) draft = stored;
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

function bindForm(form, prefix, fields, values) {
  for (const [key, label, type, options] of fields) {
    const id = prefix + '-' + key;
    if (type === 'check' || type === 'radio') {
      const fieldset = element('fieldset', undefined, 'field full');
      const choices = element('div', undefined, 'choices');
      const inputs = [];
      fieldset.append(element('legend', label), choices);
      const detail = element('div', undefined, 'other-detail');
      if (options.includes(otherOption)) {
        const caption = element('label', 'Especifique a outra opção (opcional)');
        const custom = element('input');
        custom.type = 'text';
        custom.id = id + '-other';
        caption.htmlFor = custom.id;
        custom.value = values[key + 'Other'] || '';
        detail.hidden = !hasOther(values[key]);
        custom.addEventListener('input', () => {
          values[key + 'Other'] = custom.value;
          save();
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
              if (sibling !== input && (exclusiveOptions.includes(option) || exclusiveOptions.includes(sibling.value))) {
                sibling.checked = false;
              }
            }
          }
          values[key] = type === 'check'
            ? inputs.filter((choice) => choice.checked).map((choice) => choice.value)
            : input.value;
          detail.hidden = !hasOther(values[key]);
          save();
        });
        choice.append(input, document.createTextNode(option));
        choices.append(choice);
      }
      form.append(fieldset);
      continue;
    }
    const field = element('div', undefined, type === 'textarea' ? 'field full' : 'field');
    const caption = element('label', label);
    caption.htmlFor = id;
    const input = element(type === 'textarea' || type === 'select' ? type : 'input');
    input.id = id;
    if (type === 'textarea') input.rows = 3;
    if (input.tagName === 'INPUT') input.type = type;
    if (type === 'select') {
      for (const option of ['', ...options]) {
        const entry = element('option', option || 'Selecione');
        entry.value = option;
        input.append(entry);
      }
    }
    input.value = values[key] || '';
    input.addEventListener('input', () => {
      values[key] = input.value;
      save();
    });
    field.append(caption, input);
    form.append(field);
  }
}

function renderForms() {
  const form = byId('survey');
  const sections = byId('survey-sections');
  form.replaceChildren();
  sections.replaceChildren();
  for (const [index, [title, fields]] of survey.entries()) {
    const group = element('section', undefined, 'card');
    const grid = element('div', undefined, 'fields');
    const heading = element('h2', title);
    heading.tabIndex = -1;
    const jump = element('button', title);
    jump.type = 'button';
    jump.addEventListener('click', () => {
      heading.focus({ preventScroll: true });
      heading.scrollIntoView({ block: 'start' });
    });
    sections.append(jump);
    group.append(heading, grid);
    bindForm(grid, 'area-' + index, fields, draft.answers);
    form.append(group);
  }
  const carriedNotes = previousFields.filter(([key]) => filled(draft.answers[key]));
  if (carriedNotes.length) {
    const previous = element('section', undefined, 'card');
    const fields = element('div', undefined, 'fields');
    previous.append(element('h2', 'Anotações da Demo 0.2'), fields);
    bindForm(fields, 'legacy', carriedNotes, draft.answers);
    form.append(previous);
  }
  const feedback = byId('feedback');
  feedback.replaceChildren();
  feedback.classList.add('fields');
  bindForm(feedback, 'feedback', feedbackFields, draft.feedback);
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
    head.append(element('h2', title), remove);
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
const answered = (fields) => fields.filter(([key]) => filled(draft.answers[key])).length;
const openItems = () => draft.items.filter((item) => item.status !== 'Concluído');
const dateLabel = (date) => date ? date.split('-').reverse().join('/') : '';

function renderDashboard() {
  const fields = survey.flatMap(([, questions]) => questions);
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
    bar.max = questions.length;
    bar.value = answered(questions);
    row.append(label, bar, element('span', bar.value + '/' + bar.max));
    progress.append(row);
  }
  const items = byId('open-items');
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
  for (const [key, label, type] of fields) {
    const value = data[key];
    if (!filled(value)) continue;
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

function renderReport() {
  const report = byId('report');
  const fields = survey.flatMap(([, questions]) => questions);
  report.replaceChildren(element('p', answered(fields) + ' de ' + fields.length + ' perguntas respondidas · ' + openItems().length + ' registros em aberto.', 'report-summary'));
  for (const [title, questions] of survey) {
    report.append(reportGroup(title, questions, draft.answers, 'Área sem respostas.'));
  }
  if (previousFields.some(([key]) => filled(draft.answers[key]))) {
    report.append(reportGroup('Anotações da Demo 0.2', previousFields, draft.answers, ''));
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
  const page = screens.find((screen) => '#' + screen.id === location.hash) || screens[0];
  for (const screen of screens) screen.hidden = screen !== page;
  for (const link of document.querySelectorAll('nav a')) {
    if (link.hash === '#' + page.id) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  if (page.id === 'painel') renderDashboard();
  if (page.id === 'relatorio') renderReport();
  if (moveFocus && location.hash !== '#main') {
    window.scrollTo(0, 0);
    page.querySelector('h1').focus({ preventScroll: true });
  }
}

for (const form of document.forms) form.addEventListener('submit', (event) => event.preventDefault());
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
  if (!window.confirm('Limpar respostas, registros e avaliação deste navegador?')) return;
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
      modules: ['Compras', 'Estoque', 'Vendas', 'Fiscal', 'Produção'],
      goalTypes: ['Integrar vendas e estoque', 'Rastrear lotes'],
      salesChannels: ['PDV de loja', 'Telefone ou WhatsApp'],
      salesIntake: ['Direto no PDV/ERP'], salesPayment: ['Pix', 'Cartão de crédito'],
      salesDocuments: ['NFC-e'], salesStock: 'Ao concluir a venda',
      replenishment: 'Pedido da loja', transferRoute: 'Fábrica direto para a loja',
      transferPicking: ['Quantidade por loja', 'Lote e validade'],
      transferReceipt: ['Conferência por NF-e', 'Validação de quantidades'],
      fiscalTransferIssue: 'A partir do pedido de transferência no ERP',
      fiscalTransferFiles: ['DANFE com a carga', 'XML importado no destino'],
      datasets: ['Produtos', 'Saldos de estoque'], integrationRequired: 'A definir',
      cutover: 'Piloto', criticality: 'Alta'
    },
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
