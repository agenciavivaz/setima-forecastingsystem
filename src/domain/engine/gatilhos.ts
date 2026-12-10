import type { Gatilho, Scenario } from '../types';
import type { Formato, GatilhoResult, Results } from './results';

type Parcial = {
  setima: Omit<Results['setima'], 'gatilhos'>;
  brandspot: Omit<Results['brandspot'], 'gatilhos'>;
  s555: Omit<Results['s555'], 'gatilhos'>;
};

const ROTULOS: Record<string, { nome: string; formato: Formato }> = {
  reunioesAcum: { nome: 'Reuniões acumuladas', formato: 'dec1' },
  oppsAcum: { nome: 'Oportunidades acumuladas', formato: 'dec1' },
  pipelineAcum: { nome: 'Pipeline novo criado', formato: 'brl' },
  ganhoTotalAcum: { nome: 'Ganho total da Sétima', formato: 'brl' },
  novosAcum: { nome: 'Contratos novos (R$)', formato: 'brl' },
  inboundLeadMql: { nome: 'Lead → MQL', formato: 'pct' },
  contratosMotor: { nome: 'Contratos fechados', formato: 'dec1' },
  brandspotContasAcum: { nome: 'Contas em cadência', formato: 'int' },
  brandspotReunioesAcum: { nome: 'Reuniões acumuladas', formato: 'dec1' },
  brandspotVisitasAcum: { nome: 'Visitas ao showroom', formato: 'dec1' },
  brandspotContratosAcum: { nome: 'Contratos', formato: 'dec1' },
  s555PropostasAcum: { nome: 'Propostas decididas', formato: 'int' },
  s555ContratosAcum: { nome: 'Contratos ganhos', formato: 'dec1' },
  s555ValorAcum: { nome: 'Valor ganho', formato: 'brl' },
};

function valorDo(g: Gatilho, s: Scenario, r: Parcial): number {
  const i = (g.indicador.mes ?? 6) - 1;
  const st = r.setima;
  switch (g.indicador.serie) {
    case 'reunioesAcum':
      return st.reunioesAcum[i];
    case 'oppsAcum':
      return st.oppsAcum[i];
    case 'pipelineAcum':
      return st.pipelineAcum[i];
    case 'ganhoTotalAcum':
      return st.ganhoTotalAcum[i];
    case 'novosAcum':
      return st.novosAcum[i];
    case 'inboundLeadMql':
      return s.setima.inbound.cenarios[s.setima.inbound.cenarioAtivo].leadMql;
    case 'contratosMotor':
      return st.motores.find((m) => m.id === g.indicador.motor)?.contratos ?? 0;
    case 'brandspotContasAcum':
      return r.brandspot.contasAcum[i];
    case 'brandspotReunioesAcum':
      return r.brandspot.reunioesAcum[i];
    case 'brandspotVisitasAcum':
      return r.brandspot.visitasAcum[i];
    case 'brandspotContratosAcum':
      return r.brandspot.contratosAcum[i];
    case 's555PropostasAcum':
      return r.s555.propostasAcum[i];
    case 's555ContratosAcum':
      return r.s555.contratosAcum[i];
    case 's555ValorAcum':
      return r.s555.valorAcum[i];
  }
}

export function resolveGatilhos(lista: Gatilho[], s: Scenario, r: Parcial): GatilhoResult[] {
  return lista.map((g) => {
    const rot = ROTULOS[g.indicador.serie];
    const meta = valorDo(g, s, r);
    const out: GatilhoResult = {
      data: g.data,
      marco: g.marco,
      indicador: rot.nome,
      meta,
      formato: rot.formato,
      seAbaixo: g.seAbaixo,
      critico: false,
    };
    // Corte de 28/02: libera a parcela condicionada se o pipeline novo passar do gatilho.
    if (g.indicador.serie === 'pipelineAcum' && g.indicador.mes === 2) {
      out.critico = true;
      out.limite = s.setima.gatilhoPipelineFev;
      out.limiteTexto = 'liberação exige';
      out.status = meta >= out.limite ? 'noPlano' : 'abaixo';
    }
    // Inbound de 31/01: abaixo da metade do benchmark, a mídia volta para 70/30.
    if (g.indicador.serie === 'inboundLeadMql') {
      out.limite = meta / 2;
      out.limiteTexto = 'abaixo de';
    }
    return out;
  });
}
