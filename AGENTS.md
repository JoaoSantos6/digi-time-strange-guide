
<!-- >>> jotta-speckit >>> NÃO EDITAR: bloco gerenciado, regenerado por 'jotta-speckit sync' -->
## jotta-speckit — Spec-Driven Development

Este repositório usa o jotta-speckit (cadeia ADR→PRD→SPEC→TASK com metodologia PREVC).

- **Estado**: `.jotta-speckit/state/workflow.json` (fase, gates) e `state/tasks-board.md` (tarefa atual/próxima). Leia antes de qualquer ação;
- **Comandos**: os prompts em `.codex/prompts/` implementam /plan, /execute, /qa, /judge, /grill, /status, /next, /adr e /skills;
- **Hooks determinísticos**: `bash .jotta-speckit/hooks/<hook>.sh` — a LLM decide, os hooks executam e medem (saída JSON);
- **Skills do projeto**: `.jotta-speckit/skills/` — convenções obrigatórias deste codebase; carregue só as relevantes à tarefa;
- **Juiz isolado**: ao rodar o prompt do Juiz, forneça SOMENTE a TASK atual, o diff e o relatório do QA (nunca o histórico ou o restante do repo);
- **Ambiguidade**: proibido assumir premissas — use o prompt de grilling e pause até obter respostas.
<!-- <<< jotta-speckit <<< -->
