import type { DigimonDataset } from './buildEvolutionTree'

export interface EvolutionPathStep {
  slug: string
  name: string
  stage: string
  /** Presente quando ESTE passo (chegar aqui a partir do anterior) foi uma fusão. */
  fusionPartner?: { slug: string; name: string; stage: string }
}

export interface EvolutionPathResult {
  steps: EvolutionPathStep[]
}

interface EdgeInfo {
  isFusion: boolean
  partner?: string
}

function findEdgeInto(dataset: DigimonDataset, fromSlug: string, toSlug: string): EdgeInfo {
  for (const edge of dataset[toSlug].evolvesFrom) {
    if (edge.type === 'single' && edge.from === fromSlug) {
      return { isFusion: false }
    }
    if (edge.type === 'fusion' && edge.partners.includes(fromSlug)) {
      const partner = edge.partners.find((slug) => slug !== fromSlug)
      return { isFusion: true, partner }
    }
  }
  return { isFusion: false }
}

/**
 * Acha o caminho de evolução com menos passos entre dois Digimon (BFS sobre
 * `evolvesTo`). Quando há múltiplos caminhos mínimos de mesmo tamanho, prioriza
 * o que passa por menos passos de fusão. Retorna `null` se não existir caminho.
 */
export function findEvolutionPath(
  dataset: DigimonDataset,
  fromSlug: string,
  toSlug: string,
): EvolutionPathResult | null {
  if (!dataset[fromSlug] || !dataset[toSlug]) return null

  if (fromSlug === toSlug) {
    const record = dataset[fromSlug]
    return { steps: [{ slug: fromSlug, name: record.name, stage: record.stage }] }
  }

  // 1) BFS para achar a distância mínima (em passos) até cada Digimon alcançável.
  const dist = new Map<string, number>([[fromSlug, 0]])
  const order: string[] = [fromSlug]
  for (let i = 0; i < order.length; i++) {
    const current = order[i]
    const currentDist = dist.get(current)!
    for (const next of dataset[current].evolvesTo) {
      if (!dataset[next] || dist.has(next)) continue
      dist.set(next, currentDist + 1)
      order.push(next)
    }
  }

  if (!dist.has(toSlug)) return null

  // 2) Entre as arestas que respeitam a distância mínima (dist[next] = dist[cur]+1),
  // escolhe por nó a que minimiza a contagem acumulada de passos de fusão.
  const fusionCount = new Map<string, number>([[fromSlug, 0]])
  const predecessor = new Map<string, { from: string; isFusion: boolean; partner?: string }>()

  for (const current of order) {
    const currentDist = dist.get(current)!
    for (const next of dataset[current].evolvesTo) {
      if (dist.get(next) !== currentDist + 1) continue
      const edge = findEdgeInto(dataset, current, next)
      const candidate = fusionCount.get(current)! + (edge.isFusion ? 1 : 0)
      const best = fusionCount.get(next)
      if (best === undefined || candidate < best) {
        fusionCount.set(next, candidate)
        predecessor.set(next, { from: current, isFusion: edge.isFusion, partner: edge.partner })
      }
    }
  }

  // 3) Reconstrói o caminho de trás para frente.
  const slugPath: string[] = [toSlug]
  const edgesUsed: { isFusion: boolean; partner?: string }[] = []
  let node = toSlug
  while (node !== fromSlug) {
    const pred = predecessor.get(node)!
    edgesUsed.unshift({ isFusion: pred.isFusion, partner: pred.partner })
    node = pred.from
    slugPath.unshift(node)
  }

  const steps: EvolutionPathStep[] = slugPath.map((slug, i) => {
    const record = dataset[slug]
    const step: EvolutionPathStep = { slug, name: record.name, stage: record.stage }
    if (i > 0) {
      const edge = edgesUsed[i - 1]
      if (edge.isFusion && edge.partner && dataset[edge.partner]) {
        const partnerRecord = dataset[edge.partner]
        step.fusionPartner = { slug: edge.partner, name: partnerRecord.name, stage: partnerRecord.stage }
      }
    }
    return step
  })

  return { steps }
}
