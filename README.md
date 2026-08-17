# Guia de Evolução — Digimon Story: Time Stranger

Site (desktop + mobile) que mostra a árvore completa de possibilidades de evolução
para chegar a um Digimon escolhido, descendo até os Digimons "bebê".

## Rodando localmente

```bash
npm install
npm run dev
```

## Dataset de Digimons

Os dados (linhas de evolução de todos os 475 Digimon) vêm de
[grindosaur.com](https://www.grindosaur.com/en/games/digimon-story-time-stranger/digimon)
e ficam versionados em `src/data/digimons.json`. Esse arquivo **não é gerado em
runtime** — é produzido offline por um script e commitado no repositório.

Para regenerar o dataset (ex.: se o grindosaur atualizar os dados do jogo):

```bash
npm run scrape
```

Isso baixa as 475 páginas de Digimon (com um pequeno delay entre requisições) e
sobrescreve `src/data/digimons.json`. Leva alguns minutos.

## Scripts

- `npm run dev` — servidor de desenvolvimento
- `npm run build` — build de produção
- `npm run lint` — lint (oxlint)
- `npm test` — testes (Vitest)
- `npm run scrape` — regenera o dataset de Digimons a partir do grindosaur
