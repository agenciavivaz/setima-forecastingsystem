# ADR-001: Stack da aplicação

**Status:** Proposto · **Data:** 10/12/2026 · **Decide:** Diego

**Contexto.** Aplicação de uma tela, só leitura de um arquivo de dados versionado, com muita interação e muitos gráficos. Sem backend. Deploy pela integração Git da Vercel. Quem constrói e mantém é o Claude Code.

| Opção | Complexidade | Custo | Encaixe |
| --- | --- | --- | --- |
| **A. Vite + React + TypeScript (SPA estática)** | Baixa | Zero (plano grátis da Vercel) | Exato: só cliente, build simples, `dist/` estático |
| B. Next.js com `output: 'export'` | Média | Zero | Funciona, mas traz roteamento, servidor e convenções que não serão usados |
| C. Um único `index.html` com JS puro | Baixa no início, alta depois | Zero | Difícil testar o motor e manter dezenas de campos editáveis |

**Decisão:** A. Vite + React + TypeScript (strict), Tailwind CSS mapeado aos tokens, Recharts, Zustand, Radix UI, lucide-react, lz-string, zod e Vitest. Versões estáveis atuais.

**Consequências.** Fica mais fácil: build e preview rápidos, motor testável isolado, deploy sem configuração (preset Vite). Fica mais difícil: nada relevante. Revisitar se um dia houver leitura do Odoo; aí uma função serverless da Vercel resolve sem mudar de stack.

> Extraído de `docs/PRD.md` §10.
