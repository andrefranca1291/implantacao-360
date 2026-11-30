'use strict';

// Stable test keys keep recorded results associated with the correct checks.
const equipmentChecks = {
  'Computador, notebook ou terminal de PDV': [
    ['compatibility', 'Sistema operacional, memória, processador e disco compatíveis com o ERP/PDV'],
    ['access', 'Acesso ao ERP/PDV com perfil de teste'],
    ['network', 'Conexão de rede e acesso aos serviços necessários'],
    ['ports', 'Portas e conexão com os periféricos previstos'],
    ['workflow', 'Rotina de trabalho executada em homologação']
  ],
  'Servidor ou computador de retaguarda': [
    ['compatibility', 'Sistema operacional, capacidade e espaço em disco'],
    ['services', 'Acesso aos serviços do ERP e do banco de dados'],
    ['backup', 'Rotina de backup e recuperação verificada'],
    ['power', 'Alimentação, nobreak e reinício controlado']
  ],
  'Rede, Wi-Fi ou ponto cabeado': [
    ['link', 'Ponto ativo e conexão cabeada ou Wi-Fi estável'],
    ['coverage', 'Cobertura e estabilidade no local de uso'],
    ['internet', 'Acesso aos serviços que dependem de internet'],
    ['local', 'Comunicação com ERP, PDV e periféricos da unidade'],
    ['fallback', 'Conexão de contingência verificada, quando prevista']
  ],
  'Impressora fiscal (ECF)': [
    ['compatibility', 'Modelo, driver e compatibilidade conferidos com as equipes técnica e fiscal'],
    ['connection', 'Comunicação com o terminal de PDV'],
    ['workflow', 'Teste fiscal no ambiente aplicável, conforme orientação da equipe fiscal'],
    ['paper', 'Papel, alimentação e qualidade de impressão']
  ],
  'Impressora de cupom ou DANFE (não fiscal)': [
    ['connection', 'Driver, conexão e fila de impressão'],
    ['print', 'Impressão de teste pelo ERP/PDV'],
    ['format', 'Layout, legibilidade e leitura de código ou QR, quando aplicável'],
    ['paper', 'Papel, alimentação e corte, quando aplicável']
  ],
  'TEF ou PIN pad integrado': [
    ['connection', 'Comunicação entre PDV, solução TEF e PIN pad'],
    ['sale', 'Venda de teste no ambiente autorizado'],
    ['reversal', 'Cancelamento ou estorno de teste'],
    ['reconcile', 'Retorno do pagamento, comprovante e conciliação no PDV']
  ],
  'POS ou maquininha independente': [
    ['connection', 'Conectividade, alimentação e bateria'],
    ['sale', 'Venda de teste no ambiente autorizado'],
    ['reversal', 'Cancelamento ou estorno de teste'],
    ['reconcile', 'Registro do recebimento no PDV e conciliação com a maquininha']
  ],
  'Tablet ou coletor de pedidos': [
    ['compatibility', 'Sistema, versão do aplicativo e tela compatíveis'],
    ['network', 'Conexão Wi-Fi nos pontos de atendimento'],
    ['login', 'Acesso com perfil de teste'],
    ['order', 'Pedido de teste registrado, enviado e recebido no PDV, cozinha ou produção'],
    ['battery', 'Bateria e carregador disponíveis']
  ],
  'Leitor de código de barras': [
    ['connection', 'Instalação e comunicação com o terminal'],
    ['read', 'Leitura de amostras e identificação correta no ERP/PDV']
  ],
  'Leitor RFID ou crachá': [
    ['connection', 'Comunicação com o terminal ou controle de acesso'],
    ['read', 'Leitura de cartão ou crachá de teste no fluxo previsto']
  ],
  'Catraca': [
    ['connection', 'Comunicação com o sistema de controle de acesso'],
    ['release', 'Leitura e liberação de acesso no fluxo de teste']
  ],
  'TAA ou TAP': [
    ['compatibility', 'Sistema operacional, aplicativo e periféricos compatíveis'],
    ['network', 'Conexão de rede no local de uso'],
    ['workflow', 'Fluxo de autoatendimento ou autopagamento testado']
  ],
  'Balança': [
    ['connection', 'Comunicação com o terminal, quando integrada'],
    ['weight', 'Peso de teste e unidade de medida conferidos no ERP/PDV']
  ],
  'Gaveta de caixa': [
    ['connection', 'Conexão com impressora ou terminal'],
    ['opening', 'Abertura pela operação prevista e fechamento físico']
  ],
  'Impressora de etiquetas ou de produção': [
    ['connection', 'Instalação e comunicação com o ERP/PDV'],
    ['print', 'Impressão de etiqueta ou pedido no destino correto'],
    ['format', 'Legibilidade, dimensões e leitura de código, quando aplicável']
  ],
  'Nobreak ou fonte de energia': [
    ['load', 'Carga e equipamentos ligados conferidos'],
    ['backup', 'Funcionamento em contingência conforme o procedimento local']
  ],
  'Outro equipamento ou periférico': [
    ['compatibility', 'Compatibilidade com a estação e o sistema'],
    ['connection', 'Instalação e comunicação'],
    ['workflow', 'Teste de uso na rotina prevista']
  ]
};

