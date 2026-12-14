import { lazy, Suspense, useEffect } from 'react';
import { X } from 'lucide-react';
import { AppHeader } from './features/header/AppHeader';
import { ToastRegion } from './features/header/Toast';
import { HeroGoal } from './features/grupo/HeroGoal';
import { InvestCard } from './features/grupo/InvestCard';
import { KpiStrip } from './features/grupo/KpiStrip';
import { BrandTabs } from './features/BrandTabs';
import { TipProvider } from './components/ui/Tip';
import { useStore } from './state/store';
import { cn } from './components/ui/cn';

const DesignSystem = lazy(() => import('./features/ds/DesignSystemPage'));

function useAtalhos() {
  const undo = useStore((s) => s.undo);
  const redo = useStore((s) => s.redo);
  const apresentar = useStore((s) => s.apresentar);
  const setApresentar = useStore((s) => s.setApresentar);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const alvo = e.target as HTMLElement | null;
      const emCampo = alvo && (alvo.tagName === 'INPUT' || alvo.tagName === 'TEXTAREA' || alvo.isContentEditable);
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !emCampo) {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y' && !emCampo) {
        e.preventDefault();
        redo();
      } else if (e.key === 'Escape' && apresentar && !document.querySelector('[role="dialog"]')) {
        setApresentar(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [undo, redo, apresentar, setApresentar]);
}

function LinkBanner() {
  const viaLink = useStore((s) => s.viaLink);
  const aviso = useStore((s) => s.aviso);
  const adotar = useStore((s) => s.adotarLink);
  const sair = useStore((s) => s.sairDoLink);
  const setAviso = useStore((s) => s.setAviso);
  if (aviso)
    return (
      <div role="alert" data-edit-ui className="flex items-center justify-between gap-3 rounded-card border border-warning bg-surface-1 px-4 py-3 text-body text-warning-text">
        <span>{aviso}</span>
        <button onClick={() => { setAviso(null); sair(); }} aria-label="Fechar aviso" className="rounded-field p-1 hover:bg-surface-2">
          <X size={16} strokeWidth={1.5} />
        </button>
      </div>
    );
  if (!viaLink) return null;
  return (
    <div data-edit-ui className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-blue-100 bg-blue-50 px-4 py-3 text-body">
      <span className="text-ink-1">Você está vendo um cenário compartilhado por link. O seu cenário salvo não foi alterado.</span>
      <div className="flex gap-2">
        <button onClick={sair} className="rounded-pill border border-border-strong bg-surface-1 px-3 py-1 text-ink-1 hover:bg-surface-2">
          Voltar ao meu cenário
        </button>
        <button onClick={adotar} className="rounded-pill bg-blue-500 px-3 py-1 font-medium text-surface-1 hover:bg-blue-600">
          Usar este cenário
        </button>
      </div>
    </div>
  );
}

function PresentationBar() {
  const seed = useStore((s) => s.seed);
  const setApresentar = useStore((s) => s.setApresentar);
  const sens = useStore((s) => s.sens);
  return (
    <div className="sticky top-0 z-30 border-b border-border bg-canvas/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1280px] items-center justify-between px-6 py-3">
        <div className="flex items-center gap-3">
          <span aria-hidden className="size-4 rounded-[3px] bg-ink-1" />
          <span className="text-h2">Sétima · Forecast H1/2027</span>
          <span className="text-body text-ink-2">
            Cenário: {seed.nome} · {seed.atualizadoEm.split('-').reverse().join('/')}
            {sens.length > 0 && ` · sensibilidade: ${sens.length}`}
          </span>
        </div>
        <button onClick={() => setApresentar(false)} className="inline-flex items-center gap-1.5 rounded-pill border border-border-strong px-3 py-1.5 text-body text-ink-1 hover:bg-surface-2" data-no-print>
          <X size={14} strokeWidth={1.5} /> Sair (Esc)
        </button>
      </div>
    </div>
  );
}

export function App() {
  useAtalhos();
  const apresentar = useStore((s) => s.apresentar);
  const ds = typeof location !== 'undefined' && new URLSearchParams(location.search).get('ds') === '1';
  if (ds)
    return (
      <TipProvider>
        <Suspense fallback={null}>
          <DesignSystem />
        </Suspense>
      </TipProvider>
    );
  return (
    <TipProvider>
      <div className={cn('min-h-screen', apresentar && 'apresentar')}>
        <a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-field focus:bg-surface-1 focus:px-3 focus:py-2">
          Pular para o conteúdo
        </a>
        {apresentar ? <PresentationBar /> : <AppHeader />}
        <main id="conteudo" className="mx-auto max-w-[1280px] px-6 pb-16 pt-6">
          <div className="mb-4 empty:hidden">
            <LinkBanner />
          </div>
          <div className="grid grid-cols-12 gap-6">
            <HeroGoal />
            <InvestCard />
            <KpiStrip />
          </div>
          <BrandTabs />
        </main>
        <ToastRegion />
      </div>
    </TipProvider>
  );
}
