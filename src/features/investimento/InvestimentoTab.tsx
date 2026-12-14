import { MESES } from '../../domain/engine';
import { brl, brlCompact, eixoBrl, int, pct } from '../../domain/format';
import { useResults, useStore } from '../../state/store';
import { EditableNumber } from '../../components/ui/EditableNumber';
import { SectionHeader, Nota } from '../../components/ui/Card';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { ChartFrame } from '../../components/charts/ChartFrame';
import { StackedBars } from '../../components/charts/StackedBars';
import { Gauge } from '../../components/charts/Gauge';
import { CustosFixos } from './CustosFixos';
import { Calculadora } from './Calculadora';

export function InvestimentoTab() {
  const r = useResults();
  const ref = useStore((s) => s.scenario.referencias);
  const tetoPct = useStore((s) => s.scenario.setima.tetoInvestPct);
  const c = r.custos;
  const g = r.grupo;
  const st = r.setima;
  const data = MESES.map((m, i) => ({ mes: m, setima: c.investMes.setima[i], brandspot: c.investMes.brandspot[i], s555: c.investMes.s555[i], total: g.investMes[i] }));
  const series = [
    { key: 'setima', label: 'Sétima', color: 'var(--series-setima)' },
    { key: 'brandspot', label: 'Brandspot', color: 'var(--series-brandspot)' },
    { key: 's555', label: '555 Studios', color: 'var(--series-s555)' },
  ];
  const ppm = g.porquePedirMais;
  const max = Math.max(ref.h1_2026.investimento, ref.estruturaAtual.investimento, g.invest);
  const barras = [
    { k: 'H1/2026 realizado', inv: ref.h1_2026.investimento, res: `${int(ref.h1_2026.contratos)} contrato · ${brlCompact(ref.h1_2026.valor)}`, cor: 'var(--series-fixed)' },
    { k: 'H1/2027 com estrutura atual', inv: ref.estruturaAtual.investimento, res: `${brlCompact(ref.estruturaAtual.valorMin, { miDigits: 1 })}–${brlCompact(ref.estruturaAtual.valorMax, { miDigits: 1, semPrefixo: true })}`, cor: 'var(--blue-250)' },
    { k: 'H1/2027 plano', inv: g.invest, res: `${brlCompact(st.totais.valor)} da Sétima + ${brlCompact(r.brandspot.valorEsperado, { miDigits: 1 })} do Brandspot`, cor: 'var(--blue-700)' },
  ];
  return (
    <div className="space-y-12">
      <section aria-labelledby="iv-calc">
        <SectionHeader letra="A" titulo="Quanto investir para bater a meta" id="iv-calc" />
        <Calculadora />
      </section>

      <section aria-labelledby="iv-pedido">
        <SectionHeader letra="B" titulo="O pedido, em duas parcelas" id="iv-pedido" />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-card border border-border bg-surface-1 p-6">
            <div className="label-caps text-ink-2">Parcela aprovada agora</div>
            <div className="num mt-2 text-kpi text-ink-1">{brlCompact(g.parcelaAprovada)}</div>
            <Nota className="mt-2">Mídia de jan–mar de todas as marcas + custos fixos do semestre.</Nota>
          </div>
          <div className="rounded-card border border-blue-500 bg-blue-50 p-6">
            <div className="label-caps text-blue-600">Parcela condicionada</div>
            <div className="num mt-2 text-kpi text-ink-1">{brlCompact(g.parcelaCondicionada)}</div>
            <p className="mt-2 text-small text-ink-1">
              Mídia de abr–jun. Liberada se o pipeline novo da Sétima for ≥{' '}
              <EditableNumber path={['setima', 'gatilhoPipelineFev']} formato="brlCompact" label="Gatilho de pipeline novo em 28/02" /> em 28/02.
            </p>
            {st.gatilhos.find((x) => x.critico) && (
              <div className="mt-3">
                <StatusBadge status={st.gatilhos.find((x) => x.critico)!.status ?? 'atencao'} label={`plano em 28/02: ${brlCompact(st.gatilhos.find((x) => x.critico)!.meta)}`} />
              </div>
            )}
          </div>
          <div className="rounded-card border border-border bg-surface-1 p-6">
            <div className="label-caps text-ink-2">Total do semestre</div>
            <div className="num mt-2 text-kpi text-ink-1">{brlCompact(g.invest)}</div>
            <Nota className="mt-2">
              mídia {brlCompact(g.midia)} · fixos {brlCompact(g.fixos)}
            </Nota>
          </div>
        </div>
      </section>

      <section aria-labelledby="iv-porque" className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <div className="rounded-card border border-border bg-surface-1 p-6 lg:col-span-3">
          <h3 id="iv-porque" className="text-h2">
            Investimento e resultado: 2026, estrutura atual e plano
          </h3>
          <ul className="mt-5 space-y-4">
            {barras.map((b) => (
              <li key={b.k}>
                <div className="flex items-baseline justify-between gap-3 text-small">
                  <span className="text-ink-2">{b.k}</span>
                  <span className="text-ink-2">{b.res}</span>
                </div>
                <div className="mt-1 flex items-center gap-3">
                  <div className="h-4 rounded-r-[4px] transition-[width] duration-250" style={{ width: `${(b.inv / max) * 80}%`, background: b.cor }} />
                  <span className="num text-body font-medium text-ink-1">{brlCompact(b.inv)}</span>
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-5 text-body text-ink-1">
            Os <span className="num font-semibold">{brlCompact(ppm.investExtra)}</span> a mais que a estrutura atual trazem cerca de{' '}
            <span className="num font-semibold">{brlCompact(ppm.valorExtra, { miDigits: 1 })}</span> em contratos novos esperados (Sétima + Brandspot, contra o meio da faixa de{' '}
            {brlCompact(ref.estruturaAtual.valorMin, { miDigits: 1 })}–{brlCompact(ref.estruturaAtual.valorMax, { miDigits: 1 })}).
          </p>
          <Nota className="mt-2">Estrutura atual: {ref.estruturaAtual.nota}</Nota>
        </div>
        <div className="rounded-card border border-border bg-surface-1 p-6 lg:col-span-2">
          <h3 className="text-h2">Teto de investimento da Sétima</h3>
          <p className="mt-1 text-small text-ink-2">Investimento da Sétima ÷ meta de contratos novos</p>
          <div className="mt-6">
            <Gauge
              valor={st.investSobreMeta}
              teto={tetoPct}
              escala={Math.max(tetoPct * 1.6, st.investSobreMeta * 1.1)}
              valorTxt={pct(st.investSobreMeta, 1)}
              tetoTxt={pct(tetoPct)}
              label="Investimento da Sétima sobre a meta de novos, contra o teto"
            />
          </div>
          <div className="mt-8 grid grid-cols-2 gap-4 text-body">
            <div>
              <div className="text-small text-ink-2">Investimento Sétima</div>
              <div className="num text-h2 text-ink-1">{brlCompact(st.invest)}</div>
            </div>
            <div>
              <div className="text-small text-ink-2">Folga até o teto</div>
              <div className={st.folgaTeto < 0 ? 'num text-h2 text-critical-text' : 'num text-h2 text-ink-1'}>{brlCompact(st.folgaTeto)}</div>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="iv-custos">
        <SectionHeader letra="C" titulo="Custos fixos e rateio" id="iv-custos" />
        <CustosFixos />
      </section>

      <section aria-labelledby="iv-marca">
        <SectionHeader letra="D" titulo="Investimento por marca e por mês" id="iv-marca" />
        <div className="rounded-card border border-border bg-surface-1 p-6">
          <ChartFrame
            title="Investimento planejado por marca, jan–jun 2027"
            legend={series}
            table={{
              head: ['Mês', 'Sétima', 'Brandspot', '555 Studios', 'Total'],
              rows: [...data.map((d) => [d.mes, brl(d.setima), brl(d.brandspot), brl(d.s555), brl(d.total)]), ['Total H1', brl(c.investH1.setima), brl(c.investH1.brandspot), brl(c.investH1.s555), brl(g.invest)]],
            }}
          >
            <StackedBars data={data} series={series} fmt={(v) => brlCompact(v)} fmtAxis={eixoBrl} height={240} barSize={40} />
          </ChartFrame>
          <div className="mt-4 grid grid-cols-3 gap-4 border-t border-border pt-4 text-body">
            {series.map((s) => (
              <div key={s.key}>
                <div className="inline-flex items-center gap-1.5 text-small text-ink-2">
                  <span aria-hidden className="size-2.5 rounded-[2px]" style={{ background: s.color }} />
                  {s.label} no H1
                </div>
                <div className="num text-h2 text-ink-1">{brlCompact(c.investH1[s.key as 'setima'])}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
