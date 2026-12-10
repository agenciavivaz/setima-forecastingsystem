import { lazy, Suspense, useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { useStore, type Marca } from '../state/store';
import { SegmentedControl } from '../components/ui/SegmentedControl';
import { Motores } from './setima/Motores';
import { InboundCenarios } from './setima/InboundCenarios';
import { Gatilhos } from './setima/Gatilhos';
import { CustoUnitario } from './setima/CustoUnitario';

// Abas secundárias em pedaços separados; pré-carregadas logo após a primeira pintura
// (a impressão precisa delas já resolvidas).
const carregar = {
  midia: () => import('./setima/MidiaMes').then((m) => ({ default: m.MidiaMes })),
  marcos: () => import('./setima/Marcos').then((m) => ({ default: m.Marcos })),
  brandspot: () => import('./brandspot/BrandspotTab').then((m) => ({ default: m.BrandspotTab })),
  s555: () => import('./s555/S555Tab').then((m) => ({ default: m.S555Tab })),
  investimento: () => import('./investimento/InvestimentoTab').then((m) => ({ default: m.InvestimentoTab })),
};
const MidiaMes = lazy(carregar.midia);
const Marcos = lazy(carregar.marcos);
const BrandspotTab = lazy(carregar.brandspot);
const S555Tab = lazy(carregar.s555);
const InvestimentoTab = lazy(carregar.investimento);

const OPCOES: { value: Marca; label: string }[] = [
  { value: 'setima', label: 'Sétima' },
  { value: 'brandspot', label: 'Brandspot' },
  { value: 's555', label: '555 Studios' },
  { value: 'investimento', label: 'Investimento e rateio' },
];

function SetimaTab() {
  return (
    <div className="space-y-14 lg:space-y-16">
      <Motores />
      <InboundCenarios />
      <Suspense fallback={<div className="h-[1400px]" aria-busy="true" />}>
        <MidiaMes />
        <Marcos />
      </Suspense>
      <Gatilhos />
      <CustoUnitario />
    </div>
  );
}

const PAINEIS: Record<Marca, React.ComponentType> = {
  setima: SetimaTab,
  brandspot: BrandspotTab,
  s555: S555Tab,
  investimento: InvestimentoTab,
};

/** Na impressão, todas as abas são renderizadas, uma por página. */
function useImprimindo() {
  const [imprimindo, set] = useState(false);
  useEffect(() => {
    const antes = () => flushSync(() => set(true));
    const depois = () => set(false);
    window.addEventListener('beforeprint', antes);
    window.addEventListener('afterprint', depois);
    return () => {
      window.removeEventListener('beforeprint', antes);
      window.removeEventListener('afterprint', depois);
    };
  }, []);
  return imprimindo;
}

export function BrandTabs() {
  const marca = useStore((s) => s.marca);
  const setMarca = useStore((s) => s.setMarca);
  const imprimindo = useImprimindo();
  // O painel da aba entra depois da primeira pintura (topo da página primeiro).
  const [montado, setMontado] = useState(false);
  useEffect(() => {
    const id = window.setTimeout(() => setMontado(true), 0);
    return () => window.clearTimeout(id);
  }, []);
  useEffect(() => {
    const id = window.setTimeout(() => Object.values(carregar).forEach((f) => void f()), 800);
    return () => window.clearTimeout(id);
  }, []);
  const lista = imprimindo ? OPCOES : OPCOES.filter((o) => o.value === marca);
  return (
    <div className="mt-10 lg:mt-14">
      <div className="sticky top-[var(--header-h)] z-20 -mx-4 mb-8 border-b border-border bg-canvas/95 px-4 backdrop-blur-sm sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8 2xl:-mx-12 2xl:px-12" data-no-print>
        <SegmentedControl label="Marca" variant="tabs" options={OPCOES} value={marca} onChange={(v) => {
          setMarca(v);
          const el = document.getElementById('paineis');
          if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: 'start' });
        }} />
      </div>
      <div id="paineis" className="scroll-mt-[calc(var(--header-h)+56px)]" />
      {lista.map((o) => {
        const P = PAINEIS[o.value];
        return (
          <div key={o.value} role="tabpanel" aria-label={o.label} className="print-break animate-[fade_150ms_ease-out]">
            {imprimindo && <h2 className="mb-6 text-h1">{o.label}</h2>}
            <Suspense fallback={<div className="h-96" aria-busy="true" />}>
              {montado || imprimindo ? <P /> : <div className="h-[2400px]" aria-busy="true" />}
            </Suspense>
          </div>
        );
      })}
    </div>
  );
}
