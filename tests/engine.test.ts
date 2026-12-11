import { describe, expect, it } from 'vitest';
import { compute, efeitoSensibilidades, aplicarSensibilidade } from '../src/domain/engine';
import seedV11 from './fixtures/seed-v1.1.json';
import planilhaV12 from './fixtures/planilha-v1.2.json';
import seedOficial from '../src/data/seed.json';
import { carregar, clone, perto, pertoArr } from './helpers';

// §6.7: com o seed da planilha v1.1, o motor devolve exatamente os números do PRD.
describe('Valores de referência do PRD §6.7 (planilha v1.1)', () => {
  const s = carregar(seedV11);
  const r = compute(s);
  const st = r.setima;

  it('inbound e funil total', () => {
    perto(st.inboundCenarios.plano.leads, 296);
    perto(st.totais.reunioes, 141.08);
    perto(st.totais.opps, 62.294);
    perto(st.totais.contratos, 20.0382, 0.0001);
    perto(st.totais.valor, 7_204_960);
    perto(st.totais.contasAbm, 320);
  });

  it('calendário', () => {
    pertoArr(st.contasNovasNoMes, [160, 80, 0, 0, 0, 0]);
    pertoArr(st.reunioesAcum, [31.4252, 76.106, 113.1192, 141.08, 141.08, 141.08]);
    pertoArr(st.oppsAcum, [7.60728, 27.18854, 46.82074, 62.294, 62.294, 62.294]);
    pertoArr(st.pipelineAcum, [2_544_984, 9_413_562, 16_630_422, 22_338_200, 22_338_200, 22_338_200]);
    pertoArr(st.novosAcum, [0, 221_760, 1_015_000, 2_169_692, 4_466_826, 7_204_960]);
    pertoArr(st.ganhoTotalAcum, [500_000, 1_221_760, 2_515_000, 4_169_692, 6_966_826, 10_204_960], 0.02);
  });

  it('inbound piso', () => {
    perto(st.inboundCenarios.piso.contratos, 0.56747, 0.00001);
  });

  it('investimento e custo unitário', () => {
    perto(r.custos.fixoMensal.setima, 6213.33);
    perto(st.invest, 252_280, 0.02);
    perto(st.custoPorReuniao, 1788.21);
    perto(st.custoPorContrato, 12589.95);
    perto(st.investSobreValor, 0.035, 0.0001);
    perto(st.folgaTeto, 97_720, 0.02);
  });

  it('Brandspot e 555', () => {
    perto(r.brandspot.reunioes, 20);
    perto(r.brandspot.visitas, 6);
    perto(r.brandspot.contratos, 1.02);
    perto(r.brandspot.invest, 61_280, 0.02);
    perto(r.s555.propostas, 60);
    perto(r.s555.contratos, 12);
    perto(r.s555.valor, 1_536_000);
    perto(r.s555.invest, 37_280, 0.02);
    perto(r.s555.propostasParaMeta, 58.59, 0.01);
  });

  it('grupo e parcelas', () => {
    perto(r.grupo.midia, 239_000);
    perto(r.grupo.fixos, 111_840);
    perto(r.grupo.invest, 350_840);
    perto(r.grupo.parcelaAprovada, 273_840);
    perto(r.grupo.parcelaCondicionada, 77_000);
  });

  it('KPIs e textos da §4', () => {
    perto(st.reunioesPorSemana, 8.2988, 0.001);
    perto(st.totais.ticketMedio, 359_561, 1);
    perto(st.totais.difMeta, 204_960);
    perto(st.plano, 10_204_960);
    expect(st.status).toBe('noPlano');
    perto(st.ref2026.custoPorReuniao, 7036.51);
    perto(st.ref2026.custoPorContrato, 137_212);
    pertoArr(r.grupo.investMes.slice(0, 3), [72_640, 72_640, 72_640], 0.02);
    pertoArr(r.grupo.investMes.slice(4), [37_640, 37_640], 0.02);
    pertoArr(st.leadsNoMes, [80, 80, 80, 56, 24, 24]);
    expect(st.leadsContam).toEqual([true, true, true, true, false, false]);
  });

  it('semanas', () => {
    expect(st.semanas).toHaveLength(26);
    expect(st.semanas[0].inicio).toBe('2027-01-04');
    expect(st.semanas[25].inicio).toBe('2027-06-28');
    perto(st.semanas[0].reunioes, 7.8563, 0.001);
    perto(st.semanas[0].contasNovas, 40);
    perto(st.semanas[16].reunioesAcum, 141.08);
  });

  it('gatilhos', () => {
    const fev = st.gatilhos.find((g) => g.data === '2027-02-28')!;
    perto(fev.meta, 9_413_562);
    expect(fev.critico).toBe(true);
    expect(fev.status).toBe('noPlano');
    perto(st.gatilhos.find((g) => g.marco === 'Inbound')!.meta, 0.3);
    perto(st.gatilhos.find((g) => g.data === '2027-03-15')!.meta, 2.8);
    perto(st.gatilhos.find((g) => g.data === '2027-06-30')!.meta, 10_204_960, 0.02);
  });
});

