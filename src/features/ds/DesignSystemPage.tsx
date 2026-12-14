import { useEffect, useState, type ReactNode } from 'react';
import tokensCss from '../../styles/tokens.css?raw';
import { useStore } from '../../state/store';
import { useResults } from '../../state/store';
import { brl, brlCompact, dec1, eixoBrl, mi } from '../../domain/format';
import { MESES } from '../../domain/engine';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Toggle } from '../../components/ui/Toggle';
import { SegmentedControl } from '../../components/ui/SegmentedControl';
import { EditableNumber } from '../../components/ui/EditableNumber';
import { KpiTile } from '../../components/ui/KpiTile';
import { ChangeDot } from '../../components/ui/ChangeDot';
import { Drawer } from '../../components/ui/Drawer';
import { Card } from '../../components/ui/Card';
import { SourceBar } from '../../components/charts/SourceBar';
import { FunnelStrip } from '../../components/charts/FunnelStrip';
import { StackedBars } from '../../components/charts/StackedBars';
import { CumulativeLine } from '../../components/charts/CumulativeLine';
import { ChartFrame } from '../../components/charts/ChartFrame';
import { TriggerTimeline } from '../../components/charts/TriggerTimeline';
import { AppHeader } from '../header/AppHeader';
import { HeroGoal } from '../grupo/HeroGoal';
import { MotorCard } from '../setima/MotorCard';
import { InboundCenarios } from '../setima/InboundCenarios';
import { MonthGrid } from '../setima/MidiaMes';
import { Marcos } from '../setima/Marcos';
import { toTimeline } from '../setima/Gatilhos';
import { InvestimentoTab } from '../investimento/InvestimentoTab';

/**
 * Página de referência do design system (/?ds=1, fora da navegação).
 * Roda sobre um cenário de demonstração em modo "link": nada é salvo no navegador.
 */

const TOKENS = Array.from(new Set(Array.from(tokensCss.matchAll(/--([a-z0-9-]+)\s*:/g), (m) => m[1])));
const CORES = TOKENS.filter((t) => !/^(shadow|radius|font|space|texture)/.test(t));

function usarCenarioDemo() {
  const [pronto, setPronto] = useState(false);
  useEffect(() => {
    const st = useStore.getState();
    const demo = structuredClone(st.seed);
    demo.nome = 'Demonstração do design system';
    const frio2 = demo.setima.motores.find((m) => m.id === 'frio2');
    if (frio2) frio2.ativo = false; // MotorCard inativo
    demo.setima.inbound.cenarios.plano.cpl = 220; // valor alterado (ChangeDot)
    useStore.setState({ viaLink: true, scenario: demo, past: [st.seed], future: [] });
    setPronto(true);
  }, []);
  return pronto;
}

function Spec({ nome, funcao, estados, children }: { nome: string; funcao: string; estados: string; children: ReactNode }) {
  return (
    <section className="border-t border-border py-10" aria-labelledby={`ds-${nome}`}>
      <div className="mb-5 flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <h2 id={`ds-${nome}`} className="font-mono text-h2 text-ink-1">
          {nome}
        </h2>
        <span className="text-body text-ink-2">{funcao}</span>
      </div>
      <p className="mb-5 text-small text-ink-2">Estados: {estados}</p>
      {children}
    </section>
  );
}

function Estado({ titulo, children, className }: { titulo: string; children: ReactNode; className?: string }) {
  return (
    <div className={className}>
      <div className="label-caps mb-2 text-ink-2">{titulo}</div>
      {children}
    </div>
  );
}

export default function DesignSystemPage() {
  const pronto = usarCenarioDemo();
  if (!pronto) return null;
  return <Conteudo />;
}

