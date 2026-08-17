---
id: ADR-001
titulo: "Modelo de dados para evolucoes de fusao (jogress)"
status: aceita            # proposta | aceita | substituida | rejeitada
data: 2026-08-17
autor: "JoaoSantos6"
prevc: [P, C]
---

# ADR-001 — Modelo de dados para evolucoes de fusao (jogress)

## [P] Planning — Contexto e Opções

### Contexto
`src/data/digimons.json` (gerado por `scripts/scrape-digimons.mjs` na SPEC-001)
representa `evolvesFrom`/`evolvesTo` como listas planas de slugs — uma relação "OR"
implícita (qualquer um dos itens listados basta). Isso é correto para evoluções
normais, mas incorreto para evoluções de FUSÃO (jogress), onde DOIS Digimon
específicos precisam se combinar simultaneamente (ex: WarGreymon + MetalGarurumon
→ Omnimon). Hoje `omnimon.evolvesFrom = [wargreymon, metalgarurumon, ...]` sugere
(errado) que qualquer um dos dois sozinho vira Omnimon.

Investigação confirmou que o grindosaur expõe essa distinção: a seção
"Evolution Conditions" de cada página tem colunas genéricas de stats (Agent Rank, HP)
para evoluções normais, mas colunas `Jogress Partner #1`/`#2` com os nomes exatos
dos parceiros quando a evolução é uma fusão. Isso precisa ser capturado pelo scraper
e refletido no formato do dataset para viabilizar: (a) a Etapa 2 (caminho de evolução
com "+" entre parceiros de fusão) e (b) a correção retroativa da árvore da Etapa 1.

### Opções Consideradas
| # | Opção | Prós | Contras |
|---|-------|------|---------|
| 1 | Manter `evolvesFrom: string[]` plano, adicionar `fusionPairs: [string, string][]` separado no nível do Digimon alvo, listando pares que são fusão | Mudança aditiva, não quebra o formato existente; fácil de filtrar "isso é fusão?" checando se o par aparece em `fusionPairs` | Duas fontes de verdade para a mesma aresta (o par também está implícito em `evolvesFrom`); precisa lembrar de manter sincronizado |
| 2 | Substituir `evolvesFrom: string[]` por `evolvesFrom: EvolutionEdge[]`, onde cada edge é `{ type: 'single', from: string }` ou `{ type: 'fusion', partners: [string, string] }` | Uma única fonte de verdade, modelo explícito e exaustivo (todo caminho de chegada é uma edge tipada); mais fácil de raciocinar em BFS/render | Muda o formato usado pela Etapa 1 (`buildEvolutionTree`), exige atualizar o consumidor existente |
| 3 | Guardar apenas os pares de fusão como Digimon "virtuais" combinados (ex: criar um nó sintético `wargreymon+metalgarurumon`) | Reaproveita a estrutura de grafo simples existente (grafo continua sendo nó→nó) | Explode a quantidade de nós artificiais, complica nomes/exibição, não é como o usuário pensa no domínio (fusão não é "mais um Digimon") |

## [R] Review — Riscos (opcional)
- Migrar `buildEvolutionTree` (Etapa 1) para o novo formato de edge é trabalho extra
  nesta mesma leva — mitigado por já estar decidido (resposta do usuário no grilling)
  que a Etapa 1 será corrigida junto.
- Re-scraping das 475 páginas novamente tem custo de tempo (~5-10min) — aceitável,
  script já existe e só precisa de uma extensão no parser.

## [C] Conclusion — Decisão e Consequências

### Decisão
Opção 2: `evolvesFrom` passa a ser `EvolutionEdge[]`, com dois variants:
`{ type: 'single', from: string }` (evolução normal) e
`{ type: 'fusion', partners: [string, string] }` (jogress, dois parceiros
obrigatórios). Fonte única de verdade, sem duplicação com um campo paralelo.
`evolvesTo` continua uma lista simples de slugs (não precisa saber COMO vai evoluir,
só que pode).

### Consequências
- **Positivas:** Um único formato exaustivo para tanto a árvore de ancestrais (Etapa 1)
  quanto o caminho de evolução (Etapa 2); fusões nunca mais aparecem como "OR" falso.
- **Negativas:** Quebra de formato exige atualizar `buildEvolutionTree.ts` e seus
  testes (TASK dedicada); scraper precisa ser estendido e re-executado.
- **Neutras:** `evolvesTo` não muda de formato (mantido como `string[]`), já que a
  direção "posso virar quem" não precisa da granularidade de "com quem".
