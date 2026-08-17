---
id: TASK-002.04
titulo: "Algoritmo de caminho minimo e pagina de caminho de evolucao"
spec: SPEC-002
status: pendente            # pendente | em-andamento | em-validacao | concluida | rejeitada
dificuldade: medio
dependencias: [TASK-002.03]
prevc: [E, V]
---

# TASK-002.04 — Algoritmo de caminho minimo e pagina de caminho de evolucao

## [E] Execution — O que executar

### Objetivo
Implementar o cálculo do caminho de evolução mais curto entre dois Digimon (RF-03,
RF-04, RF-05) e a página `/caminho` que usa esse cálculo (RF-02).

### Passos
1. `src/lib/findEvolutionPath.ts`: BFS sobre `evolvesTo` a partir do slug atual até
   o slug alvo. Cada nível do BFS expande para os `evolvesTo` do nó corrente; ao
   alcançar o alvo, reconstrói o caminho (lista de slugs). Para cada par
   consecutivo (atual → próximo) do caminho, consulta o `EvolutionEdge` correspondente
   em `evolvesFrom` do próximo Digimon para determinar se aquele passo é `fusion`
   (e qual o parceiro) ou `single`.
2. Desempate: ao expandir o BFS, quando há múltiplos vizinhos que levariam a um
   caminho de mesmo comprimento mínimo até o alvo, priorizar o próximo passo cujo
   edge correspondente seja `single` (não-fusão); só usar um passo `fusion` quando
   não houver alternativa `single` de mesmo comprimento.
3. Se não houver caminho (`evolvesTo` nunca alcança o alvo), retornar `null`; o
   chamador usa `evolvesTo` de primeiro nível do Digimon atual como sugestões (RF-05).
4. Testes unitários: caminho direto sem fusão, caminho com um passo de fusão
   (dataset sintético + validação contra o caso real Omnimon), empate resolvido a
   favor do não-fusão, alvo igual ao atual (caminho de 1 nó), sem caminho possível.
5. `src/pages/EvolutionPathPage.tsx`: duas instâncias de `DigimonSearch` (Digimon
   atual / alvo), botão calcular, renderização do caminho como sequência linear de
   passos (reaproveitar estilo visual de `.tree-node`/`.tree-node__card`), passo de
   fusão mostrando os 2 nós + "+" entre eles, e a rota `/caminho` passa a usar esta
   página em vez do placeholder da TASK-002.03.
6. Medir manualmente (via `/run`, `performance.now()` no console) o tempo do BFS
   para o Digimon com mais predecessores no grafo — deve ficar abaixo de 50ms
   (perf_thresholds da SPEC).
7. Testar manualmente (via `/run`): caso com fusão (chegar em Omnimon), caso sem
   fusão, caso sem caminho possível — em desktop e mobile.

### Arquivos Impactados (estimativa)
- `src/lib/findEvolutionPath.ts`, `src/lib/findEvolutionPath.test.ts`, `src/pages/EvolutionPathPage.tsx`, `src/main.tsx` (rota `/caminho`), estilos

## [V] Validation — Critérios de Aceite

- [ ] Testes unitários (incluindo caso de fusão, empate e sem-caminho) passam
- [ ] Caso real testado manualmente: caminho até Omnimon mostra o passo de fusão com WarGreymon + MetalGarurumon e "+" entre eles
- [ ] Caso sem caminho possível mostra mensagem + sugestões dos `evolvesTo` diretos do Digimon atual
- [ ] BFS mede menos de 50ms para o pior caso testado manualmente (perf_thresholds da SPEC-002)
- [ ] Testado manualmente no navegador (desktop + mobile), sem overflow quebrado

### Relatório do QA
<!-- Preenchido pelo subagent QA. Veredito: PASS | PASS_WITH_WARNINGS | FAIL -->

### Veredito do Juiz
<!-- Preenchido pelo subagent Juiz. APPROVED | APPROVED_WITH_SUGGESTIONS | REJECTED -->
