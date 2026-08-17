---
category: lang-typescript
applies_to: "src/**/*.ts, src/**/*.tsx"
updated_at: 2026-08-17
source: generated
status: approved
---

# Skill: TypeScript — Digimon Evolution Guide

## Contexto
Projeto React + TypeScript + Vite, modo bundler (`moduleResolution: "bundler"`),
`verbatimModuleSyntax: true` e `erasableSyntaxOnly: true` (ver `tsconfig.app.json`).

## Convenções
- **Imports de tipo**: usar `import type { X } from '...'` para tudo que é só tipo
  (obrigatório com `verbatimModuleSyntax`). Ex.: `src/lib/buildEvolutionTree.ts`.
- **Sem `enum`**: `erasableSyntaxOnly` proíbe `enum`/`namespace` com valor em runtime;
  usar union types de string (`type Stage = 'Rookie' | 'Champion' | ...`) ou objetos
  `as const` quando precisar de um valor.
- **JSON tipado**: dataset importado via `import digimonsData from './data/digimons.json'`
  (`resolveJsonModule: true`) e convertido para o tipo do domínio com `as DigimonDataset`
  logo na borda (`src/App.tsx`), não espalhar `any`/cast pelo resto do código.
- **Funções puras e tipadas em `src/lib/`**: lógica de domínio (ex.: `buildEvolutionTree`)
  fica separada de componentes React, com tipos exportados (`EvolutionTreeNode`,
  `DigimonDataset`) reutilizados pela UI.
- **`noUnusedLocals`/`noUnusedParameters`** ativos — não deixar imports/variáveis não
  usadas; preferir remover a prefixar com `_`.

## Exemplos do Codebase
- `src/lib/buildEvolutionTree.ts` — função pura tipada, tipos de domínio exportados.
- `src/App.tsx:8` — `const dataset = digimonsData as DigimonDataset` (único cast do app).

## Antipadrões
- Não usar `any` para contornar erro de tipo — ajustar o tipo de domínio em vez disso.
- Não importar tipos sem `import type` (quebra `verbatimModuleSyntax`).
- Não usar `enum` (proibido por `erasableSyntaxOnly`).
