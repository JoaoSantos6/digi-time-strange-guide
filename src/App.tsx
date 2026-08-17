import { useState } from 'react'
import digimonsData from './data/digimons.json'
import { buildEvolutionTree, type DigimonDataset, type EvolutionTreeNode } from './lib/buildEvolutionTree'
import { DigimonSearch } from './components/DigimonSearch'
import { EvolutionTree } from './components/EvolutionTree'
import './App.css'

const dataset = digimonsData as DigimonDataset

function App() {
  const [tree, setTree] = useState<EvolutionTreeNode | null>(null)

  function handleSelect(slug: string) {
    setTree(buildEvolutionTree(dataset, slug))
  }

  return (
    <main>
      <h1>Guia de Evolução — Digimon Time Stranger</h1>
      <DigimonSearch dataset={dataset} onSelect={handleSelect} />
      {tree && <EvolutionTree root={tree} />}
    </main>
  )
}

export default App
