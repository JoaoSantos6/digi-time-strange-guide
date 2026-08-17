import { useState } from 'react'
import { Link } from 'react-router'
import { dataset } from '../data/dataset'
import { buildEvolutionTree, type EvolutionTreeNode } from '../lib/buildEvolutionTree'
import { DigimonSearch } from '../components/DigimonSearch'
import { EvolutionTree } from '../components/EvolutionTree'
import './AncestorTreePage.css'

export function AncestorTreePage() {
  const [tree, setTree] = useState<EvolutionTreeNode | null>(null)

  function handleSelect(slug: string) {
    setTree(buildEvolutionTree(dataset, slug))
  }

  return (
    <main>
      <Link to="/" className="back-link">
        ← Home
      </Link>
      <h1>Guia de Evolução — Digimon Time Stranger</h1>
      <DigimonSearch dataset={dataset} onSelect={handleSelect} />
      {tree && <EvolutionTree root={tree} />}
    </main>
  )
}
