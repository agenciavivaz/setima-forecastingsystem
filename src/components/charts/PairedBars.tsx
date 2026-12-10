import { Tip } from '../ui/Tip';

/** Par de barras 2026 x plano para uma métrica, com escala própria (small multiple). */
export function PairedBars({ titulo, a, b, aTxt, bTxt, aLabel = '2026', bLabel = 'Plano H1/2027', nota }: { titulo: string; a: number; b: number; aTxt: string; bTxt: string; aLabel?: string; bLabel?: string; nota?: string }) {
  const max = Math.max(a, b, 1e-9);
  const row = (lbl: string, v: number, txt: string, cor: string) => (
    <div className="grid grid-cols-[96px_1fr] items-center gap-2">
      <span className="text-small text-ink-2">{lbl}</span>
      <Tip content={`${titulo} · ${lbl}: ${txt}`}>
        <span tabIndex={0} className="flex items-center gap-2" aria-label={`${titulo}, ${lbl}: ${txt}`}>
          <span className="block h-3 rounded-r-[4px] transition-[width] duration-250 ease-out" style={{ width: `${(v / max) * 78}%`, background: cor, minWidth: 2 }} />
          <span className="num shrink-0 text-small text-ink-1">{txt}</span>
        </span>
      </Tip>
    </div>
  );
  return (
    <div className="rounded-card border border-border p-4">
      <div className="mb-3 text-small font-medium text-ink-1">{titulo}</div>
      <div className="space-y-2">
        {row(aLabel, a, aTxt, 'var(--series-fixed)')}
        {row(bLabel, b, bTxt, 'var(--blue-600)')}
      </div>
      {nota && <div className="mt-3 text-small text-ink-2">{nota}</div>}
    </div>
  );
}
