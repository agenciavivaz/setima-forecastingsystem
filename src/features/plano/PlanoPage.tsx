import { RotateCcw } from 'lucide-react';
import type { ReactNode } from 'react';
import { AnimatedNumber } from '../../components/ui/AnimatedNumber';
import { Card, Label, Nota } from '../../components/ui/Card';
import { EditableNumber } from '../../components/ui/EditableNumber';
import { cn } from '../../components/ui/cn';
import { brlCompact, dec1, int, pct } from '../../domain/format';
import type { FrenteId } from '../../domain/plano';
import { useChanges, useResultado, useStore } from '../../state/store';

const COR: Record<FrenteId, string> = {
  lancamentos: 'bg-blue-700',
  linhaBranca: 'bg-blue-350',
  inbound: 'bg-orange-500',
};

function Cabecalho() {
  const mudou = useChanges().length > 0;
  const resetAll = useStore((s) => s.resetAll);
  return (
    <header className="border-b border-border bg-canvas">
      <div className="shell flex h-14 items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span aria-hidden className="size-4 rounded-[3px] bg-ink-1" />
          <h1 className="text-h2">Sétima · Forecast H1/2027</h1>
        </div>
        {mudou && (
          <button
            onClick={resetAll}
            className="inline-flex items-center gap-1.5 rounded-pill border border-border-strong px-3 py-1.5 text-body text-ink-1 hover:bg-surface-2"
          >
            <RotateCcw size={14} strokeWidth={1.5} /> Voltar ao plano oficial
          </button>
        )}
      </div>
    </header>
  );
}

function Numero({ label, children, sub }: { label: string; children: ReactNode; sub?: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <Label>{label}</Label>
      <div className="num text-kpi text-ink-1">{children}</div>
      {sub && <div className="text-small text-ink-2">{sub}</div>}
    </div>
  );
}

/** Meta → receita → reuniões: os quatro números que resumem o plano. */
function Resumo() {
  const r = useResultado();
  return (
    <Card as="section" aria-labelledby="resumo" className="grid grid-cols-2 gap-6 lg:grid-cols-4">
      <h2 id="resumo" className="sr-only">
        Resumo
      </h2>
      <Numero label="Meta de receita nova">
        <EditableNumber path={['meta']} formato="brlCompact" label="Meta de receita nova" />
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
            Forecast anterior: <EditableNumber path={['reunioesPlanoAnterior']} formato="int" label="Reuniões do forecast anterior" />
            {r.reducao > 0 && ` (${int(r.reducao)} a menos)`}
          </>
        }
      >
        <AnimatedNumber value={r.reunioes} format={int} />
      </Numero>
      <Numero
        label="Ritmo"
        sub={
          <>
            em <EditableNumber path={['mesesProspeccao']} formato="int" min={1} max={6} label="Meses de prospecção" /> meses de prospecção · {dec1(r.reunioesSemana)} por semana
          </>
        }
      >
        <AnimatedNumber value={r.reunioesMes} format={dec1} /> <span className="text-h2 text-ink-2">por mês</span>
      </Numero>
    </Card>
  );
}

/** Barra da receita por frente contra a meta. */
function BarraMeta() {
  const r = useResultado();
  const plano = useStore((s) => s.plano);
  const escala = Math.max(plano.meta, r.receita) || 1;
  return (
    <Card as="section" aria-labelledby="barra" className="flex flex-col gap-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="barra" className="text-h2">
          De onde vem a receita
        </h2>
        <span className="num text-small text-ink-2">
          {brlCompact(r.receita)} de {brlCompact(plano.meta)}
        </span>
      </div>
      <div className="relative h-8 w-full overflow-hidden rounded-field bg-surface-2">
        <div className="flex h-full">
          {plano.frentes.map((f, i) => (
            <div
              key={f.id}
              className={cn('h-full transition-[width] duration-200', COR[f.id])}
              style={{ width: `${(r.frentes[i].receita / escala) * 100}%` }}
              title={`${f.nome}: ${brlCompact(r.frentes[i].receita)}`}
            />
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
    </Card>
  );
}

function Etapa({ label, valor, destaque }: { label: string; valor: ReactNode; destaque?: boolean }) {
  return (
    <div className={cn('flex min-w-0 flex-col gap-0.5 rounded-field px-2.5 py-2', destaque ? 'bg-blue-50' : 'bg-surface-2')}>
      <span className="label-caps text-ink-2">{label}</span>
      <span className={cn('num whitespace-nowrap text-h2 xl:text-h1', destaque && 'text-blue-700')}>{valor}</span>
    </div>
  );
}

function Seta() {
  return (
    <span aria-hidden className="self-center text-ink-3">
      →
    </span>
  );
}

/** Uma frente: as premissas (editáveis) e o funil de trás para frente. */
function FrenteCard({ index }: { index: number }) {
  const f = useStore((s) => s.plano.frentes[index]);
  const r = useResultado().frentes[index];
  const p = (k: string) => ['frentes', index, k];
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
          <Seta />
          <Etapa label="Oport." valor={<AnimatedNumber value={r.opps} format={int} />} />
          <Seta />
          <Etapa label="Receita" valor={<AnimatedNumber value={r.receita} format={(v) => brlCompact(v)} />} />
        </div>
        <Nota>
          1 contrato a cada {dec1(r.reunioesPorContrato)} reuniões ({pct(r.conversao)} de conversão total).
          {f.universo !== null && r.pctUniverso !== null && (
            <>
              {' '}
              Fechar {int(f.contratos)} de <EditableNumber path={p('universo')} formato="int" label={`Universo, ${f.nome}`} /> lançamentos mapeados (
              <span className={r.pctUniverso > 0.5 ? 'text-critical-text' : undefined}>{pct(r.pctUniverso)}</span>).
            </>
          )}
        </Nota>
      </div>
    </Card>
  );
}

export function PlanoPage() {
  const n = useStore((s) => s.plano.frentes.length);
  return (
    <div className="min-h-screen">
      <Cabecalho />
      <main id="conteudo" className="shell flex flex-col gap-4 pb-20 pt-6 lg:gap-6 lg:pt-8">
        <Resumo />
        <BarraMeta />
        <section aria-label="Frentes" className="grid grid-cols-1 gap-4 lg:grid-cols-3 lg:gap-6">
          {Array.from({ length: n }, (_, i) => (
            <FrenteCard key={i} index={i} />
          ))}
        </section>
        <Nota>
          Como ler: os números em azul são editáveis. O cálculo vai da receita para as reuniões: contratos ÷ (oportunidade → contrato) dá as oportunidades, e
          oportunidades ÷ (reunião → oportunidade) dá as reuniões, sempre arredondando para cima. Ctrl+Z desfaz.
        </Nota>
      </main>
    </div>
  );
}
