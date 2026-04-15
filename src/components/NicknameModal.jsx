import { useState } from 'react'

export default function NicknameModal({ onSubmit }) {
  const [nickname, setNickname] = useState('')
  const [loading, setLoading] = useState(false)

  function handleSubmit(e) {
    e.preventDefault()
    if (!nickname.trim()) return
    setLoading(true)
    onSubmit(nickname.trim()).finally(() => setLoading(false))
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-paper via-amber-50/30 to-orange-50/30">
      <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-sm mx-4 fade-in">
        <div className="text-center mb-6">
          <div className="text-5xl mb-3">🌳</div>
          <h1 className="text-2xl font-bold text-branch">故事树</h1>
          <p className="text-ink/50 text-sm mt-1">接力写小说，枝繁叶茂</p>
        </div>
        <form onSubmit={handleSubmit}>
          <label className="block text-sm text-ink/60 mb-2">输入你的笔名</label>
          <input
            type="text"
            value={nickname}
            onChange={e => setNickname(e.target.value)}
            placeholder="给自己起个名字..."
            maxLength={20}
            className="w-full px-4 py-3 rounded-xl border border-branch/20 focus:border-branch/50 focus:outline-none focus:ring-2 focus:ring-branch/10 bg-paper/50 text-ink placeholder:text-ink/30 transition-all"
            autoFocus
          />
          <button
            type="submit"
            disabled={!nickname.trim() || loading}
            className="w-full mt-4 py-3 bg-branch text-white rounded-xl font-medium hover:bg-branch/90 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
          >
            {loading ? '进入中...' : '开始创作'}
          </button>
        </form>
      </div>
    </div>
  )
}
