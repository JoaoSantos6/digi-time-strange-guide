import type { ReactNode } from 'react'
import type { EvolutionPathStep } from '../lib/findEvolutionPath'
import './EvolutionPath.css'

interface EvolutionPathProps {
  steps: EvolutionPathStep[]
}

function PathCard({ name, stage }: { name: string; stage: string }) {
  return (
    <div className="path-card">
      <span className="path-card__stage">{stage}</span>
      <span className="path-card__name">{name}</span>
    </div>
  )
}

export function EvolutionPath({ steps }: EvolutionPathProps) {
  const cells: ReactNode[] = []

  steps.forEach((step, i) => {
    cells.push(<PathCard key={step.slug} name={step.name} stage={step.stage} />)

    const nextStep = steps[i + 1]
    if (nextStep) {
      if (nextStep.fusionPartner) {
        cells.push(
          <span key={`plus-${nextStep.slug}`} className="evolution-path__sign" aria-hidden="true">
            +
          </span>,
        )
        cells.push(
          <PathCard
            key={`partner-${nextStep.slug}`}
            name={nextStep.fusionPartner.name}
            stage={nextStep.fusionPartner.stage}
          />,
        )
      }
      cells.push(
        <span key={`arrow-${nextStep.slug}`} className="evolution-path__arrow" aria-hidden="true">
          →
        </span>,
      )
    }
  })

  return (
    <div className="evolution-path" aria-label="Caminho de evolução">
      {cells}
    </div>
  )
}
