import { AnimatedNumber } from '../../components/ui/AnimatedNumber';
import { Card, Nota } from '../../components/ui/Card';
import { EditableNumber } from '../../components/ui/EditableNumber';
import { brl, brlCompact, dec1, int, pct } from '../../domain/format';
import { useResultado, useStore } from '../../state/store';
import { MesesSimples } from './MesesSimples';
import { Campo, InvestimentoTexto, Numero, Secao } from './partes';

export function S555Tab() {
  const r = useResultado().s555;
  const ref = useStore((s) => s.plano.s555.ref2026);
  return (
    <div className="flex flex-col gap-4 lg:gap-6">
      <Card as="section" aria-label="Resumo do 555 Studios" className="grid grid-cols-2 gap-6 lg:grid-cols-4">
        <Numero label="Meta H1/2027">
          <EditableNumber path={['s555', 'meta']} formato="brlCompact" label="Meta do 555 no H1" />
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
        <Numero label="Contra o H1/2026" sub={`H1/2026: ${brlCompact(ref.receitaH1)} · ano 2026: ${brlCompact(ref.receitaAno)}`}>
          <span className={r.crescimentoH1 >= 0 ? 'text-good-text' : 'text-critical-text'}>
            {r.crescimentoH1 >= 0 ? '+' : '−'}
            {pct(Math.abs(r.crescimentoH1))}
          </span>
        </Numero>
        <Numero label="Investimento de aquisição" sub={<InvestimentoTexto inv={r.invest} />}>
          <AnimatedNumber value={r.invest.total} format={brl} />
        </Numero>
      </Card>

      <Secao id="funil-555" titulo="Funil: base de agências e produtoras" extra="Sem buscar clientes novos: o crescimento vem da conversão.">
        <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-body lg:grid-cols-3">
          <Campo label="Propostas por mês" path={['s555', 'propostasMes']} formato="int" />
          <Campo label="Proposta → ganho" path={['s555', 'taxaGanho']} formato="pct" />
          <Campo label="Ticket médio" path={['s555', 'ticket']} formato="brlCompact" />
        </dl>
        <p className="text-body">
          {int(r.propostas)} propostas no semestre → <span className="num font-medium">{dec1(r.contratos)}</span> contratos →{' '}
          <span className="num font-medium">{brlCompact(r.receita)}</span>
        </p>
        <Nota>
          Referência 2026 (Odoo, até 10/12): {int(ref.propostas)} propostas, {int(ref.ganhos)} ganhos, taxa de ganho de {pct(ref.taxaGanho)} e ticket médio de {brlCompact(ref.ticket)}.
          A taxa caiu para cerca de 10% a partir de setembro; os maiores motivos de perda foram "não tivemos retorno" (47) e "cliente perdeu a concorrência" (35).
        </Nota>
      </Secao>

      <MesesSimples marca="s555" meses={r.meses} etapa="Propostas" id="meses-555" decimais />
    </div>
  );
}
