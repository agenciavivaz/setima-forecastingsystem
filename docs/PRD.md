# PRD · Sétima Forecast H1/2027

**Produto:** painel de forecasting e pedido de orçamento do grupo Sétima (Sétima, Brandspot e 555 Studios) para o H1/2027
**Versão:** 1.0 · 10/12/2026
**Autor:** Diego Rosa Rodrigues (Vivaz)
**Quem vê:** Sávio Bertolani e André Timm (Sétima), Vivaz
**Construído com:** Claude Code · repositório no GitHub · deploy automático na Vercel
**Fontes:** `Sétima – Racional de forecasting H1/2027 (v4)`, planilha `Setima_Forecast_H1_2027_v1.1`, `Forecasting_2027.xlsx` (2026 realizado) e anotações da reunião de 09/12/2026

---

## 1. Resumo

A planilha de forecast H1/2027 virou o lugar onde o plano é calculado, mas é ruim para **apresentar**: o Sávio precisa ver em segundos a meta, de onde vem cada real, quanto custa e quando cada marco precisa acontecer. Este produto é uma **tela única, muito visual e totalmente editável** que nasce preenchida com os números da planilha atual e recalcula tudo na hora quando uma premissa muda.

O objetivo principal é **sustentar o pedido de aumento de orçamento de mídia**: mostrar que, com R$ 239 mil de mídia (R$ 350,8 mil com os custos fixos rateados), o plano chega a R$ 10,2 mi na Sétima, contra R$ 3,5–4 mi com a estrutura atual. O semestre é tratado como uma **janela**: a verba se concentra em jan–mar e cai a partir de abril, porque o que se gera depois disso não fecha até 30/06.

É um **simulador de projeção**, não um painel de acompanhamento. Não há banco de dados, API nem integração. Os números oficiais ficam num arquivo de seed versionado no repositório; o que se edita na tela é um cenário, que pode ser compartilhado por link ou exportado para virar o novo seed via PR.

## 2. Objetivos e não objetivos

### Objetivos

1. Mostrar no topo, sem rolar a página, a **meta de R$ 10 mi e de onde ela vem** (base + cada motor de aquisição), com o Brandspot como ganho extra e o 555 à parte.
2. Deixar **cada premissa editável** (contas, taxas, ticket, verba mensal, curvas, custos fixos) e recalcular todos os números e gráficos instantaneamente.
3. Mostrar o **investimento total e por mês**, separado em mídia e custos fixos rateados, por marca e consolidado.
4. Mostrar os **marcos do semestre**: contas em cadência, leads, reuniões, oportunidades, pipeline e contratos, por mês e por semana.
5. Sustentar o **pedido de orçamento**: parcela aprovada agora, parcela condicionada ao gatilho de 28/02, comparação com H1/2026 e com a estrutura atual, e o teto de 5% do valor novo.
6. Ter um **modo apresentação** limpo para reunião e um **PDF** imprimível.

### Não objetivos (v1)

- Lançar realizado ou ler dados do Odoo, Meta Ads ou LinkedIn. (A estrutura de realizado da planilha fica para uma v2; ver §14.)
- Login, banco de dados, backend ou API.
- Modo escuro (os tokens já ficam prontos para ele, mas o v1 é só claro).
- Versão mobile completa. A tela precisa ser legível em tablet e notebook; no celular, basta não quebrar.

## 3. Usuários e momentos de uso

| Quem | Momento | O que precisa |
| --- | --- | --- |
| **Diego (Vivaz)** | Monta e ajusta o plano | Editar qualquer premissa, testar cenários, exportar o cenário aprovado para o repositório |
| **Sávio (Sétima)** | Reunião de orçamento e revisão mensal | Ver a meta, de onde vem, quanto custa, qual é o risco e o próximo gatilho, em uma tela |
| **André Timm, comercial Sétima** | Rotina semanal | Saber quantas reuniões, oportunidades e contas novas a semana pede |

Cenário principal: Diego abre o link de produção na reunião, ativa o modo apresentação, mostra o topo (meta, origem, investimento) e, quando o Sávio pergunta "e se o ticket for R$ 200 mil?", liga a sensibilidade na hora e a tela inteira se ajusta.

## 4. Estrutura da tela

Uma página só, com um bloco fixo de visão do grupo no topo e um seletor de marca logo abaixo.

```
┌──────────────────────────────────────────────────────────────────────────────┐
│ ◼ Sétima · Forecast H1/2027      Cenário: Seed v1.1 (editado ●)              │
│                         [Sensibilidade ▾] [Compartilhar] [Exportar] [▶ Apresentar] │
├──────────────────────────────────────────────────────────────────────────────┤
│ VISÃO DO GRUPO                                                               │
│ ┌──────────────────────────────────────────────┐ ┌──────────────────────────┐ │
│ │ META H1/2027                                  │ │ INVESTIMENTO H1          │ │
│ │ R$ 10,0 mi    plano R$ 10,2 mi  ▲ 102%        │ │ R$ 350,8 mil             │ │
│ │                                               │ │ mídia 239 · fixos 111,8  │ │
│ │ De onde vem                         meta ┊    │ │ ▁▁▁ jan fev mar abr mai jun│ │
│ │ [Base 3,0][T1 1,4][Config 2,5][Ev .7][F1][F2][Inbound 1,5]┊[Brandspot ⟋⟋]│ │
│ │ Base 29% · Contratos novos 71% · Brandspot +1,0 extra · 555 R$ 1,5 mi à parte│ │
│ └──────────────────────────────────────────────┘ └──────────────────────────┘ │
│ ┌─────────┐┌─────────┐┌─────────┐┌─────────┐┌─────────┐┌─────────┐           │
│ │Contratos││Reuniões ││Custo por││Custo por││Invest. ÷││Gatilho  │           │
│ │novos 20 ││141 jan– ││reunião  ││contrato ││valor    ││28/02 ●  │           │
│ │R$ 7,2 mi││abr 8,3/s││R$ 1,8 mil│R$ 12,6 mil│ 3,5%    ││R$ 9,4 mi│           │
│ └─────────┘└─────────┘└─────────┘└─────────┘└─────────┘└─────────┘           │
├──────────────────────────────────────────────────────────────────────────────┤
│  ( Sétima )  Brandspot   555 Studios   Investimento e rateio                  │
├──────────────────────────────────────────────────────────────────────────────┤
│ A · Motores de aquisição (cards editáveis com funil)                          │
│ B · Inbound: cenários                                                         │
│ C · Mídia mês a mês (grade editável + barras empilhadas)                      │
│ D · Marcos do semestre (curva acumulada x meta + tabela mensal + semanas)     │
│ E · Gatilhos de decisão (linha do tempo)                                      │
│ F · Custo unitário: 2026 x plano e custo por motor                            │
└──────────────────────────────────────────────────────────────────────────────┘
```

### 4.1 Cabeçalho (fixo ao rolar)

- Nome do produto e o **nome do cenário**: "Seed v1.1" quando nada foi editado; com um ponto de destaque e "editado" quando há mudanças. Clicar abre a lista de campos alterados, com o valor do seed e o atual, e permite desfazer cada um ou todos.
- **Sensibilidade** (§7.6): menu com cenários rápidos que se somam.
- **Compartilhar**: copia um link com o cenário codificado na URL.
- **Exportar**: baixa `seed.json` (para virar o novo oficial via PR), um CSV dos marcos e imprime o PDF.
- **Apresentar**: liga o modo apresentação (§8.4).

### 4.2 Visão do grupo (sempre visível, acima do seletor)

**Card "Meta H1/2027"** (o elemento principal da tela):

- Número herói: **R$ 10,0 mi**, com o plano ao lado (R$ 10,2 mi) e o percentual da meta coberto (102%), com status (§9.1).
- **Barra "De onde vem"**: uma barra horizontal empilhada, de 0 até o maior valor entre plano + Brandspot e a meta. Segmentos em ordem: Base, Tier 1, Montadoras: configurador, Montadoras: eventos, Comitê frio 1, Comitê frio 2, Comitê de reserva (só se ativo), Inbound. Depois do total da Sétima vem o segmento do Brandspot em textura, marcado como "ganho extra". Uma linha vertical marca a meta de R$ 10 mi. Cada segmento tem rótulo direto (nome e R$) abaixo da barra; segmentos estreitos mostram o rótulo no tooltip e na legenda.
- Linha de resumo: "Base 29% · Contratos novos 71% · Brandspot +R$ 1,0 mi extra · 555 Studios R$ 1,5 mi reportado à parte".

