// Formatação e leitura de números em pt-BR (PRD §8.2 e §7.2).

const nf = (min: number, max: number) =>
  new Intl.NumberFormat('pt-BR', { minimumFractionDigits: min, maximumFractionDigits: max });

const F0 = nf(0, 0);
const F1 = nf(1, 1);
const F2 = nf(2, 2);

/** Remove o "-0". */
const z = (v: number) => (Object.is(v, -0) || Math.abs(v) < 1e-9 ? 0 : v);

/** R$ 1.788 (inteiro, sem centavos). */
export function brl(v: number): string {
  const x = z(Math.round(v));
  return (x < 0 ? '−R$\u00a0' : 'R$\u00a0') + F0.format(Math.abs(x));
}

/** R$ 7,20 mi · R$ 10,2 mi · R$ 252,3 mil · R$ 1.788. */
export function brlCompact(v: number, opts: { miDigits?: number; semPrefixo?: boolean } = {}): string {
  const a = Math.abs(v);
  const sinal = v < 0 ? '−' : '';
  const p = opts.semPrefixo ? '' : 'R$\u00a0';
  if (a >= 1e6) {
    const d = opts.miDigits ?? (a >= 1e7 ? 1 : 2);
    return `${sinal}${p}${nf(d, d).format(a / 1e6)}\u00a0mi`;
  }
  if (a >= 1e4) return `${sinal}${p}${F1.format(a / 1e3)}\u00a0mil`;
  return `${sinal}${p}${F0.format(Math.round(a))}`;
}

/** Valor em milhões sem prefixo (para rótulos de barra): "3,0". */
export function mi(v: number, d = 1): string {
  return nf(d, d).format(v / 1e6);
}

/** 35% · 3,5% (uma casa quando < 10%). */
export function pct(v: number, digits?: number): string {
  const p = z(v * 100);
  const d = digits ?? (Math.abs(p) < 10 && Math.abs(p) > 0 && Math.round(p) !== p ? 1 : 0);
  return `${nf(d, d).format(p)}%`;
}

export function int(v: number): string {
  return F0.format(z(Math.round(v)));
}

/** Contagem esperada com uma casa: 20,0 · 8,3. */
export function dec1(v: number): string {
  return F1.format(z(v));
}

export function dec2(v: number): string {
  return F2.format(z(v));
}

export type Formato = 'brl' | 'brlCompact' | 'pct' | 'int' | 'dec1';

export function fmt(v: number, f: Formato | 'dec2'): string {
  switch (f) {
    case 'brl':
      return brl(v);
    case 'brlCompact':
      return brlCompact(v);
    case 'pct':
      return pct(v);
    case 'int':
      return int(v);
    case 'dec1':
      return dec1(v);
    case 'dec2':
      return dec2(v);
  }
}

/** 28/02 */
export function dataCurta(iso: string): string {
  const [, m, d] = iso.split('-');
  return `${d}/${m}`;
}

// ---------- leitura ----------

function parseNumeroBR(raw: string): number | null {
  let t = raw.trim();
  if (!t) return null;
  const temVirgula = t.includes(',');
  const pontos = (t.match(/\./g) ?? []).length;
  if (temVirgula) {
    t = t.replace(/\./g, '').replace(',', '.');
  } else if (pontos > 1 || /^\d{1,3}\.\d{3}$/.test(t)) {
    t = t.replace(/\./g, '');
  }
  if (!/^-?\d+(\.\d+)?$/.test(t)) return null;
  return Number(t);
}

/**
 * Entende: 35 · 35% · 0,35 · 350 mil · 1,5 mi · R$ 250 · 1.788.
 * Para taxas: "35" e "35%" viram 0,35; "0,35" vira 0,35.
 */
export function parseEntrada(raw: string, tipo: 'pct' | 'brl' | 'num'): number | null {
  let t = raw.toLowerCase().replace(/r\$/g, '').replace(/\s+/g, ' ').trim();
  if (tipo === 'pct') {
    const temPct = t.includes('%');
    t = t.replace('%', '').trim();
    const n = parseNumeroBR(t);
    if (n === null) return null;
    if (temPct) return n / 100;
    if (n <= 1 && /[.,]/.test(t)) return n;
    return n / 100;
  }
  let mult = 1;
  const m = t.match(/^(.*?)(mil|mi|milh[õo]es|k)$/);
  if (m) {
    t = m[1].trim();
    mult = m[2] === 'mil' || m[2] === 'k' ? 1e3 : 1e6;
  }
  const n = parseNumeroBR(t);
  return n === null ? null : n * mult;
}

/** Passos das setas (PRD §7.2). */
export function passo(tipo: 'pct' | 'brl' | 'int' | 'contas' | 'dec1', valor: number): number {
  if (tipo === 'pct') return 0.01;
  if (tipo === 'brl') return Math.abs(valor) >= 100_000 ? 10_000 : Math.abs(valor) >= 1_000 ? 1_000 : 10;
  if (tipo === 'contas') return 5;
  if (tipo === 'dec1') return 0.1;
  return 1;
}

/** "+R$ 0,4 mi vs seed" — ou null quando não mudou. Só formatação da diferença. */
export function deltaTxt(atual: number, seed: number, f: (v: number) => string, sufixo = 'vs seed'): string | null {
  const d = atual - seed;
  if (Math.abs(d) < 1e-6 * Math.max(1, Math.abs(seed))) return null;
  return `${d > 0 ? '+' : '−'}${f(Math.abs(d))} ${sufixo}`;
}

/** Rótulo de eixo em reais: "30 mil", "1,5 mi". */
export function eixoBrl(v: number): string {
  const a = Math.abs(v);
  if (a >= 1e6) return `${nf(0, 1).format(v / 1e6)} mi`;
  if (a >= 1e3) return `${nf(0, 0).format(v / 1e3)} mil`;
  return F0.format(v);
}
