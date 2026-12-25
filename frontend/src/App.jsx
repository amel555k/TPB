import { useCallback, useEffect, useState } from 'react'
import { apiRequest } from './api.js'
import LoginPage from './pages/LoginPage.jsx'
import ProjectsPage from './pages/ProjectsPage.jsx'
import './App.css'

function App() {
  const [theme, setTheme] = useState(() => (
    localStorage.getItem('tpb-theme') === 'dark' ? 'dark' : 'light'
  ))
  const [user, setUser] = useState(undefined)
  const [isSigningOut, setIsSigningOut] = useState(false)
  const [signOutError, setSignOutError] = useState('')
  const clearSession = useCallback(() => setUser(null), [])

  // Pri osvježavanju stranice backend provjerava postoji li još aktivna sesija.
  useEffect(() => {
    const controller = new AbortController()

    apiRequest('/auth/me', { signal: controller.signal })
      .then((sessionUser) => {
        if (!controller.signal.aborted) setUser(sessionUser)
      })
      .catch(() => {
        if (!controller.signal.aborted) setUser(null)
      })

    return () => controller.abort()
  }, [])

  const nextTheme = theme === 'light' ? 'dark' : 'light'

  function toggleTheme() {
    localStorage.setItem('tpb-theme', nextTheme)
    setTheme(nextTheme)
  }

  async function signOut() {
    setIsSigningOut(true)
    setSignOutError('')

    try {
      await apiRequest('/auth/logout', { method: 'POST' })
      clearSession()
    } catch (error) {
      if (error.status === 401) {
        clearSession()
      } else {
        setSignOutError('Odjava trenutno nije dostupna. Pokušajte ponovo.')
      }
    } finally {
      setIsSigningOut(false)
    }
  }

  return (
    <div className="app-shell" data-theme={theme}>
      <header className="app-header">
        <a className="brand" href="/" aria-label="TPB početna">
          <span className="brand-mark">T.P.B.</span>
          <span className="brand-desktop">Task &amp; Project Board</span>
          <span className="brand-mobile">Radni prostor</span>
        </a>
        <div className="header-actions">
          <button className="theme-switch" type="button" role="switch" aria-label="Tamna tema"
            aria-checked={theme === 'dark'} onClick={toggleTheme}>
            <span className="icon icon--sun" aria-hidden="true" />
            <span className="icon icon--moon" aria-hidden="true" />
          </button>
          {user && (
            <button className="theme-button" type="button" onClick={signOut} disabled={isSigningOut}>
              {isSigningOut ? 'Odjava…' : 'Odjava'}
            </button>
          )}
        </div>
      </header>
      {user ? (
        <ProjectsPage user={user} signOutError={signOutError} onSessionExpired={clearSession} />
      ) : (
        <LoginPage isCheckingSession={user === undefined} onSignIn={setUser} />
      )}
    </div>
  )
}

export default App
