import { useMemo, useState, type FormEvent } from 'react'
import type { DigimonDataset } from '../lib/buildEvolutionTree'
import './DigimonSearch.css'

interface DigimonSearchProps {
  dataset: DigimonDataset
  onSelect: (slug: string) => void
}

export function DigimonSearch({ dataset, onSelect }: DigimonSearchProps) {
  const [query, setQuery] = useState('')
  const [notFound, setNotFound] = useState(false)

  const options = useMemo(
    () =>
      Object.entries(dataset)
        .map(([slug, record]) => ({ slug, name: record.name }))
        .sort((a, b) => a.name.localeCompare(b.name)),
    [dataset],
  )

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const match = options.find(
      (option) => option.name.toLowerCase() === query.trim().toLowerCase(),
    )
    if (match) {
      setNotFound(false)
      setQuery('')
      onSelect(match.slug)
    } else {
      setNotFound(true)
    }
  }

  return (
    <form className="digimon-search" onSubmit={handleSubmit}>
      <label htmlFor="digimon-search-input">Qual Digimon você quer alcançar?</label>
      <div className="digimon-search__row">
        <input
          id="digimon-search-input"
          type="text"
          list="digimon-search-options"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
            setNotFound(false)
          }}
          placeholder="Ex: Alphamon"
          autoComplete="off"
        />
        <datalist id="digimon-search-options">
          {options.map((option) => (
            <option key={option.slug} value={option.name} />
          ))}
        </datalist>
        <button type="submit">Ver árvore</button>
      </div>
      {notFound && (
        <p role="alert" className="digimon-search__error">
          Digimon não encontrado. Escolha um nome da lista.
        </p>
      )}
    </form>
  )
}
