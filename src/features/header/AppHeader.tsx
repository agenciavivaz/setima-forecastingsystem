import * as DM from '@radix-ui/react-dropdown-menu';
import { ChevronDown, Download, FileJson, FileSpreadsheet, Link2, Play, Printer, Redo2, RotateCcw, Undo2, Upload } from 'lucide-react';
import { useRef } from 'react';
import { exportarCsv, exportarSeed, lerArquivo } from '../../state/io';
import { shareUrl } from '../../state/share';
import { useResults, useStore } from '../../state/store';
import { ScenarioName } from './ChangesPanel';
import { SensitivityMenu } from './SensitivityMenu';
import { useToast } from './Toast';

const btn = 'inline-flex items-center gap-1.5 rounded-pill border border-border-strong p-2 text-body text-ink-1 hover:bg-surface-2 sm:px-3 sm:py-1.5';
const item = 'flex cursor-pointer items-center gap-2 rounded-field px-2.5 py-2 text-body text-ink-1 outline-none data-[highlighted]:bg-surface-2';

export function AppHeader() {
  const scenario = useStore((s) => s.scenario);
  const seed = useStore((s) => s.seed);
  const past = useStore((s) => s.past.length);
  const future = useStore((s) => s.future.length);
  const undo = useStore((s) => s.undo);
  const redo = useStore((s) => s.redo);
  const load = useStore((s) => s.load);
  const resetAll = useStore((s) => s.resetAll);
  const setApresentar = useStore((s) => s.setApresentar);
  const r = useResults();
  const toast = useToast((s) => s.show);
  const fileRef = useRef<HTMLInputElement>(null);

  const compartilhar = async () => {
    const url = shareUrl(seed, scenario, location.href);
    try {
      await navigator.clipboard.writeText(url);
      toast('Link copiado. Quem abrir verá exatamente estes números.');
    } catch {
      window.prompt('Copie o link do cenário:', url);
    }
  };

  return (
    <header data-sticky className="sticky top-0 z-30 border-b border-border bg-canvas/95 backdrop-blur-sm">
      <div className="shell flex h-14 items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span aria-hidden className="size-4 shrink-0 rounded-[3px] bg-ink-1" />
          <h1 className="text-h2 whitespace-nowrap">
            Sétima <span className="text-ink-2">·</span> <span className="hidden sm:inline">Forecast </span>H1/2027
          </h1>
          <div className="hidden md:block">
            <ScenarioName />
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2" data-edit-ui>
          <div className="hidden items-center sm:flex">
            <button onClick={undo} disabled={!past} aria-label="Desfazer (Ctrl+Z)" title="Desfazer (Ctrl+Z)" className="rounded-field p-2 text-ink-2 hover:bg-surface-2 hover:text-ink-1 disabled:opacity-40">
              <Undo2 size={16} strokeWidth={1.5} />
            </button>
            <button onClick={redo} disabled={!future} aria-label="Refazer (Ctrl+Shift+Z)" title="Refazer (Ctrl+Shift+Z)" className="rounded-field p-2 text-ink-2 hover:bg-surface-2 hover:text-ink-1 disabled:opacity-40">
              <Redo2 size={16} strokeWidth={1.5} />
            </button>
          </div>
          <SensitivityMenu />
          <button onClick={compartilhar} className={btn} aria-label="Compartilhar" title="Copiar link do cenário">
            <Link2 size={16} strokeWidth={1.5} /> <span className="hidden lg:inline">Compartilhar</span>
          </button>
          <DM.Root>
            <DM.Trigger asChild>
              <button className={btn} aria-label="Exportar">
                <Download size={16} strokeWidth={1.5} /> <span className="hidden lg:inline">Exportar</span> <ChevronDown size={14} strokeWidth={1.5} className="hidden sm:block" />
              </button>
            </DM.Trigger>
            <DM.Portal>
              <DM.Content align="end" sideOffset={8} className="z-50 min-w-[240px] rounded-card border border-border bg-surface-1 p-1 shadow-pop">
                <DM.Item className={item} onSelect={() => exportarSeed(scenario)}>
                  <FileJson size={16} strokeWidth={1.5} /> Exportar seed (.json)
                </DM.Item>
                <DM.Item className={item} onSelect={() => exportarCsv(r)}>
                  <FileSpreadsheet size={16} strokeWidth={1.5} /> Exportar marcos (.csv)
                </DM.Item>
                <DM.Item className={item} onSelect={() => setTimeout(() => window.print(), 50)}>
                  <Printer size={16} strokeWidth={1.5} /> Imprimir ou salvar PDF
                </DM.Item>
                <DM.Separator className="my-1 h-px bg-border" />
                <DM.Item className={item} onSelect={() => fileRef.current?.click()}>
                  <Upload size={16} strokeWidth={1.5} /> Importar seed…
                </DM.Item>
                <DM.Item
                  className={item}
                  onSelect={() => {
                    if (window.confirm('Restaurar o seed oficial? Todas as edições deste cenário serão desfeitas (dá para voltar com Ctrl+Z).')) {
                      resetAll();
                      toast('Seed oficial restaurado.');
                    }
                  }}
                >
                  <RotateCcw size={16} strokeWidth={1.5} /> Restaurar seed
                </DM.Item>
              </DM.Content>
            </DM.Portal>
          </DM.Root>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            aria-label="Arquivo seed.json"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              e.target.value = '';
              if (!f) return;
              const res = await lerArquivo(f);
              if (res.ok) {
                load(res.scenario);
                toast(`Cenário "${res.scenario.nome}" importado.`);
              } else toast(`Não foi possível importar: ${res.error}`);
            }}
          />
          <button onClick={() => setApresentar(true)} aria-label="Apresentar" className="inline-flex items-center gap-1.5 rounded-pill bg-ink-1 px-2.5 py-2 text-body font-medium text-surface-1 hover:bg-blue-700 sm:px-3.5 sm:py-1.5">
            <Play size={14} strokeWidth={1.5} fill="currentColor" /> <span className="hidden sm:inline">Apresentar</span>
          </button>
        </div>
      </div>
    </header>
  );
}
