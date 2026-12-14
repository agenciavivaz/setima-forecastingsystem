import { brlCompact } from '../../domain/format';
import { MESES } from '../../domain/engine';
import { useResults } from '../../state/store';
import { AnimatedNumber } from '../../components/ui/AnimatedNumber';
import { Card, Label } from '../../components/ui/Card';
import { Sparkbars } from '../../components/charts/Sparkbars';
import { Legend } from '../../components/charts/ChartFrame';
import { EditableNumber } from '../../components/ui/EditableNumber';

export function InvestCard() {
  const r = useResults();
  const g = r.grupo;
  const st = r.setima;
  const f = (v: number) => brlCompact(v);
  const series = [
    { key: 'abm', label: 'Mídia ABM', color: 'var(--blue-600)', valores: g.midiaMes.abm, fmt: f },
    { key: 'inbound', label: 'Mídia inbound', color: 'var(--orange-500)', valores: g.midiaMes.inbound, fmt: f },
    { key: 'brandspot', label: 'Mídia Brandspot', color: 'var(--blue-250)', valores: g.midiaMes.brandspot, fmt: f },
    ...(g.midiaMes.s555.some((v) => v > 0) ? [{ key: 's555', label: 'Mídia 555', color: 'var(--blue-100)', valores: g.midiaMes.s555, fmt: f }] : []),
    { key: 'fixos', label: 'Custos fixos', color: 'var(--series-fixed)', valores: g.midiaMes.fixos, fmt: f },
  ];
  return (
    <Card as="section" aria-labelledby="inv-title" className="print-avoid col-span-12 flex flex-col lg:col-span-4">
      <Label>
        <span id="inv-title">Investimento H1 · grupo</span>
      </Label>
      <AnimatedNumber value={g.invest} format={f} className="num mt-2 text-kpi text-ink-1" />
      <div className="mt-1 text-small text-ink-2">
        mídia <span className="num text-ink-1">{f(g.midia)}</span> · fixos rateados <span className="num text-ink-1">{f(g.fixos)}</span>
      </div>
      <div className="mt-4">
        <Legend items={series.map((s) => ({ label: s.label, color: s.color }))} />
      </div>
      <div className="mt-3">
        <Sparkbars series={series} meses={MESES} totais={g.investMes} totalFmt={f} altura={72} />
      </div>
      <p className="mt-auto pt-3 text-small text-ink-2">
        Teto de <EditableNumber path={['setima', 'tetoInvestPct']} formato="pct" label="Teto de investimento, % da meta de novos" /> do valor novo: <span className="num text-ink-1">{f(st.teto)}</span> · folga Sétima{' '}
        <span className={st.folgaTeto < 0 ? 'num font-medium text-critical-text' : 'num text-ink-1'}>{f(st.folgaTeto)}</span>
      </p>
    </Card>
  );
}