**Card "Investimento H1"** (grupo):

- Total do semestre (R$ 350,8 mil), quebrado em mídia (R$ 239 mil) e custos fixos rateados (R$ 111,8 mil).
- Minigráfico de barras empilhadas por mês (mídia ABM, mídia inbound, mídia Brandspot, fixos), que mostra a janela: R$ 72,6 mil por mês em jan–mar, caindo para R$ 37,6 mil por mês em mai–jun.
- Linha: "Teto de 5% do valor novo: R$ 350 mil · folga Sétima R$ 97,7 mil".

**Faixa de 6 KPIs da Sétima** (tiles iguais):

| Tile | Valor seed | Subtexto |
| --- | --: | --- |
| Contratos novos | 20,0 | R$ 7,20 mi · ticket médio R$ 360 mil |
| Reuniões jan–abr | 141 | 8,3 por semana |
| Custo por reunião | R$ 1.788 | 2026: R$ 7.037 |
| Custo por contrato | R$ 12.590 | 2026: R$ 137.212 |
| Investimento ÷ valor | 3,5% | teto 5% |
| Próximo gatilho | 28/02 | pipeline novo R$ 9,41 mi (liberação exige R$ 6 mi) |

### 4.3 Seletor de marca

Controle segmentado com quatro opções: **Sétima**, **Brandspot**, **555 Studios** e **Investimento e rateio**. A opção fica na URL (`?marca=setima`), para o link abrir direto na aba certa. Troca com transição curta, sem recarregar.

### 4.4 Aba Sétima

**A · Motores de aquisição.** Um card por motor (Tier 1, Montadoras: configurador, Montadoras: eventos, Comitê frio 1, Comitê frio 2, Comitê de reserva e Inbound). Cada card tem:

- Cabeçalho: nome, tier (chip "Tier 1 · morno" ou "Tier 2 · frio"), mês de ativação e um interruptor **Ativo**. O comitê de reserva nasce desligado.
- **Funil horizontal**: quatro barras afiladas lado a lado (contas → reuniões → oportunidades → contratos), com o volume em cada etapa e a taxa entre etapas, editável inline.
- Campos editáveis: contas, conta → reunião, reunião → oportunidade, oportunidade → ganho, ticket, fator de tempo, mês de ativação e % da mídia ABM do motor.
- Rodapé: valor (R$) e peso no plano, numa barra fina proporcional ao maior motor.
- Link "Curvas" abre uma gaveta com as três curvas acumuladas (reuniões, oportunidades, contratos) do motor, editáveis mês a mês, com prévia em linha.
- No card de eventos, uma nota fixa: "Subconjunto das contas de montadoras (expositoras da Agrishow); não soma no total de contas. Contrato precisa fechar até 15/03."

Abaixo dos cards, uma **linha de total**: contas em ABM (320), reuniões (141,1), oportunidades (62,3), contratos (20,0), valor (R$ 7,20 mi), ticket médio e a diferença para a meta de novos (+R$ 205 mil).

**B · Inbound: cenários.** Três colunas comparáveis (Piso com taxas de 2026, Meio-termo e Plano com benchmark). Cada coluna mostra um funil vertical: verba jan–abr → leads → MQL → reuniões ICP → oportunidades → contratos → valor. O cenário ativo (o que entra no plano) fica destacado e se escolhe com um clique. Todas as taxas e o CPL são editáveis. Nota fixa: "Só contam os leads gerados de janeiro a abril; os de maio e junho não fecham até 30/06." Linha de leads por mês: 80 · 80 · 80 · 56 · (24 · 24 em cinza, "não fecham no H1").

**C · Mídia mês a mês.** Grade editável de 6 meses com as linhas Mídia ABM e Mídia inbound, mais as linhas calculadas Total de mídia, % ABM, Custos fixos rateados e Investimento planejado, com total no H1. Acima da grade, barras empilhadas por mês (ABM, inbound, fixos) com a meta de 60/40 anotada. Atalhos: "aplicar mix 60/40 mantendo o total" e "aplicar mix 70/30" (o gatilho de 31/01 manda voltar a 70/30 se o inbound ficar abaixo da metade do benchmark).

**D · Marcos do semestre.**

- Gráfico principal: linhas acumuladas de **ganho total** (base + novos) e de **contratos novos** de jan a jun, com a meta de R$ 10 mi como linha horizontal e o marcador de cada mês rotulado (R$ 0,5 · 1,2 · 2,5 · 4,2 · 7,0 · 10,2 mi).
- Segundo gráfico, no mesmo eixo de tempo e **separado** (nunca eixo duplo): barras de reuniões e oportunidades por mês, com o pipeline acumulado em rótulo.
- Tabela mensal (acumulado no fim do mês): contas novas em cadência no mês, leads inbound no mês, reuniões, oportunidades, pipeline novo, contratos novos (quantidade e R$), base, ganho total.
- Bloco recolhível **Semanas**: 26 linhas de segunda-feira (04/01 a 28/06) com metas de reuniões, oportunidades e contas novas na semana e acumulado. A semana atual fica destacada quando a data cai no H1/2027.

**E · Gatilhos de decisão.** Linha do tempo horizontal de jan a jun com um ponto por gatilho (31/01, 28/02, 15/03, 31/03, 30/04, 31/05, 30/06). Cada ponto mostra marco, indicador e meta calculada; ao passar o mouse, aparece o "se ficar abaixo". O de 28/02 tem destaque, porque libera a parcela condicionada.

**F · Custo unitário.**

- Comparação 2026 x plano em pares de barras para custo por reunião, custo por oportunidade, custo por contrato e investimento ÷ valor vendido (um gráfico pequeno por métrica, cada um com a própria escala).
- Tabela de custo por motor: mídia do motor (mídia ABM × % do motor, ou a mídia inbound), fixo rateado por reunião, total, custo por reunião e custo por contrato.

### 4.5 Aba Brandspot

KPIs (meta de 1 contrato, plano 1,02, reuniões 20, visitas 6, investimento R$ 61,3 mil, custo por reunião R$ 3.064, conversas de upsell em contas da Sétima: meta 3), funil (contas → reuniões → visitas ao showroom → contrato), valor do contrato (mensalidade × prazo), mídia mês a mês, marcos mensais (contas, reuniões, visitas, contratos), gatilhos (28/02 lista no ar; 30/04 visitas) e uma nota sobre o ciclo longo (capex contra opex; contrato em mai–jun).

### 4.6 Aba 555 Studios

KPIs (meta R$ 1,5 mi, plano R$ 1,536 mi, 60 propostas decididas, taxa de ganho 20% contra 17% em 2026, 12 contratos, ticket R$ 128 mil, investimento R$ 37,3 mil). Calculadora: propostas por mês × 6 × taxa de ganho × ticket, com "propostas necessárias para a meta" (58,6). Alavancas da base em cards informativos: pipeline em Fechamento hoje (R$ 2,27 mi), perdas por "não tivemos retorno" (47, meta: metade), régua de follow-up D+3/D+7/D+15. Mídia ABM na base marcada como "a definir". Marcos mensais e gatilhos (31/01, 31/03, 30/06).

### 4.7 Aba Investimento e rateio

- **Custos fixos**: tabela editável com bloco, item, valor por mês, status ("OK" ou "A preencher") e observação; itens a preencher entram como zero e ficam com selo de aviso. Seletor de método de rateio: **Igual entre as marcas** (padrão, igual à planilha) ou **Por pesos** (percentual por marca, somando 100%).
- **Investimento por marca e por mês**: barras empilhadas (Sétima, Brandspot, 555) e tabela com total do H1.
- **O pedido, em duas parcelas**: parcela aprovada agora (mídia de jan–mar de todas as marcas + fixos do semestre = R$ 273,8 mil) e parcela condicionada (mídia de abr–jun = R$ 77 mil), com a condição "pipeline novo da Sétima ≥ R$ 6 mi em 28/02".
- **Por que pedir mais**: três barras lado a lado (H1/2026 realizado R$ 145 mil → 1 contrato; H1/2027 com estrutura atual R$ 229 mil → R$ 3,5–4 mi; H1/2027 plano R$ 350,8 mil → R$ 7,2 mi da Sétima + R$ 1 mi do Brandspot) e uma frase calculada: "Os R$ X mil a mais trazem cerca de R$ Y mi em contratos novos esperados."
- **Teto**: investimento da Sétima ÷ meta de novos contra o teto de 5%, num medidor horizontal.

