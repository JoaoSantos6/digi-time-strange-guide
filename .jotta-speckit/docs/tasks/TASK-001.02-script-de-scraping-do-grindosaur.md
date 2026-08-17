---
id: TASK-001.02
titulo: "Script de scraping do grindosaur"
spec: SPEC-001
status: pendente            # pendente | em-andamento | em-validacao | concluida | rejeitada
dificuldade: medio
dependencias: [TASK-001.01]
prevc: [E, V]
---

# TASK-001.02 — Script de scraping do grindosaur

## [E] Execution — O que executar

### Objetivo
Gerar `src/data/digimons.json` com todos os Digimon de Time Stranger e suas relações
de evolução, via script Node executado manualmente (não em runtime).

### Passos
1. Criar `scripts/scrape-digimons.mjs` (Node, `fetch` nativo, User-Agent de navegador
   — confirmado HTTP 200 direto, sem bloqueio).
2. Buscar `/en/games/digimon-story-time-stranger/digimon` e extrair a lista de todos
   os slugs/nomes de Digimon (475 entradas).
3. Para cada slug, buscar `/digimon/<slug>` e parsear as seções `#evolves-from` e
   `#evolves-to` (tabelas com `<a href=".../digimon/<slug>">Nome</a>` + coluna
   `Generation`), com delay entre requests para não sobrecarregar o site.
4. Normalizar em grafo: `{ [slug]: { name, stage, evolvesFrom: string[], evolvesTo: string[] } }`
   e salvar em `src/data/digimons.json`.
5. Adicionar `npm run scrape` no `package.json` para rodar o script sob demanda.
6. Documentar no README como/quando rodar o scraper (dataset não se auto-atualiza).

### Arquivos Impactados (estimativa)
- `scripts/scrape-digimons.mjs`, `src/data/digimons.json`, `package.json`, `README.md`

## [V] Validation — Critérios de Aceite

- [ ] `npm run scrape` gera `src/data/digimons.json` com todos os Digimon do grindosaur
- [ ] Para uma amostra conhecida (ex: Agumon), `evolvesFrom` = [koromon] e `evolvesTo`
      contém os Digimon corretos (conferido manualmente contra a página real)
- [ ] Digimons "bebê" (In-Training) aparecem no dataset com `evolvesFrom` vazio
- [ ] Script não trava/falha se uma página individual der erro (loga e continua)

### Relatório do QA
<!-- Preenchido pelo subagent QA. Veredito: PASS | PASS_WITH_WARNINGS | FAIL -->

### Veredito do Juiz
<!-- Preenchido pelo subagent Juiz. APPROVED | APPROVED_WITH_SUGGESTIONS | REJECTED -->
