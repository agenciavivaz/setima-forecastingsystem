import type { Plano } from '../domain/plano';

/**
 * Plano oficial H1/2027 (racional de 14/12/2026).
 * - Meta: R$ 7 mi de receita nova da Sétima.
 * - Lançamentos: 10 lançamentos de montadoras com mês estimado no H1 (planilha "ABM Sétima - Lançamentos H1 2027 por conta").
 *   Ticket de R$ 1,5 mi por material de lançamento em CGI (referência trazida pelo Savio). Conversão alta pelos cases e pela tecnologia.
 * - Linha branca: contratos de R$ 200 a 300 mil.
 * - Inbound: contratos de ticket médio vindos do funil da Vivaz.
 */
export const PLANO_OFICIAL: Plano = {
  meta: 7_000_000,
  mesesProspeccao: 4,
  reunioesPlanoAnterior: 140,
  frentes: [
    {
      id: 'lancamentos',
      nome: 'Lançamentos de montadoras',
      descricao: 'Material de lançamento em CGI. Abordagem 3 a 4 meses antes da data.',
      contratos: 4,
      ticket: 1_500_000,
      reuniaoOpp: 0.6,
      oppContrato: 0.5,
      universo: 10,
    },
    {
      id: 'linhaBranca',
      nome: 'Linha branca',
      descricao: 'Eletrodomésticos com o mesmo case de CGI. Ticket médio.',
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
};
