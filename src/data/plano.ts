import type { Plano } from '../domain/plano';

/**
 * Plano oficial H1/2027 (revisão de 14/12/2026).
 *
 * Sétima
 * - Meta: R$ 7 mi de receita nova, com no máximo 5% de investimento de aquisição (mídia + custo fixo rateado).
 * - Indústria automotiva: 10 lançamentos com mês estimado no H1 (planilha "ABM Sétima - Lançamentos H1 2027 por conta").
 *   Ticket de R$ 1,5 mi por material de lançamento em CGI (referência do Savio). Conversão alta pelos cases e pela tecnologia.
 * - Bens duráveis e de consumo: linha branca, tecnologia e afins, contratos de R$ 200 a 300 mil.
 * - Inbound: contratos de ticket médio vindos do funil da Vivaz.
 * - Mídia: cerca de R$ 50 mil por mês e R$ 240 mil no semestre, 60% ABM e 40% inbound.
 *
 * 555 Studios: crescer sobre 2026 trabalhando a base de agências e produtoras (sem buscar clientes novos),
 * com foco em conversão. R$ 6 mil de mídia no semestre. Referências de 2026 lidas do Odoo (equipe 555 Studios) em 10/12/2026.
 *
 * Brandspot: premissas da versão anterior do painel (seed v1.2).
 *
 * Custos fixos: lista da versão anterior (seed v1.2), rateada entre as marcas na proporção da mídia.
 */
export const PLANO_OFICIAL: Plano = {
  setima: {
    meta: 7_000_000,
    tetoInvestPct: 0.05,
    mesesProspeccao: 4,
    reunioesPlanoAnterior: 140,
    pctAbm: 0.6,
    midia: [50_000, 50_000, 50_000, 40_000, 30_000, 20_000],
    frentes: [
      {
        id: 'automotiva',
        nome: 'Indústria automotiva',
        descricao: 'Material de lançamento em CGI para montadoras. Abordagem 3 a 4 meses antes da data.',
        contratos: 4,
        ticket: 1_500_000,
        reuniaoOpp: 0.6,
        oppContrato: 0.5,
        universo: 10,
      },
      {
        id: 'duraveis',
        nome: 'Bens duráveis e de consumo',
        descricao: 'Linha branca, tecnologia e afins, com o mesmo case de CGI. Ticket médio.',
        contratos: 2,
        ticket: 250_000,
        reuniaoOpp: 0.5,
        oppContrato: 0.4,
        universo: null,
      },
      {
        id: 'inbound',
        nome: 'Inbound',
        descricao: 'Reuniões que chegam pelo funil da Vivaz.',
        contratos: 2,
        ticket: 250_000,
        reuniaoOpp: 0.45,
        oppContrato: 0.35,
        universo: null,
      },
    ],
    marcos: [
      'Lista de lançamentos priorizada e primeiras reuniões com as montadoras de lançamento no 1º tri.',
      'Metade das reuniões feitas e as primeiras oportunidades abertas.',
      'Último mês para abrir oportunidade de lançamento do semestre.',
      'Fim da prospecção: todas as reuniões feitas e as propostas na mesa.',
      'Fechamento: revisão semanal de cada negócio aberto.',
      'Meta do semestre.',
    ],
  },
  s555: {
    meta: 2_800_000,
    propostasMes: 18,
    taxaGanho: 0.2,
    ticket: 130_000,
    midia: [1_000, 1_000, 1_000, 1_000, 1_000, 1_000],
    marcos: [
      'Régua de follow-up no ar (D+3, D+7, D+15) para toda proposta enviada.',
      'Reativar as agências e produtoras da base que não compraram em 2026.',
      'Metade do semestre: conferir a taxa de ganho contra os 20%.',
      'Rever as perdas por concorrência e por produção tradicional.',
      'Fechamento das propostas abertas.',
      'Meta do semestre.',
    ],
    ref2026: {
      receitaAno: 3_601_976,
      receitaH1: 2_581_482,
      propostas: 201,
      ganhos: 28,
      taxaGanho: 0.17,
      ticket: 128_642,
    },
  },
  brandspot: {
    contas: 80,
    contaReuniao: 0.25,
    reuniaoVisita: 0.3,
    visitaContrato: 0.17,
    mensalidade: 40_000,
    prazoMeses: 25,
    midia: [4_000, 4_000, 4_000, 4_000, 4_000, 4_000],
    marcos: [
      'Lista de contas no ar.',
      'Primeiras reuniões feitas.',
      'Convites de visita para as contas com reunião.',
      'Visitas feitas.',
      'Proposta na mesa.',
      'Contrato do semestre.',
    ],
  },
  custosFixos: [
    { bloco: 'Pessoas', item: 'Folha Sétima (parcela dedicada ao marketing)', valorMes: null, observacao: 'A preencher.' },
    { bloco: 'Serviços Vivaz', item: 'Agência de performance (fee Vivaz)', valorMes: 12_000, observacao: 'Estratégia e performance das três marcas.' },
    { bloco: 'Serviços Vivaz', item: 'Outsourcing de vendas (pré-vendas Vivaz)', valorMes: 6_000, observacao: '' },
    { bloco: 'Ferramentas', item: 'Apollo', valorMes: 550, observacao: '' },
    { bloco: 'Ferramentas', item: 'LinkedIn Premium', valorMes: 600, observacao: '' },
    { bloco: 'Ferramentas', item: 'DataCrazy', valorMes: 460, observacao: '' },
    { bloco: 'Ferramentas', item: 'Clay', valorMes: 300, observacao: '' },
    { bloco: 'Ferramentas', item: 'API de LLM', valorMes: 70, observacao: '' },
    { bloco: 'Ferramentas', item: 'Make', valorMes: 60, observacao: '' },
    { bloco: 'Ferramentas', item: 'Salvy', valorMes: 30, observacao: '' },
    { bloco: 'Ferramentas', item: 'Odoo (CRM)', valorMes: null, observacao: 'A preencher.' },
  ],
};
