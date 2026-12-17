import type { Plano } from '../domain/plano';

/**
 * Plano oficial H1/2027 (revisão de 14/12/2026).
 *
 * Sétima
 * - Meta: R$ 7 mi de receita nova, com no máximo 5% de investimento de aquisição (mídia + custo fixo rateado).
 * - LTV de 12 meses no lugar do ticket médio (reunião de 14/12/2026): o contrato fecha no H1 e o valor do cliente
 *   em 12 meses conta para a meta até dezembro. O faturamento pode vir depois (ex.: fechar em novembro e faturar em 3x).
 * - Indústria automotiva: 10 lançamentos no H1 marcados na planilha "ABM Sétima - Lançamentos H1 2027 por conta"
 *   (8 confirmados em verde, 2 a confirmar em amarelo). Nova Hilux (jan) fica mapeada, mas sem tempo para prospectar e fora da conta. VW Tukan fora (VW já é cliente da base).
 *   LTV de 12 meses de R$ 1,5 mi por montadora (referência do Savio). Conversão alta pelos cases e pela tecnologia.
 * - Bens duráveis e de consumo: linha branca, tecnologia e afins, LTV de 12 meses de R$ 250 mil.
 * - Inbound: reuniões que chegam pelos anúncios e pelo site, LTV de 12 meses de R$ 250 mil.
 * - Mídia paga: R$ 160 mil no semestre, dividida por funil (35% montadoras, 25% bens duráveis, 40% inbound).
 *   Reduzida em 14/12 para deixar folga no teto de 5%.
 * - Reuniões espalhadas de jan a jun, seguindo o cronograma de lançamentos; o que fechar depois de junho entra no começo do H2.
 *
 * 555 Studios: crescer sobre 2026 trabalhando a base de agências e produtoras (sem buscar clientes novos),
 * com foco em conversão. Frente nova da Vivaz em 2027: R$ 5 mil de mídia por mês (em 2026 não houve mídia). Referências de 2026 lidas do Odoo (equipe 555 Studios) em 10/12/2026.
 *
 * Brandspot: meta e investimento no ano (ciclo de venda mais longo e performance menor que a da Sétima).
 * R$ 5 mil de mídia por mês, toda em ABM (educação).
 *
 * Custos fixos: lista da versão anterior (seed v1.2), rateada entre as marcas na proporção da mídia.
 */
