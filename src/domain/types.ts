// Modelo de dados do Sétima Forecast H1/2027 (PRD §5).
// Taxas em fração (0,35), dinheiro em reais, meses como arrays de 6 posições (jan..jun).

export type Mes6 = [number, number, number, number, number, number];
/** % acumulado do total no fim de cada mês; não decrescente; termina em 1. */
export type Curva = Mes6;

export type MarcaId = 'setima' | 'brandspot' | 's555';

export type SerieIndicador =
  | 'reunioesAcum'
  | 'oppsAcum'
  | 'pipelineAcum'
  | 'ganhoTotalAcum'
  | 'novosAcum'
  | 'inboundLeadMql'
  | 'contratosMotor'
  | 'brandspotContasAcum'
  | 'brandspotReunioesAcum'
  | 'brandspotVisitasAcum'
  | 'brandspotContratosAcum'
  | 's555PropostasAcum'
  | 's555ContratosAcum'
  | 's555ValorAcum';

/** Aponta para um número de Results. `mes` vai de 1 (jan) a 6 (jun). */
export interface IndicadorRef {
  serie: SerieIndicador;
  mes?: number;
  motor?: string;
}

export interface Gatilho {
  data: string;
  marco: string;
  indicador: IndicadorRef;
  seAbaixo: string;
}

export type TierLabel = 'Tier 1 (morno)' | 'Tier 2 (frio)';

export interface MotorAbm {
  id: string;
  nome: string;
  tier: TierLabel;
  contas: number;
  contaReuniao: number;
  reuniaoOpp: number;
  oppGanho: number;
  ticket: number;
  fatorTempo: number;
  ativo: boolean;
  /** 0 = já ativo antes de janeiro; 1..6 = mês de ativação. */
  mesAtivacao: number;
  subconjuntoDe?: string;
  pctMidiaAbm: number;
  /**
   * Mídia do motor (jan..mesesQueContam) com a qual a taxa conta → reunião foi calibrada.
   * Ausente = a taxa não responde à mídia (seeds antigos).
   */
  midiaRef?: number;
  curvas: { reunioes: Curva; opps: Curva; contratos: Curva };
  nota?: string;
}

export interface InboundCenario {
  nome: string;
  cpl: number;
  leadMql: number;
  mqlReuniao: number;
  reuniaoOpp: number;
  oppGanho: number;
}

export type InboundCenarioId = 'piso' | 'meio' | 'plano';

export interface InboundInputs {
  mesesQueContam: number;
  ticket: number;
  cenarios: Record<InboundCenarioId, InboundCenario>;
  cenarioAtivo: InboundCenarioId;
  curvas: { reunioes: Curva; opps: Curva; contratos: Curva };
}

export interface SetimaInputs {
  metaBase: number;
  metaNovos: number;
  tetoInvestPct: number;
  faixaAtencao: number;
  gatilhoPipelineFev: number;
  curvaBase: Curva;
  motores: MotorAbm[];
  inbound: InboundInputs;
  midia: { abm: Mes6; inbound: Mes6 };
  /**
   * Como a conta → reunião dos motores ABM responde à mídia ABM.
   * fator = piso + (1 − piso) × min(x, saturacao)^elasticidade, com x = mídia do motor ÷ midiaRef.
   */
  respostaMidiaAbm?: RespostaMidia;
  gatilhos: Gatilho[];
}

export interface RespostaMidia {
  /** Parte das reuniões que vem do outbound (SDR, e-mail, LinkedIn orgânico) e não depende de mídia. */
  piso: number;
  /** Retorno decrescente: 0,5 = dobrar a mídia rende √2 na parte que depende dela. */
  elasticidade: number;
  /** Teto do ganho: acima deste múltiplo da referência, mídia extra não gera reunião. */
  saturacao: number;
}

export interface BrandspotInputs {
  metaContratos: number;
  contas: number;
  contaReuniao: number;
  reuniaoVisita: number;
  visitaContrato: number;
  mensalidade: number;
  prazoMeses: number;
  metaUpsellConversas: number;
  midia: Mes6;
  curvas: { contas: Curva; reunioes: Curva; visitas: Curva; contratos: Curva };
  gatilhos: Gatilho[];
}

export interface S555Inputs {
  meta: number;
  ticket: number;
  taxaGanho2026: number;
  taxaGanhoMeta: number;
  propostasMes: number;
  pipelineFechamento: number;
  perdasSemRetorno: number;
  midia: Mes6;
  curvas: { propostas: Curva; contratos: Curva };
  gatilhos: Gatilho[];
}

export type BlocoCusto = 'Pessoas' | 'Serviços Vivaz' | 'Ferramentas';

export interface CustoFixoItem {
  bloco: BlocoCusto;
  item: string;
  /** null = "A preencher" (entra como 0). */
  valorMes: number | null;
  observacao?: string;
}

export interface CustosFixosInputs {
  itens: CustoFixoItem[];
  metodoRateio: 'igual' | 'pesos';
  pesos: { setima: number; brandspot: number; s555: number };
}

export interface Referencias {
  ano2026: { investimento: number; reunioes: number; oportunidades: number; contratos: number; valor: number };
  h1_2026: { investimento: number; contratos: number; valor: number; nota?: string };
  estruturaAtual: {
    investimento: number;
    valorMin: number;
    valorMax: number;
    contratosMin: number;
    contratosMax: number;
    nota?: string;
  };
  midia2026Mensal?: { nota?: string; valores: number[] };
}

export interface Scenario {
  schemaVersion: 1;
  nome: string;
  atualizadoEm: string;
  setima: SetimaInputs;
  brandspot: BrandspotInputs;
  s555: S555Inputs;
  custosFixos: CustosFixosInputs;
  referencias: Referencias;
}
