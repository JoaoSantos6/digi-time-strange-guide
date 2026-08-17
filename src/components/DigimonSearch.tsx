import { useMemo, useState, type FormEvent } from 'react'
import type { DigimonDataset } from '../lib/buildEvolutionTree'
import './DigimonSearch.css'

interface DigimonSearchProps {
  dataset: DigimonDataset
  onSelect: (slug: string) => void
  id?: string
  label?: string
  buttonLabel?: string
}

export function DigimonSearch({
  dataset,
  onSelect,
  id = 'digimon-search-input',
  label = 'Qual Digimon você quer alcançar?',
  buttonLabel = 'Ver árvore',
}: DigimonSearchProps) {
  const [query, setQuery] = useState('')
  const [notFound, setNotFound] = useState(false)
  const optionsListId = `${id}-options`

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
      <label htmlFor={id}>{label}</label>
      <div className="digimon-search__row">
        <input
          id={id}
          type="text"
          list={optionsListId}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
            setNotFound(false)
          }}
          placeholder="Ex: Alphamon"
          autoComplete="off"
        />
        <datalist id={optionsListId}>
          {options.map((option) => (
            <option key={option.slug} value={option.name} />
          ))}
        </datalist>
        <button type="submit">{buttonLabel}</button>
      </div>
      {notFound && (
        <p role="alert" className="digimon-search__error">
          Digimon não encontrado. Escolha um nome da lista.
        </p>
      )}
    </form>
  )
}
