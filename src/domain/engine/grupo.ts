import type { Scenario } from '../types';
import type { Results, Segmento } from './results';
import type { computeCustos } from './custos';
import { div, map6, sum } from './util';

export function computeGrupo(
  s: Scenario,
  c: ReturnType<typeof computeCustos>,
  st: Omit<Results['setima'], 'gatilhos'>,
  b: Omit<Results['brandspot'], 'gatilhos'>,
  x: Omit<Results['s555'], 'gatilhos'>,
): Results['grupo'] {
  const base = s.setima.metaBase;
  const plano = st.plano;
  const escala = Math.max(plano + b.valorEsperado, st.metaTotal);
  const seg = (id: string, nome: string, valor: number, extra?: boolean): Segmento => ({
    id, nome, valor, extra, pctPlano: div(valor, plano), frac: div(valor, escala),
  });
  const segmentos: Segmento[] = [
    seg('base', 'Base', base),
    ...st.motores.filter((m) => m.ativo).map((m) => seg(m.id, m.nome, m.valor)),
    seg('inbound', 'Inbound', st.inbound.valor),
    seg('brandspot', 'Brandspot', b.valorEsperado, true),
  ];
  const fixosMes = map6(() => c.fixoMensalTotal);
  const ref = s.referencias.estruturaAtual;
  const atualMedio = (ref.valorMin + ref.valorMax) / 2;
  const planoValor = st.totais.valor + b.valorEsperado;
  return {
    midia: c.midiaTotal,
    fixos: c.fixos,
    invest: c.midiaTotal + c.fixos,
    investMes: map6((m) => c.investMes.setima[m] + c.investMes.brandspot[m] + c.investMes.s555[m]),
    midiaMes: {
      abm: [...s.setima.midia.abm],
      inbound: [...s.setima.midia.inbound],
      brandspot: [...s.brandspot.midia],
      s555: [...s.s555.midia],
      fixos: fixosMes,
    },
    parcelaAprovada: c.parcelaAprovada,
    parcelaCondicionada: c.parcelaCondicionada,
    segmentos,
    base,
    novos: st.totais.valor,
    brandspotExtra: b.valorEsperado,
    s555Valor: x.valor,
    pctBase: div(base, plano),
    pctNovos: div(st.totais.valor, plano),
    escala,
    porquePedirMais: {
      investExtra: c.midiaTotal + c.fixos - ref.investimento,
      valorExtra: planoValor - atualMedio,
      atualMedio,
      planoValor,
    },
  };
}

export const somaSegmentos = (xs: Segmento[]) => sum(xs.map((x) => x.valor));