## 5. Modelo de dados

Tudo em TypeScript, num único objeto `Scenario`. O seed (§15) é uma instância dele. Taxas ficam como fração (0,35), dinheiro em reais inteiros e meses como arrays de 6 posições (jan a jun).

```ts
type Mes6 = [number, number, number, number, number, number]; // jan..jun
type Curva = Mes6; // % acumulado do total no fim de cada mês, não decrescente, termina em 1

interface Scenario {
  schemaVersion: 1;
  nome: string;                 // "Seed v1.1"
  atualizadoEm: string;         // ISO date
  setima: SetimaInputs;
  brandspot: BrandspotInputs;
  s555: S555Inputs;
  custosFixos: CustosFixosInputs;
  referencias: Referencias;     // 2026 realizado, estrutura atual, H1/2026
}

interface SetimaInputs {
  metaBase: number;             // 3_000_000
  metaNovos: number;            // 7_000_000
  tetoInvestPct: number;        // 0.05
  faixaAtencao: number;         // 0.8 (abaixo disso = atenção)
  gatilhoPipelineFev: number;   // 6_000_000
  curvaBase: Curva;             // linear: 1/6, 2/6, ...
  motores: MotorAbm[];
  inbound: InboundInputs;
  midia: { abm: Mes6; inbound: Mes6 };
  gatilhos: Gatilho[];
}

interface MotorAbm {
  id: 'tier1' | 'config' | 'eventos' | 'frio1' | 'frio2' | 'reserva' | string;
  nome: string;
  tier: 'Tier 1 (morno)' | 'Tier 2 (frio)';
  contas: number;
  contaReuniao: number;
  reuniaoOpp: number;
  oppGanho: number;
  ticket: number;
  fatorTempo: number;           // 1 = semestre inteiro; 0,8 = ativado em fevereiro
  ativo: boolean;
  mesAtivacao: 0 | 1 | 2 | 3 | 4 | 5 | 6; // 0 = já ativo antes de janeiro
  subconjuntoDe?: string;       // eventos ⊂ config: não soma no total de contas
  pctMidiaAbm: number;          // participação na mídia ABM (custo por motor)
  curvas: { reunioes: Curva; opps: Curva; contratos: Curva };
  nota?: string;
}

interface InboundCenario {
  nome: string;
  cpl: number;
  leadMql: number;
  mqlReuniao: number;
  reuniaoOpp: number;
  oppGanho: number;
}

interface InboundInputs {
  mesesQueContam: number;       // 4 (jan–abr)
  ticket: number;               // 300_000
  cenarios: { piso: InboundCenario; meio: InboundCenario; plano: InboundCenario };
  cenarioAtivo: 'piso' | 'meio' | 'plano';
  curvas: { reunioes: Curva; opps: Curva; contratos: Curva };
}

interface Gatilho {
  data: string;                 // '2027-02-28'
  marco: string;
  indicador: IndicadorRef;      // aponta para um número calculado (ver §6.5)
  seAbaixo: string;
}

interface BrandspotInputs {
  metaContratos: number; contas: number; contaReuniao: number;
  reuniaoVisita: number; visitaContrato: number;
  mensalidade: number; prazoMeses: number; metaUpsellConversas: number;
  midia: Mes6;
  curvas: { contas: Curva; reunioes: Curva; visitas: Curva; contratos: Curva };
  gatilhos: Gatilho[];
}

interface S555Inputs {
  meta: number; ticket: number; taxaGanho2026: number; taxaGanhoMeta: number;
  propostasMes: number; pipelineFechamento: number; perdasSemRetorno: number;
  midia: Mes6;                  // zeros = "a definir"
  curvas: { propostas: Curva; contratos: Curva };
  gatilhos: Gatilho[];
}

interface CustoFixoItem {
  bloco: 'Pessoas' | 'Serviços Vivaz' | 'Ferramentas';
  item: string;
  valorMes: number | null;      // null = "A preencher" (entra como 0)
  observacao?: string;
}

interface CustosFixosInputs {
  itens: CustoFixoItem[];
  metodoRateio: 'igual' | 'pesos';
  pesos: { setima: number; brandspot: number; s555: number }; // soma 1
}
```

## 6. Motor de cálculo

Funções puras em `src/domain/engine/`, sem React, testadas com Vitest. Um único `compute(scenario): Results` devolve todos os números que a tela usa; os componentes nunca calculam nada.

### 6.1 Sétima, por motor ABM

```
reunioes      = contas × contaReuniao × fatorTempo × (ativo ? 1 : 0)
oportunidades = reunioes × reuniaoOpp
contratos     = oportunidades × oppGanho
valor         = contratos × ticket
pipeline      = oportunidades × ticket
pesoNoPlano   = valor ÷ max(valor de todos os motores, inbound incluído)
```

### 6.2 Sétima, inbound (cenário ativo)

```
verbaQueConta = Σ midia.inbound[m], para m = 1..mesesQueContam   (jan–abr = R$ 74 mil)
leads         = verbaQueConta ÷ cpl                                (296)
mql           = leads × leadMql
reunioes      = mql × mqlReuniao
oportunidades = reunioes × reuniaoOpp
contratos     = oportunidades × oppGanho
valor         = contratos × ticket
leadsNoMes[m] = midia.inbound[m] ÷ cpl   (meses > mesesQueContam aparecem como "não fecham no H1")
```

Os três cenários são calculados sempre, para a comparação da seção B; só o ativo entra no plano.

### 6.3 Sétima, totais e calendário

```
contasAbm         = Σ contas dos motores ativos, menos as dos motores com subconjuntoDe   (320)
contasNovasNoMes[m] = Σ contas dos motores ativos com mesAtivacao = m                    (160, 80, 0, 0, 0, 0)
reunioesAcum[m]   = Σ motores+inbound ( reunioes × curvas.reunioes[m] )
oppsAcum[m]       = Σ ( oportunidades × curvas.opps[m] )
pipelineAcum[m]   = Σ ( oportunidades × ticket × curvas.opps[m] )
contratosAcum[m]  = Σ ( contratos × curvas.contratos[m] )         (quantidade)
novosAcum[m]      = Σ ( valor × curvas.contratos[m] )             (R$)
baseAcum[m]       = metaBase × curvaBase[m]
ganhoTotalAcum[m] = novosAcum[m] + baseAcum[m]
noMes[m]          = acum[m] − acum[m−1]
reunioesPorSemana = reunioes totais ÷ 17   (semanas de jan–abr)
```

**Semanas:** 26 segundas-feiras de 04/01/2027 a 28/06/2027. O mês da semana é o mês da segunda-feira (jan 4, fev 4, mar 5, abr 4, mai 5, jun 4). Meta da semana = valor do mês ÷ número de semanas do mês; acumulado = soma corrida.

### 6.4 Investimento e custo unitário

```
fixoMensalTotal       = Σ itens.valorMes (null = 0)
fixoMensal[marca]     = metodoRateio = 'igual' ? fixoMensalTotal ÷ 3 : fixoMensalTotal × pesos[marca]
investMes[marca][m]   = midia[marca][m] + fixoMensal[marca]
investH1[marca]       = Σ investMes
custoPorReuniao       = investH1.setima ÷ reunioes
custoPorOpp           = investH1.setima ÷ oportunidades
custoPorContrato      = investH1.setima ÷ contratos
investSobreValor      = investH1.setima ÷ valor novos
folgaTeto             = tetoInvestPct × metaNovos − investH1.setima
parcelaAprovada       = Σ marcas Σ m∈{jan,fev,mar} midia + 6 × fixoMensalTotal
parcelaCondicionada   = Σ marcas Σ m∈{abr,mai,jun} midia
custoMotor.midia      = motor ABM: Σ midia.abm × pctMidiaAbm · inbound: Σ midia.inbound
custoMotor.fixo       = fixoMensal.setima × 6 × (reunioes do motor ÷ reunioes totais)
```

