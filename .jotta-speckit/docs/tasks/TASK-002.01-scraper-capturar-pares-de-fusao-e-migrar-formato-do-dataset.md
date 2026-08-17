---
id: TASK-002.01
titulo: "Scraper: capturar pares de fusao e migrar formato do dataset"
spec: SPEC-002
status: pendente            # pendente | em-andamento | em-validacao | concluida | rejeitada
dificuldade: medio
dependencias: []
prevc: [E, V]
---

# TASK-002.01 — Scraper: capturar pares de fusao e migrar formato do dataset

## [E] Execution — O que executar

### Objetivo
Estender `scripts/scrape-digimons.mjs` para capturar pares de fusão (jogress) e
regenerar `src/data/digimons.json` no novo formato `EvolutionEdge[]` (ADR-001).

### Passos
1. Em `extractEvolutionSlugs`/parser de `evolves-from`, também parsear a seção
   `#evolution-conditions`: se o `<thead>` contiver `Jogress Partner`, extrair os 2
   nomes de `<td>` (removendo `(Personalidade)` entre parênteses) daquela linha.
2. Resolver os 2 nomes de parceiro para slugs usando o mapa nome→slug já construído
   a partir da listagem (`extractListing`).
3. Construir `evolvesFrom` como `EvolutionEdge[]`: se a evolução for fusão, um único
   edge `{ type: 'fusion', partners: [slugA, slugB] }`; senão, um edge
   `{ type: 'single', from: slug }` por entrada da tabela `#evolves-from`.
4. Rodar `npm run scrape` de novo contra o site real e sobrescrever `digimons.json`.
5. Validar manualmente pelo menos: Omnimon (deve ter 1 edge fusion com
   `[wargreymon, metalgarurumon]`), Agumon (edges single, sem fusão), e conferir que
   nenhum Digimon perdeu evoluções em relação ao dataset anterior (mesma contagem
   total de relações, só o formato mudou).

### Arquivos Impactados (estimativa)
- `scripts/scrape-digimons.mjs`, `src/data/digimons.json`

**Nota de escopo**: `src/lib/buildEvolutionTree.ts` e `src/App.tsx` deliberadamente
NÃO são tocados nesta TASK — ainda esperam `evolvesFrom: string[]`. Isso significa
que **`npm run build` fica quebrado (erro de tsc) entre esta TASK e a TASK-002.02**,
que migra o consumidor para o novo formato. É um estado intermediário esperado da
divisão em TASKs (TASK-002.02 depende desta), não uma regressão. `npm run lint` e
`npm test` continuam passando normalmente (não dependem do dataset).

## [V] Validation — Critérios de Aceite

- [x] `npm run scrape` gera dataset com `evolvesFrom` no novo formato `EvolutionEdge[]`
- [x] Omnimon tem exatamente 1 edge `fusion` com parceiros `wargreymon` e `metalgarurumon`
- [x] Digimon sem fusão (ex: Agumon, Greymon) têm só edges `single`, uma por entrada da tabela "Evolves from"
- [x] Nenhuma relação de evolução foi perdida em relação ao dataset da Etapa 1 (mesma cobertura, só formato mudou)

**Nota de validação — comparação com dataset anterior (via git):** 475/475 Digimon
mantidos, `evolvesTo` idêntico em contagem (1120=1120). `evolvesFrom` flat passou de
1120 para 1116 entradas — os 4 "removidos" são de exatamente 3 Digimon de fusão
(omnimon, omnimon-zwart, omnimon-alter-s) cujo dataset ANTIGO incluía formas
"de-digivolve-back" (evoluções POSTERIORES, ex: omnimon-x-antibody) como se fossem
ancestrais — artefato da tabela do grindosaur, que lista "evolves from OR devolves
back into" na mesma tabela. Confirmado programaticamente: todos os 4 entries
removidos também aparecem no `evolvesTo` do PRÓPRIO alvo (ex: `omnimon.evolvesTo`
já continha `omnimon-x-antibody`), provando que eram formas futuras, não ancestrais
reais. A detecção de fusão (que substitui `evolvesFrom` pelos 2 parceiros exatos
quando há jogress) corrigiu isso como efeito colateral — nenhuma relação real de
evolução foi perdida, só artefatos espúrios de bidirecionalidade.

### Relatório do QA — 2026-08-17
**Veredito: PASS_WITH_WARNINGS**

| Critério | Status | Evidência |
|----------|--------|-----------|
| `npm run scrape` gera `evolvesFrom` como `EvolutionEdge[]` | Atendido | `src/data/digimons.json` já regenerado; `scripts/scrape-digimons.mjs:94-99` (`buildEvolvesFromEdges`) produz `{type:'single',from}` / `{type:'fusion',partners}` |
| Omnimon tem exatamente 1 edge `fusion` com `wargreymon`+`metalgarurumon` | Atendido | `d.omnimon.evolvesFrom === [{"type":"fusion","partners":["wargreymon","metalgarurumon"]}]` (lido diretamente do JSON) |
| Digimon sem fusão têm só edges `single`, um por linha de "Evolves from" | Atendido | `agumon.evolvesFrom = [{single,koromon}]`; `greymon.evolvesFrom = [{single,agumon},{single,ryudamon},{single,huckmon}]` — 3 edges, batendo com as 3 formas anteriores conhecidas de Greymon |
| Nenhuma relação de evolução perdida vs. Etapa 1 | Atendido | Recomputação independente (script Node ad hoc, não o do executor) contra `git show HEAD:src/data/digimons.json`: 475/475 slugs idênticos; `evolvesTo` idêntico **por Digimon** (não só na soma) — 0 mismatches; `evolvesFrom` flat 1120→1116; os 4 removidos pertencem a 3 dos 17 Digimon de fusão detectados (`omnimon`: `omnimon-x-antibody`, `omnimon-zwart`; `omnimon-alter-s`: `omnimon-alter-b`; `omnimon-zwart`: `omnimon`) e todos os 4 confirmados via `evolvesTo` do próprio alvo removido → eram formas futuras/irmãs (artefato bidirecional da tabela do grindosaur), não ancestrais reais |

