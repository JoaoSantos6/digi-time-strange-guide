---
id: TASK-002.03
titulo: "Roteamento react-router e pagina Home"
spec: SPEC-002
status: pendente            # pendente | em-andamento | em-validacao | concluida | rejeitada
dificuldade: medio
dependencias: [TASK-002.02]
prevc: [E, V]
---

# TASK-002.03 — Roteamento react-router e pagina Home

## [E] Execution — O que executar

### Objetivo
Introduzir roteamento (ADR-002) com 3 rotas e criar a página Home com as 2 opções
de navegação (RF-01).

### Passos
1. `npm install react-router`.
2. `src/main.tsx`: montar `createBrowserRouter` com rotas `/` (Home), `/arvore`
   (conteúdo atual de `App.tsx`) e `/caminho` (placeholder por ora — implementada na
   TASK-002.04).
3. Mover o conteúdo atual de `App.tsx` (busca + árvore) para `src/pages/AncestorTreePage.tsx`.
4. Criar `src/pages/HomePage.tsx`: 2 links/botões — "Árvore de ancestrais" (→
   `/arvore`) e "Caminho de evolução" (→ `/caminho`).
5. `App.tsx` passa a só compor `<RouterProvider>`.
6. Testar manualmente (via `/run`) navegação Home → cada rota e o botão voltar do navegador.

### Arquivos Impactados (estimativa)
- `package.json`, `src/main.tsx`, `src/App.tsx`, `src/pages/HomePage.tsx`, `src/pages/AncestorTreePage.tsx`

## [V] Validation — Critérios de Aceite

- [ ] `/` mostra a Home com as 2 opções
- [ ] Clicar em "Árvore de ancestrais" leva a `/arvore` e a funcionalidade da Etapa 1 continua funcionando
- [ ] `/caminho` existe como rota (mesmo que só com placeholder nesta TASK)
- [ ] Botão voltar do navegador funciona entre as páginas (testado manualmente)

### Relatório do QA
<!-- Preenchido pelo subagent QA. Veredito: PASS | PASS_WITH_WARNINGS | FAIL -->

### Veredito do Juiz
<!-- Preenchido pelo subagent Juiz. APPROVED | APPROVED_WITH_SUGGESTIONS | REJECTED -->
