---
id: SPEC-002
titulo: "Home, roteamento e caminho de evolucao entre dois Digimon"
prd: PRD-001
status: concluido            # rascunho | aprovado | em-execucao | concluido
data: 2026-08-17
dificuldade: dificil          # facil | medio | dificil
refatoracao: false
prevc: [P, R, E, V, C]
---

# SPEC-002 — Home, roteamento e caminho de evolucao entre dois Digimon

## [P] Planning

### Objetivo Técnico
Implementar PRD-001 (RF-01 a RF-06): página Home, roteamento entre 3 telas, dataset
com pares de fusão corretos (ADR-001), árvore de ancestrais corrigida para fusões, e
nova página de caminho de evolução mínimo entre dois Digimon com desempate e
exibição de fusão via "+".

### Escopo
- **Dentro:**
  - Extensão do scraper para capturar `Jogress Partner #1/#2` e migração do formato
    de `evolvesFrom` para `EvolutionEdge[]` (ADR-001).
  - Migração de `buildEvolutionTree` (Etapa 1) para o novo formato + correção visual
    de fusões na árvore existente.
  - `react-router` com 3 rotas: `/`, `/arvore`, `/caminho` (ADR-002).
  - Página Home com 2 opções de navegação.
  - Página `/caminho`: 2 buscas (Digimon atual / alvo), algoritmo BFS com desempate
    (prioriza não-fusão), renderização do caminho como sequência linear de passos,
    passo de fusão mostrando 2 nós + "+", mensagem+sugestões quando não há caminho.
- **Fora:**
  - Resolver automaticamente como obter o parceiro de fusão.
  - Mostrar múltiplos caminhos mínimos simultaneamente.
  - Requisitos de evolução (nível/stats/itens).
  - Deploy/hospedagem final (fica só a nota da ADR-002 sobre fallback de rota).

### Arquitetura / Design
- **Dataset**: `scripts/scrape-digimons.mjs` estendido para parsear a tabela
  `#evolution-conditions` de cada página: se o `<thead>` contiver `Jogress Partner`,
  extrai os 2 nomes de parceiro (removendo a personalidade entre parênteses) e
  resolve para slugs via nome→slug já coletado na listagem. `evolvesFrom` passa a
  `EvolutionEdge[]`: `{ type: 'single', from: slug } | { type: 'fusion', partners: [slugA, slugB] }`
  (ADR-001). `evolvesTo` continua `string[]`.
- **`buildEvolutionTree.ts`** (Etapa 1): passa a iterar `EvolutionEdge[]` em vez de
  `string[]`; para edges do tipo `fusion`, o nó da árvore ganha um campo opcional
  `fusionPartner?: EvolutionTreeNode` (o outro nó do par, sem sub-árvore própria
  expandida — ele é folha, mostrado só como contexto do passo de fusão) e ambos os
  slugs do par contam como "visitados" no caminho para proteção contra ciclo.
  `EvolutionTree.tsx`/`.css` ganham renderização do par: nó atual + "+" + nó parceiro,
  lado a lado, antes de descer para os pais do par (se o par tiver uma origem comum
  seguinte, isso é raro/pode não existir — cada lado do fusion pode ter sua própria
  ascendência, tratado como duas sub-árvores independentes abaixo do par).
- **`findEvolutionPath.ts`** (nova, Etapa 2): BFS sobre `evolvesTo` a partir do
  Digimon atual até o alvo, retornando a sequência de slugs mínima; para cada aresta
  do caminho, consulta o `EvolutionEdge` correspondente no destino (via `evolvesFrom`
  do próximo nó) para saber se aquele passo é `fusion` (e então qual o parceiro) ou
  `single`. Desempate: entre caminhos de mesmo tamanho, prioriza o que não passa por
  nenhuma aresta `fusion`. Se não houver caminho, retorna `null` e o chamador usa
  `evolvesTo` de primeiro nível do Digimon atual como sugestão.
- **Rotas** (ADR-002): `src/main.tsx` monta `createBrowserRouter` com `/` (Home),
  `/arvore` (página que hoje é `App.tsx`, renomeada/movida), `/caminho` (nova). Busca
  de Digimon (`DigimonSearch`) é reaproveitada nas duas telas.

## [R] Review

### Riscos Técnicos
| Risco | Mitigação |
|-------|-----------|
| Re-scraping (475 páginas) pode divergir de amostras já conhecidas (regressão) | Validar Omnimon/Alphamon/Agumon contra os valores já conferidos manualmente na Etapa 1 antes de aceitar o novo dataset |
| Migração de formato quebra `buildEvolutionTree` sem detectar | Suite de testes existente (6 testes) atualizada junto na mesma TASK, cobrindo o novo shape `EvolutionEdge[]` |
| BFS não considerar corretamente uma aresta de fusão como "1 passo" (contar errado) | Teste dedicado com caso real de fusão (Omnimon) verificando o tamanho do caminho e o par exibido |
| Rotas quebram o fluxo já existente da Etapa 1 (link direto para a raiz) | Página da Etapa 1 migra para `/arvore`; Home em `/` explica onde ir — aceito como mudança de URL da v1 (site ainda não tem usuários externos/links publicados) |

