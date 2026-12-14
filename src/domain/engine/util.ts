import type { Mes6 } from '../types';

export const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun'] as const;
export const MESES_LONGOS = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho'] as const;

export const zeros = (): Mes6 => [0, 0, 0, 0, 0, 0];
export const sum = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0);
export const map6 = (f: (m: number) => number): Mes6 => [f(0), f(1), f(2), f(3), f(4), f(5)];
export const scale6 = (xs: readonly number[], k: number): Mes6 => map6((m) => xs[m] * k);
export const add6 = (a: readonly number[], b: readonly number[]): Mes6 => map6((m) => a[m] + b[m]);
/** Valor no mês a partir do acumulado. */
export const noMes = (acum: readonly number[]): Mes6 => map6((m) => acum[m] - (m > 0 ? acum[m - 1] : 0));
/** Divisão segura: 0 quando o denominador é 0. */
export const div = (a: number, b: number): number => (b === 0 ? 0 : a / b);
