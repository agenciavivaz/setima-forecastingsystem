import { cn } from '../ui/cn';

/** Medidor horizontal: valor contra um teto (ex.: investimento ÷ meta contra 5%). */
export function Gauge({ valor, teto, escala, valorTxt, tetoTxt, label }: { valor: number; teto: number; escala: number; valorTxt: string; tetoTxt: string; label: string }) {
  const p = (v: number) => `${Math.min(100, (v / escala) * 100)}%`;
  const acima = valor > teto;
  return (
    <div role="meter" aria-label={label} aria-valuenow={valor} aria-valuemin={0} aria-valuemax={escala} aria-valuetext={`${valorTxt}; teto ${tetoTxt}`}>
      <div className="relative h-3 rounded-pill bg-surface-2">
        <div className={cn('absolute inset-y-0 left-0 rounded-pill transition-[width] duration-250 ease-out', acima ? 'bg-critical' : 'bg-blue-600')} style={{ width: p(valor) }} />
        <div className="absolute -inset-y-1.5 w-0 border-l-2 border-ink-1" style={{ left: p(teto) }} />
      </div>
      <div className="relative mt-2 h-4 text-small">
        <span className="num absolute -translate-x-1/2 font-medium text-ink-1" style={{ left: p(valor) }}>
          {valorTxt}
        </span>
        <span className="num absolute -translate-x-1/2 text-ink-2" style={{ left: p(teto), top: 16 }}>
          teto {tetoTxt}
        </span>
      </div>
    </div>
  );
}