### 6.5 Brandspot e 555

```
Brandspot: reunioes = contas × contaReuniao · visitas = reunioes × reuniaoVisita
           contratos = visitas × visitaContrato · valorContrato = mensalidade × prazoMeses
           valorEsperado = contratos × valorContrato · marcos = total × curva[m]
555:       propostas = propostasMes × 6 · contratos = propostas × taxaGanhoMeta
           valor = contratos × ticket · propostasParaMeta = meta ÷ ticket ÷ taxaGanhoMeta
           marcos = total × curva[m]
```

`IndicadorRef` é uma chave tipada para um número de `Results` (por exemplo `{ marca: 'setima', serie: 'pipelineAcum', mes: 2 }`), para os gatilhos acompanharem qualquer edição.

### 6.6 Status

Cada número com meta recebe um status: **No plano** (≥ 100%), **Atenção** (≥ `faixaAtencao`, 80%) ou **Abaixo** (< 80%). No v1, sem realizado, o status aparece no herói (plano ÷ meta) e nos cenários de sensibilidade.

### 6.7 Valores de referência (testes de regressão)

Com o seed da §15, o motor precisa devolver exatamente os números da planilha v1.1 (tolerância de 0,01). Estes valores viram testes em `tests/engine.test.ts`; o build falha se algum quebrar.

| Grandeza | Valor esperado |
| --- | --: |
| Leads inbound (jan–abr) | 296 |
| Reuniões totais | 141,08 |
| Oportunidades totais | 62,294 |
| Contratos novos | 20,0382 |
| Valor de contratos novos | 7.204.960 |
| Contas em ABM | 320 |
| Contas novas em cadência por mês | 160 · 80 · 0 · 0 · 0 · 0 |
| Reuniões acumuladas | 31,4252 · 76,106 · 113,1192 · 141,08 · 141,08 · 141,08 |
| Oportunidades acumuladas | 7,60728 · 27,18854 · 46,82074 · 62,294 · 62,294 · 62,294 |
| Pipeline novo acumulado | 2.544.984 · 9.413.562 · 16.630.422 · 22.338.200 (abr–jun) |
| Contratos novos acumulados (R$) | 0 · 221.760 · 1.015.000 · 2.169.692 · 4.466.826 · 7.204.960 |
| Ganho total acumulado | 500.000 · 1.221.760 · 2.515.000 · 4.169.692 · 6.966.826 · 10.204.960 |
| Inbound piso (CPL R$ 178): contratos | 0,56747 |
| Fixo mensal por marca | 6.213,33 |
| Investimento Sétima H1 | 252.280 |
| Custo por reunião / contrato | 1.788,21 / 12.589,95 |
| Investimento ÷ valor | 3,50% |
| Brandspot: reuniões, visitas, contratos, investimento | 20 · 6 · 1,02 · 61.280 |
| 555: propostas, contratos, valor, investimento | 60 · 12 · 1.536.000 · 37.280 |
| Grupo: mídia, fixos, investimento | 239.000 · 111.840 · 350.840 |
| Parcela aprovada / condicionada | 273.840 / 77.000 |

## 7. Edição e cenários

### 7.1 Princípio

Tudo que é premissa é editável no lugar onde aparece. Tudo que é calculado não é editável e parece diferente (ver §9.3). Nenhuma edição pede "salvar": o recálculo é imediato.

### 7.2 Campo numérico editável (`EditableNumber`)

- Clique ou Enter abre o campo; Enter ou sair do campo confirma; Esc cancela.
- Setas sobem e descem um passo (Shift = 10 passos). Passos: taxa 1 p.p., dinheiro conforme a escala (R$ 1 mil até R$ 100 mil; R$ 10 mil acima), contas 5.
- Entende formato brasileiro: `35`, `35%`, `0,35`, `350 mil`, `1,5 mi`, `R$ 250`.
- Valida faixas (taxa 0–100%, valores ≥ 0, curva não decrescente terminando em 100%). Valor inválido mostra aviso curto e não é aplicado.
- Campo diferente do seed mostra um ponto de destaque; o tooltip mostra o valor do seed e "Desfazer".

### 7.3 Persistência

- O cenário atual fica no `localStorage` (`setima-forecast:v1:cenario`) e sobrevive a recarregar a página.
- **Compartilhar** gera um link com o cenário na URL (`#c=` com a diferença em relação ao seed, compactada com lz-string). Quem abre o link vê exatamente aqueles números, sem afetar o seu próprio cenário salvo, até clicar em "Usar este cenário".
- **Exportar seed.json** baixa o cenário completo. O fluxo para tornar oficial: substituir `src/data/seed.json` no repositório, abrir PR, conferir no preview da Vercel e fazer merge.
- **Importar** aceita um `seed.json`, valida o formato (zod) e migra versões antigas pelo `schemaVersion`.
- **Restaurar seed** volta tudo ao oficial, com confirmação.

### 7.4 Desfazer

Histórico das últimas 50 alterações, com Ctrl/Cmd+Z e Ctrl/Cmd+Shift+Z.

### 7.5 Estado vazio e erros

Não há estado vazio de dados (o seed sempre existe). Se o link compartilhado estiver corrompido ou com versão incompatível, a tela carrega o seed e mostra um aviso: "Não foi possível abrir o cenário do link. Mostrando o plano oficial."

### 7.6 Sensibilidade (cenários rápidos)

Menu com interruptores que aplicam alterações temporárias por cima do cenário (sem mexer nos valores editados), e um gráfico de barras horizontais com o efeito de cada um no valor de contratos novos:

| Interruptor | O que muda | Fonte |
| --- | --- | --- |
| Ticket conservador | Todos os tickets de contratos novos = R$ 200 mil | Estimativa do Sávio (R$ 180–200 mil) |
| Inbound no piso | Cenário ativo = piso (taxas de 2026) | Racional v4 |
| Inbound no meio-termo | Cenário ativo = meio | Racional v4 |
| Lista Tier 1 curta | Tier 1 com 30 empresas | Racional v4 |
| Montadoras no benchmark frio | Configurador e eventos: conta → reunião 20%, reunião → oportunidade 35%, oportunidade → ganho 24% (cerca de 7% das contas viram oportunidade) | Benchmark tier 2; aproximação a validar |
| Reserva ativada | Comitê de reserva ativo | Racional v4 |

Quando qualquer interruptor está ligado, o herói e as KPIs mostram o valor ajustado e um chip "Sensibilidade: 2 ativas". Os interruptores não vão para o seed exportado.

## 8. Requisitos não funcionais

### 8.1 Desempenho

Recalcular e redesenhar em menos de 50 ms por edição (o modelo tem menos de 100 números). Primeiro carregamento abaixo de 1,5 s em 4G; pacote JS abaixo de 300 kB gzip.

### 8.2 Formatação (pt-BR)

`Intl.NumberFormat('pt-BR')` sempre. Dinheiro: R$ 7,20 mi; R$ 252,3 mil; R$ 1.788 (sem centavos). Percentual: 35% (uma casa quando < 10%, ex.: 3,5%). Contagens fracionadas mostram uma casa (20,0 contratos; 8,3 reuniões/semana), com tooltip explicando que são valores esperados. Datas: 28/02, ou "fev" nos eixos.

### 8.3 Acessibilidade

WCAG 2.1 AA para texto. Navegação inteira por teclado, foco visível, campos editáveis com `aria-label` completo ("Conta para reunião, Tier 1, 35%"). Cor nunca é o único meio de passar informação (status com ícone e texto; séries com rótulo direto ou legenda). Todo gráfico tem "Ver como tabela". `prefers-reduced-motion` desliga as animações.

### 8.4 Modo apresentação e impressão

- **Apresentar**: esconde toolbar, sublinhados de edição, pontos de alteração e gavetas; aumenta o herói; mostra uma faixa "Cenário: Seed v1.1 · 10/12/2026". Esc sai.
- **Imprimir/PDF**: folha A4 paisagem, uma página para a visão do grupo e uma por marca, sem cabeçalho fixo, gráficos em largura total, quebras de página entre seções.

### 8.5 Privacidade

