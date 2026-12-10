import type { Status } from './results';

/** No plano (≥ 100%), Atenção (≥ faixa), Abaixo (< faixa). PRD §6.6. */
export function statusDe(pct: number, faixaAtencao: number): Status {
  if (pct >= 1 - 1e-9) return 'noPlano';
  if (pct >= faixaAtencao) return 'atencao';
  return 'abaixo';
}
