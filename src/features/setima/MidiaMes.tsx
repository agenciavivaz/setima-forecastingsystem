import { MESES } from '../../domain/engine';
import { RESPOSTA_MIDIA_PADRAO } from '../../domain/engine/setima';
import { aplicarMix } from '../../domain/actions';
import { brl, brlCompact, eixoBrl, pct } from '../../domain/format';
import { useResults, useStore } from '../../state/store';
import { EditableNumber } from '../../components/ui/EditableNumber';
import { SectionHeader } from '../../components/ui/Card';
import { ChartFrame } from '../../components/charts/ChartFrame';
import { StackedBars } from '../../components/charts/StackedBars';
import { cn } from '../../components/ui/cn';
import { curto } from '../grupo/nomes';

export function MonthGrid({
  linhas,
  titulo,
}: {
  titulo: string;
  linhas: { rotulo: string; path?: (string | number)[]; valores: number[]; total?: number; fmt: (v: number) => string; forte?: boolean; cinza?: boolean[] }[];
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[720px] border-collapse text-body">
        <caption className="sr-only">{titulo}</caption>
        <thead>
          <tr className="bg-surface-2 text-small text-ink-2">
            <th scope="col" className="px-3 py-2 text-left font-medium">
              Linha
            </th>
            {MESES.map((m) => (
              <th key={m} scope="col" className="px-3 py-2 text-right font-medium">
                {m}
              </th>
            ))}
            <th scope="col" className="px-3 py-2 text-right font-medium">
              Total H1
            </th>
          </tr>
        </thead>
        <tbody>
          {linhas.map((l) => (
            <tr key={l.rotulo} className={cn('border-b border-border last:border-0', l.forte && 'font-medium')}>
              <th scope="row" className="px-3 py-2 text-left font-normal text-ink-1">
                {l.rotulo}
              </th>
              {l.valores.map((v, i) => (
                <td key={i} className={cn('num px-3 py-2 text-right', l.cinza?.[i] ? 'text-ink-disabled' : 'text-ink-1')}>
                  {l.path ? <EditableNumber path={[...l.path, i]} formato="brl" label={`${l.rotulo}, ${MESES[i]}`} /> : l.fmt(v)}
                </td>
              ))}
              <td className="num px-3 py-2 text-right text-ink-1">{l.total !== undefined ? l.fmt(l.total) : ''}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function RespostaMidia() {
  const r = useResults();
  const resp = useStore((s) => s.scenario.setima.respostaMidiaAbm);
  const set = useStore((s) => s.set);
  const efeitos = r.setima.motores.filter((m) => m.ativo && m.midiaRef !== null);
  const base = ['setima', 'respostaMidiaAbm'];
  if (!resp)
    return (
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-field bg-surface-2 px-4 py-3 text-small text-ink-2">
        Neste cenário a mídia ABM só entra no custo: as reuniões dos motores não respondem a ela.
        <button data-edit-ui onClick={() => set(base, { ...RESPOSTA_MIDIA_PADRAO })} className="rounded-pill border border-border-strong px-3 py-1 text-ink-1 hover:bg-surface-1">
          Ligar resposta à mídia
        </button>
      </div>
    );
  return (
    <div className="mt-6 rounded-field bg-surface-2 px-4 py-3">
      <div className="text-body font-medium text-ink-1">Como a mídia ABM vira reunião</div>
      <p className="mt-1 text-small text-ink-2">
        O lead score só sobe com exposição e engajamento da mídia; só então a conta entra em cadência. Por isso as reuniões de cada motor seguem a mídia de jan–abr dele
        (mídia ABM × % do motor), na mesma proporção, como os leads do inbound seguem a verba: tirar 10% da mídia tira 10% das reuniões. Parte que independe de mídia:{' '}
        <EditableNumber path={[...base, 'piso']} formato="pct" label="Parte das reuniões que não depende de mídia" />. Elasticidade{' '}
        <EditableNumber path={[...base, 'elasticidade']} formato="dec1" max={1} label="Elasticidade à mídia (1 = proporcional)" /> (1 = proporcional). Acima de{' '}
        <EditableNumber path={[...base, 'saturacao']} formato="dec1" min={1} max={5} label="Saturação: múltiplo da mídia de referência acima do qual não há ganho" />× a mídia do plano, as
        contas já estão saturadas e mais mídia não gera reunião. Mídia de mai–jun só aparece no custo: o que ela gera não fecha até 30/06.
      </p>
      {efeitos.length > 0 && (
        <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-small text-ink-2">
          {efeitos.map((m) => (
            <li key={m.id}>
              {curto(m.id, m.nome)}{' '}
              <span className={cn('num font-medium', m.efeitoMidia < 0.995 ? 'text-critical-text' : m.efeitoMidia > 1.005 ? 'text-good-text' : 'text-ink-1')}>
                ×{pct(m.efeitoMidia)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function MidiaMes() {
  const r = useResults();
  const update = useStore((s) => s.update);
  const md = r.setima.midia;
  const h1 = r.setima.midiaH1;
  const data = MESES.map((m, i) => ({ mes: m, abm: md.abm[i], inbound: md.inbound[i], fixo: md.fixo[i], total: md.invest[i] }));
  const series = [
    { key: 'fixo', label: 'Custos fixos rateados', color: 'var(--series-fixed)' },
    { key: 'abm', label: 'Mídia ABM', color: 'var(--blue-600)' },
    { key: 'inbound', label: 'Mídia inbound', color: 'var(--orange-500)' },
  ];
  return (
    <section aria-labelledby="sec-c" className="print-avoid">
      <SectionHeader letra="C" titulo="Mídia mês a mês" id="sec-c">
        <div className="flex flex-wrap gap-2" data-edit-ui>
          <button onClick={() => update((s) => aplicarMix(s, 0.6))} className="rounded-pill border border-border-strong px-3 py-1 text-small text-ink-1 hover:bg-surface-2">
            Aplicar mix 60/40 mantendo o total
          </button>
          <button onClick={() => update((s) => aplicarMix(s, 0.7))} className="rounded-pill border border-border-strong px-3 py-1 text-small text-ink-1 hover:bg-surface-2" title="O gatilho de 31/01 manda voltar a 70/30 se o inbound ficar abaixo da metade do benchmark.">
            Aplicar mix 70/30
          </button>
        </div>
      </SectionHeader>
      <div className="rounded-card border border-border bg-surface-1 p-6">
        <ChartFrame
          title="Investimento planejado da Sétima por mês, jan–jun 2027"
          legend={series.slice().reverse()}
          aside={<span className="text-small text-ink-2">meta de mix: 60% ABM / 40% inbound</span>}
          table={{
            head: ['Mês', 'Mídia ABM', 'Mídia inbound', 'Fixos', 'Total'],
            rows: data.map((d) => [d.mes, brl(d.abm), brl(d.inbound), brl(d.fixo), brl(d.total)]),
          }}
        >
          <StackedBars data={data} series={series} fmt={(v) => brlCompact(v)} fmtAxis={eixoBrl} height={240} barSize={36} />
        </ChartFrame>
        <div className="mt-6">
          <MonthGrid
            titulo="Mídia e investimento por mês"
            linhas={[
              { rotulo: 'Mídia ABM', path: ['setima', 'midia', 'abm'], valores: md.abm, total: h1.abm, fmt: brl },
              { rotulo: 'Mídia inbound', path: ['setima', 'midia', 'inbound'], valores: md.inbound, total: h1.inbound, fmt: brl },
              { rotulo: 'Total de mídia', valores: md.total, total: h1.total, fmt: brl, forte: true },
              { rotulo: '% ABM', valores: md.pctAbm, total: h1.pctAbm, fmt: (v) => pct(v) },
              { rotulo: 'Custos fixos rateados', valores: md.fixo, total: h1.fixo, fmt: brl },
              { rotulo: 'Investimento planejado', valores: md.invest, total: r.setima.invest, fmt: brl, forte: true },
            ]}
          />
        </div>
        <RespostaMidia />
      </div>
    </section>
  );
}
