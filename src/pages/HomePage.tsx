import { Link } from 'react-router'
import './HomePage.css'

export function HomePage() {
  return (
    <main className="home-page">
      <h1>Guia de Evolução — Digimon Time Stranger</h1>
      <p>O que você quer fazer?</p>
      <nav className="home-page__options">
        <Link to="/arvore" className="home-page__option">
          <span className="home-page__option-title">Árvore de ancestrais</span>
          <span className="home-page__option-desc">
            Escolha um Digimon e veja todas as evoluções anteriores possíveis até ele.
          </span>
        </Link>
        <Link to="/caminho" className="home-page__option">
          <span className="home-page__option-title">Caminho de evolução</span>
          <span className="home-page__option-desc">
            Diga qual Digimon você tem e qual quer virar, e veja o caminho mais curto.
          </span>
        </Link>
      </nav>
    </main>
  )
}
