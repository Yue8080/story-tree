import { useState, useEffect, useCallback } from 'react'
import { api } from '../api'
import TreeNav from './TreeNav'
import NodeContent from './NodeContent'
import WriteNode from './WriteNode'
import ExportModal from './ExportModal'

export default function StoryView({ storyId, user, onBack }) {
  const [story, setStory] = useState(null)
  const [nodes, setNodes] = useState([])
  const [selectedId, setSelectedId] = useState(null)
  const [showWrite, setShowWrite] = useState(false)
  const [writeParentId, setWriteParentId] = useState(null)
  const [showExport, setShowExport] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    load()
  }, [storyId])

  async function load() {
    setLoading(true)
    try {
      const data = await api.getStory(storyId)
      setStory(data)
      setNodes(data.nodes || [])
      // Auto-select root node
      const roots = (data.nodes || []).filter(n => !n.parent_id)
      if (roots.length > 0 && !selectedId) {
        setSelectedId(roots[0].id)
      }
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  const selectedNode = nodes.find(n => n.id === selectedId)

  function handleSelectNode(id) {
    setSelectedId(id)
    setShowWrite(false)
  }

  function handleWrite(parentId) {
    setWriteParentId(parentId)
    setShowWrite(true)
  }

  async function handleSubmitNode(content) {
    await api.addNode(storyId, writeParentId, user.id, content)
    setShowWrite(false)
    setWriteParentId(null)
    await load()
  }

  const childCount = useCallback((nodeId) => {
    return nodes.filter(n => n.parent_id === nodeId).length
  }, [nodes])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-ink/30">加载中...</div>
      </div>
    )
  }

  if (!story) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-ink/40 mb-4">故事不存在</p>
          <button onClick={onBack} className="text-branch text-sm">返回首页</button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="border-b border-branch/10 bg-white/90 backdrop-blur-sm sticky top-0 z-10">
        <div className="px-6 py-3 flex items-center gap-4">
          <button
            onClick={onBack}
            className="text-ink/40 hover:text-ink/70 text-sm transition-colors"
          >
            ← 返回
          </button>
          <div className="flex items-center gap-2">
            <span className="text-xl">🌳</span>
            <h1 className="font-semibold text-ink">{story.title}</h1>
          </div>
          <div className="flex gap-4 text-xs text-ink/30 ml-auto">
            <span>🌿 {nodes.length} 段</span>
            <span>👥 {story.totalAuthors} 人</span>
            <button
              onClick={() => setShowExport(true)}
              className="text-gold hover:text-gold/70 transition-colors font-medium"
            >
              ⭐ 导出最高分路径
            </button>
          </div>
        </div>
      </header>

      {/* Main layout */}
      <div className="flex flex-1 overflow-hidden">
        {/* Tree sidebar */}
        <aside className="w-72 border-r border-branch/10 overflow-y-auto bg-paper/50 flex-shrink-0">
          <div className="p-4">
            <div className="text-xs text-ink/30 mb-3 uppercase tracking-wider">故事枝干</div>
            <TreeNav
              nodes={nodes}
              selectedId={selectedId}
              onSelect={handleSelectNode}
              onWrite={handleWrite}
              childCount={childCount}
              user={user}
            />
          </div>
        </aside>

        {/* Content area */}
        <main className="flex-1 overflow-y-auto">
          {showWrite ? (
            <WriteNode
              parentNode={writeParentId ? nodes.find(n => n.id === writeParentId) : null}
              onSubmit={handleSubmitNode}
              onCancel={() => { setShowWrite(false); setWriteParentId(null) }}
              childCount={writeParentId ? childCount(writeParentId) : 0}
            />
          ) : selectedNode ? (
            <NodeContent
              node={selectedNode}
              user={user}
              onWrite={handleWrite}
              childCount={childCount(selectedNode.id)}
              onRefresh={load}
            />
          ) : (
            <div className="flex items-center justify-center h-full text-ink/30">
              从左侧选择一个节点开始阅读
            </div>
          )}
        </main>
      </div>

      {showExport && (
        <ExportModal
          storyId={storyId}
          onClose={() => setShowExport(false)}
        />
      )}
    </div>
  )
}
