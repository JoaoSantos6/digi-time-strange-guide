#!/usr/bin/env node
// Baixa todos os Digimon de Time Stranger do grindosaur.com e monta o grafo de
// evolução em src/data/digimons.json. Roda offline/manual (npm run scrape),
// nunca em runtime do site. Reexecutar é seguro: sobrescreve o dataset inteiro.
//
// evolvesFrom é uma lista de EvolutionEdge: cada edge é uma evolução normal
// ({ type: 'single', from }) ou uma fusão/jogress que exige dois parceiros
// simultâneos ({ type: 'fusion', partners: [slugA, slugB] }) — ver ADR-001.

import { writeFile } from 'node:fs/promises';

const BASE = 'https://www.grindosaur.com/en/games/digimon-story-time-stranger';
const USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';
const DELAY_MS = 200;
const OUT_PATH = new URL('../src/data/digimons.json', import.meta.url);

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchHtml(url) {
  const res = await fetch(url, { headers: { 'User-Agent': USER_AGENT } });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.text();
}

function extractListing(html) {
  const rowRe =
    /<tr><td>\d+<\/td><td>.*?<\/td><td class="text--left"><a href="[^"]*\/digimon\/([a-z0-9-]+)">([^<]+)<\/a><\/td><td>([^<]+)<\/td>/g;
  const rows = new Map();
  let match;
  while ((match = rowRe.exec(html))) {
    const [, slug, name, stage] = match;
    rows.set(slug, { name, stage });
  }
  return rows;
}

function extractEvolutionSlugs(html, sectionId) {
  const startMatch = new RegExp(`<h2 id="${sectionId}"[^>]*>.*?</h2>`).exec(html);
  if (!startMatch) return [];
  const rest = html.slice(startMatch.index + startMatch[0].length);
  const endIdx = rest.search(/<h2 /);
  const chunk = endIdx === -1 ? rest : rest.slice(0, endIdx);
  const linkRe = /\/digimon\/([a-z0-9-]+)"/g;
  const slugs = [];
  let match;
  while ((match = linkRe.exec(chunk))) {
    if (!slugs.includes(match[1])) slugs.push(match[1]);
  }
  return slugs;
}

/**
 * Se a tabela "Evolution Conditions" tiver colunas "Jogress Partner", a evolução
 * é uma fusão: retorna os 2 slugs dos parceiros exigidos. Senão, retorna null
 * (evolução normal, baseada só em stats).
 */
function extractFusionPartners(html, nameToSlug) {
  const startMatch = /<h2 id="evolution-conditions"[^>]*>.*?<\/h2>/.exec(html);
  if (!startMatch) return null;
  const rest = html.slice(startMatch.index + startMatch[0].length);
  const endIdx = rest.search(/<h2 /);
  const chunk = endIdx === -1 ? rest : rest.slice(0, endIdx);

  const theadMatch = /<thead>(.*?)<\/thead>/.exec(chunk);
  if (!theadMatch) return null;
  const headers = [...theadMatch[1].matchAll(/<th>([^<]*)<\/th>/g)].map((m) => m[1]);
  const jogressCols = headers
    .map((h, i) => ({ h, i }))
    .filter(({ h }) => h.includes('Jogress Partner'));
  if (jogressCols.length === 0) return null;

  const tbodyMatch = /<tbody>(.*?)<\/tbody>/.exec(chunk);
  if (!tbodyMatch) return null;
  const firstRow = /<tr>(.*?)<\/tr>/.exec(tbodyMatch[1]);
  if (!firstRow) return null;
  const cells = [...firstRow[1].matchAll(/<td>([^<]*)<\/td>/g)].map((m) => m[1]);

  const partners = jogressCols.map(({ i }) => {
    const rawName = (cells[i] ?? '').replace(/\s*\([^)]*\)\s*$/, '').trim();
    return nameToSlug.get(rawName.toLowerCase());
  });

  if (partners.length !== 2 || partners.some((slug) => !slug)) {
    console.error(`  aviso: parceiros de fusão não resolvidos: ${JSON.stringify(partners)}`);
    return null;
  }
  return partners;
}

/** Constrói os EvolutionEdge[] de evolvesFrom a partir dos slugs da tabela + fusão detectada. */
function buildEvolvesFromEdges(fromSlugs, fusionPartners) {
  if (fusionPartners) {
    return [{ type: 'fusion', partners: fusionPartners }];
  }
  return fromSlugs.map((from) => ({ type: 'single', from }));
}

async function main() {
  console.log('Buscando lista de Digimon...');
  const listingHtml = await fetchHtml(`${BASE}/digimon`);
  const listing = extractListing(listingHtml);
  console.log(`${listing.size} Digimon encontrados na listagem.`);

  const nameToSlug = new Map();
  for (const [slug, { name }] of listing) nameToSlug.set(name.toLowerCase(), slug);

  const dataset = {};
  const slugs = [...listing.keys()];
  let failures = 0;

  for (let i = 0; i < slugs.length; i++) {
    const slug = slugs[i];
    const base = listing.get(slug);
    try {
      const html = await fetchHtml(`${BASE}/digimon/${slug}`);
      const fromSlugs = extractEvolutionSlugs(html, 'evolves-from');
      const evolvesTo = extractEvolutionSlugs(html, 'evolves-to');
      const fusionPartners = extractFusionPartners(html, nameToSlug);
      const evolvesFrom = buildEvolvesFromEdges(fromSlugs, fusionPartners);
      dataset[slug] = { name: base.name, stage: base.stage, evolvesFrom, evolvesTo };
      const fusionTag = fusionPartners ? ` [fusion: ${fusionPartners.join('+')}]` : '';
      console.log(
        `[${i + 1}/${slugs.length}] ${slug} — from:${evolvesFrom.length} to:${evolvesTo.length}${fusionTag}`,
      );
    } catch (err) {
      failures++;
      console.error(`[${i + 1}/${slugs.length}] FALHOU ${slug}: ${err.message}`);
      dataset[slug] = { name: base.name, stage: base.stage, evolvesFrom: [], evolvesTo: [] };
    }
    await sleep(DELAY_MS);
  }

  await writeFile(OUT_PATH, `${JSON.stringify(dataset, null, 2)}\n`, 'utf-8');
  console.log(
    `Dataset salvo em src/data/digimons.json (${Object.keys(dataset).length} Digimon, ${failures} falhas).`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
