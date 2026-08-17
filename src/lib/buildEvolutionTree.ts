export type EvolutionEdge =
  | { type: 'single'; from: string }
  | { type: 'fusion'; partners: [string, string] }

export interface DigimonRecord {
  name: string;
  stage: string;
  evolvesFrom: EvolutionEdge[];
  evolvesTo: string[];
}

export type DigimonDataset = Record<string, DigimonRecord>;

export interface EvolutionTreeNode {
  slug: string;
  name: string;
  stage: string;
  parents: EvolutionTreeNode[];
  /** Presente quando este nó só é alcançado fundindo-se com outro Digimon (jogress). */
  fusionPartner?: EvolutionTreeNode;
}

/**
 * Monta a árvore de todas as evoluções anteriores possíveis até o Digimon alvo,
 * descendo até os Digimons sem `evolvesFrom` (bebês/raízes). Evoluções de fusão
 * (jogress) aparecem como um par: o nó principal ganha `fusionPartner` com o outro
 * Digimon exigido simultaneamente, cada lado com sua própria ascendência.
 */
export function buildEvolutionTree(
  dataset: DigimonDataset,
  targetSlug: string,
): EvolutionTreeNode {
  if (!dataset[targetSlug]) {
    throw new Error(`Digimon desconhecido no dataset: "${targetSlug}"`);
  }

  function build(slug: string, pathSlugs: Set<string>): EvolutionTreeNode {
    const record = dataset[slug];
    const parents: EvolutionTreeNode[] = [];

    for (const edge of record.evolvesFrom) {
      if (edge.type === 'single') {
        const parentSlug = edge.from;
        if (dataset[parentSlug] && !pathSlugs.has(parentSlug)) {
          parents.push(build(parentSlug, new Set(pathSlugs).add(parentSlug)));
        }
        continue;
      }

      const [slugA, slugB] = edge.partners;
      if (!dataset[slugA] || !dataset[slugB]) continue;
      if (pathSlugs.has(slugA) || pathSlugs.has(slugB)) continue;

      const sharedPath = new Set(pathSlugs).add(slugA).add(slugB);
      const nodeA = build(slugA, sharedPath);
      const nodeB = build(slugB, sharedPath);
      parents.push({ ...nodeA, fusionPartner: nodeB });
    }

    return { slug, name: record.name, stage: record.stage, parents };
  }

  return build(targetSlug, new Set([targetSlug]));
}
