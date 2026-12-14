import type { Mes6, Scenario } from '../types';
import type { Results } from './results';
import { acumular, porSemana, SEMANAS } from './semanas';
import { statusDe } from './status';
import { div, map6, noMes, scale6, sum } from './util';

export function computeBrandspot(
  s: Scenario,
  custos: { fixoMensal: { brandspot: number }; investMes: { brandspot: Mes6 }; investH1: { brandspot: number } },
): Omit<Results['brandspot'], 'gatilhos'> {
  const b = s.brandspot;
  const reunioes = b.contas * b.contaReuniao;
  const visitas = reunioes * b.reuniaoVisita;
  const contratos = visitas * b.visitaContrato;
  const valorContrato = b.mensalidade * b.prazoMeses;
  const pctMeta = div(contratos, b.metaContratos);
  const reunioesAcum = scale6(b.curvas.reunioes, reunioes);
  const visitasAcum = scale6(b.curvas.visitas, visitas);
  const reunioesNoMes = noMes(reunioesAcum);
  const visitasNoMes = noMes(visitasAcum);
  const rs = porSemana(reunioesNoMes);
  const vs = porSemana(visitasNoMes);
  const ra = acumular(rs);
  const invest = custos.investH1.brandspot;
  return {
    contas: b.contas,
    reunioes,
    visitas,
    contratos,
    valorContrato,
    valorEsperado: contratos * valorContrato,
    pctMeta,
    status: statusDe(pctMeta, s.setima.faixaAtencao),
    invest,
    custoPorReuniao: div(invest, reunioes),
    contasAcum: scale6(b.curvas.contas, b.contas),
    reunioesAcum,
    visitasAcum,
    contratosAcum: scale6(b.curvas.contratos, contratos),
    reunioesNoMes,
    visitasNoMes,
    semanas: SEMANAS.map((w, i) => ({ ...w, reunioes: rs[i], visitas: vs[i], reunioesAcum: ra[i] })),
    midia: [...b.midia] as Mes6,
    midiaH1: sum(b.midia),
    fixo: map6(() => custos.fixoMensal.brandspot),
    investMes: custos.investMes.brandspot,
  };
}

export const somaMidia = (m: Mes6) => sum(m);
