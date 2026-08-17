import { describe, expect, it } from 'vitest'
import { buildEvolutionTree, type DigimonDataset } from './buildEvolutionTree'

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
        evolvesFrom: ['grademon', 'dorugreymon'],
        evolvesTo: [],
      },
    }

    const tree = buildEvolutionTree(dataset, 'alphamon')

    expect(tree.parents.map((p) => p.slug).sort()).toEqual(['dorugreymon', 'grademon'])
    expect(tree.parents.every((p) => p.parents.length === 0)).toBe(true)
  })

  it('desce recursivamente por múltiplos níveis até os Digimons bebê', () => {
    const dataset: DigimonDataset = {
      koromon: { name: 'Koromon', stage: 'In-Training II', evolvesFrom: ['botamon'], evolvesTo: ['agumon'] },
      botamon: { name: 'Botamon', stage: 'In-Training I', evolvesFrom: [], evolvesTo: ['koromon'] },
      agumon: { name: 'Agumon', stage: 'Rookie', evolvesFrom: ['koromon'], evolvesTo: ['greymon'] },
      greymon: { name: 'Greymon', stage: 'Champion', evolvesFrom: ['agumon'], evolvesTo: [] },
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
      a: { name: 'A', stage: 'Rookie', evolvesFrom: ['b'], evolvesTo: [] },
      b: { name: 'B', stage: 'Rookie', evolvesFrom: ['a'], evolvesTo: [] },
    }

    const tree = buildEvolutionTree(dataset, 'a')

    // 'a' -> parents: [b] -> parents: [] (corta antes de reentrar em 'a')
    expect(tree.slug).toBe('a')
    expect(tree.parents[0].slug).toBe('b')
    expect(tree.parents[0].parents).toEqual([])
  })

  it('ignora referências de evolvesFrom que apontam para slugs ausentes do dataset', () => {
    const dataset: DigimonDataset = {
      agumon: { name: 'Agumon', stage: 'Rookie', evolvesFrom: ['fantasma'], evolvesTo: [] },
    }

    const tree = buildEvolutionTree(dataset, 'agumon')

    expect(tree.parents).toEqual([])
  })
})
