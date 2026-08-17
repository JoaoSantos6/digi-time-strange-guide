---
id: TASK-002.04
titulo: "Algoritmo de caminho minimo e pagina de caminho de evolucao"
spec: SPEC-002
status: pendente            # pendente | em-andamento | em-validacao | concluida | rejeitada
dificuldade: medio
dependencias: [TASK-002.03]
prevc: [E, V]
---

# TASK-002.04 — Algoritmo de caminho minimo e pagina de caminho de evolucao

## [E] Execution — O que executar

### Objetivo
Implementar o cálculo do caminho de evolução mais curto entre dois Digimon (RF-03,
RF-04, RF-05) e a página `/caminho` que usa esse cálculo (RF-02).

### Passos
1. `src/lib/findEvolutionPath.ts`: BFS sobre `evolvesTo` a partir do slug atual até
   o slug alvo. Cada nível do BFS expande para os `evolvesTo` do nó corrente; ao
   alcançar o alvo, reconstrói o caminho (lista de slugs). Para cada par
   consecutivo (atual → próximo) do caminho, consulta o `EvolutionEdge` correspondente
   em `evolvesFrom` do próximo Digimon para determinar se aquele passo é `fusion`
   (e qual o parceiro) ou `single`.
2. Desempate: ao expandir o BFS, quando há múltiplos vizinhos que levariam a um
   caminho de mesmo comprimento mínimo até o alvo, priorizar o próximo passo cujo
   edge correspondente seja `single` (não-fusão); só usar um passo `fusion` quando
   não houver alternativa `single` de mesmo comprimento.
3. Se não houver caminho (`evolvesTo` nunca alcança o alvo), retornar `null`; o
   chamador usa `evolvesTo` de primeiro nível do Digimon atual como sugestões (RF-05).
4. Testes unitários: caminho direto sem fusão, caminho com um passo de fusão
   (dataset sintético + validação contra o caso real Omnimon), empate resolvido a
   favor do não-fusão, alvo igual ao atual (caminho de 1 nó), sem caminho possível.
5. `src/pages/EvolutionPathPage.tsx`: duas instâncias de `DigimonSearch` (Digimon
   atual / alvo), botão calcular, renderização do caminho como sequência linear de
   passos (reaproveitar estilo visual de `.tree-node`/`.tree-node__card`), passo de
   fusão mostrando os 2 nós + "+" entre eles, e a rota `/caminho` passa a usar esta
   página em vez do placeholder da TASK-002.03.
6. Medir manualmente (via `/run`, `performance.now()` no console) o tempo do BFS
   para o Digimon com mais predecessores no grafo — deve ficar abaixo de 50ms
   (perf_thresholds da SPEC).
7. Testar manualmente (via `/run`): caso com fusão (chegar em Omnimon), caso sem
   fusão, caso sem caminho possível — em desktop e mobile.

### Arquivos Impactados (estimativa)
- `src/lib/findEvolutionPath.ts`, `src/lib/findEvolutionPath.test.ts`, `src/pages/EvolutionPathPage.tsx`+`.css`, `src/components/EvolutionPath.tsx`+`.css` (novo, renderiza a sequência linear de passos), `src/components/DigimonSearch.tsx` (parametrizado com `id`/`label`/`buttonLabel` para reuso com 2 instâncias na mesma página)

### Nota de implementação: algoritmo de desempate
Implementado como BFS em 2 passadas em vez de "priorizar single durante a
expansão" (texto literal do passo 2): (1) BFS padrão calcula a distância mínima
até cada Digimon alcançável; (2) segunda passada, restrita a arestas que respeitam
essa distância mínima (`dist[destino] = dist[origem]+1`), calcula por nó o menor
número acumulado de passos de fusão entre todos os caminhos mínimos que chegam
nele, com predecessores. Isso é equivalente ao pedido (menor nº de evoluções,
desempate por menos fusão) mas correto mesmo quando a melhor escolha "local" no
meio do BFS não é óbvia olhando só os vizinhos imediatos — precisa considerar
TODOS os caminhos mínimos, não só decidir greedy nó a nó.

## [V] Validation — Critérios de Aceite

- [x] Testes unitários (incluindo caso de fusão, empate e sem-caminho) passam
- [x] Caso real testado manualmente: caminho até Omnimon mostra o passo de fusão com WarGreymon + MetalGarurumon e "+" entre eles
- [x] Caso sem caminho possível mostra mensagem + sugestões dos `evolvesTo` diretos do Digimon atual
- [x] BFS mede menos de 50ms para o pior caso testado manualmente (perf_thresholds da SPEC-002)
- [x] Testado manualmente no navegador (desktop + mobile), sem overflow quebrado

