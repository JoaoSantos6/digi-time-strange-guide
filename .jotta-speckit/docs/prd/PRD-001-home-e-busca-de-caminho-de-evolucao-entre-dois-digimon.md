---
id: PRD-001
titulo: "Home e busca de caminho de evolucao entre dois Digimon"
status: aprovado            # rascunho | em-revisao | aprovado
data: 2026-08-17
autor: "JoaoSantos6"
prevc: [P, R]
---

# PRD-001 — Home e busca de caminho de evolucao entre dois Digimon

## [P] Planning

### Visão Geral
Etapa 2 do guia de evolução de Digimon. Adiciona uma página inicial ("home") que
direciona para as duas ferramentas do site: (1) a árvore de ancestrais já existente
(Etapa 1) e (2) uma nova ferramenta em que a pessoa informa o Digimon que TEM e o
Digimon que QUER virar, e o site calcula e mostra o caminho de evolução mais curto
entre os dois — incluindo, quando um passo depender de fusão (jogress), o parceiro
necessário exibido ao lado com um sinal "+".

### Problema
| # | Problema | Impacto |
|---|----------|---------|
| P1 | O usuário sabe o Digimon que tem e o que quer, mas não sabe qual sequência de evoluções seguir | Precisa consultar guias externos ou adivinhar; pode escolher um caminho mais longo que o necessário |
| P2 | Fusões (jogress) exigem dois Digimon específicos simultaneamente, mas isso não fica claro num guia genérico de evolução | Usuário pode não perceber que precisa ter/levar um segundo Digimon para aquele passo |
| P3 | O site (Etapa 1) hoje só tem uma funcionalidade acessível direto na raiz, sem um ponto de entrada que oriente qual ferramenta usar | Descoberta ruim da segunda ferramenta quando ela existir |

### Objetivos e Métricas
| Objetivo | Métrica | Meta |
|----------|---------|------|
| Usuário encontra o caminho mais curto entre dois Digimon quaisquer do jogo | Caminho calculado corretamente (validação manual contra casos reais) | 100% dos casos testados manualmente batem com o grafo real |
| Fusões aparecem de forma inequívoca no caminho | Todo passo de fusão mostra os 2 nós + "+" | Sem falso "OR" em nenhum passo de fusão no caminho exibido |
| Navegação entre as duas ferramentas é clara | Home com 2 opções, cada uma leva à página certa | Fluxo testado manualmente end-to-end |

### Não-Objetivos (fora de escopo)
- Resolver automaticamente como obter o parceiro de fusão (só exibir que ele é necessário).
- Múltiplos caminhos mínimos exibidos simultaneamente (mostra 1, com desempate definido).
- Requisitos de evolução (nível/stats/itens) — já fora de escopo desde a Etapa 1.
- Autenticação, persistência de "inventário" do usuário entre sessões.

### Requisitos Funcionais
#### RF-01 — Página Home
Página inicial com duas opções de navegação: "Árvore de ancestrais" (leva à página
da Etapa 1) e "Caminho de evolução" (leva à nova página da Etapa 2).

#### RF-02 — Seleção de Digimon atual e Digimon alvo
Nova página com duas listas/buscas de Digimon (reaproveitando o padrão de busca da
Etapa 1): "Digimon que você tem" e "Digimon que você quer virar".

#### RF-03 — Cálculo do caminho mais curto
Dado o Digimon atual e o alvo, calcular o caminho com menor número de evoluções
(BFS sobre `evolvesTo`), com desempate priorizando caminhos sem passo de fusão
quando há múltiplos caminhos mínimos de mesmo tamanho.

#### RF-04 — Exibição de passo de fusão
Quando um passo do caminho depende de fusão, exibir o nó do parceiro necessário ao
lado do nó atual, com um sinal "+" entre eles, sem detalhar como obter o parceiro.

#### RF-05 — Caminho inexistente
Quando não existe caminho de evolução entre o Digimon atual e o alvo, exibir
mensagem clara e sugerir os Digimon diretamente alcançáveis a partir do atual
(`evolvesTo` de primeiro nível).

#### RF-06 — Correção da Etapa 1 para fusões
A árvore de ancestrais (Etapa 1) passa a exibir corretamente pares de fusão (nó +
"+" + nó parceiro) em vez de tratá-los como alternativas soltas, usando o dataset
corrigido (ADR-001).

### Requisitos Não-Funcionais
| ID | Requisito |
|----|-----------|
| RNF-01 | Navegação entre páginas via URL própria (compartilhável, botão voltar funcional) — ADR-002 |
| RNF-02 | Cálculo do caminho deve ser instantâneo para o usuário (grafo de 475 nós, BFS é O(V+E), sem necessidade de otimização especial) |
| RNF-03 | Responsivo mobile-first, consistente com a Etapa 1 |

## [R] Review

### Riscos e Mitigações
| Risco | Prob. | Impacto | Mitigação |
|-------|-------|---------|-----------|
| Re-scraping para capturar pares de fusão pode ter regressão nos dados já corretos da Etapa 1 | Baixa | Média | Reusar/estender o parser existente (já testado), validar amostras conhecidas (Omnimon, Alphamon) antes de aceitar |
| Mudança de formato de `evolvesFrom` quebra `buildEvolutionTree` sem perceber | Média | Alta | Testes unitários existentes servem de rede de segurança; TASK dedicada para migrar a função e seus testes |
| BFS com desempate mal definido gera caminho "estranho" aos olhos do jogador | Baixa | Baixa | Critério de desempate simples e documentado (priorizar não-fusão); validar contra pelo menos 1 caso de fusão conhecido (Omnimon) |

### Decisões de Grilling
| # | Questão | Decisão | Impacto |
|---|---------|---------|---------|
| 1 | Critério de "caminho mais curto" | Menor número de evoluções (BFS), com desempate quando houver múltiplos caminhos mínimos | Define o algoritmo (RF-03) |
| 2 | Sem caminho possível | Mensagem clara + sugestão dos Digimon diretamente alcançáveis a partir do atual | RF-05 |
| 3 | Desempate entre caminhos mínimos | Priorizar caminho sem fusão sobre caminho com fusão | RF-03 |
| 4 | Parceiro de fusão não confirmado como "tido" pelo usuário | Só exibir o parceiro com "+", sem resolver como obtê-lo | RF-04, Não-Objetivos |
| 5 | Corrigir a Etapa 1 (fusões como OR) junto com esta etapa? | Sim — corrigir junto, já que os dados corretos existirão de qualquer forma | RF-06, ADR-001 |

### Critérios de Aceite
- [ ] Home com as 2 opções de navegação funcionando
- [ ] Escolher Digimon atual + alvo mostra o caminho mais curto correto (validado contra pelo menos 1 caso com fusão real, ex: chegar em Omnimon)
- [ ] Passo de fusão mostra os 2 nós + "+" entre eles
- [ ] Par sem caminho possível mostra mensagem + sugestões
- [ ] Árvore da Etapa 1 mostra fusões corretamente (não mais como OR)
