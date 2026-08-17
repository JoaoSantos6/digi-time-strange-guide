---
category: testing
applies_to: "todo o repositório"
updated_at: 2026-08-17
source: generated
status: approved
---

# Skill: Testes — Digimon Evolution Guide

## Contexto
Projeto pessoal/pequeno, frontend-only, cujo maior risco de bug está na lógica de
montagem da árvore de evolução (percorrer o grafo de digimons até as raízes) — não
na UI em si. Estratégia de testes deve ser proporcional a isso.

## Convenções
- **Testes unitários** (Vitest) para a lógica pura de grafo/árvore: dado um dataset
  de digimons e um id alvo, a função que monta a árvore de evoluções deve retornar
  a estrutura correta, incluindo casos com múltiplos caminhos de evolução (a mesma
  evolução pode ter vários digimons anteriores possíveis) e folhas corretas
  (digimons "bebê" sem `evolvesFrom`).
- **Casos de borda a cobrir**: digimon alvo que já é bebê (árvore de 1 nó); digimon
  com múltiplas linhas de evolução convergindo; id inexistente no dataset; ciclos
  no dataset (dado inválido — não deve travar em loop infinito).
- **Testes de UI**: manuais, via `/run` no navegador (desktop e viewport mobile),
  verificando pan/zoom/scroll da árvore e legibilidade em telas pequenas. Sem
  necessidade de testes end-to-end automatizados dado o escopo do projeto.
- Testes rodam via `npm test` / `vitest run`; devem ser rápidos (sem I/O de rede).

## Exemplos do Codebase
Repositório ainda vazio — sem exemplos reais. Revisar após a primeira TASK de
implementação da lógica de árvore.

## Antipadrões
- Não testar detalhes de renderização visual (posição de pixel, cor) via testes
  automatizados — isso é validado manualmente/visualmente.
- Não pular teste da lógica de grafo "porque é simples" — é o núcleo de valor do
  produto e o ponto onde bugs (ex.: árvore incompleta ou incorreta) são mais caros.
