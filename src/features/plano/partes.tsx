import type { ReactNode } from 'react';
import { Card, Label } from '../../components/ui/Card';
import { EditableNumber } from '../../components/ui/EditableNumber';
import { cn } from '../../components/ui/cn';
import { brlCompact, pct } from '../../domain/format';
import type { Investimento } from '../../domain/plano';
import type { Path } from '../../state/paths';

export function Numero({ label, children, sub }: { label: string; children: ReactNode; sub?: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <Label>{label}</Label>
      <div className="num text-kpi text-ink-1">{children}</div>
      {sub && <div className="text-small text-ink-2">{sub}</div>}
    </div>
  );
}

export function Secao({ titulo, children, extra, id }: { titulo: string; children: ReactNode; extra?: ReactNode; id: string }) {
  return (
    <Card as="section" aria-labelledby={id} className="flex flex-col gap-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id={id} className="text-h2">
          {titulo}
        </h2>
        {extra && <div className="text-small text-ink-2">{extra}</div>}
      </div>
      {children}
    </Card>
  );
}

/** Investimento de aquisição: mídia + custo fixo rateado, e o percentual sobre a receita. */
export function InvestimentoTexto({ inv, teto }: { inv: Investimento; teto?: number }) {
  const acima = teto !== undefined && inv.pctReceita > teto + 1e-9;
  return (
    <>
      {brlCompact(inv.midia)} de mídia + {brlCompact(inv.fixoRateado)} de custo fixo ·{' '}
      <span className={cn(teto !== undefined && (acima ? 'text-critical-text' : 'text-good-text'))}>{pct(inv.pctReceita, 1)} da receita</span>
    </>
  );
}

export function Campo({ label, path, formato, min, max, nullable }: { label: string; path: Path; formato: 'brlCompact' | 'pct' | 'int' | 'brl'; min?: number; max?: number; nullable?: boolean }) {
  return (
    <div>
      <dt className="text-ink-2">{label}</dt>
      <dd className="text-h2">
        <EditableNumber path={path} formato={formato} label={label} min={min} max={max} nullable={nullable} />
      </dd>
    </div>
  );
}

export const th = 'px-3 py-2 text-left font-medium text-ink-2 label-caps';
export const td = 'px-3 py-2 align-top';
export const tdNum = 'px-3 py-2 align-top text-right num whitespace-nowrap';