São números comerciais do cliente. O site não deve ser indexado (`<meta name="robots" content="noindex">` e cabeçalho `X-Robots-Tag: noindex` no `vercel.json`) e o acesso precisa ser decidido (ver §14).

## 9. Design system

Linha geral: **claro, quieto e editorial**. Muito branco, tinta quase preta, uma cor de marca (azul) para tudo que é plano e premissa, laranja só para inbound, e as cores de status reservadas para status. O visual vem da tipografia grande dos números, das barras finas e dos funis, não de cor.

### 9.1 Tokens de cor

Definidos como variáveis CSS em `src/styles/tokens.css` e mapeados no tema do Tailwind. Componentes nunca usam hex direto.

**Superfícies e linhas**

| Token | Hex | Uso |
| --- | --- | --- |
| `--canvas` | `#F7F7F5` | fundo da página (off-white quente) |
| `--surface-1` | `#FFFFFF` | cards e gráficos |
| `--surface-2` | `#F1F1EE` | cabeçalho de tabela, áreas recuadas, hover |
| `--border` | `#E6E5E0` | borda de card e divisórias |
| `--border-strong` | `#D4D3CC` | campos e controles |
| `--grid` | `#EEEDE8` | linhas de grade dos gráficos |

**Tinta (texto)**

| Token | Hex | Uso |
| --- | --- | --- |
| `--ink-1` | `#17171A` | números herói, títulos, texto principal |
| `--ink-2` | `#5E5E66` | texto secundário, rótulos |
| `--ink-3` | `#8E8E96` | eixos, legendas, notas (só em 12 px ou mais) |
| `--ink-disabled` | `#B8B8BE` | valores fora da janela (leads de mai–jun) |

**Marca (azul, rampa única)**

| Token | Hex | Uso |
| --- | --- | --- |
| `--blue-50` | `#EEF5FE` | fundo de campo em edição, linha destacada |
| `--blue-100` | `#CCE3FD` | fundo de chip selecionado |
| `--blue-250` | `#84B9F3` | série: Comitê frio 2 / reserva |
| `--blue-350` | `#519CED` | série: Comitê frio 1 |
| `--blue-500` | `#2370CD` | **acento**: links, foco, valor editável, série Montadoras: eventos |
| `--blue-600` | `#1757AC` | série: Montadoras: configurador; hover do acento |
| `--blue-700` | `#0E3D7E` | série: Tier 1 |

**Segunda cor e neutros de série**

| Token | Hex | Uso |
| --- | --- | --- |
| `--orange-500` | `#F47230` | série Inbound (só marca gráfica, nunca texto) |
| `--series-base` | `#C9C8C2` | série Base (recompra) |
| `--series-fixed` | `#A8A7A0` | custos fixos nas barras de investimento |
| `--texture-extra` | hachura 45° em `--blue-500` sobre `--blue-50` | Brandspot como ganho extra |

**Status (reservado; sempre com ícone + texto)**

| Token | Marca | Texto | Uso |
| --- | --- | --- | --- |
| `--good` | `#0AAC23` | `#006C10` | No plano |
| `--warning` | `#FBB315` | `#8A5A00` | Atenção |
| `--critical` | `#DC3C3D` | `#B42324` | Abaixo |

**Regras de cor**

- A rampa azul dos motores é **ordinal**: mais escuro = relação mais quente (Tier 1) e mais claro = comitê mais frio. Validada com `validate_palette.js --ordinal` (passa: monotônica, passos visíveis, ponta clara com 2,06:1 sobre o branco).
- A combinação azul + laranja + verde-água foi validada como categórica (`--pairs all`): pior separação para daltonismo ΔE 12,6, visão normal 24,8. Laranja fica abaixo de 3:1 sobre o branco, então **toda série laranja tem rótulo direto ou tabela**.
- Cor de status nunca vira cor de série, e cor de série nunca vira cor de texto: valores e rótulos usam `--ink-*`, e uma marca colorida ao lado carrega a identidade.
- A cor segue a entidade, não a posição: desligar um motor não repinta os outros.

### 9.2 Tipografia

- Família: **Geist** (Sans para tudo; números com `font-variant-numeric: tabular-nums`). Fallback: Inter, system-ui. Carregar via pacote npm (Fontsource), sem CDN.
- Escala:

| Token | Tamanho / altura | Peso | Uso |
| --- | --- | --- | --- |
| `display` | 56 / 60 | 600, tracking −0,02em | número herói da meta |
| `kpi` | 28 / 32 | 600 | valor das tiles |
| `h1` | 22 / 28 | 600 | título de seção (A, B, C…) |
| `h2` | 16 / 22 | 600 | título de card |
| `body` | 14 / 20 | 400 | texto e tabelas |
| `small` | 12 / 16 | 400 | notas, eixos, legendas |
| `label` | 11 / 14 | 500, caixa-alta, tracking +0,06em | rótulos de KPI e cabeçalhos de seção |

- No modo apresentação, a escala inteira sobe um passo (display 72).

### 9.3 Espaço, forma e movimento

- Espaçamento em base 4: `4, 8, 12, 16, 24, 32, 48, 64`. Padding de card 24; distância entre seções 48.
- Grade: largura máxima 1280 px, 12 colunas, gutter 24. Visão do grupo: meta em 8 colunas, investimento em 4. KPIs: 6 colunas de 2 (3 × 2 em tablet).
- Raios: 6 (campos, chips), 10 (cards), 999 (pílulas e controle segmentado).
- Sombra: nenhuma nos cards (só borda `--border`). `shadow-sm` apenas em popover, tooltip e gaveta.
- Movimento: 150 ms `ease-out` em hover e foco; números que mudam animam de 200 a 250 ms (contagem); barras crescem do valor antigo para o novo em 250 ms. Tudo desligado com `prefers-reduced-motion`.

**Editável x calculado:** premissa editável usa texto `--blue-500` com sublinhado pontilhado de 1 px; ao passar o mouse, fundo `--blue-50`; em edição, borda `--blue-500` de 1,5 px. Valor calculado usa `--ink-1`, sem sublinhado, e nunca reage ao clique. Esse par substitui a legenda de cores da planilha ("azul = premissa").

### 9.4 Componentes

| Componente | Função | Variantes e estados |
| --- | --- | --- |
| `AppHeader` | marca, nome do cenário, toolbar | normal, cenário editado, apresentação |
| `SegmentedControl` | seletor de marca | 4 opções; ativo, hover, foco; teclado ←/→ |
| `HeroGoal` | meta, plano, % e barra "De onde vem" | normal; com sensibilidade ativa |
| `SourceBar` | barra empilhada horizontal com marcador de meta | segmentos com rótulo direto ou só tooltip quando < 6% da largura |
| `KpiTile` | rótulo, valor, subtexto, comparação | normal, com status, com delta vs seed |
| `EditableNumber` | campo inline | formatos: `brl`, `pct`, `int`, `dec1`; estados: leitura, hover, edição, inválido, alterado |
| `Toggle` | ativo/inativo de motor e sensibilidade | on, off, foco, desabilitado |
| `MotorCard` | card de motor ABM | ativo, inativo (opacidade 50% e valores zerados), alterado |
| `FunnelStrip` | funil horizontal afilado com taxas entre etapas | 4 ou 5 etapas; editável nas taxas |
| `ScenarioColumn` | funil vertical do inbound | ativo (borda acento), inativo |
| `MonthGrid` | grade de 6 meses editável com total | linhas editáveis e calculadas; célula fora da janela em `--ink-disabled` |
| `StackedBars` | barras mensais empilhadas | mídia, investimento por marca |
| `CumulativeLine` | linhas acumuladas com meta | ganho total, contratos |
| `MilestoneTable` | tabela mensal e semanal | mês atual destacado; recolhível |
| `TriggerTimeline` | linha do tempo de gatilhos | ponto normal, ponto crítico (28/02), tooltip com "se ficar abaixo" |
| `BudgetAsk` | parcelas e comparação histórica | — |
| `StatusBadge` | No plano / Atenção / Abaixo | ícone (✓, !, ↓) + texto + cor |
| `ChangeDot` | marca de valor alterado | tooltip com seed e desfazer |
| `Drawer` | curvas e premissas avançadas | aberto, fechado; foco preso, Esc fecha |
| `ChartTable` | "ver como tabela" de cada gráfico | — |

