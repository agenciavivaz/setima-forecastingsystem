import { Tip } from '../ui/Tip';
import { StatusBadge } from '../ui/StatusBadge';
import { cn } from '../ui/cn';
import type { Status } from '../../domain/engine';

export interface TimelineItem {
  data: string; // ISO
  dataTxt: string;
  marco: string;
  indicador: string;
  metaTxt: string;
  seAbaixo: string;
  critico?: boolean;
  limiteTxt?: string;
  status?: Status;
}

const INI = Date.UTC(2027, 0, 1);
const FIM = Date.UTC(2027, 5, 30);
const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun'];

/** Linha do tempo de gatilhos jan–jun: pontos numerados e cartões com marco, indicador e meta. */
export function TriggerTimeline({ items }: { items: TimelineItem[] }) {
  const pos = (iso: string) => ((Date.parse(iso + 'T00:00:00Z') - INI) / (FIM - INI)) * 100;
  // pontos na mesma data ficam empilhados
  const vistos: Record<string, number> = {};
  return (
    <div>
      <div className="relative mx-3 mb-8 mt-6 h-10" aria-hidden>
        <div className="absolute inset-x-0 top-5 h-px bg-border-strong" />
        {MESES.map((m, i) => (
          <span key={m} className="absolute top-8 text-small text-ink-2" style={{ left: `${(i / 6) * 100}%` }}>
            {m}
          </span>
        ))}
        {items.map((it, i) => {
          const n = (vistos[it.data] = (vistos[it.data] ?? -1) + 1);
          return (
            <span
              key={i}
              className={cn(
                'absolute flex -translate-x-1/2 items-center justify-center rounded-pill text-[10px] font-semibold',
                it.critico ? 'size-6 bg-blue-600 text-surface-1 ring-4 ring-blue-100' : 'size-5 border border-blue-600 bg-surface-1 text-blue-600',
              )}
              style={{ left: `${pos(it.data)}%`, top: it.critico ? 8 : 10 - n * 22 }}
            >
              {i + 1}
            </span>
          );
        })}
      </div>
      <ol className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((it, i) => (
          <li key={i}>
            <Tip content={<span><span className="font-medium">Se ficar abaixo:</span> {it.seAbaixo}</span>}>
              <div
                tabIndex={0}
                className={cn('h-full rounded-card border p-3 outline-none', it.critico ? 'border-blue-500 bg-blue-50' : 'border-border bg-surface-1')}
                aria-label={`${it.dataTxt}, ${it.marco}. ${it.indicador}: ${it.metaTxt}. Se ficar abaixo: ${it.seAbaixo}`}
              >
                <div className="flex items-center gap-2">
                  <span className={cn('flex size-5 items-center justify-center rounded-pill text-[10px] font-semibold', it.critico ? 'bg-blue-600 text-surface-1' : 'border border-blue-600 text-blue-600')}>{i + 1}</span>
                  <span className="num text-small font-medium text-ink-1">{it.dataTxt}</span>
                  {it.critico && <span className="label-caps text-blue-600">libera a parcela</span>}
                </div>
                <div className="mt-2 text-body font-medium text-ink-1">{it.marco}</div>
                <div className="mt-1 text-small text-ink-2">{it.indicador}</div>
                <div className="num mt-1 text-h2 text-ink-1">{it.metaTxt}</div>
                {it.limiteTxt && <div className="mt-1 text-small text-ink-2">{it.limiteTxt}</div>}
                {it.status && (
                  <div className="mt-2">
                    <StatusBadge status={it.status} label={it.status === 'noPlano' ? 'Plano acima do gatilho' : 'Plano abaixo do gatilho'} />
                  </div>
                )}
              </div>
            </Tip>
          </li>
        ))}
      </ol>
    </div>
  );
}