const equipmentFields = [
  ['type', 'Tipo de equipamento ou ponto', 'select', Object.keys(equipmentChecks)],
  ['label', 'Identificação do item (ex. PDV-01)', 'text'],
  ['unit', 'Unidade', 'text'],
  ['location', 'Local ou caixa (opcional)', 'text'],
  followUp(['model', 'Marca e modelo do equipamento', 'text'], (device) => [
    'Impressora fiscal (ECF)', 'Impressora de cupom ou DANFE (não fiscal)',
    'Impressora de etiquetas ou de produção', 'Catraca'
  ].includes(device.type)),
  followUp(['productionDestination', 'Uso da impressora', 'check', ['Cozinha', 'Bar', 'Etiquetas', 'A validar']], (device) =>
    device.type === 'Impressora de etiquetas ou de produção'),
  followUp(['printerConnection', 'Conexão da impressora de produção', 'select', ['Ethernet (rede cabeada)', 'USB', 'Wi-Fi', 'Outra conexão', 'A validar']], (device) =>
    device.type === 'Impressora de etiquetas ou de produção'),
  followUp(['terminalMode', 'Modalidade do terminal', 'select', ['TAA (Terminal de Autoatendimento)', 'TAP (Terminal de Autopagamento)', 'TAA e TAP', 'A validar']], (device) =>
    device.type === 'TAA ou TAP'),
  followUp(['terminalOs', 'Sistema operacional do terminal', 'select', ['Android', 'Windows', 'Outro', 'A validar']], (device) =>
    device.type === 'TAA ou TAP'),
  ['verifiedBy', 'Responsável pela vistoria (opcional)', 'text'],
  ['verifiedOn', 'Data da vistoria (opcional)', 'date'],
  ['notes', 'Observações ou correção necessária (opcional)', 'textarea']
];
const checkOptions = ['Aprovado', 'Reprovado', 'Não se aplica'];
const pdvUnitFields = [
  ['unit', 'Unidade', 'text'],
  ['count', 'Quantidade de PDVs', 'number']
];
const checksFor = (device) => Object.hasOwn(equipmentChecks, device.type) ? equipmentChecks[device.type] : [];
const resultsFor = (device) => device.results?.[device.type] || {};

function equipmentStatus(device) {
  const results = resultsFor(device);
  const outcomes = checksFor(device).map(([key]) => results[key]);
  if (outcomes.includes('Reprovado')) return 'Com falha';
  if (filled(device.label) && filled(device.unit) && outcomes.includes('Aprovado')
    && outcomes.every((result) => result === 'Aprovado' || result === 'Não se aplica')) {
    return 'Validado';
  }
  return 'A validar';
}

function equipmentSummary(equipment) {
  const counts = { 'Validado': 0, 'Com falha': 0, 'A validar': 0 };
  for (const device of equipment) counts[equipmentStatus(device)]++;
  const itemLabel = equipment.length === 1 ? 'registro' : 'registros';
  const validatedLabel = counts.Validado === 1 ? 'validado' : 'validados';
  return equipment.length + ' ' + itemLabel + ' · ' + counts.Validado + ' ' + validatedLabel + ' · '
    + counts['Com falha'] + ' com falha · ' + counts['A validar'] + ' a validar';
}

