import { brlCompact, dec1, int } from '../../domain/format';
import { useResults, useStore } from '../../state/store';
import { SectionHeader } from '../../components/ui/Card';
import { MotorCard } from './MotorCard';
import { InboundCard } from './InboundCard';

const NOTA_EVENTOS = 'Subconjunto das contas de montadoras (expositoras da Agrishow); não soma no total de contas. Contrato precisa fechar até 15/03.';

export function Motores() {
  const motores = useStore((s) => s.scenario.setima.motores);
  const r = useResults();
  const t = r.setima.totais;
  return (
    <section aria-labelledby="sec-a" className="print-avoid">
      <SectionHeader letra="A" titulo="Motores de aquisição" id="sec-a" />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {motores.map((m, i) => (
          <MotorCard key={m.id} motor={m} idx={i} r={r.setima.motores[i]} notaFixa={m.id === 'eventos' ? NOTA_EVENTOS : undefined} />
        ))}
        <InboundCard />
      </div>
      <div className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3 rounded-card border border-border bg-surface-2 px-5 py-4 sm:grid-cols-4 lg:grid-cols-7">
        {[
          ['Contas em ABM', int(t.contasAbm)],
          ['Reuniões', dec1(t.reunioes)],
          ['Oportunidades', dec1(t.opps)],
          ['Contratos', dec1(t.contratos)],
          ['Valor', brlCompact(t.valor)],
          ['Ticket médio', brlCompact(t.ticketMedio)],
          ['Contra a meta de novos', (t.difMeta >= 0 ? '+' : '') + brlCompact(t.difMeta)],
        ].map(([k, v]) => (
          <div key={k}>
            <div className="label-caps text-ink-2">{k}</div>
            <div className="num mt-1 text-h2 text-ink-1">{v}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
