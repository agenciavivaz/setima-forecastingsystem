// Plano H1/2027 do grupo: Sétima, 555 Studios e Brandspot.
// Funções puras: plano → resultado. Os componentes só leem o resultado.

export const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun'] as const;
export const N_MESES = MESES.length;
/** Meses do ano (horizonte da Brandspot). */
export const MESES_ANO = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'] as const;

// ---------- tipos ----------

export type FrenteId = 'automotiva' | 'duraveis' | 'inbound';
export type MarcaId = 'setima' | 's555' | 'brandspot';

export interface Frente {
  id: FrenteId;
  nome: string;
  descricao: string;
  /** Contratos que a frente precisa fechar no semestre. */
  contratos: number;
  /**
   * LTV de 12 meses por cliente (R$): tudo o que o cliente compra nos 12 meses a partir do fechamento.
   * O contrato fecha no H1 e o LTV conta para a meta até dezembro; o faturamento pode vir depois.
   */
  ltv: number;
  /** Reunião → oportunidade (0 a 1). */
  reuniaoOpp: number;
  /** Oportunidade → contrato (0 a 1). */
  oppContrato: number;
  /** Universo de alvos mapeados (ex.: lançamentos com data no H1). Null quando não se aplica. */
  universo: number | null;
  /** Parte da mídia da Sétima que vai para a frente. Normalizada no cálculo. */
  pctMidia: number;
}

export interface Setima {
  /** Meta de receita nova (R$), medida pelo LTV de 12 meses dos clientes fechados no H1. */
  meta: number;
  /** Teto do investimento de aquisição (mídia + custo fixo rateado) sobre a receita. */
  tetoInvestPct: number;
  /** Peso de cada mês nas reuniões (jan a jun). Normalizado no cálculo. */
  distribReunioes: number[];
  /** Mídia paga por mês (R$), jan a jun. */
  midia: number[];
  frentes: Frente[];
  /** O que precisa ter acontecido no fim de cada mês. */
  marcos: string[];
  /** Cronograma de lançamentos (planilha "ABM Sétima - Lançamentos H1 2027 por conta"). Só leitura. */
  lancamentos: Lancamento[];
}

export type StatusLancamento = 'confirmado' | 'a_confirmar' | 'sem_tempo';

export interface Lancamento {
  montadora: string;
  modelo: string;
  /** Mês estimado do lançamento (0 = jan). null = no H1, mês a confirmar. */
  mesLancamento: number | null;
  /** Verde na planilha = confirmado; amarelo = a confirmar; janeiro = mapeado, mas sem tempo para prospectar. */
  status: StatusLancamento;
  /** Mês para começar a prospectar (0 = jan). */
  mesProspectar: number;
}

export interface S555 {
  /** Meta de receita adicional no H1 (o que a aquisição gera além da base de 2026). */
  meta: number;
  /** Propostas por mês para a base de agências e produtoras. */
  propostasMes: number;
  /** Proposta → ganho de 2026, sem a ação. */
  taxaBase: number;
  /** Proposta → ganho com ABM e cadência de follow-up. */
  taxaGanho: number;
  ticket: number;
  midia: number[];
  marcos: string[];
  /** Referências de 2026 (Odoo, até 10/12/2026). Só leitura. */
  ref2026: { receitaAno: number; receitaH1: number; propostas: number; ganhos: number; taxaGanho: number; ticket: number };
}

/** Brandspot: meta e investimento no ano (jan a dez), por ter ciclo de venda mais longo. */
export interface Brandspot {
  descricao: string;
  /** Contas trabalhadas no ano. */
  contas: number;
  contaReuniao: number;
  reuniaoVisita: number;
  visitaContrato: number;
  /** Mensalidade do contrato (R$). */
  mensalidade: number;
  /** Prazo do contrato em meses. */
  prazoMeses: number;
  /** Mídia por mês (R$), jan a dez. */
  midia: number[];
  /** Marcos de jan a dez. */
  marcos: string[];
}

export interface CustoFixo {
  bloco: string;
  item: string;
  /** R$ por mês. Null = a preencher. */
  valorMes: number | null;
  observacao: string;
}

export interface Plano {
  setima: Setima;
  s555: S555;
  brandspot: Brandspot;
  custosFixos: CustoFixo[];
}

// ---------- resultados ----------

