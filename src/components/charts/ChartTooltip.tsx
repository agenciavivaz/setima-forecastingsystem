import type { ReactNode } from 'react';

export interface TipRow {
  label: string;
  value: string;
  color?: string;
  texture?: boolean;
  strong?: boolean;
}

/** Conteúdo de tooltip padrão para Recharts e para as peças em SVG/HTML. */
export function TooltipBox({ title, rows, foot }: { title: string; rows: TipRow[]; foot?: ReactNode }) {
  return (
    <div className="min-w-[180px] rounded-field border border-border bg-surface-1 px-3 py-2 text-small shadow-pop">
      <div className="mb-1 font-medium text-ink-1">{title}</div>
      <ul className="space-y-0.5">
        {rows.map((r) => (
          <li key={r.label} className="flex items-center justify-between gap-4">
            <span className="inline-flex items-center gap-1.5 text-ink-2">
              {r.color && <span aria-hidden className={r.texture ? 'texture-extra inline-block size-2 rounded-[2px]' : 'inline-block size-2 rounded-[2px]'} style={r.texture ? undefined : { background: r.color }} />}
              {r.label}
            </span>
            <span className={r.strong ? 'num font-semibold text-ink-1' : 'num text-ink-1'}>{r.value}</span>
          </li>
        ))}
      </ul>
      {foot && <div className="mt-1 border-t border-border pt-1 text-ink-2">{foot}</div>}
    </div>
  );
}
