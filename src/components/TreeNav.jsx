import { useState } from 'react'

function TreeNodeItem({ node, nodes, depth, selectedId, onSelect, onWrite, childCount }) {
  const [expanded, setExpanded] = useState(depth < 2)
  const children = nodes.filter(n => n.parent_id === node.id)
  const isSelected = selectedId === node.id
  const isLeaf = children.length === 0
  const maxBranches = childCount(node.id)

  const preview = node.content.length > 40
    ? node.content.slice(0, 40) + '...'
    : node.content

  return (
    <div>
      <div
        className={`group flex items-center gap-1.5 px-2 py-1.5 rounded-lg cursor-pointer transition-all text-sm ${
          isSelected
            ? 'bg-branch/10 text-branch font-medium'
            : 'text-ink/60 hover:bg-branch/5 hover:text-ink/80'
        }`}
        style={{ paddingLeft: `${depth * 20 + 8}px` }}
        onClick={() => onSelect(node.id)}
      >
        {/* Expand/collapse for non-leaf */}
        {isLeaf ? (
          <span className="w-5 h-5 flex-shrink-0 flex items-center justify-center text-xs">
            {isLeaf && '•'}
          </span>
        ) : (
          <button
            onClick={e => { e.stopPropagation(); setExpanded(v => !v) }}
            className="w-5 h-5 flex-shrink-0 flex items-center justify-center text-xs hover:bg-branch/10 rounded transition-colors"
          >
            {expanded ? '−' : '+'}
          </button>
        )}

        {/* Star indicator */}
        {node.avg_score > 0 && (
          <span className="text-gold text-xs flex-shrink-0">★</span>
        )}

        {/* Preview */}
        <span className="flex-1 truncate text-xs leading-tight">{preview}</span>

        {/* Author */}
        <span className="text-ink/25 text-xs flex-shrink-0 truncate max-w-[50px]">
          {node.author_name}
        </span>
      </div>

      {/* Children */}
      {expanded && children.map(child => (
        <TreeNodeItem
          key={child.id}
          node={child}
          nodes={nodes}
          depth={depth + 1}
          selectedId={selectedId}
          onSelect={onSelect}
          onWrite={onWrite}
          childCount={childCount}
        />
      ))}
    </div>
  )
}

export default function TreeNav({ nodes, selectedId, onSelect, onWrite, childCount, user }) {
  const roots = nodes.filter(n => !n.parent_id)

  return (
    <div className="space-y-0.5">
      {roots.length === 0 && (
        <p className="text-xs text-ink/30 text-center py-8">暂无内容</p>
      )}
      {roots.map(root => (
        <TreeNodeItem
          key={root.id}
          node={root}
          nodes={nodes}
          depth={0}
          selectedId={selectedId}
          onSelect={onSelect}
          onWrite={onWrite}
          childCount={childCount}
        />
      ))}
    </div>
  )
}
