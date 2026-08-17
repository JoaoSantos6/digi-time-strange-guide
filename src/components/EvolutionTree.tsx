import type { EvolutionTreeNode } from '../lib/buildEvolutionTree'
import './EvolutionTree.css'

interface EvolutionTreeProps {
  root: EvolutionTreeNode
}

function TreeNode({ node }: { node: EvolutionTreeNode }) {
  const hasParents = node.parents.length > 0

  return (
    <div className="tree-node">
      <div className="tree-node__card">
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