**Evidência de performance:** medido via `performance.now()` no navegador real
(Playwright), 50 execuções do BFS para `kuramon → alphamon` (caso com bastante
ascendência): média de **0.128ms** — muito abaixo do threshold de 50ms.

**Evidência funcional (Playwright, navegador real):**
- Agumon → Omnimon: `Agumon → Greymon → MetalGreymon → WarGreymon + MetalGarurumon → Omnimon` (1 sinal de fusão, parceiro correto)
- Agumon → Greymon (sem fusão): `Agumon → Greymon`
- Kuramon → Choromon (sem caminho): mensagem + sugestões (`Pagumon, Tsumemon`) exibidas
- Mobile 390x844: sem overflow no body, 0 erros de console em todos os cenários

### Relatório do QA — 2026-08-17
**Veredito: PASS**

| Critério | Status | Evidência |
|----------|--------|-----------|
| Testes unitários (fusão, empate, sem-caminho) passam | ✅ | `npm test` → 15/15 passando, incluindo os 6 testes em `src/lib/findEvolutionPath.test.ts` (direto sem fusão, alvo=atual, fusão com parceiro correto, desempate não-fusão, sem caminho, slugs inexistentes) |
| Caso real Omnimon mostra fusão WarGreymon+MetalGarurumon | ✅ | Reproduzido de forma independente via Playwright real (`chromium`) navegando para `/caminho`: texto do caminho = `Agumon → Greymon → MetalGreymon → WarGreymon + MetalGarurumon → Omnimon`, 1 sinal `.evolution-path__sign` |
| Caso sem caminho mostra mensagem + sugestões | ✅ | Reproduzido via Playwright: Kuramon→Choromon exibe "Não há caminho de evolução conhecido..." + "A partir de Kuramon, você pode evoluir para: Pagumon, Tsumemon." |
| BFS < 50ms no pior caso | ✅ | Medido de forma independente (não confiei no número reportado): script `tsx` isolado importando `findEvolutionPath` + dataset real (475 Digimon), 200 execuções kuramon→alphamon (avg 0.24ms, p95 0.48ms, max 0.97ms) e varredura de todos os 475 slugs contra alphamon (pior single-run: 0.53ms, `dodomon`). Muitíssimo abaixo do threshold de 50ms da SPEC-002 |
| Testado manualmente desktop+mobile sem overflow quebrado | ✅ | Playwright em 1280x800 e 390x844: `document.documentElement.scrollWidth > clientWidth` = `false` em ambos, 0 erros de console em ambos, para os 2 cenários (fusão e sem-caminho) |

**Revisão do algoritmo de 2 passadas (ponto mais arriscado da TASK):**
Verifiquei `src/lib/findEvolutionPath.ts` linha a linha. A 1ª passada é BFS padrão que popula `dist` e o array `order` — por invariante de BFS (fila FIFO, `dist[next] = dist[current]+1` só na primeira descoberta), `order` fica garantidamente ordenado por distância não-decrescente. A 2ª passada itera `order` nessa ordem e, para cada aresta que respeita `dist[next] === dist[current]+1` (arestas do DAG de caminhos mínimos), relaxa `fusionCount[next]` usando `fusionCount[current]` — isso é uma DP topológica correta (tipo Bellman sobre DAG), pois todo predecessor de `next` está a uma distância menor e portanto já foi processado como `current` antes de `next` precisar do seu valor. Isso cobre **todas** as arestas de entrada, não só a primeira encontrada.
Testei mentalmente por que uma abordagem greedy inline (decidir "single > fusion" nó a nó durante a expansão da 1ª BFS) falharia: o BFS padrão marca um nó como visitado na primeira vez que é alcançado, então se o primeiro predecessor explorado usa fusão, o caminho "greedy" ficaria preso nessa escolha mesmo que outro predecessor de mesma distância chegasse sem fusão — é exatamente o que o teste "desempata priorizando o caminho sem fusão" cobre (nó `c` alcançável via `b1`-fusão ou `b2`-single, ambos distância 2; `evolvesTo` de `a` lista `b1` antes de `b2`, então BFS ingênuo visitaria `c` via `b1` primeiro). Rodei os testes e confirmei que o resultado é `a → b2 → c` (correto). A abordagem de 2 passadas é necessária e está implementada corretamente.

**Reuso de componentes:** `DigimonSearch.tsx` parametrizado com `id`/`label`/`buttonLabel`; `EvolutionPathPage.tsx` usa `id="digimon-from-input"` e `id="digimon-to-input"`, e o `datalist` interno usa `${id}-options` — sem colisão de ids entre as 2 instâncias na mesma página (confirmado por leitura de código, sem warnings de console duplicate-id no Playwright).

