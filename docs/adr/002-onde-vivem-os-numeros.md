# ADR-002: Onde vivem os números

**Status:** Proposto · **Data:** 10/12/2026 · **Decide:** Diego

**Contexto.** O produto é uma projeção editável, sem banco. Ao mesmo tempo, o "plano oficial" precisa ser único e rastreável.

| Opção | Prós | Contras |
| --- | --- | --- |
| **A. Seed no repo + cenário local + link compartilhável** | Oficial versionado em Git (histórico e revisão por PR); edição livre sem risco; link mostra o mesmo cenário para o Sávio | Edição de uma pessoa não aparece para outra sem link ou PR |
| B. Só seed no repo | Mais simples | Toda mudança precisa de commit; inútil numa reunião |
| C. Banco (Supabase/Edge Config) | Edição compartilhada | Fora do escopo; precisa de autenticação |

**Decisão:** A. `src/data/seed.json` é o oficial. Edições ficam no `localStorage`; o link carrega a diferença compactada na URL; exportar gera o `seed.json` que entra por PR.

> Extraído de `docs/PRD.md` §10.
