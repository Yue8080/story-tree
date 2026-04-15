import express from 'express'
import cors from 'cors'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'
import * as db from './db.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const app = express()
app.use(cors())
app.use(express.json())

// Serve static files (built frontend)
app.use(express.static(join(__dirname, 'dist')))

// ============ User API ============

app.post('/api/users', (req, res) => {
  try {
    const { nickname } = req.body
    if (!nickname || nickname.trim().length === 0) {
      return res.status(400).json({ error: '请输入昵称' })
    }
    const user = db.getUserOrCreate(nickname.trim())
    res.json(user)
  } catch (e) {
    res.status(500).json({ error: e.message })
  }
})

// ============ Stories API ============

app.get('/api/stories', (req, res) => {
  try {
    const stories = db.listStories()
    // Get rating info for each story
    const enriched = stories.map(s => {
      const stats = db.getStoryStats(s.id)
      return { ...s, ...stats }
    })
    res.json(enriched)
  } catch (e) {
    res.status(500).json({ error: e.message })
  }
})

app.post('/api/stories', (req, res) => {
  try {
    const { title, authorId, content } = req.body
    if (!title || !authorId || !content) {
      return res.status(400).json({ error: '缺少必要字段' })
    }
    if (content.length > 3000) {
      return res.status(400).json({ error: '内容不能超过 3000 字' })
    }
    const story = db.createStory(title, authorId, content)
    res.json(story)
  } catch (e) {
    res.status(500).json({ error: e.message })
  }
})

app.get('/api/stories/:id', (req, res) => {
  try {
    const story = db.getStory(req.params.id)
    if (!story) return res.status(404).json({ error: '故事不存在' })
    const nodes = db.getStoryNodes(req.params.id)
    const stats = db.getStoryStats(req.params.id)

    // Get ratings for each node
    const nodesWithRating = nodes.map(n => {
      const rating = db.getNodeRating(n.id)
      return { ...n, avg_score: rating.avg_score, rating_count: rating.count }
    })

    res.json({ ...story, nodes: nodesWithRating, ...stats })
  } catch (e) {
    res.status(500).json({ error: e.message })
  }
})

app.delete('/api/stories/:id', (req, res) => {
  try {
    db.deleteStory(req.params.id)
    res.json({ ok: true })
  } catch (e) {
    res.status(500).json({ error: e.message })
  }
})

// ============ Nodes API ============

app.post('/api/stories/:id/nodes', (req, res) => {
  try {
    const { parentId, authorId, content } = req.body
    if (!authorId || !content) {
      return res.status(400).json({ error: '缺少必要字段' })
    }
    if (content.length > 3000) {
      return res.status(400).json({ error: '内容不能超过 3000 字' })
    }
    if (content.trim().length === 0) {
      return res.status(400).json({ error: '内容不能为空' })
    }
    const node = db.addChildNode(req.params.id, parentId, authorId, content)
    const rating = db.getNodeRating(node.id)
    res.json({ ...node, avg_score: rating.avg_score, rating_count: rating.count })
  } catch (e) {
    res.status(400).json({ error: e.message })
  }
})

// ============ Rating API ============

app.post('/api/nodes/:id/rate', (req, res) => {
  try {
    const { userId, score } = req.body
    if (!userId || !score) return res.status(400).json({ error: '缺少必要字段' })
    if (score < 1 || score > 5) return res.status(400).json({ error: '评分必须在 1-5 之间' })
    db.rateNode(req.params.id, userId, score)
    const rating = db.getNodeRating(req.params.id)
    res.json(rating)
  } catch (e) {
    res.status(500).json({ error: e.message })
  }
})

app.get('/api/nodes/:id/rating', (req, res) => {
  try {
    const { userId } = req.query
    const rating = db.getNodeRating(req.params.id)
    const userRating = userId ? db.getUserRating(req.params.id, userId) : 0
    res.json({ ...rating, user_rating: userRating })
  } catch (e) {
    res.status(500).json({ error: e.message })
  }
})

// ============ Best Path API ============

app.get('/api/stories/:id/best-path', (req, res) => {
  try {
    const result = db.findBestPath(req.params.id)
    if (!result) return res.json({ path: [], avgScore: 0 })
    // Enrich path nodes with ratings
    const enrichedPath = result.path.map(n => {
      const rating = db.getNodeRating(n.id)
      return { ...n, avg_score: rating.avg_score, rating_count: rating.count }
    })
    res.json({ path: enrichedPath, avgScore: result.avgScore })
  } catch (e) {
    res.status(500).json({ error: e.message })
  }
})

// ============ SPA fallback ============

app.get('*', (req, res) => {
  res.sendFile(join(__dirname, 'dist', 'index.html'))
})

const PORT = process.env.PORT || 3000
const HOST = '0.0.0.0' // 监听所有网卡，局域网内其他设备可访问

app.listen(PORT, HOST, () => {
  console.log(`🌳 故事树后端运行在 http://localhost:${PORT}`)
  console.log(`   局域网访问: http://${HOST}:${PORT}`)
  console.log(`   其他设备用你电脑的局域网 IP: http://<你的IP>:${PORT}`)
})
