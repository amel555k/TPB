import { useState } from 'react'
import LoginPage from './pages/LoginPage.jsx'
import './App.css'

function App() {
  const [theme, setTheme] = useState(() => (
    localStorage.getItem('tpb-theme') === 'dark' ? 'dark' : 'light'
  ))

  const nextTheme = theme === 'light' ? 'dark' : 'light'
  const themeLabel = nextTheme === 'dark' ? 'Tamna tema' : 'Svijetla tema'

  function toggleTheme() {
    localStorage.setItem('tpb-theme', nextTheme)
    setTheme(nextTheme)
  }

  return (
    <div className="app-shell" data-theme={theme}>
      <header className="app-header">
        <div className="brand">
          <span className="brand-mark">T.P.B.</span>
          <span className="brand-desktop">Task &amp; Project Board</span>
          <span className="brand-mobile">Radni prostor</span>
        </div>
        <button className="theme-button" type="button" onClick={toggleTheme} aria-label={themeLabel}>
          <span className={`icon icon--${nextTheme === 'dark' ? 'moon' : 'sun'}`} aria-hidden="true" />
          <span className="theme-label">{themeLabel}</span>
        </button>
      </header>
      <LoginPage />
      <footer className="app-footer">
        <strong>T.P.B. / RADNI PROSTOR</strong>
        <span>PROTOTIP <span className="footer-separator">·</span> {theme.toUpperCase()}</span>
      </footer>
    </div>
  )
}

export default App
