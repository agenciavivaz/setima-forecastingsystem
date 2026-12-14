import type { Scenario } from '../types';
import type { Results } from './results';
import { computeBrandspot } from './brandspot';
import { computeCustos } from './custos';
import { resolveGatilhos } from './gatilhos';
import { computeGrupo } from './grupo';
import { computeS555 } from './s555';
import { aplicarSensibilidade, SENSIBILIDADES, type SensibilidadeId } from './sensibilidade';
import { computeSetima } from './setima';

export type { Results } from './results';
export * from './results';
export { SENSIBILIDADES, aplicarSensibilidade, type SensibilidadeId } from './sensibilidade';
export { MESES, MESES_LONGOS } from './util';
export { SEMANAS, SEMANAS_POR_MES, semanaAtual } from './semanas';

/** Único ponto de cálculo: todos os números da tela saem daqui (PRD §6). */
export function compute(s: Scenario): Results {
  const custos = computeCustos(s);
  const setima = computeSetima(s, custos);
  const brandspot = computeBrandspot(s, custos);
  const s555 = computeS555(s, custos);
  const parcial = { setima, brandspot, s555 };
  return {
    setima: { ...setima, gatilhos: resolveGatilhos(s.setima.gatilhos, s, parcial) },
    brandspot: { ...brandspot, gatilhos: resolveGatilhos(s.brandspot.gatilhos, s, parcial) },
    s555: { ...s555, gatilhos: resolveGatilhos(s.s555.gatilhos, s, parcial) },
    custos: {
      fixoMensalTotal: custos.fixoMensalTotal,
      fixoMensal: custos.fixoMensal,
      aPreencher: custos.aPreencher,
      pesosValidos: custos.pesosValidos,
      investMes: custos.investMes,
      investH1: custos.investH1,
    },
    grupo: computeGrupo(s, custos, setima, brandspot, s555),
  };
}

/** Efeito de cada interruptor de sensibilidade, isolado, no valor de contratos novos. */
export function efeitoSensibilidades(s: Scenario): { id: SensibilidadeId; nome: string; valor: number; delta: number }[] {
  const base = compute(s).setima.totais.valor;
  return SENSIBILIDADES.map((d) => {
    const v = compute(aplicarSensibilidade(s, [d.id])).setima.totais.valor;
    return { id: d.id, nome: d.nome, valor: v, delta: v - base };
  });
}
