import { useState } from 'react'
import { apiRequest } from '../api.js'

const boardColumns = [
  { status: 'Za uraditi', icon: 'todo', tasks: ['Istraživanje', 'Tok prijave'] },
  { status: 'U toku', icon: 'in-progress', tasks: ['Izrada table'] },
  { status: 'Završeno', icon: 'done', tasks: ['Plan rada'] },
]

function BoardPreview() {
  return (
    <section className="login-intro" aria-labelledby="login-intro-title">
      <div className="login-intro-label">
        <span className="icon icon--diamond" aria-hidden="true" />
        Task &amp; Project Board
      </div>
      <h1 id="login-intro-title">Jasan plan.<br />Lakši rad.</h1>
      <p>Svi projekti i zadaci na jednom mjestu.</p>
      <ul className="workflow" aria-label="Faze rada">
        <li>Plan</li>
        <li>Rad</li>
        <li>Gotovo</li>
      </ul>
      <div className="board-preview" aria-label="Primjer table">
        {boardColumns.map(({ status, icon, tasks }) => (
          <section className={`preview-column preview-column--${icon}`} key={status}>
            <h2>
              <span className={`icon icon--${icon}`} aria-hidden="true" />
              {status}
            </h2>
            <ul>
              {tasks.map((task) => <li key={task}>{task}</li>)}
            </ul>
          </section>
        ))}
      </div>
    </section>
  )
}

export default function LoginPage({ isCheckingSession, onSignIn }) {
  const [errorMessage, setErrorMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const isBusy = isCheckingSession || isSubmitting

  async function handleSubmit(event) {
    event.preventDefault()
    if (isBusy) return
    const formData = new FormData(event.currentTarget)
    const email = formData.get('email').trim()
    const password = formData.get('password')

    setErrorMessage('')
    setIsSubmitting(true)

    try {
      const user = await apiRequest('/auth/login', {
        method: 'POST',
        body: { email, password },
      })
      onSignIn(user)
    } catch (error) {
      if (error.status === 401) {
        setErrorMessage('E-mail ili lozinka nisu ispravni. Pokušajte ponovo.')
      } else if (error.status === 400 && error.message) {
        setErrorMessage(error.message)
      } else {
        setErrorMessage('Prijava trenutno nije dostupna. Pokušajte ponovo.')
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="login-layout">
      <BoardPreview />
      <section className="login-card" aria-labelledby="login-title">
        <h2 id="login-title">Dobro došli</h2>
        <p>Prijavite se za pristup radnom prostoru.</p>
        <form className="login-form" onSubmit={handleSubmit} aria-busy={isBusy}>
          <label className="login-field" htmlFor="email">
            <span>E-mail adresa</span>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="username"
              placeholder="tajra@primjer.ba"
              readOnly={isBusy}
              required
            />
          </label>
          <label className="login-field" htmlFor="password">
            <span>Lozinka</span>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              placeholder="••••••••••"
              readOnly={isBusy}
              required
            />
          </label>
          {errorMessage && <p className="login-error" role="alert">{errorMessage}</p>}
          <button className="login-submit" type="submit" disabled={isBusy}>
            {isBusy ? 'Provjera prijave…' : errorMessage ? 'Pokušaj ponovo' : 'Prijavi se'}
            <span className="icon icon--arrow" aria-hidden="true" />
          </button>
        </form>
      </section>
    </main>
  )
}
