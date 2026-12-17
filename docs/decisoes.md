# Decisões sobre as questões em aberto (PRD §14)

Respostas do Diego (Vivaz) em 10/12/2026.

| Questão | Decisão |
| --- | --- |
| Custos fixos a preencher | Vale a aba "Custos fixos" da planilha `Setima_Forecast_H1_2027_v1_2.xlsx` (Clay R$ 300, API de LLM R$ 70), mais DataCrazy R$ 460 e LinkedIn Premium R$ 600. Folha e Odoo seguem "a preencher". Total: R$ 20.070/mês. |
| Acesso à produção | Configurado manualmente na Vercel. |
| Contratos fracionados | Mostrados com uma casa decimal (ex.: 20,0) e a dica "valor esperado (contas × taxas)". |
| Benchmarks de frio em montadoras | Mantidos sem "a validar", conferidos com fontes (abaixo). |
| Por que pedir mais | Virou uma calculadora: quanto investir a mais e o funil necessário para a meta. |
| Próximo gatilho | Fixo no corte bimestral de 28/02 (pipeline novo ≥ R$ 6 mi libera a parcela condicionada). |
| Gatilho do inbound em 31/01 | Meta = lead→MQL do cenário ativo (30%); "abaixo" = metade (15%). |
| `/?ds=1` | Acessível em produção, fora da navegação. |
| "Margem" | É a folga até o teto de investimento (5% da meta de contratos novos). |
| Repositório | Público. |

## Fontes dos benchmarks de frio

Funil frio de montadoras: conta→reunião 20%, reunião→oportunidade 35%, oportunidade→ganho 24%.

- Conta→reunião 20% × reunião→oportunidade 35% = 7% de conta para oportunidade. É conservador frente à média de 10–15% citada para SaaS B2B (Prospeo).
- Reunião→oportunidade 35%: próximo dos 31% da Cognism.
- Oportunidade→ganho 24%: mediana para vendas "1 para poucos" (Tomba); FullEnrich cita 20–30%.

## Mídia ABM → reuniões (11/12/2026)

Antes, a mídia ABM só entrava no custo: cortá-la não mexia em reuniões nem na meta. Agora a taxa conta → reunião de cada motor ABM é multiplicada por

`fator = piso + (1 − piso) × min(x, saturação)^elasticidade`, com `x = mídia jan–abr do motor ÷ midiaRef`.

- `midiaRef` (por motor, no seed) = mídia com que as taxas foram calibradas (mídia ABM jan–abr × % do motor). No seed oficial `x = 1` e os números não mudam.
- `piso` 0 e `elasticidade` 1 (revisão de 11/12/2026): outbound sozinho não gera reunião; o lead score só sobe com exposição e engajamento da mídia, e só então a conta entra em cadência. As reuniões seguem a mídia na mesma proporção, como os leads do inbound seguem a verba. `saturação` 2×: acima disso, mais mídia não gera reunião.
- Só a mídia de jan–abr conta (mesma janela do inbound); mai–jun muda só o custo.
- Os três parâmetros são editáveis na seção C.

## LTV de 12 meses na Sétima (17/12/2026)

Reunião de 14/12/2026 (Sávio, Tim e Vivaz): a Sétima deixa de usar ticket médio e passa a usar o LTV de 12 meses por cliente.

- Cada funil tem um "LTV 12 meses" no lugar do ticket médio. LTV vendido = contratos × LTV.
- O contrato fecha no H1; o LTV conta para a meta de R$ 7 mi até dezembro. O faturamento pode vir depois (ex.: fechar em novembro e faturar em 3x), sem detalhe no plano.
- Valores iniciais iguais aos tickets anteriores (montadoras R$ 1,5 mi, bens duráveis e inbound R$ 250 mil), todos editáveis.
- O teto de 5% de investimento passa a ser sobre o LTV vendido.
- 555 Studios e Brandspot não mudam.
