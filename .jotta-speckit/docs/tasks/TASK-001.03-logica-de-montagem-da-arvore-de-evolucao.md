---
id: TASK-001.03
titulo: "Logica de montagem da arvore de evolucao"
spec: SPEC-001
status: pendente            # pendente | em-andamento | em-validacao | concluida | rejeitada
dificuldade: medio
dependencias: [TASK-001.02]
prevc: [E, V]
---

# TASK-001.03 — Logica de montagem da arvore de evolucao

## [E] Execution — O que executar

### Objetivo
Implementar função pura que, dado o dataset e um Digimon alvo, monta a árvore com
TODOS os caminhos de evolução possíveis até os Digimons bebê.

### Passos
1. Criar `src/lib/buildEvolutionTree.ts`: recebe `(dataset, targetSlug)`, retorna nó
   raiz `{ slug, name, stage, parents: Node[] }`, onde `parents` é o resultado
   recursivo para cada slug em `evolvesFrom` do nó atual.
2. Proteger contra ciclos (guardar slugs já visitados no caminho atual).
3. Caso o alvo já seja um Digimon bebê, retornar árvore de 1 nó (`parents: []`).
4. Escrever testes unitários (Vitest) cobrindo: árvore de 1 nó, múltiplos pais em um
   nível, múltiplos níveis, id inexistente no dataset, proteção contra ciclo.

### Arquivos Impactados (estimativa)
- `src/lib/buildEvolutionTree.ts`, `src/lib/buildEvolutionTree.test.ts`

## [V] Validation — Critérios de Aceite

- [ ] Testes unitários cobrindo os casos de borda listados passam (`npm test`)
- [ ] Para um Digimon Mega real do dataset, a árvore gerada bate com os dados do
      grindosaur (conferência manual de pelo menos 1 caso)
- [ ] Função não entra em loop infinito mesmo com dataset malformado (ciclo simulado em teste)

### Relatório do QA
<!-- Preenchido pelo subagent QA. Veredito: PASS | PASS_WITH_WARNINGS | FAIL -->

### Veredito do Juiz
<!-- Preenchido pelo subagent Juiz. APPROVED | APPROVED_WITH_SUGGESTIONS | REJECTED -->
