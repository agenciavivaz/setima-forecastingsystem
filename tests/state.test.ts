import { describe, expect, it } from 'vitest';
import { compressToEncodedURIComponent } from 'lz-string';
import { decodeScenario, encodeScenario, readHashCode, shareUrl } from '../src/state/share';
import { scenarioJson } from '../src/state/io';
import { parseScenario } from '../src/domain/schema';
import { compute } from '../src/domain/engine';
import seedRaw from '../src/data/seed.json';
import { carregar, clone } from './helpers';

const seed = carregar(seedRaw);

describe('link compartilhável (PRD §7.3)', () => {
  it('ida e volta reproduz o cenário editado', () => {
    const s = clone(seed);
    s.nome = 'Cenário do Diego';
    s.setima.inbound.cenarios.plano.cpl = 200;
    s.setima.motores[4].ativo = false;
    s.custosFixos.itens[0].valorMes = 4000;
    s.custosFixos.itens.push({ bloco: 'Ferramentas', item: 'Nova ferramenta', valorMes: 99 });
    const url = shareUrl(seed, s, 'https://exemplo.vercel.app/?marca=setima');
    const code = readHashCode(new URL(url).hash);
    expect(code).toBeTruthy();
    const volta = decodeScenario(seed, code!);
    expect(volta).toEqual(s);
    expect(compute(volta!).grupo.invest).toBeCloseTo(compute(s).grupo.invest, 6);
  });

  it('cenário igual ao seed gera um link curto', () => {
    expect(encodeScenario(seed, clone(seed)).length).toBeLessThan(40);
  });

  it('link corrompido ou inválido não quebra: devolve null', () => {
    expect(decodeScenario(seed, 'isso-nao-e-um-link')).toBeNull();
    expect(decodeScenario(seed, '')).toBeNull();
    const taxaInvalida = compressToEncodedURIComponent(JSON.stringify({ v: 1, d: [['setima.motores.0.contaReuniao', 7]] }));
    expect(decodeScenario(seed, taxaInvalida)).toBeNull();
    const versaoErrada = compressToEncodedURIComponent(JSON.stringify({ v: 9, d: [] }));
    expect(decodeScenario(seed, versaoErrada)).toBeNull();
  });
});

describe('exportar e importar seed', () => {
  it('exportar e reimportar devolve o mesmo cenário', () => {
    const s = clone(seed);
    s.setima.metaNovos = 8_000_000;
    const r = parseScenario(JSON.parse(scenarioJson(s)));
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.scenario).toEqual(s);
  });

  it('arquivo sem schemaVersion é migrado para a v1', () => {
    const { schemaVersion: _v, ...semVersao } = clone(seed);
    const r = parseScenario(semVersao);
    expect(r.ok).toBe(true);
  });

  it('arquivo inválido é recusado com mensagem', () => {
    const s = clone(seed) as unknown as { custosFixos: { pesos: { setima: number } } };
    s.custosFixos.pesos.setima = 0.9;
    const r = parseScenario(s);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toMatch(/pesos/);
  });
});

// Cenário salvo antes da mídia ABM gerar reuniões: a migração liga a resposta.
describe('migração de cenário salvo', async () => {
  const { migrarCenario } = await import('../src/state/migrar');
  it('cenário antigo sem midiaRef passa a responder à mídia ABM', () => {
    const antigo = clone(seed);
    antigo.setima.motores.forEach((m) => delete m.midiaRef);
    delete antigo.setima.respostaMidiaAbm;
    antigo.setima.midia.abm[0] = 0;
    const semMig = compute(antigo);
    const mig = migrarCenario(antigo, seed);
    const r = compute(mig);
    const r0 = compute(seed);
    expect(semMig.setima.totais.reunioes).toBeCloseTo(r0.setima.totais.reunioes);
    expect(r.setima.totais.reunioes).toBeLessThan(r0.setima.totais.reunioes);
    expect(mig.setima.midia.abm[0]).toBe(0);
  });
  it('troca a primeira versão da resposta (piso 40%) pela proporcional', () => {
    const s = clone(seed);
    s.setima.respostaMidiaAbm = { piso: 0.4, elasticidade: 0.5, saturacao: 2 };
    expect(migrarCenario(s, seed).setima.respostaMidiaAbm).toEqual(seed.setima.respostaMidiaAbm);
  });
});