function renderPdvUnits(focusIndex) {
  const list = byId('pdv-unit-list');
  const add = byId('add-pdv-unit');
  list.replaceChildren();
  for (const [index, unit] of draft.pdvUnits.entries()) {
    const row = element('div', undefined, 'fields pdv-unit');
    const remove = element('button', 'Remover unidade', 'danger');
    remove.type = 'button';
    remove.setAttribute('aria-label', 'Remover linha de quantidade de PDVs ' + (index + 1));
    remove.addEventListener('click', () => {
      if ((filled(unit.unit) || filled(unit.count)) && !window.confirm('Remover esta linha da quantidade de PDVs?')) return;
      draft.pdvUnits.splice(index, 1);
      save();
      renderPdvUnits(Math.min(index, draft.pdvUnits.length - 1));
    });
    bindForm(row, 'pdv-unit-' + index, pdvUnitFields, unit);
    row.append(remove);
    list.append(row);
  }
  if (focusIndex !== undefined) (byId('pdv-unit-' + focusIndex + '-unit') || add).focus();
}

function renderEquipment(focusIndex) {
  const list = byId('equipment-list');
  const add = byId('add-equipment');
  list.replaceChildren();
  byId('equipment-empty').hidden = draft.equipment.length > 0;
  const refreshSummary = () => {
    byId('infrastructure-summary').textContent = equipmentSummary(draft.equipment);
  };

  draft.equipment.forEach((device, index) => {
    const prefix = 'equipment-' + index;
    const card = element('section', undefined, 'card equipment-card');
    const heading = element('h3');
    const status = element('span', undefined, 'equipment-status');
    const remove = element('button', 'Excluir', 'danger');
    remove.type = 'button';
    const head = element('div', undefined, 'section-head');
    const fields = element('div', undefined, 'fields equipment-fields');
    const checks = element('div', undefined, 'equipment-checks');
    head.append(heading, status, remove);
    card.append(head, fields, checks);
    list.append(card);
    bindForm(fields, prefix, equipmentFields, device);

    const refreshStatus = () => {
      const label = device.label?.trim() || 'Registro ' + (index + 1);
      heading.textContent = label;
      remove.setAttribute('aria-label', 'Excluir equipamento ' + label);
      status.textContent = equipmentStatus(device);
    };
    const refreshValidation = () => {
      refreshStatus();
      refreshSummary();
    };
    const renderChecks = () => {
      checks.replaceChildren(element('h4', 'Checklist de validação'));
      const testFields = checksFor(device);
      if (!testFields.length) {
        checks.append(element('p', 'Selecione o tipo de equipamento para ver os testes.'));
        return;
      }
      const results = resultsFor(device);
      bindForm(checks, prefix + '-check', testFields.map(([key, label]) => [key, label, 'select', checkOptions]), results, {
        placeholder: 'A testar',
        onInput() {
          device.results ||= {};
          device.results[device.type] = results;
          refreshValidation();
        }
      });
    };
    byId(prefix + '-type').addEventListener('input', () => {
      renderChecks();
      refreshValidation();
    });
    byId(prefix + '-label').addEventListener('input', refreshValidation);
    byId(prefix + '-unit').addEventListener('input', refreshValidation);
    remove.addEventListener('click', () => {
      if (!window.confirm('Excluir este equipamento e seus testes do rascunho?')) return;
      draft.equipment.splice(index, 1);
      save();
      renderEquipment(Math.min(index, draft.equipment.length - 1));
    });
    renderChecks();
    refreshStatus();
  });
  refreshSummary();
  if (focusIndex !== undefined) (byId('equipment-' + focusIndex + '-type') || add).focus();
}

function appendEquipmentReport(report) {
  report.append(element('h2', 'Quantidade de PDVs por unidade'));
  const recordedUnits = draft.pdvUnits.filter((unit) => filled(unit.unit) || filled(unit.count));
  if (!recordedUnits.length) report.append(element('p', 'Nenhuma quantidade registrada.'));
  for (const [index, unit] of recordedUnits.entries()) {
    report.append(reportGroup('Unidade ' + (index + 1), pdvUnitFields, unit, ''));
  }
  report.append(element('h2', 'Inventário e resultados de infraestrutura'));
  report.append(element('p', equipmentSummary(draft.equipment)));
  for (const [index, device] of draft.equipment.entries()) {
    const results = resultsFor(device);
    const fields = [...equipmentFields, ['equipmentStatus', 'Situação da validação', 'text']];
    const data = { ...device, equipmentStatus: equipmentStatus(device) };
    for (const [key, label] of checksFor(device)) {
      fields.push(['test-' + key, label, 'text']);
      data['test-' + key] = results[key] || 'A testar';
    }
    const title = device.label?.trim() || 'Equipamento ou ponto ' + (index + 1);
    report.append(reportGroup(title, fields, data, ''));
  }
}
