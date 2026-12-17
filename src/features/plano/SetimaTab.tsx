import { AnimatedNumber } from '../../components/ui/AnimatedNumber';
import { Card, Nota } from '../../components/ui/Card';
import { EditableNumber } from '../../components/ui/EditableNumber';
import { cn } from '../../components/ui/cn';
import { brlCompact, dec1, int, pct } from '../../domain/format';
import { MESES, N_MESES, type FrenteId, type StatusLancamento } from '../../domain/plano';
import { useResultado, useStore } from '../../state/store';
import { Numero, Secao, td, tdNum, th } from './partes';

const CURTO: Record<FrenteId, string> = {
  automotiva: 'Montadoras',
  duraveis: 'Bens duráveis',
  inbound: 'Inbound',
};

const COR: Record<FrenteId, string> = {
  automotiva: 'bg-blue-700',
  duraveis: 'bg-blue-350',
  inbound: 'bg-orange-500',
};

function Resumo() {
  const r = useResultado().setima;
  return (
    <Card as="section" aria-label="Resumo da Sétima" className="grid grid-cols-2 gap-6 lg:grid-cols-4">
      <Numero label="Meta de receita nova (LTV 12 meses)">
        <EditableNumber path={['setima', 'meta']} formato="brlCompact" label="Meta de receita nova em LTV de 12 meses" />
      </Numero>
      <Numero
        label="LTV vendido"
        sub={
          <span className={r.falta > 0 ? 'text-critical-text' : 'text-good-text'}>
            {r.falta > 0 ? `Faltam ${brlCompact(r.falta)}` : 'Bate a meta'} · {pct(r.pctMeta)}
          </span>
        }
      >
        <AnimatedNumber value={r.receita} format={(v) => brlCompact(v)} />
      </Numero>
      <Numero label="Reuniões qualificadas" sub={`${dec1(r.reunioesMedia)} por mês em média · pico de ${dec1(r.picoReunioes)} em ${r.mesPico}`}>
        <AnimatedNumber value={r.reunioes} format={int} />
      </Numero>
      <Numero label="Oportunidades → contratos" sub={`1 contrato a cada ${dec1(r.contratos > 0 ? r.reunioes / r.contratos : 0)} reuniões`}>
        <AnimatedNumber value={r.opps} format={int} /> <span className="text-ink-3">→</span> <AnimatedNumber value={r.contratos} format={int} />
      </Numero>
    </Card>
  );
}

/** Investimento de aquisição contra o teto, e o custo diluído por etapa. Muda na hora com a mídia. */
function Investimento() {
  const r = useResultado().setima;
  const teto = useStore((s) => s.plano.setima.tetoInvestPct);
  const escala = Math.max(r.tetoValor, r.invest.total) || 1;
  const acima = !r.dentroDoTeto;
  return (
    <Secao
      id="invest-setima"
      titulo="Investimento de aquisição"
      extra={
        <>
          Teto: <EditableNumber path={['setima', 'tetoInvestPct']} formato="pct" label="Teto de investimento sobre o LTV vendido" /> do LTV vendido ({brlCompact(r.tetoValor)})
        </>
      }
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className={cn('num text-kpi', acima ? 'text-critical-text' : 'text-ink-1')}>
              <AnimatedNumber value={r.invest.pctReceita * 100} format={(v) => `${dec1(v)}%`} />
            </span>
            <span className="num text-body text-ink-2">
              {brlCompact(r.invest.total)} = {brlCompact(r.invest.midia)} de mídia + {brlCompact(r.invest.fixoRateado)} de custo fixo
            </span>
          </div>
          <div className="relative h-3 w-full overflow-hidden rounded-pill bg-surface-2">
            <div className="flex h-full">
              <div className="h-full bg-blue-700 transition-[width] duration-200" style={{ width: `${(r.invest.midia / escala) * 100}%` }} />
              <div className="h-full bg-blue-250 transition-[width] duration-200" style={{ width: `${(r.invest.fixoRateado / escala) * 100}%` }} />
            </div>
            <div aria-hidden className="absolute inset-y-0 border-r-2 border-ink-1" style={{ left: `calc(${(r.tetoValor / escala) * 100}% - 2px)` }} />
          </div>
          <p className={cn('text-small', acima ? 'text-critical-text' : 'text-good-text')}>
            {acima ? `Acima do teto de ${pct(teto)} em ${brlCompact(-r.folga)}.` : `Dentro do teto de ${pct(teto)}: folga de ${brlCompact(r.folga)}.`}
          </p>
        </div>
        <dl className="grid grid-cols-3 gap-3">
          {[
            ['Por reunião', r.custoReuniao],
            ['Por oportunidade', r.custoOpp],
            ['Por contrato', r.custoContrato],
          ].map(([l, v]) => (
            <div key={l as string} className="flex flex-col gap-0.5 rounded-field bg-surface-2 px-3 py-2">
              <dt className="label-caps text-ink-2">{l}</dt>
              <dd className="num text-h1">
                <AnimatedNumber value={v as number} format={(x) => brlCompact(x)} />
              </dd>
            </div>
          ))}
        </dl>
      </div>
      <MidiaPorFunil />
    </Secao>
  );
}

