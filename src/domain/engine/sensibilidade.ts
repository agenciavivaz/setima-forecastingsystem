import type { Scenario } from '../types';

// Cenários rápidos (PRD §7.6): alterações temporárias aplicadas por cima do cenário.

export type SensibilidadeId =
  | 'ticketConservador'
  | 'inboundMeio'
  | 'inboundPiso'
  | 'tier1Curta'
  | 'montadorasFrio'
  | 'reservaAtiva';

export interface SensibilidadeDef {
  id: SensibilidadeId;
  nome: string;
  descricao: string;
  fonte: string;
}

export const SENSIBILIDADES: SensibilidadeDef[] = [
  { id: 'ticketConservador', nome: 'Ticket conservador', descricao: 'Todos os tickets de contratos novos = R$ 200 mil', fonte: 'Estimativa do Sávio (R$ 180–200 mil)' },
  { id: 'inboundPiso', nome: 'Inbound no piso', descricao: 'Cenário de inbound = piso (taxas de 2026)', fonte: 'Racional v4' },
  { id: 'inboundMeio', nome: 'Inbound no meio-termo', descricao: 'Cenário de inbound = meio-termo', fonte: 'Racional v4' },
  { id: 'tier1Curta', nome: 'Lista Tier 1 curta', descricao: 'Tier 1 com 30 empresas', fonte: 'Racional v4' },
  {
    id: 'montadorasFrio',
    nome: 'Montadoras no benchmark frio',
    descricao: 'Configurador e eventos: conta → reunião 20%, reunião → oportunidade 35%, oportunidade → ganho 24% (7% das contas viram oportunidade)',
    fonte: 'Benchmark tier 2: conta → oportunidade 10–15% (média SaaS, Prospeo); reunião → oportunidade ~31% (Cognism); ganho 24% (mediana 1:few, Tomba)',
  },
  { id: 'reservaAtiva', nome: 'Reserva ativada', descricao: 'Comitê de reserva ativo', fonte: 'Racional v4' },
];

export const TICKET_CONSERVADOR = 200_000;

export function aplicarSensibilidade(s: Scenario, ativos: readonly SensibilidadeId[]): Scenario {
  if (ativos.length === 0) return s;
  const on = new Set(ativos);
  const x: Scenario = structuredClone(s);
  for (const m of x.setima.motores) {
    if (on.has('ticketConservador')) m.ticket = TICKET_CONSERVADOR;
    if (on.has('tier1Curta') && m.id === 'tier1') m.contas = 30;
    if (on.has('montadorasFrio') && (m.id === 'config' || m.id === 'eventos')) {
      m.contaReuniao = 0.2;
      m.reuniaoOpp = 0.35;
      m.oppGanho = 0.24;
    }
    if (on.has('reservaAtiva') && m.id === 'reserva') m.ativo = true;
  }
  if (on.has('ticketConservador')) x.setima.inbound.ticket = TICKET_CONSERVADOR;
  if (on.has('inboundMeio')) x.setima.inbound.cenarioAtivo = 'meio';
  if (on.has('inboundPiso')) x.setima.inbound.cenarioAtivo = 'piso';
  return x;
}
