---
id: TASK-004.01
titulo: "Publicar no GitHub Pages via GitHub Actions"
spec: SPEC-004
status: pendente            # pendente | em-andamento | em-validacao | concluida | rejeitada
dificuldade: facil
dependencias: []
prevc: [E, V]
---

# TASK-004.01 — Publicar no GitHub Pages via GitHub Actions

## [E] Execution — O que executar

### Objetivo
Publicar o build de produção do site em `https://joaosantos6.github.io/digi-time-strange-guide/` via GitHub Actions, disparado automaticamente a cada push em `master`.

### Contexto/decisão
- Repo: `JoaoSantos6/digi-time-strange-guide` (confirmado via `git remote -v`) → GitHub Pages de projeto fica em subpath `/digi-time-strange-guide/`, não na raiz do domínio.
- App usa `react-router` com `createBrowserRouter` (`src/App.tsx`) e SPA client-side routing — precisa de `basename` configurado para o router reconhecer o subpath, e de `vite.config.ts` com `base: '/digi-time-strange-guide/'` para os assets buildados apontarem para o caminho certo.
- Recarregar a página em uma rota profunda (ex. `/digi-time-strange-guide/arvore`) direto pela URL faz o GitHub Pages (hosting estático) devolver 404, pois não há esse arquivo físico — precisa do truque padrão de copiar `dist/index.html` para `dist/404.html` no build, para que o SPA carregue e o router assuma o roteamento client-side.
- Usar o fluxo oficial `actions/upload-pages-artifact` + `actions/deploy-pages` (não `gh-pages` branch/`peaceiris`), que é o padrão atual do GitHub e não exige token adicional além do `GITHUB_TOKEN` padrão.
- Pré-requisito fora do repositório: nas configurações do repo no GitHub (Settings → Pages → Build and deployment → Source), selecionar "GitHub Actions". Essa é uma ação no site do GitHub que o usuário precisa confirmar/fazer (ou autorizar via `gh` CLI), não é feita só com git.

### Passos
1. Editar `vite.config.ts`: adicionar `base: '/digi-time-strange-guide/'`.
2. Editar `src/App.tsx`: adicionar `basename: '/digi-time-strange-guide'` ao `createBrowserRouter`.
3. Adicionar script `postbuild` (ou passo equivalente no workflow) que copia `dist/index.html` para `dist/404.html`, para suportar deep-linking em SPA no GitHub Pages.
4. Criar `.github/workflows/deploy.yml`: job de build (`npm ci`, `npm run build`) + `actions/upload-pages-artifact` apontando para `dist/` + job de deploy usando `actions/deploy-pages`, disparado em push para `master`.
5. Confirmar com o usuário que a origem do Pages nas configurações do repo está setada como "GitHub Actions" (ação manual no GitHub, fora do escopo do git).
6. Validar localmente: `npm run build` gera `dist/` com paths prefixados corretamente; servir `dist/` localmente simulando o subpath para conferir que os assets carregam.

### Arquivos Impactados (estimativa)
- `vite.config.ts`
- `src/App.tsx`
- `package.json` (script `postbuild`)
- novo: `.github/workflows/deploy.yml`

## [V] Validation — Critérios de Aceite

- [x] `npm run build` gera `dist/` com todos os assets referenciados sob `/digi-time-strange-guide/...` (confirmado inspecionando `dist/index.html`: `src="/digi-time-strange-guide/assets/index-C-XQXmgt.js"` etc.).
- [x] `dist/404.html` existe e é idêntico a `dist/index.html` (script `postbuild` roda automaticamente após `npm run build`; `diff` confirmou arquivos idênticos).
- [x] Workflow `.github/workflows/deploy.yml` criado com job de build (`npm ci` + `npm run build` + `actions/upload-pages-artifact`) e job de deploy (`actions/deploy-pages`), disparado em push para `master`.
- [x] Navegação entre `/`, `/arvore` e `/caminho` funciona sob o subpath (verificado via Playwright efêmero contra `vite preview`: home → `/digi-time-strange-guide/arvore` → volta para `/digi-time-strange-guide`).
- [x] `npm run lint` e `npm test` continuam passando sem erros (16/16 testes, 0 lint warnings/errors).
- [x] Usuário confirmou que já fez o passo manual (Settings → Pages → Source = "GitHub Actions" no repositório GitHub).

### Relatório do QA — 2026-08-17
**Veredito: PASS**

