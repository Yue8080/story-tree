import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'
import { randomUUID } from 'crypto'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)
const dataDir = join(__dirname, 'data')
const dbPath = join(dataDir, 'db.json')

function loadDb() {
  if (!existsSync(dbPath)) return { users: [], stories: [], nodes: [], ratings: [] }
  return JSON.parse(readFileSync(dbPath, 'utf-8'))
}

function saveDb(data) {
  if (!existsSync(dataDir)) mkdirSync(dataDir, { recursive: true })
  writeFileSync(dbPath, JSON.stringify(data, null, 2), 'utf-8')
}

function getDb() {
  return loadDb()
}

function withDb(fn) {
  const data = getDb()
  const result = fn(data)
  saveDb(data)
  return result
}

// ==================== Helpers ====================

function genId() {
  return randomUUID()
}

function findById(arr, id) {
  return arr.find(x => x.id === id)
}

// ==================== User ====================

export function getUserOrCreate(nickname) {
  return withDb(data => {
    let user = data.users.find(u => u.nickname === nickname)
    if (!user) {
      user = { id: genId(), nickname, created_at: new Date().toISOString() }
      data.users.push(user)
    }
    return user
  })
}

export function getUser(id) {
  return findById(getDb().users, id)
}

// ==================== Stories ====================

export function createStory(title, authorId, rootContent) {
  return withDb(data => {
    const storyId = genId()
    const nodeId = genId()
    const now = new Date().toISOString()

    const author = data.users.find(u => u.id === authorId) || { nickname: '未知' }

    data.stories.push({ id: storyId, title, created_at: now })
    data.nodes.push({
      id: nodeId,
      story_id: storyId,
      parent_id: null,
      author_id: authorId,
      author_name: author.nickname,
      content: rootContent,
      sort_order: 0,
      created_at: now
    })

    return { id: storyId, title }
  })
}

export function listStories() {
  const data = getDb()
  return data.stories.map(s => {
    const storyNodes = data.nodes.filter(n => n.story_id === s.id)
    const authors = new Set(storyNodes.map(n => n.author_id))
    const storyRatings = data.ratings.filter(r =>
      storyNodes.some(n => n.id === r.node_id)
    )
    return {
      ...s,
      totalNodes: storyNodes.length,
      totalAuthors: authors.size,
      totalRatings: storyRatings.length
    }
  }).sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
}

export function getStory(storyId) {
  return findById(getDb().stories, storyId)
}

export function deleteStory(storyId) {
  return withDb(data => {
    data.stories = data.stories.filter(s => s.id !== storyId)
    const nodeIds = data.nodes.filter(n => n.story_id === storyId).map(n => n.id)
    data.nodes = data.nodes.filter(n => n.story_id !== storyId)
    data.ratings = data.ratings.filter(r => !nodeIds.includes(r.node_id))
  })
}

// ==================== Nodes ====================

export function getStoryNodes(storyId) {
  return getDb().nodes
    .filter(n => n.story_id === storyId)
    .sort((a, b) => new Date(a.created_at) - new Date(b.created_at) || a.sort_order - b.sort_order)
}

export function getNode(nodeId) {
  return findById(getDb().nodes, nodeId)
}

export function addChildNode(storyId, parentId, authorId, content) {
  return withDb(data => {
    if (parentId) {
      const siblingCount = data.nodes.filter(n => n.parent_id === parentId).length
      if (siblingCount >= 10) {
        throw new Error('该节点已有 10 条分支，无法继续添加')
      }
    }

    const author = data.users.find(u => u.id === authorId) || { nickname: '未知' }
    const siblings = data.nodes.filter(n => n.parent_id === parentId)
    const maxSort = siblings.reduce((m, n) => Math.max(m, n.sort_order), -1)

    const nodeId = genId()
    const now = new Date().toISOString()
    const node = {
      id: nodeId,
      story_id: storyId,
      parent_id: parentId,
      author_id: authorId,
      author_name: author.nickname,
      content,
      sort_order: maxSort + 1,
      created_at: now
    }
    data.nodes.push(node)
    return node
  })
}

export function getChildCount(nodeId) {
  return getDb().nodes.filter(n => n.parent_id === nodeId).length
}

// ==================== Ratings ====================

export function rateNode(nodeId, userId, score) {
  return withDb(data => {
    const existing = data.ratings.find(r => r.node_id === nodeId && r.user_id === userId)
    if (existing) {
      existing.score = score
    } else {
      data.ratings.push({ id: genId(), node_id: nodeId, user_id: userId, score, created_at: new Date().toISOString() })
    }
  })
}

export function getNodeRating(nodeId) {
  const ratings = getDb().ratings.filter(r => r.node_id === nodeId)
  if (ratings.length === 0) return { avg_score: 0, count: 0 }
  return {
    avg_score: ratings.reduce((s, r) => s + r.score, 0) / ratings.length,
    count: ratings.length
  }
}

export function getUserRating(nodeId, userId) {
  const r = getDb().ratings.find(r => r.node_id === nodeId && r.user_id === userId)
  return r ? r.score : 0
}

// ==================== Best Path ====================

export function findBestPath(storyId) {
  const data = getDb()
  const nodes = data.nodes.filter(n => n.story_id === storyId)

  // Build rating map
  const ratingMap = {}
  for (const r of data.ratings) {
    if (!ratingMap[r.node_id]) ratingMap[r.node_id] = []
    ratingMap[r.node_id].push(r.score)
  }
  const nodeAvg = {}
  for (const [id, scores] of Object.entries(ratingMap)) {
    nodeAvg[id] = scores.reduce((a, b) => a + b, 0) / scores.length
  }

  // Build tree
  const nodeMap = {}
  for (const n of nodes) {
    nodeMap[n.id] = { ...n, children: [] }
  }
  for (const n of nodes) {
    if (n.parent_id && nodeMap[n.parent_id]) {
      nodeMap[n.parent_id].children.push(n.id)
    }
  }

  const roots = nodes.filter(n => !n.parent_id)
  if (roots.length === 0) return null

  let bestPath = null
  let bestAvg = -1

  function dfs(nodeId, path) {
    const node = nodeMap[nodeId]
    if (!node) return

    const currentPath = [...path, node]
    const children = node.children

    if (children.length === 0) {
      const ratedNodes = currentPath.filter(n => nodeAvg[n.id] !== undefined)
      const avg = ratedNodes.length > 0
        ? ratedNodes.reduce((s, n) => s + nodeAvg[n.id], 0) / ratedNodes.length
        : 0

      if (avg > bestAvg || bestPath === null) {
        bestAvg = avg
        bestPath = currentPath
      }
    } else {
      for (const childId of children) {
        dfs(childId, currentPath)
      }
    }
  }

  for (const root of roots) {
    dfs(root.id, [])
  }

  return bestPath ? { path: bestPath, avgScore: bestAvg } : null
}

export function getStoryStats(storyId) {
  const data = getDb()
  const storyNodes = data.nodes.filter(n => n.story_id === storyId)
  const authors = new Set(storyNodes.map(n => n.author_id))
  const storyRatings = data.ratings.filter(r => storyNodes.some(n => n.id === r.node_id))
  return {
    totalNodes: storyNodes.length,
    totalAuthors: authors.size,
    totalRatings: storyRatings.length
  }
}
