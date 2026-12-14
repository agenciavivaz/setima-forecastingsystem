import { MESES } from '../domain/engine';
import { cn } from '../components/ui/cn';

/** Tabela de marcos mensais simples (acumulado no fim do mês). */
export function MarcosTabela({ titulo, linhas }: { titulo: string; linhas: [string, number[], (v: number) => string][] }) {
  return (
    <div className="overflow-x-auto rounded-card border border-border bg-surface-1">
      <table className="w-full min-w-[640px] border-collapse text-body">
        <caption className="px-5 pt-4 text-left text-h2 text-ink-1">{titulo}</caption>
        <thead>
          <tr className="text-small text-ink-2">
            <th scope="col" className="px-5 py-2 text-left font-medium">
              Indicador
            </th>
            {MESES.map((m) => (
              <th key={m} scope="col" className="px-3 py-2 text-right font-medium">
                {m}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {linhas.map(([k, vs, f]) => (
            <tr key={k} className="border-t border-border">
              <th scope="row" className="px-5 py-2 text-left font-normal text-ink-1">
                {k}
              </th>
              {vs.map((v, i) => (
                <td key={i} className={cn('num px-3 py-2 text-right text-ink-1')}>
                  {f(v)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Stat({ label, children, sub }: { label: string; children: React.ReactNode; sub?: React.ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-2 rounded-card border border-border bg-surface-1 p-4">
      <div className="label-caps text-ink-2">{label}</div>
      <div className="num text-kpi text-ink-1">{children}</div>
      {sub && <div className="text-small text-ink-2">{sub}</div>}
    </div>
  );
}
