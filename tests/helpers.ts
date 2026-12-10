import { expect } from 'vitest';
import { parseScenario } from '../src/domain/schema';
import type { Scenario } from '../src/domain/types';

export function carregar(raw: unknown): Scenario {
  const r = parseScenario(raw);
  if (!r.ok) throw new Error(r.error);
  return r.scenario;
}

/** Tolerância de 0,01 (PRD §6.7). */
export function perto(real: number, esperado: number, tol = 0.01) {
  expect(Math.abs(real - esperado), `esperado ${esperado}, veio ${real}`).toBeLessThanOrEqual(tol);
}

export function pertoArr(real: readonly number[], esperado: readonly number[], tol = 0.01) {
  expect(real.length).toBe(esperado.length);
  esperado.forEach((e, i) => perto(real[i], e, tol));
}

export const clone = <T>(x: T): T => structuredClone(x);
