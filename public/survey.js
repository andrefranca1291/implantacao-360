'use strict';

// id, pergunta, tipo de resposta e opções (quando aplicável).
const previousSurvey = [
  ['Contexto e escopo', [
    ['project', 'Nome do projeto', 'text'],
    ['company', 'Organização e segmento', 'text'],
    ['units', 'Unidades, localidades e volume de usuários', 'textarea'],
    ['owner', 'Patrocinador, coordenador e áreas envolvidas', 'textarea'],
    ['date', 'Data-alvo de entrada em operação', 'date'],
    ['phase', 'Fase atual', 'select', ['Descoberta', 'Configuração', 'Homologação', 'Entrada em operação', 'Estabilização']],
    ['goals', 'Objetivos, indicadores de sucesso e critérios de aceite', 'textarea'],
    ['scope', 'Escopo, exclusões, restrições e dependências', 'textarea']
  ]],
  ['Processos e operação', [
    ['current', 'Processo atual, sistemas utilizados e problemas recorrentes', 'textarea'],
    ['future', 'Fluxo desejado, exceções e aprovações', 'textarea'],
    ['purchases', 'Compras, fornecedores, recebimento e conferência', 'textarea'],
    ['stock', 'Estoque, depósitos, inventário e rastreabilidade', 'textarea'],
    ['sales', 'Pedidos, preços, faturamento e devoluções', 'textarea'],
    ['money', 'Contas a pagar e receber, conciliação e centros de custo', 'textarea'],
    ['fiscal', 'Contabilidade, documentos fiscais e obrigações aplicáveis', 'textarea'],
    ['operations', 'Produção, serviços, RH ou outros processos no escopo', 'textarea'],
    ['outputs', 'Relatórios, indicadores, filtros e frequência de uso', 'textarea'],
    ['criticality', 'Criticidade geral dos processos', 'radio', ['Baixa', 'Média', 'Alta', 'A definir']]
  ]],
  ['Dados e migração', [
    ['datasets', 'Cadastros e dados a migrar', 'check', ['Clientes', 'Fornecedores', 'Produtos', 'Saldos de estoque', 'Títulos em aberto', 'Histórico', 'Outros', 'A definir']],
    ['dataSources', 'Fontes, formato, volume e período histórico', 'textarea'],
    ['cleanup', 'Saneamento, mapeamento e responsáveis pelos dados', 'textarea'],
    ['migration', 'Ensaios, carga inicial e critérios de reconciliação', 'textarea']
  ]],
  ['Integrações e requisitos técnicos', [
    ['integrationRequired', 'Há integrações previstas?', 'radio', ['Sim', 'Não', 'A definir']],
    ['integrations', 'Sistemas, dados trocados, direção, frequência e responsáveis', 'textarea'],
    ['integrationErrors', 'Monitoramento, tratamento de erros e reprocessamento', 'textarea'],
    ['infra', 'Ambientes, conectividade, dispositivos e disponibilidade', 'textarea'],
    ['performance', 'Volumes de pico, tempos esperados e continuidade', 'textarea'],
    ['access', 'Perfis de acesso, segregação de funções e auditoria', 'textarea'],
    ['privacy', 'Privacidade, retenção e requisitos de segurança', 'textarea']
  ]],
  ['Homologação e entrada em operação', [
    ['tests', 'Cenários de teste, evidências e responsáveis pelo aceite', 'textarea'],
    ['training', 'Públicos, treinamento, comunicação e materiais', 'textarea'],
    ['cutover', 'Estratégia de entrada em operação', 'select', ['Faseada', 'Simultânea', 'Piloto', 'A definir']],
    ['goLive', 'Plano de transição, dependências e critérios para avançar', 'textarea'],
    ['rollback', 'Contingência e critérios de reversão', 'textarea'],
    ['support', 'Suporte, escalonamento e critérios de estabilização', 'textarea'],
    ['notes', 'Observações e pontos a validar', 'textarea']
  ]]
];

const otherOption = 'Outra opção';
const choose = (id, question, options) => [id, question, 'radio', [...options, 'Não se aplica', 'A validar', otherOption]];
const multi = (id, question, options) => [id, question, 'check', [...options, 'Não se aplica', 'A validar', otherOption]];
const moduleOptions = ['PDV/Vendas', 'Estoque', 'Financeiro', 'Compras', 'Fiscal', 'Produção', 'A definir'];
const yesNo = ['Sim', 'Não', 'A validar'];
const confirmation = (id, question) => [id, question, 'radio', yesNo];
const followUp = ([id, question, type, options], when) => [id, question, type, options, { when }];
const whenYes = (key) => (answers) => answers[key] === 'Sim';
const hasDelivery = (answers) => answers.salesChannels?.includes('Marketplace ou delivery')
  || answers.salesFlows?.some((option) => ['Entrega própria', 'Entrega por parceiro'].includes(option));
