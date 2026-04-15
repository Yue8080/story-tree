import { useState } from 'react'

export default function CreateStoryModal({ userId, onSubmit, onClose }) {
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    if (!title.trim() || !content.trim()) return
    if (content.length > 3000) return
    setLoading(true)
    try {
      await onSubmit(title.trim(), content.trim())
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg fade-in">
        <div className="p-6 border-b border-branch/10">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-branch">🌱 新建故事</h2>
            <button onClick={onClose} className="text-ink/30 hover:text-ink/60 text-xl">×</button>
          </div>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm text-ink/60 mb-1.5">故事标题</label>
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="给故事起个名字..."
              maxLength={50}
              className="w-full px-4 py-2.5 rounded-xl border border-branch/15 focus:border-branch/40 focus:outline-none focus:ring-2 focus:ring-branch/10 text-ink placeholder:text-ink/30"
              autoFocus
            />
          </div>
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-sm text-ink/60">开篇内容</label>
              <span className={`text-xs ${content.length > 3000 ? 'text-red-400' : 'text-ink/30'}`}>
                {content.length} / 3000
              </span>
            </div>
            <textarea
              value={content}
              onChange={e => setContent(e.target.value.slice(0, 3000))}
              placeholder="写下故事的第一个段落..."
              rows={8}
              className="w-full px-4 py-3 rounded-xl border border-branch/15 focus:border-branch/40 focus:outline-none focus:ring-2 focus:ring-branch/10 text-ink placeholder:text-ink/30 resize-none leading-relaxed"
            />
          </div>
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-branch/15 text-ink/50 hover:bg-paper text-sm transition-colors"
            >
              取消
            </button>
            <button
              type="submit"
              disabled={!title.trim() || !content.trim() || content.length > 3000 || loading}
              className="flex-1 py-2.5 bg-branch text-white rounded-xl text-sm font-medium hover:bg-branch/90 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
            >
              {loading ? '创建中...' : '种下种子 🌱'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
