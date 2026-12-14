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
