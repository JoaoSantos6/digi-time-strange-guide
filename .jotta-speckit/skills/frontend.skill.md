---
category: frontend
applies_to: "src/components/**, src/App.tsx"
updated_at: 2026-08-17
source: generated
status: approved
---

# Skill: Frontend — Digimon Evolution Guide

## Contexto
SPA React 19 client-side-only (sem SSR, sem backend, sem roteamento até agora — uma
única página em `src/App.tsx`). Dataset estático carregado via import direto do JSON.
Mobile-first, sem dependência de UI kit ou lib de grafos (árvore renderizada em CSS puro).

## Convenções
- **1 componente = 1 responsabilidade, cada um com seu `.css` ao lado** (ex.:
  `DigimonSearch.tsx` + `DigimonSearch.css`, `EvolutionTree.tsx` + `EvolutionTree.css`).
  Sem CSS-in-JS, sem Tailwind — CSS puro importado por componente.
- **Sem prop drilling desnecessário**: estado que pertence a uma feature (ex.: query de
  busca) fica local ao componente; estado compartilhado entre componentes (ex.: árvore
  atual) sobe para o componente pai mais próximo que os une (hoje, `App.tsx`).
- **Dark mode via `prefers-color-scheme`** em `src/index.css` (`:root` + media query),
  sem toggle manual.
- **Sem lib de grafo/canvas** (React Flow, D3) para a árvore — layout em CSS puro
  (flexbox recursivo + `::before`/`::after` para linhas conectoras) para manter o
  bundle pequeno; ver `EvolutionTree.css`. Zoom é via pinch nativo do navegador
  (viewport sem `maximum-scale`); pan é via `overflow-x: auto`.
- **Cuidado com boxes que esticam e centralizam filhos mais largos**: um `display:flex`
  sem largura explícita herda `width: auto` (preenche o container) e `align-items:
  center` então centraliza um filho mais largo, estourando para os DOIS lados —
  metade do overflow fica fora do alcance do scroll (que só anda para a direita a
  partir de 0). Nós de árvore/lista recursivos que podem crescer mais que o pai
  precisam de `width: max-content` (ver `.tree-node` em `EvolutionTree.css`).
- **`<datalist>` nativo para autocomplete** sobre listas de Digimon — sem lib de
  combobox. Lembrar: o datalist filtra pelo valor atual do input, então limpar o
  campo após uma seleção válida para a próxima busca não ficar restrita ao texto
  anterior (ver `DigimonSearch.tsx`).
- **Testar manualmente no navegador (via `/run` + Playwright ad-hoc)** mudanças de
  layout/overflow antes de considerar concluído — bugs de overflow lateral não
  aparecem em `npm test`/lint, só inspecionando `scrollWidth`/screenshots reais.

## Exemplos do Codebase
- `src/components/DigimonSearch.tsx` — form + `<datalist>`, limpa o input no submit.
- `src/components/EvolutionTree.tsx` + `.css` — árvore recursiva em CSS puro.
- `src/index.css` — tema claro/escuro via `prefers-color-scheme`.

## Antipadrões
- Não instalar lib de grafo/roteamento pesada sem necessidade real comprovada.
- Não deixar containers flex/grid sem largura explícita quando o conteúdo pode crescer
  mais que o espaço disponível e for centralizado — verificar overflow nos dois lados.
- Não confiar em "parece funcionar" para layout responsivo — validar via `/run` com
  Playwright (ou equivalente) em pelo menos um viewport mobile antes de fechar a task.
