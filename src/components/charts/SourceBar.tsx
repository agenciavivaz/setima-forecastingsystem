import { useEffect, useRef, useState } from 'react';
import { Tip } from '../ui/Tip';
import { cn } from '../ui/cn';
import { TooltipBox } from './ChartTooltip';
import { seriesColor } from './theme';

export interface SourceSeg {
  id: string;
  nome: string;
  curto: string;
  valor: number;
  extra?: boolean;
  /** Valor formatado completo (tooltip) e curto (rótulo direto). */
  valorTxt: string;
  valorCurto: string;
  pctTxt: string;
}

const LARGURA_LEGENDA = 520; // abaixo disso, legenda em lista
const CHAR_PX = 6.6; // largura média de um caractere em 12 px (Geist)

/**
 * Barra "De onde vem" (PRD §4.2): segmentos empilhados com 2 px de espaço,
 * marcador vertical da meta e rótulos diretos quando cabem (≥ 6% da largura).
 */
export function SourceBar({
  segs,
  escala,
  meta,
  metaTxt,
  larguraRef = 740,
}: {
  segs: SourceSeg[];
  escala: number;
  meta: number;
  metaTxt: string;
  larguraRef?: number;
}) {
  const pos = (v: number) => (escala > 0 ? (v / escala) * 100 : 0);
  const ref = useRef<HTMLDivElement>(null);
  const [largura, setLargura] = useState(larguraRef);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(([e]) => setLargura(e.contentRect.width || larguraRef));
    ro.observe(el);
    return () => ro.disconnect();
  }, [larguraRef]);
  return (
    <div className="relative pt-6">
      {/* marcador da meta */}
      <div className="pointer-events-none absolute inset-y-0 z-10" style={{ left: `${pos(meta)}%` }} aria-hidden>
        <div className="absolute -top-0.5 -translate-x-1/2 whitespace-nowrap text-small font-medium text-ink-1">{metaTxt}</div>
        <div className="absolute bottom-[38px] top-5 w-0 -translate-x-1/2 border-l border-dashed border-ink-1" />
      </div>
      <div className="flex h-8 w-full gap-[2px]" role="img" aria-label={segs.map((s) => `${s.nome} ${s.valorTxt}`).join(', ') + `. ${metaTxt}.`}>
        {segs.map((s, i) => (
          <Tip
            key={s.id}
            content={
              <TooltipBox
                title={s.nome}
                rows={[
                  { label: 'Valor', value: s.valorTxt, color: seriesColor(s.id), texture: s.extra },
                  { label: s.extra ? 'Ganho extra' : 'Peso no plano', value: s.extra ? 'fora da meta da Sétima' : s.pctTxt },
                ]}
              />
            }
          >
            {/* Só hover: o mesmo conteúdo está no aria-label do gráfico e nos rótulos diretos. */}
            <span
              className={cn(
                'block h-full min-w-[2px] transition-[width] duration-250 ease-out hover:opacity-85',
                i === 0 && 'rounded-l-[4px]',
                i === segs.length - 1 && 'rounded-r-[4px]',
                s.extra && 'texture-extra',
              )}
              style={{ width: `${pos(s.valor)}%`, background: s.extra ? undefined : seriesColor(s.id) }}
            />
          </Tip>
        ))}
      </div>
      {/* rótulos diretos; em telas estreitas viram legenda em lista (não se sobrepõem) */}
      {largura < LARGURA_LEGENDA && (
        <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 text-small" aria-hidden>
          {segs.map((s) => (
            <li key={s.id} className="flex items-center gap-1.5">
              <span className={cn('inline-block size-2.5 shrink-0 rounded-[2px]', s.extra && 'texture-extra')} style={s.extra ? undefined : { background: seriesColor(s.id) }} />
              <span className="truncate text-ink-2">{s.curto}</span>
              <span className="num ml-auto font-medium text-ink-1">{s.valorCurto}</span>
            </li>
          ))}
        </ul>
      )}
      <div ref={ref} className={cn('relative w-full', largura < LARGURA_LEGENDA ? 'h-0 overflow-hidden' : 'mt-2 h-9')}>
        {largura >= LARGURA_LEGENDA && (() => {
          let acc = 0;
          return segs.map((s, i) => {
            const left = pos(acc);
            const w = pos(s.valor);
            acc += s.valor;
            if (w < 6) return null;
            const px = (w / 100) * largura - 6;
            const cabeNome = s.curto.length * CHAR_PX <= px;
            const ultimo = i === segs.length - 1;
            if (ultimo && !cabeNome) {
              // último segmento estreito: rótulo alinhado à direita, pode avançar para a esquerda
              return (
                <div key={s.id} className="absolute right-0 top-0 whitespace-nowrap text-right text-small leading-4">
                  <div className="text-ink-2">{s.curto}</div>
                  <div className="num font-medium text-ink-1">{s.valorCurto}</div>
                </div>
              );
            }
            return (
              <div key={s.id} className="absolute top-0 overflow-hidden pl-0.5 text-small leading-4" style={{ left: `${left}%`, width: `${w}%` }}>
                <div className={cn('truncate', cabeNome ? 'text-ink-2' : 'text-transparent')}>{s.curto}</div>
                <div className="num truncate font-medium text-ink-1">{s.valorCurto}</div>
              </div>
            );
          });
        })()}
      </div>
    </div>
  );
}
