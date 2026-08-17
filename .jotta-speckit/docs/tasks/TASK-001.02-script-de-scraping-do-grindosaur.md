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

- [x] `npm run scrape` gera `src/data/digimons.json` com todos os Digimon do grindosaur
- [x] Para uma amostra conhecida (ex: Agumon), `evolvesFrom` = [koromon] e `evolvesTo`
      contém os Digimon corretos (conferido manualmente contra a página real)
- [x] Digimons "bebê" (In-Training) aparecem no dataset com `evolvesFrom` vazio
- [x] Script não trava/falha se uma página individual der erro (loga e continua)

### Relatório do QA — 2026-08-17
**Veredito: PASS**

| Critério | Status | Evidência |
|----------|--------|-----------|
| `npm run scrape` gera dataset completo | Atendido | 475 chaves em `src/data/digimons.json`; `npm run scrape` definido em `package.json`. |
| Amostra Agumon correta | Atendido | `evolvesFrom=[koromon]`, `evolvesTo` com 6 evoluções corretas. Conferido também caso central para o produto (Mega com múltiplos pais): `alphamon: evolvesFrom=[grademon, dorugreymon]`, `apollomon: evolvesFrom=[volcanomon, flaremon]` — 121 Megas têm múltiplas origens. |
| Bebês com `evolvesFrom` vazio | Atendido | 7 Digimon In-Training I sem `evolvesFrom` (kuramon, choromon, dodomon, pabumon, punimon, botamon, poyomon). |
| Resiliência a falha por página | Atendido | Verificado com teste forçado (fetch simulado com erro): script loga a falha, segue para os próximos slugs e insere o Digimon com arrays vazios em vez de abortar. |

**Integridade adicional:** 0 referências quebradas no grafo (todo slug citado existe como chave própria).
**Testes/lint/build:** `npm run lint` 0 erros; `npm run build` ok.
**Gates de performance/segurança:** N/A (nível médio, não é refatoração; script roda offline).

**Warnings (não bloqueantes):**
- Falha na página de listagem (`/digimon`) abortaria o script inteiro (sem try/catch ali) — aceitável, pois sem a listagem não há o que processar.
- Parser depende de regex fixa no HTML do grindosaur; mudanças de marcação no site quebrarão o parsing silenciosamente na próxima execução. Não há fixtures HTML versionadas como teste de regressão.

### Veredito do Juiz — 2026-08-17
**APPROVED_WITH_SUGGESTIONS**

✅ **O que está bom:**
- Os 4 critérios de aceite têm evidência direta e conferível: 475 chaves no dataset, `npm run scrape` no `package.json`, amostra Agumon (`evolvesFrom=[koromon]` + 6 evoluções) e 7 In-Training I com `evolvesFrom` vazio.
- Resiliência a falha por página validada com teste forçado (loga e continua, não aborta) — exatamente o comportamento pedido no critério.
- Escopo aderente: entregou os 4 arquivos previstos (script, JSON, `package.json`, README), sem scope creep. O caso "Mega com múltiplos pais" (121 Megas) foi validado além do mínimo, mas é reforço de robustez do próprio critério, não código extra.
- Integridade do grafo verificada (0 referências quebradas), lint e build limpos.

⚠️ **O que pode melhorar:**
- Parser depende de regex fixa no HTML do grindosaur; mudança de marcação quebraria o parsing silenciosamente. Considerar fixtures HTML versionadas como teste de regressão em TASK futura de manutenção.
- Página de listagem (`/digimon`) sem try/catch abortaria o script inteiro. Aceitável (sem listagem não há processamento), mas uma mensagem de erro explícita ali melhoraria a diagnosticabilidade.

❌ **O que está errado/faltando:**
- Nada bloqueante.

**Justificativa:** Todos os critérios de aceite da fase V estão atendidos com evidência objetiva e o veredito PASS do QA é consistente com o dataset e os comportamentos reportados. A entrega é aderente ao escopo, sem excessos nem lacunas funcionais. As fragilidades apontadas (parsing por regex sem fixtures, ausência de guarda na listagem) são riscos de manutenção futura, não defeitos da entrega atual — por isso aprovo com sugestões em vez de bloquear.
