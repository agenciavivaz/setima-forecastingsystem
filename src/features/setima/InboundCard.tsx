import { useState } from 'react';
import { dec1, brl, brlCompact, pct } from '../../domain/format';
import { useResults, useStore } from '../../state/store';
import { EditableNumber } from '../../components/ui/EditableNumber';
import { FunnelStrip } from '../../components/charts/FunnelStrip';
import { seriesColor } from '../../components/charts/theme';
import { CurvesDrawer } from './CurvesDrawer';

const ESPERADO = 'Valor esperado, por isso pode ser fracionado.';

export function InboundCard() {
  const r = useResults();
  const ativo = useStore((s) => s.scenario.setima.inbound.cenarioAtivo);
  const cen = useStore((s) => s.scenario.setima.inbound.cenarios[ativo]);
  const [curvas, setCurvas] = useState(false);
  const m = r.setima.inbound;
  const c = r.setima.inboundCenarios[ativo];
  const base = ['setima', 'inbound', 'cenarios', ativo];
  const cor = seriesColor('inbound');
  return (
    <article className="flex flex-col rounded-card border border-border bg-surface-1 p-5" aria-label="Motor Inbound">
      <header className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span aria-hidden className="size-2.5 rounded-[2px]" style={{ background: cor }} />
            <h3 className="text-h2">Inbound</h3>
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-small text-ink-2">
            <span className="rounded-pill bg-surface-2 px-2 py-0.5">cenário: {cen.nome}</span>
            <span>leads de jan–abr</span>
          </div>
        </div>
      </header>
      <div className="mt-4">
        <FunnelStrip
          cor={cor}
          etapas={[
            { label: 'Leads', valor: c.leads, valorTxt: dec1(c.leads) },
            { label: 'Reuniões', valor: c.reunioes, valorTxt: dec1(c.reunioes), tip: ESPERADO },
            { label: 'Oport.', valor: c.opps, valorTxt: dec1(c.opps), tip: ESPERADO },
            { label: 'Contratos', valor: c.contratos, valorTxt: dec1(c.contratos), tip: ESPERADO },
          ]}
          taxas={[
            <span key="a" className="num" title="Lead → MQL × MQL → reunião ICP">
              {pct(c.leadReuniao, 1)}
            </span>,
            <EditableNumber key="b" path={[...base, 'reuniaoOpp']} formato="pct" label="Reunião para oportunidade, inbound" />,
            <EditableNumber key="c" path={[...base, 'oppGanho']} formato="pct" label="Oportunidade para ganho, inbound" />,
          ]}
        />
      </div>
      <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-border pt-4 sm:grid-cols-3">
        <div className="flex flex-col gap-0.5">
          <span className="text-small text-ink-2">Verba jan–abr</span>
          <span className="num text-body text-ink-1">{brlCompact(c.verba)}</span>
        </div>
        <div className="flex flex-col gap-0.5">
          <span className="text-small text-ink-2">CPL</span>
          <EditableNumber path={[...base, 'cpl']} formato="brl" min={1} label="Custo por lead, inbound" />
        </div>
        <div className="flex flex-col gap-0.5">
          <span className="text-small text-ink-2">Ticket</span>
          <EditableNumber path={['setima', 'inbound', 'ticket']} formato="brlCompact" label="Ticket, inbound" />
        </div>
        <div className="flex flex-col gap-0.5">
          <span className="text-small text-ink-2">Lead → MQL</span>
          <EditableNumber path={[...base, 'leadMql']} formato="pct" label="Lead para MQL, inbound" />
        </div>
        <div className="flex flex-col gap-0.5">
          <span className="text-small text-ink-2">MQL → reunião ICP</span>
          <EditableNumber path={[...base, 'mqlReuniao']} formato="pct" label="MQL para reunião ICP, inbound" />
        </div>
        <div className="flex flex-col gap-0.5">
          <span className="text-small text-ink-2">Custo por reunião</span>
          <span className="num text-body text-ink-1">{brl(m.custoPorReuniao)}</span>
        </div>
      </div>
      <footer className="mt-auto pt-4">
        <div className="flex items-baseline justify-between gap-2">
          <span className="num text-h1 text-ink-1">{brlCompact(m.valor)}</span>
          <span className="text-small text-ink-2">
            pipeline <span className="num text-ink-1">{brlCompact(m.pipeline)}</span>
          </span>
        </div>
        <div className="mt-2 flex items-center gap-3">
          <div className="h-1.5 flex-1 rounded-pill bg-surface-2" aria-hidden>
            <div className="h-full rounded-pill" style={{ width: `${m.peso * 100}%`, background: cor }} />
          </div>
          <span className="num w-[92px] text-right text-small text-ink-2">{pct(m.peso)} do maior</span>
        </div>
        <button data-edit-ui onClick={() => setCurvas(true)} className="mt-3 text-small font-medium text-blue-500 hover:underline">
          Curvas do calendário
        </button>
      </footer>
      <CurvesDrawer open={curvas} onOpenChange={setCurvas} base={['setima', 'inbound', 'curvas']} nome="Inbound" cor={cor} />
    </article>
  );
}
