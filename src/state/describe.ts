import { brl, pct, int, dec1 } from '../domain/format';
import { MESES } from '../domain/engine';
import type { Path } from './paths';

const TAXAS = new Set([
  'contaReuniao', 'reuniaoOpp', 'oppGanho', 'fatorTempo', 'pctMidiaAbm', 'piso', 'leadMql', 'mqlReuniao', 'tetoInvestPct', 'faixaAtencao',
  'reuniaoVisita', 'visitaContrato', 'taxaGanho2026', 'taxaGanhoMeta', 'setima', 'brandspot', 's555',
]);
const DINHEIRO = new Set(['ticket', 'cpl', 'metaBase', 'metaNovos', 'gatilhoPipelineFev', 'mensalidade', 'meta', 'pipelineFechamento', 'valorMes']);

/** Texto de um valor de cenário para a lista de alterações. */
export function descreverValor(path: Path, v: unknown): string {
  if (v === null) return 'a preencher';
  if (v === undefined) return '—';
  if (typeof v === 'boolean') return v ? 'Ativo' : 'Desligado';
  if (typeof v === 'string') return v;
  if (typeof v !== 'number') return JSON.stringify(v);
  const k = path.filter((x) => typeof x === 'string').pop() as string;
  const parent = path[path.length - 2];
  if (path.includes('curvas') || path.includes('curvaBase') || parent === 'curvaBase') return pct(v);
  if (k === 'elasticidade') return dec1(v);
  if (k === 'saturacao') return `${dec1(v)}×`;
  if (k === 'midia' || k === 'midiaRef' || path.includes('midia')) return brl(v);
  if (k === 'mesAtivacao') return v === 0 ? 'já ativo' : MESES[v - 1];
  if (TAXAS.has(k)) return pct(v, Math.round(v * 1000) % 10 === 0 ? 0 : 1);
  if (DINHEIRO.has(k)) return brl(v);
  if (Number.isInteger(v)) return int(v);
  return dec1(v);
}
