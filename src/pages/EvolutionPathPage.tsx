import { useState } from 'react'
import { Link } from 'react-router'
import { dataset } from '../data/dataset'
import { findEvolutionPath, type EvolutionPathResult } from '../lib/findEvolutionPath'
import { DigimonSearch } from '../components/DigimonSearch'
import { EvolutionPath } from '../components/EvolutionPath'
import './AncestorTreePage.css'
import './EvolutionPathPage.css'

export function EvolutionPathPage() {
  const [fromSlug, setFromSlug] = useState<string | null>(null)
  const [toSlug, setToSlug] = useState<string | null>(null)
  const [result, setResult] = useState<EvolutionPathResult | 'not-found' | null>(null)

  function handleCalculate() {
    if (!fromSlug || !toSlug) return
    const path = findEvolutionPath(dataset, fromSlug, toSlug)
    setResult(path ?? 'not-found')
  }

  const suggestions = fromSlug ? dataset[fromSlug].evolvesTo : []

  return (
    <main>
      <Link to="/" className="back-link">
        ← Home
      </Link>
      <h1>Caminho de evolução</h1>

      <div className="evolution-path-page__pickers">
        <div>
          <DigimonSearch
            dataset={dataset}
            id="digimon-from-input"
            label="Digimon que você tem"
            buttonLabel="Escolher"
            onSelect={(slug) => {
              setFromSlug(slug)
              setResult(null)
            }}
          />
          {fromSlug && <p className="evolution-path-page__selected">Selecionado: {dataset[fromSlug].name}</p>}
        </div>
        <div>
          <DigimonSearch
            dataset={dataset}
            id="digimon-to-input"
            label="Digimon que você quer virar"
            buttonLabel="Escolher"
            onSelect={(slug) => {
              setToSlug(slug)
              setResult(null)
            }}
          />
          {toSlug && <p className="evolution-path-page__selected">Selecionado: {dataset[toSlug].name}</p>}
        </div>
      </div>

      <button type="button" disabled={!fromSlug || !toSlug} onClick={handleCalculate}>
        Calcular caminho
      </button>

      {result === 'not-found' && fromSlug && (
        <div className="evolution-path-page__not-found">
          <p>Não há caminho de evolução conhecido entre esses dois Digimon.</p>
          {suggestions.length > 0 && (
            <p>
              A partir de {dataset[fromSlug].name}, você pode evoluir para:{' '}
              {suggestions.map((slug) => dataset[slug].name).join(', ')}.
            </p>
          )}
        </div>
      )}

      {result && result !== 'not-found' && (
        <>
          <EvolutionPath steps={result.steps} />
          {result.steps.some((s) => s.direction === 'de-digivolve') && (
            <p className="evolution-path-page__legend">
              <span className="evolution-path__arrow evolution-path__arrow--back">↩</span> = de-digivoluir de
              volta para trocar de linha evolutiva
            </p>
          )}
        </>
      )}
    </main>
  )
}
