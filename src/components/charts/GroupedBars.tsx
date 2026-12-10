import { Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { TooltipBox } from './ChartTooltip';
import { axisProps, GRID } from './theme';

type Row = Record<string, number | string>;

/** Barras lado a lado por mês (2 px entre barras vizinhas), com um rótulo extra acima do grupo. */
export function GroupedBars({
  data,
  series,
  fmt,
  topLabelKey,
  topLabelFmt,
  extraTip,
  height = 220,
}: {
  data: Row[];
  series: { key: string; label: string; color: string }[];
  fmt: (v: number) => string;
  topLabelKey?: string;
  topLabelFmt?: (v: number) => string;
  extraTip?: (row: Row) => { label: string; value: string } | null;
  height?: number;
}) {
  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 24, right: 8, bottom: 0, left: 0 }} barGap={2} barCategoryGap="30%">
          <CartesianGrid {...GRID} />
          <XAxis dataKey="mes" {...axisProps} dy={6} />
          <YAxis {...axisProps} width={40} />
          <Tooltip
            cursor={{ fill: 'var(--surface-2)' }}
            isAnimationActive={false}
            content={({ active, payload, label }) => {
              if (!active || !payload?.length) return null;
              const row = payload[0].payload as Row;
              const extra = extraTip?.(row);
              return (
                <TooltipBox
                  title={String(label)}
                  rows={[...series.map((s) => ({ label: s.label, value: fmt(Number(row[s.key])), color: s.color })), ...(extra ? [extra] : [])]}
                />
              );
            }}
          />
          {series.map((s, i) => (
            <Bar key={s.key} dataKey={s.key} fill={s.color} radius={[4, 4, 0, 0]} maxBarSize={22} animationDuration={250}>
              {i === 0 && series.length > 1 && topLabelKey && topLabelFmt && (
                <LabelList
                  dataKey={topLabelKey}
                  content={(p) => {
                    const { x, y, width, height, value } = p as { x?: number | string; y?: number | string; width?: number | string; height?: number | string; value?: unknown };
                    if (value == null || !Number(value) || !Number(height)) return null;
                    const cx = Number(x) + Number(width) + 1; // centro do grupo de 2 barras
                    return (
                      <text x={cx} y={Number(y) - 8} textAnchor="middle" fill="var(--ink-2)" fontSize={12} className="num">
                        {topLabelFmt(Number(value))}
                      </text>
                    );
                  }}
                />
              )}
            </Bar>
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
