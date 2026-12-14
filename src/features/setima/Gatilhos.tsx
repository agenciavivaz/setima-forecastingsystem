import type { GatilhoResult } from '../../domain/engine';
import { brlCompact, dataCurta, fmt, pct } from '../../domain/format';
import { useResults } from '../../state/store';
import { SectionHeader } from '../../components/ui/Card';
import { TriggerTimeline, type TimelineItem } from '../../components/charts/TriggerTimeline';

export function toTimeline(gs: GatilhoResult[]): TimelineItem[] {
  return gs.map((g) => ({
    data: g.data,
    dataTxt: dataCurta(g.data),
    marco: g.marco,
    indicador: g.indicador,
    metaTxt: g.formato === 'brl' ? brlCompact(g.meta) : fmt(g.meta, g.formato),
    seAbaixo: g.seAbaixo,
    critico: g.critico,
    status: g.status,
    limiteTxt:
      g.limite !== undefined ? `${g.limiteTexto} ${g.formato === 'brl' ? brlCompact(g.limite, { miDigits: 0 }) : g.formato === 'pct' ? pct(g.limite) : fmt(g.limite, g.formato)}` : undefined,
  }));
}

export function Gatilhos() {
  const r = useResults();
  return (
    <section aria-labelledby="sec-e" className="print-avoid">
      <SectionHeader letra="E" titulo="Gatilhos de decisão" id="sec-e" />
      <div className="rounded-card border border-border bg-surface-1 p-6">
        <TriggerTimeline items={toTimeline(r.setima.gatilhos)} />
      </div>
    </section>
  );
}