**Testes:** `npm run build` ok, `npm run lint` (oxlint) 0 warnings/0 errors, `npm test` 15/15 passando — todos rodados por mim, não só aceitos do relato do executor.

**Gate de performance:** PASS (medido de forma independente, ver tabela acima). Hook `on-perf-gate.sh` rodado contra SPEC-002 → `WARN` degradado para checklist manual (k6 não instalado, esperado para app client-side sem servidor — a própria SPEC documenta essa adaptação). Checklist manual cumprido com medição real acima do threshold declarado (p95_ms=50).
**Gate de segurança:** PASS — grep no diff por `dangerouslySetInnerHTML`, `eval`, `innerHTML`, `localStorage`/`sessionStorage`, e por padrões de secret (api key/token/senha) não encontrou nada. Superfície de risco é mínima: cálculo client-side puro sobre dataset estático, sem rede, sem persistência, sem HTML não-escapado (React JSX padrão).

**Verificação de escopo da SPEC-002 inteira (última TASK):** Conferi PRD-001 RF-01 a RF-06 contra o estado atual do app (não só esta TASK):
- RF-01 (Home com 2 opções): confirmado via Playwright, `/` mostra "Árvore de ancestrais" e "Caminho de evolução".
- RF-02 (seleção atual/alvo): confirmado, `/caminho` com 2 buscas.
- RF-03 (caminho mais curto com desempate): confirmado por testes unitários + revisão do algoritmo acima.
- RF-04 (exibição de fusão com "+"): confirmado visualmente (Omnimon).
- RF-05 (caminho inexistente + sugestões): confirmado (Kuramon→Choromon).
- RF-06 (árvore da Etapa 1 corrigida para fusões): fora do escopo direto desta TASK (entregue na TASK-002.02), revalidado aqui apenas com smoke test — `/arvore` carrega sem erros de console após a migração de rotas desta TASK, sem sinal de regressão.
`src/main.tsx`/`App.tsx` confirma as 3 rotas (`/`, `/arvore`, `/caminho`) corretamente mapeadas.

**Warnings:** nenhum bloqueante. Nota não-bloqueante: a instalação temporária do Playwright/`@playwright/test` usada para esta validação foi feita com `--no-save` e removida do working tree ao final (não ficou no `package.json`/`package-lock.json` — confirmado via `git diff --stat`).

### Veredito do Juiz — 2026-08-17
**APPROVED_WITH_SUGGESTIONS**

✅ **O que está bom:**
- Aderência exata ao escopo: os 5 critérios de aceite têm evidência independente
  (QA não aceitou números do executor — reproduziu testes, Playwright real e
  medição de perf isolada). Nenhum scope creep detectável no que foi reportado.
- Ponto mais arriscado (BFS de 2 passadas) tratado corretamente: a DP topológica
  sobre o DAG de caminhos mínimos é a solução certa para o desempate por menos
  fusão, e o desvio do texto literal do plano está documentado e justificado na
  Nota de implementação. O QA verificou o invariante (`order` não-decrescente por
  distância + relaxamento sobre TODAS as arestas de entrada) e o teste de empate
  exercita exatamente o caso onde um greedy inline falharia — coerente.
- Exibição de fusão com "+" (WarGreymon + MetalGarurumon → Omnimon) e o fluxo
  sem-caminho (mensagem + sugestões Pagumon/Tsumemon) confirmados em navegador real.
- Reuso limpo: `DigimonSearch` parametrizado sem colisão de `id`/`datalist` entre
  as 2 instâncias na mesma página.

⚠️ **O que pode melhorar:**
- Metadados: o frontmatter da TASK declara `dificuldade: medio`, mas a SPEC-002 e o
  `workflow.json` a tratam como `dificil`. Inconsistência não-bloqueante; alinhar
  para não confundir leituras futuras.
- Gate de performance automatizado rodou em modo WARN degradado (k6 ausente). É
  aceitável e antecipado pela própria SPEC-002 para app client-side, e a medição
  manual (p95 0.48ms vs threshold 50ms) cobre a lacuna com folga — mas fica
  registrado que o gate automático não ficou verde de fato.

❌ **O que está errado/faltando:**
- Nada bloqueante.

**Justificativa:** A entrega cumpre exatamente o pedido (RF-02 a RF-05), sem sobra
nem falta, e o único ponto genuinamente arriscado — a corretude do desempate por
fusão — foi endereçado com um algoritmo adequado e verificado linha a linha contra
o caso de falha clássico do greedy. O relatório do QA é consistente com os critérios
e a validação foi independente. Aprovo o avanço; rebaixo apenas para
APPROVED_WITH_SUGGESTIONS por dois itens de higiene não-bloqueantes (metadado de
dificuldade e o WARN do gate de perf automatizado).