Primitivos acessíveis (tabs, tooltip, popover, dialog, switch) vêm do Radix UI; ícones do lucide-react em 16 px e traço 1,5.

### 9.5 Gráficos

- Biblioteca: Recharts, estilizada só com tokens. Nada de estilo padrão da biblioteca.
- Barras: largura fina, raio de 4 px só na ponta de dado, ancoradas na base; 2 px de espaço (cor da superfície) entre segmentos empilhados e entre barras vizinhas.
- Linhas: 2 px; marcadores de 8 px só nos pontos rotulados; meta como linha tracejada de 1 px em `--ink-2` com rótulo "Meta R$ 10 mi".
- Eixos e grade recessivos: grade horizontal de 1 px `--grid`, sem grade vertical, rótulos `small` em `--ink-3`, sem linha de eixo y.
- **Nunca eixo duplo.** Duas grandezas de escalas diferentes viram dois gráficos alinhados.
- Rótulos diretos seletivos: total no topo das barras empilhadas, valor no fim das linhas e nos marcos; nunca um número em cada ponto.
- Legenda quando houver duas séries ou mais, sempre acima do gráfico, alinhada à esquerda.
- Hover padrão: tooltip por barra; em linhas, linha vertical que acompanha o mouse com tooltip de todos os valores do mês. Área de clique maior que a marca.
- Título de cada gráfico descreve o que ele mostra ("Ganho acumulado da Sétima, jan–jun 2027"), não uma conclusão.

### 9.6 Textos da interface

Português do Brasil, frases curtas, sem jargão inventado. Os mesmos nomes do racional: "contratos novos", "base", "motor", "comitê", "reunião ICP", "pipeline novo", "gatilho". Botões com verbo: "Compartilhar", "Exportar seed", "Restaurar seed", "Apresentar". Rótulos de KPI em caixa-alta curta ("CUSTO POR REUNIÃO").

## 10. Arquitetura

### ADR-001: Stack da aplicação

**Status:** Proposto · **Data:** 10/12/2026 · **Decide:** Diego

**Contexto.** Aplicação de uma tela, só leitura de um arquivo de dados versionado, com muita interação e muitos gráficos. Sem backend. Deploy pela integração Git da Vercel. Quem constrói e mantém é o Claude Code.

| Opção | Complexidade | Custo | Encaixe |
| --- | --- | --- | --- |
| **A. Vite + React + TypeScript (SPA estática)** | Baixa | Zero (plano grátis da Vercel) | Exato: só cliente, build simples, `dist/` estático |
| B. Next.js com `output: 'export'` | Média | Zero | Funciona, mas traz roteamento, servidor e convenções que não serão usados |
| C. Um único `index.html` com JS puro | Baixa no início, alta depois | Zero | Difícil testar o motor e manter dezenas de campos editáveis |

**Decisão:** A. Vite + React + TypeScript (strict), Tailwind CSS mapeado aos tokens, Recharts, Zustand, Radix UI, lucide-react, lz-string, zod e Vitest. Versões estáveis atuais.

**Consequências.** Fica mais fácil: build e preview rápidos, motor testável isolado, deploy sem configuração (preset Vite). Fica mais difícil: nada relevante. Revisitar se um dia houver leitura do Odoo; aí uma função serverless da Vercel resolve sem mudar de stack.

### ADR-002: Onde vivem os números

**Contexto.** O produto é uma projeção editável, sem banco. Ao mesmo tempo, o "plano oficial" precisa ser único e rastreável.

| Opção | Prós | Contras |
| --- | --- | --- |
| **A. Seed no repo + cenário local + link compartilhável** | Oficial versionado em Git (histórico e revisão por PR); edição livre sem risco; link mostra o mesmo cenário para o Sávio | Edição de uma pessoa não aparece para outra sem link ou PR |
| B. Só seed no repo | Mais simples | Toda mudança precisa de commit; inútil numa reunião |
| C. Banco (Supabase/Edge Config) | Edição compartilhada | Fora do escopo; precisa de autenticação |

**Decisão:** A. `src/data/seed.json` é o oficial. Edições ficam no `localStorage`; o link carrega a diferença compactada na URL; exportar gera o `seed.json` que entra por PR.

### ADR-003: Gráficos

| Opção | Prós | Contras |
| --- | --- | --- |
| **A. Recharts estilizado** | Rápido, declarativo, tooltips prontos, o Claude Code domina | Exige sobrescrever estilos padrão |
| B. SVG feito à mão (com d3-scale) | Controle total do desenho | Mais código para hover, eixos e responsividade |
| C. ECharts | Muito completo | Pesado e com visual mais difícil de deixar quieto |

**Decisão:** A, com B para as duas peças muito específicas (`SourceBar` e `FunnelStrip`), que ficam melhores como SVG/HTML próprios.

### 10.1 Estrutura de pastas

```
setima-forecast/
├─ docs/
│  ├─ PRD.md                    ← este documento
│  └─ adr/                      ← ADR-001..003 em arquivos separados
├─ src/
│  ├─ data/seed.json            ← plano oficial (§15)
│  ├─ domain/
│  │  ├─ types.ts               ← Scenario, Results (§5)
│  │  ├─ schema.ts              ← validação zod + migração por schemaVersion
│  │  ├─ engine/
│  │  │  ├─ setima.ts  inbound.ts  calendario.ts  semanas.ts
│  │  │  ├─ brandspot.ts  s555.ts  custos.ts  grupo.ts
│  │  │  ├─ sensibilidade.ts
│  │  │  └─ index.ts            ← compute(scenario): Results
│  │  └─ format.ts              ← BRL, %, mi/mil, parse pt-BR
│  ├─ state/
│  │  ├─ store.ts               ← Zustand: cenário, histórico, sensibilidade
│  │  └─ share.ts               ← diff vs seed, lz-string, URL
│  ├─ components/
│  │  ├─ ui/                    ← EditableNumber, KpiTile, Toggle, StatusBadge…
│  │  └─ charts/                ← SourceBar, FunnelStrip, StackedBars, CumulativeLine…
│  ├─ features/
│  │  ├─ grupo/  setima/  brandspot/  s555/  investimento/
│  ├─ styles/tokens.css
│  └─ App.tsx  main.tsx
├─ tests/engine.test.ts         ← valores de referência (§6.7)
├─ vercel.json                  ← headers noindex
└─ package.json                 ← "build": "vitest run && tsc -b && vite build"
```

### 10.2 Fluxo de dados

`seed.json` → `schema.parse` → store (cenário + sensibilidade + histórico) → `compute()` memorizado → componentes leem `Results` por seletores. Edição → `store.set(caminho, valor)` → `compute()` roda de novo → tela atualiza. Nenhum componente faz conta.

## 11. Deploy e fluxo de trabalho

1. Repositório privado no GitHub: `setima-forecast`, branch `main` protegida.
2. Projeto na Vercel ligado ao repositório (integração Git), preset **Vite**, build `npm run build`, saída `dist`.
3. **Cada PR gera um Preview Deployment** com URL própria, comentada no PR pela Vercel. **Merge na `main` publica em produção.**
4. O build roda os testes do motor antes de compilar: se um número de referência quebrar, o deploy falha e a produção continua no último estado bom.
5. Para mudar o plano oficial: editar na tela → Exportar seed → substituir `src/data/seed.json` (ou pedir ao Claude Code) → PR → conferir no preview → merge.
6. `vercel.json` com `X-Robots-Tag: noindex`; Vercel Authentication ligada nos previews.

## 12. Critérios de aceite

