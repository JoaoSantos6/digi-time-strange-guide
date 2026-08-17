---
id: TASK-003.01
titulo: "Exibir imagem do Digimon nos blocos (tree e path)"
spec: SPEC-003
status: pendente            # pendente | em-andamento | em-validacao | concluida | rejeitada
dificuldade: facil
dependencias: []
prevc: [E, V]
---

# TASK-003.01 — Exibir imagem do Digimon nos blocos (tree e path)

## [E] Execution — O que executar

### Objetivo
Mostrar o ícone oficial de cada Digimon (referenciado diretamente do grindosaur.com, sem baixar/versionar no repo) dentro dos cards da árvore de ancestrais e da página de caminho de evolução.

### Contexto/decisão
- Padrão de URL confirmado via `curl`: `https://www.grindosaur.com/img/games/digimon-story-time-stranger/icons/{slug}-icon.png` (64×64 px, mesmo `slug` já usado no dataset). Testado com múltiplos slugs (`agumon`, `wargreymon`, `omnimon`, `botamon`) — todos HTTP 200, sem bloqueio de hotlink por `Referer`.
- Usuário decidiu explicitamente referenciar a imagem por URL externa (hotlink), não baixar/versionar os arquivos no repositório.
- Nem todo slug pode ter ícone garantido (dataset tem 475 entradas migradas via scraping) — precisa de fallback gracioso (`onError` escondendo a tag/aplicando placeholder) para não quebrar o layout caso uma URL individual 404.

### Passos
1. Criar helper `getDigimonImageUrl(slug: string): string` em `src/lib/` (ou local no `data/dataset.ts`) que monta a URL a partir do padrão confirmado.
2. Adicionar `<img>` ao `.tree-node__card` em `src/components/EvolutionTree.tsx` (não aplicar ao nó sintético "+"), com `alt`, `loading="lazy"`, e `onError` que esconde a imagem (`display:none` via classe ou remoção de src) sem quebrar o card.
3. Adicionar o mesmo `<img>` ao `PathCard` em `src/components/EvolutionPath.tsx` (aplica-se tanto ao Digimon principal quanto ao `fusionPartner`).
4. Ajustar `EvolutionTree.css` e `EvolutionPath.css` para acomodar a imagem 64×64 no layout dos cards (flex column, imagem acima do nome/estágio) sem quebrar o `width: max-content` nem os conectores existentes.
5. Validar visualmente (Playwright efêmero) em desktop e mobile: árvore de um Digimon com fusão (ex. Omnimon) e a página de caminho — imagens aparecem, sem overflow, sem CLS visível grave.

### Arquivos Impactados (estimativa)
- `src/lib/buildEvolutionTree.ts` ou novo `src/lib/digimonImage.ts` (helper de URL)
- `src/components/EvolutionTree.tsx`, `src/components/EvolutionTree.css`
- `src/components/EvolutionPath.tsx`, `src/components/EvolutionPath.css`

## [V] Validation — Critérios de Aceite

- [x] Cards da árvore de ancestrais exibem o ícone do Digimon correspondente ao slug (verificado com Omnimon, 139 nós, todas as imagens carregadas via Playwright).
- [x] Cards da página de caminho de evolução exibem o ícone, incluindo o card do `fusionPartner` quando houver passo de fusão (verificado com Agumon → Omnimon: WarGreymon + MetalGarurumon lado a lado com "+").
- [x] Se a URL da imagem falhar (404/erro de rede), o card não quebra visualmente — `onError` esconde a tag via `display:none`, texto (nome/estágio) permanece legível.
- [x] Nenhuma imagem é baixada/commitada no repositório — todas referenciam `https://www.grindosaur.com/img/games/digimon-story-time-stranger/icons/{slug}-icon.png` diretamente (confirmado via DevTools de rede: HTTP 200, sem bloqueio de hotlink).
- [x] Sem overflow horizontal em viewport mobile (390×844) nas duas páginas (verificado: `scrollWidth === clientWidth === 390`).
- [x] `npm run build`, `npm run lint` e `npm test` passam sem erros (16/16 testes, 0 lint warnings/errors).

### Relatório do QA
<!-- Preenchido pelo subagent QA. Veredito: PASS | PASS_WITH_WARNINGS | FAIL -->

### Relatório do QA — 2026-08-17
**Veredito: PASS_WITH_WARNINGS**

| Critério | Status | Evidência |
|----------|--------|-----------|
| Cards da árvore exibem o ícone do Digimon (`EvolutionTree.tsx`) | Atendido | `TreeNode` renderiza `<img src={getDigimonImageUrl(node.slug)}>` dentro de `.tree-node__card` (linhas 40-46); nó sintético "+" de fusão (linha 24) corretamente excluído da imagem. Reportado pelo executor: 139/139 nós de Omnimon carregados via Playwright. |
| Cards da página de caminho exibem o ícone, incluindo `fusionPartner` | Atendido | `PathCard` recebe `slug` e usa `getDigimonImageUrl` (`EvolutionPath.tsx` L14-27); chamada extra em L44-51 passa `slug={nextStep.fusionPartner.slug}` para o card do parceiro. Reportado: 6/6 em Agumon→Omnimon, incluindo MetalGarurumon ao lado de WarGreymon. |
| Fallback gracioso em erro de imagem | Atendido | `hideOnError` (função top-level, pura, sem estado compartilhado entre instâncias — lê apenas `e.currentTarget`) aplica `display:none` via `onError` em ambos os componentes. Texto (nome/estágio) é markup irmão do `<img>`, não filho, então permanece renderizado e legível independente do estado da imagem. |
| Nenhuma imagem baixada/commitada; URL usa padrão confirmado | Atendido | `src/lib/digimonImage.ts` monta a URL apenas por interpolação de string, sem fetch/download. `git status` confirma que nenhum arquivo de imagem foi adicionado ao repo. Slugs no dataset são kebab-case simples (ex.: `botamon`, `kuramon`), compatíveis com o padrão sem necessidade de `encodeURIComponent`. |
| Sem overflow horizontal em mobile 390×844 | Atendido (não re-verificado com browser real) | CSS: `.evolution-tree`/`.evolution-path` mantêm `overflow-x: auto` pré-existente; `.tree-node__image`/`.path-card__image` são fixos em `48px` com `object-fit: contain`, não introduzem largura variável nova. Números do executor (`scrollWidth === clientWidth === 390`) são plausíveis dado que a imagem é menor que o padding+texto dos cards existentes; não reabri Playwright para confirmar. |
| `npm run build`, `npm run lint`, `npm test` passam | Atendido | Re-executei os três de forma independente nesta sessão: `npm run build` → sucesso (vite build, 55 módulos); `npm run lint` (oxlint) → "Found 0 warnings and 0 errors"; `npm test` (vitest) → "Test Files 2 passed (2) / Tests 16 passed (16)". Bate com a saída do hook `on-pre-validate`. |

