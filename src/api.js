const API_BASE = `${window.location.origin}/api`

export const api = {
  // User
  getUserOrCreate: (nickname) =>
    fetch(`${API_BASE}/users`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nickname })
    }).then(r => r.json()),

  // Stories
  listStories: () => fetch(`${API_BASE}/stories`).then(r => r.json()),
  getStory: (id) => fetch(`${API_BASE}/stories/${id}`).then(r => r.json()),
  createStory: (data) =>
    fetch(`${API_BASE}/stories`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(r => r.json()),

  // Nodes
  getNodes: (storyId) => fetch(`${API_BASE}/stories/${storyId}/nodes`).then(r => r.json()),
  getNode: (nodeId) => fetch(`${API_BASE}/nodes/${nodeId}`).then(r => r.json()),
  addNode: (storyId, data) =>
    fetch(`${API_BASE}/stories/${storyId}/nodes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(r => r.json()),

  // Ratings
  rateNode: (nodeId, userId, score) =>
    fetch(`${API_BASE}/nodes/${nodeId}/rating`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, score })
    }).then(r => r.json()),

  getNodeRating: (nodeId, userId) =>
    fetch(`${API_BASE}/nodes/${nodeId}/rating?userId=${userId}`).then(r => r.json()),

  // Best path
  getBestPath: (storyId) => fetch(`${API_BASE}/stories/${storyId}/best-path`).then(r => r.json()),
}
