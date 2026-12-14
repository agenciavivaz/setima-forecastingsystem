import type { ReactNode } from 'react';
import type { Status } from '../../domain/engine';
import { AnimatedNumber } from './AnimatedNumber';
import { StatusBadge } from './StatusBadge';
import { Tip } from './Tip';
import { cn } from './cn';

export function KpiTile({
  label,
  value,
  format,
  sub,
  status,
  delta,
  tip,
  className,
}: {
  label: string;
  value: number;
  format: (v: number) => string;
  sub?: ReactNode;
  status?: Status;
  /** Diferença contra o seed, já formatada (ex.: "+R$ 0,4 mi vs seed"). */
  delta?: string | null;
  tip?: ReactNode;
  className?: string;
}) {
  const valor = <AnimatedNumber value={value} format={format} className="num text-kpi text-ink-1" />;
  return (
    <div className={cn('flex min-w-0 flex-col gap-2 rounded-card border border-border bg-surface-1 p-4', className)}>
      <div className="label-caps text-ink-2">{label}</div>
      <div className="flex items-baseline gap-2">
        {tip ? (
          <Tip content={tip}>
            <span tabIndex={0} className="cursor-help rounded-[4px]">
              {valor}
            </span>
          </Tip>
        ) : (
          valor
        )}
      </div>
      {sub && <div className="text-small text-ink-2">{sub}</div>}
      {(status || delta) && (
        <div className="mt-auto flex flex-wrap items-center gap-2">
          {status && <StatusBadge status={status} />}
          {delta && <span className="num text-small text-ink-2">{delta}</span>}
        </div>
      )}
    </div>
  );
}