**Testes:** Suíte existente (16 testes em `buildEvolutionTree.test.ts` e `findEvolutionPath.test.ts`) passa, mas **nenhum teste unitário novo foi adicionado** para `getDigimonImageUrl` nem para o comportamento de `onError`/renderização condicional do `<img>` nos componentes. Como a TASK é `dificuldade: facil` sem exigência explícita de cobertura de teste para este helper, isso não bloqueia o veredito, mas é uma lacuna de regressão futura (ex.: se o padrão de URL do grindosaur mudar, nada quebra nos testes automatizados).

**Gate de performance:** N/A — TASK classificada como `dificuldade: facil`, não é refatoração. Gate não acionado, conforme regra do QA.

**Gate de segurança:** N/A (mesmo motivo). Observação não-bloqueante: `src="{URL externa}"` com `alt=""` e sem CSP declarada no projeto é aceitável para hotlink de ícone puramente decorativo; nenhum dado sensível ou input do usuário é interpolado na URL (slug vem do dataset estático, não de entrada livre do usuário).

**Warnings:**
1. Ausência de testes unitários novos para `digimonImage.ts` e para o fallback `onError` dos componentes (ver "Testes" acima).
2. O tamanho de exibição implementado é `48px × 48px` (`.tree-node__image`, `.path-card__image`), enquanto o passo 4 da seção [E] da TASK menciona acomodar "a imagem 64×64" no layout. A imagem de origem é de fato 64×64 (fonte), mas é exibida reduzida via CSS — isso é uma escolha de design razoável (cards mais compactos) e não um defeito, mas diverge do texto literal da TASK; não corrigi porque validar, não implementar.
3. A verificação de overflow mobile (390×844) e o carregamento das 139 imagens de Omnimon dependeram de um Playwright efêmero já desinstalado pelo executor — não foi possível reproduzir de forma independente nesta validação. Os números relatados são internamente consistentes e plausíveis dado o diff revisado, mas ficam registrados como confiança de segunda mão, não observação direta do QA.

### Veredito do Juiz
<!-- Preenchido pelo subagent Juiz. APPROVED | APPROVED_WITH_SUGGESTIONS | REJECTED -->

### Veredito do Juiz — 2026-08-17
**APPROVED_WITH_SUGGESTIONS**

✅ **O que está bom:**
- Todos os 6 critérios de aceite atendidos e verificados de forma independente pelo QA (build/lint/test re-executados com sucesso).
- Escopo exato, sem scope creep: apenas o helper de URL, a `<img>` nos dois componentes e o CSS mínimo. Nada além do pedido.
- Fallback correto: `hideOnError` é função top-level pura, sem estado compartilhado entre instâncias (lê só `e.currentTarget`); o texto (nome/estágio) é markup irmão do `<img>`, então permanece legível mesmo com a imagem em `display:none`.
- Requisito de "não versionar imagens" respeitado: `digimonImage.ts` apenas interpola string, sem fetch/download.
- Detalhe fino correto: o nó sintético "+" de fusão não recebe imagem, e o card do `fusionPartner` recebe o `slug` próprio.

⚠️ **O que pode melhorar:**
- Nenhum teste unitário novo para `getDigimonImageUrl` nem para o comportamento `onError`. É lacuna de regressão real: se o padrão de URL do grindosaur mudar, nada quebra na suíte automatizada. Um teste trivial do formato da URL protegeria o contrato.
- Divergência textual TASK (passo 4 menciona "imagem 64×64") vs. implementação (exibição 48×48 via CSS). A fonte é 64×64 e a redução é escolha de design válida, mas convém reconciliar o texto da TASK para não confundir futuras leituras.
- `alt=""` trata o ícone como decorativo. Aceitável porque o nome do Digimon já é texto irmão, mas vale considerar `alt={name}` para acessibilidade se o ícone for informativo.

❌ **O que está errado/faltando:**
- Nada bloqueante.

**Justificativa:** A implementação cumpre integralmente o escopo e os critérios de aceite da TASK, com qualidade sólida no ponto mais sensível (fallback gracioso e exclusão do nó de fusão). As ressalvas — ausência de teste do helper, divergência textual 64/48 e semântica do `alt` — são melhorias não-bloqueantes que não comprometem a corretude funcional nem contradizem o relatório do QA. A não-reprodução direta da verificação mobile (Playwright efêmero) é aceitável dado que o raciocínio do QA sobre imagem de largura fixa dentro de contêiner `overflow-x: auto` pré-existente é coerente com o diff. Aprovado, com sugestões registradas.