export interface ResultadoFrente {
  id: FrenteId;
  receita: number;
  contratos: number;
  opps: number;
  reunioes: number;
  /** Reuniões para cada contrato (1 / conversão total). */
  reunioesPorContrato: number;
  conversao: number;
  pctMeta: number;
  pctUniverso: number | null;
  /** Mídia da frente no semestre e a parte dela na mídia da Sétima. */
  midia: number;
  pctMidia: number;
  /** Mídia ÷ reuniões. */
  midiaPorReuniao: number;
  /** Parte do investimento de aquisição da Sétima atribuída à frente (pela mídia). */
  invest: number;
  custoReuniao: number;
  custoOpp: number;
  custoContrato: number;
}

export interface Investimento {
  midia: number;
  /** Parte dos custos fixos do semestre que cabe à marca (proporcional à mídia). */
  fixoRateado: number;
  /** Peso da marca no rateio. */
  peso: number;
  total: number;
  /** Total ÷ receita projetada. */
  pctReceita: number;
}

export interface MesSetima {
  mes: string;
  /** Mídia da Sétima no mês. */
  midia: number;
  /** Mídia de cada frente no mês, na ordem das frentes. */
  midiaFrentes: number[];
  /** Reuniões feitas no mês. */
  reunioesMes: number;
  reunioesAcum: number;
  oppsAcum: number;
  contratosAcum: number;
  receitaAcum: number;
  marco: string;
}

export interface ResultadoSetima {
  frentes: ResultadoFrente[];
  receita: number;
  contratos: number;
  opps: number;
  reunioes: number;
  /** Média de reuniões por mês e o mês de pico. */
  reunioesMedia: number;
  picoReunioes: number;
  mesPico: string;
  pctMeta: number;
  falta: number;
  /** Soma das partes de mídia digitadas (deveria ser 100%). */
  somaPctMidia: number;
  invest: Investimento;
  /** Teto em reais (teto % × receita projetada) e a folga até ele (negativa quando passa). */
  tetoValor: number;
  folga: number;
  dentroDoTeto: boolean;
  custoReuniao: number;
  custoOpp: number;
  custoContrato: number;
  /** Contratos e receita que, pelo ritmo das reuniões, fecham depois de junho. */
  contratosDepois: number;
  receitaDepois: number;
  meses: MesSetima[];
}

export interface MesSimples {
  mes: string;
  midia: number;
  /** Primeira etapa do funil, acumulada (propostas no 555, reuniões na Brandspot). */
  etapaAcum: number;
  contratosAcum: number;
  receitaAcum: number;
  marco: string;
}

export interface Resultado555 {
  meta: number;
  propostas: number;
  /** Contratos a mais, vindos do ganho de conversão. */
  contratos: number;
  /** Receita adicional (o que a aquisição gera além da base). */
  receita: number;
  /** Receita que a base já traria com a taxa de 2026. Fica fora da meta. */
  receitaBase: number;
  pctMeta: number;
  falta: number;
  invest: Investimento;
  meses: MesSimples[];
}

export interface ResultadoBrandspot {
  reunioes: number;
  visitas: number;
  contratos: number;
  /** Valor de um contrato (mensalidade × prazo). */
  valorContrato: number;
  receita: number;
  /** Investimento no ano: mídia de 12 meses + custo fixo rateado do H1 vezes 2. */
  invest: Investimento;
  /** Só o H1, para o rateio dos custos fixos do semestre. */
  investH1: Investimento;
  custoReuniao: number;
  custoContrato: number;
  meses: MesSimples[];
}

export interface Resultado {
  setima: ResultadoSetima;
  s555: Resultado555;
  brandspot: ResultadoBrandspot;
  fixoMes: number;
  fixoSemestre: number;
  /** Itens sem valor (contam como zero). */
  fixoAPreencher: number;
  midiaTotal: number;
  investTotal: number;
  receitaTotal: number;
}

// ---------- cálculo ----------

const soma = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
/** Arredonda para cima, tolerando ruído de ponto flutuante (2 ÷ 0,5 = 4, não 5). */
const teto = (v: number) => Math.max(0, Math.ceil(v - 1e-9));
const div = (a: number, b: number) => (b > 0 ? a / b : 0);

