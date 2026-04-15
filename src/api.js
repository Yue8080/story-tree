const BASE = '/api'

async function request(url, options = {}) {
  const res = await fetch(`${BASE}${url}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error || '请求失败')
  return data
}

export const api = {
  // User
  createUser: (nickname) => request('/users', { method: 'POST', body: JSON.stringify({ nickname }) }),

  // Stories
  listStories: () => request('/stories'),
  createStory: (title, authorId, content) =>
    request('/stories', { method: 'POST', body: JSON.stringify({ title, authorId, content }) }),
  getStory: (id) => request(`/stories/${id}`),
  deleteStory: (id) => request(`/stories/${id}`, { method: 'DELETE' }),

  // Nodes
  addNode: (storyId, parentId, authorId, content) =>
    request(`/stories/${storyId}/nodes`, { method: 'POST', body: JSON.stringify({ parentId, authorId, content }) }),

  // Ratings
  rateNode: (nodeId, userId, score) =>
    request(`/nodes/${nodeId}/rate`, { method: 'POST', body: JSON.stringify({ userId, score }) }),
  getNodeRating: (nodeId, userId) => request(`/nodes/${nodeId}/rating?userId=${userId}`),

  // Best Path
  getBestPath: (storyId) => request(`/stories/${storyId}/best-path`),
}
