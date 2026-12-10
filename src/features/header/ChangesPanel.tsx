import * as P from '@radix-ui/react-popover';
import { RotateCcw } from 'lucide-react';
import { describeChanges } from './useDescribedChanges';
import { useChanges, useStore } from '../../state/store';
import { cn } from '../../components/ui/cn';

/** Nome do cenário + lista de alterações contra o seed, com desfazer um a um ou todos. */
export function ScenarioName() {
  const changes = useChanges();
  const scenario = useStore((s) => s.scenario);
  const seed = useStore((s) => s.seed);
  const resetPath = useStore((s) => s.resetPath);
  const resetAll = useStore((s) => s.resetAll);
  const editado = changes.length > 0;
  const lista = describeChanges(changes, seed, scenario);
  return (
    <P.Root>
      <P.Trigger asChild>
        <button
          className={cn('inline-flex items-center gap-2 rounded-pill border px-3 py-1 text-small', editado ? 'border-blue-100 bg-blue-50 text-ink-1' : 'border-border text-ink-2')}
          aria-label={editado ? `Cenário ${seed.nome}, editado: ${changes.length} alterações. Ver alterações` : `Cenário ${seed.nome}, sem alterações`}
        >
          <span>
            Cenário: <span className="font-medium text-ink-1">{seed.nome}</span>
          </span>
          {editado && (
            <span className="inline-flex items-center gap-1 text-blue-600">
              <span className="size-1.5 rounded-pill bg-blue-500" aria-hidden />
              editado · {changes.length}
            </span>
          )}
        </button>
      </P.Trigger>
      <P.Portal>
        <P.Content align="start" sideOffset={8} className="z-50 w-[440px] max-w-[calc(100vw-24px)] rounded-card border border-border bg-surface-1 shadow-pop">
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <div className="text-h2">Alterações contra o seed</div>
            {editado && (
              <button onClick={resetAll} className="rounded-field px-2 py-1 text-small font-medium text-blue-500 hover:bg-blue-50">
                Desfazer tudo
              </button>
            )}
          </div>
          {editado ? (
            <ul className="max-h-[360px] divide-y divide-border overflow-y-auto">
              {lista.map((c) => (
                <li key={c.key} className="grid grid-cols-[1fr_auto] items-center gap-3 px-4 py-2.5">
                  <div className="min-w-0">
                    <div className="truncate text-small text-ink-1">{c.label}</div>
                    <div className="num text-small text-ink-2">
                      {c.de} <span aria-hidden>→</span>
                      <span className="sr-only">para</span> <span className="font-medium text-ink-1">{c.para}</span>
                    </div>
                  </div>
                  {c.podeDesfazer && (
                    <button onClick={() => resetPath(c.path)} aria-label={`Desfazer ${c.label}`} className="rounded-field p-1.5 text-ink-2 hover:bg-surface-2 hover:text-ink-1">
                      <RotateCcw size={14} strokeWidth={1.5} />
                    </button>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-4 py-4 text-small text-ink-2">Nenhum campo foi alterado. Os números são os do plano oficial ({seed.nome}).</p>
          )}
        </P.Content>
      </P.Portal>
    </P.Root>
  );
}