// A planilha v1.2 (Clay R$ 300, API de LLM R$ 70) bate com os valores calculados do xlsx.
describe('Planilha v1.2', () => {
  const r = compute(carregar(planilhaV12));
  it('custos e custo unitário', () => {
    perto(r.custos.fixoMensalTotal, 19_010);
    perto(r.custos.fixoMensal.setima, 6336.67);
    perto(r.setima.invest, 253_020, 0.02);
    perto(r.setima.custoPorReuniao, 1793.45);
    perto(r.setima.custoPorOpp, 4061.71);
    perto(r.setima.custoPorContrato, 12626.9, 0.05);
    perto(r.setima.folgaTeto, 96_980, 0.02);
    perto(r.brandspot.invest, 62_020, 0.02);
    perto(r.s555.invest, 38_020, 0.02);
    perto(r.s555.custoPorContrato, 3168.33);
    perto(r.brandspot.custoPorReuniao, 3101);
    expect(r.custos.aPreencher).toBe(2);
    perto(r.brandspot.gatilhos[2].meta, 1.02);
  });
});

// Seed oficial = planilha v1.2 + DataCrazy (R$ 460) + LinkedIn Premium (R$ 600).
describe('Seed oficial (v1.2 + DataCrazy + LinkedIn Premium)', () => {
  const s = carregar(seedOficial);
  const r = compute(s);
  it('investimento', () => {
    perto(r.custos.fixoMensalTotal, 20_070);
    perto(r.custos.fixoMensal.setima, 6690);
    perto(r.setima.invest, 255_140);
    perto(r.grupo.fixos, 120_420);
    perto(r.grupo.invest, 359_420);
    perto(r.grupo.parcelaAprovada, 282_420);
    perto(r.grupo.parcelaCondicionada, 77_000);
    perto(r.setima.folgaTeto, 94_860);
    perto(r.setima.totais.valor, 7_204_960);
  });
});

// Critérios da §12 que são só conta.
describe('Critérios de aceite (§12) no motor', () => {
  const base = carregar(seedV11);

  it('ticket do configurador para R$ 200 mil muda o valor', () => {
    const s = clone(base);
    s.setima.motores.find((m) => m.id === 'config')!.ticket = 200_000;
    perto(compute(s).setima.totais.valor, 7_204_960 - 5.04 * 300_000);
  });

  it('desligar o Tier 1 reduz contas novas de janeiro de 160 para 80', () => {
    const s = clone(base);
    s.setima.motores.find((m) => m.id === 'tier1')!.ativo = false;
    const r = compute(s);
    expect(r.setima.contasNovasNoMes[0]).toBe(80);
    expect(r.grupo.segmentos.find((x) => x.id === 'tier1')).toBeUndefined();
  });

  it('ligar o comitê de reserva soma ~1,4 contrato e R$ 0,49 mi', () => {
    const s = clone(base);
    s.setima.motores.find((m) => m.id === 'reserva')!.ativo = true;
    const r = compute(s);
    perto(r.setima.totais.contratos - 20.0382, 1.4, 0.001);
    perto(r.setima.totais.valor - 7_204_960, 490_000);
  });

  it('mídia inbound de abril muda leads; de maio muda só o investimento', () => {
    const r0 = compute(base);
    const abr = clone(base);
    abr.setima.midia.inbound[3] = 24_000;
    const rA = compute(abr);
    expect(rA.setima.inboundCenarios.plano.leads).toBeGreaterThan(r0.setima.inboundCenarios.plano.leads);
    const mai = clone(base);
    mai.setima.midia.inbound[4] = 16_000;
    const rM = compute(mai);
    perto(rM.setima.totais.valor, r0.setima.totais.valor);
    perto(rM.setima.invest - r0.setima.invest, 10_000);
  });

  it('Odoo a R$ 300 aumenta o fixo de cada marca em R$ 100 e o custo por reunião', () => {
    const s = clone(base);
    s.custosFixos.itens.find((i) => i.item === 'Odoo (CRM)')!.valorMes = 300;
    const r0 = compute(base);
    const r = compute(s);
    perto(r.custos.fixoMensal.setima - r0.custos.fixoMensal.setima, 100);
    perto(r.custos.fixoMensal.s555 - r0.custos.fixoMensal.s555, 100);
    expect(r.setima.custoPorReuniao).toBeGreaterThan(r0.setima.custoPorReuniao);
    expect(r.setima.roi).toBeLessThan(r0.setima.roi);
    expect(r.setima.folgaTeto).toBeLessThan(r0.setima.folgaTeto);
  });

  it('rateio por pesos que não soma 100% é inválido', () => {
    const s = clone(base);
    s.custosFixos.metodoRateio = 'pesos';
    s.custosFixos.pesos = { setima: 0.5, brandspot: 0.3, s555: 0.3 };
    expect(compute(s).custos.pesosValidos).toBe(false);
  });

  it('sensibilidade "Ticket conservador" leva os contratos novos para ~R$ 4,0 mi', () => {
    const r = compute(aplicarSensibilidade(base, ['ticketConservador']));
    perto(r.setima.totais.valor, 4_007_640);
    const ef = efeitoSensibilidades(base);
    expect(ef.find((e) => e.id === 'reservaAtiva')!.delta).toBeGreaterThan(0);
  });
});

