---
description: Executa a próxima ação do workflow jotta-speckit conforme o estágio atual (workflow.json). Sem workflow ativo, inicia o fluxo do zero como init.
---

# /execute — Avançar o workflow

1. Leia `.jotta-speckit/state/workflow.json`.
2. **Se não existir ou `current_task` for null**: comporte-se como **init** — peça a demanda ao usuário e encadeie o fluxo do `/plan` (gate de skills → classificação → documentos).
3. Caso contrário, aja conforme `prevc_phase`:
   - **P/R** — complete o planejamento/revisão pendente do documento em andamento;
   - **E** — implemente a `current_task` seguindo a seção E da TASK e as skills relevantes de `.jotta-speckit/skills/` (carregue só as que se aplicam à tarefa — economia de tokens). Antes de codar, confirme que o hook `on-task-start.sh` já criou a branch;
   - **V** — rode `bash .jotta-speckit/hooks/on-pre-validate.sh`, depois ative o agente **jotta-qa** com a TASK + diff + saída do hook. Em seguida ative o **jotta-judge** (contexto isolado: SOMENTE TASK + diff + relatório do QA);
   - **C** — se o Juiz aprovou: rode `bash .jotta-speckit/hooks/on-task-complete.sh <TASK> "<titulo>"` e apresente a mensagem de commit sugerida. Se `REJECTED`: corrija conforme o veredito e volte para V. Após 2 rejeições, sugira `/grill`.
4. Termine sempre mostrando: fase atual, gates e próxima ação.

<!-- jotta-speckit:managed -->
