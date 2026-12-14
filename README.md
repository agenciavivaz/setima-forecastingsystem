# Sétima Forecast H1/2027

Painel de uma tela com o forecast do grupo Sétima (Sétima, Brandspot e 555 Studios) para o H1/2027 e o pedido de orçamento de mídia. É um simulador: toda premissa (texto azul com sublinhado pontilhado) é editável e tudo recalcula na hora. Não há banco, API nem login.

- Especificação: [`docs/PRD.md`](docs/PRD.md)
- Decisões de arquitetura: [`docs/adr/`](docs/adr/)
- Respostas às questões em aberto e fontes dos benchmarks: [`docs/decisoes.md`](docs/decisoes.md)
- Design system: abra o painel com `/?ds=1`

## Como mudar o plano oficial

Os números oficiais vivem em [`src/data/seed.json`](src/data/seed.json). Edições feitas na tela ficam só no navegador de quem editou.

1. Edite os números na tela até chegar no plano novo.
2. **Exportar → Exportar seed (JSON)**. O arquivo baixado já sai validado.
3. Substitua `src/data/seed.json` pelo arquivo baixado (mantenha o nome).
4. Abra um PR com a troca.
5. Confira o preview da Vercel no PR: o painel deve abrir com os números novos, sem o ponto de "editado".
6. Faça o merge. A produção é atualizada sozinha.

Se o build falhar no passo 5, o seed novo quebrou algum teste de referência em `tests/engine.test.ts`. Os valores do PRD §6.7 são conferidos contra `tests/fixtures/`, não contra o seed oficial, então só os testes do "seed oficial" precisam ser atualizados quando o plano muda de propósito.

## Desenvolvimento

```bash
npm install
```

```bash
npm run dev
```

```bash
npm run build
```

O build roda os testes (`vitest run`), a checagem de tipos (`tsc -b`) e o `vite build`, nessa ordem. Na Vercel: preset Vite, comando `npm run build`, saída `dist`.

## Regras do código

- Cálculo só em `src/domain/engine/` (funções puras, `compute(cenário) → resultados`). Componentes só leem resultados.
- Cores só em `src/styles/tokens.css`. Um teste (`tests/guard.test.ts`) falha se aparecer hex em outro arquivo ou se um componente chamar o motor.
- Textos da interface em português do Brasil, números no formato pt-BR.
