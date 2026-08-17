---
id: SPEC-001
titulo: "Guia de Evolucao Digimon Time Stranger"
prd: PRD-001
status: concluido            # rascunho | aprovado | em-execucao | concluido
data: 2026-08-17
dificuldade: medio          # facil | medio | dificil
refatoracao: false
prevc: [P, R, E, V, C]
---

# SPEC-001 — Guia de Evolucao Digimon Time Stranger

## [P] Planning

### Objetivo Técnico
Construir um site (desktop + mobile) que, dado um Digimon alvo escolhido pelo usuário,
renderiza a árvore completa de todas as possibilidades de evolução (todos os "pais"
possíveis, em todos os níveis) que levam até aquele Digimon, descendo até os Digimons
"bebê" (In-Training, sem `evolvesFrom`). Fonte de dados: grindosaur.com
(Digimon Story: Time Stranger — 475 Digimon).

### Escopo
- **Dentro:**
  - Script de scraping (Node, roda offline/manual) que baixa as páginas de Digimon do
    grindosaur (HTML acessível via `curl` com User-Agent de navegador — confirmado,
    HTTP 200) e extrai `slug`, `name`, `stage` (Generation) e as tabelas
    `#evolves-from` / `#evolves-to`, gerando `src/data/digimons.json`.
  - Algoritmo que, dado um `slug` alvo, monta recursivamente a árvore de ancestrais
    (`evolvesFrom`) até não haver mais predecessores (folha = Digimon bebê), mostrando
    TODOS os caminhos/pais possíveis simultaneamente (não só um caminho principal).
  - UI React + TypeScript + Vite: campo de busca/seleção do Digimon alvo (nomes em
    inglês) + interface em PT-BR, renderização da árvore (pan/zoom/scroll), responsiva
    mobile-first.
  - Testes unitários (Vitest) da lógica de montagem da árvore.
- **Fora (v1):**
  - Requisitos de evolução (nível, stats, itens, personalidade) — não exibidos nesta
    versão, só a estrutura de quem evolui para quem.
  - Conta de usuário, favoritos, persistência de estado do usuário.
  - Atualização automática/periódica do dataset — scraping é manual, rodado sob demanda.
  - Hospedagem definitiva (decidir depois; build gera site estático que roda em
    qualquer host estático).

### Arquitetura / Design
- **Dataset**: `scripts/scrape-digimons.mjs` (Node, sem dependências externas pesadas —
  `fetch` nativo + parsing com regex/cheerio) baixa a lista de todos os Digimon em
  `/en/games/digimon-story-time-stranger/digimon`, depois cada página individual
  `/digimon/<slug>`, extrai as tabelas das seções `#evolves-from` e `#evolves-to`
  (cada linha tem link `href=".../digimon/<slug>"`, nome e `Generation`/stage).
  Resultado normalizado como grafo em `src/data/digimons.json`:
  `{ [slug]: { name, stage, evolvesFrom: string[], evolvesTo: string[] } }`.
- **Lógica de árvore**: `src/lib/buildEvolutionTree.ts` — função pura que recebe o
  dataset + slug alvo e retorna uma estrutura de árvore (nó = Digimon, filhos = todos
  os `evolvesFrom` daquele nó, recursivamente), com proteção contra ciclos (dataset
  não deveria ter, mas a função não pode travar se houver).
- **UI**: `src/App.tsx` com um seletor/busca de Digimon (dataset já carregado
  estaticamente) e um componente de árvore (avaliar React Flow para pan/zoom) que
  renderiza a estrutura de baixo pra cima, com o alvo no topo conforme pedido pelo
  usuário.
- Ver [[architecture]] (`.jotta-speckit/skills/architecture.skill.md`) para convenções
  gerais de stack.

## [R] Review

