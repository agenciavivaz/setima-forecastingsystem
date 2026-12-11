import type { Scenario } from '../domain/types';

/**
 * Atualiza um cenário salvo (localStorage ou arquivo importado) feito antes de a mídia ABM
 * gerar reuniões: sem `midiaRef` nos motores ou sem `respostaMidiaAbm`, a mídia só entraria
 * no custo. Copia esses campos do seed (motor a motor, pelo id). Também troca a primeira
 * versão da resposta (piso 40%, elasticidade 0,5) pela do seed, que é proporcional.
 */
export function migrarCenario(s: Scenario, seed: Scenario): Scenario {
  const st = s.setima;
  const refs = new Map(seed.setima.motores.map((m) => [m.id, m.midiaRef]));
  const faltaRef = st.motores.some((m) => m.midiaRef === undefined && refs.get(m.id) !== undefined);
  const r = st.respostaMidiaAbm;
  const respostaAntiga = !r || (r.piso === 0.4 && r.elasticidade === 0.5 && r.saturacao === 2);
  if (!faltaRef && !respostaAntiga) return s;
  const out = structuredClone(s);
  out.setima.motores = out.setima.motores.map((m) => (m.midiaRef === undefined && refs.get(m.id) !== undefined ? { ...m, midiaRef: refs.get(m.id) } : m));
  if (respostaAntiga && seed.setima.respostaMidiaAbm) out.setima.respostaMidiaAbm = { ...seed.setima.respostaMidiaAbm };
  return out;
}