export function calcularFrente(f: Frente, meta: number): ResultadoFrente {
  const contratos = Math.max(0, Math.round(f.contratos));
  const opps = f.oppContrato > 0 ? teto(contratos / f.oppContrato) : 0;
  const reunioes = f.reuniaoOpp > 0 ? teto(opps / f.reuniaoOpp) : 0;
  const conversao = f.reuniaoOpp * f.oppContrato;
  const receita = contratos * f.ltv;
  return {
    id: f.id,
    receita,
    contratos,
    opps,
    reunioes,
    reunioesPorContrato: div(1, conversao),
    conversao,
    pctMeta: div(receita, meta),
    pctUniverso: f.universo ? contratos / f.universo : null,
    invest: 0,
    custoReuniao: 0,
    custoOpp: 0,
    custoContrato: 0,
    midia: 0,
    pctMidia: 0,
    midiaPorReuniao: 0,
  };
}

function investimento(midia: number, midiaTotal: number, fixoSemestre: number, receita: number): Investimento {
  const peso = div(midia, midiaTotal);
  const fixoRateado = fixoSemestre * peso;
  const total = midia + fixoRateado;
  return { midia, fixoRateado, peso, total, pctReceita: div(total, receita) };
}

/**
 * Curvas acumuladas da Sétima (fração do total no fim de cada mês, jan a jun):
 * reuniões seguem os pesos de cada mês; a oportunidade vem um mês depois da reunião
 * e o contrato dois meses depois. O que passa de junho fecha no começo do H2.
 */
export function curvasSetima(pesos: number[]) {
  const total = soma(pesos.map((p) => Math.max(0, p)));
  const w = MESES.map((_, m) => (total > 0 ? Math.max(0, pesos[m] ?? 0) / total : 1 / N_MESES));
  const acum = w.map((_, m) => soma(w.slice(0, m + 1)));
  const em = (m: number) => (m < 0 ? 0 : acum[m]);
  return MESES.map((_, m) => ({ peso: w[m], reunioes: acum[m], opps: em(m - 1), contratos: em(m - 2) }));
}

function calcularSetima(s: Setima, midiaTotal: number, fixoSemestre: number): ResultadoSetima {
  const midiaMes = MESES.map((_, m) => s.midia[m] ?? 0);
  const base = s.frentes.map((f) => calcularFrente(f, s.meta));
  const receita = soma(base.map((f) => f.receita));
  const reunioes = soma(base.map((f) => f.reunioes));
  const opps = soma(base.map((f) => f.opps));
  const contratos = soma(base.map((f) => f.contratos));
  const midia = soma(midiaMes);
  const invest = investimento(midia, midiaTotal, fixoSemestre, receita);
  // Cada frente recebe a sua parte da mídia; o custo fixo rateado segue a mesma divisão.
  const somaPctMidia = soma(s.frentes.map((f) => Math.max(0, f.pctMidia)));
  const peso = s.frentes.map((f) => (somaPctMidia > 0 ? Math.max(0, f.pctMidia) / somaPctMidia : 1 / s.frentes.length));
  const frentes = base.map((f, i) => {
    const inv = invest.total * peso[i];
    const midiaF = midia * peso[i];
    return {
      ...f,
      midia: midiaF,
      pctMidia: peso[i],
      midiaPorReuniao: div(midiaF, f.reunioes),
      invest: inv,
      custoReuniao: div(inv, f.reunioes),
      custoOpp: div(inv, f.opps),
      custoContrato: div(inv, f.contratos),
    };
  });
  const curvas = curvasSetima(s.distribReunioes);
  const porMes = curvas.map((c) => reunioes * c.peso);
  const pico = porMes.reduce((im, v, i) => (v > porMes[im] ? i : im), 0);
  const tetoValor = s.tetoInvestPct * receita;
  const fracJun = curvas[N_MESES - 1].contratos;
  return {
    frentes,
    receita,
    contratos,
    opps,
    reunioes,
    reunioesMedia: reunioes / N_MESES,
    picoReunioes: porMes[pico],
    mesPico: MESES[pico],
    pctMeta: div(receita, s.meta),
    falta: Math.max(0, s.meta - receita),
    somaPctMidia,
    invest,
    tetoValor,
    folga: tetoValor - invest.total,
    dentroDoTeto: invest.pctReceita <= s.tetoInvestPct + 1e-9,
    custoReuniao: div(invest.total, reunioes),
    custoOpp: div(invest.total, opps),
    custoContrato: div(invest.total, contratos),
    contratosDepois: contratos * (1 - fracJun),
    receitaDepois: receita * (1 - fracJun),
    meses: MESES.map((mes, m) => ({
      mes,
      midia: midiaMes[m],
      midiaFrentes: peso.map((w) => midiaMes[m] * w),
      reunioesMes: porMes[m],
      reunioesAcum: reunioes * curvas[m].reunioes,
      oppsAcum: opps * curvas[m].opps,
      contratosAcum: contratos * curvas[m].contratos,
      receitaAcum: receita * curvas[m].contratos,
      marco: s.marcos[m] ?? '',
    })),
  };
}

