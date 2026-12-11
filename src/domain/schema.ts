import * as z from 'zod/mini';
import type { Scenario } from './types';

// Validação do cenário (seed, importação e link compartilhado) e migração por schemaVersion.

// Em zod 4, z.number() já recusa Infinity e NaN.
const num = z.number();
const naoNeg = z.number().check(z.minimum(0));
const taxa = z.number().check(z.minimum(0), z.maximum(1));
const inteiro = (min: number, max: number) => z.int().check(z.minimum(min), z.maximum(max));
const mes6 = z.tuple([naoNeg, naoNeg, naoNeg, naoNeg, naoNeg, naoNeg]);

export function curvaValida(c: readonly number[]): boolean {
  if (c.length !== 6) return false;
  for (let i = 0; i < 6; i++) {
    if (!(c[i] >= 0 && c[i] <= 1)) return false;
    if (i > 0 && c[i] < c[i - 1] - 1e-9) return false;
  }
  return Math.abs(c[5] - 1) < 1e-6;
}

const curva = z
  .tuple([taxa, taxa, taxa, taxa, taxa, taxa])
  .check(z.refine((c) => curvaValida(c), { message: 'Curva precisa ser não decrescente e terminar em 100%.' }));

const indicador = z.object({
  serie: z.enum([
    'reunioesAcum',
    'oppsAcum',
    'pipelineAcum',
    'ganhoTotalAcum',
    'novosAcum',
    'inboundLeadMql',
    'contratosMotor',
    'brandspotContasAcum',
    'brandspotReunioesAcum',
    'brandspotVisitasAcum',
    'brandspotContratosAcum',
    's555PropostasAcum',
    's555ContratosAcum',
    's555ValorAcum',
  ]),
  mes: z.optional(inteiro(1, 6)),
  motor: z.optional(z.string()),
});

const gatilho = z.object({
  data: z.string(),
  marco: z.string(),
  indicador,
  seAbaixo: z.string(),
});

const motor = z.object({
  id: z.string(),
  nome: z.string(),
  tier: z.enum(['Tier 1 (morno)', 'Tier 2 (frio)']),
  contas: naoNeg,
  contaReuniao: taxa,
  reuniaoOpp: taxa,
  oppGanho: taxa,
  ticket: naoNeg,
  fatorTempo: taxa,
  ativo: z.boolean(),
  mesAtivacao: inteiro(0, 6),
  subconjuntoDe: z.optional(z.string()),
  pctMidiaAbm: taxa,
  midiaRef: z.optional(naoNeg),
  curvas: z.object({ reunioes: curva, opps: curva, contratos: curva }),
  nota: z.optional(z.string()),
});

const inboundCenario = z.object({
  nome: z.string(),
  cpl: z.number().check(z.positive()),
  leadMql: taxa,
  mqlReuniao: taxa,
  reuniaoOpp: taxa,
  oppGanho: taxa,
});

const scenarioV1 = z.object({
  schemaVersion: z.literal(1),
  nome: z.string(),
  atualizadoEm: z.string(),
  setima: z.object({
    metaBase: naoNeg,
    metaNovos: naoNeg,
    tetoInvestPct: taxa,
    faixaAtencao: taxa,
    gatilhoPipelineFev: naoNeg,
    curvaBase: curva,
    motores: z.array(motor),
    inbound: z.object({
      mesesQueContam: inteiro(0, 6),
      ticket: naoNeg,
      cenarios: z.object({ piso: inboundCenario, meio: inboundCenario, plano: inboundCenario }),
      cenarioAtivo: z.enum(['piso', 'meio', 'plano']),
      curvas: z.object({ reunioes: curva, opps: curva, contratos: curva }),
    }),
    midia: z.object({ abm: mes6, inbound: mes6 }),
    respostaMidiaAbm: z.optional(z.object({ piso: taxa, elasticidade: z.number().check(z.gte(0), z.lte(1)), saturacao: z.number().check(z.gte(1), z.lte(5)) })),
    gatilhos: z.array(gatilho),
  }),
  brandspot: z.object({
    metaContratos: naoNeg,
    contas: naoNeg,
    contaReuniao: taxa,
    reuniaoVisita: taxa,
    visitaContrato: taxa,
    mensalidade: naoNeg,
    prazoMeses: naoNeg,
    metaUpsellConversas: naoNeg,
    midia: mes6,
    curvas: z.object({ contas: curva, reunioes: curva, visitas: curva, contratos: curva }),
    gatilhos: z.array(gatilho),
  }),
  s555: z.object({
    meta: naoNeg,
    ticket: naoNeg,
    taxaGanho2026: taxa,
    taxaGanhoMeta: taxa,
    propostasMes: naoNeg,
    pipelineFechamento: naoNeg,
    perdasSemRetorno: naoNeg,
    midia: mes6,
    curvas: z.object({ propostas: curva, contratos: curva }),
    gatilhos: z.array(gatilho),
  }),
  custosFixos: z.object({
    itens: z.array(
      z.object({
        bloco: z.enum(['Pessoas', 'Serviços Vivaz', 'Ferramentas']),
        item: z.string(),
        valorMes: z.nullable(naoNeg),
        observacao: z.optional(z.string()),
      }),
    ),
    metodoRateio: z.enum(['igual', 'pesos']),
    pesos: z
      .object({ setima: taxa, brandspot: taxa, s555: taxa })
      .check(
        z.refine((p) => Math.abs(p.setima + p.brandspot + p.s555 - 1) < 0.001, {
          message: 'Os pesos do rateio precisam somar 100%.',
        }),
      ),
  }),
  referencias: z.object({
    ano2026: z.object({
      investimento: naoNeg,
      reunioes: naoNeg,
      oportunidades: naoNeg,
      contratos: naoNeg,
      valor: naoNeg,
    }),
    h1_2026: z.object({ investimento: naoNeg, contratos: naoNeg, valor: naoNeg, nota: z.optional(z.string()) }),
    estruturaAtual: z.object({
      investimento: naoNeg,
      valorMin: naoNeg,
      valorMax: naoNeg,
      contratosMin: naoNeg,
      contratosMax: naoNeg,
      nota: z.optional(z.string()),
    }),
    midia2026Mensal: z.optional(z.object({ nota: z.optional(z.string()), valores: z.array(num) })),
  }),
});

export const CURRENT_SCHEMA_VERSION = 1;

/** Migra versões antigas para a atual. Hoje só existe a v1. */
function migrate(raw: unknown): unknown {
  if (raw && typeof raw === 'object' && !('schemaVersion' in raw)) {
    return { ...(raw as object), schemaVersion: 1 };
  }
  return raw;
}

export type ParseResult = { ok: true; scenario: Scenario } | { ok: false; error: string };

export function parseScenario(raw: unknown): ParseResult {
  const r = scenarioV1.safeParse(migrate(raw));
  if (r.success) return { ok: true, scenario: r.data as Scenario };
  const first = r.error.issues[0];
  return { ok: false, error: first ? `${first.path.join('.')}: ${first.message}` : 'Formato inválido.' };
}
