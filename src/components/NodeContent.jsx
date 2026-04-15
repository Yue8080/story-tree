import { useState, useEffect } from 'react'
import { api } from '../api'
import Rating from './Rating'

export default function NodeContent({ node, user, onWrite, childCount, onRefresh }) {
  const [userRating, setUserRating] = useState(0)

  useEffect(() => {
    if (user) {
      api.getNodeRating(node.id, user.id).then(data => {
        setUserRating(data.user_rating)
      })
    }
  }, [node.id, user])

  async function handleRate(score) {
    if (!user) return
    await api.rateNode(node.id, user.id, score)
    setUserRating(score)
    onRefresh()
  }

  return (
    <div className="max-w-2xl mx-auto px-8 py-10 fade-in">
      {/* Author & meta */}
      <div className="flex items-center gap-3 mb-6 pb-5 border-b border-branch/10">
        <div className="w-9 h-9 rounded-full bg-branch/10 flex items-center justify-center text-branch text-sm font-medium">
          {node.author_name?.charAt(0).toUpperCase()}
        </div>
        <div>
          <div className="text-sm font-medium text-ink">{node.author_name}</div>
          <div className="text-xs text-ink/30">
            {new Date(node.created_at).toLocaleString('zh-CN', {
              month: 'numeric', day: 'numeric',
              hour: '2-digit', minute: '2-digit'
            })}
          </div>
        </div>
        <div className="ml-auto flex items-center gap-2">
          {node.avg_score > 0 ? (
            <span className="text-xs text-gold">
              ★ {Number(node.avg_score).toFixed(1)} ({node.rating_count})
            </span>
          ) : (
            <span className="text-xs text-ink/25">暂无评分</span>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="prose-container">
        <p className="text-ink leading-loose whitespace-pre-wrap text-[15px]">
          {node.content}
        </p>
      </div>

      {/* Word count */}
      <div className="mt-6 pt-4 border-t border-branch/5">
        <span className="text-xs text-ink/25">{node.content.length} 字</span>
      </div>

      {/* Actions */}
      <div className="mt-8 pt-6 border-t border-branch/10">
        {/* Rating */}
        <div className="mb-5">
          <div className="text-xs text-ink/40 mb-2.5">为这段内容评分</div>
          <Rating value={userRating} onChange={handleRate} />
        </div>

        {/* Write action */}
        <div className="flex items-center gap-3">
          {childCount < 10 ? (
            <button
              onClick={() => onWrite(node.id)}
              className="px-5 py-2.5 bg-branch text-white rounded-xl text-sm font-medium hover:bg-branch/90 transition-all shadow-sm"
            >
              {childCount === 0 ? '✍️ 接着写下去' : '🌿 添加分支'}
            </button>
          ) : (
            <span className="text-sm text-ink/30">已达 10 条分支上限</span>
          )}
          {childCount > 0 && (
            <span className="text-xs text-ink/30">
              此节点已有 {childCount} 条分支
            </span>
          )}
        </div>
      </div>
    </div>
  )
}