### Riscos Técnicos
| Risco | Mitigação |
|-------|-----------|
| grindosaur pode bloquear scraping em escala (rate limit/ban de IP) ao baixar 475 páginas | Scraper com delay entre requests e User-Agent de navegador; rodar uma única vez, não em runtime |
| Estrutura HTML do grindosaur mudar e quebrar o parser | Parser isolado em módulo próprio; dataset gerado fica versionado no repo, não depende de scraping ao vivo para o site funcionar |
| Árvore muito larga/profunda (Digimon com muitos "pais" em vários níveis) prejudicar UX mobile | Suporte a pan/zoom/scroll horizontal; testar com casos reais (ex: Mega com múltiplas linhas convergentes) |

### Dependências
- Nenhuma dependência externa de outro time/serviço — projeto standalone.

## [E] Execution — Plano de Execução

### Divisão em Tarefas
| TASK | Título | Depende de |
|------|--------|------------|
| TASK-001.01 | Scaffold do projeto (Vite + React + TS) | — |
| TASK-001.02 | Script de scraping do grindosaur + geração de digimons.json | TASK-001.01 |
| TASK-001.03 | Lógica de montagem da árvore de evolução (buildEvolutionTree + testes) | TASK-001.02 |
| TASK-001.04 | UI: seleção de Digimon + renderização da árvore (responsiva) | TASK-001.03 |

### perf_thresholds
<!-- OBRIGATÓRIO para SPECs de nível difícil ou refatoração.
     O hook on-perf-gate lê este bloco. Sem ele, o gate falha por erro de template. -->
```yaml
perf_thresholds:
  p95_ms: null          # ex.: 300
  throughput_rps: null  # ex.: 100
  error_rate_max: null  # ex.: 0.01
```

## [V] Validation (opcional)
<!-- Estratégia de validação global do SPEC -->

## [C] Conclusion — 2026-08-17

As 4 TASKs foram concluídas e aprovadas pelo Juiz (todas APPROVED_WITH_SUGGESTIONS,
nenhuma REJECTED). Produto funcionalmente completo para v1: usuário busca um Digimon
(nome em inglês, interface PT-BR) e vê a árvore completa de evoluções anteriores
possíveis até os Digimons bebê, com todos os "pais" convergentes exibidos
simultaneamente, responsivo em desktop e mobile.

**Resultado:**
- Dataset real de 475 Digimon extraído do grindosaur (`scripts/scrape-digimons.mjs` → `src/data/digimons.json`), regenerável sob demanda via `npm run scrape`.
- Lógica de árvore (`src/lib/buildEvolutionTree.ts`) coberta por 6 testes unitários, validada contra caso real (Alphamon, 3 pais, 80 nós).
- UI (`DigimonSearch` + `EvolutionTree`) com CSS puro (sem lib de grafos), testada manualmente em navegador real (desktop + mobile) via Playwright, sem overflow quebrado.

**Aprendizados / decisões não triviais:**
- O grindosaur bloqueia o WebFetch do ambiente de chat (403), mas responde normalmente a `curl`/`fetch` com User-Agent de navegador — scraping via script Node funciona sem problema.
- Vite 8 (bundler rolldown) e oxlint mais recentes exigem Node ≥22.12.0; o ambiente tinha 22.11.0. Resolvido fixando `vite@^6` e `oxlint@1.15.0` (estáveis, sem dependência de binário nativo) em vez de exigir upgrade do Node do usuário.
- Proteção contra ciclos na árvore é por-caminho (não visited-global), pois o mesmo Digimon pode legitimamente aparecer em ramos irmãos diferentes.

**Débitos técnicos registrados (não bloqueantes, para iteração futura):**
- Sem zoom discoverable em desktop (só scroll horizontal) e sem minimapa para árvores muito grandes.
- Busca depende de match exato via `<datalist>` nativo, sem busca fuzzy.
- Requisitos de evolução (nível/stats/itens) ficaram fora do escopo da v1, conforme decidido na fase de planejamento.
