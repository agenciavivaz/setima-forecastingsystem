// Estilo compartilhado dos gráficos Recharts: só tokens, grade e eixos recessivos (PRD §9.5).
export const AXIS_TICK = { fill: 'var(--ink-3)', fontSize: 12 } as const;
export const axisProps = { axisLine: false, tickLine: false, tick: AXIS_TICK } as const;
export const GRID = { stroke: 'var(--grid)', vertical: false, strokeWidth: 1 } as const;
export const seriesColor = (id: string) => `var(--series-${id}, var(--blue-500))`;
