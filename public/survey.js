'use strict';

// id, pergunta, tipo de resposta e opções (quando aplicável).
const previousSurvey = [
  ['Contexto e escopo', [
    ['project', 'Nome do projeto', 'text'],
    ['company', 'Organização e segmento', 'text'],
    ['units', 'Unidades, localidades e volume de usuários', 'textarea'],
    ['owner', 'Patrocinador, coordenador e áreas envolvidas', 'textarea'],
    ['date', 'Data-alvo de entrada em operação', 'date'],
    ['phase', 'Fase informada na versão anterior (a confirmar)', 'select', ['Descoberta', 'Configuração', 'Homologação', 'Entrada em operação', 'Estabilização']],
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
const taxRegimeOptions = ['Simples Nacional', 'Lucro Presumido', 'Lucro Real'];
const accountingRoutes = ['Pelo sistema Teknisa', 'Pela contabilidade, com envio de XML e documentos', 'Parte no Teknisa e parte na contabilidade', 'Não se aplica', 'A validar'];
const taxEntityFields = [
  ['entity', 'CNPJ ou identificação do estabelecimento', 'text'],
  ['regime', 'Regime tributário do estabelecimento', 'select', [...taxRegimeOptions, 'A validar']]
];

const surveySections = [
  ['Contexto e escopo', [
    ...previousSurvey[0][1].filter(([key]) => ['project', 'company'].includes(key)),
    ['date', 'Qual é a data-alvo prevista para início da operação com o novo sistema?', 'date'],
    ['modules', 'Módulos previstos', 'check', moduleOptions],
    multi('unitTypes', 'Quais unidades fazem parte do escopo?', ['Fábrica', 'Centro de distribuição', 'Lojas próprias', 'Franquias']),
    ['unitCount', 'Quantas unidades fazem parte da implantação?', 'number'],
    confirmation('commercialVisitCosts', 'Os custos das agendas presenciais foram apresentados ao cliente?'),
    confirmation('processGap', 'Durante a análise prévia, foi identificada alguma rotina que o sistema adquirido pode não atender?'),
    followUp(['processGapDetails', 'Qual é a rotina e o que o cliente espera que o sistema permita fazer?', 'textarea'], whenYes('processGap')),
    followUp(['improvementTicket', 'Número do chamado de Sugestão de Melhoria (se aberto)', 'text'], whenYes('processGap')),
    multi('goalTypes', 'O que o cliente espera controlar ou melhorar com o novo sistema?', ['Padronizar processos', 'Integrar vendas e estoque', 'Rastrear lotes', 'Consolidar resultados', 'Automatizar emissão fiscal'])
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
    ['weightSales', 'Hoje há venda por peso (self-service)? Como a balança é utilizada?', 'radio', ['Sim, com balança integrada ao PDV', 'Sim, com balança sem integração', 'Sim, balança ainda a definir', 'Sim, sem balança na operação', 'Não', 'A validar']],
    confirmation('waiters', 'Há garçons na operação?'),
    followUp(choose('waiterCommission', 'Qual é a política de comissão dos garçons?', ['Percentual individual sobre as vendas', 'Comissão rateada pela equipe', 'Taxa de serviço com rateio', 'Comissão por meta ou valor fixo', 'Sem comissão']), whenYes('waiters')),
    followUp(multi('deliveryProviders', 'Quais integrações de delivery já estão contratadas ou em uso?', ['iFood', 'Rappi', '99Food', 'Delivery Direto', 'Canal próprio integrado', 'Nenhuma contratada']), hasDelivery),
    followUp(['deliveryFleet', 'Há motoboys próprios?', 'radio', ['Sim', 'Não', 'Operação mista: próprios e parceiros', 'A validar']], hasDelivery),
    followUp(confirmation('deliveryTracking', 'O delivery usa rastreamento de rotas?'), hasDelivery),
    choose('salesStock', 'Em qual etapa o estoque é baixado?', ['Ao concluir a venda', 'Ao emitir o documento fiscal', 'Na separação ou entrega', 'Em rotina posterior']),
    multi('salesReturns', 'Como são tratadas trocas, devoluções e cancelamentos?', ['Cancelamento antes de concluir', 'Cancelamento fiscal', 'Devolução com retorno ao estoque', 'Troca com crédito', 'Estorno do pagamento', 'Aprovação do responsável']),
    multi('salesExceptions', 'Quais exceções já ocorrem nas vendas e precisam ser previstas no novo sistema?', ['PDV off-line', 'Divergência de preço', 'Falta de estoque', 'Falha no pagamento', 'Rejeição fiscal'])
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
  ]],
  ['Pagamentos e conciliação', [
    confirmation('usesTef', 'O cliente pretende utilizar TEF no novo sistema?'),
    followUp(['fiservDiscussed', 'Foi alinhada a necessidade de contratação da Fiserv para o TEF, quando aplicável?', 'radio', [...yesNo, 'Não se aplica']], whenYes('usesTef')),
    confirmation('usesOdhenPOS', 'O cliente pretende utilizar OdhenPOS na implantação?'),
    followUp(multi('odhenAcquirers', 'Quais adquirentes serão usadas no OdhenPOS?', ['Rede', 'Cielo', 'Stone', 'Getnet', 'PagBank', 'SafraPay']), whenYes('usesOdhenPOS')),
    confirmation('usesCardReconciliation', 'O cliente pretende usar conciliador de cartões?'),
    followUp(confirmation('cardReconciliationHired', 'A conciliadora de cartões já foi contratada?'), whenYes('usesCardReconciliation'))
  ]],
  ['Financeiro', [
    multi('financialFlow', 'Quais rotinas financeiras o cliente espera controlar no novo sistema?', ['Contas a pagar', 'Contas a receber', 'Conciliação', 'Centro de custo', 'Fechamento por unidade']),
    confirmation('paymentApproval', 'Os pagamentos precisam de aprovação?'),
    followUp(multi('paymentApprovalRules', 'Como são definidas as alçadas de aprovação dos pagamentos?', ['Por faixa de valor', 'Por centro de custo', 'Por tipo de despesa', 'Por filial ou unidade', 'Por cargo ou perfil', 'Por combinação de critérios']), whenYes('paymentApproval')),
    choose('bankReconciliation', 'Como é feita a conciliação bancária?', ['Manual', 'Importação de extrato OFX', 'Manual e importação OFX', 'Outra integração bancária']),
    multi('receivableCnab', 'Em contas a receber, quais etapas de boleto são integradas com o banco?', ['Remessa CNAB para registrar boletos de cobrança', 'Retorno CNAB para baixa automática de recebimentos', 'Registro direto no portal do banco', 'Baixa manual']),
    multi('payableCnab', 'Em contas a pagar, quais rotinas bancárias são usadas?', ['Consulta ou importação de boletos via DDA', 'Remessa CNAB para enviar pagamentos ao banco', 'Retorno CNAB para baixa automática de pagamentos', 'Pagamento direto no portal do banco', 'Baixa manual']),
    multi('operatingBanks', 'Com quais bancos a empresa trabalha?', ['Banco do Brasil', 'Caixa', 'Itaú', 'Bradesco', 'Santander', 'Sicoob', 'Sicredi', 'Banco Inter', 'BTG Pactual'])
  ]],
  ['Fiscal de vendas', [
    multi('salesDocuments', 'Qual é o modelo de emissão do cupom e quais outros documentos são emitidos na venda?', ['NFC-e', 'SAT', 'NF-e', 'Documento fiscal integrado ao canal', 'Recibo ou comprovante adicional']),
    followUp(['hasCsc', 'O cliente já possui o CSC para NFC-e?', 'radio', yesNo], (answers) => answers.salesDocuments?.includes('NFC-e')),
    ['digitalCertificate', 'Qual é o modelo do certificado digital?', 'radio', ['A1 (arquivo)', 'A3 (cartão)', 'Ainda não possui', 'Não se aplica', 'A validar'], { hint: 'Preferência no levantamento por A1. Registre somente o modelo.' }]
  ]],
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
  ['Documentos fiscais de entrada e saída (DFE/DFS)', [
    confirmation('xmlManifestDiscussed', 'No levantamento, foi explicada a importação automática de XML com Manifestação do Destinatário?'),
    confirmation('usesSupplyAuthorization', 'A operação utiliza AF (Autorização de Fornecimento)?'),
    multi('nonSaleFiscalOperations', 'Quais operações fiscais são realizadas além da venda?', ['Transferência entre filiais', 'Bonificação', 'Doação', 'Devolução a fornecedor', 'Remessa para conserto'])
  ]],
  ['Fiscal e contábil', [
    ['spedFiscalRoute', 'Como será tratado o SPED Fiscal (EFD ICMS/IPI)?', 'radio', accountingRoutes],
    ['spedContributionsRoute', 'Como será tratado o SPED Contribuições?', 'radio', accountingRoutes],
    ['reinfRoute', 'Como será tratada a EFD-Reinf?', 'radio', accountingRoutes],
    confirmation('accountingContracted', 'O módulo Contábil foi contratado?'),
    choose('accountingClose', 'Onde serão feitos o fechamento de balanço e o balancete?', ['Dentro do Teknisa', 'Em escritório terceirizado', 'Em sistema contábil próprio', 'Parte no Teknisa e parte no escritório']),
    confirmation('importChartOfAccounts', 'Existe um plano de contas padrão a ser importado?'),
    multi('costCenterDimensions', 'Como a empresa apura resultados por centro de custo?', ['Por filial', 'Por departamento', 'Por projeto', 'Por unidade de negócio']),
    choose('accountingExportStatus', 'Na análise prévia, o layout de exportação esperado já foi identificado no produto ou requer adaptação?', ['Layout padrão já disponível', 'Layout existente com ajustes', 'Layout novo a customizar']),
    followUp(['accountingExportLayout', 'Nome ou formato do layout de exportação', 'text'], (answers) =>
      ['Layout padrão já disponível', 'Layout existente com ajustes', 'Layout novo a customizar', otherOption].includes(answers.accountingExportStatus)),
    confirmation('drePresented', 'O DRE (Demonstrativo do Resultado do Exercício) foi apresentado ao cliente?')
  ]],
  ['Compras, estoque e demais processos', [
    multi('purchaseFlow', 'Quais etapas fazem parte de compras?', ['Solicitação', 'Cotação', 'Aprovação', 'Pedido', 'Recebimento', 'Conferência fiscal']),
    confirmation('buyerHasLimit', 'Os compradores têm limite de valor?'),
    followUp(multi('buyerLimitRules', 'Como são definidos os limites de compra?', ['Por comprador', 'Por perfil', 'Por categoria de compra', 'Por valor do pedido', 'Por unidade ou centro de custo']), whenYes('buyerHasLimit')),
    multi('purchaseOrderApprovers', 'Quem aprova o pedido de compra antes do faturamento ou da entrada da nota fiscal?', ['Gestor da área solicitante', 'Gerência de compras', 'Responsável pelo centro de custo', 'Financeiro', 'Diretoria', 'Aprovação automática dentro da alçada']),
    confirmation('supplierQuotation', 'A operação utiliza cotação de fornecedores em Suprimentos?'),
    confirmation('purchasePortalPresented', 'O Portal de Compras foi apresentado ao cliente?'),
    confirmation('supplierProductCode', 'Será necessário cadastrar produtos por fornecedor?'),
    multi('stockControl', 'Quais controles de estoque são usados?', ['Depósitos por unidade', 'Lote e validade', 'Inventário cíclico', 'Inventário geral', 'Rastreabilidade', 'Controle de perdas']),
    confirmation('sharedStockLocation', 'Há estoques no mesmo local físico que pertencem fiscalmente a empresas diferentes?'),
    confirmation('usesWarehouses', 'A operação trabalha com almoxarifados?'),
    followUp(['warehouseCount', 'Quantos almoxarifados existem?', 'number'], whenYes('usesWarehouses')),
    followUp(['warehouseNames', 'Quais são os almoxarifados?', 'textarea'], whenYes('usesWarehouses')),
    confirmation('stockUnitConversion', 'Há produtos comprados em uma unidade e estocados ou consumidos em outra?'),
    followUp(multi('stockUnitExamples', 'Quais conversões de unidade ocorrem?', ['Caixa para quilograma (CX → KG)', 'Caixa para unidade (CX → UN)', 'Fardo para unidade', 'Quilograma para grama', 'Litro para mililitro']), whenYes('stockUnitConversion')),
    multi('stocktakeFrequency', 'Qual é a periodicidade do inventário?', ['Diária', 'Semanal', 'Quinzenal', 'Mensal', 'Trimestral', 'Semestral', 'Anual', 'Conforme calendário rotativo ou por demanda']),
    confirmation('stockOfflineExplained', 'Foi explicado ao cliente que o controle de estoque depende de conexão, sem operação off-line?'),
    multi('productionFlow', 'Quais rotinas a fábrica realiza hoje?', ['Receber pedidos de lojas próprias', 'Receber pedidos de lojas franqueadas', 'Consolidar pedidos e programar a produção', 'Ficha técnica', 'Ordem de produção', 'Consumo de insumos', 'Apontamento de produção', 'Qualidade', 'Custo de produção', 'Separar e conferir por pedido', 'Expedir pedidos para as lojas']),
    multi('reportNeeds', 'Quais indicadores precisam ser acompanhados?', ['Venda por loja e canal', 'Estoque por unidade', 'Perdas', 'Margem', 'Transferências em trânsito', 'Divergências de recebimento']),
    previousSurvey[1][1].find(([key]) => key === 'criticality')
  ]],
  ['Dados e migração', [
    previousSurvey[2][1][0],
    multi('migrationSources', 'De onde vêm os dados?', ['ERP atual', 'PDV', 'Planilhas', 'Sistema fiscal', 'Banco de dados legado']),
    multi('migrationChecks', 'Como os dados serão validados?', ['Saneamento de duplicidades', 'Carga piloto', 'Conferência de saldos', 'Amostragem de cadastros', 'Aceite por área'])
  ]],
  ['Integrações e requisitos técnicos', [
    choose('hostingModel', 'Qual é o modelo de hospedagem previsto para o novo sistema?', ['SaaS', 'Hosting', 'Local (on-premises)']),
    previousSurvey[3][1][0],
    multi('integrationSystems', 'Quais integrações devem ser avaliadas?', ['PDV', 'Loja virtual', 'Marketplace', 'Pagamentos', 'Fiscal', 'Logística', 'Contabilidade']),
    multi('technicalNeeds', 'Quais controles técnicos o cliente espera ter no novo sistema?', ['Ambiente de homologação', 'Operação off-line', 'Perfis por loja', 'Auditoria', 'Reprocessamento de falhas', 'Monitoramento', 'Retenção de dados']),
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
  ]],
  ['Homologação e entrada em operação', [
    multi('acceptanceScenarios', 'Quais cenários devem ser homologados?', ['Venda até fechamento de caixa', 'Troca ou devolução', 'Transferência com NF-e', 'Recebimento parcial', 'Conciliação de estoques', 'Rejeição fiscal']),
    multi('trainingGroups', 'Quais equipes precisam de treinamento?', ['Caixa e vendas', 'Gerência de loja', 'Fábrica e expedição', 'Estoque e recebimento', 'Fiscal', 'Suporte']),
    ['cutover', 'Qual estratégia de entrada em operação está prevista?', 'select', ['Faseada', 'Simultânea', 'Piloto', 'A definir']],
    multi('goLiveCriteria', 'O que deve estar pronto para entrar em operação?', ['Carga validada', 'Aceite dos responsáveis', 'Equipe treinada', 'Plano de contingência', 'Suporte de estabilização']),
    ['notes', 'Observações e exceções do levantamento (opcional)', 'textarea']
  ]]
];

const notPracticed = 'O cliente ainda não realiza esta rotina';
const expectedQuestions = new Set([
  'date', 'modules', 'unitTypes', 'unitCount', 'processGapDetails', 'goalTypes', 'cashierAudit',
  'usesTef', 'usesOdhenPOS', 'odhenAcquirers', 'usesCardReconciliation', 'financialFlow',
  'fiscalTransferGeography', 'fiscalTransferRules', 'fiscalTransferErrors', 'fiscalTransferReconcile',
  'spedFiscalRoute', 'spedContributionsRoute', 'reinfRoute', 'accountingClose', 'importChartOfAccounts',
  'accountingExportStatus', 'accountingExportLayout', 'supplierProductCode', 'reportNeeds',
  'datasets', 'migrationChecks', 'hostingModel', 'integrationRequired', 'integrationSystems',
  'technicalNeeds', 'selfServiceTerminals', 'acceptanceScenarios', 'trainingGroups', 'cutover', 'goLiveCriteria'
]);
const intakeQuestions = new Set([
  'project', 'company', 'commercialVisitCosts', 'processGap', 'improvementTicket', 'fiservDiscussed',
  'xmlManifestDiscussed', 'drePresented', 'purchasePortalPresented', 'stockOfflineExplained',
  'minimumConfigPresented', 'inventoryCoverage', 'notes'
]);
const currentFacts = new Set([
  'hasCsc', 'digitalCertificate', 'fiscalTransferProfile', 'operatingBanks', 'dataSources',
  'networkType', 'networkWifi', 'internetRedundancy', 'accessDevices',
  'accountingContracted', 'cardReconciliationHired', 'nonDeliveryApi', 'nonDeliveryApiDetails'
]);
const survey = surveySections.map(([title, fields]) => [
  title, fields.map(([key, label, type, options, meta]) => {
    const perspective = expectedQuestions.has(key) ? 'Esperado na implantação'
      : intakeQuestions.has(key) ? 'Levantamento inicial'
        : 'Situação atual';
    const routine = perspective === 'Situação atual' && !currentFacts.has(key);
    const addNotPracticed = routine && options && (type === 'radio' || type === 'check') && !options.includes('Não');
    return [key, label, type, addNotPracticed ? [...options, notPracticed] : options, { ...meta, perspective, routine }];
  })
]);

const questionsByKey = new Map(survey.flatMap(([, fields]) => fields.map((field) => [field[0], field])));
const subgroup = (id, title, keys, description = '') => ({
  id, title, fields: keys.map((key) => questionsByKey.get(key)), description
});
const surveyModules = [
  { id: 'escopo', title: 'Escopo', groups: [
    subgroup('identificacao', 'Identificação, módulos e unidades', ['project', 'company', 'modules', 'unitTypes', 'unitCount']),
    subgroup('alinhamentos', 'Objetivos, alinhamentos e lacunas', ['commercialVisitCosts', 'processGap', 'processGapDetails', 'improvementTicket', 'goalTypes', 'criticality', 'reportNeeds']),
    subgroup('migracao', 'Dados e migração', ['datasets', 'migrationSources', 'migrationChecks']),
    subgroup('entrada-operacao', 'Homologação e entrada em operação', ['date', 'acceptanceScenarios', 'trainingGroups', 'cutover', 'goLiveCriteria', 'notes'],
      'Registre os critérios previstos para quando a implantação começar.')
  ] },
  { id: 'pdv-vendas', title: 'PDV/Vendas', groups: [
    subgroup('canais-venda', 'Canais, atendimento e delivery', ['salesChannels', 'salesTableMode', 'salesIntake', 'salesFlows', 'deliveryProviders', 'deliveryFleet', 'deliveryTracking']),
    subgroup('politicas-venda', 'Preços, descontos e atendimento no salão', ['salesPricing', 'salesPricingCases', 'salesDiscount', 'weightSales', 'waiters', 'waiterCommission']),
    subgroup('rotina-caixa', 'Recebimento, fechamento e exceções', ['salesPayment', 'salesClosing', 'salesReturns', 'salesExceptions']),
    subgroup('acesso-caixa', 'Controle de acesso no caixa', ['cashierRoles', 'cashierEscalation', 'cashierLogin', 'cashierRestrictedActions', 'cashierCancellationApproval', 'cashierDiscountApproval', 'cashierCredential', 'cashierAudit'],
      'Mapeie quem opera, quem autoriza e o que deve ficar registrado. Nunca informe senhas ou PINs.'),
    subgroup('tef-pos', 'TEF, POS e adquirentes', ['usesTef', 'fiservDiscussed', 'usesOdhenPOS', 'odhenAcquirers']),
    subgroup('terminais-pdv', 'PDVs por unidade e autoatendimento', ['selfServiceTerminals'])
  ] },
  { id: 'estoque', title: 'Estoque', groups: [
    subgroup('almoxarifados', 'Depósitos, almoxarifados e unidades', ['stockControl', 'sharedStockLocation', 'usesWarehouses', 'warehouseCount', 'warehouseNames', 'stockUnitConversion', 'stockUnitExamples']),
    subgroup('inventario', 'Inventário e movimentações', ['stocktakeFrequency', 'stockOfflineExplained', 'salesStock', 'transferOriginStock', 'transferTransit', 'transferReceipt', 'transferDestinationStock', 'transferDiscrepancies'])
  ] },
  { id: 'financeiro', title: 'Financeiro', groups: [
    subgroup('financeiro-bancos', 'Rotinas, bancos e conciliação bancária', ['financialFlow', 'operatingBanks', 'bankReconciliation']),
    subgroup('contas-pagar', 'Contas a pagar e alçadas', ['paymentApproval', 'paymentApprovalRules', 'payableCnab']),
    subgroup('contas-receber', 'Contas a receber e cobrança', ['receivableCnab']),
    subgroup('conciliacao-cartoes', 'Conciliação de cartões', ['usesCardReconciliation', 'cardReconciliationHired'])
  ] },
  { id: 'compras', title: 'Compras', groups: [
    subgroup('pedidos-compra', 'Fluxo e aprovação de pedidos', ['purchaseFlow', 'buyerHasLimit', 'buyerLimitRules', 'purchaseOrderApprovers']),
    subgroup('fornecedores', 'Cotações, portal e fornecedores', ['supplierQuotation', 'purchasePortalPresented', 'supplierProductCode'])
  ] },
  { id: 'fiscal-contabil', title: 'Fiscal e Contábil', groups: [
    subgroup('fiscal-vendas', 'Emissão fiscal de vendas', ['salesDocuments', 'hasCsc', 'digitalCertificate'],
      'Registre somente se o CSC está disponível. Nunca informe o código ou envie o certificado.'),
    subgroup('fiscal-transferencias', 'Notas fiscais de transferência', ['fiscalTransferProfile', 'fiscalTransferGeography', 'fiscalTransferIssue', 'fiscalTransferMoment', 'fiscalTransferRules', 'fiscalTransferFiles', 'fiscalTransferErrors', 'fiscalTransferReconcile']),
    subgroup('documentos-fiscais', 'Documentos fiscais de entrada e saída (DFE/DFS)', ['xmlManifestDiscussed', 'usesSupplyAuthorization', 'nonSaleFiscalOperations']),
    subgroup('obrigacoes-fiscais', 'Obrigações fiscais e regime por CNPJ', ['spedFiscalRoute', 'spedContributionsRoute', 'reinfRoute']),
    subgroup('rotinas-contabeis', 'Contabilidade, fechamento e resultados', ['accountingContracted', 'accountingClose', 'importChartOfAccounts', 'costCenterDimensions', 'accountingExportStatus', 'accountingExportLayout', 'drePresented'])
  ] },
  { id: 'producao', title: 'Produção', groups: [
    subgroup('rotinas-fabrica', 'Rotinas da fábrica e apoio à produção', ['productionFlow', 'productionOutputs']),
    subgroup('pedidos-expedicao', 'Pedidos das lojas, reposição e expedição', ['replenishment', 'transferOrderSources', 'transferOrder', 'transferPicking', 'transferRoute', 'transferCadence', 'transferTransport'])
  ] },
  { id: 'infraestrutura', title: 'Infraestrutura', groups: [
    subgroup('conectividade', 'Hospedagem, rede e conectividade', ['hostingModel', 'minimumConfigPresented', 'networkType', 'networkWifi', 'internetRedundancy']),
    subgroup('integracoes', 'Integrações e requisitos técnicos', ['integrationRequired', 'integrationSystems', 'technicalNeeds', 'nonDeliveryApi', 'nonDeliveryApiDetails']),
    subgroup('vistoria', 'Equipamentos e vistoria', ['accessDevices', 'inventoryCoverage'],
      'Mapeie os equipamentos existentes e os previstos por unidade. Registre testes preliminares quando houver evidência. Deixe os testes futuros como A testar.')
  ] }
];

const currentKeys = new Set(survey.flatMap(([, fields]) => fields.map(([key]) => key)));
const previousFields = previousSurvey.flatMap(([, fields]) => fields).filter(([key]) => !currentKeys.has(key));
previousFields.push(['previousModules', 'Opções de módulos de versões anteriores', 'text']);
previousFields.push(['taxRegime', 'Regime tributário geral informado na Demo 0.6', 'text']);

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
