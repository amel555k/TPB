import { useEffect, useState } from 'react'
import { apiRequest } from '../api.js'
import './ProjectBoard.css'

const statuses = [
  { value: 'TODO', label: 'Za uraditi', icon: 'todo' },
  { value: 'IN_PROGRESS', label: 'U toku', icon: 'in-progress' },
  { value: 'DONE', label: 'Završeno', icon: 'done' },
]

const shortDate = new Intl.DateTimeFormat('bs-BA', { day: 'numeric', month: 'short', timeZone: 'UTC' })

export default function ProjectBoard({ project, onBack, onSessionExpired }) {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [visibleStatus, setVisibleStatus] = useState('TODO')

  useEffect(() => {
    const controller = new AbortController()
    const options = { signal: controller.signal }

    Promise.all([
      apiRequest(`/projects/${project.id}/tasks`, options),
      apiRequest('/users', options),
    ]).then(([tasks, users]) => {
      if (!controller.signal.aborted) {
        setData({ tasks, names: new Map(users.map(({ id, name }) => [id, name])) })
      }
    }).catch((requestError) => {
      if (controller.signal.aborted) return
      if (requestError.status === 401) {
        onSessionExpired()
      } else {
        setError(requestError.status === 404 ? 'Projekat nije pronađen.' : 'Zadaci se trenutno ne mogu učitati.')
      }
    })

    return () => controller.abort()
  }, [project.id, attempt, onSessionExpired])

  const columns = data && statuses.map((status) => ({
    ...status,
    tasks: data.tasks.filter((task) => task.status === status.value),
  }))
  const doneCount = columns ? columns.find(({ value }) => value === 'DONE').tasks.length : 0

  return (
    <section className="project-board" aria-labelledby="board-title">
      <button className="theme-button board-back" type="button" onClick={onBack}>‹ Projekti</button>
      <header className="projects-hero board-hero">
        <div className="login-intro-label">
          <span className="icon icon--diamond" aria-hidden="true" />
          Tabla projekta
        </div>
        <h1 id="board-title">{project.name}</h1>
        {project.description && <p>{project.description}</p>}
      </header>
      <h2 className="board-heading">Zadaci po statusu</h2>
      {error && (
        <div className="projects-card projects-state">
          <p role="alert">{error}</p>
          <button className="theme-button" type="button" onClick={() => {
            setError('')
            setAttempt((previous) => previous + 1)
          }}>Pokušaj ponovo</button>
        </div>
      )}
      {!data && !error && <p className="projects-card" role="status">Učitavanje zadataka…</p>}
      {columns && (
        <>
          <div className="board-filters" role="group" aria-label="Status zadataka">
            {columns.map(({ value, label, tasks }) => (
              <button key={value} className="theme-button" type="button" aria-pressed={visibleStatus === value}
                onClick={() => setVisibleStatus(value)}>
                {label} {tasks.length}
              </button>
            ))}
          </div>
          <div className="board-columns">
            {columns.map(({ value, label, icon, tasks }) => (
              <section className="board-column" data-visible={visibleStatus === value}
                aria-labelledby={`column-${value}`} key={value}>
                <div className="board-column-heading">
                  <h3 id={`column-${value}`} className={`board-status board-status--${icon}`}>
                    <span className={`icon icon--${icon}`} aria-hidden="true" />
                    {label}
                  </h3>
                  <span>{tasks.length}</span>
                </div>
                {tasks.length ? (
                  <ul className="board-tasks">
                    {tasks.map((task) => (
                      <li className="projects-card board-task" key={task.id}>
                        <h4>{task.title}</h4>
                        <div className="board-task-meta">
                          <time dateTime={task.dueDate}>◷ {shortDate.format(new Date(task.dueDate))}</time>
                          <span>{data.names.get(task.assigneeId) ?? 'Nepoznat član'}</span>
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="projects-card board-task">
                    <h4>Nema zadataka</h4>
                    <p>Ova grupa trenutno nema zadataka.</p>
                  </div>
                )}
              </section>
            ))}
          </div>
          <div className="projects-card board-progress">
            <label htmlFor="board-progress">Napredak projekta</label>
            <div>
              <progress id="board-progress" value={doneCount} max={data.tasks.length || 1} />
              <span>{doneCount} od {data.tasks.length} završeno</span>
            </div>
          </div>
        </>
      )}
    </section>
  )
}