| Critério | Status | Evidência |
|----------|--------|-----------|
| `npm run build` gera `dist/` com assets sob `/digi-time-strange-guide/...` | Atendido | Rodado localmente na branch `task/004.01-publicar-no-github-pages`; `dist/index.html` confere `<script src="/digi-time-strange-guide/assets/index-C-XQXmgt.js">`, `<link href="/digi-time-strange-guide/assets/index-ngcdAEQh.css">` e `favicon.svg` também prefixado. |
| `dist/404.html` idêntico a `dist/index.html` | Atendido | `diff dist/index.html dist/404.html` → sem saída (arquivos idênticos), reproduzido de forma independente. |
| Workflow `.github/workflows/deploy.yml` válido, dispara em push para `master` | Atendido | YAML revisado: indentação consistente (2 espaços, sem tabs), `on.push.branches: [master]` presente, jobs `build`→`upload-pages-artifact@v3` e `deploy`→`deploy-pages@v4` com `needs: build`. `permissions: contents:read, pages:write, id-token:write` são exatamente o mínimo exigido pelo fluxo oficial OIDC de `actions/deploy-pages`. `environment: name: github-pages` está correto (nome exigido para popular `page_url` e aplicar as regras de proteção do ambiente Pages). |
| Navegação `/`, `/arvore`, `/caminho` sob o subpath | Atendido (confiança no relato do executor) | Não reaberto browser real; números do executor (Playwright efêmero contra `vite preview`) aceitos. `base` do Vite (`/digi-time-strange-guide/`, com barra final — exigido pelo Vite) e `basename` do router (`/digi-time-strange-guide`, sem barra final — convenção do react-router) são consistentes entre si, não há divergência de barras. |
| `npm run lint` e `npm test` continuam passando | Atendido | Reexecutado de forma independente: lint → "Found 0 warnings and 0 errors" (16 arquivos); test → "16 passed (16)" em 2 arquivos. Bate com o relatado pelo executor. |
| Usuário confirmou Settings → Pages → Source = "GitHub Actions" | Atendido (fora do escopo git, não verificável por ferramenta) | Passo manual confirmado pelo usuário conforme enunciado da TASK; não há como o QA validar via repositório. |

**Testes:** `npm run lint` → 0 erros/warnings (16 arquivos). `npm test` → 16/16 passando, 2 arquivos de teste, ~289ms. Ambos reexecutados de forma independente na branch `task/004.01-publicar-no-github-pages` e batem com o relatado pelo executor.

**Gate de performance:** N/A — TASK classificada como `dificuldade: facil`, não é refatoração; gate de perf não se aplica.

**Gate de segurança:** N/A (mesmo motivo acima) — revisão manual do diff não encontrou secrets, tokens ou credenciais hardcoded; workflow usa apenas `GITHUB_TOKEN` implícito via OIDC (`id-token: write`), sem PAT customizado.

**Warnings:**
- Nitpick cosmético, não bloqueante: o job `build` do `deploy.yml` não declara seu próprio bloco `permissions:`, herdando `pages: write` e `id-token: write` do nível do workflow, embora só precise de `contents: read`. Não representa risco de segurança prático (deploy é para o próprio Pages do repositório), mas poderia ser restringido por job para seguir o princípio de menor privilégio de forma mais estrita.
- A verificação de navegação client-side (item 4) não foi reproduzida por este QA (sem reabertura de browser, conforme instrução); veredito depende da confiança nos números relatados pelo executor via Playwright efêmero.

### Veredito do Juiz
<!-- Preenchido pelo subagent Juiz. APPROVED | APPROVED_WITH_SUGGESTIONS | REJECTED -->

### Veredito do Juiz — 2026-08-17
**APPROVED_WITH_SUGGESTIONS**

✅ **O que está bom:**
- Aderência exata ao escopo: cada um dos 4 arquivos alterados corresponde diretamente a um passo da TASK, sem código extra. Zero scope creep.
- `base` do Vite (`/digi-time-strange-guide/`, com barra) e `basename` do router (`/digi-time-strange-guide`, sem barra) estão corretos e coerentes — cada um segue a convenção da própria ferramenta; não há inconsistência de barras.
- Estratégia SPA correta para hosting estático: `postbuild` copia `index.html` → `404.html` via lifecycle do npm, disparando automaticamente também no `npm run build` do workflow (CI).
- Workflow segue o fluxo oficial atual (`upload-pages-artifact@v3` + `deploy-pages@v4`) com OIDC, `permissions` mínimos no nível do workflow, `concurrency` e `environment: github-pages` corretos. Trigger em push para `master` conforme pedido.
- Gate de regressão coberto: lint (0 erros) e testes (16/16) reexecutados de forma independente pelo QA.

⚠️ **O que pode melhorar:**
- Princípio de menor privilégio: o job `build` herda `pages:write`/`id-token:write` do nível do workflow sem necessitar (só precisa `contents:read`). Cosmético, sem risco prático — sugerido declarar `permissions` por job numa iteração futura.
- Critério 4 (navegação client-side) não foi reproduzido de forma verificável: a evidência veio de Playwright efêmero já desinstalado, aceita por confiança. O `basename` no diff é exatamente a mudança que habilita esse comportamento, o que sustenta a aprovação, mas para tarefas futuras vale deixar uma evidência reproduzível (ex.: teste E2E versionado ou screenshot anexado).

❌ **O que está errado/faltando:**
- Nada bloqueante.

**Justificativa:** A entrega cumpre exatamente os 6 critérios de aceite — nem mais, nem menos — com um diff enxuto e tecnicamente correto para o caso de GitHub Pages de projeto (subpath + fallback 404 para SPA + workflow OIDC oficial). O relatório do QA é consistente com o diff e as verificações reexecutáveis (build, lint, test, diff do 404) foram reproduzidas de forma independente. Os dois pontos remanescentes — permissions do job `build` e ausência de evidência reproduzível para a navegação — são melhorias de higiene e rastreabilidade, não falhas funcionais, o que justifica APPROVED_WITH_SUGGESTIONS em vez de REJECTED. O avanço para a próxima TASK está liberado.