function Conteudo() {
  const r = useResults();
  const scenario = useStore((s) => s.scenario);
  const setApresentar = useStore((s) => s.setApresentar);
  const [seg, setSeg] = useState<'setima' | 'brandspot' | 's555' | 'investimento'>('setima');
  const [on, setOn] = useState(true);
  const [off, setOff] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const motores = scenario.setima.motores;
  const iAtivo = motores.findIndex((m) => m.id === 'config');
  const iInativo = motores.findIndex((m) => m.id === 'frio2');
  const st = r.setima;
  const meses = MESES.map((m) => m);

  return (
    <div className="min-h-screen">
      <AppHeader />
      <main className="mx-auto max-w-[1280px] px-6 pb-24 pt-8">
        <header className="mb-6">
          <div className="label-caps text-ink-2">Referência interna · /?ds=1</div>
          <h1 className="mt-1 text-h1">Design system do Sétima Forecast</h1>
          <p className="mt-2 max-w-3xl text-body text-ink-2">
            Tokens e componentes da PRD §9.4 em todos os estados. Esta página usa um cenário de demonstração (Comitê frio 2 desligado, CPL do inbound alterado) e
            não salva nada no navegador. Estados de hover, foco e edição são interativos: passe o mouse, use Tab ou clique.
          </p>
          <a href="/" className="mt-3 inline-block text-body text-blue-500 underline">
            Voltar ao painel
          </a>
        </header>

        <section className="border-t border-border py-10" aria-labelledby="ds-tokens">
          <h2 id="ds-tokens" className="mb-5 text-h2">
            Tokens de cor
          </h2>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
            {CORES.map((t) => (
              <li key={t} className="flex items-center gap-2">
                <span aria-hidden className="size-8 shrink-0 rounded-field border border-border" style={{ background: `var(--${t})` }} />
                <code className="truncate text-small text-ink-2">--{t}</code>
              </li>
            ))}
          </ul>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <Estado titulo="Premissa editável">
              <EditableNumber path={['setima', 'metaNovos']} formato="brlCompact" label="Meta de contratos novos" />
            </Estado>
            <Estado titulo="Valor calculado">
              <span className="num text-body text-ink-1">{brlCompact(st.plano)}</span>
            </Estado>
            <Estado titulo="Escala de texto">
              <div className="space-y-1">
                <div className="num text-display leading-none">R$ 10,0 mi</div>
                <div className="num text-kpi">R$ 1.808</div>
                <div className="text-h1">Título h1</div>
                <div className="text-h2">Título h2</div>
                <div className="text-body">Corpo</div>
                <div className="text-small text-ink-2">Pequeno</div>
                <div className="label-caps text-ink-2">Rótulo</div>
              </div>
            </Estado>
          </div>
        </section>

        <Spec nome="AppHeader" funcao="marca, nome do cenário, toolbar" estados="normal; cenário editado (ponto e contador de alterações, visível no topo desta página); apresentação">
          <button onClick={() => setApresentar(true)} className="rounded-pill border border-border-strong px-3 py-1.5 text-body hover:bg-surface-2">
            Ver o modo apresentação no painel
          </button>
          <p className="mt-2 text-small text-ink-2">No painel, "Apresentar" esconde todos os controles de edição; Esc sai.</p>
        </Spec>

        <Spec nome="SegmentedControl" funcao="seletor de marca" estados="4 opções; ativo, hover, foco; teclado ←/→">
          <SegmentedControl
            label="Marca (demonstração)"
            value={seg}
            onChange={setSeg}
            options={[
              { value: 'setima', label: 'Sétima' },
              { value: 'brandspot', label: 'Brandspot' },
              { value: 's555', label: '555 Studios' },
              { value: 'investimento', label: 'Investimento e rateio' },
            ]}
          />
        </Spec>

        <Spec nome="HeroGoal" funcao="meta, plano, % e barra De onde vem" estados="normal; com sensibilidade ativa (menu Sensibilidade no topo)">
          <div className="grid grid-cols-12 gap-6">
            <HeroGoal />
          </div>
        </Spec>

        <Spec nome="SourceBar" funcao="barra empilhada horizontal com marcador de meta" estados="rótulo direto; só tooltip quando o segmento tem menos de 6% da largura">
          <SourceBar
            escala={10}
            meta={8}
            metaTxt="Meta 8"
            segs={[
              { id: 'base', nome: 'Base', curto: 'Base', valor: 4, valorTxt: '4,0', valorCurto: '4,0', pctTxt: '40%' },
              { id: 'config', nome: 'Configurador', curto: 'Configurador', valor: 3.6, valorTxt: '3,6', valorCurto: '3,6', pctTxt: '36%' },
              { id: 'frio1', nome: 'Segmento estreito (só tooltip)', curto: 'Estreito', valor: 0.4, valorTxt: '0,4', valorCurto: '0,4', pctTxt: '4%' },
              { id: 'inbound', nome: 'Inbound', curto: 'Inbound', valor: 1.2, valorTxt: '1,2', valorCurto: '1,2', pctTxt: '12%' },
              { id: 'brandspot', nome: 'Extra', curto: 'Extra', valor: 0.8, extra: true, valorTxt: '0,8', valorCurto: '0,8', pctTxt: '8%' },
            ]}
          />
        </Spec>

        <Spec nome="KpiTile" funcao="rótulo, valor, subtexto, comparação" estados="normal, com status, com delta vs seed">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <KpiTile label="Normal" value={141.1} format={dec1} sub="8,3 por semana" />
            <KpiTile label="Com status" value={0.035} format={(v) => `${(v * 100).toFixed(1).replace('.', ',')}%`} sub="teto 5%" status="noPlano" />
            <KpiTile label="Com delta" value={1808} format={brl} delta="+R$ 120 vs seed" sub="2026: R$ 7.037" />
          </div>
        </Spec>

        <Spec nome="EditableNumber" funcao="campo inline" estados="formatos brl, pct, int, dec1; leitura, hover, edição (clique), inválido (digite um valor negativo), alterado">
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-5">
            <Estado titulo="brl">
              <EditableNumber path={['setima', 'motores', iAtivo, 'ticket']} formato="brl" label="Ticket do configurador" />
            </Estado>
            <Estado titulo="pct">
              <EditableNumber path={['setima', 'motores', iAtivo, 'contaReuniao']} formato="pct" label="Conta para reunião" />
            </Estado>
            <Estado titulo="int">
              <EditableNumber path={['setima', 'motores', iAtivo, 'contas']} formato="int" label="Contas" />
            </Estado>
            <Estado titulo="dec1">
              <EditableNumber path={['brandspot', 'metaContratos']} formato="dec1" label="Meta de contratos do Brandspot" />
            </Estado>
            <Estado titulo="alterado">
              <EditableNumber path={['setima', 'inbound', 'cenarios', 'plano', 'cpl']} formato="brl" label="CPL do cenário plano" />
            </Estado>
          </div>
        </Spec>

        <Spec nome="Toggle" funcao="ativo/inativo de motor e sensibilidade" estados="on, off, foco (Tab), desabilitado">
          <div className="flex flex-wrap gap-8">
            <Toggle checked={on} onChange={setOn} label="Ligado" showLabel />
            <Toggle checked={off} onChange={setOff} label="Desligado" showLabel />
            <Toggle checked onChange={() => undefined} label="Desabilitado" showLabel disabled />
          </div>
        </Spec>

        <Spec nome="MotorCard" funcao="card de motor ABM" estados="ativo, inativo (opacidade 50% e valores zerados), alterado">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <MotorCard motor={motores[iAtivo]} r={st.motores[iAtivo]} idx={iAtivo} />
            <MotorCard motor={motores[iInativo]} r={st.motores[iInativo]} idx={iInativo} />
          </div>
        </Spec>

        <Spec nome="FunnelStrip" funcao="funil horizontal afilado com taxas entre etapas" estados="4 ou 5 etapas; editável nas taxas; inativo">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
            <FunnelStrip
              cor="var(--blue-500)"
              etapas={[
                { label: 'Leads', valor: 296, valorTxt: '296' },
                { label: 'MQL', valor: 88.8, valorTxt: '88,8' },
                { label: 'Reuniões', valor: 31.1, valorTxt: '31,1' },
                { label: 'Oport.', valor: 17.1, valorTxt: '17,1' },
                { label: 'Contratos', valor: 5.1, valorTxt: '5,1' },
              ]}
              taxas={['30%', '35%', '55%', '30%']}
            />
            <FunnelStrip
              cor="var(--blue-500)"
              inativo
              etapas={[
                { label: 'Contas', valor: 80, valorTxt: '0' },
                { label: 'Reuniões', valor: 20, valorTxt: '0' },
                { label: 'Oport.', valor: 7, valorTxt: '0' },
                { label: 'Contratos', valor: 1.8, valorTxt: '0' },
              ]}
              taxas={['25%', '35%', '25%']}
            />
          </div>
        </Spec>

        <Spec nome="ScenarioColumn" funcao="funil vertical do inbound" estados="ativo (borda acento), inativo">
          <InboundCenarios />
        </Spec>

        <Spec nome="MonthGrid" funcao="grade de 6 meses editável com total" estados="linhas editáveis e calculadas; célula fora da janela em --ink-disabled">
          <Card className="p-5">
            <MonthGrid
              titulo="Grade de exemplo"
              linhas={[
                { rotulo: 'Mídia ABM (editável)', path: ['setima', 'midia', 'abm'], valores: st.midia.abm, total: st.midiaH1.abm, fmt: brl },
                { rotulo: 'Total de mídia (calculado)', valores: st.midia.total, total: st.midiaH1.total, fmt: brl, forte: true },
                { rotulo: 'Leads (mai–jun fora da janela)', valores: st.leadsNoMes, fmt: (v) => String(Math.round(v)), cinza: st.leadsContam.map((c) => !c) },
              ]}
            />
          </Card>
        </Spec>

        <Spec nome="StackedBars" funcao="barras mensais empilhadas" estados="mídia, investimento por marca">
          <ChartFrame
            title="Investimento planejado por marca, jan–jun 2027"
            legend={[
              { label: 'Sétima', color: 'var(--series-setima)' },
              { label: 'Brandspot', color: 'var(--series-brandspot)' },
              { label: '555 Studios', color: 'var(--series-s555)' },
            ]}
            table={{ head: ['Mês', 'Total'], rows: meses.map((m, i) => [m, brl(r.grupo.investMes[i])]) }}
          >
            <StackedBars
              data={meses.map((m, i) => ({ mes: m, setima: r.custos.investMes.setima[i], brandspot: r.custos.investMes.brandspot[i], s555: r.custos.investMes.s555[i], total: r.grupo.investMes[i] }))}
              series={[
                { key: 'setima', label: 'Sétima', color: 'var(--series-setima)' },
                { key: 'brandspot', label: 'Brandspot', color: 'var(--series-brandspot)' },
                { key: 's555', label: '555 Studios', color: 'var(--series-s555)' },
              ]}
              xKey="mes"
              totalKey="total"
              fmt={(v) => brlCompact(v)}
              fmtAxis={eixoBrl}
            />
          </ChartFrame>
        </Spec>

        <Spec nome="CumulativeLine" funcao="linhas acumuladas com meta" estados="ganho total, contratos">
          <ChartFrame
            title="Ganho acumulado da Sétima, jan–jun 2027"
            legend={[{ label: 'Ganho total', color: 'var(--blue-700)', line: true }, { label: 'Meta', color: 'var(--ink-2)', line: true, dashed: true }]}
            table={{ head: ['Mês', 'Ganho total'], rows: meses.map((m, i) => [m, brl(st.ganhoTotalAcum[i])]) }}
          >
            <CumulativeLine
              data={meses.map((m, i) => ({ mes: m, total: st.ganhoTotalAcum[i] }))}
              series={[{ key: 'total', label: 'Ganho total', color: 'var(--blue-700)', rotular: true }]}
              meta={st.metaTotal}
              metaTxt="Meta R$ 10 mi"
              fmt={(v) => brlCompact(v)}
              fmtAxis={eixoBrl}
              fmtLabel={(v) => mi(v)}
            />
          </ChartFrame>
        </Spec>

        <Spec nome="MilestoneTable" funcao="tabela mensal e semanal" estados="mês atual destacado; recolhível">
          <Marcos />
        </Spec>

        <Spec nome="TriggerTimeline" funcao="linha do tempo de gatilhos" estados="ponto normal, ponto crítico (28/02), tooltip com se ficar abaixo">
          <Card className="p-5">
            <TriggerTimeline items={toTimeline(st.gatilhos)} />
          </Card>
        </Spec>

        <Spec nome="BudgetAsk" funcao="parcelas e comparação histórica" estados="—">
          <InvestimentoTab />
        </Spec>

        <Spec nome="StatusBadge" funcao="No plano / Atenção / Abaixo" estados="ícone + texto + cor; tamanhos sm e md">
          <div className="flex flex-wrap items-center gap-3">
            <StatusBadge status="noPlano" />
            <StatusBadge status="atencao" />
            <StatusBadge status="abaixo" />
            <StatusBadge status="noPlano" size="md" />
            <StatusBadge status="atencao" size="md" />
            <StatusBadge status="abaixo" size="md" />
          </div>
        </Spec>

        <Spec nome="ChangeDot" funcao="marca de valor alterado" estados="tooltip com o valor do seed e Desfazer">
          <span className="inline-flex items-center gap-1 text-body">
            CPL do plano: <span className="num">R$ 220</span>
            <ChangeDot path={['setima', 'inbound', 'cenarios', 'plano', 'cpl']} seedText="R$ 250" />
          </span>
        </Spec>

        <Spec nome="Drawer" funcao="curvas e premissas avançadas" estados="aberto, fechado; foco preso, Esc fecha">
          <button onClick={() => setDrawer(true)} className="rounded-pill border border-border-strong px-3 py-1.5 text-body hover:bg-surface-2">
            Abrir drawer
          </button>
          <Drawer open={drawer} onOpenChange={setDrawer} title="Drawer de exemplo" description="O foco fica preso aqui dentro; Esc fecha.">
            <p className="text-body text-ink-2">Conteúdo do drawer.</p>
          </Drawer>
        </Spec>

        <Spec nome="ChartTable" funcao="ver como tabela de cada gráfico" estados="gráfico, tabela (botão Ver como tabela nos gráficos acima)">
          <p className="text-body text-ink-2">Todo gráfico desta página tem o botão "Ver como tabela" no canto superior direito.</p>
        </Spec>
      </main>
    </div>
  );
}
