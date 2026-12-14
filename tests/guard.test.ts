import { describe, expect, it } from 'vitest';

// Todos os arquivos-fonte, como texto (via Vite, sem depender de APIs do Node).
const fontes = import.meta.glob('../src/**/*.{ts,tsx,css}', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
const todos = Object.entries(fontes).map(([caminho, texto]) => ({ caminho: caminho.replace('../src/', ''), texto }));

describe('regras do design system e da arquitetura', () => {
  it('lê os arquivos-fonte', () => {
    expect(todos.length).toBeGreaterThan(50);
  });

  it('nenhuma cor hex fora de src/styles/tokens.css', () => {
    const fora = todos
      .filter((f) => f.caminho !== 'styles/tokens.css')
      .filter((f) => /#[0-9a-fA-F]{3,8}\b/.test(f.texto.replace(/href="#[^"]*"/g, '')))
      .map((f) => f.caminho);
    expect(fora).toEqual([]);
  });

  it('componentes e telas não chamam o motor de cálculo diretamente', () => {
    const chamam = todos
      .filter((f) => /^(components|features)\//.test(f.caminho))
      .filter((f) => /\bcompute\s*\(|efeitoSensibilidades\s*\(/.test(f.texto))
      .map((f) => f.caminho);
    expect(chamam).toEqual([]);
  });
});
