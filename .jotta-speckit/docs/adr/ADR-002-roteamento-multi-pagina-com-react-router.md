---
id: ADR-002
titulo: "Roteamento multi-pagina com React Router"
status: aceita            # proposta | aceita | substituida | rejeitada
data: 2026-08-17
autor: "JoaoSantos6"
prevc: [P, C]
---

# ADR-002 — Roteamento multi-pagina com React Router

## [P] Planning — Contexto e Opções

### Contexto
Até a SPEC-001, o app é uma única página (`App.tsx` monta busca + árvore
diretamente, sem rotas). A Etapa 2 pede: uma página "home" com duas opções, uma
página com a árvore de ancestrais (já existente) e uma nova página de "caminho de
evolução entre dois Digimon". Isso exige navegação entre pelo menos 3 telas.

### Opções Consideradas
| # | Opção | Prós | Contras |
|---|-------|------|---------|
| 1 | Estado local em `App.tsx` (`useState<'home'\|'tree'\|'path'>`), sem lib de rotas, sem mudar a URL | Zero dependência nova, mudança mínima | Sem URL própria por página (não dá pra compartilhar link direto, nem usar botão voltar do navegador) |
| 2 | `react-router` (`createBrowserRouter`/`<Routes>`), cada tela com sua URL (`/`, `/arvore`, `/caminho`) | Padrão de mercado, URL compartilhável, botão voltar funciona, cresce bem se surgirem mais páginas | Adiciona uma dependência nova ao projeto |
| 3 | Roteamento manual via `window.location`/hash routing sem lib | Zero dependência | Reinventa a roda, mais código para manter, pior DX que uma lib madura |

## [R] Review — Riscos (opcional)
- `react-router` em modo SPA client-side puro (sem SSR) é direto de configurar com
  Vite; risco baixo. Único cuidado: build estático (GitHub Pages/Vercel/Netlify)
  precisa de fallback para `index.html` em rotas profundas — resolver na config de
  deploy quando o hosting for decidido (fora do escopo desta etapa).

## [C] Conclusion — Decisão e Consequências

### Decisão
Opção 2: adotar `react-router` (`createBrowserRouter`) com 3 rotas:
`/` (home), `/arvore` (Etapa 1, árvore de ancestrais) e `/caminho` (Etapa 2, caminho
entre dois Digimon). Justificativa: é o padrão consolidado do ecossistema React, URL
por página é um requisito implícito de qualquer navegação multi-tela decente, e o
projeto já vai crescer para pelo menos 3 telas permanentes.

### Consequências
- **Positivas:** URLs compartilháveis, botão voltar/avançar do navegador funciona,
  estrutura pronta para novas páginas futuras.
- **Negativas:** Nova dependência (`react-router`); build estático precisa de
  fallback de rota configurado no host final (nota para quando decidir hospedagem).
- **Neutras:** `App.tsx` deixa de renderizar a UI diretamente e passa a só compor o
  roteador; a árvore de ancestrais (busca + `EvolutionTree`) migra para um componente
  de página próprio.
