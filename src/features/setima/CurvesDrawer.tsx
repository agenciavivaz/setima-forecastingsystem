import { MESES } from '../../domain/engine';
import { validarPontoCurva } from '../../domain/actions';
import type { Mes6 } from '../../domain/types';
import type { Path } from '../../state/paths';
import { useValue } from '../../state/store';
import { EditableNumber } from '../../components/ui/EditableNumber';
import { Drawer } from '../../components/ui/Drawer';

function MiniCurva({ valores, cor }: { valores: Mes6; cor: string }) {
  const W = 120;
  const H = 32;
  const pts = valores.map((v, i) => `${(i / 5) * W},${H - v * H}`).join(' ');
  return (
    <svg width={W} height={H + 4} viewBox={`0 -2 ${W} ${H + 4}`} aria-hidden className="overflow-visible">
      <line x1={0} x2={W} y1={H} y2={H} stroke="var(--grid)" />
      <polyline points={pts} fill="none" stroke={cor} strokeWidth={2} strokeLinejoin="round" />
    </svg>
  );
}

function CurvaRow({ path, titulo, dono, cor }: { path: Path; titulo: string; dono: string; cor: string }) {
  const curva = useValue<Mes6>(path);
  return (
    <div className="border-b border-border py-4 last:border-0">
      <div className="mb-2 flex items-center justify-between">
        <div className="text-body font-medium text-ink-1">{titulo}</div>
        <MiniCurva valores={curva} cor={cor} />
      </div>
      <div className="grid grid-cols-6 gap-2">
        {MESES.map((m, i) => (
          <div key={m} className="flex flex-col gap-0.5">
            <span className="text-small text-ink-2">{m}</span>
            <EditableNumber
              path={[...path, i]}
              formato="pct"
              label={`${titulo}, ${dono}, ${m}`}
              validate={(v) => validarPontoCurva(curva, i, v)}
              className="text-body"
            />
          </div>
        ))}
      </div>
    </div>
  );
}

export function CurvesDrawer({
  open,
  onOpenChange,
  base,
  nome,
  cor,
  curvas = [
    ['reunioes', 'Reuniões (% acumulado)'],
    ['opps', 'Oportunidades (% acumulado)'],
    ['contratos', 'Contratos (% acumulado)'],
  ],
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  base: Path;
  nome: string;
  cor: string;
  curvas?: [string, string][];
}) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange} title={`Curvas · ${nome}`} description="Percentual acumulado do total que deve estar realizado no fim de cada mês. Não decrescente, terminando em 100%.">
      {curvas.map(([k, t]) => (
        <CurvaRow key={k} path={[...base, k]} titulo={t} dono={nome} cor={cor} />
      ))}
    </Drawer>
  );
}
