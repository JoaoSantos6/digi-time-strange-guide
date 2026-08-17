import type { SyntheticEvent } from 'react'
import type { EvolutionTreeNode } from '../lib/buildEvolutionTree'
import { getDigimonImageUrl } from '../lib/digimonImage'
import './EvolutionTree.css'

function hideOnError(e: SyntheticEvent<HTMLImageElement>) {
  e.currentTarget.style.display = 'none'
}

interface EvolutionTreeProps {
  root: EvolutionTreeNode
}

function TreeNode({ node }: { node: EvolutionTreeNode }) {
  // Passo de fusão: renderiza um nó sintético "+" cujos "pais" são os dois
  // parceiros — reaproveita o mesmo mecanismo de conectores de múltiplos irmãos
  // usado para evoluções normais, então o "+" fica corretamente centralizado
  // entre as duas subárvores (em vez de o conector do nó acima apontar para o
  // meio da caixa combinada, que fica torto quando um dos lados é bem mais largo).
  if (node.fusionPartner) {
    const { fusionPartner, ...primary } = node
    return (
      <div className="tree-node">
        <div className="tree-node__card tree-node__card--fusion-sign" aria-hidden="true">
          +
        </div>
        <div className="tree-node__parents">
          <TreeNode node={primary} />
          <TreeNode node={fusionPartner} />
        </div>
      </div>
    )
  }

  const hasParents = node.parents.length > 0

  return (
    <div className="tree-node">
      <div className="tree-node__card">
        <img
          className="tree-node__image"
          src={getDigimonImageUrl(node.slug)}
          alt=""
          loading="lazy"
          onError={hideOnError}
        />
        <span className="tree-node__stage">{node.stage}</span>
        <span className="tree-node__name">{node.name}</span>
      </div>
      {hasParents && (
        <div className="tree-node__parents">
          {node.parents.map((parent) => (
            <TreeNode key={parent.slug} node={parent} />
          ))}
        </div>
      )}
    </div>
  )
}

export function EvolutionTree({ root }: EvolutionTreeProps) {
  return (
    <div className="evolution-tree" aria-label={`Árvore de evolução de ${root.name}`}>
      <TreeNode node={root} />
    </div>
  )
}
