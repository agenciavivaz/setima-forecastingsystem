/** Nomes curtos para rótulos diretos de gráfico. */
export const CURTO: Record<string, string> = {
  base: 'Base',
  tier1: 'Tier 1',
  config: 'Configurador',
  eventos: 'Eventos',
  frio1: 'Frio 1',
  frio2: 'Frio 2',
  reserva: 'Reserva',
  inbound: 'Inbound',
  brandspot: 'Brandspot',
};
export const curto = (id: string, nome: string) => CURTO[id] ?? nome;
