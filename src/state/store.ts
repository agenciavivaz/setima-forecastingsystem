import { create } from 'zustand';
import seedRaw from '../data/seed.json';
import { compute, aplicarSensibilidade, efeitoSensibilidades, type Results, type SensibilidadeId } from '../domain/engine';
import { parseScenario } from '../domain/schema';
import type { Scenario } from '../domain/types';
import { diffPaths, getAt, setAt, type Path } from './paths';
import { decodeScenario, readHashCode } from './share';
import { migrarCenario } from './migrar';

export const STORAGE_KEY = 'setima-forecast:v1:cenario';
const HIST_MAX = 50;

function loadSeed(): Scenario {
  const r = parseScenario(seedRaw);
  if (!r.ok) throw new Error('seed.json inválido: ' + r.error);
  return r.scenario;
}

export const SEED: Scenario = loadSeed();

function loadLocal(): Scenario | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const r = parseScenario(JSON.parse(raw));
    return r.ok ? migrarCenario(r.scenario, SEED) : null;
  } catch {
    return null;
  }
}

function saveLocal(s: Scenario) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
  } catch {
    /* armazenamento indisponível: segue só em memória */
  }
}

export type Marca = 'setima' | 'brandspot' | 's555' | 'investimento';
const MARCAS: Marca[] = ['setima', 'brandspot', 's555', 'investimento'];

function marcaDaUrl(): Marca {
  if (typeof location === 'undefined') return 'setima';
  const m = new URLSearchParams(location.search).get('marca') as Marca | null;
  return m && MARCAS.includes(m) ? m : 'setima';
}

interface State {
  seed: Scenario;
  scenario: Scenario;
  past: Scenario[];
  future: Scenario[];
  sens: SensibilidadeId[];
  /** Cenário aberto por link: não altera o cenário salvo até "Usar este cenário". */
  viaLink: boolean;
  aviso: string | null;
  apresentar: boolean;
  marca: Marca;
  set: (path: Path, value: unknown) => void;
  update: (fn: (s: Scenario) => Scenario) => void;
  undo: () => void;
  redo: () => void;
  resetPath: (path: Path) => void;
  resetAll: () => void;
  load: (s: Scenario) => void;
  toggleSens: (id: SensibilidadeId) => void;
  clearSens: () => void;
  adotarLink: () => void;
  sairDoLink: () => void;
  setAviso: (a: string | null) => void;
  setApresentar: (v: boolean) => void;
  setMarca: (m: Marca) => void;
}

function initial(): Pick<State, 'scenario' | 'viaLink' | 'aviso'> {
  if (typeof location !== 'undefined') {
    const code = readHashCode(location.hash);
    if (code) {
      const s = decodeScenario(SEED, code);
      if (s) return { scenario: s, viaLink: true, aviso: null };
      return { scenario: SEED, viaLink: true, aviso: 'Não foi possível abrir o cenário do link. Mostrando o plano oficial.' };
    }
  }
  return { scenario: loadLocal() ?? SEED, viaLink: false, aviso: null };
}

export const useStore = create<State>((set, get) => {
  const commit = (next: Scenario) => {
    const { scenario, past, viaLink } = get();
    if (next === scenario) return;
    set({ scenario: next, past: [...past, scenario].slice(-HIST_MAX), future: [] });
    if (!viaLink) saveLocal(next);
  };
  return {
    seed: SEED,
    ...initial(),
    past: [],
    future: [],
    sens: [],
    apresentar: false,
    marca: marcaDaUrl(),
    set: (path, value) => {
      const cur = getAt(get().scenario, path);
      if (cur === value) return;
      commit(setAt(get().scenario, path, value));
    },
    update: (fn) => commit(fn(structuredClone(get().scenario))),
    undo: () => {
      const { past, scenario, future, viaLink } = get();
      if (!past.length) return;
      const prev = past[past.length - 1];
      set({ scenario: prev, past: past.slice(0, -1), future: [scenario, ...future].slice(0, HIST_MAX) });
      if (!viaLink) saveLocal(prev);
    },
    redo: () => {
      const { past, scenario, future, viaLink } = get();
      if (!future.length) return;
      const next = future[0];
      set({ scenario: next, past: [...past, scenario].slice(-HIST_MAX), future: future.slice(1) });
      if (!viaLink) saveLocal(next);
    },
    resetPath: (path) => {
      const { seed, scenario } = get();
      // Itens que não existem no seed (ex.: custo adicionado) não têm valor de origem.
      if (getAt(seed, path.slice(0, -1)) === undefined) return;
      commit(setAt(scenario, path, structuredClone(getAt(seed, path))));
    },
    resetAll: () => commit(structuredClone(get().seed)),
    load: (s) => commit(migrarCenario(s, get().seed)),
    toggleSens: (id) => {
      const { sens } = get();
      set({ sens: sens.includes(id) ? sens.filter((x) => x !== id) : [...sens, id] });
    },
    clearSens: () => set({ sens: [] }),
    adotarLink: () => {
      saveLocal(get().scenario);
      set({ viaLink: false });
      history.replaceState(null, '', location.pathname + location.search);
    },
    sairDoLink: () => {
      set({ scenario: loadLocal() ?? SEED, viaLink: false, past: [], future: [], aviso: null });
      history.replaceState(null, '', location.pathname + location.search);
    },
    setAviso: (a) => set({ aviso: a }),
    setApresentar: (v) => set({ apresentar: v }),
    setMarca: (m) => {
      set({ marca: m });
      const u = new URL(location.href);
      u.searchParams.set('marca', m);
      history.replaceState(null, '', u.toString());
    },
  };
});

// ---------- seletores memorizados ----------

let memoKey: [Scenario, SensibilidadeId[]] | null = null;
let memoVal: Results | null = null;

export function selectResults(s: Scenario, sens: SensibilidadeId[]): Results {
  if (memoKey && memoKey[0] === s && memoKey[1] === sens && memoVal) return memoVal;
  memoVal = compute(aplicarSensibilidade(s, sens));
  memoKey = [s, sens];
  return memoVal;
}

/** Resultados do cenário atual, já com a sensibilidade ligada. */
export function useResults(): Results {
  const s = useStore((x) => x.scenario);
  const sens = useStore((x) => x.sens);
  return selectResults(s, sens);
}

let seedResults: Results | null = null;
export function useSeedResults(): Results {
  if (!seedResults) seedResults = compute(SEED);
  return seedResults;
}

let changesMemo: [Scenario, Path[]] | null = null;
export function useChanges(): Path[] {
  const s = useStore((x) => x.scenario);
  const seed = useStore((x) => x.seed);
  if (changesMemo && changesMemo[0] === s) return changesMemo[1];
  const d = diffPaths(seed, s);
  changesMemo = [s, d];
  return d;
}

export function useValue<T = number>(path: Path): T {
  return useStore((x) => getAt(x.scenario, path) as T);
}

export function seedValue(path: Path): unknown {
  return getAt(SEED, path);
}

let efeitosMemo: [Scenario, ReturnType<typeof efeitoSensibilidades>] | null = null;
/** Efeito isolado de cada interruptor de sensibilidade (para o gráfico do menu). */
export function useEfeitosSens() {
  const s = useStore((x) => x.scenario);
  if (efeitosMemo && efeitosMemo[0] === s) return efeitosMemo[1];
  const e = efeitoSensibilidades(s);
  efeitosMemo = [s, e];
  return e;
}
