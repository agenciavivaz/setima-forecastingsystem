import { MESES } from '../../domain/engine';
import { brl, brlCompact, dec1, eixoBrl, int } from '../../domain/format';
import { useResults } from '../../state/store';
import { EditableNumber } from '../../components/ui/EditableNumber';
import { SectionHeader, Nota } from '../../components/ui/Card';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { FunnelStrip } from '../../components/charts/FunnelStrip';
import { ChartFrame } from '../../components/charts/ChartFrame';
import { StackedBars } from '../../components/charts/StackedBars';
import { TriggerTimeline } from '../../components/charts/TriggerTimeline';
import { MonthGrid } from '../setima/MidiaMes';
import { toTimeline } from '../setima/Gatilhos';
import { MarcosTabela, Stat } from '../MarcaParts';

export function BrandspotTab() {
  const r = useResults();
  const b = r.brandspot;
  const cor = 'var(--series-brandspot)';
  const data = MESES.map((m, i) => ({ mes: m, midia: b.midia[i], fixo: b.fixo[i], total: b.investMes[i] }));
  return (
    <div className="space-y-12">
      <section aria-labelledby="bs-a">
        <SectionHeader letra="A" titulo="Brandspot: ganho extra sobre a meta da Sétima" id="bs-a" />
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
          <Stat label="Meta de contratos" sub={<StatusBadge status={b.status} />}>
            <EditableNumber path={['brandspot', 'metaContratos']} formato="dec1" label="Meta de contratos, Brandspot" />
          </Stat>
          <Stat label="Plano de contratos" sub="valor esperado">
            {dec1(b.contratos)}
          </Stat>
          <Stat label="Reuniões" sub={`${dec1(b.visitas)} visitas ao showroom`}>
            {dec1(b.reunioes)}
          </Stat>
          <Stat label="Investimento H1" sub={`mídia ${brlCompact(b.midiaH1)}`}>
            {brlCompact(b.invest)}
          </Stat>
          <Stat label="Custo por reunião">{brl(b.custoPorReuniao)}</Stat>
          <Stat label="Upsell em contas da Sétima" sub="conversas no semestre (meta)">
            <EditableNumber path={['brandspot', 'metaUpsellConversas']} formato="int" label="Meta de conversas de upsell em contas da Sétima" />
          </Stat>
        </div>
      </section>

      <section aria-labelledby="bs-b" className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-card border border-border bg-surface-1 p-6 lg:col-span-2">
          <h3 id="bs-b" className="mb-4 text-h2">
            Funil: contas de educação → contrato
          </h3>
          <FunnelStrip
            cor={cor}
            etapas={[
              { label: 'Contas', valor: b.contas, valorTxt: int(b.contas) },
              { label: 'Reuniões', valor: b.reunioes, valorTxt: dec1(b.reunioes) },
              { label: 'Visitas', valor: b.visitas, valorTxt: dec1(b.visitas) },
              { label: 'Contratos', valor: b.contratos, valorTxt: dec1(b.contratos) },
            ]}
            taxas={[
              <EditableNumber key="a" path={['brandspot', 'contaReuniao']} formato="pct" label="Conta para reunião, Brandspot" />,
              <EditableNumber key="b" path={['brandspot', 'reuniaoVisita']} formato="pct" label="Reunião para visita ao showroom, Brandspot" />,
              <EditableNumber key="c" path={['brandspot', 'visitaContrato']} formato="pct" label="Visita para contrato, Brandspot" />,
            ]}
          />
          <div className="mt-4 text-small text-ink-2">
            Contas em cadência: <EditableNumber path={['brandspot', 'contas']} formato="contas" label="Contas de educação em cadência, Brandspot" />
          </div>
        </div>
        <div className="rounded-card border border-border bg-surface-1 p-6">
          <h3 className="mb-4 text-h2">Valor do contrato</h3>
          <div className="space-y-2 text-body">
            <div className="flex justify-between">
              <span className="text-ink-2">Mensalidade</span>
              <EditableNumber path={['brandspot', 'mensalidade']} formato="brl" label="Mensalidade média, Brandspot" />
            </div>
            <div className="flex justify-between">
              <span className="text-ink-2">Prazo (meses)</span>
              <EditableNumber path={['brandspot', 'prazoMeses']} formato="int" label="Prazo médio do contrato em meses, Brandspot" />
            </div>
            <div className="flex justify-between border-t border-border pt-2">
              <span className="text-ink-2">Valor do contrato</span>
              <span className="num text-ink-1">{brlCompact(b.valorContrato)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-2">Valor esperado</span>
              <span className="num text-h2 text-ink-1">{brlCompact(b.valorEsperado)}</span>
            </div>
          </div>
          <Nota className="mt-4">Ciclo longo: a escola decide entre capex e opex, por isso o contrato fica para mai–jun.</Nota>
        </div>
      </section>

      <section aria-labelledby="bs-c">
        <SectionHeader letra="B" titulo="Mídia mês a mês" id="bs-c" />
        <div className="rounded-card border border-border bg-surface-1 p-6">
          <ChartFrame
            title="Investimento planejado do Brandspot por mês"
            legend={[
              { label: 'Mídia ABM (educação)', color: 'var(--blue-250)' },
              { label: 'Custos fixos rateados', color: 'var(--series-fixed)' },
            ]}
            table={{ head: ['Mês', 'Mídia', 'Fixos', 'Total'], rows: data.map((d) => [d.mes, brl(d.midia), brl(d.fixo), brl(d.total)]) }}
          >
            <StackedBars
              data={data}
              series={[
                { key: 'fixo', label: 'Custos fixos rateados', color: 'var(--series-fixed)' },
                { key: 'midia', label: 'Mídia ABM (educação)', color: 'var(--blue-250)' },
              ]}
              fmt={(v) => brlCompact(v)}
              fmtAxis={eixoBrl}
              height={200}
            />
          </ChartFrame>
          <div className="mt-6">
            <MonthGrid
              titulo="Mídia do Brandspot"
              linhas={[
                { rotulo: 'Mídia ABM (educação)', path: ['brandspot', 'midia'], valores: b.midia, total: b.midiaH1, fmt: brl },
                { rotulo: 'Investimento planejado', valores: b.investMes, total: b.invest, fmt: brl, forte: true },
              ]}
            />
          </div>
        </div>
      </section>

      <section aria-labelledby="bs-d" className="space-y-4">
        <SectionHeader letra="C" titulo="Marcos e gatilhos" id="bs-d" />
        <MarcosTabela
          titulo="Marcos mensais do Brandspot (acumulado)"
          linhas={[
            ['Contas em cadência', b.contasAcum, int],
            ['Reuniões', b.reunioesAcum, dec1],
            ['Visitas ao showroom', b.visitasAcum, dec1],
            ['Contratos', b.contratosAcum, dec1],
          ]}
        />
        <div className="rounded-card border border-border bg-surface-1 p-6">
          <TriggerTimeline items={toTimeline(b.gatilhos)} />
        </div>
      </section>
    </div>
  );
}
