import { parseScenario, type ParseResult } from '../domain/schema';
import type { Scenario } from '../domain/types';
import type { Results } from '../domain/engine';
import { MESES } from '../domain/engine';

// Exportar e importar (PRD §7.3). Só serialização; nenhum cálculo de negócio.

function baixar(nome: string, conteudo: string, tipo: string) {
  const blob = new Blob([conteudo], { type: tipo });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = nome;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function scenarioJson(s: Scenario): string {
  return JSON.stringify(s, null, 2) + '\n';
}

export function exportarSeed(s: Scenario) {
  const hoje = new Date().toISOString().slice(0, 10);
  baixar('seed.json', scenarioJson({ ...s, atualizadoEm: hoje }), 'application/json');
}

const n = (v: number, d = 2) => v.toFixed(d).replace('.', ',');

export function marcosCsv(r: Results): string {
  const st = r.setima;
  const linhas: (string | number)[][] = [
    ['Indicador (acumulado no fim do mês)', ...MESES],
    ['Contas novas em cadência no mês', ...st.contasNovasNoMes.map((v) => n(v, 0))],
    ['Leads inbound no mês', ...st.leadsNoMes.map((v) => n(v, 1))],
    ['Reuniões', ...st.reunioesAcum.map((v) => n(v))],
    ['Oportunidades', ...st.oppsAcum.map((v) => n(v))],
    ['Pipeline novo (R$)', ...st.pipelineAcum.map((v) => n(v, 0))],
    ['Contratos novos (qtd)', ...st.contratosAcum.map((v) => n(v))],
    ['Contratos novos (R$)', ...st.novosAcum.map((v) => n(v, 0))],
    ['Base (R$)', ...st.baseAcum.map((v) => n(v, 0))],
    ['Ganho total (R$)', ...st.ganhoTotalAcum.map((v) => n(v, 0))],
    [],
    ['Semana (segunda)', 'Mês', 'Reuniões', 'Oportunidades', 'Contas novas', 'Reuniões acumuladas'],
    ...st.semanas.map((w) => [w.inicio, MESES[w.mes], n(w.reunioes), n(w.opps), n(w.contasNovas, 1), n(w.reunioesAcum)]),
  ];
  return linhas.map((l) => l.map((c) => (/[;"\n]/.test(String(c)) ? `"${String(c).replace(/"/g, '""')}"` : c)).join(';')).join('\n') + '\n';
}

export function exportarCsv(r: Results) {
  baixar('marcos-setima-h1-2027.csv', '﻿' + marcosCsv(r), 'text/csv;charset=utf-8');
}

export async function lerArquivo(f: File): Promise<ParseResult> {
  try {
    const txt = await f.text();
    return parseScenario(JSON.parse(txt));
  } catch {
    return { ok: false, error: 'O arquivo não é um JSON válido.' };
  }
}
