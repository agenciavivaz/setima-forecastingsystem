import type { Mes6, MotorAbm, RespostaMidia, Scenario } from '../types';
import type { CalculadoraMeta, MotorResult, Results } from './results';
import { computeInboundCenario, CENARIOS_INBOUND, leadParaContrato, leadsNoMes } from './inbound';
import { acumular, porSemana, SEMANAS, SEMANAS_JAN_ABR } from './semanas';
import { statusDe } from './status';
import { div, map6, noMes, scale6, sum, zeros } from './util';

type Custos = { fixoMensal: { setima: number }; investH1: { setima: number }; investMes: { setima: Mes6 } };

// Sem mídia não há reunião: o lead score só sobe com exposição e engajamento, e só então a conta entra em cadência.
// As reuniões caem (e sobem) na mesma proporção da mídia do motor, como os leads do inbound com a verba.
export const RESPOSTA_MIDIA_PADRAO: RespostaMidia = { piso: 0, elasticidade: 1, saturacao: 2 };

/**
 * Multiplicador da conta → reunião pela mídia ABM do motor. Na referência vale 1;
 * com o padrão (piso 0, elasticidade 1) é proporcional à mídia, até a saturação.
 */
export function efeitoMidia(midia: number, ref: number | undefined, r: RespostaMidia): number {
  if (ref === undefined || ref <= 0) return 1;
  const x = Math.min(Math.max(midia / ref, 0), r.saturacao);
  return r.piso + (1 - r.piso) * Math.pow(x, r.elasticidade);
}

function motorBase(m: MotorAbm, efeito = 1) {
  const reunioes = m.contas * m.contaReuniao * efeito * m.fatorTempo * (m.ativo ? 1 : 0);
  const opps = reunioes * m.reuniaoOpp;
  const contratos = opps * m.oppGanho;
  return { reunioes, opps, contratos, valor: contratos * m.ticket, pipeline: opps * m.ticket };
}