function calcular555(s: S555, midiaTotal: number, fixoSemestre: number): Resultado555 {
  const meta = s.meta;
  const ganhoExtra = Math.max(0, s.taxaGanho - s.taxaBase);
  const propostas = s.propostasMes * N_MESES;
  const contratos = propostas * ganhoExtra;
  const receita = contratos * s.ticket;
  return {
    meta,
    propostas,
    contratos,
    receita,
    receitaBase: propostas * s.taxaBase * s.ticket,
    pctMeta: div(receita, meta),
    falta: Math.max(0, meta - receita),
    invest: investimento(soma(s.midia), midiaTotal, fixoSemestre, receita),
    meses: MESES.map((mes, m) => {
      const prop = s.propostasMes * (m + 1);
      return {
        mes,
        midia: s.midia[m] ?? 0,
        etapaAcum: prop,
        contratosAcum: prop * ganhoExtra,
        receitaAcum: prop * ganhoExtra * s.ticket,
        marco: s.marcos[m] ?? '',
      };
    }),
  };
}

function calcularBrandspot(b: Brandspot, midiaTotal: number, fixoSemestre: number): ResultadoBrandspot {
  const reunioes = b.contas * b.contaReuniao;
  const visitas = reunioes * b.reuniaoVisita;
  const contratos = visitas * b.visitaContrato;
  const valorContrato = b.mensalidade * b.prazoMeses;
  const receita = contratos * valorContrato;
  const midiaAno = MESES_ANO.map((_, m) => b.midia[m] ?? 0);
  const midiaH1 = soma(midiaAno.slice(0, N_MESES));
  const investH1 = investimento(midiaH1, midiaTotal, fixoSemestre, receita);
  // No ano: 12 meses de mídia e o custo fixo do H1 repetido no H2.
  const midia = soma(midiaAno);
  const fixoRateado = investH1.fixoRateado * 2;
  const total = midia + fixoRateado;
  const invest: Investimento = { midia, fixoRateado, peso: investH1.peso, total, pctReceita: div(total, receita) };
  // Reuniões de jan a set; o contrato fecha entre set e dez (ciclo de visita e negociação).
  const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
  return {
    reunioes,
    visitas,
    contratos,
    valorContrato,
    receita,
    invest,
    investH1,
    custoReuniao: div(total, reunioes),
    custoContrato: div(total, contratos),
    meses: MESES_ANO.map((mes, m) => {
      const fc = clamp01((m - 7) / 4);
      return {
        mes,
        midia: midiaAno[m],
        etapaAcum: reunioes * clamp01((m + 1) / 9),
        contratosAcum: contratos * fc,
        receitaAcum: receita * fc,
        marco: b.marcos[m] ?? '',
      };
    }),
  };
}

export function calcularPlano(p: Plano): Resultado {
  const fixoMes = soma(p.custosFixos.map((c) => c.valorMes ?? 0));
  const fixoSemestre = fixoMes * N_MESES;
  // Rateio do custo fixo do semestre pela mídia do H1 de cada marca.
  const h1 = (xs: number[]) => soma(MESES.map((_, m) => xs[m] ?? 0));
  const midiaTotal = h1(p.setima.midia) + h1(p.s555.midia) + h1(p.brandspot.midia);
  const setima = calcularSetima(p.setima, midiaTotal, fixoSemestre);
  const s555 = calcular555(p.s555, midiaTotal, fixoSemestre);
  const brandspot = calcularBrandspot(p.brandspot, midiaTotal, fixoSemestre);
  return {
    setima,
    s555,
    brandspot,
    fixoMes,
    fixoSemestre,
    fixoAPreencher: p.custosFixos.filter((c) => c.valorMes === null).length,
    midiaTotal,
    investTotal: setima.invest.total + s555.invest.total + brandspot.investH1.total,
    // A Brandspot tem meta anual e o contrato fecha no H2: fica fora da receita do semestre.
    receitaTotal: setima.receita + s555.receita,
  };
}
