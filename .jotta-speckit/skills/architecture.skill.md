---
category: architecture
applies_to: "todo o repositório"
updated_at: 2026-08-17
source: generated
status: approved
---

# Skill: Arquitetura — Digimon Evolution Guide

## Contexto
Site estático, mobile+desktop, que mostra a árvore de evoluções possíveis para alcançar
um Digimon alvo em Digimon Story: Time Stranger. Dados de origem: grindosaur.com (linhas
de evolução, requisitos, digimons "bebê" como folhas/raízes da árvore). Sem backend
necessário — dados podem ser coletados uma vez e versionados como JSON estático.

## Convenções
- **Stack**: React + TypeScript + Vite (SPA estática, build para arquivos estáticos,
  deploy trivial em qualquer host estático — Vercel/Netlify/GitHub Pages).
- **Dados**: `src/data/digimons.json` (ou similar) — dataset extraído do grindosaur,
  normalizado como grafo: `{ id, name, stage, evolvesFrom: [ids], evolvesTo: [ids] }`.
  Atualização dos dados é manual/offline (script de scraping separado, não em runtime).
- **Renderização da árvore**: componente client-side dedicado (ex.: React Flow ou D3)
  que, dado um Digimon alvo, percorre `evolvesFrom` recursivamente até não haver mais
  predecessores (Digimon "bebê"/raiz), montando a árvore de baixo pra cima.
- **Responsividade**: mobile-first; árvore deve suportar pan/zoom ou scroll horizontal
  em telas pequenas, já que árvores de evolução podem ser largas.
- **Sem autenticação, sem persistência de usuário, sem chamadas de rede em runtime**
  além do carregamento do dataset estático.
- Nomeação de arquivos e componentes em inglês; textos de UI podem ser PT-BR (definir
  com o usuário se o site será PT-BR ou EN — grindosaur é em inglês).

## Exemplos do Codebase
Repositório ainda vazio — não há exemplos reais ainda. Esta skill será revisada
(`/skills review`) conforme a primeira implementação for feita.

## Antipadrões
- Não fazer scraping do grindosaur em tempo de execução no navegador do usuário
  (CORS, fragilidade, latência) — dataset deve ser pré-processado e versionado.
- Não misturar lógica de montagem da árvore com componentes de apresentação —
  manter a construção do grafo/árvore separada da renderização visual.
- Não introduzir backend/API própria sem necessidade real (dados são estáticos).
