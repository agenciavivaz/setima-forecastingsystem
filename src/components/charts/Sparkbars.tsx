import { Tip } from '../ui/Tip';
import { TooltipBox, type TipRow } from './ChartTooltip';

export interface SparkSerie {
  key: string;
  label: string;
  color: string;
  valores: number[];
  fmt: (v: number) => string;
}

/** Minigráfico de barras empilhadas por mês (2 px entre segmentos; raio só na ponta). */
export function Sparkbars({ series, meses, totais, totalFmt, altura = 64 }: { series: SparkSerie[]; meses: readonly string[]; totais: number[]; totalFmt: (v: number) => string; altura?: number }) {
  const max = Math.max(...totais, 1e-9);
  return (
    <div className="flex items-end gap-2" style={{ height: altura + 18 }}>
      {meses.map((m, i) => {
        const rows: TipRow[] = series.filter((s) => s.valores[i] > 0).map((s) => ({ label: s.label, value: s.fmt(s.valores[i]), color: s.color }));
        rows.push({ label: 'Total', value: totalFmt(totais[i]), strong: true });
        const vis = series.filter((s) => s.valores[i] > 0);
        return (
          <Tip key={m} content={<TooltipBox title={m} rows={rows} />}>
            <button type="button" aria-label={`${m}: ${totalFmt(totais[i])}`} className="flex h-full flex-1 flex-col items-stretch justify-end gap-1">
              <div className="flex flex-col-reverse gap-[2px]" style={{ height: (totais[i] / max) * altura }}>
                {vis.map((s, j) => (
                  <div
                    key={s.key}
                    className={j === vis.length - 1 ? 'rounded-t-[4px]' : ''}
                    style={{ background: s.color, height: `${(s.valores[i] / totais[i]) * 100}%`, minHeight: 1 }}
                  />
                ))}
              </div>
              <span className="text-center text-small text-ink-2">{m}</span>
            </button>
          </Tip>
        );
      })}
    </div>
  );
}