export function computeSetima(s: Scenario, custos: Custos): Omit<Results['setima'], 'gatilhos'> {
  const st = s.setima;
  const midiaAbmH1 = sum(st.midia.abm);
  const midiaInbH1 = sum(st.midia.inbound);

  const cenarios = Object.fromEntries(CENARIOS_INBOUND.map((id) => [id, computeInboundCenario(s, id)])) as Results['setima']['inboundCenarios'];
  const ativo = cenarios[st.inbound.cenarioAtivo];
  const cAtivo = st.inbound.cenarios[st.inbound.cenarioAtivo];

  // Mídia ABM que ainda gera reunião que fecha no H1: os mesmos meses do inbound (jan..mesesQueContam).
  const midiaAbmContam = sum(st.midia.abm.slice(0, st.inbound.mesesQueContam));
  const resposta = st.respostaMidiaAbm ?? RESPOSTA_MIDIA_PADRAO;
  const motoresRaw = st.motores.map((m) => {
    const midiaContam = midiaAbmContam * m.pctMidiaAbm;
    const ef = efeitoMidia(midiaContam, m.midiaRef, resposta);
    return { m, f: motorBase(m, ef), ef, midiaContam };
  });
  const inbF = { reunioes: ativo.reunioes, opps: ativo.opps, contratos: ativo.contratos, valor: ativo.valor, pipeline: ativo.pipeline };

  const reunioesTot = sum(motoresRaw.map((x) => x.f.reunioes)) + inbF.reunioes;
  const oppsTot = sum(motoresRaw.map((x) => x.f.opps)) + inbF.opps;
  const contratosTot = sum(motoresRaw.map((x) => x.f.contratos)) + inbF.contratos;
  const valorTot = sum(motoresRaw.map((x) => x.f.valor)) + inbF.valor;
  const pipelineTot = sum(motoresRaw.map((x) => x.f.pipeline)) + inbF.pipeline;
  const maxValor = Math.max(inbF.valor, ...motoresRaw.map((x) => x.f.valor));
  const fixoSetimaH1 = custos.fixoMensal.setima * 6;

  const comCalendario = (
    f: typeof inbF,
    curvas: { reunioes: Mes6; opps: Mes6; contratos: Mes6 },
    ticket: number,
  ) => ({
    reunioesAcum: scale6(curvas.reunioes, f.reunioes),
    oppsAcum: scale6(curvas.opps, f.opps),
    pipelineAcum: scale6(curvas.opps, f.opps * ticket),
    contratosAcum: scale6(curvas.contratos, f.contratos),
    valorAcum: scale6(curvas.contratos, f.valor),
  });

  const custoMotor = (f: typeof inbF, midia: number) => {
    const fixo = fixoSetimaH1 * div(f.reunioes, reunioesTot);
    const custoTotal = midia + fixo;
    return { midia, fixo, custoTotal, custoPorReuniao: div(custoTotal, f.reunioes), custoPorContrato: div(custoTotal, f.contratos) };
  };

  const motores: MotorResult[] = motoresRaw.map(({ m, f, ef, midiaContam }) => {
    const midia = midiaAbmH1 * m.pctMidiaAbm;
    return {
      id: m.id,
      nome: m.nome,
      tier: m.tier,
      ativo: m.ativo,
      contas: m.contas,
      ticket: m.ticket,
      ...f,
      peso: div(f.valor, maxValor),
      ...comCalendario(f, m.curvas, m.ticket),
      ...custoMotor(f, midia),
      midiaPorConta: div(midia, m.contas),
      efeitoMidia: ef,
      midiaContam,
      midiaRef: m.midiaRef ?? null,
    };
  });

  const inbound: MotorResult = {
    id: 'inbound',
    nome: 'Inbound',
    tier: 'Inbound',
    ativo: true,
    contas: ativo.leads,
    ticket: st.inbound.ticket,
    ...inbF,
    peso: div(inbF.valor, maxValor),
    ...comCalendario(inbF, st.inbound.curvas, st.inbound.ticket),
    ...custoMotor(inbF, midiaInbH1),
    midiaPorConta: cAtivo.cpl,
    efeitoMidia: 1,
    midiaContam: sum(st.midia.inbound.slice(0, st.inbound.mesesQueContam)),
    midiaRef: null,
  };

  const todos = [...motores, inbound];
  const somaSerie = (k: 'reunioesAcum' | 'oppsAcum' | 'pipelineAcum' | 'contratosAcum' | 'valorAcum'): Mes6 =>
    map6((mm) => sum(todos.map((x) => x[k][mm])));

  const reunioesAcum = somaSerie('reunioesAcum');
  const oppsAcum = somaSerie('oppsAcum');
  const pipelineAcum = somaSerie('pipelineAcum');
  const contratosAcum = somaSerie('contratosAcum');
  const novosAcum = somaSerie('valorAcum');
  const baseAcum = scale6(st.curvaBase, st.metaBase);
  const ganhoTotalAcum = map6((mm) => novosAcum[mm] + baseAcum[mm]);

  const contasAbm = sum(st.motores.filter((m) => m.ativo && !m.subconjuntoDe).map((m) => m.contas));
  const contasNovasNoMes = map6((mm) =>
    sum(st.motores.filter((m) => m.ativo && !m.subconjuntoDe && m.mesAtivacao === mm + 1).map((m) => m.contas)),
  );

  const reunioesNoMes = noMes(reunioesAcum);
  const oppsNoMes = noMes(oppsAcum);
  const contratosNoMes = noMes(contratosAcum);
  const rSem = porSemana(reunioesNoMes);
  const oSem = porSemana(oppsNoMes);
  const cSem = porSemana(contasNovasNoMes);
  const rSemAcum = acumular(rSem);
  const semanas = SEMANAS.map((w, i) => ({ ...w, reunioes: rSem[i], opps: oSem[i], contasNovas: cSem[i], reunioesAcum: rSemAcum[i] }));

  const midiaTotal = map6((mm) => st.midia.abm[mm] + st.midia.inbound[mm]);
  const fixoMes = map6(() => custos.fixoMensal.setima);
  const invest = custos.investH1.setima;
  const teto = st.tetoInvestPct * st.metaNovos;
  const metaTotal = st.metaBase + st.metaNovos;
  const plano = st.metaBase + valorTot;
  const pctMeta = div(plano, metaTotal);

  const ref = s.referencias.ano2026;

  // Calculadora de meta: o que seria preciso para a meta de novos com as taxas atuais.
  const fator = div(st.metaNovos, valorTot);
  const gap = st.metaNovos - valorTot;
  const lpc = leadParaContrato(cAtivo);
  const contratosGap = div(Math.max(gap, 0), st.inbound.ticket);
  const leadsGap = div(contratosGap, lpc);
  const verbaGap = leadsGap * cAtivo.cpl;
  const midiaSetima = midiaAbmH1 + midiaInbH1;
  const calculadora: CalculadoraMeta = {
    metaNovos: st.metaNovos,
    planoNovos: valorTot,
    gap,
    status: statusDe(div(valorTot, st.metaNovos), st.faixaAtencao),
    fator,
    ticketMedio: div(valorTot, contratosTot),
    necessario: {
      contratos: contratosTot * fator,
      opps: oppsTot * fator,
      reunioes: reunioesTot * fator,
      leads: ativo.leads * fator,
      contasAbm: contasAbm * fator,
      midia: midiaSetima * fator,
      invest: midiaSetima * fator + fixoSetimaH1,
    },
    viaInbound: {
      contratos: contratosGap,
      leads: leadsGap,
      verba: verbaGap,
      investTotal: invest + verbaGap,
      investSobreMeta: div(invest + verbaGap, st.metaNovos),
      cabeNoTeto: invest + verbaGap <= teto + 1e-6,
    },
  };

  return {
    motores,
    inbound,
    inboundCenarios: cenarios,
    inboundAtivo: st.inbound.cenarioAtivo,
    ...(() => {
      const l = leadsNoMes(s);
      return { leadsNoMes: l.leads, leadsContam: l.contam };
    })(),
    totais: {
      reunioes: reunioesTot,
      opps: oppsTot,
      contratos: contratosTot,
      valor: valorTot,
      pipeline: pipelineTot,
      contasAbm,
      ticketMedio: div(valorTot, contratosTot),
      difMeta: valorTot - st.metaNovos,
    },
    metaTotal,
    plano,
    pctMeta,
    status: statusDe(pctMeta, st.faixaAtencao),
    contasNovasNoMes,
    reunioesAcum,
    oppsAcum,
    pipelineAcum,
    contratosAcum,
    novosAcum,
    baseAcum,
    ganhoTotalAcum,
    reunioesNoMes,
    oppsNoMes,
    contratosNoMes,
    reunioesPorSemana: reunioesTot / SEMANAS_JAN_ABR,
    semanas,
    midia: {
      abm: [...st.midia.abm] as Mes6,
      inbound: [...st.midia.inbound] as Mes6,
      total: midiaTotal,
      pctAbm: map6((mm) => div(st.midia.abm[mm], midiaTotal[mm])),
      fixo: fixoMes,
      invest: custos.investMes.setima,
    },
    midiaH1: {
      abm: midiaAbmH1,
      inbound: midiaInbH1,
      total: midiaAbmH1 + midiaInbH1,
      fixo: fixoSetimaH1,
      pctAbm: div(midiaAbmH1, midiaAbmH1 + midiaInbH1),
    },
    invest,
    custoPorReuniao: div(invest, reunioesTot),
    custoPorOpp: div(invest, oppsTot),
    custoPorContrato: div(invest, contratosTot),
    investSobreValor: div(invest, valorTot),
    investSobreMeta: div(invest, st.metaNovos),
    roi: div(valorTot, invest),
    teto,
    folgaTeto: teto - invest,
    calculadora,
    ref2026: {
      investimento: ref.investimento,
      custoPorReuniao: div(ref.investimento, ref.reunioes),
      custoPorOpp: div(ref.investimento, ref.oportunidades),
      custoPorContrato: div(ref.investimento, ref.contratos),
      investSobreValor: div(ref.investimento, ref.valor),
    },
  };
}

export { zeros };
