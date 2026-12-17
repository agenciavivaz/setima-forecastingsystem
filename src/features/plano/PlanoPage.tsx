import { RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { cn } from '../../components/ui/cn';
import { brlCompact, pct } from '../../domain/format';
import { useChanges, useResultado, useStore } from '../../state/store';
import { BrandspotTab } from './BrandspotTab';
import { CustosTab } from './CustosTab';
import { S555Tab } from './S555Tab';
import { SetimaTab } from './SetimaTab';

type Aba = 'setima' | 's555' | 'brandspot' | 'custos';

function Cabecalho() {
  const mudou = useChanges().length > 0;
  const resetAll = useStore((s) => s.resetAll);
  return (
    <header className="border-b border-border bg-canvas">
      <div className="shell flex h-14 items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span aria-hidden className="size-4 rounded-[3px] bg-ink-1" />
          <h1 className="text-h2">Grupo Sétima · Forecast H1/2027</h1>
        </div>
        {mudou && (
          <button onClick={resetAll} className="inline-flex items-center gap-1.5 rounded-pill border border-border-strong px-3 py-1.5 text-body text-ink-1 hover:bg-surface-2">
            <RotateCcw size={14} strokeWidth={1.5} /> Voltar ao plano oficial
          </button>
        )}
      </div>
    </header>
  );
}

/** Abas por marca: cada uma mostra receita e investimento de aquisição sobre a receita. */
function Abas({ aba, setAba }: { aba: Aba; setAba: (a: Aba) => void }) {
  const r = useResultado();
  const opcoes: { id: Aba; nome: string; linha: string }[] = [
    { id: 'setima', nome: 'Sétima', linha: `LTV ${brlCompact(r.setima.receita)} · invest. ${pct(r.setima.invest.pctReceita, 1)}` },
    { id: 's555', nome: '555 Studios', linha: `${brlCompact(r.s555.receita)} · invest. ${pct(r.s555.invest.pctReceita, 1)}` },
    { id: 'brandspot', nome: 'Brandspot', linha: `${brlCompact(r.brandspot.receita)} no ano · invest. ${pct(r.brandspot.invest.pctReceita, 1)}` },
    { id: 'custos', nome: 'Custos fixos e rateio', linha: `${brlCompact(r.fixoSemestre)} no semestre` },
  ];
  return (
    <div role="tablist" aria-label="Marcas" className="grid grid-cols-2 gap-2 lg:grid-cols-4">
      {opcoes.map((o) => (
        <button
          key={o.id}
          role="tab"
          aria-selected={aba === o.id}
          onClick={() => setAba(o.id)}
          className={cn(
            'flex flex-col items-start gap-0.5 rounded-card border px-4 py-3 text-left transition-colors',
            aba === o.id ? 'border-blue-500 bg-blue-50' : 'border-border bg-surface-1 hover:bg-surface-2',
          )}
        >
          <span className="text-h2">{o.nome}</span>
          <span className="num text-small text-ink-2">{o.linha}</span>
        </button>
      ))}
    </div>
  );
}

const PAINEL: Record<Aba, () => React.ReactElement> = {
  setima: SetimaTab,
  s555: S555Tab,
  brandspot: BrandspotTab,
  custos: CustosTab,
};

export function PlanoPage() {
  const [aba, setAba] = useState<Aba>('setima');
  const Painel = PAINEL[aba];
  return (
    <div className="min-h-screen">
      <Cabecalho />
      <main id="conteudo" className="shell flex flex-col gap-4 pb-20 pt-6 lg:gap-6 lg:pt-8">
        <Abas aba={aba} setAba={setAba} />
        <div role="tabpanel">
          <Painel />
        </div>
        <p className="text-small text-ink-2">
          Os números em azul são editáveis e ficam salvos só neste navegador. Investimento de aquisição = mídia + custos fixos rateados na proporção da mídia. Ctrl+Z desfaz.
        </p>
      </main>
    </div>
  );
}
