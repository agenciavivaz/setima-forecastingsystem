import { CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis, LabelList } from 'recharts';
import { TooltipBox } from './ChartTooltip';
import { axisProps, GRID } from './theme';

export interface LineSerie {
  key: string;
  label: string;
  color: string;
  /** Rotula todos os marcadores (só para a série principal). */
  rotular?: boolean;
}

type Row = Record<string, number | string>;

/** Linhas acumuladas com a meta como linha tracejada (PRD §9.5). Crosshair + tooltip do mês. */
export function CumulativeLine({
  data,
  series,
  meta,
  metaTxt,
  fmt,
  fmtAxis,
  fmtLabel,
  height = 260,
}: {
  data: Row[];
  series: LineSerie[];
  meta?: number;
  metaTxt?: string;
  fmt: (v: number) => string;
  fmtAxis: (v: number) => string;
  fmtLabel?: (v: number) => string;
  height?: number;
}) {
  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 24, right: 40, bottom: 0, left: 0 }}>
          <CartesianGrid {...GRID} />
          <XAxis dataKey="mes" {...axisProps} dy={6} padding={{ left: 16, right: 16 }} />
          <YAxis {...axisProps} width={56} tickFormatter={fmtAxis} domain={[0, (max: number) => Math.max(max, meta ?? 0) * 1.08]} />
          <Tooltip
            isAnimationActive={false}
            cursor={{ stroke: 'var(--ink-3)', strokeWidth: 1 }}
            content={({ active, payload, label }) =>
              active && payload?.length ? (
                <TooltipBox
                  title={String(label)}
                  rows={series.map((s) => ({ label: s.label, value: fmt(Number((payload[0].payload as Row)[s.key] ?? 0)), color: s.color }))}
                  foot={meta !== undefined && metaTxt ? metaTxt : undefined}
                />
              ) : null
            }
          />
          {meta !== undefined && (
            <ReferenceLine
              y={meta}
              stroke="var(--ink-2)"
              strokeDasharray="4 4"
              strokeWidth={1}
              label={{ value: metaTxt, position: 'insideTopLeft', fill: 'var(--ink-2)', fontSize: 12, dy: -16 }}
            />
          )}
          {series.map((s) => (
            <Line
              key={s.key}
              dataKey={s.key}
              stroke={s.color}
              strokeWidth={2}
              type="linear"
              dot={s.rotular ? { r: 4, fill: s.color, stroke: 'var(--surface-1)', strokeWidth: 2 } : false}
              activeDot={{ r: 5, stroke: 'var(--surface-1)', strokeWidth: 2 }}
              isAnimationActive
              animationDuration={250}
            >
              {s.rotular && fmtLabel && (
                <LabelList dataKey={s.key} position="top" offset={10} formatter={(v: unknown) => fmtLabel(Number(v))} style={{ fill: 'var(--ink-1)', fontSize: 12, fontWeight: 500 }} />
              )}
            </Line>
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
