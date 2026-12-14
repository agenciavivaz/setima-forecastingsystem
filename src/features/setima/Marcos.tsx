import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { MESES, semanaAtual } from '../../domain/engine';
import { brl, brlCompact, dataCurta, dec1, eixoBrl, int, mi } from '../../domain/format';
import { useResults } from '../../state/store';
import { SectionHeader } from '../../components/ui/Card';
import { ChartFrame } from '../../components/charts/ChartFrame';
import { CumulativeLine } from '../../components/charts/CumulativeLine';
import { GroupedBars } from '../../components/charts/GroupedBars';
import { cn } from '../../components/ui/cn';

export function Marcos() {
  const r = useResults();
  const st = r.setima;
  const [abrir, setAbrir] = useState(false);
  const atual = semanaAtual(new Date());
  const mesAtual = atual >= 0 ? st.semanas[atual].mes : -1;
  const linhas = MESES.map((m, i) => ({ mes: m, ganho: st.ganhoTotalAcum[i], novos: st.novosAcum[i], reunioes: st.reunioesNoMes[i], opps: st.oppsNoMes[i], pipeline: st.pipelineAcum[i] }));
  const metaTxt = `Meta ${brlCompact(st.metaTotal, { miDigits: 0 })}`;
  return (
    <section aria-labelledby="sec-d" className="print-avoid">
      <SectionHeader letra="D" titulo="Marcos do semestre" id="sec-d" />
      <div className="grid grid-cols-1 gap-6 rounded-card border border-border bg-surface-1 p-6 lg:grid-cols-2">
        <ChartFrame
          title="Ganho acumulado da Sétima, jan–jun 2027"
          legend={[
            { label: 'Ganho total (base + novos)', color: 'var(--blue-700)', line: true },
            { label: 'Contratos novos', color: 'var(--blue-350)', line: true },
            { label: metaTxt, color: 'var(--ink-2)', line: true, dashed: true },
          ]}
          table={{ head: ['Mês', 'Ganho total', 'Contratos novos'], rows: linhas.map((l) => [l.mes, brl(l.ganho), brl(l.novos)]) }}
        >
          <CumulativeLine
            data={linhas}
            series={[
              { key: 'ganho', label: 'Ganho total', color: 'var(--blue-700)', rotular: true },
              { key: 'novos', label: 'Contratos novos', color: 'var(--blue-350)' },
            ]}
            meta={st.metaTotal}
            metaTxt={metaTxt}
            fmt={(v) => brlCompact(v)}
            fmtAxis={eixoBrl}
            fmtLabel={(v) => mi(v)}
          />
        </ChartFrame>
        <ChartFrame
          title="Reuniões e oportunidades criadas por mês"
          legend={[
            { label: 'Reuniões', color: 'var(--blue-600)' },
            { label: 'Oportunidades', color: 'var(--blue-250)' },
          ]}
          aside={<span className="text-small text-ink-2">rótulo: pipeline acumulado</span>}
          table={{ head: ['Mês', 'Reuniões no mês', 'Oportunidades no mês', 'Pipeline acumulado'], rows: linhas.map((l) => [l.mes, dec1(l.reunioes), dec1(l.opps), brl(l.pipeline)]) }}
        >
          <GroupedBars
            data={linhas}
            series={[
              { key: 'reunioes', label: 'Reuniões', color: 'var(--blue-600)' },
              { key: 'opps', label: 'Oportunidades', color: 'var(--blue-250)' },
            ]}
            fmt={dec1}
            topLabelKey="pipeline"
            topLabelFmt={(v) => `${mi(v)} mi`}
            extraTip={(row) => ({ label: 'Pipeline acumulado', value: brlCompact(Number(row.pipeline)) })}
            height={260}
          />
        </ChartFrame>
      </div>

      <div className="mt-4 overflow-x-auto rounded-card border border-border bg-surface-1">
        <table className="w-full min-w-[760px] border-collapse text-body">
          <caption className="px-5 pt-4 text-left text-h2 text-ink-1">Marcos mensais (acumulado no fim do mês)</caption>
          <thead>
            <tr className="text-small text-ink-2">
              <th scope="col" className="px-5 py-2 text-left font-medium">
                Indicador
              </th>
              {MESES.map((m, i) => (
                <th key={m} scope="col" className={cn('px-3 py-2 text-right font-medium', i === mesAtual && 'bg-blue-50 text-blue-600')}>
                  {m}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {(
              [
                ['Contas novas em cadência (no mês)', st.contasNovasNoMes, int],
                ['Leads inbound (no mês)', st.leadsNoMes, int],
                ['Reuniões', st.reunioesAcum, dec1],
                ['Oportunidades', st.oppsAcum, dec1],
                ['Pipeline novo', st.pipelineAcum, (v: number) => brlCompact(v)],
                ['Contratos novos (qtd)', st.contratosAcum, dec1],
                ['Contratos novos (R$)', st.novosAcum, (v: number) => brlCompact(v)],
                ['Base', st.baseAcum, (v: number) => brlCompact(v)],
                ['Ganho total', st.ganhoTotalAcum, (v: number) => brlCompact(v)],
              ] as [string, number[], (v: number) => string][]
            ).map(([k, vs, f]) => (
              <tr key={k} className={cn('border-t border-border', k === 'Ganho total' && 'font-medium')}>
                <th scope="row" className="px-5 py-2 text-left font-normal text-ink-1">
                  {k}
                </th>
                {vs.map((v, i) => (
                  <td key={i} className={cn('num px-3 py-2 text-right', i === mesAtual && 'bg-blue-50', k.startsWith('Leads') && !st.leadsContam[i] ? 'text-ink-disabled' : 'text-ink-1')}>
                    {f(v)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-4 rounded-card border border-border bg-surface-1">
        <button onClick={() => setAbrir((v) => !v)} aria-expanded={abrir} aria-controls="semanas" className="flex w-full items-center justify-between px-5 py-4 text-left">
          <span className="text-h2">Semanas · revisão às segundas</span>
          <span className="inline-flex items-center gap-1 text-small text-ink-2">
            {abrir ? 'Recolher' : 'Ver as 26 semanas'}
            <ChevronDown size={16} strokeWidth={1.5} className={cn('transition-transform', abrir && 'rotate-180')} />
          </span>
        </button>
        {abrir && (
          <div id="semanas" className="overflow-x-auto border-t border-border">
            <table className="w-full min-w-[640px] border-collapse text-body">
              <caption className="sr-only">Metas semanais da Sétima</caption>
              <thead>
                <tr className="bg-surface-2 text-small text-ink-2">
                  {['Semana (segunda)', 'Mês', 'Reuniões', 'Oportunidades', 'Contas novas', 'Reuniões acumuladas'].map((h, i) => (
                    <th key={h} scope="col" className={cn('px-4 py-2 font-medium', i < 2 ? 'text-left' : 'text-right')}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {st.semanas.map((w, i) => (
                  <tr key={w.inicio} className={cn('border-t border-border', i === atual && 'bg-blue-50')} aria-current={i === atual ? 'date' : undefined}>
                    <th scope="row" className="num px-4 py-1.5 text-left font-normal text-ink-1">
                      {dataCurta(w.inicio)} {i === atual && <span className="ml-1 text-small font-medium text-blue-600">esta semana</span>}
                    </th>
                    <td className="px-4 py-1.5 text-ink-2">{MESES[w.mes]}</td>
                    <td className="num px-4 py-1.5 text-right text-ink-1">{dec1(w.reunioes)}</td>
                    <td className="num px-4 py-1.5 text-right text-ink-1">{dec1(w.opps)}</td>
                    <td className="num px-4 py-1.5 text-right text-ink-1">{dec1(w.contasNovas)}</td>
                    <td className="num px-4 py-1.5 text-right text-ink-1">{dec1(w.reunioesAcum)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
