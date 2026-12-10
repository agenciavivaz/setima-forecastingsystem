import { compressToEncodedURIComponent, decompressFromEncodedURIComponent } from 'lz-string';
import { parseScenario } from '../domain/schema';
import type { Scenario } from '../domain/types';
import { diffPaths, getAt, parseKey, pathKey, setAt } from './paths';

// Link compartilhável: só a diferença em relação ao seed, compactada (PRD §7.3).

interface Payload {
  v: 1;
  d: [string, unknown][];
  n?: string;
}

export function encodeScenario(seed: Scenario, s: Scenario): string {
  const d = diffPaths(seed, s).map((p) => [pathKey(p), getAt(s, p)] as [string, unknown]);
  const payload: Payload = { v: 1, d, n: s.nome !== seed.nome ? s.nome : undefined };
  return compressToEncodedURIComponent(JSON.stringify(payload));
}

export function decodeScenario(seed: Scenario, code: string): Scenario | null {
  try {
    const json = decompressFromEncodedURIComponent(code);
    if (!json) return null;
    const p = JSON.parse(json) as Payload;
    if (p.v !== 1 || !Array.isArray(p.d)) return null;
    let s: Scenario = structuredClone(seed);
    for (const [k, v] of p.d) {
      const path = parseKey(k);
      // Itens novos em arrays (ex.: custo fixo adicionado) precisam do objeto pai.
      for (let i = 1; i < path.length; i++) {
        const parent = getAt(s, path.slice(0, i));
        if (parent === undefined) s = setAt(s, path.slice(0, i), typeof path[i] === 'number' ? [] : {});
      }
      s = setAt(s, path, v);
    }
    // Remove buracos de arrays encurtados (itens apagados viram undefined).
    s.custosFixos.itens = s.custosFixos.itens.filter(Boolean);
    s.setima.motores = s.setima.motores.filter(Boolean);
    if (p.n) s.nome = p.n;
    const r = parseScenario(s);
    return r.ok ? r.scenario : null;
  } catch {
    return null;
  }
}

export function shareUrl(seed: Scenario, s: Scenario, href: string): string {
  const u = new URL(href);
  u.hash = 'c=' + encodeScenario(seed, s);
  return u.toString();
}

export function readHashCode(hash: string): string | null {
  const m = hash.match(/[#&]c=([^&]+)/);
  return m ? m[1] : null;
}
