import { useState } from 'react';
import { AlertTriangle, Check } from 'lucide-react';
import { brl, parseEntrada, pct } from '../../domain/format';
import { checarPesos } from '../../domain/actions';
import { useResults, useStore } from '../../state/store';
import { EditableNumber } from '../../components/ui/EditableNumber';
import { SegmentedControl } from '../../components/ui/SegmentedControl';
import { cn } from '../../components/ui/cn';

function PesosEditor() {
  const pesos = useStore((s) => s.scenario.custosFixos.pesos);
  const update = useStore((s) => s.update);
  const [draft, setDraft] = useState(() => ({
    setima: pct(pesos.setima, 1),
    brandspot: pct(pesos.brandspot, 1),
    s555: pct(pesos.s555, 1),
  }));
  const vals = Object.fromEntries(Object.entries(draft).map(([k, v]) => [k, parseEntrada(v, 'pct')])) as Record<keyof typeof draft, number | null>;
  const { soma, ok } = checarPesos(vals);
  const nomes = { setima: 'Sétima', brandspot: 'Brandspot', s555: '555 Studios' } as const;
  return (
    <div className="mt-4 rounded-field border border-border p-4">
      <div className="flex flex-wrap items-end gap-4">
        {(Object.keys(nomes) as (keyof typeof nomes)[]).map((k) => (
          <label key={k} className="flex flex-col gap-1 text-small text-ink-2">
            {nomes[k]}
            <input
              value={draft[k]}
              onChange={(e) => setDraft({ ...draft, [k]: e.target.value })}
              inputMode="decimal"
              aria-invalid={!ok}
              className="num w-24 rounded-field border border-border-strong px-2 py-1 text-body text-blue-500 focus:border-blue-500 focus:outline-none"
            />
          </label>
        ))}
        <button
          disabled={!ok}
          onClick={() =>
            update((s) => {
              s.custosFixos.pesos = { setima: vals.setima!, brandspot: vals.brandspot!, s555: vals.s555! };
              return s;
            })
          }
          className="rounded-pill bg-blue-500 px-3 py-1.5 text-body font-medium text-surface-1 hover:bg-blue-600 disabled:bg-surface-2 disabled:text-ink-2"
        >
          Aplicar pesos
        </button>
      </div>
      <p role={ok ? undefined : 'alert'} className={cn('mt-2 inline-flex items-center gap-1.5 text-small', ok ? 'text-ink-2' : 'text-critical-text')}>
        {ok ? <Check size={14} strokeWidth={1.5} /> : <AlertTriangle size={14} strokeWidth={1.5} />}
        Soma: {Number.isFinite(soma) ? pct(soma, 1) : '—'} {ok ? '' : '· os pesos precisam somar 100% para serem aplicados'}
      </p>
    </div>
  );
}

export function CustosFixos() {
  const itens = useStore((s) => s.scenario.custosFixos.itens);
  const metodo = useStore((s) => s.scenario.custosFixos.metodoRateio);
  const set = useStore((s) => s.set);
  const r = useResults();
  const c = r.custos;
  return (
    <div className="rounded-card border border-border bg-surface-1 p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-h2">Custos fixos por mês</h3>
        <div className="flex items-center gap-3">
          <span className="text-small text-ink-2">Rateio</span>
          <SegmentedControl
            size="sm"
            label="Método de rateio"
            value={metodo}
            onChange={(v) => set(['custosFixos', 'metodoRateio'], v)}
            options={[
              { value: 'igual', label: 'Igual entre as marcas' },
              { value: 'pesos', label: 'Por pesos' },
            ]}
          />
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] border-collapse text-body">
          <caption className="sr-only">Custos fixos por mês</caption>
          <thead>
            <tr className="bg-surface-2 text-small text-ink-2">
              {['Bloco', 'Item', 'Valor por mês', 'Status', 'Observação'].map((h, i) => (
                <th key={h} scope="col" className={cn('px-3 py-2 font-medium', i === 2 ? 'text-right' : 'text-left')}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {itens.map((it, i) => (
              <tr key={it.item} className="border-t border-border">
                <td className="px-3 py-2 text-small text-ink-2">{it.bloco}</td>
                <th scope="row" className="px-3 py-2 text-left font-normal text-ink-1">
                  {it.item}
                </th>
                <td className="px-3 py-2 text-right">
                  <EditableNumber path={['custosFixos', 'itens', i, 'valorMes']} formato="brl" nullable label={`Valor por mês, ${it.item} (vazio = a preencher)`} />
                </td>
                <td className="px-3 py-2">
                  {it.valorMes === null ? (
                    <span className="inline-flex items-center gap-1 rounded-pill border border-warning px-2 py-0.5 text-small text-warning-text">
                      <AlertTriangle size={12} strokeWidth={1.5} /> A preencher
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-small text-good-text">
                      <Check size={12} strokeWidth={2} /> OK
                    </span>
                  )}
                </td>
                <td className="max-w-[320px] px-3 py-2 text-small text-ink-2">{it.observacao}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t-2 border-border-strong font-medium">
              <td className="px-3 py-2" />
              <th scope="row" className="px-3 py-2 text-left">
                Total
              </th>
              <td className="num px-3 py-2 text-right">{brl(c.fixoMensalTotal)}</td>
              <td className="px-3 py-2 text-small text-ink-2">{c.aPreencher} a preencher</td>
              <td className="px-3 py-2 text-small text-ink-2">
                por marca: Sétima {brl(c.fixoMensal.setima)} · Brandspot {brl(c.fixoMensal.brandspot)} · 555 {brl(c.fixoMensal.s555)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
      <p className="mt-3 text-small text-ink-2">Os itens a preencher entram como zero até receberem valor. Preenchidos, o investimento e o custo por reunião se ajustam sozinhos.</p>
      {metodo === 'pesos' && <PesosEditor />}
    </div>
  );
}
