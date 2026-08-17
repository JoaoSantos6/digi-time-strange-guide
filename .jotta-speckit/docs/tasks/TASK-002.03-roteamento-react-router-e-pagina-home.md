---
id: TASK-002.03
titulo: "Roteamento react-router e pagina Home"
spec: SPEC-002
status: pendente            # pendente | em-andamento | em-validacao | concluida | rejeitada
dificuldade: medio
dependencias: [TASK-002.02]
prevc: [E, V]
---

# TASK-002.03 — Roteamento react-router e pagina Home

## [E] Execution — O que executar

### Objetivo
Introduzir roteamento (ADR-002) com 3 rotas e criar a página Home com as 2 opções
de navegação (RF-01).

### Passos
1. `npm install react-router`.
2. `src/main.tsx`: montar `createBrowserRouter` com rotas `/` (Home), `/arvore`
   (conteúdo atual de `App.tsx`) e `/caminho` (placeholder por ora — implementada na
   TASK-002.04).
3. Mover o conteúdo atual de `App.tsx` (busca + árvore) para `src/pages/AncestorTreePage.tsx`.
4. Criar `src/pages/HomePage.tsx`: 2 links/botões — "Árvore de ancestrais" (→
   `/arvore`) e "Caminho de evolução" (→ `/caminho`).
5. `App.tsx` passa a só compor `<RouterProvider>`.
6. Testar manualmente (via `/run`) navegação Home → cada rota e o botão voltar do navegador.

### Arquivos Impactados (estimativa)
- `package.json`, `src/main.tsx` (StrictMode inalterado), `src/App.tsx`, `src/pages/HomePage.tsx`+`.css`, `src/pages/AncestorTreePage.tsx`+`.css`, `src/pages/EvolutionPathPage.tsx` (placeholder), `src/data/dataset.ts` (novo — extrai o carregamento/cast do JSON, antes só em `App.tsx`, agora compartilhado entre páginas), `src/index.css` (`.back-link`)

### Nota de investigação: falso positivo de bug de navegação
Durante o teste manual (Playwright), a sequência arvore→home→caminho pareceu
mostrar o conteúdo da Home mesmo depois da URL já ter mudado para `/caminho`.
Investigado a fundo: **não é bug** — é a diferença normal entre o browser atualizar
`location.href` (que `waitForURL` observa) e o React efetivamente comitar a nova
página no DOM, uma defasagem de ~100ms em dev. Confirmado reescrevendo o teste para
esperar pelo conteúdo real (`waitForSelector` no texto da página de destino) em vez
de só pela URL — nesse caso todas as transições (incluindo revisitar páginas várias
vezes) funcionam corretas e sem erro de console.

## [V] Validation — Critérios de Aceite

- [x] `/` mostra a Home com as 2 opções
- [x] Clicar em "Árvore de ancestrais" leva a `/arvore` e a funcionalidade da Etapa 1 continua funcionando
- [x] `/caminho` existe como rota (mesmo que só com placeholder nesta TASK)
- [x] Botão voltar do navegador funciona entre as páginas (testado manualmente)

### Relatório do QA — 2026-08-17
**Veredito: PASS**

| Critério | Status | Evidência |
|----------|--------|-----------|
| `/` mostra a Home com as 2 opções | Atendido | `src/pages/HomePage.tsx:9-22` renderiza links "Árvore de ancestrais" (`/arvore`) e "Caminho de evolução" (`/caminho`); confirmado via Playwright (goto `/`, `waitForSelector('text=O que você quer fazer?')` — PASS) |
| Clicar em "Árvore de ancestrais" leva a `/arvore` e a funcionalidade da Etapa 1 continua funcionando | Atendido | Playwright: clique no link, `waitForURL('**/arvore')` + `waitForSelector('h1:has-text("Guia de Evolução")')` — PASS; busca de "Agumon" via `DigimonSearch` (`src/components/DigimonSearch.tsx`) e submissão renderizou `.evolution-tree`/`.tree-node` (15 nós encontrados) — a funcionalidade da Etapa 1 não regrediu |
| `/caminho` existe como rota (mesmo que só com placeholder nesta TASK) | Atendido | `src/main.tsx:9` registra `{ path: '/caminho', element: <EvolutionPathPage /> }`; `src/pages/EvolutionPathPage.tsx` renderiza "Em construção."; Playwright confirmou navegação e conteúdo — PASS |
| Botão voltar do navegador funciona entre as páginas | Atendido | Reproduzido de forma independente com Playwright `page.goBack()`/`page.goForward()` em múltiplos ciclos (arvore→home, home→arvore de novo, caminho→home), sempre esperando pelo CONTEÚDO real de destino (não só a URL) — 11/11 passos passaram, 0 erros de console |

