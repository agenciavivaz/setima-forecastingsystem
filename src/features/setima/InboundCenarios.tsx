import { Check } from 'lucide-react';
import { MESES } from '../../domain/engine';
import { brlCompact, dec1, int } from '../../domain/format';
import type { InboundCenarioId } from '../../domain/types';
import { useResults, useStore } from '../../state/store';
import { EditableNumber } from '../../components/ui/EditableNumber';
import { SectionHeader, Nota } from '../../components/ui/Card';
import { cn } from '../../components/ui/cn';

const IDS: InboundCenarioId[] = ['piso', 'meio', 'plano'];

function Linha({ rotulo, valor, taxa, forte }: { rotulo: string; valor: string; taxa?: React.ReactNode; forte?: boolean }) {
  return (
    <>
      {taxa && (
        <div className="flex items-center gap-2 py-1 pl-3 text-small text-ink-2">
          <span aria-hidden>↓</span>
          {taxa}
        </div>
      )}
      <div className="flex items-baseline justify-between border-b border-border py-1.5 last:border-0">
        <span className="text-small text-ink-2">{rotulo}</span>
        <span className={cn('num', forte ? 'text-h2 text-ink-1' : 'text-body text-ink-1')}>{valor}</span>
      </div>
    </>
  );
}

export function InboundCenarios() {
  const r = useResults();
  const ativo = useStore((s) => s.scenario.setima.inbound.cenarioAtivo);
  const set = useStore((s) => s.set);
  const st = r.setima;
  return (
    <section aria-labelledby="sec-b" className="print-avoid">
      <SectionHeader letra="B" titulo="Inbound: cenários" id="sec-b" />
      <div role="radiogroup" aria-label="Cenário de inbound que entra no plano" className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {IDS.map((id) => {
          const c = st.inboundCenarios[id];
          const on = id === ativo;
          const base = ['setima', 'inbound', 'cenarios', id];
          const nome = c.nome;
          return (
            <div key={id} className={cn('rounded-card border bg-surface-1 p-5', on ? 'border-[1.5px] border-blue-500' : 'border-border')}>
              <div className="mb-3 flex items-start justify-between gap-2">
                <h3 className="text-h2">{nome}</h3>
                <button
                  role="radio"
                  aria-checked={on}
                  onClick={() => set(['setima', 'inbound', 'cenarioAtivo'], id)}
                  className={cn(
                    'inline-flex shrink-0 items-center gap-1 rounded-pill px-2.5 py-0.5 text-small font-medium',
                    on ? 'bg-blue-500 text-surface-1' : 'border border-border-strong text-ink-2 hover:bg-surface-2',
                  )}
                >
                  {on && <Check size={12} strokeWidth={2} />}
                  {on ? 'No plano' : 'Usar no plano'}
                </button>
              </div>
              <Linha rotulo="Verba jan–abr" valor={brlCompact(c.verba)} />
              <Linha rotulo="Leads" valor={int(c.leads)} taxa={<>CPL <EditableNumber path={[...base, 'cpl']} formato="brl" min={1} label={`CPL, ${nome}`} /></>} />
              <Linha rotulo="MQL" valor={dec1(c.mql)} taxa={<EditableNumber path={[...base, 'leadMql']} formato="pct" label={`Lead para MQL, ${nome}`} />} />
              <Linha rotulo="Reuniões ICP" valor={dec1(c.reunioes)} taxa={<EditableNumber path={[...base, 'mqlReuniao']} formato="pct" label={`MQL para reunião ICP, ${nome}`} />} />
              <Linha rotulo="Oportunidades" valor={dec1(c.opps)} taxa={<EditableNumber path={[...base, 'reuniaoOpp']} formato="pct" label={`Reunião para oportunidade, ${nome}`} />} />
              <Linha rotulo="Contratos" valor={dec1(c.contratos)} taxa={<EditableNumber path={[...base, 'oppGanho']} formato="pct" label={`Oportunidade para ganho, ${nome}`} />} />
              <Linha rotulo="Valor" valor={brlCompact(c.valor)} forte />
            </div>
          );
        })}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 rounded-card border border-border bg-surface-1 px-5 py-3">
        <span className="text-small text-ink-2">Leads por mês ({st.inboundCenarios[ativo].nome.split(':')[0]})</span>
        <ul className="flex flex-wrap gap-x-5 gap-y-1">
          {MESES.map((m, i) => (
            <li key={m} className={cn('text-body', st.leadsContam[i] ? 'text-ink-1' : 'text-ink-disabled')}>
              <span className="text-small text-ink-2">{m}</span> <span className="num">{int(st.leadsNoMes[i])}</span>
            </li>
          ))}
        </ul>
        <span className="text-small text-ink-disabled">mai–jun: não fecham no H1</span>
      </div>
      <Nota className="mt-2">Só contam os leads gerados de janeiro a abril; os de maio e junho não fecham até 30/06.</Nota>
    </section>
  );
}
