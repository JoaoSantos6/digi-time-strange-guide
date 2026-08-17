import type { DigimonDataset } from './buildEvolutionTree'

export interface EvolutionPathStep {
  slug: string
  name: string
  stage: string
  /** Presente quando ESTE passo (chegar aqui a partir do anterior) foi uma fusão. */
  fusionPartner?: { slug: string; name: string; stage: string }
  /** Como se chegou a este passo a partir do anterior: evoluindo ou de-digivoluindo. */
  direction?: 'evolve' | 'de-digivolve'
}

export interface EvolutionPathResult {
  steps: EvolutionPathStep[]
}

interface Move {
  to: string
  direction: 'evolve' | 'de-digivolve'
  isFusion: boolean
  partner?: string
}

/**
 * Movimentos possíveis a partir de um Digimon: evoluir (`evolvesTo`, pode exigir
 * fusão com um parceiro) ou de-digivoluir de volta para qualquer Digimon anterior
 * listado em `evolvesFrom` (sempre um passo simples — de-digivoluir nunca produz
 * uma fusão, só volta para UM Digimon anterior específico). Precisamos das duas
 * direções porque, no jogo, é comum ter que descer um estágio para seguir uma
 * ramificação diferente antes de conseguir a evolução desejada.
 */
function movesFrom(dataset: DigimonDataset, slug: string): Move[] {
  const moves: Move[] = []

  for (const to of dataset[slug].evolvesTo) {
    if (!dataset[to]) continue
    let isFusion = false
    let partner: string | undefined
    for (const edge of dataset[to].evolvesFrom) {
      if (edge.type === 'single' && edge.from === slug) break
      if (edge.type === 'fusion' && edge.partners.includes(slug)) {
        isFusion = true
        partner = edge.partners.find((p) => p !== slug)
        break
      }
    }
    moves.push({ to, direction: 'evolve', isFusion, partner })
  }

  for (const edge of dataset[slug].evolvesFrom) {
    const sources = edge.type === 'single' ? [edge.from] : edge.partners
    for (const source of sources) {
      if (dataset[source]) moves.push({ to: source, direction: 'de-digivolve', isFusion: false })
    }
  }

  return moves
}

/**
 * Acha o caminho de evolução com menos passos entre dois Digimon. Considera
 * tanto evoluir para frente quanto de-digivoluir de volta para trocar de
 * ramificação (BFS sobre o grafo bidirecional evolvesTo+evolvesFrom). Quando há
 * múltiplos caminhos mínimos de mesmo tamanho, prioriza o que passa por menos
 * passos de fusão. Retorna `null` se não existir caminho.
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
    for (const move of movesFrom(dataset, current)) {
      if (dist.has(move.to)) continue
      dist.set(move.to, currentDist + 1)
      order.push(move.to)
    }
  }

  if (!dist.has(toSlug)) return null

  // 2) Entre as arestas que respeitam a distância mínima (dist[next] = dist[cur]+1),
  // escolhe por nó a que minimiza a contagem acumulada de passos de fusão.
  const fusionCount = new Map<string, number>([[fromSlug, 0]])
  const predecessor = new Map<string, { from: string } & Omit<Move, 'to'>>()

  for (const current of order) {
    const currentDist = dist.get(current)!
    for (const move of movesFrom(dataset, current)) {
      if (dist.get(move.to) !== currentDist + 1) continue
      const candidate = fusionCount.get(current)! + (move.isFusion ? 1 : 0)
      const best = fusionCount.get(move.to)
      if (best === undefined || candidate < best) {
        fusionCount.set(move.to, candidate)
        predecessor.set(move.to, { from: current, ...move })
      }
    }
  }

  // 3) Reconstrói o caminho de trás para frente.
  const slugPath: string[] = [toSlug]
  const movesUsed: Omit<Move, 'to'>[] = []
  let node = toSlug
  while (node !== fromSlug) {
    const pred = predecessor.get(node)!
    movesUsed.unshift(pred)
    node = pred.from
    slugPath.unshift(node)
  }

  const steps: EvolutionPathStep[] = slugPath.map((slug, i) => {
    const record = dataset[slug]
    const step: EvolutionPathStep = { slug, name: record.name, stage: record.stage }
    if (i > 0) {
      const move = movesUsed[i - 1]
      step.direction = move.direction
      if (move.isFusion && move.partner && dataset[move.partner]) {
        const partnerRecord = dataset[move.partner]
        step.fusionPartner = { slug: move.partner, name: partnerRecord.name, stage: partnerRecord.stage }
      }
    }
    return step
  })

  return { steps }
}