/** Quanto de mídia cada funil recebe para bater a sua meta. As partes são editáveis nos cards das frentes. */
function MidiaPorFunil() {
  const r = useResultado().setima;
  const frentes = useStore((s) => s.plano.setima.frentes);
  return (
    <div className="flex flex-col gap-2">
      <div className="-mx-3 overflow-x-auto">
        <table className="w-full min-w-[760px] border-collapse text-body">
          <thead>
            <tr className="border-b border-border">
              <th className={th}>Funil</th>
              <th className={cn(th, 'text-right')}>% da mídia</th>
              <th className={cn(th, 'text-right')}>Mídia</th>
              <th className={cn(th, 'text-right')}>Reuniões</th>
              <th className={cn(th, 'text-right')}>Mídia por reunião</th>
              <th className={cn(th, 'text-right')}>Investimento (com custo fixo)</th>
              <th className={cn(th, 'text-right')}>LTV 12 meses</th>
            </tr>
          </thead>
          <tbody>
            {r.frentes.map((f, i) => (
              <tr key={f.id} className="border-b border-grid last:border-0">
                <td className={cn(td, 'font-medium')}>
                  <span aria-hidden className={cn('mr-2 inline-block size-2.5 rounded-[2px]', COR[f.id])} />
                  {frentes[i].nome}
                </td>
                <td className={tdNum}>
                  <EditableNumber path={['setima', 'frentes', i, 'pctMidia']} formato="pct" label={`Parte da mídia, ${frentes[i].nome}`} />
                </td>
                <td className={tdNum}>{brlCompact(f.midia)}</td>
                <td className={tdNum}>{int(f.reunioes)}</td>
                <td className={tdNum}>{brlCompact(f.midiaPorReuniao)}</td>
                <td className={tdNum}>{brlCompact(f.invest)}</td>
                <td className={tdNum}>{brlCompact(f.receita)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {Math.abs(r.somaPctMidia - 1) > 0.005 && (
        <Nota className="text-warning-text">As partes somam {pct(r.somaPctMidia)}; o cálculo reparte a mídia na proporção delas.</Nota>
      )}
    </div>
  );
}

function BarraMeta() {
  const r = useResultado().setima;
  const plano = useStore((s) => s.plano.setima);
  const escala = Math.max(plano.meta, r.receita) || 1;
  return (
    <Secao id="barra-setima" titulo="De onde vem o LTV" extra={`${brlCompact(r.receita)} de ${brlCompact(plano.meta)}`}>
      <div className="relative h-8 w-full overflow-hidden rounded-field bg-surface-2">
        <div className="flex h-full">
          {plano.frentes.map((f, i) => (
            <div key={f.id} className={cn('h-full transition-[width] duration-200', COR[f.id])} style={{ width: `${(r.frentes[i].receita / escala) * 100}%` }} />
          ))}
        </div>
        <div aria-hidden className="absolute inset-y-0 border-r-2 border-dashed border-ink-1" style={{ left: `${(plano.meta / escala) * 100}%` }} />
      </div>
      <ul className="flex flex-wrap gap-x-6 gap-y-1 text-small text-ink-2">
        {plano.frentes.map((f, i) => (
          <li key={f.id} className="flex items-center gap-2">
            <span aria-hidden className={cn('size-2.5 rounded-[2px]', COR[f.id])} />
            {f.nome} <span className="num text-ink-1">{brlCompact(r.frentes[i].receita)}</span> ({pct(r.frentes[i].pctMeta)})
          </li>
        ))}
      </ul>
      <Nota>
        LTV de 12 meses: o que o cliente compra nos 12 meses a partir do fechamento. O contrato fecha no H1 (os das reuniões de maio e junho, no começo do H2) e o
        LTV conta para a meta até dezembro; o faturamento pode vir depois.
      </Nota>
    </Secao>
  );
}

function Etapa({ label, valor, destaque }: { label: string; valor: React.ReactNode; destaque?: boolean }) {
  return (
    <div className={cn('flex min-w-0 flex-col gap-0.5 rounded-field px-2.5 py-2', destaque ? 'bg-blue-50' : 'bg-surface-2')}>
      <span className="label-caps text-ink-2">{label}</span>
      <span className={cn('num whitespace-nowrap text-h2 xl:text-h1', destaque && 'text-blue-700')}>{valor}</span>
    </div>
  );
}

function FrenteCard({ index }: { index: number }) {
  const f = useStore((s) => s.plano.setima.frentes[index]);
  const r = useResultado().setima.frentes[index];
  const p = (k: string) => ['setima', 'frentes', index, k];
  const seta = (
    <span aria-hidden className="self-center text-ink-3">
      →
    </span>
  );
  return (
    <Card as="article" aria-labelledby={`frente-${f.id}`} className="flex flex-col gap-5">
      <div className="flex items-start gap-3">
        <span aria-hidden className={cn('mt-1.5 size-3 shrink-0 rounded-[3px]', COR[f.id])} />
        <div>
          <h3 id={`frente-${f.id}`} className="text-h2">
            {f.nome}
          </h3>
          <Nota>{f.descricao}</Nota>
        </div>
      </div>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-body">
        <div>
          <dt className="text-ink-2">Contratos</dt>
          <dd className="text-h2">
            <EditableNumber path={p('contratos')} formato="int" label={`Contratos, ${f.nome}`} />
          </dd>
        </div>
        <div>
          <dt className="text-ink-2">LTV 12 meses</dt>
          <dd className="text-h2">
            <EditableNumber path={p('ltv')} formato="brlCompact" label={`LTV de 12 meses, ${f.nome}`} />
          </dd>
        </div>
        <div>
          <dt className="text-ink-2">Reunião → oportunidade</dt>
          <dd className="text-h2">
            <EditableNumber path={p('reuniaoOpp')} formato="pct" label={`Reunião para oportunidade, ${f.nome}`} />
          </dd>
        </div>
        <div>
          <dt className="text-ink-2">Oportunidade → contrato</dt>
          <dd className="text-h2">
            <EditableNumber path={p('oppContrato')} formato="pct" label={`Oportunidade para contrato, ${f.nome}`} />
          </dd>
        </div>
      </dl>
      <div className="mt-auto flex flex-col gap-2">
        <div className="grid grid-cols-[1fr_auto_1fr_auto_1.6fr] gap-1.5">
          <Etapa label="Reuniões" valor={<AnimatedNumber value={r.reunioes} format={int} />} destaque />
          {seta}
          <Etapa label="Oport." valor={<AnimatedNumber value={r.opps} format={int} />} />
          {seta}
          <Etapa label="LTV" valor={<AnimatedNumber value={r.receita} format={(v) => brlCompact(v)} />} />
        </div>
        <p className="text-body">
          Mídia: <EditableNumber path={p('pctMidia')} formato="pct" label={`Parte da mídia, ${f.nome}`} /> ={' '}
          <span className="num font-medium">{brlCompact(r.midia)}</span> no semestre · {brlCompact(r.midiaPorReuniao)} de mídia por reunião
        </p>
        <Nota>
          Com custo fixo: {brlCompact(r.custoReuniao)} por reunião · {brlCompact(r.custoOpp)} por oportunidade · {brlCompact(r.custoContrato)} por contrato.
        </Nota>
        <Nota>
          1 contrato a cada {dec1(r.reunioesPorContrato)} reuniões ({pct(r.conversao)} de conversão total).
          {f.universo !== null && r.pctUniverso !== null && (
            <>
              {' '}
              Fechar {int(r.contratos)} de <EditableNumber path={p('universo')} formato="int" label={`Universo, ${f.nome}`} /> lançamentos mapeados (
              <span className={r.pctUniverso > 0.5 ? 'text-critical-text' : undefined}>{pct(r.pctUniverso)}</span>).
            </>
          )}
        </Nota>
      </div>
    </Card>
  );
}

/** Mídia, reuniões e marcos mês a mês. Mídia e peso das reuniões são editáveis; o funil é acumulado no fim do mês. */
function MesAMes() {
  const r = useResultado().setima;
  const frentes = useStore((s) => s.plano.setima.frentes);
  return (
    <Secao
      id="meses-setima"
      titulo="Mídia, reuniões e marcos mês a mês"
      extra={`Mídia ${brlCompact(r.invest.midia)} no semestre, dividida por funil`}
    >
      <div className="-mx-3 overflow-x-auto">
        <table className="w-full min-w-[1080px] border-collapse text-body">
          <thead>
            <tr className="border-b border-border">
              <th className={th}>Mês</th>
              <th className={cn(th, 'text-right')}>Mídia</th>
              {frentes.map((f) => (
                <th key={f.id} className={cn(th, 'text-right')}>
                  {CURTO[f.id]}
                </th>
              ))}
              <th className={cn(th, 'text-right')}>% reuniões</th>
              <th className={cn(th, 'text-right')}>Reuniões no mês</th>
              <th className={cn(th, 'text-right')}>Oport. acum.</th>
              <th className={cn(th, 'text-right')}>Contratos acum.</th>
              <th className={cn(th, 'text-right')}>LTV acum.</th>
              <th className={th}>Marco</th>
            </tr>
          </thead>
          <tbody>
            {r.meses.map((m, i) => (
              <tr key={m.mes} className="border-b border-grid">
                <td className={cn(td, 'font-medium')}>{m.mes}</td>
                <td className={tdNum}>
                  <EditableNumber path={['setima', 'midia', i]} formato="brlCompact" label={`Mídia de ${m.mes}`} />
                </td>
                {m.midiaFrentes.map((v, j) => (
                  <td key={j} className={cn(tdNum, 'text-ink-2')}>
                    {brlCompact(v)}
                  </td>
                ))}
                <td className={tdNum}>
                  <EditableNumber path={['setima', 'distribReunioes', i]} formato="pct" label={`Parte das reuniões em ${m.mes}`} />
                </td>
                <td className={tdNum}>{dec1(m.reunioesMes)}</td>
                <td className={tdNum}>{int(m.oppsAcum)}</td>
                <td className={tdNum}>{int(m.contratosAcum)}</td>
                <td className={tdNum}>{brlCompact(m.receitaAcum)}</td>
                <td className={cn(td, 'text-ink-2')}>{m.marco}</td>
              </tr>
            ))}
            <tr className="border-b border-grid font-medium">
              <td className={td}>Total</td>
              <td className={tdNum}>{brlCompact(r.invest.midia)}</td>
              {r.frentes.map((f) => (
                <td key={f.id} className={tdNum}>
                  {brlCompact(f.midia)}
                </td>
              ))}
              <td className={tdNum} colSpan={5} />
            </tr>
            <tr className="text-ink-2">
              <td className={cn(td, 'font-medium')}>jul+</td>
              <td className={tdNum} colSpan={7} />
              <td className={tdNum}>+{dec1(r.contratosDepois)}</td>
              <td className={tdNum}>+{brlCompact(r.receitaDepois)}</td>
              <td className={td}>Contratos das reuniões de maio e junho, que fecham no começo do H2.</td>
            </tr>
          </tbody>
        </table>
      </div>
      <Nota>
        A oportunidade vem um mês depois da reunião e o contrato, dois meses depois. Os pesos das reuniões são normalizados para somar 100%.
      </Nota>
    </Secao>
  );
}

const STATUS: Record<StatusLancamento, { texto: string; cor: string }> = {
  confirmado: { texto: 'Confirmado', cor: 'bg-good' },
  a_confirmar: { texto: 'A confirmar', cor: 'bg-warning' },
  sem_tempo: { texto: 'Mapeado, sem tempo', cor: 'bg-ink-3' },
};

/** Cronograma de lançamentos da planilha: o norte da abordagem da Indústria automotiva. */
function Cronograma() {
  const lancs = useStore((s) => s.plano.setima.lancamentos);
  const conta = (st: StatusLancamento) => lancs.filter((l) => l.status === st).length;
  const semTempo = conta('sem_tempo');
  return (
    <Secao
      id="cronograma"
      titulo="Cronograma de lançamentos"
      extra={`${lancs.length - semTempo} lançamentos no H1: ${conta('confirmado')} confirmados e ${conta('a_confirmar')} a confirmar${semTempo ? `, mais ${semTempo} mapeado${semTempo > 1 ? 's' : ''} sem tempo para prospectar` : ''}`}
    >
      <div className="-mx-3 overflow-x-auto">
        <table className="w-full min-w-[720px] border-collapse text-body">
          <thead>
            <tr className="border-b border-border">
              <th className={th}>Montadora</th>
              <th className={th}>Lançamento</th>
              <th className={th}>Status</th>
              {MESES.map((m) => (
                <th key={m} className={cn(th, 'text-center')}>
                  {m}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {lancs.map((l) => (
              <tr key={l.montadora + l.modelo} className={cn('border-b border-grid last:border-0', l.status === 'sem_tempo' && 'text-ink-2')}>
                <td className={cn(td, 'font-medium')}>{l.montadora}</td>
                <td className={td}>{l.modelo}</td>
                <td className={td}>
                  <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-small">
                    <span aria-hidden className={cn('size-2 rounded-full', STATUS[l.status].cor)} />
                    {STATUS[l.status].texto}
                  </span>
                </td>
                {MESES.map((m, i) => {
                  const fim = l.mesLancamento ?? N_MESES;
                  return (
                    <td key={m} className="px-1 py-2">
                      <div
                        className={cn(
                          'h-5 rounded-[3px]',
                          i === l.mesLancamento ? (l.status === 'sem_tempo' ? 'bg-orange-500/40' : 'bg-orange-500') : i >= l.mesProspectar && i < fim ? 'bg-blue-100' : 'bg-transparent',
                        )}
                      />
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="flex flex-wrap gap-x-6 gap-y-1 text-small text-ink-2">
        <li className="flex items-center gap-2">
          <span aria-hidden className="size-2.5 rounded-[2px] bg-blue-100" /> Janela de abordagem
        </li>
        <li className="flex items-center gap-2">
          <span aria-hidden className="size-2.5 rounded-[2px] bg-orange-500" /> Mês do lançamento
        </li>
        <li>Sem barra laranja: lançamento no H1 com mês a confirmar.</li>
        <li>Mapeado, sem tempo: lança em janeiro e fica fora da conta de contratos.</li>
      </ul>
    </Secao>
  );
}

export function SetimaTab() {
  const n = useStore((s) => s.plano.setima.frentes.length);
  return (
    <div className="flex flex-col gap-4 lg:gap-6">
      <Resumo />
      <Investimento />
      <BarraMeta />
      <section aria-label="Frentes" className="grid grid-cols-1 gap-4 lg:grid-cols-3 lg:gap-6">
        {Array.from({ length: n }, (_, i) => (
          <FrenteCard key={i} index={i} />
        ))}
      </section>
      <MesAMes />
      <Cronograma />
    </div>
  );
}