const minimumConfigUrl = 'https://www.teknisa.com/configuracoes-minimas/';

const survey = [
  ['Contexto e escopo', [
    ...previousSurvey[0][1].filter(([key]) => ['project', 'company', 'date', 'phase'].includes(key)),
    ['modules', 'Módulos previstos', 'check', moduleOptions],
    multi('unitTypes', 'Quais unidades fazem parte do escopo?', ['Fábrica', 'Centro de distribuição', 'Lojas próprias', 'Franquias']),
    ['unitCount', 'Quantas unidades fazem parte da implantação?', 'number'],
    confirmation('commercialVisitCosts', 'Os custos das agendas presenciais foram apresentados ao cliente?'),
    confirmation('processGap', 'Existe alguma rotina da operação que o sistema ainda não atende?'),
    followUp(['processGapDetails', 'Qual rotina ainda não é atendida?', 'textarea'], whenYes('processGap')),
    followUp(['improvementTicket', 'Número do chamado de Sugestão de Melhoria (se aberto)', 'text'], whenYes('processGap')),
    multi('goalTypes', 'O que a implantação precisa resolver?', ['Padronizar processos', 'Integrar vendas e estoque', 'Rastrear lotes', 'Consolidar resultados', 'Automatizar emissão fiscal'])
  ]],
  ['Processo de venda', [
    multi('salesChannels', 'Por quais canais a venda acontece?', ['PDV de loja', 'Balcão', 'Mesa ou comanda', 'Telefone ou WhatsApp', 'Loja virtual', 'Marketplace ou delivery', 'Venda B2B']),
    followUp(choose('salesTableMode', 'No atendimento presencial, usam mesa, comanda ou ambos?', ['Mesa', 'Comanda', 'Mesa e comanda']), (answers) => answers.salesChannels?.includes('Mesa ou comanda')),
    multi('salesIntake', 'Onde o pedido é registrado?', ['Direto no PDV/ERP', 'Aplicativo integrado', 'Portal B2B', 'Planilha ou papel com digitação posterior']),
    multi('salesFlows', 'Quais modalidades de atendimento as lojas usam?', ['Venda imediata', 'Encomenda', 'Retirada na loja', 'Entrega própria', 'Entrega por parceiro', 'Consumo no local']),
    choose('salesPricing', 'Como o preço é definido?', ['Tabela única da rede', 'Tabela por loja', 'Tabela por canal ou cliente', 'Preço calculado na venda', 'Preços diferenciados por situação']),
    followUp(multi('salesPricingCases', 'Em quais situações são praticados preços diferenciados?', ['Por unidade', 'Por canal de venda', 'Por cliente ou convênio', 'Por faixa de horário ou dia', 'Por consumo no local, retirada ou entrega', 'Por faixa de quantidade']), (answers) =>
      ['Tabela por loja', 'Tabela por canal ou cliente', 'Preço calculado na venda', 'Preços diferenciados por situação', otherOption].includes(answers.salesPricing)),
    multi('salesDiscount', 'Como promoções e descontos são aplicados?', ['Promoção do cadastro', 'Cupom', 'Desconto com limite por perfil', 'Autorização do gerente', 'Sem descontos']),
    multi('salesPayment', 'Quais formas de pagamento são aceitas?', ['Dinheiro', 'Pix', 'Cartão de débito', 'Cartão de crédito', 'Voucher ou vale', 'Boleto ou faturado', 'Pagamento misto']),
    choose('salesClosing', 'Como é feito o fechamento do caixa?', ['Por turno', 'Por operador', 'Diário por loja', 'Sem fechamento de caixa']),
    ['weightSales', 'Haverá venda por peso (self-service)? Como a balança será usada?', 'radio', ['Sim, com balança integrada ao PDV', 'Sim, com balança sem integração', 'Sim, balança ainda a definir', 'Sim, sem balança na operação', 'Não', 'A validar']],
    confirmation('waiters', 'Há garçons na operação?'),
    followUp(choose('waiterCommission', 'Qual é a política de comissão dos garçons?', ['Percentual individual sobre as vendas', 'Comissão rateada pela equipe', 'Taxa de serviço com rateio', 'Comissão por meta ou valor fixo', 'Sem comissão']), whenYes('waiters')),
    followUp(multi('deliveryProviders', 'Quais integrações de delivery já foram contratadas?', ['iFood', 'Rappi', '99Food', 'Delivery Direto', 'Canal próprio integrado', 'Nenhuma contratada']), hasDelivery),
    followUp(['deliveryFleet', 'Há motoboys próprios?', 'radio', ['Sim', 'Não', 'Operação mista: próprios e parceiros', 'A validar']], hasDelivery),
    followUp(confirmation('deliveryTracking', 'O delivery usa rastreamento de rotas?'), hasDelivery),
    choose('salesStock', 'Em qual etapa o estoque é baixado?', ['Ao concluir a venda', 'Ao emitir o documento fiscal', 'Na separação ou entrega', 'Em rotina posterior']),
    multi('salesReturns', 'Como são tratadas trocas, devoluções e cancelamentos?', ['Cancelamento antes de concluir', 'Cancelamento fiscal', 'Devolução com retorno ao estoque', 'Troca com crédito', 'Estorno do pagamento', 'Aprovação do responsável']),
    multi('salesExceptions', 'Quais exceções de venda precisam de tratamento?', ['PDV off-line', 'Divergência de preço', 'Falta de estoque', 'Falha no pagamento', 'Rejeição fiscal'])
  ]],
  ['Controle de acesso no caixa', [
    multi('cashierRoles', 'Quais perfis participam da operação de caixa?', ['Operador de caixa', 'Fiscal de caixa', 'Líder de turno', 'Gerente de loja', 'Supervisor de lojas', 'Retaguarda']),
    choose('cashierEscalation', 'Como uma solicitação de autorização é encaminhada?', ['Operador → fiscal de caixa → gerente de loja', 'Operador → líder de turno → gerente de loja', 'Operador → gerente de loja → supervisor', 'Operador → supervisor', 'O fluxo depende da operação ou da unidade']),
    choose('cashierLogin', 'Como o operador se identifica no PDV?', ['Usuário e senha individuais', 'Código ou PIN individual', 'Crachá ou identificação individual', 'Usuário compartilhado por caixa ou turno']),
    multi('cashierRestrictedActions', 'Quais operações precisam de permissão ou aprovação?', ['Cancelar item', 'Cancelar venda', 'Dar desconto', 'Alterar preço', 'Estornar pagamento', 'Fazer sangria ou suprimento', 'Reabrir caixa']),
    multi('cashierCancellationApproval', 'Quem tem permissão para autorizar cancelamentos?', ['Operador com permissão específica', 'Fiscal de caixa', 'Líder de turno', 'Gerente de loja', 'Supervisor de lojas', 'Retaguarda']),
    multi('cashierDiscountApproval', 'Como funciona a autorização de descontos?', ['Operador dentro de limite por perfil', 'Fiscal de caixa acima do limite', 'Gerente de loja acima do limite', 'Supervisor em exceções', 'Limite por valor ou percentual', 'Aprovação para qualquer desconto']),
    choose('cashierCredential', 'Como a autorização é registrada no PDV?', ['Senha individual do autorizador', 'PIN individual do autorizador', 'Aprovação remota com usuário identificado', 'Senha compartilhada de autorização', 'Liberação por perfil sem nova senha', 'Aprovação registrada fora do PDV']),
    multi('cashierAudit', 'O que deve ficar registrado para conferência?', ['Operador e autorizador', 'Loja, caixa, data e hora', 'Motivo da operação', 'Valor original e valor autorizado', 'Cupom, pedido ou item afetado', 'Relatório de exceções por loja'])
  ], 'Mapeie quem opera, quem autoriza e o que deve ficar registrado. Nunca informe senhas ou PINs.'],
  ['Pagamentos e conciliação', [
    confirmation('usesTef', 'O cliente utilizará TEF?'),
    followUp(['fiservDiscussed', 'Foi alinhada a necessidade de contratação da Fiserv para o TEF, quando aplicável?', 'radio', [...yesNo, 'Não se aplica']], whenYes('usesTef')),
    confirmation('usesOdhenPOS', 'O cliente utilizará OdhenPOS?'),
    followUp(multi('odhenAcquirers', 'Quais adquirentes serão usadas no OdhenPOS?', ['Rede', 'Cielo', 'Stone', 'Getnet', 'PagBank', 'SafraPay']), whenYes('usesOdhenPOS')),
    confirmation('usesCardReconciliation', 'Terá conciliador de cartões?'),
    followUp(confirmation('cardReconciliationHired', 'A conciliadora de cartões já foi contratada?'), whenYes('usesCardReconciliation'))
  ]],
  ['Fiscal de vendas', [
    multi('salesDocuments', 'Qual é o modelo de emissão do cupom e quais outros documentos são emitidos na venda?', ['NFC-e', 'SAT', 'NF-e', 'Documento fiscal integrado ao canal', 'Recibo ou comprovante adicional']),
    followUp(['hasCsc', 'O cliente já possui o CSC para NFC-e?', 'radio', yesNo], (answers) => answers.salesDocuments?.includes('NFC-e')),
    ['digitalCertificate', 'Qual é o modelo do certificado digital?', 'radio', ['A1 (arquivo)', 'A3 (cartão)', 'Ainda não possui', 'Não se aplica', 'A validar'], { hint: 'Preferência no levantamento por A1. Registre somente o modelo.' }],
    choose('taxRegime', 'Qual é o regime tributário?', ['Simples Nacional', 'Lucro Real', 'Lucro Presumido'])
  ], 'Registre somente se o CSC está disponível. Nunca informe o código ou envie o certificado.'],
  ['Fluxo da fábrica para as lojas', [
    choose('replenishment', 'O que dispara a reposição das lojas?', ['Pedido da loja', 'Estoque mínimo', 'Previsão de demanda', 'Programação fixa da fábrica', 'Combinação de critérios']),
    choose('transferRoute', 'Por qual rota os produtos chegam às lojas?', ['Fábrica direto para a loja', 'Fábrica → centro de distribuição → loja', 'Rotas diretas e via centro de distribuição']),
    choose('transferCadence', 'Com que frequência ocorrem as expedições?', ['Diárias', 'Em dias fixos da semana', 'Conforme demanda', 'Com frequência diferente por loja']),
    multi('transferOrderSources', 'Quem envia pedidos à fábrica?', ['Lojas próprias', 'Lojas franqueadas', 'Central da rede em nome das lojas', 'Centro de distribuição']),
    multi('transferOrder', 'Como o pedido da loja é registrado e liberado para a fábrica?', ['Solicitação no ERP', 'Pedido interno da loja', 'Programação central', 'Aprovação da fábrica ou do CD', 'Registro manual', 'Portal do franqueado', 'Aprovação comercial antes de liberar']),
    multi('transferPicking', 'O que é controlado na separação?', ['Quantidade por loja', 'Lote e validade', 'Código de barras', 'Pesagem', 'Conferência antes da expedição', 'Volume e embalagem']),
    multi('transferTransport', 'Como ocorre o transporte?', ['Frota própria', 'Transportadora', 'Retirada pela loja', 'Roteirização por região', 'Controle de temperatura', 'Registro de entrega']),
    choose('transferOriginStock', 'Quando ocorre a baixa no estoque da origem?', ['Na expedição', 'Na autorização do documento fiscal', 'Após confirmação do recebimento', 'Em lançamento manual']),
    choose('transferTransit', 'Como os produtos em trânsito são controlados?', ['Estoque em trânsito no ERP', 'Status no pedido', 'Planilha ou controle manual', 'Sem controle em trânsito']),
    multi('transferReceipt', 'Como a loja recebe e confere os produtos?', ['Conferência por pedido', 'Conferência por NF-e', 'Leitura de código de barras', 'Validação de quantidades', 'Validação de lote e validade', 'Aceite parcial']),
    choose('transferDestinationStock', 'Quando a loja dá entrada no estoque?', ['Após conferência física', 'Na importação do XML', 'Na confirmação da transferência no ERP', 'Por lançamento posterior']),
    multi('transferDiscrepancies', 'Como são tratadas faltas, sobras e avarias?', ['Registro de divergência', 'Aprovação de ajuste', 'Complemento de envio', 'Devolução à origem', 'Segregação de produto avariado'])
  ]],
  ['Notas fiscais de transferência', [
    choose('fiscalTransferProfile', 'Qual é o vínculo entre os estabelecimentos envolvidos?', ['Mesma titularidade', 'Titularidades distintas', 'Há casos dos dois tipos']),
    multi('fiscalTransferGeography', 'Quais trajetos precisam ser mapeados fiscalmente?', ['Dentro da mesma UF', 'Entre UFs', 'Via centro de distribuição', 'Retorno da loja para a origem']),
    choose('fiscalTransferIssue', 'Como a emissão da NF-e de transferência é iniciada?', ['A partir do pedido de transferência no ERP', 'A partir da expedição confirmada', 'Digitação manual', 'Sistema fiscal integrado']),
    choose('fiscalTransferMoment', 'Quando a autorização da NF-e é conferida no fluxo atual?', ['Antes de liberar a carga', 'Na finalização da expedição', 'Em conferência separada', 'O fluxo varia por estabelecimento']),
    multi('fiscalTransferRules', 'Quais pontos devem ser validados com a equipe fiscal?', ['Natureza da operação e CFOP', 'Tributação e créditos', 'Valor dos itens', 'Cadastro de origem e destino', 'Vínculo com o pedido', 'Tratamento de devolução']),
    multi('fiscalTransferFiles', 'Como os documentos acompanham a transferência?', ['DANFE com a carga', 'XML disponível no ERP', 'XML enviado à loja', 'XML importado no destino', 'Consulta pela chave da NF-e']),
    multi('fiscalTransferErrors', 'Quais exceções fiscais precisam de fluxo definido?', ['Rejeição e reprocessamento', 'Contingência', 'Cancelamento', 'Correção quando aplicável', 'Devolução ou retorno', 'Divergência entre NF-e e mercadoria']),
    multi('fiscalTransferReconcile', 'O que deve ser conciliado entre fábrica e loja?', ['Pedido interno', 'Quantidades expedidas', 'NF-e autorizada', 'Quantidades recebidas', 'Saldo em trânsito', 'Movimentos de estoque nas duas pontas'])
  ]],
  ['Compras, estoque e demais processos', [
    multi('purchaseFlow', 'Quais etapas fazem parte de compras?', ['Solicitação', 'Cotação', 'Aprovação', 'Pedido', 'Recebimento', 'Conferência fiscal']),
    multi('stockControl', 'Quais controles de estoque são usados?', ['Depósitos por unidade', 'Lote e validade', 'Inventário cíclico', 'Inventário geral', 'Rastreabilidade', 'Controle de perdas']),
    multi('financialFlow', 'Quais rotinas financeiras estão no escopo?', ['Contas a pagar', 'Contas a receber', 'Conciliação', 'Centro de custo', 'Fechamento por unidade']),
    multi('productionFlow', 'Quais rotinas da fábrica estão no escopo?', ['Receber pedidos de lojas próprias', 'Receber pedidos de lojas franqueadas', 'Consolidar pedidos e programar a produção', 'Ficha técnica', 'Ordem de produção', 'Consumo de insumos', 'Apontamento de produção', 'Qualidade', 'Custo de produção', 'Separar e conferir por pedido', 'Expedir pedidos para as lojas']),
    multi('reportNeeds', 'Quais indicadores precisam ser acompanhados?', ['Venda por loja e canal', 'Estoque por unidade', 'Perdas', 'Margem', 'Transferências em trânsito', 'Divergências de recebimento']),
    previousSurvey[1][1].find(([key]) => key === 'criticality')
  ]],
  ['Dados e migração', [
    previousSurvey[2][1][0],
    multi('migrationSources', 'De onde vêm os dados?', ['ERP atual', 'PDV', 'Planilhas', 'Sistema fiscal', 'Banco de dados legado']),
    multi('migrationChecks', 'Como os dados serão validados?', ['Saneamento de duplicidades', 'Carga piloto', 'Conferência de saldos', 'Amostragem de cadastros', 'Aceite por área'])
  ]],
  ['Integrações e requisitos técnicos', [
    choose('hostingModel', 'Qual é o modelo de hospedagem?', ['SaaS', 'Hosting', 'Local (on-premises)']),
    previousSurvey[3][1][0],
    multi('integrationSystems', 'Quais integrações devem ser avaliadas?', ['PDV', 'Loja virtual', 'Marketplace', 'Pagamentos', 'Fiscal', 'Logística', 'Contabilidade']),
    multi('technicalNeeds', 'Quais controles técnicos são necessários?', ['Ambiente de homologação', 'Operação off-line', 'Perfis por loja', 'Auditoria', 'Reprocessamento de falhas', 'Monitoramento', 'Retenção de dados']),
    confirmation('nonDeliveryApi', 'Existe alguma API contratada fora de delivery?'),
    followUp(['nonDeliveryApiDetails', 'Qual API foi contratada e para qual finalidade?', 'text'], whenYes('nonDeliveryApi'))
  ]],
  ['Infraestrutura e validação técnica', [
    ['minimumConfigPresented', 'O link das configurações mínimas da Teknisa foi apresentado ao cliente?', 'radio', yesNo, { link: minimumConfigUrl, linkLabel: 'Abrir configurações mínimas da Teknisa' }],
    choose('networkType', 'Como é a rede interna da operação?', ['Cabeada (Ethernet)', 'Wi-Fi', 'Cabeada e Wi-Fi', 'Varia por unidade']),
    followUp(choose('networkWifi', 'O Wi-Fi do sistema é exclusivo ou compartilhado com clientes?', ['Exclusivo para a operação', 'Compartilhado com clientes', 'Mesma infraestrutura, com redes separadas', 'Varia por unidade']), (answers) =>
      ['Wi-Fi', 'Cabeada e Wi-Fi', 'Varia por unidade', otherOption].includes(answers.networkType)),
    choose('internetRedundancy', 'Existe redundância de internet?', ['Sim, segundo link fixo', 'Sim, contingência 4G/5G', 'Sim, segundo link fixo e móvel', 'Não', 'Varia por unidade']),
    multi('productionOutputs', 'Como os pedidos são encaminhados e chamados na operação?', ['Impressão na cozinha', 'Impressão no bar', 'KDS (Kitchen Display System)', 'Painel de senha']),
    multi('selfServiceTerminals', 'Serão utilizados terminais de autoatendimento ou autopagamento?', ['TAA (Terminal de Autoatendimento)', 'TAP (Terminal de Autopagamento)']),
    multi('accessDevices', 'Quais leitores ou controles de entrada existem na operação?', ['Catraca', 'Leitor de código de barras', 'Leitor RFID ou crachá']),
    ['inventoryCoverage', 'A lista foi conferida com todas as unidades no escopo?', 'radio', ['Ainda não conferida', 'Conferida parcialmente', 'Conferida em todas as unidades']]
  ], 'Cadastre um registro por equipamento ou ponto de rede, em cada unidade. Registre o resultado dos testes manuais.', 'infraestrutura'],
  ['Homologação e entrada em operação', [
    multi('acceptanceScenarios', 'Quais cenários devem ser homologados?', ['Venda até fechamento de caixa', 'Troca ou devolução', 'Transferência com NF-e', 'Recebimento parcial', 'Conciliação de estoques', 'Rejeição fiscal']),
    multi('trainingGroups', 'Quais equipes precisam de treinamento?', ['Caixa e vendas', 'Gerência de loja', 'Fábrica e expedição', 'Estoque e recebimento', 'Fiscal', 'Suporte']),
    previousSurvey[4][1].find(([key]) => key === 'cutover'),
    multi('goLiveCriteria', 'O que deve estar pronto para entrar em operação?', ['Carga validada', 'Aceite dos responsáveis', 'Equipe treinada', 'Plano de contingência', 'Suporte de estabilização']),
    ['notes', 'Observações e exceções do levantamento (opcional)', 'textarea']
  ]]
];

