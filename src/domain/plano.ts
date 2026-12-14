// Racional H1/2027 da Sétima: meta de receita nova → contratos → oportunidades → reuniões.
// O cálculo vai de trás para frente: quantos contratos cada frente precisa fechar
// e, com as taxas de conversão, quantas reuniões isso exige.

export type FrenteId = 'lancamentos' | 'linhaBranca' | 'inbound';

export interface Frente {
  id: FrenteId;
  nome: string;
  descricao: string;
  /** Contratos que a frente precisa fechar no semestre. */
  contratos: number;
  /** Valor médio por contrato (R$). */
  ticket: number;
  /** Reunião → oportunidade (0 a 1). */
  reuniaoOpp: number;
  /** Oportunidade → contrato (0 a 1). */
  oppContrato: number;
  /** Universo de alvos mapeados (ex.: lançamentos com data no H1). Null quando não se aplica. */
  universo: number | null;
}

export interface Plano {
  /** Meta de receita nova da Sétima no H1 (R$). */
  meta: number;
  /** Meses de prospecção (jan a abr = 4). */
  mesesProspeccao: number;
  /** Reuniões do forecast anterior, só para comparação. */
  reunioesPlanoAnterior: number;
  frentes: Frente[];
}

export interface ResultadoFrente {
  id: FrenteId;
  receita: number;
  opps: number;
  reunioes: number;
  /** Reuniões para cada contrato (1 / conversão total). */
  reunioesPorContrato: number;
  /** Conversão reunião → contrato. */
  conversao: number;
  /** Parte da meta que a frente cobre. */
  pctMeta: number;
  /** Contratos ÷ universo (só para frentes com universo). */
  pctUniverso: number | null;
}

export interface Resultado {
  frentes: ResultadoFrente[];
  receita: number;
  contratos: number;
  opps: number;
  reunioes: number;
  reunioesMes: number;
  reunioesSemana: number;
  /** Receita ÷ meta. */
  pctMeta: number;
  /** Quanto falta para a meta (0 quando bate). */
  falta: number;
  /** Reuniões a menos que o forecast anterior. */
  reducao: number;
}

const SEMANAS_POR_MES = 52 / 12;

/** Oportunidades e reuniões são inteiras e arredondadas para cima: não se fecha meio contrato. */
/** Arredonda para cima, tolerando ruído de ponto flutuante (2 ÷ 0,5 = 4, não 5). */
const teto = (v: number) => Math.max(0, Math.ceil(v - 1e-9));

export function calcularFrente(f: Frente, meta: number): ResultadoFrente {
  const contratos = Math.max(0, Math.round(f.contratos));
  const opps = f.oppContrato > 0 ? teto(contratos / f.oppContrato) : 0;
  const reunioes = f.reuniaoOpp > 0 ? teto(opps / f.reuniaoOpp) : 0;
  const conversao = f.reuniaoOpp * f.oppContrato;
  const receita = contratos * f.ticket;
  return {
    id: f.id,
    receita,
    opps,
    reunioes,
    reunioesPorContrato: conversao > 0 ? 1 / conversao : 0,
    conversao,
    pctMeta: meta > 0 ? receita / meta : 0,
    pctUniverso: f.universo ? contratos / f.universo : null,
  };
}

export function calcularPlano(p: Plano): Resultado {
  const frentes = p.frentes.map((f) => calcularFrente(f, p.meta));
  const soma = (k: 'receita' | 'opps' | 'reunioes') => frentes.reduce((a, f) => a + f[k], 0);
  const receita = soma('receita');
  const reunioes = soma('reunioes');
  const meses = Math.max(1, p.mesesProspeccao);
  return {
    frentes,
    receita,
    contratos: p.frentes.reduce((a, f) => a + Math.max(0, Math.round(f.contratos)), 0),
    opps: soma('opps'),
    reunioes,
    reunioesMes: reunioes / meses,
    reunioesSemana: reunioes / (meses * SEMANAS_POR_MES),
    pctMeta: p.meta > 0 ? receita / p.meta : 0,
    falta: Math.max(0, p.meta - receita),
    reducao: p.reunioesPlanoAnterior - reunioes,
  };
}
