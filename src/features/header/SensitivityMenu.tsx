import * as P from '@radix-ui/react-popover';
import { ChevronDown, SlidersHorizontal } from 'lucide-react';
import { SENSIBILIDADES } from '../../domain/engine';
import { brlCompact } from '../../domain/format';
import { useEfeitosSens, useStore } from '../../state/store';
import { Toggle } from '../../components/ui/Toggle';
import { HBars } from '../../components/charts/HBars';
import { cn } from '../../components/ui/cn';

export function SensitivityMenu() {
  const sens = useStore((s) => s.sens);
  const toggle = useStore((s) => s.toggleSens);
  const clear = useStore((s) => s.clearSens);
  const efeitos = useEfeitosSens();
  return (
    <P.Root>
      <P.Trigger asChild>
        <button aria-label={sens.length ? `Sensibilidade: ${sens.length} ativas` : 'Sensibilidade'} className={cn('inline-flex items-center gap-1.5 rounded-pill border p-2 text-body sm:px-3 sm:py-1.5', sens.length ? 'border-blue-500 bg-blue-50 text-blue-600' : 'border-border-strong text-ink-1 hover:bg-surface-2')}>
          <SlidersHorizontal size={16} strokeWidth={1.5} />
          <span className="hidden lg:inline">{sens.length ? `Sensibilidade: ${sens.length} ${sens.length > 1 ? 'ativas' : 'ativa'}` : 'Sensibilidade'}</span>
          {sens.length > 0 && <span className="num lg:hidden">{sens.length}</span>}
          <ChevronDown size={14} strokeWidth={1.5} className="hidden sm:block" />
        </button>
      </P.Trigger>
      <P.Portal>
        <P.Content align="end" sideOffset={8} className="z-50 w-[520px] max-w-[calc(100vw-24px)] rounded-card border border-border bg-surface-1 p-4 shadow-pop">
          <div className="mb-1 flex items-center justify-between">
            <div className="text-h2">Cenários rápidos</div>
            {sens.length > 0 && (
              <button onClick={clear} className="rounded-field px-2 py-1 text-small font-medium text-blue-500 hover:bg-blue-50">
                Desligar todos
              </button>
            )}
          </div>
          <p className="mb-3 text-small text-ink-2">Aplicam-se por cima do cenário, sem mexer nos valores editados, e não vão para o seed exportado.</p>
          <ul className="divide-y divide-border">
            {SENSIBILIDADES.map((d) => (
              <li key={d.id} className="flex items-start justify-between gap-4 py-2.5">
                <div className="min-w-0">
                  <div className="text-body font-medium text-ink-1">{d.nome}</div>
                  <div className="text-small text-ink-2">{d.descricao}</div>
                  <div className="text-small text-ink-2">Fonte: {d.fonte}</div>
                </div>
                <Toggle checked={sens.includes(d.id)} onChange={() => toggle(d.id)} label={d.nome} />
              </li>
            ))}
          </ul>
          <div className="mt-4 border-t border-border pt-3">
            <div className="mb-2 text-small font-medium text-ink-1">Efeito de cada um, isolado, no valor de contratos novos</div>
            <HBars
              items={efeitos.map((e) => ({
                key: e.id,
                label: e.nome,
                valor: e.delta,
                valorTxt: (e.delta >= 0 ? '+' : '') + brlCompact(e.delta),
                tip: `Contratos novos: ${brlCompact(e.valor)}`,
                cor: e.delta < 0 ? 'var(--series-fixed)' : 'var(--blue-600)',
                ativo: sens.includes(e.id),
              }))}
            />
          </div>
        </P.Content>
      </P.Portal>
    </P.Root>
  );
}
