import { useState } from 'react'

export default function WriteNode({ parentNode, onSubmit, onCancel, childCount }) {
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    if (!content.trim() || content.length > 3000) return
    setLoading(true)
    try {
      await onSubmit(content.trim())
    } finally {
      setLoading(false)
    }
  }

  const isContinuation = childCount === 0
  const remaining = 3000 - content.length
  const warning = remaining < 100

  return (
    <div className="max-w-2xl mx-auto px-8 py-10 fade-in">
      {/* Context header */}
      {parentNode && (
        <div className="mb-6 p-4 bg-branch/5 rounded-xl border border-branch/10">
          <div className="text-xs text-branch/60 mb-1.5 uppercase tracking-wider">
            {isContinuation ? '续写此段' : '从此处分叉'}
          </div>
          <p className="text-sm text-ink/60 italic line-clamp-2">
            {parentNode.content.slice(0, 100)}
            {parentNode.content.length > 100 ? '...' : ''}
          </p>
          <div className="text-xs text-ink/30 mt-1.5">
            作者：{parentNode.author_name}
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="mb-1.5 flex items-center justify-between">
          <label className="text-sm text-ink/60">
            {isContinuation ? '✍️ 接着写下去' : '🌿 添加分支'}
          </label>
          <span className={`text-xs ${warning ? 'text-orange-400' : 'text-ink/30'}`}>
            {content.length} / 3000
          </span>
        </div>

        <textarea
          value={content}
          onChange={e => setContent(e.target.value.slice(0, 3000))}
          placeholder="写下你的续写内容..."
          rows={12}
          className="w-full px-4 py-3 rounded-xl border border-branch/15 focus:border-branch/40 focus:outline-none focus:ring-2 focus:ring-branch/10 text-ink placeholder:text-ink/30 resize-none leading-relaxed text-[15px]"
          autoFocus
        />

        {/* Tips */}
        <div className="mt-3 text-xs text-ink/30 mb-5">
          {isContinuation
            ? '💡 这是该分支的唯一延续，读者将按此顺序阅读'
            : `💡 这是一个新分支。最多可添加 10 条分支，当前已有 ${childCount} 条`}
        </div>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="px-5 py-2.5 rounded-xl border border-branch/15 text-ink/50 hover:bg-paper text-sm transition-colors"
          >
            取消
          </button>
          <button
            type="submit"
            disabled={!content.trim() || content.length > 3000 || loading}
            className="flex-1 py-2.5 bg-branch text-white rounded-xl text-sm font-medium hover:bg-branch/90 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
          >
            {loading ? '提交中...' : '发布续写 ✨'}
          </button>
        </div>
      </form>
    </div>
  )
}
