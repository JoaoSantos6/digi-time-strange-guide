import { Link } from 'react-router'
import './AncestorTreePage.css'

export function EvolutionPathPage() {
  return (
    <main>
      <Link to="/" className="back-link">
        ← Home
      </Link>
      <h1>Caminho de evolução</h1>
      <p>Em construção.</p>
    </main>
  )
}