- [ ] Com o seed, todos os valores da §6.7 batem (testes passando no build).
- [ ] O topo mostra meta, plano, % da meta, barra "De onde vem" com marcador de meta, investimento total e as 6 KPIs sem rolar, numa tela de 1440 × 900.
- [ ] Mudar qualquer premissa (ex.: ticket do configurador para R$ 200 mil) atualiza herói, KPIs, gráficos, marcos e gatilhos em menos de 50 ms.
- [ ] Desligar o Tier 1 tira o segmento da barra sem repintar os outros e reduz contas em cadência de janeiro de 160 para 80.
- [ ] Ligar o comitê de reserva soma cerca de 1,4 contrato e R$ 0,49 mi.
- [ ] Mudar a mídia inbound de abril muda os leads e o inbound; mudar a de maio muda só o investimento.
- [ ] Preencher "Odoo (CRM)" com R$ 300/mês aumenta o fixo de cada marca em R$ 100/mês e atualiza o custo por reunião.
- [ ] Com o rateio por pesos, a soma diferente de 100% mostra erro e não é aplicada.
- [ ] Cada campo alterado mostra o ponto; a lista de alterações desfaz um a um; Restaurar seed volta tudo.
- [ ] Link compartilhado abre o mesmo cenário em outra máquina; link corrompido cai no seed com aviso.
- [ ] Exportar seed e importar o mesmo arquivo devolvem exatamente o mesmo cenário.
- [ ] Sensibilidade "Ticket conservador" leva os contratos novos para cerca de R$ 4,0 mi e mostra o chip de sensibilidade ativa.
- [ ] Modo apresentação esconde toda a interface de edição; impressão gera PDF A4 paisagem legível.
- [ ] Navegação completa por teclado; contraste AA; cada gráfico tem "ver como tabela"; status nunca só por cor.
- [ ] Nenhum hex fora de `tokens.css`; nenhum cálculo dentro de componente.
- [ ] Lighthouse: Performance ≥ 90, Acessibilidade ≥ 95.
- [ ] PR abre preview na Vercel; merge na `main` atualiza a produção.

## 13. Fases de entrega

Cada fase é um PR com preview.

| Fase | Entrega | Pronto quando |
| --- | --- | --- |
| 0. Fundação | Repo, Vite + TS + Tailwind + tokens, projeto na Vercel, página "olá" em produção | Preview e produção funcionando |
| 1. Motor | `types`, `schema`, `seed.json`, `compute()` e testes da §6.7 | Todos os testes verdes |
| 2. Design system | Tokens, tipografia, `EditableNumber`, `KpiTile`, `SegmentedControl`, `StatusBadge`, base dos gráficos | Página de referência `/?ds=1` com todos os componentes e estados |
| 3. Visão do grupo | Cabeçalho, herói com `SourceBar`, card de investimento, 6 KPIs | Topo completo e editável |
| 4. Aba Sétima | Seções A a F | Critérios ligados à Sétima passando |
| 5. Brandspot e 555 | Abas completas | Números batendo com §6.7 |
| 6. Investimento e rateio | Custos fixos, rateio, parcelas, comparação, teto | Parcelas batendo com §6.7 |
| 7. Cenários | Persistência, histórico, compartilhar, exportar e importar, sensibilidade | Critérios de §7 passando |
| 8. Polimento | Modo apresentação, impressão, acessibilidade, Lighthouse | Todos os critérios da §12 |

## 14. Questões em aberto

1. **Investimento: planilha v1.1 ou racional v4?** O seed usa a planilha v1.1 (fee Vivaz R$ 12 mil + pré-vendas R$ 6 mil por mês, rateio igual entre as 3 marcas): R$ 350,8 mil no grupo, R$ 252,3 mil na Sétima. O racional v4 fala em R$ 384 mil (fee e ferramentas R$ 109 mil + pré-vendas adicional R$ 36 mil + mídia R$ 239 mil), com o fixo rateado por reunião e o fee de R$ 17 mil proposto em 09/12. A mídia e as parcelas (R$ 162 mil de mídia em jan–mar, R$ 77 mil condicionados) batem nos dois. Decidir qual estrutura de custos vai para o Sávio e ajustar o seed.
2. **Custos a preencher:** folha (parcela do marketing), Odoo, Clay e API de LLM. O Forecasting 2027 tinha Clay R$ 300, API de LLM R$ 50, DataCrazy R$ 460 e LinkedIn Premium R$ 600 por mês; confirmar se entram.
3. **Acesso à produção:** link público com `noindex`, Password Protection da Vercel (plano pago) ou Vercel Authentication (exige conta Vercel de quem vê)?
4. **Contratos fracionados:** mostrar 20,0 (valor esperado) ou arredondar contagens na apresentação?
5. **Montadoras no benchmark frio:** a decomposição 20% / 35% / 24% da sensibilidade é uma aproximação dos 7% de conta → oportunidade; validar.
6. **v2 com realizado:** a planilha já tem as linhas de realizado mensal e semanal. Se o painel passar a acompanhar o semestre, a forma mais simples é um `realizado.json` no repo, atualizado por PR (pelo Claude Code lendo o Odoo), sem backend.

## 15. Apêndice: seed inicial (planilha v1.1, 10/12/2026)

