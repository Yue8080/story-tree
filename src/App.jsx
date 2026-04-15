import { useState, useEffect } from 'react'
import { api } from './api'
import Home from './components/Home'
import StoryView from './components/StoryView'
import NicknameModal from './components/NicknameModal'

export default function App() {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('storytree_user'))
    } catch { return null }
  })
  const [currentStory, setCurrentStory] = useState(null)

  // Auto-login from localStorage
  useEffect(() => {
    if (user) {
      api.createUser(user.nickname).then(setUser)
    }
  }, [])

  function handleLogin(nickname) {
    return api.createUser(nickname).then(u => {
      setUser(u)
      localStorage.setItem('storytree_user', JSON.stringify(u))
    })
  }

  function handleLogout() {
    setUser(null)
    localStorage.removeItem('storytree_user')
  }

  if (!user) {
    return <NicknameModal onSubmit={handleLogin} />
  }

  if (currentStory) {
    return (
      <StoryView
        storyId={currentStory}
        user={user}
        onBack={() => setCurrentStory(null)}
      />
    )
  }

  return (
    <Home
      user={user}
      onOpenStory={setCurrentStory}
      onLogout={handleLogout}
    />
  )
}
