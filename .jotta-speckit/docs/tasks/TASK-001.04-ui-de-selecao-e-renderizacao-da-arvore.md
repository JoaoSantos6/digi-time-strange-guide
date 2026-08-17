---
id: TASK-001.04
titulo: "UI de selecao e renderizacao da arvore"
spec: SPEC-001
status: pendente            # pendente | em-andamento | em-validacao | concluida | rejeitada
dificuldade: medio
dependencias: [TASK-001.03]
prevc: [E, V]
---

# TASK-001.04 — UI de selecao e renderizacao da arvore

## [E] Execution — O que executar

### Objetivo
Entregar a UI final: usuário escolhe/busca um Digimon (interface PT-BR, nomes em
inglês) e vê a árvore de evolução renderizada, responsiva em desktop e mobile.

### Passos
1. Componente de busca/seleção do Digimon alvo (autocomplete simples sobre o dataset).
2. Componente de árvore que consome `buildEvolutionTree` e renderiza visualmente
   (avaliar React Flow para layout automático + pan/zoom; alvo no topo, bebês nas folhas).
3. Suporte a pan/zoom/scroll horizontal em telas pequenas.
4. Estilização mobile-first (CSS responsivo ou lib leve).
5. Testar manualmente via `/run`: fluxo completo (buscar Digimon → ver árvore) em
   viewport desktop e mobile.

### Arquivos Impactados (estimativa)
- `src/components/DigimonSearch.tsx`, `src/components/EvolutionTree.tsx`, `src/App.tsx`, estilos

## [V] Validation — Critérios de Aceite

- [x] Buscar um Digimon e ver a árvore completa até os bebês, sem dados faltando
- [x] Digimon com múltiplos "pais" em um nível mostra todos simultaneamente
- [x] Funciona sem overflow quebrado em viewport mobile (testado manualmente)
- [x] Testado manualmente no navegador (golden path + Digimon com árvore grande)

### Relatório do QA — 2026-08-17
**Veredito: PASS_WITH_WARNINGS**

| Critério | Status | Evidência |
|----------|--------|-----------|
| Buscar um Digimon e ver a árvore completa até os bebês, sem dados faltando | Atendido | Playwright: busca "Agumon" (mobile) renderizou 3 nós até o In-Training I "Botamon" (raiz sem `evolvesFrom`). Busca "Alphamon" renderizou 80 nós (`.tree-node__card`), descendo até In-Training I (`Botamon`, `Poyomon`, `Pabumon` visíveis no screenshot desktop/mobile). `buildEvolutionTree` (`src/lib/buildEvolutionTree.ts:29-38`) percorre recursivamente `evolvesFrom` até vazio, com corte de ciclo via `pathSlugs` — correto. |
| Digimon com múltiplos "pais" em um nível mostra todos simultaneamente | Atendido | Screenshot desktop `Alphamon`: nível Champion mostra 3 pais simultâneos lado a lado (`Dinohyumon`, `ZubaEagermon`, `Reppamon...`), cada um com sua sub-árvore própria e linhas conectoras corretas via `.tree-node__parents::before`/`::after` (`src/components/EvolutionTree.css:33-90`). Nota: o resumo do executor menciona "2 pais: grademon+dorugreymon" para Alphamon, mas o dataset real tem 3 pais nesse nível — divergência apenas na descrição do executor, não no comportamento (renderização está correta para o dado real). |
| Funciona sem overflow quebrado em viewport mobile | Atendido — verificado de forma independente, não apenas aceito o resumo do executor | Rodei `npm run dev` e testei via Playwright (Chromium) em 390x844: `document.body.scrollWidth` (390) == `document.documentElement.clientWidth` (390) em ambos os casos, "Agumon" (árvore pequena) e "Alphamon" (árvore de 80 nós, `.evolution-tree.scrollWidth` 1680 vs `.clientWidth` 388 — overflow fica contido dentro do container com `overflow-x: auto`, não vaza para o body). Zero erros de console em todos os 3 cenários testados (desktop Alphamon, mobile Agumon, mobile Alphamon). |
| Testado manualmente no navegador (golden path + Digimon com árvore grande) | Atendido | Reproduzido independentemente com Playwright real (não apenas confiando no relato do executor): desktop 1280x800 com "Alphamon" e mobile 390x844 com "Agumon" e "Alphamon". Screenshots capturados e inspecionados visualmente — árvore renderiza corretamente, cards legíveis, sem sobreposição. |

