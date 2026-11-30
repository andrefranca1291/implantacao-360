'use strict';

// id, pergunta, tipo de resposta e opções (quando aplicável).
const survey = [
  ['Contexto e escopo', [
    ['project', 'Nome do projeto fictício', 'text'],
    ['company', 'Organização fictícia e segmento', 'text'],
    ['units', 'Unidades, localidades e volume de usuários', 'textarea'],
    ['owner', 'Patrocinador, coordenador e áreas envolvidas', 'textarea'],
    ['date', 'Data-alvo de entrada em operação', 'date'],
    ['phase', 'Fase atual', 'select', ['Descoberta', 'Configuração', 'Homologação', 'Entrada em operação', 'Estabilização']],
    ['goals', 'Objetivos, indicadores de sucesso e critérios de aceite', 'textarea'],
    ['scope', 'Escopo, exclusões, restrições e dependências', 'textarea'],
    ['modules', 'Módulos previstos', 'check', ['Compras', 'Estoque', 'Vendas', 'Financeiro', 'Fiscal', 'Produção', 'Serviços', 'RH', 'Outro', 'A definir']]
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

const feedbackFields = [
  ['coordinator', 'Identificação fictícia do coordenador', 'text'],
  ['rating', 'Nota geral', 'radio', ['1 — Muito ruim', '2 — Ruim', '3 — Regular', '4 — Boa', '5 — Excelente']],
  ['clarity', 'Clareza do questionário', 'select', ['Clara', 'Parcialmente clara', 'Pouco clara']],
  ['coverage', 'Aderência à rotina de implantação', 'select', ['Atende', 'Atende em parte', 'Precisa de revisão']],
  ['comments', 'Sugestões, dificuldades e perguntas faltantes', 'textarea']
];

const trackingFields = [
  ['title', 'Título', 'text'],
  ['priority', 'Prioridade', 'select', ['Baixa', 'Média', 'Alta', 'Crítica']],
  ['owner', 'Responsável fictício', 'text'],
  ['due', 'Prazo', 'date'],
  ['status', 'Situação', 'select', ['Aberto', 'Em andamento', 'Concluído']],
  ['description', 'Descrição e impacto', 'textarea'],
  ['action', 'Ação prevista ou mitigação', 'textarea']
];
