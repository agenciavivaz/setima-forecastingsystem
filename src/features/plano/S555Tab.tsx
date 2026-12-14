import { AnimatedNumber } from '../../components/ui/AnimatedNumber';
import { Card, Nota } from '../../components/ui/Card';
import { EditableNumber } from '../../components/ui/EditableNumber';
import { brl, brlCompact, dec1, int, pct } from '../../domain/format';
import { useResultado, useStore } from '../../state/store';
import { MesesSimples } from './MesesSimples';
import { Campo, InvestimentoTexto, Numero, Secao } from './partes';

export function S555Tab() {
  const r = useResultado().s555;
  const plano = useStore((s) => s.plano.s555);
  const ref = plano.ref2026;
  return (
    <div className="flex flex-col gap-4 lg:gap-6">
      <Card as="section" aria-label="Resumo do 555 Studios" className="grid grid-cols-2 gap-6 lg:grid-cols-4">
        <Numero label="Meta de receita adicional H1/2027" sub={`${brlCompact(r.metaAno)} no ano: +${pct(plano.crescimento)} sobre 2026`}>
          <AnimatedNumber value={r.meta} format={(v) => brlCompact(v)} />
        </Numero>
        <Numero
          label="Receita adicional projetada"
          sub={
            <span className={r.falta > 0 ? 'text-critical-text' : 'text-good-text'}>
              {r.falta > 0 ? `Faltam ${brlCompact(r.falta)}` : 'Bate a meta'} · {pct(r.pctMeta)}
            </span>
          }
        >
          <AnimatedNumber value={r.receita} format={(v) => brlCompact(v)} />
        </Numero>
        <Numero label="Crescimento sobre 2026" sub={`Receita 2026: ${brlCompact(ref.receitaAno)} (Odoo)`}>
          <span className="inline-flex items-baseline gap-1">
            +<EditableNumber path={['s555', 'crescimento']} formato="pct" label="Crescimento sobre 2026" />
          </span>
        </Numero>
        <Numero label="Investimento de aquisição" sub={<InvestimentoTexto inv={r.invest} />}>
          <AnimatedNumber value={r.invest.total} format={brl} />
        </Numero>
      </Card>

      <Secao id="funil-555" titulo="Funil: base de agências e produtoras" extra="Clientes já mapeados: o adicional vem de converter mais as cotações, com ABM e cadência de follow-up.">
        <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-body lg:grid-cols-4">
          <Campo label="Propostas por mês" path={['s555', 'propostasMes']} formato="int" />
          <Campo label="Proposta → ganho em 2026" path={['s555', 'taxaBase']} formato="pct" />
          <Campo label="Proposta → ganho com a cadência" path={['s555', 'taxaGanho']} formato="pct" />
          <Campo label="Ticket médio" path={['s555', 'ticket']} formato="brlCompact" />
        </dl>
        <p className="text-body">
          {int(r.propostas)} propostas no semestre × {pct(Math.max(0, plano.taxaGanho - plano.taxaBase))} a mais de conversão →{' '}
          <span className="num font-medium">{dec1(r.contratos)}</span> contratos a mais →{' '}
          <span className="num font-medium">{brlCompact(r.receita)}</span> de receita adicional
        </p>
        <Nota>
          A base já traria cerca de {brlCompact(r.receitaBase)} no semestre com a conversão de 2026. Esse valor fica fora da meta e do % de investimento.
        </Nota>
        <Nota>
          Referência 2026 (Odoo, até 10/12): {int(ref.propostas)} propostas, {int(ref.ganhos)} ganhos, taxa de ganho de {pct(ref.taxaGanho)} e ticket médio de {brlCompact(ref.ticket)}.
          A taxa caiu para cerca de 10% a partir de setembro; os maiores motivos de perda foram "não tivemos retorno" (47) e "cliente perdeu a concorrência" (35).
        </Nota>
      </Secao>

      <MesesSimples marca="s555" meses={r.meses} etapa="Propostas" id="meses-555" decimais titulo="Mídia e marcos mês a mês (contratos e receita adicionais)" />
    </div>
  );
}
