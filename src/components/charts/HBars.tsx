import { Tip } from '../ui/Tip';
import { cn } from '../ui/cn';

export interface HBarItem {
  key: string;
  label: string;
  valor: number;
  valorTxt: string;
  tip?: string;
  cor?: string;
  ativo?: boolean;
}

/** Barras horizontais com valor no fim (rótulo direto); suporta valores negativos a partir do zero. */
export function HBars({ items, max }: { items: HBarItem[]; max?: number }) {
  const m = max ?? Math.max(...items.map((i) => Math.abs(i.valor)), 1e-9);
  const temNeg = items.some((i) => i.valor < 0);
  return (
    <ul className="space-y-2">
      {items.map((i) => {
        const w = (Math.abs(i.valor) / m) * (temNeg ? 50 : 100);
        const barra = (
          <div className="relative h-3 w-full">
            {temNeg && <div className="absolute inset-y-[-3px] left-1/2 w-px bg-border-strong" />}
            <div
              className="absolute inset-y-0 transition-[width] duration-250 ease-out"
              style={{
                width: `${w}%`,
                left: temNeg ? (i.valor < 0 ? `${50 - w}%` : '50%') : 0,
                background: i.cor ?? 'var(--blue-500)',
                borderRadius: i.valor < 0 ? '4px 0 0 4px' : '0 4px 4px 0',
              }}
            />
          </div>
        );
        return (
          <li key={i.key} className="grid grid-cols-[minmax(120px,190px)_1fr_auto] items-center gap-3">
            <span className={cn('truncate text-small', i.ativo ? 'font-medium text-ink-1' : 'text-ink-2')}>{i.label}</span>
            {i.tip ? (
              <Tip content={i.tip}>
                <span tabIndex={0} aria-label={`${i.label}: ${i.valorTxt}`}>
                  {barra}
                </span>
              </Tip>
            ) : (
              barra
            )}
            <span className="num w-[84px] text-right text-small text-ink-1">{i.valorTxt}</span>
          </li>
        );
      })}
    </ul>
  );
}
