---
description: Avança para a próxima TASK do jotta-speckit — bloqueado se houver gates pendentes (QA/Juiz/perf/segurança).
---

# /next

1. Leia `.jotta-speckit/state/workflow.json`.
2. **Verifique os gates da tarefa atual**: `qa` deve ser pass/warn, `judge` deve ser approved (ou approved_with_suggestions) e, quando aplicáveis, `perf` e `security` devem estar pass. Qualquer gate pendente ou reprovado ⇒ **bloqueie** e explique o que falta (`REJECTED` do Juiz exige correção e nova rodada V).
3. Com gates ok: rode `bash .jotta-speckit/hooks/on-task-complete.sh <TASK_atual> "<titulo>"` — ele conclui a TASK, promove a próxima e sugere a mensagem de commit.
4. Reorganize `state/tasks-board.md` (próxima do backlog vira "Próxima Tarefa") e rode `bash .jotta-speckit/hooks/on-task-start.sh <nova_TASK> <slug> [proxima] [nivel]`.
5. Mostre o novo status.

<!-- jotta-speckit:managed -->
