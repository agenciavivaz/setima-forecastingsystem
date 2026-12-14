import { EditableNumber } from '../../components/ui/EditableNumber';
import { cn } from '../../components/ui/cn';
import { brlCompact, dec1, int } from '../../domain/format';
import type { MesSimples } from '../../domain/plano';
import { Secao, td, tdNum, th } from './partes';

/** Mídia (editável) e marcos mês a mês de uma marca com funil simples. */
export function MesesSimples({ marca, meses, etapa, id, decimais, notaMidia, titulo }: { marca: 's555' | 'brandspot'; meses: MesSimples[]; etapa: string; id: string; decimais?: boolean; notaMidia?: string; titulo?: string }) {
  const n = decimais ? dec1 : int;
  return (
    <Secao id={id} titulo={titulo ?? "Mídia e marcos mês a mês"} extra={notaMidia}>
      <div className="-mx-3 overflow-x-auto">
        <table className="w-full min-w-[720px] border-collapse text-body">
          <thead>
            <tr className="border-b border-border">
              <th className={th}>Mês</th>
              <th className={cn(th, 'text-right')}>Mídia</th>
              <th className={cn(th, 'text-right')}>{etapa}</th>
              <th className={cn(th, 'text-right')}>Contratos</th>
              <th className={cn(th, 'text-right')}>Receita</th>
              <th className={th}>Marco</th>
            </tr>
          </thead>
          <tbody>
            {meses.map((m, i) => (
              <tr key={m.mes} className="border-b border-grid last:border-0">
                <td className={cn(td, 'font-medium')}>{m.mes}</td>
                <td className={tdNum}>
                  <EditableNumber path={[marca, 'midia', i]} formato="brl" label={`Mídia de ${m.mes}`} />
                </td>
                <td className={tdNum}>{n(m.etapaAcum)}</td>
                <td className={tdNum}>{n(m.contratosAcum)}</td>
                <td className={tdNum}>{brlCompact(m.receitaAcum)}</td>
                <td className={cn(td, 'text-ink-2')}>{m.marco}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Secao>
  );
}
