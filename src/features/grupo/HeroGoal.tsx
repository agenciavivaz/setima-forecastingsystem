import { brlCompact, mi, pct } from '../../domain/format';
import { useResults, useSeedResults, useStore } from '../../state/store';
import { AnimatedNumber } from '../../components/ui/AnimatedNumber';
import { EditableNumber } from '../../components/ui/EditableNumber';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Card, Label } from '../../components/ui/Card';
import { SourceBar } from '../../components/charts/SourceBar';
import { seriesColor } from '../../components/charts/theme';
import { curto } from './nomes';
import { deltaTxt } from '../../domain/format';

export function HeroGoal() {
  const r = useResults();
  const r0 = useSeedResults();
  const sens = useStore((s) => s.sens);
  const st = r.setima;
  const g = r.grupo;
  const segs = g.segmentos.map((s) => ({
    ...s,
    curto: curto(s.id, s.nome),
    valorTxt: brlCompact(s.valor),
    valorCurto: `${mi(s.valor, s.valor >= 1e6 ? 1 : 2)} mi`,
    pctTxt: pct(s.pctPlano),
  }));
  const estreitos = segs.filter((s) => s.frac < 0.06);
  const delta = deltaTxt(st.plano, r0.setima.plano, (v) => brlCompact(v));
  return (
    <Card as="section" aria-labelledby="hero-title" className="print-avoid col-span-12 xl:col-span-8">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <Label>
          <span id="hero-title">Meta H1/2027 · Sétima</span>
        </Label>
        {sens.length > 0 && (
          <span className="rounded-pill bg-blue-50 px-2.5 py-0.5 text-small font-medium text-blue-600">
            Sensibilidade: {sens.length} {sens.length > 1 ? 'ativas' : 'ativa'}
          </span>
        )}
      </div>
      <div className="mt-2 flex flex-wrap items-end gap-x-6 gap-y-2">
        <AnimatedNumber value={st.metaTotal} format={(v) => brlCompact(v, { miDigits: 1 })} className="num text-[40px] leading-[44px] font-semibold tracking-[-0.02em] text-ink-1 sm:text-display" />
        <div className="pb-2">
          <div className="flex items-baseline gap-2 text-h1">
            <span className="text-ink-2">plano</span>
            <AnimatedNumber value={st.plano} format={(v) => brlCompact(v, { miDigits: 1 })} className="num text-ink-1" />
          </div>
          {delta && <div className="num text-small text-ink-2">{delta}</div>}
        </div>
        <div className="flex items-center gap-2 pb-2.5">
          <AnimatedNumber value={st.pctMeta} format={(v) => `${pct(v)} da meta`} className="num text-h2 text-ink-1" />
          <StatusBadge status={st.status} />
        </div>
      </div>
      <div className="mt-1 text-small text-ink-2">
        Base <EditableNumber path={['setima', 'metaBase']} formato="brlCompact" label="Meta da base (recompra)" /> + contratos novos{' '}
        <EditableNumber path={['setima', 'metaNovos']} formato="brlCompact" label="Meta de contratos novos" />, contratos ganhos no CRM até 30/06/2027
      </div>

      <div className="mt-6 flex items-baseline justify-between">
        <h2 className="text-h2">De onde vem</h2>
      </div>
      <SourceBar segs={segs} escala={g.escala} meta={st.metaTotal} metaTxt={`Meta ${brlCompact(st.metaTotal, { miDigits: 0 })}`} />
      {estreitos.length > 0 && (
        <ul className="mt-1 hidden flex-wrap gap-x-4 gap-y-1 text-small text-ink-2 sm:flex" aria-label="Segmentos estreitos">
          {estreitos.map((s) => (
            <li key={s.id} className="inline-flex items-center gap-1.5">
              <span aria-hidden className={s.extra ? 'texture-extra inline-block size-2.5 rounded-[2px]' : 'inline-block size-2.5 rounded-[2px]'} style={s.extra ? undefined : { background: seriesColor(s.id) }} />
              {s.curto} <span className="num text-ink-1">{s.valorCurto}</span>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-3 text-body text-ink-2">
        Base <span className="num text-ink-1">{pct(g.pctBase)}</span> · Contratos novos <span className="num text-ink-1">{pct(g.pctNovos)}</span> · Brandspot{' '}
        <span className="num text-ink-1">+{brlCompact(g.brandspotExtra, { miDigits: 1 })}</span> extra · 555 Studios <span className="num text-ink-1">{brlCompact(g.s555Valor, { miDigits: 1 })}</span> reportado à parte
      </p>
    </Card>
  );
}
