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
  it('mídia: R$ 240 mil na Sétima, 60% ABM', () => {
    expect(r.setima.invest.midia).toBe(240_000);
    expect(r.setima.midiaAbm).toBeCloseTo(144_000);
    expect(r.midiaTotal).toBe(270_000);
  });
  it('custo fixo rateado pela mídia; Sétima dentro do teto de 5%', () => {
    expect(r.fixoMes).toBe(20_070);
    expect(r.fixoSemestre).toBe(120_420);
    expect(r.setima.invest.fixoRateado).toBeCloseTo((120_420 * 240) / 270);
    expect(r.setima.invest.fixoRateado + r.s555.invest.fixoRateado + r.brandspot.invest.fixoRateado).toBeCloseTo(120_420);
    expect(r.setima.invest.pctReceita).toBeLessThanOrEqual(0.05);
    expect(r.setima.dentroDoTeto).toBe(true);
  });
  it('555 cresce sobre o H1/2026 pela conversão', () => {
    expect(r.s555.receita).toBeCloseTo(108 * 0.2 * 130_000);
    expect(r.s555.crescimentoH1).toBeGreaterThan(0);
  });
  it('Brandspot: cerca de 1 contrato de R$ 1 mi', () => {
    expect(r.brandspot.contratos).toBeCloseTo(1.02);
    expect(r.brandspot.valorContrato).toBe(1_000_000);
  });
  it('marcos: tudo acumula até junho', () => {
    const jun = r.setima.meses[5];
    expect(jun.reunioesAcum).toBeCloseTo(38);
    expect(jun.receitaAcum).toBeCloseTo(7_000_000);
    expect(r.setima.meses[0].contratosAcum).toBe(0);
    expect(curvasSetima(4)[3].reunioes).toBe(1);
  });
});

describe('plano salvo', () => {
  it('aceita o plano oficial e recusa formatos antigos', () => {
    expect(lerPlano(structuredClone(PLANO_OFICIAL))).not.toBeNull();
    expect(lerPlano({ meta: 7_000_000, frentes: [] })).toBeNull();
  });
});
