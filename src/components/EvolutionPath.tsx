import type { ReactNode, SyntheticEvent } from 'react'
import type { EvolutionPathStep } from '../lib/findEvolutionPath'
import { getDigimonImageUrl } from '../lib/digimonImage'
import './EvolutionPath.css'

interface EvolutionPathProps {
  steps: EvolutionPathStep[]
}

function hideOnError(e: SyntheticEvent<HTMLImageElement>) {
  e.currentTarget.style.display = 'none'
}

function PathCard({ slug, name, stage }: { slug: string; name: string; stage: string }) {
  return (
    <div className="path-card">
      <img
        className="path-card__image"
        src={getDigimonImageUrl(slug)}
        alt=""
        loading="lazy"
        onError={hideOnError}
      />
      <span className="path-card__stage">{stage}</span>
      <span className="path-card__name">{name}</span>
    </div>
  )
}

export function EvolutionPath({ steps }: EvolutionPathProps) {
  const cells: ReactNode[] = []

  steps.forEach((step, i) => {
    cells.push(<PathCard key={step.slug} slug={step.slug} name={step.name} stage={step.stage} />)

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
            slug={nextStep.fusionPartner.slug}
            name={nextStep.fusionPartner.name}
            stage={nextStep.fusionPartner.stage}
          />,
        )
      }
      const isDeDigivolve = nextStep.direction === 'de-digivolve'
      cells.push(
        <span
          key={`arrow-${nextStep.slug}`}
          className={
            isDeDigivolve ? 'evolution-path__arrow evolution-path__arrow--back' : 'evolution-path__arrow'
          }
          title={isDeDigivolve ? 'De-digivolui de volta para trocar de linha' : undefined}
        >
          {isDeDigivolve ? '↩' : '→'}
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