const currentKeys = new Set(survey.flatMap(([, fields]) => fields.map(([key]) => key)));
const previousFields = previousSurvey.flatMap(([, fields]) => fields).filter(([key]) => !currentKeys.has(key));
previousFields.push(['previousModules', 'Opções de módulos de versões anteriores', 'text']);

const feedbackFields = [
  ['coordinator', 'Identificação do coordenador', 'text'],
  ['rating', 'Nota geral', 'radio', ['1 — Muito ruim', '2 — Ruim', '3 — Regular', '4 — Boa', '5 — Excelente']],
  ['clarity', 'Clareza do questionário', 'select', ['Clara', 'Parcialmente clara', 'Pouco clara']],
  ['coverage', 'Aderência à rotina de implantação', 'select', ['Atende', 'Atende em parte', 'Precisa de revisão']],
  ['comments', 'Sugestões, dificuldades e perguntas faltantes', 'textarea']
];

const trackingFields = [
  ['title', 'Título', 'text'],
  ['priority', 'Prioridade', 'select', ['Baixa', 'Média', 'Alta', 'Crítica']],
  ['owner', 'Responsável', 'text'],
  ['due', 'Prazo', 'date'],
  ['status', 'Situação', 'select', ['Aberto', 'Em andamento', 'Concluído']],
  ['description', 'Descrição e impacto', 'textarea'],
  ['action', 'Ação prevista ou mitigação', 'textarea']
];