### Dependências
- `react-router` (nova dependência de produção).

## [E] Execution — Plano de Execução

### Divisão em Tarefas
| TASK | Título | Depende de |
|------|--------|------------|
| TASK-002.01 | Scraper: capturar pares de fusão e migrar formato do dataset | — |
| TASK-002.02 | Migrar buildEvolutionTree + árvore da Etapa 1 para exibir fusões | TASK-002.01 |
| TASK-002.03 | Roteamento (react-router) + página Home | TASK-002.02 |
| TASK-002.04 | Algoritmo de caminho mínimo + página de caminho de evolução | TASK-002.03 |

### perf_thresholds
<!-- App client-side estático, sem endpoint HTTP/servidor — não há carga/rps real
     para medir com k6. Thresholds adaptados como proxy: p95_ms mede o tempo de
     computação client-side do BFS (findEvolutionPath) sobre o grafo de 475 nós,
     medido manualmente via console/performance.now() já que não há infra k6 aqui;
     throughput_rps e error_rate_max ficam com o piso trivial de "1 execução local,
     sem chamadas de rede que possam falhar" — o gate roda em modo degradado
     (checklist manual) por não haver k6/endpoint neste projeto. -->
```yaml
perf_thresholds:
  p95_ms: 50             # cálculo do caminho (BFS) no navegador deve ser < 50ms
  throughput_rps: 1      # n/a real (client-side, sem servidor) — piso simbólico
  error_rate_max: 0      # sem chamadas de rede em runtime; 0 erros esperado
```

## [V] Validation
Validação manual via `/run` (Playwright) cobrindo: navegação Home → cada página;
caminho calculado corretamente para pelo menos 1 caso com fusão (chegar em Omnimon
a partir de um Digimon anterior a WarGreymon ou MetalGarurumon) e 1 caso sem fusão;
caso sem caminho possível mostrando mensagem + sugestões; árvore da Etapa 1
reconferida para não regredir. Gate de performance roda em modo checklist manual
(medir tempo do BFS via `performance.now()` para o pior caso, o Digimon com mais
predecessores no grafo).

## [C] Conclusion — 2026-08-17

As 4 TASKs foram concluídas e aprovadas pelo Juiz (todas APPROVED_WITH_SUGGESTIONS,
nenhuma REJECTED). Etapa 2 funcionalmente completa: Home (`/`) direciona para a
árvore de ancestrais (`/arvore`, Etapa 1, agora com fusões corrigidas) e para o
caminho de evolução entre dois Digimon (`/caminho`, nova ferramenta).

**Resultado:**
- Dataset com pares de fusão corretos (`EvolutionEdge[]`, ADR-001) — 17 evoluções de fusão identificadas nos 475 Digimon.
- Árvore de ancestrais (Etapa 1) corrigida: fusões aparecem como par + "+" em vez de alternativas soltas.
- Algoritmo de caminho mínimo (BFS em 2 passadas) com desempate priorizando não-fusão, validado contra caso real (Omnimon) e medido em <1ms (threshold era 50ms).
- Roteamento com `react-router` (ADR-002), 3 páginas, navegação testada incluindo botão voltar/avançar do navegador.

**Aprendizados / decisões não triviais:**
- O grindosaur diferencia fusões via colunas "Jogress Partner #1/#2" na tabela de Evolution Conditions — só visível quando presente, ausente em evoluções normais.
- A tabela "Evolves from" do grindosaur é bidirecional ("evolves from OR devolves back into"), o que causava entradas espúrias (formas futuras/irmãs) para alguns Digimon de fusão — corrigido como efeito colateral da extração de fusão.
- Desempate de caminho mínimo por "menos fusão" exige DP topológica em 2 passadas sobre o DAG de caminhos mínimos — uma escolha greedy nó-a-nó durante o BFS fica presa na primeira aresta que alcança um nó, mesmo que seja fusão, mesmo com uma alternativa sem fusão de mesma distância disponível.
- Nó sintético "+" (reaproveitando o mecanismo de conectores de múltiplos irmãos já testado) resolve um bug real de centralização que a abordagem ingênua "lado a lado" tinha quando os dois lados de uma fusão têm subárvores de larguras muito diferentes.

**Débitos técnicos registrados (não bloqueantes, para iteração futura):**
- `extractFusionPartners` (scraper) só olha a primeira tabela da seção `evolution-conditions`; pode falhar silenciosamente em casos futuros mistos fusão+single.
- Sinal "+" tem `aria-hidden="true"`, perdendo semântica para leitores de tela.
- Sem testes de componente para `EvolutionTree`/`EvolutionPath` (só a lógica de dados tem cobertura automatizada).
- Busca de Digimon continua sem fuzzy matching (herdado da Etapa 1).
