---
id: TASK-002.02
titulo: "Migrar buildEvolutionTree e arvore para exibir fusoes"
spec: SPEC-002
status: pendente            # pendente | em-andamento | em-validacao | concluida | rejeitada
dificuldade: dificil
dependencias: [TASK-002.01]
prevc: [E, V]
---

# TASK-002.02 — Migrar buildEvolutionTree e arvore para exibir fusoes

## [E] Execution — O que executar

### Objetivo
Migrar `buildEvolutionTree` para o novo formato `EvolutionEdge[]` e corrigir a
árvore da Etapa 1 para mostrar pares de fusão como 2 nós + "+" (RF-06).

### Passos
1. Atualizar `DigimonRecord`/`EvolutionEdge` em `buildEvolutionTree.ts` para o
   formato do ADR-001 (`{ type: 'single', from } | { type: 'fusion', partners }`).
2. `EvolutionTreeNode` ganha campo opcional `fusionPartner?: EvolutionTreeNode`
   (presente quando o passo até este nó foi uma fusão); ambos os slugs do par
   entram no `Set` de proteção contra ciclo do caminho atual.
3. Atualizar a recursão: para cada edge em `evolvesFrom`, se `single`, comportamento
   igual ao atual; se `fusion`, construir DOIS nós (um por parceiro, cada um com sua
   própria sub-árvore de ancestrais) e associá-los via `fusionPartner` no nó pai.
4. Atualizar os 6 testes existentes para o novo formato de dataset de teste; adicionar
   teste cobrindo um passo de fusão (par com `fusionPartner` presente e ambos os
   parceiros com sub-árvore própria).
5. `EvolutionTree.tsx`/`.css`: renderizar `node` + sinal "+" + `node.fusionPartner`
   lado a lado quando presente, antes da linha conectora para os pais de cada um.
6. Validar manualmente (via `/run`) a árvore de Omnimon: deve mostrar WarGreymon +
   MetalGarurumon lado a lado com "+", cada um com sua própria ascendência abaixo.

### Arquivos Impactados (estimativa)
- `src/lib/buildEvolutionTree.ts`, `src/lib/buildEvolutionTree.test.ts`, `src/components/EvolutionTree.tsx`, `src/components/EvolutionTree.css`

## [V] Validation — Critérios de Aceite

- [ ] Testes unitários (incluindo o novo caso de fusão) passam (`npm test`)
- [ ] Árvore de Omnimon mostra WarGreymon + MetalGarurumon com "+" entre eles, cada um com ascendência própria abaixo
- [ ] Árvore de um Digimon sem fusão (ex: Alphamon, Agumon) continua idêntica visualmente ao comportamento da Etapa 1
- [ ] Testado manualmente no navegador (desktop + mobile), sem overflow quebrado

### Relatório do QA
<!-- Preenchido pelo subagent QA. Veredito: PASS | PASS_WITH_WARNINGS | FAIL -->

### Veredito do Juiz
<!-- Preenchido pelo subagent Juiz. APPROVED | APPROVED_WITH_SUGGESTIONS | REJECTED -->
