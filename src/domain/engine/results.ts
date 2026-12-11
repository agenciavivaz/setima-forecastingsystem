import type { InboundCenarioId, MarcaId, Mes6, TierLabel } from '../types';

export type Status = 'noPlano' | 'atencao' | 'abaixo';
export type Formato = 'brl' | 'pct' | 'int' | 'dec1';

export interface FunilEtapas {
  reunioes: number;
  opps: number;
  contratos: number;
  valor: number;
  pipeline: number;
}

export interface MotorResult extends FunilEtapas {
  id: string;
  nome: string;
  tier: TierLabel | 'Inbound';
  ativo: boolean;
  contas: number;
  ticket: number;
  peso: number;
  reunioesAcum: Mes6;
  oppsAcum: Mes6;
  contratosAcum: Mes6;
  valorAcum: Mes6;
  pipelineAcum: Mes6;
  /** Custo por motor (PRD §6.4). */
  midia: number;
  fixo: number;
  custoTotal: number;
  custoPorReuniao: number;
  custoPorContrato: number;
  /** Mídia do motor ÷ contas (ABM) ou CPL (inbound). */
  midiaPorConta: number;
  /** ABM: multiplicador da conta → reunião pela mídia (1 = como calibrado). Inbound: 1. */
  efeitoMidia: number;
  /** ABM: mídia do motor nos meses que geram reunião no H1, e a referência. */
  midiaContam: number;
  midiaRef: number | null;
}

export interface InboundCenarioResult extends FunilEtapas {
  id: InboundCenarioId;
  nome: string;
  verba: number;
  cpl: number;
  leads: number;
  mql: number;
  /** Lead → reunião ICP (lead→MQL × MQL→reunião). */
  leadReuniao: number;
}

export interface Semana {
  inicio: string; // ISO
  mes: number; // 0..5
  reunioes: number;
  opps: number;
  contasNovas: number;
  reunioesAcum: number;
}

export interface GatilhoResult {
  data: string;
  marco: string;
  indicador: string;
  meta: number;
  formato: Formato;
  seAbaixo: string;
  critico: boolean;
  /** Limite de decisão, quando existe (ex.: R$ 6 mi em 28/02). */
  limite?: number;
  limiteTexto?: string;
  status?: Status;
}

export interface Segmento {
  id: string;
  nome: string;
  valor: number;
  extra?: boolean;
  /** Fração do plano da Sétima (para o tooltip). */
  pctPlano: number;
  /** Fração da largura da barra (valor ÷ escala). */
  frac: number;
}

export interface CalculadoraMeta {
  metaNovos: number;
  planoNovos: number;
  gap: number;
  status: Status;
  /** meta ÷ plano: quanto o funil inteiro precisa crescer, com as taxas atuais. */
  fator: number;
  ticketMedio: number;
  necessario: { contratos: number; opps: number; reunioes: number; leads: number; contasAbm: number; midia: number; invest: number };
  /** Fechar o gap só com inbound, com as taxas do cenário ativo. */
  viaInbound: { contratos: number; leads: number; verba: number; investTotal: number; investSobreMeta: number; cabeNoTeto: boolean };
}

export interface Results {
  setima: {
    motores: MotorResult[]; // ABM, na ordem do seed
    inbound: MotorResult; // cenário ativo, como motor
    inboundCenarios: Record<InboundCenarioId, InboundCenarioResult>;
    inboundAtivo: InboundCenarioId;
    leadsNoMes: Mes6;
    leadsContam: boolean[];
    totais: FunilEtapas & { contasAbm: number; ticketMedio: number; difMeta: number };
    metaTotal: number;
    plano: number;
    pctMeta: number;
    status: Status;
    contasNovasNoMes: Mes6;
    reunioesAcum: Mes6;
    oppsAcum: Mes6;
    pipelineAcum: Mes6;
    contratosAcum: Mes6;
    novosAcum: Mes6;
    baseAcum: Mes6;
    ganhoTotalAcum: Mes6;
    reunioesNoMes: Mes6;
    oppsNoMes: Mes6;
    contratosNoMes: Mes6;
    reunioesPorSemana: number;
    semanas: Semana[];
    midia: { abm: Mes6; inbound: Mes6; total: Mes6; pctAbm: Mes6; fixo: Mes6; invest: Mes6 };
    midiaH1: { abm: number; inbound: number; total: number; fixo: number; pctAbm: number };
    invest: number;
    custoPorReuniao: number;
    custoPorOpp: number;
    custoPorContrato: number;
    investSobreValor: number;
    /** Investimento da Sétima ÷ meta de novos (comparado ao teto). */
    investSobreMeta: number;
    roi: number;
    teto: number;
    folgaTeto: number;
    gatilhos: GatilhoResult[];
    calculadora: CalculadoraMeta;
    ref2026: { investimento: number; custoPorReuniao: number; custoPorOpp: number; custoPorContrato: number; investSobreValor: number };
  };
  brandspot: {
    contas: number;
    reunioes: number;
    visitas: number;
    contratos: number;
    valorContrato: number;
    valorEsperado: number;
    pctMeta: number;
    status: Status;
    invest: number;
    custoPorReuniao: number;
    contasAcum: Mes6;
    reunioesAcum: Mes6;
    visitasAcum: Mes6;
    contratosAcum: Mes6;
    reunioesNoMes: Mes6;
    visitasNoMes: Mes6;
    semanas: { inicio: string; mes: number; reunioes: number; visitas: number; reunioesAcum: number }[];
    midia: Mes6;
    midiaH1: number;
    fixo: Mes6;
    investMes: Mes6;
    gatilhos: GatilhoResult[];
  };
  s555: {
    propostas: number;
    contratos: number;
    valor: number;
    propostasParaMeta: number;
    pctMeta: number;
    status: Status;
    invest: number;
    custoPorContrato: number;
    propostasAcum: Mes6;
    contratosAcum: Mes6;
    valorAcum: Mes6;
    propostasNoMes: Mes6;
    contratosNoMes: Mes6;
    semanas: { inicio: string; mes: number; propostas: number; contratos: number; propostasAcum: number }[];
    midia: Mes6;
    midiaADefinir: boolean;
    perdasMeta: number;
    midiaH1: number;
    fixoH1: number;
    propostasParaMetaMes: number;
    fixo: Mes6;
    investMes: Mes6;
    gatilhos: GatilhoResult[];
  };
  custos: {
    fixoMensalTotal: number;
    fixoMensal: Record<MarcaId, number>;
    aPreencher: number;
    pesosValidos: boolean;
    investMes: Record<MarcaId, Mes6>;
    investH1: Record<MarcaId, number>;
  };
  grupo: {
    midia: number;
    fixos: number;
    invest: number;
    investMes: Mes6;
    midiaMes: { abm: Mes6; inbound: Mes6; brandspot: Mes6; s555: Mes6; fixos: Mes6 };
    parcelaAprovada: number;
    parcelaCondicionada: number;
    segmentos: Segmento[];
    base: number;
    novos: number;
    brandspotExtra: number;
    s555Valor: number;
    pctBase: number;
    pctNovos: number;
    escala: number;
    porquePedirMais: { investExtra: number; valorExtra: number; atualMedio: number; planoValor: number };
  };
}
