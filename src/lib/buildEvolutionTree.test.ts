import { describe, expect, it } from 'vitest'
import { buildEvolutionTree, type DigimonDataset, type EvolutionEdge } from './buildEvolutionTree'

function single(from: string): EvolutionEdge {
  return { type: 'single', from }
}

function fusion(a: string, b: string): EvolutionEdge {
  return { type: 'fusion', partners: [a, b] }
}

describe('buildEvolutionTree', () => {
  it('retorna árvore de 1 nó quando o alvo já é um Digimon bebê', () => {
    const dataset: DigimonDataset = {
      kuramon: { name: 'Kuramon', stage: 'In-Training I', evolvesFrom: [], evolvesTo: ['pagumon'] },
    }

    const tree = buildEvolutionTree(dataset, 'kuramon')

    expect(tree).toEqual({
      slug: 'kuramon',
      name: 'Kuramon',
      stage: 'In-Training I',
      parents: [],
    })
  })

  it('inclui todos os pais possíveis quando há múltiplas origens em um nível', () => {
    const dataset: DigimonDataset = {
      grademon: { name: 'Grademon', stage: 'Ultimate', evolvesFrom: [], evolvesTo: ['alphamon'] },
      dorugreymon: { name: 'Dorugreymon', stage: 'Ultimate', evolvesFrom: [], evolvesTo: ['alphamon'] },
      alphamon: {
        name: 'Alphamon',
        stage: 'Mega',
        evolvesFrom: [single('grademon'), single('dorugreymon')],
        evolvesTo: [],
      },
    }

    const tree = buildEvolutionTree(dataset, 'alphamon')

    expect(tree.parents.map((p) => p.slug).sort()).toEqual(['dorugreymon', 'grademon'])
    expect(tree.parents.every((p) => p.parents.length === 0)).toBe(true)
  })

  it('desce recursivamente por múltiplos níveis até os Digimons bebê', () => {
    const dataset: DigimonDataset = {
      koromon: { name: 'Koromon', stage: 'In-Training II', evolvesFrom: [single('botamon')], evolvesTo: ['agumon'] },
      botamon: { name: 'Botamon', stage: 'In-Training I', evolvesFrom: [], evolvesTo: ['koromon'] },
      agumon: { name: 'Agumon', stage: 'Rookie', evolvesFrom: [single('koromon')], evolvesTo: ['greymon'] },
      greymon: { name: 'Greymon', stage: 'Champion', evolvesFrom: [single('agumon')], evolvesTo: [] },
    }

    const tree = buildEvolutionTree(dataset, 'greymon')

    expect(tree.slug).toBe('greymon')
    expect(tree.parents[0].slug).toBe('agumon')
    expect(tree.parents[0].parents[0].slug).toBe('koromon')
    expect(tree.parents[0].parents[0].parents[0]).toEqual({
      slug: 'botamon',
      name: 'Botamon',
      stage: 'In-Training I',
      parents: [],
    })
  })

  it('lança erro para um slug alvo inexistente no dataset', () => {
    const dataset: DigimonDataset = {
      agumon: { name: 'Agumon', stage: 'Rookie', evolvesFrom: [], evolvesTo: [] },
    }

    expect(() => buildEvolutionTree(dataset, 'nao-existe')).toThrow()
  })

  it('não trava em loop infinito quando o dataset tem um ciclo', () => {
    const dataset: DigimonDataset = {
      a: { name: 'A', stage: 'Rookie', evolvesFrom: [single('b')], evolvesTo: [] },
      b: { name: 'B', stage: 'Rookie', evolvesFrom: [single('a')], evolvesTo: [] },
    }

    const tree = buildEvolutionTree(dataset, 'a')

    // 'a' -> parents: [b] -> parents: [] (corta antes de reentrar em 'a')
    expect(tree.slug).toBe('a')
    expect(tree.parents[0].slug).toBe('b')
    expect(tree.parents[0].parents).toEqual([])
  })

  it('ignora referências de evolvesFrom que apontam para slugs ausentes do dataset', () => {
    const dataset: DigimonDataset = {
      agumon: { name: 'Agumon', stage: 'Rookie', evolvesFrom: [single('fantasma')], evolvesTo: [] },
    }

    const tree = buildEvolutionTree(dataset, 'agumon')

    expect(tree.parents).toEqual([])
  })

  it('representa um passo de fusão com fusionPartner, cada lado com sua própria ascendência', () => {
    const dataset: DigimonDataset = {
      koromon: { name: 'Koromon', stage: 'In-Training II', evolvesFrom: [], evolvesTo: ['agumon'] },
      agumon: { name: 'Agumon', stage: 'Rookie', evolvesFrom: [single('koromon')], evolvesTo: [] },
      tsunomon: { name: 'Tsunomon', stage: 'In-Training II', evolvesFrom: [], evolvesTo: ['gabumon'] },
      gabumon: { name: 'Gabumon', stage: 'Rookie', evolvesFrom: [single('tsunomon')], evolvesTo: [] },
      wargreymon: { name: 'WarGreymon', stage: 'Mega', evolvesFrom: [single('agumon')], evolvesTo: ['omnimon'] },
      metalgarurumon: { name: 'MetalGarurumon', stage: 'Mega', evolvesFrom: [single('gabumon')], evolvesTo: ['omnimon'] },
      omnimon: {
        name: 'Omnimon',
        stage: 'Mega +',
        evolvesFrom: [fusion('wargreymon', 'metalgarurumon')],
        evolvesTo: [],
      },
    }

    const tree = buildEvolutionTree(dataset, 'omnimon')

    expect(tree.parents).toHaveLength(1)
    const [fusionStep] = tree.parents
    expect(fusionStep.slug).toBe('wargreymon')
    expect(fusionStep.fusionPartner?.slug).toBe('metalgarurumon')
    // cada lado da fusão desce até seu próprio bebê
    expect(fusionStep.parents[0].parents[0].slug).toBe('koromon')
    expect(fusionStep.fusionPartner?.parents[0].parents[0].slug).toBe('tsunomon')
  })

  it('descarta a fusão inteira se um dos parceiros não existir no dataset', () => {
    const dataset: DigimonDataset = {
      wargreymon: { name: 'WarGreymon', stage: 'Mega', evolvesFrom: [], evolvesTo: ['omnimon'] },
      omnimon: {
        name: 'Omnimon',
        stage: 'Mega +',
        evolvesFrom: [fusion('wargreymon', 'fantasma')],
        evolvesTo: [],
      },
    }

    const tree = buildEvolutionTree(dataset, 'omnimon')

    expect(tree.parents).toEqual([])
  })

  it('descarta a fusão se qualquer parceiro já estiver no caminho atual (proteção contra ciclo)', () => {
    const dataset: DigimonDataset = {
      // 'a' aparece como seu próprio parceiro de fusão — caso degenerado que exercita
      // diretamente a guarda "slug já está no caminho atual", sem depender de outra
      // aresta para reintroduzir o ciclo.
      a: { name: 'A', stage: 'Rookie', evolvesFrom: [fusion('a', 'b')], evolvesTo: [] },
      b: { name: 'B', stage: 'Rookie', evolvesFrom: [], evolvesTo: [] },
    }

    const tree = buildEvolutionTree(dataset, 'a')

    expect(tree.parents).toEqual([])
  })
})
