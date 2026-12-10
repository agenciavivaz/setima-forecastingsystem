import type { Scenario } from '../../domain/types';
import { descreverValor } from '../../state/describe';
import { getAt, pathKey, rotulo, type Path } from '../../state/paths';

export function describeChanges(changes: Path[], seed: Scenario, s: Scenario) {
  return changes.map((p) => ({
    key: pathKey(p),
    path: p,
    label: rotulo(p, s),
    de: descreverValor(p, getAt(seed, p)),
    para: descreverValor(p, getAt(s, p)),
    podeDesfazer: getAt(seed, p.slice(0, -1)) !== undefined,
  }));
}
