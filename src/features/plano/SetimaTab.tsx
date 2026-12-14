import { AnimatedNumber } from '../../components/ui/AnimatedNumber';
import { Card, Nota } from '../../components/ui/Card';
import { EditableNumber } from '../../components/ui/EditableNumber';
import { cn } from '../../components/ui/cn';
import { brlCompact, dec1, int, pct } from '../../domain/format';
import type { FrenteId } from '../../domain/plano';
import { useResultado, useStore } from '../../state/store';
import { InvestimentoTexto, Numero, Secao, td, tdNum, th } from './partes';

const COR: Record<FrenteId, string> = {
  automotiva: 'bg-blue-700',
  duraveis: 'bg-blue-350',
  inbound: 'bg-orange-500',
};

function Resumo() {
  const r = useResultado().setima;
  const teto = useStore((s) => s.plano.setima.tetoInvestPct);
  return (
    <Card as="section" aria-label="Resumo da Sétima" className="grid grid-cols-2 gap-6 lg:grid-cols-4">
      <Numero label="Meta de receita nova">
        <EditableNumber path={['setima', 'meta']} formato="brlCompact" label="Meta de receita nova" />
      </Numero>
      <Numero
        label="Receita projetada"
        sub={
          <span className={r.falta > 0 ? 'text-critical-text' : 'text-good-text'}>
            {r.falta > 0 ? `Faltam ${brlCompact(r.falta)}` : 'Bate a meta'} · {pct(r.pctMeta)}
          </span>
        }
      >
        <AnimatedNumber value={r.receita} format={(v) => brlCompact(v)} />
      </Numero>
      <Numero
        label="Reuniões no semestre"
        sub={
          <>
            {dec1(r.reunioesMes)} por mês em <EditableNumber path={['setima', 'mesesProspeccao']} formato="int" min={1} max={6} label="Meses de prospecção" /> meses · antes:{' '}
            <EditableNumber path={['setima', 'reunioesPlanoAnterior']} formato="int" label="Reuniões do forecast anterior" />
          </>
        }
      >
        <AnimatedNumber value={r.reunioes} format={int} />
      </Numero>
      <Numero
        label="Investimento de aquisição"
        sub={
          <>
            <InvestimentoTexto inv={r.invest} teto={teto} /> · teto{' '}
            <EditableNumber path={['setima', 'tetoInvestPct']} formato="pct" label="Teto de investimento sobre a receita" />
          </>
        }
      >
        <AnimatedNumber value={r.invest.total} format={(v) => brlCompact(v)} />
      </Numero>
    </Card>
  );
}

function BarraMeta() {
  const r = useResultado().setima;
  const plano = useStore((s) => s.plano.setima);
  const escala = Math.max(plano.meta, r.receita) || 1;
  return (
    <Secao id="barra-setima" titulo="De onde vem a receita" extra={`${brlCompact(r.receita)} de ${brlCompact(plano.meta)}`}>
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
          <dt className="text-ink-2">Ticket médio</dt>
          <dd className="text-h2">
            <EditableNumber path={p('ticket')} formato="brlCompact" label={`Ticket médio, ${f.nome}`} />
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
          <Etapa label="Receita" valor={<AnimatedNumber value={r.receita} format={(v) => brlCompact(v)} />} />
        </div>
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

/** Mídia e marcos mês a mês: a mídia é editável; os números do funil são acumulados no fim do mês. */
function MesAMes() {
  const r = useResultado().setima;
  const pctAbm = useStore((s) => s.plano.setima.pctAbm);
  return (
    <Secao
      id="meses-setima"
      titulo="Mídia e marcos mês a mês"
      extra={
        <>
          Mídia {brlCompact(r.invest.midia)} no semestre · <EditableNumber path={['setima', 'pctAbm']} formato="pct" label="Parte da mídia em ABM" /> ABM ({brlCompact(r.midiaAbm)}) e{' '}
          {pct(1 - pctAbm)} inbound ({brlCompact(r.midiaInbound)})
        </>
      }
    >
      <div className="-mx-3 overflow-x-auto">
        <table className="w-full min-w-[860px] border-collapse text-body">
          <thead>
            <tr className="border-b border-border">
              <th className={th}>Mês</th>
              <th className={cn(th, 'text-right')}>Mídia</th>
              <th className={cn(th, 'text-right')}>ABM</th>
              <th className={cn(th, 'text-right')}>Inbound</th>
              <th className={cn(th, 'text-right')}>Reuniões</th>
              <th className={cn(th, 'text-right')}>Oport.</th>
              <th className={cn(th, 'text-right')}>Contratos</th>
              <th className={cn(th, 'text-right')}>Receita</th>
              <th className={th}>Marco</th>
            </tr>
          </thead>
          <tbody>
            {r.meses.map((m, i) => (
              <tr key={m.mes} className="border-b border-grid last:border-0">
                <td className={cn(td, 'font-medium')}>{m.mes}</td>
                <td className={tdNum}>
                  <EditableNumber path={['setima', 'midia', i]} formato="brlCompact" label={`Mídia de ${m.mes}`} />
                </td>
                <td className={cn(tdNum, 'text-ink-2')}>{brlCompact(m.midiaAbm)}</td>
                <td className={cn(tdNum, 'text-ink-2')}>{brlCompact(m.midiaInbound)}</td>
                <td className={tdNum}>{int(m.reunioesAcum)}</td>
                <td className={tdNum}>{int(m.oppsAcum)}</td>
                <td className={tdNum}>{int(m.contratosAcum)}</td>
                <td className={tdNum}>{brlCompact(m.receitaAcum)}</td>
                <td className={cn(td, 'text-ink-2')}>{m.marco}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Nota>Reuniões, oportunidades, contratos e receita são acumulados no fim do mês. As reuniões se distribuem igualmente nos meses de prospecção, as oportunidades vêm um mês depois e os contratos fecham de março a junho.</Nota>
    </Secao>
  );
}

export function SetimaTab() {
  const n = useStore((s) => s.plano.setima.frentes.length);
  return (
    <div className="flex flex-col gap-4 lg:gap-6">
      <Resumo />
      <BarraMeta />
      <section aria-label="Frentes" className="grid grid-cols-1 gap-4 lg:grid-cols-3 lg:gap-6">
        {Array.from({ length: n }, (_, i) => (
          <FrenteCard key={i} index={i} />
        ))}
      </section>
      <MesAMes />
    </div>
  );
}
