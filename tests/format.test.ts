import { describe, expect, it } from 'vitest';
import { brl, brlCompact, dec1, parseEntrada, pct } from '../src/domain/format';

const nb = (s: string) => s.replace(/ /g, ' ');

describe('formatação pt-BR', () => {
  it('dinheiro', () => {
    expect(nb(brlCompact(7_204_960))).toBe('R$ 7,20 mi');
    expect(nb(brlCompact(10_204_960))).toBe('R$ 10,2 mi');
    expect(nb(brlCompact(252_280))).toBe('R$ 252,3 mil');
    expect(nb(brl(1788.21))).toBe('R$ 1.788');
  });
  it('percentual e contagem', () => {
    expect(pct(0.35)).toBe('35%');
    expect(pct(0.035)).toBe('3,5%');
    expect(dec1(20.0382)).toBe('20,0');
  });
  it('leitura', () => {
    expect(parseEntrada('35', 'pct')).toBeCloseTo(0.35);
    expect(parseEntrada('35%', 'pct')).toBeCloseTo(0.35);
    expect(parseEntrada('0,35', 'pct')).toBeCloseTo(0.35);
    expect(parseEntrada('350 mil', 'brl')).toBe(350_000);
    expect(parseEntrada('1,5 mi', 'brl')).toBe(1_500_000);
    expect(parseEntrada('R$ 250', 'brl')).toBe(250);
    expect(parseEntrada('1.788', 'brl')).toBe(1788);
    expect(parseEntrada('abc', 'brl')).toBeNull();
  });
});
