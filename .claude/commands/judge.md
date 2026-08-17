---
description: Ativa o subagent Juiz do jotta-speckit (contexto isolado, modelo premium) sobre a TASK atual. REJECTED bloqueia o avanço.
---

# /judge

1. Leia `.jotta-speckit/state/workflow.json` para identificar a `current_task`; sem TASK ativa, informe e pare.
2. Verifique se `judge.model_tier = "premium"` está atendido pela ferramenta em uso; se o modelo ativo for inferior, **alerte o usuário** antes de prosseguir (a economia do framework vem dos hooks, nunca do julgamento).
3. Ative o agente **jotta-judge** com **SOMENTE**: o arquivo da TASK atual, o diff resultante e o relatório do QA. **Não** passe histórico da conversa, PRD ou outros arquivos — o isolamento é por construção (RNF-04).
4. Registre o veredito na seção "Veredito do Juiz" da TASK e atualize `gates.judge` no `workflow.json`. Se `REJECTED`, o avanço para a próxima TASK fica bloqueado.

<!-- jotta-speckit:managed -->
