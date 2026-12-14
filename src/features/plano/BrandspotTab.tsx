import { AnimatedNumber } from '../../components/ui/AnimatedNumber';
import { Card } from '../../components/ui/Card';
import { brl, brlCompact, dec1 } from '../../domain/format';
import { useResultado, useStore } from '../../state/store';
import { MesesSimples } from './MesesSimples';
import { Campo, InvestimentoTexto, Numero, Secao } from './partes';

export function BrandspotTab() {
  const r = useResultado().brandspot;
  const descricao = useStore((s) => s.plano.brandspot.descricao);
  return (
    <div className="flex flex-col gap-4 lg:gap-6">
      <Card as="section" aria-label="Resumo da Brandspot" className="grid grid-cols-2 gap-6 lg:grid-cols-4">
        <Numero label="Contratos no semestre">
          <AnimatedNumber value={r.contratos} format={dec1} />
        </Numero>
        <Numero label="Valor do contrato" sub="Mensalidade × prazo">
          <AnimatedNumber value={r.valorContrato} format={(v) => brlCompact(v)} />
        </Numero>
        <Numero label="Receita contratada">
          <AnimatedNumber value={r.receita} format={(v) => brlCompact(v)} />
        </Numero>
        <Numero label="Investimento de aquisição" sub={<InvestimentoTexto inv={r.invest} />}>
          <AnimatedNumber value={r.invest.total} format={brl} />
        </Numero>
      </Card>

      <Secao id="funil-brandspot" titulo="Funil" extra={descricao}>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-body lg:grid-cols-3">
          <Campo label="Contas trabalhadas" path={['brandspot', 'contas']} formato="int" />
          <Campo label="Conta → reunião" path={['brandspot', 'contaReuniao']} formato="pct" />
          <Campo label="Reunião → visita" path={['brandspot', 'reuniaoVisita']} formato="pct" />
          <Campo label="Visita → contrato" path={['brandspot', 'visitaContrato']} formato="pct" />
          <Campo label="Mensalidade" path={['brandspot', 'mensalidade']} formato="brlCompact" />
          <Campo label="Prazo (meses)" path={['brandspot', 'prazoMeses']} formato="int" />
        </dl>
        <p className="text-body">
          {dec1(r.reunioes)} reuniões → {dec1(r.visitas)} visitas → <span className="num font-medium">{dec1(r.contratos)}</span> contrato(s)
        </p>
      </Secao>

      <MesesSimples marca="brandspot" meses={r.meses} etapa="Reuniões" id="meses-brandspot" decimais notaMidia="A mídia sai do orçamento de Sétima + Brandspot; edite na aba Sétima." />
    </div>
  );
}
