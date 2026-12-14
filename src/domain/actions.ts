import type { Mes6, Scenario } from './types';

// Transformações puras de cenário disparadas por botões (não são cálculos de resultado).

/** Reparte a mídia de cada mês entre ABM e inbound no mix pedido, mantendo o total do mês. */
export function aplicarMix(s: Scenario, pctAbm: number): Scenario {
  const x = structuredClone(s);
  for (let m = 0; m < 6; m++) {
    const total = x.setima.midia.abm[m] + x.setima.midia.inbound[m];
    x.setima.midia.abm[m] = Math.round(total * pctAbm);
    x.setima.midia.inbound[m] = total - x.setima.midia.abm[m];
  }
  return x;
}

/** Valida um ponto de curva acumulada: entre o mês anterior e o seguinte; o último é 100%. */
export function validarPontoCurva(curva: Mes6, i: number, v: number): string | null {
  if (i === 5 && Math.abs(v - 1) > 1e-9) return 'A curva termina em 100% em junho.';
  if (i > 0 && v < curva[i - 1] - 1e-9) return `Precisa ser ≥ ${Math.round(curva[i - 1] * 100)}% (mês anterior).`;
  if (i < 5 && v > curva[i + 1] + 1e-9) return `Precisa ser ≤ ${Math.round(curva[i + 1] * 100)}% (mês seguinte).`;
  return null;
}

/** Soma dos pesos do rateio, e se ela fecha 100%. */
export function checarPesos(p: { setima: number | null; brandspot: number | null; s555: number | null }) {
  const soma = (p.setima ?? NaN) + (p.brandspot ?? NaN) + (p.s555 ?? NaN);
  return { soma, ok: Number.isFinite(soma) && Math.abs(soma - 1) < 0.001 };
}
