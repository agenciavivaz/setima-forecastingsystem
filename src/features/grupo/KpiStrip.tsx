import { brl, brlCompact, dataCurta, dec1, deltaTxt, pct } from '../../domain/format';
import { useResults, useSeedResults, useValue } from '../../state/store';
import { KpiTile } from '../../components/ui/KpiTile';

export function KpiStrip() {
  const r = useResults();
  const r0 = useSeedResults();
  const st = r.setima;
  const s0 = r0.setima;
  const tetoPct = useValue<number>(['setima', 'tetoInvestPct']);
  const gat = st.gatilhos.find((g) => g.critico);
  const esperado = 'Valor esperado: soma das probabilidades de cada conta virar contrato, por isso pode ser fracionado.';
  return (
    <section aria-label="Indicadores da Sétima" className="col-span-12 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6 lg:gap-4">
      <KpiTile
        label="Contratos novos"
        value={st.totais.contratos}
        format={dec1}
        tip={esperado}
        sub={
          <>
            <span className="num text-ink-1">{brlCompact(st.totais.valor)}</span> · ticket médio {brlCompact(st.totais.ticketMedio)}
          </>
        }
        delta={deltaTxt(st.totais.valor, s0.totais.valor, (v) => brlCompact(v))}
      />
      <KpiTile label="Reuniões jan–abr" value={st.totais.reunioes} format={(v) => dec1(v)} tip={esperado} sub={<>{dec1(st.reunioesPorSemana)} por semana</>} delta={deltaTxt(st.totais.reunioes, s0.totais.reunioes, dec1)} />
      <KpiTile label="Custo por reunião" value={st.custoPorReuniao} format={brl} sub={<>2026: {brl(st.ref2026.custoPorReuniao)}</>} delta={deltaTxt(st.custoPorReuniao, s0.custoPorReuniao, brl)} />
      <KpiTile label="Custo por contrato" value={st.custoPorContrato} format={brl} sub={<>2026: {brl(st.ref2026.custoPorContrato)}</>} delta={deltaTxt(st.custoPorContrato, s0.custoPorContrato, brl)} />
      <KpiTile
        label="Investimento ÷ valor"
        value={st.investSobreValor}
        format={(v) => pct(v, 1)}
        sub={
          <>
            teto {pct(tetoPct)} · cada R$ 1 traz <span className="num text-ink-1">R$ {dec1(st.roi)}</span>
          </>
        }
        status={st.folgaTeto >= 0 ? 'noPlano' : 'abaixo'}
        delta={null}
      />
      {gat && (
        <KpiTile
          label="Próximo gatilho"
          value={gat.meta}
          format={(v) => brlCompact(v)}
          sub={
            <>
              <span className="font-medium text-ink-1">{dataCurta(gat.data)}</span> · pipeline novo (liberação exige {brlCompact(gat.limite ?? 0, { miDigits: 0 })})
            </>
          }
          status={gat.status}
        />
      )}
    </section>
  );
}