**Testes:** `npm run lint` → 0 warnings/errors (oxlint, 8 arquivos). `npm test` → 6/6 passando (vitest). `npm run build` → falha, mas exatamente pelo erro de tipo documentado como escopo intencional (`App.tsx` ainda espera `evolvesFrom: string[]`, incompatível com `EvolutionEdge[]`) — nenhum outro erro presente, confirmando que a quebra é a esperada e não uma regressão adicional.

**Gate de performance:** N/A — TASK-002.01 tem `dificuldade: medio` no front-matter (não `dificil`, apesar da SPEC-002 pai ser difícil), e não é refatoração. Gate não se aplica no nível de TASK.

**Gate de segurança:** N/A — mesmo motivo acima. Revisão rápida do diff do scraper não mostra segredos hardcoded, injeção ou manipulação insegura de dados (regex sobre HTML estático, sem `eval`/execução dinâmica).

**Avaliação de robustez do parser:**
- `extractFusionPartners` (linhas 60-91): se o nome do parceiro não resolver para um slug conhecido, loga aviso (`console.error`) e retorna `null` — degrada graciosamente para tratar como evolução não-fusão (usa `fromSlugs` normal), não quebra o script. Comportamento correto e defensivo.
- `partners.length !== 2` também é tratado como fallback seguro.
- **Warning não bloqueante:** a função pega apenas o **primeiro** `<thead>`/`<tbody>` da seção `#evolution-conditions` inteira (linhas 67, 75) para decidir se há fusão e extrair os parceiros. Se um Digimon futuro tiver múltiplas tabelas de evolução nessa seção (uma por Digimon de origem) e a fusão não estiver na primeira tabela, ou se houver mistura fusão+single em fontes diferentes, a detecção pode falhar silenciosamente. Não é um bug observável nos dados atuais — validado que nenhum dos 17 Digimon de fusão do dataset atual tem esse padrão misto (os `evolvesFrom` antigos de cada um mapeiam 1:1 ou são superset exato dos 2 parceiros) — mas é uma fragilidade estrutural do parser a observar em re-scrapes futuros.

**Avaliação da decisão de descarte de entries não-fusão:** Correta. Para todos os 17 Digimon de fusão, os entries "descartados" (quando existiam) foram comprovadamente artefatos de bidirecionalidade da tabela do grindosaur (formas futuras que também aparecem em `evolvesTo` do próprio alvo removido), não ancestrais reais alternativos. `evolution-conditions` confirma jogress como requisito exclusivo para essas fusões, então substituir por completo por `{type:'fusion',partners:[a,b]}` é a modelagem correta segundo ADR-001, em vez de manter os 2 parceiros como se fossem `single` alternativos (que era o bug da Etapa 1).

**Warnings:**
1. Fragilidade estrutural do parser de fusão (só olha a primeira tabela da seção `evolution-conditions`) — não afeta o dataset atual, mas deve ser revisitado se surgirem casos mistos fusão+single em re-scrapes futuros. Não bloqueante para esta TASK.

### Veredito do Juiz — 2026-08-17
**APPROVED_WITH_SUGGESTIONS**

✅ **O que está bom:**
- Os 4 critérios de aceite foram atendidos e reverificados de forma independente por mim (não confiei no relato): dataset com 475 Digimon, `evolvesFrom` como `EvolutionEdge[]` (17 edges `fusion`, 0 malformados), `omnimon.evolvesFrom = [{fusion, [wargreymon, metalgarurumon]}]` exatamente, `agumon.evolvesFrom = [{single, koromon}]`.
- Aderência de escopo exemplar: o diff toca apenas `scripts/scrape-digimons.mjs` e `src/data/digimons.json` (confirmei que nenhum outro arquivo de código foi alterado); `buildEvolutionTree.ts`/`App.tsx` intocados, exatamente como a nota de escopo prescreve. Sem scope creep.
- A quebra do `npm run build` é a intermediária esperada e documentada (consumidor migra em 002.02), não uma regressão — o QA confirmou que é o único erro de tipo presente.
- Fallback defensivo correto em `extractFusionPartners` (loga e degrada para não-fusão quando parceiro não resolve ou não há exatamente 2), e modelagem fiel ao ADR-001 (fusão substitui edges soltos, corrigindo o artefato bidirecional da Etapa 1).

⚠️ **O que pode melhorar:**
- Fragilidade estrutural apontada pelo QA (concordo e mantenho como sugestão): `extractFusionPartners` inspeciona só o primeiro `<thead>`/`<tbody>` da seção `#evolution-conditions`. Não afeta nenhum dos 17 Digimon de fusão atuais (validado), mas fontes mistas fusão+single em tabelas separadas podem falhar silenciosamente em re-scrapes futuros — vale um comentário no código ou um teste de guarda antes do próximo re-scrape.

❌ **O que está errado/faltando:**
- Nada bloqueante.

**Justificativa:** Entrega precisa e de escopo cirúrgico — todos os critérios verificados de forma independente batem, sem scope creep e com a quebra de build sendo o estado intermediário deliberado, não regressão. O único ponto é a fragilidade não-observável do parser (só a primeira tabela da seção), que não afeta os dados atuais e portanto não justifica REJECTED; fica registrada como sugestão para re-scrapes futuros. Aprovo o avanço para a TASK-002.02.
