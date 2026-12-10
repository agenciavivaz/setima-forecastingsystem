// 26 segundas-feiras de 04/01/2027 a 28/06/2027. O mês da semana é o mês da segunda-feira.

export interface SemanaBase {
  inicio: string;
  mes: number; // 0..5
}

function iso(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export const SEMANAS: SemanaBase[] = (() => {
  const out: SemanaBase[] = [];
  const d = new Date(Date.UTC(2027, 0, 4));
  while (d.getUTCFullYear() === 2027 && d.getUTCMonth() < 6) {
    out.push({ inicio: iso(d), mes: d.getUTCMonth() });
    d.setUTCDate(d.getUTCDate() + 7);
  }
  return out;
})();

export const SEMANAS_POR_MES: number[] = [0, 1, 2, 3, 4, 5].map((m) => SEMANAS.filter((s) => s.mes === m).length);

/** Semanas de jan–abr (17), usadas em "reuniões por semana". */
export const SEMANAS_JAN_ABR = SEMANAS_POR_MES.slice(0, 4).reduce((a, b) => a + b, 0);

/** Distribui valores mensais pelas semanas: meta da semana = valor do mês ÷ semanas do mês. */
export function porSemana(noMes: readonly number[]): number[] {
  return SEMANAS.map((s) => noMes[s.mes] / SEMANAS_POR_MES[s.mes]);
}

export function acumular(xs: readonly number[]): number[] {
  let acc = 0;
  return xs.map((x) => (acc += x));
}

/** Índice da semana que contém a data (ou -1 fora do H1/2027). */
export function semanaAtual(hoje: Date): number {
  const t = Date.UTC(hoje.getFullYear(), hoje.getMonth(), hoje.getDate());
  return SEMANAS.findIndex((s) => {
    const ini = Date.parse(s.inicio + 'T00:00:00Z');
    return t >= ini && t < ini + 7 * 86400000;
  });
}
