---
id: TASK-001.04
titulo: "UI de selecao e renderizacao da arvore"
spec: SPEC-001
status: pendente            # pendente | em-andamento | em-validacao | concluida | rejeitada
dificuldade: medio
dependencias: [TASK-001.03]
prevc: [E, V]
---

# TASK-001.04 — UI de selecao e renderizacao da arvore

## [E] Execution — O que executar

### Objetivo
Entregar a UI final: usuário escolhe/busca um Digimon (interface PT-BR, nomes em
inglês) e vê a árvore de evolução renderizada, responsiva em desktop e mobile.

### Passos
1. Componente de busca/seleção do Digimon alvo (autocomplete simples sobre o dataset).
2. Componente de árvore que consome `buildEvolutionTree` e renderiza visualmente
   (avaliar React Flow para layout automático + pan/zoom; alvo no topo, bebês nas folhas).
3. Suporte a pan/zoom/scroll horizontal em telas pequenas.
4. Estilização mobile-first (CSS responsivo ou lib leve).
5. Testar manualmente via `/run`: fluxo completo (buscar Digimon → ver árvore) em
   viewport desktop e mobile.

### Arquivos Impactados (estimativa)
- `src/components/DigimonSearch.tsx`, `src/components/EvolutionTree.tsx`, `src/App.tsx`, estilos

## [V] Validation — Critérios de Aceite

- [ ] Buscar um Digimon e ver a árvore completa até os bebês, sem dados faltando
- [ ] Digimon com múltiplos "pais" em um nível mostra todos simultaneamente
- [ ] Funciona sem overflow quebrado em viewport mobile (testado manualmente)
- [ ] Testado manualmente no navegador (golden path + Digimon com árvore grande)

### Relatório do QA
<!-- Preenchido pelo subagent QA. Veredito: PASS | PASS_WITH_WARNINGS | FAIL -->

### Veredito do Juiz
<!-- Preenchido pelo subagent Juiz. APPROVED | APPROVED_WITH_SUGGESTIONS | REJECTED -->
