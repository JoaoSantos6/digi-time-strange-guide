import { describe, expect, it } from 'vitest'
import { findEvolutionPath } from './findEvolutionPath'
import type { DigimonDataset, EvolutionEdge } from './buildEvolutionTree'

function single(from: string): EvolutionEdge {
  return { type: 'single', from }
}

function fusion(a: string, b: string): EvolutionEdge {
  return { type: 'fusion', partners: [a, b] }
}

describe('findEvolutionPath', () => {
  it('retorna caminho direto sem fusão', () => {
    const dataset: DigimonDataset = {
      botamon: { name: 'Botamon', stage: 'In-Training I', evolvesFrom: [], evolvesTo: ['koromon'] },
      koromon: { name: 'Koromon', stage: 'In-Training II', evolvesFrom: [single('botamon')], evolvesTo: ['agumon'] },
      agumon: { name: 'Agumon', stage: 'Rookie', evolvesFrom: [single('koromon')], evolvesTo: ['greymon'] },
      greymon: { name: 'Greymon', stage: 'Champion', evolvesFrom: [single('agumon')], evolvesTo: [] },
    }

    const result = findEvolutionPath(dataset, 'botamon', 'greymon')

    expect(result?.steps.map((s) => s.slug)).toEqual(['botamon', 'koromon', 'agumon', 'greymon'])
    expect(result?.steps.every((s) => !s.fusionPartner)).toBe(true)
  })

  it('retorna caminho de 1 passo quando o alvo já é o Digimon atual', () => {
    const dataset: DigimonDataset = {
      agumon: { name: 'Agumon', stage: 'Rookie', evolvesFrom: [], evolvesTo: [] },
    }

    const result = findEvolutionPath(dataset, 'agumon', 'agumon')

    expect(result?.steps).toEqual([{ slug: 'agumon', name: 'Agumon', stage: 'Rookie' }])
  })

  it('inclui o passo de fusão com o parceiro correto', () => {
    const dataset: DigimonDataset = {
      agumon: { name: 'Agumon', stage: 'Rookie', evolvesFrom: [], evolvesTo: ['wargreymon'] },
      gabumon: { name: 'Gabumon', stage: 'Rookie', evolvesFrom: [], evolvesTo: ['metalgarurumon'] },
      wargreymon: { name: 'WarGreymon', stage: 'Mega', evolvesFrom: [single('agumon')], evolvesTo: ['omnimon'] },
      metalgarurumon: { name: 'MetalGarurumon', stage: 'Mega', evolvesFrom: [single('gabumon')], evolvesTo: ['omnimon'] },
      omnimon: {
        name: 'Omnimon',
        stage: 'Mega +',
        evolvesFrom: [fusion('wargreymon', 'metalgarurumon')],
        evolvesTo: [],
      },
    }

    const result = findEvolutionPath(dataset, 'agumon', 'omnimon')

    expect(result?.steps.map((s) => s.slug)).toEqual(['agumon', 'wargreymon', 'omnimon'])
    const omnimonStep = result?.steps.at(-1)
    expect(omnimonStep?.fusionPartner?.slug).toBe('metalgarurumon')
  })

  it('desempata priorizando o caminho sem fusão quando há empate de tamanho', () => {
    const dataset: DigimonDataset = {
      a: { name: 'A', stage: 'Rookie', evolvesFrom: [], evolvesTo: ['b1', 'b2'] },
      partner: { name: 'Partner', stage: 'Rookie', evolvesFrom: [], evolvesTo: ['b1'] },
      b1: { name: 'B1', stage: 'Champion', evolvesFrom: [fusion('a', 'partner')], evolvesTo: ['c'] },
      b2: { name: 'B2', stage: 'Champion', evolvesFrom: [single('a')], evolvesTo: ['c'] },
      c: { name: 'C', stage: 'Ultimate', evolvesFrom: [single('b1'), single('b2')], evolvesTo: [] },
    }

    const result = findEvolutionPath(dataset, 'a', 'c')

    // ambos os caminhos (via b1-fusao ou via b2-single) tem 2 passos; deve escolher b2 (sem fusao)
    expect(result?.steps.map((s) => s.slug)).toEqual(['a', 'b2', 'c'])
    expect(result?.steps.every((s) => !s.fusionPartner)).toBe(true)
  })

  it('de-digivolui para trocar de ramificação quando necessário (bug real: Patamon -> Apollomon)', () => {
    // Cenário real: Patamon só evolui "pra frente" para angemon/pegasusmon/etc,
    // nenhum dos quais leva a Apollomon. Mas Patamon pode DE-digivoluir de volta
    // para Tokomon, que também pode evoluir para Coronamon — de onde se chega a
    // Apollomon. Sem considerar o passo pra trás, não existiria caminho.
    const dataset: DigimonDataset = {
      tokomon: { name: 'Tokomon', stage: 'In-Training II', evolvesFrom: [], evolvesTo: ['patamon', 'coronamon'] },
      patamon: { name: 'Patamon', stage: 'Rookie', evolvesFrom: [single('tokomon')], evolvesTo: ['angemon'] },
      angemon: { name: 'Angemon', stage: 'Champion', evolvesFrom: [single('patamon')], evolvesTo: [] },
      coronamon: { name: 'Coronamon', stage: 'Rookie', evolvesFrom: [single('tokomon')], evolvesTo: ['flaremon'] },
      flaremon: { name: 'Flaremon', stage: 'Champion', evolvesFrom: [single('coronamon')], evolvesTo: ['apollomon'] },
      apollomon: { name: 'Apollomon', stage: 'Mega', evolvesFrom: [single('flaremon')], evolvesTo: [] },
    }

    const result = findEvolutionPath(dataset, 'patamon', 'apollomon')

    expect(result?.steps.map((s) => s.slug)).toEqual([
      'patamon',
      'tokomon',
      'coronamon',
      'flaremon',
      'apollomon',
    ])
    expect(result?.steps[1].direction).toBe('de-digivolve')
    expect(result?.steps[2].direction).toBe('evolve')
  })

  it('retorna null quando não existe caminho possível', () => {
    const dataset: DigimonDataset = {
      agumon: { name: 'Agumon', stage: 'Rookie', evolvesFrom: [], evolvesTo: [] },
      gabumon: { name: 'Gabumon', stage: 'Rookie', evolvesFrom: [], evolvesTo: [] },
    }

    const result = findEvolutionPath(dataset, 'agumon', 'gabumon')

    expect(result).toBeNull()
  })

  it('retorna null para slugs inexistentes no dataset', () => {
    const dataset: DigimonDataset = {
      agumon: { name: 'Agumon', stage: 'Rookie', evolvesFrom: [], evolvesTo: [] },
    }

    expect(findEvolutionPath(dataset, 'agumon', 'fantasma')).toBeNull()
    expect(findEvolutionPath(dataset, 'fantasma', 'agumon')).toBeNull()
  })
})
