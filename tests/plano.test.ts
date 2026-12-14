import { describe, expect, it } from 'vitest';
import { PLANO_OFICIAL } from '../src/data/plano';
import { calcularFrente, calcularPlano, type Frente } from '../src/domain/plano';
import { lerPlano } from '../src/state/store';

const frente = (x: Partial<Frente>): Frente => ({
  id: 'lancamentos',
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
    expect(r.conversao).toBeCloseTo(0.3);
    expect(r.pctUniverso).toBeCloseTo(0.4);
  });
  it('não arredonda para cima quando a conta é exata', () => {
    const r = calcularFrente(frente({ contratos: 2, reuniaoOpp: 0.5, oppContrato: 0.5 }), 1);
    expect(r.opps).toBe(4);
    expect(r.reunioes).toBe(8);
  });
  it('taxa zero não quebra', () => {
    const r = calcularFrente(frente({ oppContrato: 0 }), 1);
    expect(r.opps).toBe(0);
    expect(r.reunioes).toBe(0);
  });
});

describe('plano oficial H1/2027', () => {
  const r = calcularPlano(PLANO_OFICIAL);
  it('bate R$ 7 mi', () => {
    expect(r.receita).toBe(7_000_000);
    expect(r.falta).toBe(0);
    expect(r.contratos).toBe(8);
  });
  it('pede 38 reuniões em 4 meses, contra 140 do forecast anterior', () => {
    expect(r.frentes.map((f) => f.reunioes)).toEqual([14, 10, 14]);
    expect(r.reunioes).toBe(38);
    expect(r.reunioesMes).toBeCloseTo(9.5);
    expect(r.reducao).toBe(102);
  });
});

describe('plano salvo', () => {
  it('aceita o plano oficial e recusa formato antigo', () => {
    expect(lerPlano(structuredClone(PLANO_OFICIAL))).not.toBeNull();
    expect(lerPlano({ setima: {} })).toBeNull();
    expect(lerPlano({ ...PLANO_OFICIAL, frentes: PLANO_OFICIAL.frentes.slice(1) })).toBeNull();
  });
});
