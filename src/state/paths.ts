import type { Scenario } from '../domain/types';
import { MESES } from '../domain/engine';

export type Path = (string | number)[];

export function getAt(obj: unknown, path: Path): unknown {
  let o: unknown = obj;
  for (const k of path) {
    if (o === null || o === undefined) return undefined;
    o = (o as Record<string | number, unknown>)[k];
  }
  return o;
}

export function setAt<T>(obj: T, path: Path, value: unknown): T {
  const out = structuredClone(obj);
  let o = out as Record<string | number, unknown>;
  for (let i = 0; i < path.length - 1; i++) o = o[path[i]] as Record<string | number, unknown>;
  o[path[path.length - 1]] = value;
  return out;
}

export const pathKey = (p: Path) => p.join('.');
export const parseKey = (k: string): Path => k.split('.').map((x) => (/^\d+$/.test(x) ? Number(x) : x));

/** Folhas (números, booleanos, strings, null) que diferem entre a e b. */
export function diffPaths(a: unknown, b: unknown, base: Path = []): Path[] {
  if (a === b) return [];
  const isObj = (x: unknown) => x !== null && typeof x === 'object';
  if (isObj(a) && isObj(b)) {
    const keys = new Set([...Object.keys(a as object), ...Object.keys(b as object)]);
    const out: Path[] = [];
    for (const k of keys) {
      const kk: string | number = Array.isArray(a) ? Number(k) : k;
      out.push(...diffPaths((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k], [...base, kk]));
    }
    return out;
  }
  if (typeof a === 'number' && typeof b === 'number' && Math.abs(a - b) < 1e-9) return [];
  return [base];
}

const CAMPO: Record<string, string> = {
  contas: 'Contas',
  contaReuniao: 'Conta → reunião',
  reuniaoOpp: 'Reunião → oportunidade',
  oppGanho: 'Oportunidade → ganho',
  ticket: 'Ticket',
  fatorTempo: 'Fator de tempo',
  ativo: 'Ativo',
  mesAtivacao: 'Mês de ativação',
  pctMidiaAbm: '% da mídia ABM',
  midiaRef: 'Mídia de referência',
  piso: 'Piso sem mídia',
  elasticidade: 'Elasticidade à mídia',
  saturacao: 'Saturação da mídia',
  cpl: 'CPL',
  leadMql: 'Lead → MQL',
  mqlReuniao: 'MQL → reunião ICP',
  metaBase: 'Meta da base',
  metaNovos: 'Meta de contratos novos',
  tetoInvestPct: 'Teto de investimento',
  faixaAtencao: 'Faixa de atenção',
  gatilhoPipelineFev: 'Gatilho de pipeline em 28/02',
  cenarioAtivo: 'Cenário de inbound no plano',
  mesesQueContam: 'Meses de inbound que contam',
  metaContratos: 'Meta de contratos',
  reuniaoVisita: 'Reunião → visita',
  visitaContrato: 'Visita → contrato',
  mensalidade: 'Mensalidade',
  prazoMeses: 'Prazo (meses)',
  metaUpsellConversas: 'Conversas de upsell (meta)',
  meta: 'Meta',
  taxaGanho2026: 'Taxa de ganho 2026',
  taxaGanhoMeta: 'Taxa de ganho (meta)',
  propostasMes: 'Propostas por mês',
  pipelineFechamento: 'Pipeline em Fechamento',
  perdasSemRetorno: 'Perdas sem retorno',
  valorMes: 'Valor por mês',
  metodoRateio: 'Método de rateio',
  reunioes: 'Curva de reuniões',
  opps: 'Curva de oportunidades',
  contratos: 'Curva de contratos',
  visitas: 'Curva de visitas',
  propostas: 'Curva de propostas',
  curvaBase: 'Curva da base',
  setima: 'Peso Sétima',
  brandspot: 'Peso Brandspot',
  s555: 'Peso 555',
};

/** Rótulo legível de um caminho, para a lista de alterações e aria-labels. */
export function rotulo(path: Path, s: Scenario): string {
  const [marca, a, b, c, d] = path;
  const mes = (i: unknown) => (typeof i === 'number' ? MESES[i] : '');
  if (marca === 'setima') {
    if (a === 'motores' && typeof b === 'number') {
      const m = s.setima.motores[b];
      if (c === 'curvas') return `${m?.nome ?? ''} · ${CAMPO[String(d)] ?? d} (${mes(path[5])})`;
      return `${m?.nome ?? ''} · ${CAMPO[String(c)] ?? c}`;
    }
    if (a === 'inbound') {
      if (b === 'cenarios') return `Inbound ${s.setima.inbound.cenarios[c as 'piso']?.nome ?? c} · ${CAMPO[String(d)] ?? d}`;
      if (b === 'curvas') return `Inbound · ${CAMPO[String(c)]} (${mes(d)})`;
      return `Inbound · ${CAMPO[String(b)] ?? b}`;
    }
    if (a === 'midia') return `Mídia ${b === 'abm' ? 'ABM' : 'inbound'} · ${mes(c)}`;
    if (a === 'curvaBase') return `Curva da base (${mes(b)})`;
    return `Sétima · ${CAMPO[String(a)] ?? a}`;
  }
  if (marca === 'brandspot') {
    if (a === 'midia') return `Brandspot · mídia ${mes(b)}`;
    if (a === 'curvas') return `Brandspot · ${CAMPO[String(b)]} (${mes(c)})`;
    return `Brandspot · ${CAMPO[String(a)] ?? a}`;
  }
  if (marca === 's555') {
    if (a === 'midia') return `555 · mídia ${mes(b)}`;
    if (a === 'curvas') return `555 · ${CAMPO[String(b)]} (${mes(c)})`;
    return `555 · ${CAMPO[String(a)] ?? a}`;
  }
  if (marca === 'custosFixos') {
    if (a === 'itens' && typeof b === 'number') return `Custo fixo · ${s.custosFixos.itens[b]?.item ?? 'item'}`;
    if (a === 'pesos') return `Rateio · ${CAMPO[String(b)]}`;
    return `Custos fixos · ${CAMPO[String(a)] ?? a}`;
  }
  return path.join(' · ');
}
