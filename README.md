# Grupo Sétima · Forecast H1/2027

Painel com o plano H1/2027 do grupo, uma aba por marca. Todo número em azul é editável e tudo recalcula na hora. Não há banco, API nem login.

- **Sétima**: R$ 7 mi de receita nova com no máximo 5% de investimento de aquisição. O cálculo vai de trás para frente (contratos → oportunidades → reuniões) em três frentes: Indústria automotiva, Bens duráveis e de consumo e Inbound. Mídia mês a mês dividida entre ABM e inbound, e marcos mês a mês.
- **555 Studios**: crescer sobre o H1/2026 trabalhando a base de agências e produtoras, pela conversão.
- **Brandspot**: funil de contas → reuniões → visitas → contrato.
- **Custos fixos e rateio**: lista de custos fixos, rateada entre as marcas na proporção da mídia. Investimento de aquisição = mídia + custo fixo rateado.

Histórico das versões anteriores: [`docs/PRD.md`](docs/PRD.md), [`docs/adr/`](docs/adr/) e [`docs/decisoes.md`](docs/decisoes.md).

## Como mudar o plano oficial

Os números oficiais vivem em [`src/data/plano.ts`](src/data/plano.ts). Edições feitas na tela ficam só no navegador de quem editou; o botão "Voltar ao plano oficial" desfaz tudo.

1. Edite `src/data/plano.ts`.
2. Ajuste os números de referência em `tests/plano.test.ts`.
3. Abra um PR e confira o preview da Vercel.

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

- Cálculo só em `src/domain/plano.ts` (funções puras, `calcularPlano(plano) → resultado`). Componentes só leem resultados.
- Cores só em `src/styles/tokens.css`. Um teste (`tests/guard.test.ts`) falha se aparecer hex em outro arquivo ou se um componente chamar o motor.
- Textos da interface em português do Brasil, números no formato pt-BR.
