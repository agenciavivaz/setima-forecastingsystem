import type { Mes6, Scenario } from '../types';
import type { Results } from './results';
import { acumular, porSemana, SEMANAS } from './semanas';
import { statusDe } from './status';
import { div, map6, noMes, scale6, sum } from './util';

export function computeS555(
  s: Scenario,
  custos: { fixoMensal: { s555: number }; investMes: { s555: Mes6 }; investH1: { s555: number } },
): Omit<Results['s555'], 'gatilhos'> {
  const x = s.s555;
  const propostas = x.propostasMes * 6;
  const contratos = propostas * x.taxaGanhoMeta;
  const valor = contratos * x.ticket;
  const pctMeta = div(valor, x.meta);
  const propostasAcum = scale6(x.curvas.propostas, propostas);
  const contratosAcum = scale6(x.curvas.contratos, contratos);
  const propostasNoMes = noMes(propostasAcum);
  const contratosNoMes = noMes(contratosAcum);
  const ps = porSemana(propostasNoMes);
  const cs = porSemana(contratosNoMes);
  const pa = acumular(ps);
  const invest = custos.investH1.s555;
  return {
    propostas,
    contratos,
    valor,
    propostasParaMeta: div(div(x.meta, x.ticket), x.taxaGanhoMeta),
    pctMeta,
    status: statusDe(pctMeta, s.setima.faixaAtencao),
    invest,
    custoPorContrato: div(invest, contratos),
    propostasAcum,
    contratosAcum,
    valorAcum: scale6(x.curvas.contratos, valor),
    propostasNoMes,
    contratosNoMes,
    semanas: SEMANAS.map((w, i) => ({ ...w, propostas: ps[i], contratos: cs[i], propostasAcum: pa[i] })),
    midia: [...x.midia] as Mes6,
    midiaADefinir: sum(x.midia) === 0,
    perdasMeta: x.perdasSemRetorno / 2,
    midiaH1: sum(x.midia),
    fixoH1: custos.fixoMensal.s555 * 6,
    propostasParaMetaMes: div(div(x.meta, x.ticket), x.taxaGanhoMeta) / 6,
    fixo: map6(() => custos.fixoMensal.s555),
    investMes: custos.investMes.s555,
  };
}
