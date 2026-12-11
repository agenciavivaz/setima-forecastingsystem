import { useState } from 'react';
import { Info } from 'lucide-react';
import type { MotorResult } from '../../domain/engine';
import { MESES } from '../../domain/engine';
import { brl, brlCompact, dec1, pct } from '../../domain/format';
import type { MotorAbm } from '../../domain/types';
import { seedValue, useStore } from '../../state/store';
import { EditableNumber } from '../../components/ui/EditableNumber';
import { Toggle } from '../../components/ui/Toggle';
import { Tip } from '../../components/ui/Tip';
import { FunnelStrip } from '../../components/charts/FunnelStrip';
import { seriesColor } from '../../components/charts/theme';
import { cn } from '../../components/ui/cn';
import { CurvesDrawer } from './CurvesDrawer';
import { ChangeDot } from '../../components/ui/ChangeDot';

const ESPERADO = 'Valor esperado (contas × taxas), por isso pode ser fracionado.';

function Campo({ rotulo, children }: { rotulo: string; children: React.ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-0.5">
      <span className="text-small text-ink-2">{rotulo}</span>
      <span className="text-body">{children}</span>
    </div>
  );
}

export function MotorCard({ motor, r, idx, notaFixa }: { motor: MotorAbm; r: MotorResult; idx: number; notaFixa?: string }) {
  const set = useStore((s) => s.set);
  const [curvas, setCurvas] = useState(false);
  const base = ['setima', 'motores', idx];
  const cor = seriesColor(motor.id);
  const n = motor.nome;
  const inativo = !motor.ativo;
  const tierCurto = motor.tier.startsWith('Tier 1') ? 'Tier 1 · morno' : 'Tier 2 · frio';
  return (
    <article className={cn('flex flex-col rounded-card border bg-surface-1 p-5 transition-colors', inativo ? 'border-dashed border-border-strong' : 'border-border')} aria-label={`Motor ${n}`}>
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span aria-hidden className="size-2.5 shrink-0 self-center rounded-[2px]" style={{ background: cor }} />
            <h3 className="text-h2">{n}</h3>
            {motor.nota && (
              <Tip content={motor.nota}>
                <button className="text-ink-2 hover:text-ink-1" aria-label={`Sobre ${n}: ${motor.nota}`}>
                  <Info size={14} strokeWidth={1.5} />
                </button>
              </Tip>
            )}
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-small text-ink-2">
            <span className="rounded-pill bg-surface-2 px-2 py-0.5">{tierCurto}</span>
            <span>
              ativação:{' '}
              <EditableNumber
                path={[...base, 'mesAtivacao']}
                formato="int"
                min={0}
                max={6}
                label={`Mês de ativação (0 = já ativo, 1 = jan … 6 = jun), ${n}`}
              />{' '}
              <span className="text-ink-2">{motor.mesAtivacao === 0 ? '(já ativo)' : `(${MESES[motor.mesAtivacao - 1]})`}</span>
            </span>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <Toggle checked={motor.ativo} onChange={(v) => set([...base, 'ativo'], v)} label={`Ativo: ${n}`} showLabel visibleLabel="Ativo" />
          <ChangeDot path={[...base, 'ativo']} seedText={seedValue([...base, 'ativo']) ? 'ativo' : 'desligado'} />
        </div>
      </header>

      <div className="mt-4">
        <FunnelStrip
          cor={cor}
          inativo={inativo}
          etapas={[
            { label: 'Contas', valor: motor.contas, valorTxt: '' },
            { label: 'Reuniões', valor: r.reunioes, valorTxt: dec1(r.reunioes), tip: ESPERADO },
            { label: 'Oport.', valor: r.opps, valorTxt: dec1(r.opps), tip: ESPERADO },
            { label: 'Contratos', valor: r.contratos, valorTxt: dec1(r.contratos), tip: ESPERADO },
          ].map((e, i) =>
            i === 0 ? { ...e, valorTxt: String(motor.contas) } : e,
          )}
          taxas={[
            <EditableNumber key="a" path={[...base, 'contaReuniao']} formato="pct" label={`Conta para reunião, ${n}`} />,
            <EditableNumber key="b" path={[...base, 'reuniaoOpp']} formato="pct" label={`Reunião para oportunidade, ${n}`} />,
            <EditableNumber key="c" path={[...base, 'oppGanho']} formato="pct" label={`Oportunidade para ganho, ${n}`} />,
          ]}
        />
      </div>

      <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-border pt-4 sm:grid-cols-3">
        <Campo rotulo="Contas">
          <EditableNumber path={[...base, 'contas']} formato="contas" label={`Contas, ${n}`} />
        </Campo>
        <Campo rotulo="Ticket">
          <EditableNumber path={[...base, 'ticket']} formato="brlCompact" label={`Ticket, ${n}`} />
        </Campo>
        <Campo rotulo="Fator de tempo">
          <EditableNumber path={[...base, 'fatorTempo']} formato="pct" label={`Fator de tempo, ${n}`} />
        </Campo>
        <Campo rotulo="% da mídia ABM">
          <EditableNumber path={[...base, 'pctMidiaAbm']} formato="pct" label={`Participação na mídia ABM, ${n}`} />
        </Campo>
        <Campo rotulo="Mídia do motor">
          <span className="num text-ink-1">{brlCompact(r.midia)}</span>
          {r.midiaRef !== null && motor.ativo && (
            <Tip
              content={
                <span>
                  Mídia jan–abr do motor: <span className="num">{brl(r.midiaContam)}</span>, contra <span className="num">{brl(r.midiaRef)}</span> na calibragem.
                  A conta → reunião efetiva é <span className="num">{pct(motor.contaReuniao * r.efeitoMidia, 1)}</span> (taxa de {pct(motor.contaReuniao)} × {pct(r.efeitoMidia)}).
                </span>
              }
            >
              <span
                tabIndex={0}
                className={cn(
                  'num mt-0.5 block w-fit cursor-help text-small',
                  r.efeitoMidia < 0.995 ? 'text-critical-text' : r.efeitoMidia > 1.005 ? 'text-good-text' : 'text-ink-2',
                )}
              >
                reuniões ×{pct(r.efeitoMidia)}
              </span>
            </Tip>
          )}
        </Campo>
        <Campo rotulo="Mídia por conta">
          <Tip content="Mídia do motor no semestre ÷ contas. Mais contas com a mesma verba baixam este número.">
            <span tabIndex={0} className="num cursor-help text-ink-1">{brl(r.midiaPorConta)}</span>
          </Tip>
        </Campo>
      </div>

      {notaFixa && <p className="mt-3 rounded-field bg-surface-2 px-3 py-2 text-small text-ink-2">{notaFixa}</p>}

      <footer className="mt-auto pt-4">
        <div className="flex items-baseline justify-between gap-2">
          <span className="num text-h1 text-ink-1">{brlCompact(r.valor)}</span>
          <span className="text-small text-ink-2">
            pipeline <span className="num text-ink-1">{brlCompact(r.pipeline)}</span>
          </span>
        </div>
        <div className="mt-2 flex items-center gap-3">
          <div className="h-1.5 flex-1 rounded-pill bg-surface-2" aria-hidden>
            <div className="h-full rounded-pill transition-[width] duration-250" style={{ width: `${r.peso * 100}%`, background: cor }} />
          </div>
          <span className="num w-[92px] text-right text-small text-ink-2">{pct(r.peso)} do maior</span>
        </div>
        <button data-edit-ui onClick={() => setCurvas(true)} className="mt-3 text-small font-medium text-blue-500 hover:underline">
          Curvas do calendário
        </button>
      </footer>
      <CurvesDrawer open={curvas} onOpenChange={setCurvas} base={[...base, 'curvas']} nome={n} cor={cor} />
    </article>
  );
}
