import { create } from 'zustand';
import { z } from 'zod';
import { PLANO_OFICIAL } from '../data/plano';
import { calcularPlano, type Plano, type Resultado } from '../domain/plano';
import { diffPaths, getAt, setAt, type Path } from './paths';

export const STORAGE_KEY = 'setima-forecast:v2:plano';
const HIST_MAX = 50;

const taxa = z.number().min(0).max(1);
const frenteSchema = z.object({
  id: z.enum(['lancamentos', 'linhaBranca', 'inbound']),
  nome: z.string(),
  descricao: z.string(),
  contratos: z.number().min(0),
  ticket: z.number().min(0),
  reuniaoOpp: taxa,
  oppContrato: taxa,
  universo: z.number().min(0).nullable(),
});
export const planoSchema = z.object({
  meta: z.number().min(0),
  mesesProspeccao: z.number().min(1),
  reunioesPlanoAnterior: z.number().min(0),
  frentes: z.array(frenteSchema),
});

/** Lê um plano salvo. Se o formato não bate com o plano oficial (frentes diferentes), descarta. */
export function lerPlano(raw: unknown): Plano | null {
  const r = planoSchema.safeParse(raw);
  if (!r.success) return null;
  const ids = r.data.frentes.map((f) => f.id).join();
  if (ids !== PLANO_OFICIAL.frentes.map((f) => f.id).join()) return null;
  return r.data;
}

function loadLocal(): Plano | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? lerPlano(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

function saveLocal(p: Plano) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
  } catch {
    /* armazenamento indisponível: segue só em memória */
  }
}

interface State {
  plano: Plano;
  past: Plano[];
  future: Plano[];
  set: (path: Path, value: unknown) => void;
  undo: () => void;
  redo: () => void;
  resetPath: (path: Path) => void;
  resetAll: () => void;
}

export const useStore = create<State>((set, get) => {
  const commit = (next: Plano) => {
    const { plano, past } = get();
    if (next === plano) return;
    set({ plano: next, past: [...past, plano].slice(-HIST_MAX), future: [] });
    saveLocal(next);
  };
  return {
    plano: loadLocal() ?? structuredClone(PLANO_OFICIAL),
    past: [],
    future: [],
    set: (path, value) => {
      if (getAt(get().plano, path) === value) return;
      commit(setAt(get().plano, path, value));
    },
    undo: () => {
      const { past, plano, future } = get();
      if (!past.length) return;
      const prev = past[past.length - 1];
      set({ plano: prev, past: past.slice(0, -1), future: [plano, ...future].slice(0, HIST_MAX) });
      saveLocal(prev);
    },
    redo: () => {
      const { past, plano, future } = get();
      if (!future.length) return;
      const next = future[0];
      set({ plano: next, past: [...past, plano].slice(-HIST_MAX), future: future.slice(1) });
      saveLocal(next);
    },
    resetPath: (path) => commit(setAt(get().plano, path, structuredClone(getAt(PLANO_OFICIAL, path)))),
    resetAll: () => commit(structuredClone(PLANO_OFICIAL)),
  };
});

// ---------- seletores memorizados ----------

let memo: [Plano, Resultado] | null = null;
export function useResultado(): Resultado {
  const p = useStore((x) => x.plano);
  if (memo && memo[0] === p) return memo[1];
  const r = calcularPlano(p);
  memo = [p, r];
  return r;
}

let changesMemo: [Plano, Path[]] | null = null;
export function useChanges(): Path[] {
  const p = useStore((x) => x.plano);
  if (changesMemo && changesMemo[0] === p) return changesMemo[1];
  const d = diffPaths(PLANO_OFICIAL, p);
  changesMemo = [p, d];
  return d;
}

export function useValue<T = number>(path: Path): T {
  return useStore((x) => getAt(x.plano, path) as T);
}

export function seedValue(path: Path): unknown {
  return getAt(PLANO_OFICIAL, path);
}
