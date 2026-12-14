import type { InboundCenarioId, Mes6, Scenario } from '../types';
import type { InboundCenarioResult } from './results';
import { map6, sum } from './util';

export const CENARIOS_INBOUND: InboundCenarioId[] = ['piso', 'meio', 'plano'];

/** Verba que gera leads que ainda fecham no H1 (jan..mesesQueContam). */
export function verbaQueConta(s: Scenario): number {
  return sum(s.setima.midia.inbound.slice(0, s.setima.inbound.mesesQueContam));
}

export function computeInboundCenario(s: Scenario, id: InboundCenarioId): InboundCenarioResult {
  const inb = s.setima.inbound;
  const c = inb.cenarios[id];
  const verba = verbaQueConta(s);
  const leads = c.cpl > 0 ? verba / c.cpl : 0;
  const mql = leads * c.leadMql;
  const reunioes = mql * c.mqlReuniao;
  const opps = reunioes * c.reuniaoOpp;
  const contratos = opps * c.oppGanho;
  return {
    id,
    nome: c.nome,
    verba,
    cpl: c.cpl,
    leads,
    mql,
    leadReuniao: c.leadMql * c.mqlReuniao,
    reunioes,
    opps,
    contratos,
    valor: contratos * inb.ticket,
    pipeline: opps * inb.ticket,
  };
}

export function leadsNoMes(s: Scenario): { leads: Mes6; contam: boolean[] } {
  const inb = s.setima.inbound;
  const cpl = inb.cenarios[inb.cenarioAtivo].cpl;
  return {
    leads: map6((m) => (cpl > 0 ? s.setima.midia.inbound[m] / cpl : 0)),
    contam: [0, 1, 2, 3, 4, 5].map((m) => m < inb.mesesQueContam),
  };
}

/** Taxa lead → reunião do cenário (para a calculadora de meta). */
export function leadParaContrato(c: { leadMql: number; mqlReuniao: number; reuniaoOpp: number; oppGanho: number }) {
  return c.leadMql * c.mqlReuniao * c.reuniaoOpp * c.oppGanho;
}
