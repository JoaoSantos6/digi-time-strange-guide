import { useState } from 'react'
import digimonsData from './data/digimons.json'
import { buildEvolutionTree, type DigimonDataset, type EvolutionTreeNode } from './lib/buildEvolutionTree'
import { DigimonSearch } from './components/DigimonSearch'
import { EvolutionTree } from './components/EvolutionTree'
import './App.css'

// O JSON importado não preserva os tipos literais do union EvolutionEdge
// (vem como `evolvesFrom: { type: string, ... }[]`), então o cast direto para
// DigimonDataset não tem overlap estrutural suficiente para o TS — passar por
// `unknown` primeiro é o padrão correto aqui (o formato é garantido pelo
// scraper, não há validação de shape em runtime).
const dataset = digimonsData as unknown as DigimonDataset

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
