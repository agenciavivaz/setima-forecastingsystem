import { describe, expect, it } from 'vitest';
import { PLANO_OFICIAL } from '../src/data/plano';
import { calcularFrente, calcularPlano, curvasSetima, type Frente } from '../src/domain/plano';
import { lerPlano } from '../src/state/store';

const frente = (x: Partial<Frente>): Frente => ({
  id: 'automotiva',
  nome: 'x',
  descricao: '',
  contratos: 4,
  ticket: 1_500_000,
  reuniaoOpp: 0.6,
  oppContrato: 0.5,
  universo: 10,
  pctMidia: 0.35,
  ...x,
});

describe('frente', () => {
  it('vai do contrato para a reunião, arredondando para cima', () => {
    const r = calcularFrente(frente({}), 7_000_000);
    expect(r.opps).toBe(8);
    expect(r.reunioes).toBe(14);
    expect(r.receita).toBe(6_000_000);
    expect(r.pctUniverso).toBeCloseTo(0.4);
  });
  it('não arredonda para cima quando a conta é exata', () => {
    const r = calcularFrente(frente({ contratos: 2, reuniaoOpp: 0.5, oppContrato: 0.5 }), 1);
    expect(r.reunioes).toBe(8);
  });
  it('taxa zero não quebra', () => {
    const r = calcularFrente(frente({ oppContrato: 0 }), 1);
    expect(r.reunioes).toBe(0);
  });
});

describe('plano oficial H1/2027', () => {
  const r = calcularPlano(PLANO_OFICIAL);
  it('Sétima: R$ 7 mi com 38 reuniões', () => {
    expect(r.setima.receita).toBe(7_000_000);
    expect(r.setima.reunioes).toBe(38);
    expect(r.setima.frentes.map((f) => f.reunioes)).toEqual([14, 10, 14]);
  });
  it('mídia da Sétima dividida por funil; Brandspot com mídia no ano', () => {
    expect(r.setima.invest.midia).toBe(160_000);
    expect(r.setima.frentes.map((f) => f.midia)).toEqual([56_000, 40_000, 64_000]);
    expect(r.s555.invest.midia).toBe(36_000);
    expect(r.brandspot.invest.midia).toBe(60_000);
    expect(r.midiaTotal).toBe(160_000 + 36_000 + 30_000);
  });
  it('Brandspot anual: cerca de 1 contrato, custo fixo do H1 dobrado no ano', () => {
    expect(r.brandspot.contratos).toBeCloseTo(1.08);
    expect(r.brandspot.invest.fixoRateado).toBeCloseTo(r.brandspot.investH1.fixoRateado * 2);
    expect(r.brandspot.meses).toHaveLength(12);
    expect(r.brandspot.meses[11].contratosAcum).toBeCloseTo(r.brandspot.contratos);
  });
  it('custo fixo rateado pela mídia; Sétima dentro do teto de 5%', () => {
    expect(r.fixoMes).toBe(35_070);
    expect(r.fixoSemestre).toBe(210_420);
    expect(r.setima.invest.fixoRateado + r.s555.invest.fixoRateado + r.brandspot.investH1.fixoRateado).toBeCloseTo(210_420);
    expect(r.setima.dentroDoTeto).toBe(true);
    expect(r.setima.invest.pctReceita).toBeLessThan(0.046);
  });
  it('o investimento acompanha a mídia', () => {
    const p = structuredClone(PLANO_OFICIAL);
    p.setima.midia = p.setima.midia.map((v) => v * 1.5);
    const r2 = calcularPlano(p);
    expect(r2.setima.invest.pctReceita).toBeGreaterThan(r.setima.invest.pctReceita);
    expect(r2.setima.dentroDoTeto).toBe(false);
  });
  it('custo por reunião, oportunidade e contrato', () => {
    expect(r.setima.custoReuniao).toBeCloseTo(r.setima.invest.total / 38);
    expect(r.setima.custoOpp).toBeCloseTo(r.setima.invest.total / r.setima.opps);
    const somaFrentes = r.setima.frentes.reduce((a, f) => a + f.invest, 0);
    expect(somaFrentes).toBeCloseTo(r.setima.invest.total);
  });
  it('reuniões espalhadas até junho; parte dos contratos fecha depois', () => {
    const jun = r.setima.meses[5];
    expect(jun.reunioesAcum).toBeCloseTo(38);
    expect(r.setima.meses[0].reunioesMes).toBeCloseTo(3.8);
    expect(r.setima.receitaDepois).toBeGreaterThan(0);
    expect(jun.receitaAcum + r.setima.receitaDepois).toBeCloseTo(7_000_000);
    expect(curvasSetima([1, 1, 1, 1, 1, 1])[5].reunioes).toBeCloseTo(1);
  });
  it('555 mede só a receita adicional: +25% sobre 2026, metade no H1', () => {
    expect(r.s555.metaAno).toBeCloseTo(900_494);
    expect(r.s555.meta).toBeCloseTo(450_247);
    // 120 propostas × (20% − 17%) × 130 mil
    expect(r.s555.contratos).toBeCloseTo(3.6);
    expect(r.s555.receita).toBeCloseTo(468_000);
    expect(r.s555.receitaBase).toBeCloseTo(2_652_000);
    expect(r.s555.invest.pctReceita).toBeCloseTo(r.s555.invest.total / 468_000);
  });
});

describe('lançamentos', () => {
  it('10 no H1, sem VW e sem a Hilux de janeiro; universo da automotiva igual à lista', () => {
    const l = PLANO_OFICIAL.setima.lancamentos;
    expect(l).toHaveLength(10);
    expect(l.filter((x) => x.confirmado)).toHaveLength(8);
    expect(l.some((x) => x.montadora === 'Volkswagen')).toBe(false);
    expect(l.some((x) => x.montadora === 'Hyundai')).toBe(true);
    expect(PLANO_OFICIAL.setima.frentes.find((f) => f.id === 'automotiva')?.universo).toBe(l.length);
  });
});

describe('plano salvo', () => {
  it('aceita o plano oficial e recusa formatos antigos', () => {
    expect(lerPlano(structuredClone(PLANO_OFICIAL))).not.toBeNull();
    expect(lerPlano({ meta: 7_000_000, frentes: [] })).toBeNull();
  });
});
