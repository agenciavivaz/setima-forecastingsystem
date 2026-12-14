import { ArrowRight } from 'lucide-react';
import { brlCompact, dec1, int, pct } from '../../domain/format';
import { useResults } from '../../state/store';
import { EditableNumber } from '../../components/ui/EditableNumber';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { cn } from '../../components/ui/cn';

function Linha({ k, atual, nec, fmt }: { k: string; atual: number; nec: number; fmt: (v: number) => string }) {
  return (
    <tr className="border-t border-border">
      <th scope="row" className="py-2 pr-3 text-left font-normal text-ink-2">
        {k}
      </th>
      <td className="num py-2 pr-3 text-right text-ink-2">{fmt(atual)}</td>
      <td className="py-2 text-center text-ink-2" aria-hidden>
        <ArrowRight size={14} strokeWidth={1.5} className="inline" />
      </td>
      <td className="num py-2 pl-3 text-right font-medium text-ink-1">{fmt(nec)}</td>
    </tr>
  );
}

/**
 * Calculadora da meta: com as taxas atuais, o que é preciso para a meta de novos.
 * Tudo vem de Results.setima.calculadora; ticket pela metade dobra contratos, leads e verba.
 */
export function Calculadora() {
  const r = useResults();
  const st = r.setima;
  const c = st.calculadora;
  const sobra = c.gap <= 0;
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
      <div className="rounded-card border border-border bg-surface-1 p-6 lg:col-span-2">
        <div className="label-caps text-ink-2">Meta de contratos novos</div>
        <div className="num mt-2 text-kpi">
          <EditableNumber path={['setima', 'metaNovos']} formato="brlCompact" label="Meta de contratos novos (calculadora)" />
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-body text-ink-2">
          plano atual <span className="num font-medium text-ink-1">{brlCompact(c.planoNovos)}</span>
          <StatusBadge status={c.status} label={sobra ? `passa a meta em ${brlCompact(-c.gap)}` : `faltam ${brlCompact(c.gap)}`} />
        </div>
        <p className="mt-4 text-body text-ink-1">
          Com ticket médio de <span className="num font-medium">{brlCompact(c.ticketMedio)}</span>, a meta pede <span className="num font-medium">{dec1(c.necessario.contratos)}</span> contratos. Com as taxas atuais, o funil inteiro precisa ser{' '}
          <span className="num font-semibold">{dec1(c.fator)}×</span> o plano.
        </p>
        <p className="mt-3 text-small text-ink-2">
          Mexa no ticket, nas taxas, no CPL ou na mídia e veja o efeito: ticket pela metade pede o dobro de contratos, de leads e de verba; CPL menor traz mais leads com a mesma verba.
        </p>
      </div>

      <div className="rounded-card border border-border bg-surface-1 p-6 lg:col-span-3">
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          <div>
            <h3 className="text-h2">Escalar o plano inteiro</h3>
            <p className="mt-1 text-small text-ink-2">Mesmo mix de motores e mesmas taxas.</p>
            <table className="mt-3 w-full border-collapse text-body">
              <caption className="sr-only">Plano atual contra o necessário para a meta</caption>
              <thead>
                <tr className="text-small text-ink-2">
                  <th scope="col" className="pb-1 text-left font-normal" />
                  <th scope="col" className="pb-1 pr-3 text-right font-normal">
                    plano
                  </th>
                  <th scope="col" />
                  <th scope="col" className="pb-1 pl-3 text-right font-normal">
                    para a meta
                  </th>
                </tr>
              </thead>
              <tbody>
                <Linha k="Contas em ABM" atual={st.totais.contasAbm} nec={c.necessario.contasAbm} fmt={int} />
                <Linha k="Leads inbound" atual={st.inboundCenarios[st.inboundAtivo].leads} nec={c.necessario.leads} fmt={int} />
                <Linha k="Reuniões" atual={st.totais.reunioes} nec={c.necessario.reunioes} fmt={dec1} />
                <Linha k="Oportunidades" atual={st.totais.opps} nec={c.necessario.opps} fmt={dec1} />
                <Linha k="Contratos" atual={st.totais.contratos} nec={c.necessario.contratos} fmt={dec1} />
                <Linha k="Mídia Sétima" atual={st.midiaH1.total} nec={c.necessario.midia} fmt={(v) => brlCompact(v)} />
                <Linha k="Investimento Sétima" atual={st.invest} nec={c.necessario.invest} fmt={(v) => brlCompact(v)} />
              </tbody>
            </table>
          </div>
          <div>
            <h3 className="text-h2">Fechar a diferença com inbound</h3>
            <p className="mt-1 text-small text-ink-2">Verba extra em jan–abr, com o CPL e as taxas do cenário de inbound no plano.</p>
            {sobra ? (
              <p className="mt-4 rounded-field bg-surface-2 px-4 py-3 text-body text-ink-1">
                O plano já passa a meta em <span className="num font-semibold">{brlCompact(-c.gap)}</span>. Não é preciso verba extra.
              </p>
            ) : (
              <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3">
                <div>
                  <dt className="text-small text-ink-2">Contratos a mais</dt>
                  <dd className="num text-h2 text-ink-1">{dec1(c.viaInbound.contratos)}</dd>
                </div>
                <div>
                  <dt className="text-small text-ink-2">Leads a mais</dt>
                  <dd className="num text-h2 text-ink-1">{int(c.viaInbound.leads)}</dd>
                </div>
                <div>
                  <dt className="text-small text-ink-2">Verba extra</dt>
                  <dd className="num text-h2 text-ink-1">{brlCompact(c.viaInbound.verba)}</dd>
                </div>
                <div>
                  <dt className="text-small text-ink-2">Investimento Sétima</dt>
                  <dd className="num text-h2 text-ink-1">{brlCompact(c.viaInbound.investTotal)}</dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-small text-ink-2">Investimento ÷ meta</dt>
                  <dd className={cn('flex items-center gap-2')}>
                    <span className="num text-h2 text-ink-1">{pct(c.viaInbound.investSobreMeta, 1)}</span>
                    <StatusBadge status={c.viaInbound.cabeNoTeto ? 'noPlano' : 'abaixo'} label={c.viaInbound.cabeNoTeto ? 'cabe no teto' : 'passa do teto'} />
                  </dd>
                </div>
              </dl>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
