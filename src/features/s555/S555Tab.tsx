import { brl, brlCompact, dec1, int, pct } from '../../domain/format';
import { useResults } from '../../state/store';
import { EditableNumber } from '../../components/ui/EditableNumber';
import { SectionHeader, Nota } from '../../components/ui/Card';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { TriggerTimeline } from '../../components/charts/TriggerTimeline';
import { MonthGrid } from '../setima/MidiaMes';
import { toTimeline } from '../setima/Gatilhos';
import { MarcosTabela, Stat } from '../MarcaParts';

export function S555Tab() {
  const r = useResults();
  const x = r.s555;
  return (
    <div className="space-y-12">
      <section aria-labelledby="s5-a">
        <SectionHeader letra="A" titulo="555 Studios: reportado à parte" id="s5-a" />
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
          <Stat label="Meta H1" sub={<StatusBadge status={x.status} label={`${pct(x.pctMeta)} · ${x.status === 'noPlano' ? 'No plano' : x.status === 'atencao' ? 'Atenção' : 'Abaixo'}`} />}>
            <EditableNumber path={['s555', 'meta']} formato="brlCompact" label="Meta H1, 555 Studios" />
          </Stat>
          <Stat label="Plano" sub={`${dec1(x.contratos)} contratos`}>
            {brlCompact(x.valor)}
          </Stat>
          <Stat label="Propostas decididas" sub="no semestre">
            {int(x.propostas)}
          </Stat>
          <Stat label="Taxa de ganho" sub={<>2026: <EditableNumber path={['s555', 'taxaGanho2026']} formato="pct" label="Taxa de ganho em 2026, 555" /></>}>
            <EditableNumber path={['s555', 'taxaGanhoMeta']} formato="pct" label="Taxa de ganho meta, 555" />
          </Stat>
          <Stat label="Ticket médio">
            <EditableNumber path={['s555', 'ticket']} formato="brlCompact" label="Ticket médio, 555" />
          </Stat>
          <Stat label="Investimento H1" sub={x.midiaADefinir ? 'só fixos; mídia a definir' : `mídia ${brlCompact(x.midiaH1)}`}>
            {brlCompact(x.invest)}
          </Stat>
        </div>
      </section>

      <section aria-labelledby="s5-b" className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-card border border-border bg-surface-1 p-6">
          <h3 id="s5-b" className="mb-4 text-h2">
            Calculadora
          </h3>
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1 text-h2 font-normal">
            <EditableNumber path={['s555', 'propostasMes']} formato="int" label="Propostas decididas por mês, 555" />
            <span className="text-ink-2">propostas/mês × 6 ×</span>
            <EditableNumber path={['s555', 'taxaGanhoMeta']} formato="pct" label="Taxa de ganho meta, 555 (calculadora)" />
            <span className="text-ink-2">×</span>
            <EditableNumber path={['s555', 'ticket']} formato="brlCompact" label="Ticket médio, 555 (calculadora)" />
            <span className="text-ink-2">=</span>
            <span className="num font-semibold text-ink-1">{brlCompact(x.valor)}</span>
          </div>
          <div className="mt-4 rounded-field bg-surface-2 px-4 py-3 text-body">
            Propostas necessárias para a meta: <span className="num font-semibold text-ink-1">{dec1(x.propostasParaMeta)}</span> no semestre ({dec1(x.propostasParaMetaMes)} por mês)
          </div>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-card border border-border bg-surface-1 p-4">
            <div className="label-caps text-ink-2">Pipeline em Fechamento</div>
            <div className="num mt-2 text-kpi text-ink-1">
              <EditableNumber path={['s555', 'pipelineFechamento']} formato="brlCompact" label="Pipeline em Fechamento hoje, 555" />
            </div>
            <Nota className="mt-2">hoje, no CRM</Nota>
          </div>
          <div className="rounded-card border border-border bg-surface-1 p-4">
            <div className="label-caps text-ink-2">"Não tivemos retorno"</div>
            <div className="num mt-2 text-kpi text-ink-1">
              <EditableNumber path={['s555', 'perdasSemRetorno']} formato="int" label="Perdas por não tivemos retorno em 2026, 555" />
            </div>
            <Nota className="mt-2">perdas em 2026 · meta: metade ({dec1(x.perdasMeta)})</Nota>
          </div>
          <div className="rounded-card border border-border bg-surface-1 p-4">
            <div className="label-caps text-ink-2">Régua de follow-up</div>
            <div className="mt-2 text-h2 text-ink-1">D+3 · D+7 · D+15</div>
            <Nota className="mt-2">para cada proposta sem resposta</Nota>
          </div>
        </div>
      </section>

      <section aria-labelledby="s5-c">
        <SectionHeader letra="B" titulo="Mídia ABM na base" id="s5-c" />
        <div className="rounded-card border border-border bg-surface-1 p-6">
          {x.midiaADefinir && (
            <p className="mb-3 inline-flex rounded-pill border border-warning px-3 py-1 text-small text-warning-text">
              Valor a definir: públicos com os contatos de produtoras e agências que já contratam o 555.
            </p>
          )}
          <MonthGrid
            titulo="Mídia da 555"
            linhas={[
              { rotulo: 'Mídia ABM na base', path: ['s555', 'midia'], valores: x.midia, total: x.midiaH1, fmt: brl },
              { rotulo: 'Custos fixos rateados', valores: x.fixo, total: x.fixoH1, fmt: brl },
              { rotulo: 'Investimento planejado', valores: x.investMes, total: x.invest, fmt: brl, forte: true },
            ]}
          />
        </div>
      </section>

      <section aria-labelledby="s5-d" className="space-y-4">
        <SectionHeader letra="C" titulo="Marcos e gatilhos" id="s5-d" />
        <MarcosTabela
          titulo="Marcos mensais da 555 (acumulado)"
          linhas={[
            ['Propostas decididas', x.propostasAcum, int],
            ['Contratos ganhos', x.contratosAcum, dec1],
            ['Valor ganho', x.valorAcum, (v) => brlCompact(v)],
          ]}
        />
        <div className="rounded-card border border-border bg-surface-1 p-6">
          <TriggerTimeline items={toTimeline(x.gatilhos)} />
        </div>
      </section>
    </div>
  );
}

