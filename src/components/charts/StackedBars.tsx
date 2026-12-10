import { Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { TooltipBox } from './ChartTooltip';
import { axisProps, GRID } from './theme';

export interface StackSerie {
  key: string;
  label: string;
  color: string;
}

type Row = Record<string, number | string>;

/**
 * Barras mensais empilhadas (Recharts). 2 px de superfície entre segmentos (stroke),
 * raio de 4 px só na ponta (último segmento), total no topo (rótulo direto).
 */
export function StackedBars({
  data,
  series,
  xKey = 'mes',
  totalKey = 'total',
  fmt,
  fmtAxis,
  height = 220,
  barSize = 28,
  dimmed,
}: {
  data: Row[];
  series: StackSerie[];
  xKey?: string;
  totalKey?: string;
  fmt: (v: number) => string;
  fmtAxis: (v: number) => string;
  height?: number;
  barSize?: number;
  /** Índices de linhas fora da janela (desenhadas mais claras). */
  dimmed?: number[];
}) {
  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 22, right: 8, bottom: 0, left: 0 }} barCategoryGap="28%">
          <CartesianGrid {...GRID} />
          <XAxis dataKey={xKey} {...axisProps} dy={6} />
          <YAxis {...axisProps} width={56} tickFormatter={fmtAxis} />
          <Tooltip
            cursor={{ fill: 'var(--surface-2)' }}
            isAnimationActive={false}
            content={({ active, payload, label }) =>
              active && payload?.length ? (
                <TooltipBox
                  title={String(label)}
                  rows={[
                    ...series
                      .slice()
                      .reverse()
                      .map((s) => ({ label: s.label, value: fmt(Number((payload[0].payload as Row)[s.key] ?? 0)), color: s.color })),
                    { label: 'Total', value: fmt(Number((payload[0].payload as Row)[totalKey] ?? 0)), strong: true },
                  ]}
                />
              ) : null
            }
          />
          {series.map((s, i) => (
            <Bar
              key={s.key}
              dataKey={s.key}
              stackId="a"
              fill={s.color}
              stroke="var(--surface-1)"
              strokeWidth={2}
              barSize={barSize}
              radius={i === series.length - 1 ? [4, 4, 0, 0] : 0}
              isAnimationActive
              animationDuration={250}
              fillOpacity={1}
              shape={dimmed ? undefined : undefined}
            >
              {i === series.length - 1 && (
                <LabelList dataKey={totalKey} position="top" offset={6} formatter={(v: unknown) => fmt(Number(v))} style={{ fill: 'var(--ink-1)', fontSize: 12, fontVariantNumeric: 'tabular-nums' }} />
              )}
            </Bar>
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
