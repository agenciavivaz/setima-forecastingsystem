import { useId, useState, type ReactNode } from 'react';
import { Table2, BarChart3 } from 'lucide-react';
import { cn } from '../ui/cn';

export interface LegendItem {
  label: string;
  color: string;
  texture?: boolean;
  line?: boolean;
  dashed?: boolean;
}

export interface TableData {
  head: string[];
  rows: (string | number)[][];
  /** Colunas numéricas alinhadas à direita (padrão: todas menos a primeira). */
  numericFrom?: number;
}

export function Legend({ items }: { items: LegendItem[] }) {
  if (items.length < 2) return null;
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-small text-ink-2">
      {items.map((i) => (
        <li key={i.label} className="inline-flex items-center gap-1.5">
          {i.line ? (
            <span
              aria-hidden
              className="inline-block h-0 w-4 border-t-2"
              style={{ borderColor: i.color, borderTopStyle: i.dashed ? 'dashed' : 'solid', borderTopWidth: i.dashed ? 1 : 2 }}
            />
          ) : (
            <span aria-hidden className={cn('inline-block size-2.5 rounded-[2px]', i.texture && 'texture-extra')} style={i.texture ? undefined : { background: i.color }} />
          )}
          {i.label}
        </li>
      ))}
    </ul>
  );
}

export function DataTable({ table, caption }: { table: TableData; caption: string }) {
  const nf = table.numericFrom ?? 1;
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-small">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="bg-surface-2">
            {table.head.map((h, i) => (
              <th key={i} scope="col" className={cn('px-3 py-2 font-medium text-ink-2', i >= nf ? 'text-right' : 'text-left')}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((r, ri) => (
            <tr key={ri} className="border-b border-border last:border-0">
              {r.map((c, ci) =>
                ci === 0 ? (
                  <th key={ci} scope="row" className="px-3 py-2 text-left font-normal text-ink-1">
                    {c}
                  </th>
                ) : (
                  <td key={ci} className={cn('num px-3 py-2 text-ink-1', ci >= nf ? 'text-right' : 'text-left')}>
                    {c}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Moldura de gráfico: título descritivo, legenda acima à esquerda e "Ver como tabela". */
export function ChartFrame({
  title,
  legend,
  table,
  children,
  aside,
  className,
}: {
  title: string;
  legend?: LegendItem[];
  table: TableData;
  children: ReactNode;
  aside?: ReactNode;
  className?: string;
}) {
  const [asTable, setAsTable] = useState(false);
  const id = useId();
  return (
    <figure className={cn('m-0 min-w-0', className)} aria-labelledby={id}>
      <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
        <figcaption id={id} className="text-h2 text-ink-1">
          {title}
        </figcaption>
        <div className="flex items-center gap-3">
          {aside}
          <button
            data-edit-ui
            onClick={() => setAsTable((v) => !v)}
            aria-pressed={asTable}
            className="inline-flex items-center gap-1.5 rounded-field px-2 py-1 text-small text-ink-2 hover:bg-surface-2 hover:text-ink-1"
          >
            {asTable ? <BarChart3 size={14} strokeWidth={1.5} /> : <Table2 size={14} strokeWidth={1.5} />}
            {asTable ? 'Ver gráfico' : 'Ver como tabela'}
          </button>
        </div>
      </div>
      {legend && !asTable && (
        <div className="mb-3">
          <Legend items={legend} />
        </div>
      )}
      {asTable ? <DataTable table={table} caption={title} /> : children}
    </figure>
  );
}
