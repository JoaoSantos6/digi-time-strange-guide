export interface DigimonRecord {
  name: string;
  stage: string;
  evolvesFrom: string[];
  evolvesTo: string[];
}

export type DigimonDataset = Record<string, DigimonRecord>;

export interface EvolutionTreeNode {
  slug: string;
  name: string;
  stage: string;
  parents: EvolutionTreeNode[];
}

/**
 * Monta a árvore de todas as evoluções anteriores possíveis até o Digimon alvo,
 * descendo até os Digimons sem `evolvesFrom` (bebês/raízes).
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
    const parents = record.evolvesFrom
      .filter((parentSlug) => dataset[parentSlug] && !pathSlugs.has(parentSlug))
      .map((parentSlug) => build(parentSlug, new Set(pathSlugs).add(parentSlug)));

    return { slug, name: record.name, stage: record.stage, parents };
  }

  return build(targetSlug, new Set([targetSlug]));
}
