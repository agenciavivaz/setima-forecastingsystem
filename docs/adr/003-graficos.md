# ADR-003: Gráficos

**Status:** Proposto · **Data:** 10/12/2026 · **Decide:** Diego

| Opção | Prós | Contras |
| --- | --- | --- |
| **A. Recharts estilizado** | Rápido, declarativo, tooltips prontos, o Claude Code domina | Exige sobrescrever estilos padrão |
| B. SVG feito à mão (com d3-scale) | Controle total do desenho | Mais código para hover, eixos e responsividade |
| C. ECharts | Muito completo | Pesado e com visual mais difícil de deixar quieto |

**Decisão:** A, com B para as duas peças muito específicas (`SourceBar` e `FunnelStrip`), que ficam melhores como SVG/HTML próprios.

> Extraído de `docs/PRD.md` §10.