export const PLANO_OFICIAL: Plano = {
  setima: {
    meta: 7_000_000,
    tetoInvestPct: 0.05,
    midia: [35_000, 30_000, 30_000, 25_000, 20_000, 20_000],
    distribReunioes: [0.1, 0.2, 0.2, 0.2, 0.15, 0.15],
    frentes: [
      {
        id: 'automotiva',
        nome: 'Indústria automotiva',
        descricao: 'Material de lançamento em CGI para montadoras. Abordagem 3 a 4 meses antes da data.',
        contratos: 4,
        ltv: 1_500_000,
        reuniaoOpp: 0.6,
        oppContrato: 0.5,
        universo: 10,
        pctMidia: 0.35,
      },
      {
        id: 'duraveis',
        nome: 'Bens duráveis e de consumo',
        descricao: 'Linha branca, tecnologia e afins, com o mesmo case de CGI.',
        contratos: 2,
        ltv: 250_000,
        reuniaoOpp: 0.5,
        oppContrato: 0.4,
        universo: null,
        pctMidia: 0.25,
      },
      {
        id: 'inbound',
        nome: 'Inbound',
        descricao: 'Reuniões que chegam pelos anúncios e pelo site.',
        contratos: 2,
        ltv: 250_000,
        reuniaoOpp: 0.45,
        oppContrato: 0.35,
        universo: null,
        pctMidia: 0.4,
      },
    ],
    marcos: [
      'Abordagem das montadoras com lançamento no semestre; primeiras reuniões qualificadas.',
      'Reuniões com os lançamentos de junho (Bayon, Stonic, iCAUR, Leapmotor, Hilux híbrida).',
      'Primeiras oportunidades de lançamento abertas.',
      'Metade das reuniões feitas; propostas dos lançamentos de junho na mesa.',
      'Reuniões com as outras montadoras e com bens duráveis seguem.',
      'Fechamento do semestre; o que vier das reuniões de mai e jun fecha no começo do H2.',
    ],
    lancamentos: [
      { montadora: 'Toyota', modelo: 'Nova Hilux', mesLancamento: 0, mesProspectar: 0, status: 'sem_tempo' },
      { montadora: 'Nissan', modelo: 'X-Trail e-Power', mesLancamento: 1, mesProspectar: 0, status: 'confirmado' },
      { montadora: 'BYD', modelo: 'Dolphin G', mesLancamento: 1, mesProspectar: 0, status: 'confirmado' },
      { montadora: 'Omoda & Jaecoo', modelo: 'Jaecoo 8', mesLancamento: 2, mesProspectar: 0, status: 'confirmado' },
      { montadora: 'Hyundai', modelo: 'Bayon', mesLancamento: 5, mesProspectar: 0, status: 'confirmado' },
      { montadora: 'Kia', modelo: 'Novo Stonic', mesLancamento: 5, mesProspectar: 0, status: 'confirmado' },
      { montadora: 'Omoda & Jaecoo', modelo: 'iCAUR V27', mesLancamento: 5, mesProspectar: 0, status: 'confirmado' },
      { montadora: 'Toyota', modelo: 'Hilux híbrida e elétrica', mesLancamento: 5, mesProspectar: 1, status: 'confirmado' },
      { montadora: 'BYD', modelo: 'Mako (picape híbrida)', mesLancamento: null, mesProspectar: 0, status: 'confirmado' },
      { montadora: 'Leapmotor', modelo: 'B03X / A10', mesLancamento: 5, mesProspectar: 1, status: 'a_confirmar' },
      { montadora: 'GAC', modelo: 'Produção em Catalão e 2 modelos novos', mesLancamento: null, mesProspectar: 1, status: 'a_confirmar' },
    ],
  },
  s555: {
    meta: 720_000,
    propostasMes: 20,
    taxaBase: 0.17,
    taxaGanho: 0.22,
    ticket: 130_000,
    midia: [5_000, 5_000, 5_000, 5_000, 5_000, 5_000],
    marcos: [
      'Régua de follow-up no ar (D+3, D+7, D+15) para toda proposta enviada.',
      'Reativar as agências e produtoras da base que não compraram em 2026.',
      'Metade do semestre: conferir a taxa de ganho contra os 22%.',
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
    descricao: 'Toda a mídia em ABM, com foco em empresas de educação. Meta e investimento no ano.',
    contas: 120,
    contaReuniao: 0.2,
    reuniaoVisita: 0.3,
    visitaContrato: 0.15,
    mensalidade: 40_000,
    prazoMeses: 25,
    midia: Array(12).fill(5_000),
    marcos: [
      'Lista de contas de educação no ar.',
      'Primeiras reuniões feitas.',
      'Convites de visita para as contas com reunião.',
      'Primeiras visitas feitas.',
      'Revisar a oferta com o que saiu das visitas.',
      'Fim do H1: conferir reuniões e visitas contra o plano.',
      'Segunda leva de contas.',
      'Visitas da segunda leva.',
      'Propostas na mesa.',
      'Negociação.',
      'Fechamento.',
      'Contrato do ano.',
    ],
  },
  custosFixos: [
    { bloco: 'Pessoas', item: 'Folha Sétima (parcela dedicada ao marketing)', valorMes: 15_000, observacao: '' },
    { bloco: 'Serviços Vivaz', item: 'Agência de performance (fee Vivaz)', valorMes: 12_000, observacao: 'Estratégia e performance das três marcas.' },
    { bloco: 'Serviços Vivaz', item: 'Outsourcing de vendas (pré-vendas Vivaz)', valorMes: 6_000, observacao: '' },
    { bloco: 'Ferramentas', item: 'Apollo', valorMes: 550, observacao: '' },
    { bloco: 'Ferramentas', item: 'LinkedIn Premium', valorMes: 600, observacao: '' },
    { bloco: 'Ferramentas', item: 'DataCrazy', valorMes: 460, observacao: '' },
    { bloco: 'Ferramentas', item: 'Clay', valorMes: 300, observacao: '' },
    { bloco: 'Ferramentas', item: 'API de LLM', valorMes: 70, observacao: '' },
    { bloco: 'Ferramentas', item: 'Make', valorMes: 60, observacao: '' },
    { bloco: 'Ferramentas', item: 'Salvy', valorMes: 30, observacao: '' },
  ],
};
