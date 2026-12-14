# Sétima Forecast H1/2027

Painel de uma tela com o racional da meta de receita nova da Sétima no H1/2027 (R$ 7 mi). O cálculo vai de trás para frente: quantos contratos cada frente precisa fechar e, com as taxas de conversão, quantas reuniões isso exige. Todo número em azul é editável e tudo recalcula na hora. Não há banco, API nem login.

São três frentes:

- **Lançamentos de montadoras**: material de lançamento em CGI, ticket de R$ 1,5 mi, conversão alta pelos cases. Sustenta o resultado.
- **Linha branca**: contratos de R$ 200 a 300 mil.
- **Inbound**: contratos de ticket médio vindos do funil da Vivaz.

Histórico das versões anteriores (cenários, Brandspot, 555, investimento): [`docs/PRD.md`](docs/PRD.md), [`docs/adr/`](docs/adr/) e [`docs/decisoes.md`](docs/decisoes.md).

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
