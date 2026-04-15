import { useState, useEffect } from 'react'
import { api } from '../api'

export default function ExportModal({ storyId, onClose }) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    api.getBestPath(storyId).then(res => {
      setData(res)
      setLoading(false)
    })
  }, [storyId])

  function buildText() {
    if (!data || data.path.length === 0) return ''
    return data.path.map((n, i) => {
      const stars = n.avg_score > 0 ? ` ★${Number(n.avg_score).toFixed(1)}` : ''
      return `[第${i + 1}段 · ${n.author_name}${stars}]\n${n.content}`
    }).join('\n\n——\n\n')
  }

  function handleCopy() {
    const text = buildText()
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  function handleDownload() {
    const text = buildText()
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `故事-${Date.now()}.txt`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[85vh] flex flex-col fade-in">
        {/* Header */}
        <div className="px-6 py-4 border-b border-branch/10 flex items-center justify-between flex-shrink-0">
          <div>
            <h2 className="text-lg font-semibold text-branch">⭐ 最高分路径</h2>
            <p className="text-xs text-ink/40 mt-0.5">
              {data && data.path.length > 0
                ? `${data.path.length} 段 · 平均 ${Number(data.avgScore).toFixed(1)} 星`
                : '计算中...'}
            </p>
          </div>
          <button onClick={onClose} className="text-ink/30 hover:text-ink/60 text-xl">×</button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <div className="text-center py-12 text-ink/30">计算中...</div>
          ) : !data || data.path.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-5xl mb-3">📭</div>
              <p className="text-ink/40">暂无评分数据</p>
              <p className="text-ink/25 text-sm mt-1">为故事打分后再来导出</p>
            </div>
          ) : (
            <div className="space-y-6">
              {data.path.map((node, i) => (
                <div key={node.id} className="relative">
                  {/* Step indicator */}
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-7 h-7 rounded-full bg-branch/10 text-branch text-xs flex items-center justify-center font-medium flex-shrink-0">
                      {i + 1}
                    </div>
                    <div className="text-xs text-ink/40">
                      {node.author_name}
                    </div>
                    {node.avg_score > 0 && (
                      <span className="text-xs text-gold">★ {Number(node.avg_score).toFixed(1)}</span>
                    )}
                  </div>

                  {/* Connector line (except last) */}
                  {i < data.path.length - 1 && (
                    <div className="absolute left-[13px] top-[32px] w-px h-6 bg-branch/10" />
                  )}

                  {/* Content */}
                  <div className="ml-[52px]">
                    <p className="text-ink/80 text-sm leading-relaxed whitespace-pre-wrap">
                      {node.content}
                    </p>
                    <div className="text-xs text-ink/25 mt-1">{node.content.length} 字</div>
                  </div>
                </div>
              ))}

              {/* Summary */}
              <div className="mt-6 p-4 bg-gold/5 rounded-xl border border-gold/20">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-medium text-gold">综合评分</div>
                    <div className="text-xs text-ink/40 mt-0.5">
                      共 {data.path.length} 段 · {data.path.reduce((s, n) => s + n.content.length, 0)} 字
                    </div>
                  </div>
                  <div className="text-3xl text-gold font-bold">
                    ★ {Number(data.avgScore).toFixed(1)}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer actions */}
        {!loading && data && data.path.length > 0 && (
          <div className="px-6 py-4 border-t border-branch/10 flex gap-3 flex-shrink-0">
            <button
              onClick={handleCopy}
              className="flex-1 py-2.5 rounded-xl border border-branch/15 text-branch hover:bg-branch/5 text-sm font-medium transition-colors"
            >
              {copied ? '✓ 已复制' : '📋 复制文本'}
            </button>
            <button
              onClick={handleDownload}
              className="flex-1 py-2.5 bg-branch text-white rounded-xl text-sm font-medium hover:bg-branch/90 transition-all"
            >
              📥 下载 .txt
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
