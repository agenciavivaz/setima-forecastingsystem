import * as P from '@radix-ui/react-popover';
import { RotateCcw } from 'lucide-react';
import type { Path } from '../../state/paths';
import { pathKey } from '../../state/paths';
import { seedValue, useChanges, useStore } from '../../state/store';
import { cn } from './cn';

/** True quando algum caminho alterado começa com `path`. */
export function useIsChanged(path: Path): boolean {
  const changes = useChanges();
  const k = pathKey(path);
  return changes.some((c) => {
    const ck = pathKey(c);
    return ck === k || ck.startsWith(k + '.');
  });
}

/** Ponto de valor alterado: mostra o valor do seed e "Desfazer". */
export function ChangeDot({ path, seedText, className }: { path: Path; seedText: string; className?: string }) {
  const changed = useIsChanged(path);
  const resetPath = useStore((s) => s.resetPath);
  const temSeed = seedValue(path) !== undefined;
  if (!changed) return null;
  return (
    <P.Root>
      <P.Trigger asChild>
        <button
          data-edit-ui
          aria-label={`Valor alterado. No plano oficial: ${seedText}. Abrir opções`}
          className={cn('relative inline-flex size-4 items-center justify-center rounded-pill align-middle', className)}
        >
          <span className="size-1.5 rounded-pill bg-blue-500" aria-hidden />
        </button>
      </P.Trigger>
      <P.Portal>
        <P.Content side="top" sideOffset={6} className="z-50 rounded-field border border-border bg-surface-1 p-3 text-small shadow-pop">
          <div className="text-ink-2">
            No plano oficial: <span className="num font-medium text-ink-1">{seedText}</span>
          </div>
          {temSeed && (
            <P.Close asChild>
              <button
                onClick={() => resetPath(path)}
                className="mt-2 inline-flex items-center gap-1.5 rounded-field px-2 py-1 font-medium text-blue-500 hover:bg-blue-50"
              >
                <RotateCcw size={12} strokeWidth={1.5} /> Desfazer
              </button>
            </P.Close>
          )}
        </P.Content>
      </P.Portal>
    </P.Root>
  );
}
