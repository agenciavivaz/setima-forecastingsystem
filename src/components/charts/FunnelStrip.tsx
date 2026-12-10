import type { ReactNode } from 'react';
import { Tip } from '../ui/Tip';
import { cn } from '../ui/cn';

export interface Etapa {
  label: string;
  valor: number;
  valorTxt: string;
  tip?: string;
}

/** Funil horizontal afilado: barras decrescentes e taxas (editáveis) entre as etapas. */
export function FunnelStrip({ etapas, taxas, cor, inativo, altura = 44 }: { etapas: Etapa[]; taxas: ReactNode[]; cor: string; inativo?: boolean; altura?: number }) {
  const max = Math.max(...etapas.map((e) => e.valor), 1e-9);
  return (
    <div className={cn('flex items-end gap-1', inativo && 'opacity-50')}>
      {etapas.map((e, i) => {
        const h = Math.max(3, Math.sqrt(e.valor / max) * altura);
        return (
          <div key={e.label} className="contents">
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <div className="label-caps truncate text-ink-2">{e.label}</div>
              {e.tip ? (
                <Tip content={e.tip}>
                  <span tabIndex={0} className="num w-fit cursor-help text-h2 text-ink-1">
                    {e.valorTxt}
                  </span>
                </Tip>
              ) : (
                <span className="num text-h2 text-ink-1">{e.valorTxt}</span>
              )}
              <div className="flex items-end" style={{ height: altura }}>
                <div className="w-full rounded-t-[4px] transition-[height] duration-250 ease-out" style={{ height: h, background: cor }} />
              </div>
            </div>
            {i < taxas.length && (
              <div className="flex shrink-0 flex-col items-center pb-1 text-small text-ink-2" style={{ height: altura + 2 }}>
                <span className="mt-auto">{taxas[i]}</span>
                <span aria-hidden className="text-ink-2">→</span>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