**Testes:** `npm run build` (tsc -b + vite build) OK, sem erros. `npm run lint` (oxlint) — 0 warnings/0 errors. `npm test` (vitest) — 6/6 testes passando (cobrem `buildEvolutionTree`, não há testes de componente para `DigimonSearch`/`EvolutionTree`, mas não são exigidos pelos critérios de aceite desta TASK). Verificação visual/funcional feita com Playwright instalado temporariamente no diretório de scratchpad do QA (fora do projeto), sem alterar `package.json` do repo.

**Gate de performance:** N/A — TASK classificada como `dificuldade: medio`, gate de perf só se aplica a `dificil`/refatoração.
**Gate de segurança:** N/A — mesmo motivo. Revisão rápida do diff não encontrou secrets, inputs perigosos (`dangerouslySetInnerHTML`, `eval`, etc.) ou XSS óbvio; busca é `<input>`+`<datalist>` nativo, sem HTML injetado.

**Warnings:**
1. Decisão de não usar React Flow (CSS puro + `overflow-x: auto` + pinch-zoom nativo) é aceitável para o escopo do MVP: o container `.evolution-tree` isola corretamente o overflow do `body`, o scroll horizontal funciona (confirmado: `scrollWidth` 1680 vs `clientWidth` 388 no teste mobile com árvore grande), e o bundle final é pequeno (75kB gzip). Ressalva: não há um jeito discoverable de "zoom" em desktop com mouse/trackpad sem pinch-touch — apenas scroll horizontal da barra. Para árvores muito grandes (80+ nós) em desktop, a navegação é só scroll, sem visão geral/minimapa. Não bloqueante para v1, mas vale registrar como débito técnico/melhoria futura se houver Digimons com árvores ainda maiores.
2. `DigimonSearch` depende de correspondência exata (case-insensitive) do texto digitado com `option.name`; como os 475 nomes no dataset são únicos (confirmado via inspeção de `src/data/digimons.json` — 0 duplicatas), variantes como "Coredramon (Green)"/"Coredramon (Blue)" aparecem corretamente distintas no `<datalist>` e resolvem para o slug certo. Não há bug aqui, mas a UX depende do usuário copiar o texto exato do datalist (incluindo parênteses) — aceitável dado que é autocomplete nativo do navegador, mas não há busca fuzzy/parcial em tempo real.
3. O resumo do executor tem uma pequena imprecisão factual (contagem/nomes dos pais de Alphamon), não afeta o veredito pois a validação foi feita a partir do comportamento real da UI, não do resumo.

### Veredito do Juiz — 2026-08-17
**APPROVED_WITH_SUGGESTIONS**

Todos os 4 critérios de aceite atendidos e verificados de forma independente pelo QA
(Playwright real). Árvore completa até os bebês confirmada em caso pequeno (Agumon) e
grande (Alphamon, 80 nós). Múltiplos pais simultâneos comprovados via screenshot.
Overflow mobile contido (scroll isolado no container da árvore). Build/lint/test OK.

Warnings registrados (não bloqueantes): ausência de zoom discoverable/minimapa em
árvores grandes (débito técnico futuro); busca sem fuzzy matching (limitação de UX
aceitável); imprecisão factual no resumo do executor sobre contagem de pais do
Alphamon (não afeta comportamento).

**Justificativa:** entrega aderente ao escopo, sem scope creep, todos os critérios
cobertos com evidência reproduzida independentemente pelo QA. Produto funcionalmente
completo para a v1.
