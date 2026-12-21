import { useState } from 'react'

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

export default function LoginPage() {
  const [showError, setShowError] = useState(false)
  const [showConnectionStatus, setShowConnectionStatus] = useState(false)

  function handleSubmit(event) {
    event.preventDefault()
    setShowError(false)
    setShowConnectionStatus(true)
  }

  function showErrorExample() {
    setShowConnectionStatus(false)
    setShowError(true)
  }

  return (
    <main className="login-layout">
      <BoardPreview />
      <section className="login-card" aria-labelledby="login-title">
        <h2 id="login-title">Dobro došli</h2>
        <p>Prijavite se za pristup radnom prostoru.</p>
        <form className="login-form" onSubmit={handleSubmit}>
          <label className="login-field" htmlFor="email">
            <span>E-mail adresa</span>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="username"
              placeholder="tajra@primjer.ba"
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
              required
            />
          </label>
          {showError && (
            <p className="login-error" role="alert">
              E-mail ili lozinka nisu ispravni. Pokušajte ponovo.
            </p>
          )}
          <button className="login-submit" type="submit">
            {showError ? 'Pokušaj ponovo' : 'Prijavi se'}
            <span className="icon icon--arrow" aria-hidden="true" />
          </button>
          {!showError && (
            <button className="login-example" type="button" onClick={showErrorExample}>
              Prikaži primjer pogrešne prijave
            </button>
          )}
          {showConnectionStatus && (
            <p className="login-status" role="status">Prijava će biti dostupna nakon povezivanja s API-jem.</p>
          )}
        </form>
      </section>
    </main>
  )
}
