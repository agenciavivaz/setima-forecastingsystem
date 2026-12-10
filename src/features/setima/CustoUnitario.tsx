import { brl, pct } from '../../domain/format';
import { useResults } from '../../state/store';
import { SectionHeader } from '../../components/ui/Card';
import { PairedBars } from '../../components/charts/PairedBars';
import { seriesColor } from '../../components/charts/theme';

export function CustoUnitario() {
  const r = useResults();
  const st = r.setima;
  const ref = st.ref2026;
  const motores = [...st.motores.filter((m) => m.ativo), st.inbound];
  return (
    <section aria-labelledby="sec-f" className="print-avoid">
      <SectionHeader letra="F" titulo="Custo unitário" id="sec-f" />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <PairedBars titulo="Custo por reunião" a={ref.custoPorReuniao} b={st.custoPorReuniao} aTxt={brl(ref.custoPorReuniao)} bTxt={brl(st.custoPorReuniao)} />
        <PairedBars titulo="Custo por oportunidade" a={ref.custoPorOpp} b={st.custoPorOpp} aTxt={brl(ref.custoPorOpp)} bTxt={brl(st.custoPorOpp)} />
        <PairedBars titulo="Custo por contrato" a={ref.custoPorContrato} b={st.custoPorContrato} aTxt={brl(ref.custoPorContrato)} bTxt={brl(st.custoPorContrato)} />
        <PairedBars titulo="Investimento ÷ valor vendido" a={ref.investSobreValor} b={st.investSobreValor} aTxt={pct(ref.investSobreValor, 1)} bTxt={pct(st.investSobreValor, 1)} />
      </div>
      <p className="mt-2 text-small text-ink-2">2026: frente Sétima no ano todo (investimento {brl(ref.investimento)}). Plano: H1/2027.</p>
      <div className="mt-4 overflow-x-auto rounded-card border border-border bg-surface-1">
        <table className="w-full min-w-[760px] border-collapse text-body">
          <caption className="px-5 pt-4 text-left text-h2 text-ink-1">Custo por motor no H1</caption>
          <thead>
            <tr className="text-small text-ink-2">
              {['Motor', 'Mídia do motor', 'Fixo rateado por reunião', 'Total', 'Reuniões', 'Custo por reunião', 'Custo por contrato'].map((h, i) => (
                <th key={h} scope="col" className={i === 0 ? 'px-5 py-2 text-left font-medium' : 'px-3 py-2 text-right font-medium'}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {motores.map((m) => (
              <tr key={m.id} className="border-t border-border">
                <th scope="row" className="px-5 py-2 text-left font-normal text-ink-1">
                  <span className="inline-flex items-center gap-2">
                    <span aria-hidden className="size-2.5 rounded-[2px]" style={{ background: seriesColor(m.id) }} />
                    {m.nome}
                  </span>
                </th>
                <td className="num px-3 py-2 text-right">{brl(m.midia)}</td>
                <td className="num px-3 py-2 text-right">{brl(m.fixo)}</td>
                <td className="num px-3 py-2 text-right">{brl(m.custoTotal)}</td>
                <td className="num px-3 py-2 text-right">{m.reunioes.toLocaleString('pt-BR', { maximumFractionDigits: 1, minimumFractionDigits: 1 })}</td>
                <td className="num px-3 py-2 text-right">{brl(m.custoPorReuniao)}</td>
                <td className="num px-3 py-2 text-right">{brl(m.custoPorContrato)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
