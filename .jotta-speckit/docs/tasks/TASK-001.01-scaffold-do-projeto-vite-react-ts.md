---
id: TASK-001.01
titulo: "Scaffold do projeto Vite React TS"
spec: SPEC-001
status: pendente            # pendente | em-andamento | em-validacao | concluida | rejeitada
dificuldade: medio
dependencias: []
prevc: [E, V]
---

# TASK-001.01 — Scaffold do projeto Vite React TS

## [E] Execution — O que executar

### Objetivo
Criar o esqueleto do projeto (Vite + React + TypeScript) com Vitest configurado,
pronto para rodar localmente em desktop e mobile.

### Passos
1. `npm create vite@latest . -- --template react-ts` na raiz do repo.
2. Instalar e configurar Vitest para testes unitários.
3. Ajustar `index.html` (meta viewport) para mobile.
4. Criar estrutura de pastas: `src/data/`, `src/lib/`, `src/components/`.
5. Confirmar `npm run dev` e `npm run build` funcionando.

### Arquivos Impactados (estimativa)
- `package.json`, `vite.config.ts`, `tsconfig.json`, `index.html`, `src/main.tsx`, `src/App.tsx`

## [V] Validation — Critérios de Aceite

- [x] `npm run dev` sobe o servidor local sem erros
- [x] `npm run build` gera build de produção sem erros
- [x] `npm test` roda (mesmo sem testes ainda) sem erro de configuração
- [x] Página abre corretamente em viewport mobile (sem overflow horizontal indesejado)

### Relatório do QA — 2026-08-17
**Veredito: PASS_WITH_WARNINGS**

| Critério | Status | Evidência |
|----------|--------|-----------|
| `npm run dev` sobe sem erros | Atendido | `npm run dev` iniciado (Vite v6.4.3, "ready in 390 ms"), `curl http://localhost:5173/` retornou HTTP 200 com HTML servido corretamente; processo encerrado após a checagem. |
| `npm run build` gera build de produção sem erros | Atendido | `npm run build` → `tsc -b && vite build` concluído com sucesso, gerou `dist/index.html`, `dist/assets/index-*.css` e `.js` (built in 868ms). Isso também cobre o typecheck (`tsc -b`), já que não há script `typecheck` separado. |
| `npm test` roda sem erro de configuração | Atendido | `npm test` → `vitest run` executou e saiu com "No test files found, exiting with code 0" (exit 0), sem erro de config. `passWithNoTests: true` está declarado explicitamente em `vite.config.ts`. |
| Página abre em viewport mobile sem overflow horizontal | Atendido (verificação estática) | `index.html` linha 6 tem `<meta name="viewport" content="width=device-width, initial-scale=1.0">`. Revisão de `src/index.css`: `#root` usa `width: 1126px; max-width: 100%; box-sizing: border-box` (não estoura em telas estreitas); `App.css` usa apenas `padding`, sem larguras fixas. Nenhuma regra CSS com largura fixa maior que o viewport foi encontrada. Não foi feito teste em browser real/DevTools mobile (apenas inspeção estática de CSS + confirmação de que o HTML é servido corretamente) — recomenda-se checagem visual manual numa próxima etapa com UI real (TASK-001.04). |

**Testes:** `npm test` (vitest run) passa com "No test files found" — esperado neste estágio, pois a lógica testável só chega na TASK-001.03. Lint (`npm run lint` → oxlint) também passa: "Found 0 warnings and 0 errors."

**Gate de performance:** N/A (dificuldade: medio, não é refatoração — gate não se aplica conforme regras do QA).
**Gate de segurança:** N/A (mesmo motivo acima).

**Warnings:**
1. Downgrades de versão (`vite` 8→^6.4.3, `oxlint` ^1.75→1.15.0) foram decisões corretas dado o ambiente: `node --version` confirmado em `v22.11.0`, abaixo do `>=22.12.0` exigido pelo binding nativo do rolldown-vite/oxlint mais recentes. Fixar versões estáveis sem essa dependência nativa é uma correção mínima e razoável — não seria apropriado esta TASK forçar upgrade do Node do ambiente do usuário. Sem bloqueio, mas registrar como decisão técnica documentada (idealmente uma nota/ADR curta caso o projeto formalize decisões de dependências).
2. `passWithNoTests: true` é aceitável neste estágio de scaffold (sem lógica ainda) e não mascara falha real — mas fica como lembrete: a TASK-001.03 deve necessariamente adicionar testes reais e, idealmente, remover/reavaliar essa flag ali (se removida antes de haver testes, `vitest run` passará a falhar por falta de arquivos de teste, o que é o comportamento esperado quando a suíte precisar de cobertura real).
3. Overflow horizontal mobile foi validado apenas por inspeção estática de CSS (sem DevTools/emulador real), já que a página nesta TASK é só um placeholder. Suficiente para o escopo do scaffold, mas a validação visual real deve ocorrer quando a UI de fato existir (TASK-001.04).
4. Pasta `scripts/` foi criada além do escopo listado nos "Arquivos Impactados" da TASK (`src/data/`, `src/lib/`, `src/components/`); está vazia e não observada como impeditiva, mas não estava prevista.

### Veredito do Juiz
<!-- Preenchido pelo subagent Juiz. APPROVED | APPROVED_WITH_SUGGESTIONS | REJECTED -->
