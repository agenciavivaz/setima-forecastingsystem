import { Nota } from '../../components/ui/Card';
import { EditableNumber } from '../../components/ui/EditableNumber';
import { cn } from '../../components/ui/cn';
import { brl, pct } from '../../domain/format';
import { useResultado, useStore } from '../../state/store';
import { Secao, td, tdNum, th } from './partes';

export function CustosTab() {
  const itens = useStore((s) => s.plano.custosFixos);
  const r = useResultado();
  const marcas = [
    { nome: 'Sétima', inv: r.setima.invest, receita: r.setima.receita },
    { nome: '555 Studios', inv: r.s555.invest, receita: r.s555.receita },
    { nome: 'Brandspot (H1)', inv: r.brandspot.investH1, receita: 0 },
  ];
  return (
    <div className="flex flex-col gap-4 lg:gap-6">
      <Secao id="custos" titulo="Custos fixos" extra={`${brl(r.fixoMes)} por mês · ${brl(r.fixoSemestre)} no semestre`}>
        <div className="-mx-3 overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-body">
            <thead>
              <tr className="border-b border-border">
                <th className={th}>Bloco</th>
                <th className={th}>Item</th>
                <th className={cn(th, 'text-right')}>Por mês</th>
                <th className={cn(th, 'text-right')}>Semestre</th>
                <th className={th}>Observação</th>
              </tr>
            </thead>
            <tbody>
              {itens.map((c, i) => (
                <tr key={c.item} className="border-b border-grid last:border-0">
                  <td className={cn(td, 'text-ink-2')}>{c.bloco}</td>
                  <td className={td}>{c.item}</td>
                  <td className={tdNum}>
                    <EditableNumber path={['custosFixos', i, 'valorMes']} formato="brl" nullable label={`Custo por mês, ${c.item}`} />
                  </td>
                  <td className={cn(tdNum, 'text-ink-2')}>{c.valorMes === null ? '–' : brl(c.valorMes * 6)}</td>
                  <td className={cn(td, 'text-ink-2')}>{c.observacao}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {r.fixoAPreencher > 0 && <Nota>{r.fixoAPreencher} itens ainda sem valor contam como zero.</Nota>}
      </Secao>

      <Secao id="rateio" titulo="Rateio pela mídia e investimento total" extra="H1. Cada marca fica com a parte do custo fixo igual à sua parte da mídia. A Brandspot tem meta anual: o % dela está na aba dela.">
        <div className="-mx-3 overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-body">
            <thead>
              <tr className="border-b border-border">
                <th className={th}>Marca</th>
                <th className={cn(th, 'text-right')}>Mídia</th>
                <th className={cn(th, 'text-right')}>Peso</th>
                <th className={cn(th, 'text-right')}>Custo fixo</th>
                <th className={cn(th, 'text-right')}>Investimento</th>
                <th className={cn(th, 'text-right')}>% da receita</th>
              </tr>
            </thead>
            <tbody>
              {marcas.map((m) => (
                <tr key={m.nome} className="border-b border-grid">
                  <td className={cn(td, 'font-medium')}>{m.nome}</td>
                  <td className={tdNum}>{brl(m.inv.midia)}</td>
                  <td className={tdNum}>{pct(m.inv.peso, 1)}</td>
                  <td className={tdNum}>{brl(m.inv.fixoRateado)}</td>
                  <td className={tdNum}>{brl(m.inv.total)}</td>
                  <td className={tdNum}>{m.receita > 0 ? pct(m.inv.pctReceita, 1) : '–'}</td>
                </tr>
              ))}
              <tr className="font-medium">
                <td className={td}>Grupo</td>
                <td className={tdNum}>{brl(r.midiaTotal)}</td>
                <td className={tdNum}>100%</td>
                <td className={tdNum}>{brl(r.fixoSemestre)}</td>
                <td className={tdNum}>{brl(r.investTotal)}</td>
                <td className={tdNum}>{pct(r.receitaTotal > 0 ? r.investTotal / r.receitaTotal : 0, 1)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </Secao>
    </div>
  );
}