// Ligações pedidas: tudo proporcional.
describe('Calculadora de meta e ligações', () => {
  const base = carregar(seedV11);
  it('ticket pela metade pede o dobro do funil e da mídia', () => {
    const s = clone(base);
    s.setima.motores.forEach((m) => (m.ticket /= 2));
    s.setima.inbound.ticket /= 2;
    const r0 = compute(base).setima.calculadora;
    const r = compute(s).setima.calculadora;
    perto(r.fator / r0.fator, 2, 1e-9);
    perto(r.necessario.leads / r0.necessario.leads, 2, 1e-9);
    perto(r.necessario.midia / r0.necessario.midia, 2, 1e-9);
  });
  it('CPL menor gera mais leads e mais valor', () => {
    const s = clone(base);
    s.setima.inbound.cenarios.plano.cpl = 125;
    const r = compute(s);
    perto(r.setima.inboundCenarios.plano.leads, 592);
    perto(r.setima.inbound.valor, 2 * 1_538_460);
  });
  it('gap via inbound fecha a meta', () => {
    const s = clone(base);
    s.setima.metaNovos = 8_000_000;
    const r = compute(s).setima.calculadora;
    const verbaExtra = r.viaInbound.verba;
    const s2 = clone(s);
    // somar a verba extra em janeiro (mês que conta)
    s2.setima.midia.inbound[0] += verbaExtra;
    perto(compute(s2).setima.totais.valor, 8_000_000, 1);
  });
});

// Mídia ABM → reuniões: no plano oficial o efeito é 1; cortar a mídia derruba o funil.
describe('Resposta das reuniões à mídia ABM', () => {
  const s0 = carregar(seedOficial);
  const r0 = compute(s0);

  it('no seed oficial todos os motores ficam como calibrados', () => {
    r0.setima.motores.filter((m) => m.ativo).forEach((m) => perto(m.efeitoMidia, 1));
  });

  it('zerar a mídia ABM zera as reuniões dos motores ABM', () => {
    const s = clone(s0);
    s.setima.midia.abm = [0, 0, 0, 0, 0, 0];
    const r = compute(s);
    const piso = s.setima.respostaMidiaAbm!.piso;
    r.setima.motores.filter((m) => m.ativo).forEach((m, i) => {
      perto(m.efeitoMidia, piso);
      perto(m.reunioes, r0.setima.motores.filter((x) => x.ativo)[i].reunioes * piso);
    });
    expect(r.setima.totais.valor).toBeLessThan(r0.setima.totais.valor);
    expect(r.setima.plano).toBeLessThan(r0.setima.plano);
  });

  it('cortar janeiro de R$ 30 mil para R$ 10 mil reduz reuniões e valor', () => {
    const s = clone(s0);
    s.setima.midia.abm[0] = 10_000;
    const r = compute(s);
    expect(r.setima.totais.reunioes).toBeLessThan(r0.setima.totais.reunioes);
    expect(r.setima.totais.valor).toBeLessThan(r0.setima.totais.valor);
  });

  it('mídia de mai–jun só muda o custo', () => {
    const s = clone(s0);
    s.setima.midia.abm[4] = 0;
    s.setima.midia.abm[5] = 0;
    const r = compute(s);
    perto(r.setima.totais.valor, r0.setima.totais.valor);
    expect(r.setima.invest).toBeLessThan(r0.setima.invest);
  });

  it('cortar 1/3 da mídia ABM tira 1/3 das reuniões de cada motor', () => {
    const s = clone(s0);
    s.setima.midia.abm = s.setima.midia.abm.map((v) => (v * 2) / 3) as typeof s.setima.midia.abm;
    const r = compute(s);
    r.setima.motores.forEach((m, i) => perto(m.reunioes, (r0.setima.motores[i].reunioes * 2) / 3));
  });

  it('inbound: cortar 1/3 da verba tira 1/3 dos leads e das reuniões', () => {
    const s = clone(s0);
    s.setima.midia.inbound = s.setima.midia.inbound.map((v) => (v * 2) / 3) as typeof s.setima.midia.inbound;
    const r = compute(s);
    perto(r.setima.inbound.reunioes, (r0.setima.inbound.reunioes * 2) / 3);
    perto(r.setima.inbound.valor, (r0.setima.inbound.valor * 2) / 3);
  });

  it('saturação', () => {
    const s = clone(s0);
    s.setima.midia.abm = s.setima.midia.abm.map((v) => v * 10) as typeof s.setima.midia.abm;
    const r = compute(s);
    const { piso, elasticidade, saturacao } = s.setima.respostaMidiaAbm!;
    r.setima.motores.filter((m) => m.ativo).forEach((m) => perto(m.efeitoMidia, piso + (1 - piso) * Math.pow(saturacao, elasticidade)));
  });
});
