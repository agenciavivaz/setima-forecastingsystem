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
  it('mídia: Sétima + Brandspot num orçamento só, 85/15; 555 com R$ 6 mil por mês', () => {
    expect(r.setima.invest.midia).toBeCloseTo(0.85 * 190_000);
    expect(r.brandspot.invest.midia).toBeCloseTo(0.15 * 190_000);
    expect(r.s555.invest.midia).toBe(36_000);
    expect(r.midiaTotal).toBeCloseTo(226_000);
  });
  it('custo fixo rateado pela mídia; Sétima dentro do teto de 5%', () => {
    expect(r.fixoMes).toBe(35_070);
    expect(r.fixoSemestre).toBe(210_420);
    expect(r.setima.invest.fixoRateado + r.s555.invest.fixoRateado + r.brandspot.invest.fixoRateado).toBeCloseTo(210_420);
    expect(r.setima.dentroDoTeto).toBe(true);
    expect(r.setima.invest.pctReceita).toBeLessThan(0.046);
  });
  it('o investimento acompanha a mídia', () => {
    const p = structuredClone(PLANO_OFICIAL);
    p.midia.mensal = p.midia.mensal.map((v) => v * 1.5);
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
  it('555 cresce sobre o H1/2026 pela conversão', () => {
    expect(r.s555.crescimentoH1).toBeGreaterThan(0);
  });
  it('Brandspot: cerca de 1 contrato de R$ 1 mi', () => {
    expect(r.brandspot.contratos).toBeCloseTo(1.02);
  });
});

describe('plano salvo', () => {
  it('aceita o plano oficial e recusa formatos antigos', () => {
    expect(lerPlano(structuredClone(PLANO_OFICIAL))).not.toBeNull();
    expect(lerPlano({ meta: 7_000_000, frentes: [] })).toBeNull();
  });
});
