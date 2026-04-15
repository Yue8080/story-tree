import { useState, useEffect } from 'react'
import { api } from '../api'
import CreateStoryModal from './CreateStoryModal'

export default function Home({ user, onOpenStory, onLogout }) {
  const [stories, setStories] = useState([])
  const [loading, setLoading] = useState(true)
  const [showCreate, setShowCreate] = useState(false)

  useEffect(() => {
    loadStories()
  }, [])

  async function loadStories() {
    setLoading(true)
    try {
      const data = await api.listStories()
      setStories(data)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  async function handleCreate(title, content) {
    await api.createStory(title, user.id, content)
    setShowCreate(false)
    loadStories()
  }

  async function handleDelete(id, e) {
    e.stopPropagation()
    if (!confirm('确定要删除这个故事吗？所有分支和内容都将被删除。')) return
    await api.deleteStory(id)
    loadStories()
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="border-b border-branch/10 bg-white/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🌳</span>
            <h1 className="text-xl font-bold text-branch">故事树</h1>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-ink/50">
              ✍️ <span className="text-ink/70">{user.nickname}</span>
            </span>
            <button
              onClick={onLogout}
              className="text-sm text-ink/40 hover:text-ink/70 transition-colors"
            >
              退出
            </button>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-5xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-lg font-semibold text-ink">所有故事</h2>
            <p className="text-sm text-ink/40 mt-1">{stories.length} 个故事在生长</p>
          </div>
          <button
            onClick={() => setShowCreate(true)}
            className="px-5 py-2.5 bg-branch text-white rounded-xl text-sm font-medium hover:bg-branch/90 transition-all shadow-sm hover:shadow-md"
          >
            ✨ 新建故事
          </button>
        </div>

        {loading ? (
          <div className="text-center py-20 text-ink/30">加载中...</div>
        ) : stories.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">🌱</div>
            <p className="text-ink/40 mb-2">还没有故事</p>
            <p className="text-ink/30 text-sm">点击右上角按钮，种下第一棵故事树</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {stories.map(story => (
              <div
                key={story.id}
                onClick={() => onOpenStory(story.id)}
                className="bg-white rounded-xl border border-branch/10 p-5 cursor-pointer hover:border-branch/25 hover:shadow-md transition-all group"
              >
                <div className="flex items-start justify-between">
                  <h3 className="font-semibold text-ink group-hover:text-branch transition-colors line-clamp-1">
                    {story.title}
                  </h3>
                  <button
                    onClick={e => handleDelete(story.id, e)}
                    className="text-ink/20 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all ml-2 text-sm"
                    title="删除"
                  >
                    ✕
                  </button>
                </div>
                <div className="flex gap-4 mt-3 text-xs text-ink/40">
                  <span>🌿 {story.totalNodes || 0} 段</span>
                  <span>👥 {(story.totalAuthors || 0)} 人</span>
                  <span>⭐ {story.totalRatings || 0} 评</span>
                </div>
                <div className="text-xs text-ink/30 mt-2">
                  {new Date(story.created_at).toLocaleDateString('zh-CN')}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {showCreate && (
        <CreateStoryModal
          userId={user.id}
          onSubmit={handleCreate}
          onClose={() => setShowCreate(false)}
        />
      )}
    </div>
  )
}