```json
{
  "schemaVersion": 1,
  "nome": "Seed v1.1",
  "atualizadoEm": "2026-12-10",
  "setima": {
    "metaBase": 3000000,
    "metaNovos": 7000000,
    "tetoInvestPct": 0.05,
    "faixaAtencao": 0.8,
    "gatilhoPipelineFev": 6000000,
    "curvaBase": [0.1666667, 0.3333333, 0.5, 0.6666667, 0.8333333, 1],
    "motores": [
      { "id": "tier1", "nome": "Tier 1: relacionamento", "tier": "Tier 1 (morno)",
        "contas": 80, "contaReuniao": 0.35, "reuniaoOpp": 0.40, "oppGanho": 0.35, "ticket": 350000,
        "fatorTempo": 1, "ativo": true, "mesAtivacao": 1, "pctMidiaAbm": 0.25,
        "curvas": { "reunioes": [0.29,0.64,0.89,1,1,1], "opps": [0.18,0.55,0.82,1,1,1], "contratos": [0,0,0.25,0.5,0.75,1] },
        "nota": "Pessoas de empresas relevantes que conhecem a Sétima ou os sócios. Início em 04/01." },
      { "id": "config", "nome": "Montadoras: configurador 3D", "tier": "Tier 2 (frio)",
        "contas": 80, "contaReuniao": 0.40, "reuniaoOpp": 0.45, "oppGanho": 0.35, "ticket": 500000,
        "fatorTempo": 1, "ativo": true, "mesAtivacao": 0, "pctMidiaAbm": 0.18,
        "curvas": { "reunioes": [0.2,0.5,0.8,1,1,1], "opps": [0.1,0.4,0.75,1,1,1], "contratos": [0,0,0,0.2,0.6,1] },
        "nota": "Cases VW Tera e Hyundai i20. Taxas acima do benchmark tier 2: maior risco do plano." },
      { "id": "eventos", "nome": "Montadoras: eventos 3D (Agrishow)", "tier": "Tier 2 (frio)",
        "contas": 35, "contaReuniao": 0.40, "reuniaoOpp": 0.50, "oppGanho": 0.40, "ticket": 240000,
        "fatorTempo": 1, "ativo": true, "mesAtivacao": 0, "subconjuntoDe": "config", "pctMidiaAbm": 0.07,
        "curvas": { "reunioes": [0.5,1,1,1,1,1], "opps": [0.3,0.8,1,1,1,1], "contratos": [0,0.33,1,1,1,1] },
        "nota": "Expositoras da Agrishow (26–30/04/2027). Contrato até 15/03." },
      { "id": "frio1", "nome": "Comitê frio 1", "tier": "Tier 2 (frio)",
        "contas": 80, "contaReuniao": 0.25, "reuniaoOpp": 0.35, "oppGanho": 0.25, "ticket": 350000,
        "fatorTempo": 1, "ativo": true, "mesAtivacao": 1, "pctMidiaAbm": 0.25,
        "curvas": { "reunioes": [0.2,0.55,0.8,1,1,1], "opps": [0,0.3,0.7,1,1,1], "contratos": [0,0,0,0,0.3,1] },
        "nota": "Setor a definir (ex.: linha fria)." },
      { "id": "frio2", "nome": "Comitê frio 2", "tier": "Tier 2 (frio)",
        "contas": 80, "contaReuniao": 0.25, "reuniaoOpp": 0.35, "oppGanho": 0.25, "ticket": 350000,
        "fatorTempo": 0.8, "ativo": true, "mesAtivacao": 2, "pctMidiaAbm": 0.25,
        "curvas": { "reunioes": [0,0.2,0.6,1,1,1], "opps": [0,0.1,0.5,1,1,1], "contratos": [0,0,0,0,0.3,1] } },
      { "id": "reserva", "nome": "Comitê de reserva", "tier": "Tier 2 (frio)",
        "contas": 80, "contaReuniao": 0.25, "reuniaoOpp": 0.35, "oppGanho": 0.25, "ticket": 350000,
        "fatorTempo": 0.8, "ativo": false, "mesAtivacao": 2, "pctMidiaAbm": 0,
        "curvas": { "reunioes": [0,0.2,0.6,1,1,1], "opps": [0,0.1,0.5,1,1,1], "contratos": [0,0,0,0,0.3,1] },
        "nota": "Entra se o gatilho de 31/01 vier abaixo ou a lista Tier 1 ficar curta." }
    ],
    "inbound": {
      "mesesQueContam": 4,
      "ticket": 300000,
      "cenarios": {
        "piso":  { "nome": "Piso: taxas de 2026", "cpl": 178, "leadMql": 0.21, "mqlReuniao": 0.25, "reuniaoOpp": 0.13, "oppGanho": 0.20 },
        "meio":  { "nome": "Meio-termo",          "cpl": 250, "leadMql": 0.25, "mqlReuniao": 0.30, "reuniaoOpp": 0.35, "oppGanho": 0.25 },
        "plano": { "nome": "Plano: benchmark",    "cpl": 250, "leadMql": 0.30, "mqlReuniao": 0.35, "reuniaoOpp": 0.55, "oppGanho": 0.30 }
      },
      "cenarioAtivo": "plano",
      "curvas": { "reunioes": [0.19,0.45,0.74,1,1,1], "opps": [0.12,0.41,0.71,1,1,1], "contratos": [0,0,0,0.2,0.6,1] }
    },
    "midia": {
      "abm":     [30000, 30000, 30000, 21000, 9000, 9000],
      "inbound": [20000, 20000, 20000, 14000, 6000, 6000]
    },
    "gatilhos": [
      { "data": "2027-01-31", "marco": "Máquina no ar", "indicador": { "serie": "reunioesAcum", "mes": 1 },
        "seAbaixo": "Montadoras ou comitês frios abaixo: ativar o comitê de reserva. Lista Tier 1 com menos de 60 empresas: ampliar com os sócios." },
      { "data": "2027-01-31", "marco": "Inbound", "indicador": { "serie": "inboundLeadMql" },
        "seAbaixo": "Abaixo da metade do benchmark: a mídia volta para 70% ABM e 30% inbound." },
      { "data": "2027-02-28", "marco": "Corte bimestral", "indicador": { "serie": "pipelineAcum", "mes": 2 },
        "seAbaixo": "Abaixo de R$ 6 mi: a parcela condicionada não é liberada e a meta de junho é revista com o Sávio." },
      { "data": "2027-03-15", "marco": "Agrishow (26–30/04)", "indicador": { "serie": "contratosMotor", "motor": "eventos" },
        "seAbaixo": "Levar a oferta de eventos para outros lançamentos do semestre." },
      { "data": "2027-03-31", "marco": "Último mês para criar oportunidade", "indicador": { "serie": "pipelineAcum", "mes": 3 },
        "seAbaixo": "Rever a meta de junho com o Sávio e concentrar esforço nas oportunidades abertas." },
      { "data": "2027-04-30", "marco": "Fechamento", "indicador": { "serie": "ganhoTotalAcum", "mes": 4 },
        "seAbaixo": "Revisão semanal de cada negócio e plano de fechamento por oportunidade." },
      { "data": "2027-05-31", "marco": "Projeção de junho", "indicador": { "serie": "ganhoTotalAcum", "mes": 5 },
        "seAbaixo": "Projetar junho com probabilidade por negócio." },
      { "data": "2027-06-30", "marco": "Meta do semestre", "indicador": { "serie": "ganhoTotalAcum", "mes": 6 },
        "seAbaixo": "—" }
    ]
  },
  "brandspot": {
    "metaContratos": 1,
    "contas": 80, "contaReuniao": 0.25, "reuniaoVisita": 0.30, "visitaContrato": 0.17,
    "mensalidade": 40000, "prazoMeses": 25, "metaUpsellConversas": 3,
    "midia": [4000, 4000, 4000, 4000, 4000, 4000],
    "curvas": {
      "contas": [0.5,1,1,1,1,1], "reunioes": [0.2,0.5,0.8,1,1,1],
      "visitas": [0,0.33,0.67,1,1,1], "contratos": [0,0,0,0,0,1]
    },
    "gatilhos": [
      { "data": "2027-02-28", "marco": "Lista no ar", "indicador": { "serie": "brandspotContasAcum", "mes": 2 },
        "seAbaixo": "Completar a lista de educação e revisar a oferta." },
      { "data": "2027-04-30", "marco": "Visitas", "indicador": { "serie": "brandspotVisitasAcum", "mes": 4 },
        "seAbaixo": "Concentrar convites de visita nas contas com reunião feita." }
    ]
  },
  "s555": {
    "meta": 1500000, "ticket": 128000, "taxaGanho2026": 0.17, "taxaGanhoMeta": 0.20,
    "propostasMes": 10, "pipelineFechamento": 2273169, "perdasSemRetorno": 47,
    "midia": [0, 0, 0, 0, 0, 0],
    "curvas": {
      "propostas": [0.1666667,0.3333333,0.5,0.6666667,0.8333333,1],
      "contratos": [0.05,0.15,0.35,0.55,0.75,1]
    },
    "gatilhos": [
      { "data": "2027-01-31", "marco": "Ritmo de propostas", "indicador": { "serie": "s555PropostasAcum", "mes": 1 },
        "seAbaixo": "Acionar a régua de follow-up (D+3, D+7, D+15) e reativar contas da base." },
      { "data": "2027-03-31", "marco": "Metade do semestre", "indicador": { "serie": "s555ValorAcum", "mes": 3 },
        "seAbaixo": "Rever perdas por concorrência e por produção tradicional; oferecer o estúdio à produtora que venceu." },
      { "data": "2027-06-30", "marco": "Meta do semestre", "indicador": { "serie": "s555ValorAcum", "mes": 6 },
        "seAbaixo": "—" }
    ]
  },
  "custosFixos": {
    "metodoRateio": "igual",
    "pesos": { "setima": 0.3333333, "brandspot": 0.3333333, "s555": 0.3333334 },
    "itens": [
      { "bloco": "Pessoas", "item": "Folha Sétima (parcela dedicada ao marketing)", "valorMes": null,
        "observacao": "Parte da folha de quem divide tempo entre projetos e marketing." },
      { "bloco": "Serviços Vivaz", "item": "Agência de performance (fee Vivaz)", "valorMes": 12000,
        "observacao": "Estratégia e performance das três marcas." },
      { "bloco": "Serviços Vivaz", "item": "Outsourcing de vendas (pré-vendas Vivaz)", "valorMes": 6000,
        "observacao": "Serviço que antes era um funcionário interno." },
      { "bloco": "Ferramentas", "item": "Apollo", "valorMes": 550 },
      { "bloco": "Ferramentas", "item": "Salvy", "valorMes": 30 },
      { "bloco": "Ferramentas", "item": "Make", "valorMes": 60 },
      { "bloco": "Ferramentas", "item": "Odoo (CRM)", "valorMes": null },
      { "bloco": "Ferramentas", "item": "Clay", "valorMes": null },
      { "bloco": "Ferramentas", "item": "API de LLM", "valorMes": null }
    ]
  },
  "referencias": {
    "ano2026": { "investimento": 274424, "reunioes": 39, "oportunidades": 5, "contratos": 2, "valor": 962800 },
    "h1_2026": { "investimento": 145000, "contratos": 1, "valor": 650000, "nota": "Hyundai, origem marketing" },
    "estruturaAtual": { "investimento": 229000, "valorMin": 3500000, "valorMax": 4000000, "contratosMin": 10, "contratosMax": 12,
      "nota": "Um time de pré-vendas, cerca de 5 reuniões por semana e só o comitê de montadoras." },
    "midia2026Mensal": {
      "nota": "Mídia líquida 2026 da frente Sétima (Meta + LinkedIn), para um gráfico opcional de 2026 x 2027",
      "valores": [8674.67, 12828.82, 12254.28, 7990.25, 11261.63, 11430.59, 5785.96, 0, 6537.35, 17382.98, 15936.58, 4127.80]
    }
  }
}
```
