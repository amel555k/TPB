import { useEffect, useState } from 'react'
import { apiRequest } from './api.js'
import LoginPage from './pages/LoginPage.jsx'
import './App.css'

function App() {
  const [theme, setTheme] = useState(() => (
    localStorage.getItem('tpb-theme') === 'dark' ? 'dark' : 'light'
  ))
  const [user, setUser] = useState(undefined)
  const [isSigningOut, setIsSigningOut] = useState(false)
  const [signOutError, setSignOutError] = useState('')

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
  const themeLabel = nextTheme === 'dark' ? 'Tamna tema' : 'Svijetla tema'

  function toggleTheme() {
    localStorage.setItem('tpb-theme', nextTheme)
    setTheme(nextTheme)
  }

  async function signOut() {
    setIsSigningOut(true)
    setSignOutError('')

    try {
      await apiRequest('/auth/logout', { method: 'POST' })
      setUser(null)
    } catch (error) {
      if (error.status === 401) {
        setUser(null)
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
        <div className="brand">
          <span className="brand-mark">T.P.B.</span>
          <span className="brand-desktop">Task &amp; Project Board</span>
          <span className="brand-mobile">Radni prostor</span>
        </div>
        <div className="header-actions">
          <button className="theme-button" type="button" onClick={toggleTheme} aria-label={themeLabel}>
            <span className={`icon icon--${nextTheme === 'dark' ? 'moon' : 'sun'}`} aria-hidden="true" />
            <span className="theme-label">{themeLabel}</span>
          </button>
          {user && (
            <button className="theme-button" type="button" onClick={signOut} disabled={isSigningOut}>
              {isSigningOut ? 'Odjava…' : 'Odjavi se'}
            </button>
          )}
        </div>
      </header>
      {user ? (
        <main className="session-layout">
          <section className="login-card" aria-labelledby="workspace-title">
            <h1 id="workspace-title">Radni prostor</h1>
            <p>Prijavljeni ste kao {user.name} ({user.email}).</p>
            {signOutError && <p className="login-error" role="alert">{signOutError}</p>}
          </section>
        </main>
      ) : (
        <LoginPage isCheckingSession={user === undefined} onSignIn={setUser} />
      )}
      <footer className="app-footer">
        <strong>T.P.B. / RADNI PROSTOR</strong>
        <span>PROTOTIP <span className="footer-separator">·</span> {theme.toUpperCase()}</span>
      </footer>
    </div>
  )
}

export default App