**Testes:**
- `npm run build` — PASS (tsc -b + vite build, sem erros)
- `npm run lint` (oxlint) — PASS (0 warnings, 0 errors, 12 files)
- `npm test` (vitest) — PASS (9/9 testes, 1 arquivo)
- Reprodução independente da investigação de "falso positivo" de navegação: instalado `playwright` temporariamente como devDependency via `npm install -D playwright --no-save` (não persistido — `git diff package.json`/`package-lock.json` confirmam apenas a alteração de `react-router` da própria TASK, sem vestígio de playwright), script Node em `nav-test.mjs` dirigiu Chromium através da sequência Home→/arvore (com busca real de Digimon)→Home (via back-link)→/caminho→Home→/arvore (revisita)→goBack→goForward→goBack→/caminho→goBack, esperando sempre por seletores de CONTEÚDO da página de destino (`waitForSelector`), não apenas `waitForURL`. Resultado: 11/11 passos PASS, 0 erros de console capturados. Confirma a conclusão do executor: não há bug real de navegação, apenas a defasagem normal entre URL e commit do React — a navegação é confiável em múltiplas idas e vindas, incluindo revisitas repetidas à Home e ao uso do botão voltar/avançar do navegador.
- Verificado: nenhuma referência residual a `App.css` no código-fonte (`grep` sem resultados) e o arquivo não existe mais; `.back-link` está definido em `src/index.css:65-76` e usado tanto por `AncestorTreePage.tsx` quanto por `EvolutionPathPage.tsx`.

**Gate de performance:** N/A (TASK `dificuldade: medio`, não é refatoração — gate não se aplica)
**Gate de segurança:** N/A (TASK `dificuldade: medio`, não é refatoração — gate não se aplica)
**Warnings:** nenhum

### Veredito do Juiz
<!-- Preenchido pelo subagent Juiz. APPROVED | APPROVED_WITH_SUGGESTIONS | REJECTED -->

### Veredito do Juiz — 2026-08-17
**APPROVED**

✅ **O que está bom:**
- Os 4 critérios de aceite estão atendidos com evidência verificável e reproduzida de forma independente pelo QA (Playwright dirigindo Chromium, não só inspeção estática).
- Aderência exata ao escopo: roteamento com as 3 rotas, Home com as 2 opções e `/caminho` como placeholder — exatamente o pedido na seção [E], sem scope creep (a implementação real de `/caminho` fica na TASK-002.04, como planejado).
- Não-regressão da Etapa 1 comprovada com fluxo real (busca de "Agumon" renderizando 15 nós), não apenas presença de rota.
- Rigor de QA acima do exigido: verificou que o `playwright` não foi persistido em `package.json`/lockfile, confirmou remoção de `App.css` sem referências residuais e o compartilhamento correto de `.back-link`.
- O suposto bug de navegação foi corretamente diagnosticado como falso positivo (defasagem URL↔commit do React) e validado esperando por conteúdo real, não só pela URL.

⚠️ **O que pode melhorar:**
- Nenhuma melhoria material na entrega. Observação de processo (fora do escopo do julgamento): há divergência de metadado entre a TASK (`dificuldade: medio`) e `state/workflow.json` (`difficulty: dificil`); a TASK é a autoridade e justifica os gates de perf/segurança como N/A, mas vale reconciliar os dois.

❌ **O que está errado/faltando:**
- Nada.

**Justificativa:** A entrega cumpre integralmente e com precisão o que a TASK descreve — nem mais, nem menos. O relatório do QA é internamente consistente, alinhado aos critérios de aceite e sustentado por reprodução independente e verificações de higiene (lockfile, arquivos removidos, CSS compartilhado). Os gates de perf/segurança são legitimamente N/A dado o nível médio declarado na própria TASK. Sem erro funcional, sem entrega parcial e sem scope creep, o veredito é APPROVED.
