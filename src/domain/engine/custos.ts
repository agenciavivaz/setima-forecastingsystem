import type { MarcaId, Mes6, Scenario } from '../types';
import { map6, sum } from './util';

export const MARCAS: MarcaId[] = ['setima', 'brandspot', 's555'];

export function midiaMarca(s: Scenario): Record<MarcaId, Mes6> {
  return {
    setima: map6((m) => s.setima.midia.abm[m] + s.setima.midia.inbound[m]),
    brandspot: map6((m) => s.brandspot.midia[m]),
    s555: map6((m) => s.s555.midia[m]),
  };
}

export function pesosValidos(s: Scenario): boolean {
  const p = s.custosFixos.pesos;
  return Math.abs(p.setima + p.brandspot + p.s555 - 1) < 0.001;
}

export function computeCustos(s: Scenario) {
  const fixoMensalTotal = sum(s.custosFixos.itens.map((i) => i.valorMes ?? 0));
  const aPreencher = s.custosFixos.itens.filter((i) => i.valorMes === null).length;
  const usarPesos = s.custosFixos.metodoRateio === 'pesos';
  const fixoMensal = Object.fromEntries(
    MARCAS.map((mk) => [mk, usarPesos ? fixoMensalTotal * s.custosFixos.pesos[mk] : fixoMensalTotal / 3]),
  ) as Record<MarcaId, number>;
  const midia = midiaMarca(s);
  const investMes = Object.fromEntries(
    MARCAS.map((mk) => [mk, map6((m) => midia[mk][m] + fixoMensal[mk])]),
  ) as Record<MarcaId, Mes6>;
  const investH1 = Object.fromEntries(MARCAS.map((mk) => [mk, sum(investMes[mk])])) as Record<MarcaId, number>;

  const midiaTotal = sum(MARCAS.map((mk) => sum(midia[mk])));
  const fixos = 6 * fixoMensalTotal;
  const parcelaAprovada = sum(MARCAS.map((mk) => midia[mk][0] + midia[mk][1] + midia[mk][2])) + fixos;
  const parcelaCondicionada = sum(MARCAS.map((mk) => midia[mk][3] + midia[mk][4] + midia[mk][5]));

  return {
    fixoMensalTotal,
    fixoMensal,
    aPreencher,
    pesosValidos: pesosValidos(s),
    midia,
    investMes,
    investH1,
    midiaTotal,
    fixos,
    parcelaAprovada,
    parcelaCondicionada,
  };
}
