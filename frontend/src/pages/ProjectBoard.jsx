import { useEffect, useState } from 'react'
import { apiRequest } from '../api.js'
import { membersUrl, projectsUrl, projectUrl, taskUrl } from '../workspaceRoutes.js'
import TaskWorkspace from './TaskWorkspace.jsx'
import ProjectForm from './ProjectForm.jsx'
import DeleteProject from './DeleteProject.jsx'
import ProjectMembers from './ProjectMembers.jsx'
import { taskWithStatus } from './taskStatus.js'
import './ProjectBoard.css'

const mobileLayout = '(max-width: 820px)'

const statuses = [
  { value: 'TODO', label: 'Za uraditi', icon: 'todo' },
  { value: 'IN_PROGRESS', label: 'U toku', icon: 'in-progress' },
  { value: 'DONE', label: 'Završeno', icon: 'done' },
]

const shortDate = new Intl.DateTimeFormat('bs-BA', { day: 'numeric', month: 'short', timeZone: 'UTC' })

export default function ProjectBoard({
  project, taskRoute, showMembers, onSessionExpired, onNotify, onProjectUpdated, onProjectDeleted,
}) {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [visibleStatus, setVisibleStatus] = useState('TODO')
  const [projectAction, setProjectAction] = useState(null)
  const [moveError, setMoveError] = useState('')
  const [draggedTask, setDraggedTask] = useState(null)
  const [dropTarget, setDropTarget] = useState(null)
  const [isMoving, setIsMoving] = useState(false)
  const [canDrag, setCanDrag] = useState(() => !window.matchMedia(mobileLayout).matches)
  const boardUrl = projectUrl(project.id)
  const activeTask = data?.tasks.find(({ id }) => String(id) === taskRoute)

  useEffect(() => {
    const mobile = window.matchMedia(mobileLayout)
    function updateDragAvailability(event) {
      setCanDrag(!event.matches)
      if (event.matches) {
        setDraggedTask(null)
        setDropTarget(null)
      }
    }
    mobile.addEventListener('change', updateDragAvailability)
    return () => mobile.removeEventListener('change', updateDragAvailability)
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    const options = { signal: controller.signal }

    Promise.all([
      apiRequest(`/projects/${project.id}/tasks`, options),
      apiRequest('/users', options),
    ]).then(([tasks, users]) => {
      if (!controller.signal.aborted) {
        setData({ tasks, users, names: new Map(users.map(({ id, name }) => [id, name])) })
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

  function updateBoard(task) {
    setData((previous) => {
      const exists = previous.tasks.some(({ id }) => id === task.id)
      const tasks = exists
        ? previous.tasks.map((item) => item.id === task.id ? task : item)
        : [...previous.tasks, task]
      return { ...previous, tasks }
    })
    setVisibleStatus(task.status)
  }

  function retryLoading() {
    setError('')
    setAttempt((previous) => previous + 1)
  }

  function removeFromBoard(id) {
    setData((previous) => ({ ...previous, tasks: previous.tasks.filter((task) => task.id !== id) }))
    window.location.replace(boardUrl)
    onNotify('Zadatak je obrisan.')
  }

  function startDrag(event, task) {
    if (!canDrag || isMoving) {
      event.preventDefault()
      return
    }
    event.dataTransfer.effectAllowed = 'move'
    event.dataTransfer.setData('text/plain', String(task.id))
    setDraggedTask(task)
  }

  function endDrag() {
    setDraggedTask(null)
    setDropTarget(null)
  }

  function allowDrop(event, status) {
    if (!canDrag || !draggedTask || draggedTask.status === status || isMoving) return
    event.preventDefault()
    event.dataTransfer.dropEffect = 'move'
    setDropTarget(status)
  }

  async function dropTask(event, status) {
    if (!canDrag || !draggedTask || draggedTask.status === status || isMoving) return
    event.preventDefault()
    const task = draggedTask
    endDrag()
    setMoveError('')
    setIsMoving(true)
    try {
      const updated = await apiRequest(`/projects/${project.id}/tasks/${task.id}`, {
        method: 'PUT', body: taskWithStatus(task, status),
      })
      // Kartica prelazi u novu kolonu tek nakon što backend potvrdi spremanje.
      updateBoard(updated)
      onNotify('Status zadatka je promijenjen.')
    } catch (requestError) {
      if (requestError.status === 401) onSessionExpired()
      else setMoveError('Zadatak nije premješten. Pokušajte ponovo.')
    } finally {
      setIsMoving(false)
    }
  }

  if (showMembers) {
    return <ProjectMembers project={project} members={data?.users} onRetry={retryLoading}
      hasError={Boolean(error)} />
  }

  if (projectAction === 'edit') {
    return <ProjectForm project={project} onCancel={() => setProjectAction(null)}
      onSessionExpired={onSessionExpired} onSaved={(saved) => {
        onProjectUpdated(saved)
        setProjectAction(null)
      }} />
  }

  if (taskRoute) {
    if (!data) {
      return (
        <section className="projects-card projects-state">
          <h1>{taskRoute === 'novi' ? 'Novi zadatak' : 'Detalji zadatka'}</h1>
          {error ? (
            <>
              <p role="alert">{error}</p>
              <button className="theme-button" type="button" onClick={retryLoading}>Pokušaj ponovo</button>
            </>
          ) : <p role="status">Učitavanje podataka za zadatak…</p>}
          <a className="project-open" href={boardUrl}>‹ Tabla projekta</a>
        </section>
      )
    }
    if (!activeTask && taskRoute !== 'novi') {
      return (
        <section className="projects-card projects-state">
          <h1>Zadatak nije pronađen</h1>
          <a className="project-open" href={boardUrl}>‹ Tabla projekta</a>
        </section>
      )
    }
    return <TaskWorkspace key={taskRoute} projectId={project.id} initialTask={activeTask} names={data.names}
      statuses={statuses} onBack={() => {
        if (activeTask) setVisibleStatus(activeTask.status)
        window.location.hash = boardUrl
      }}
      onSaved={(saved) => {
        updateBoard(saved)
        if (taskRoute === 'novi') window.location.replace(taskUrl(project.id, saved.id))
      }} onDeleted={removeFromBoard} onSessionExpired={onSessionExpired} onNotify={onNotify} />
  }

  return (
    <section className="project-board" aria-labelledby="board-title">
      {projectAction === 'delete' && <DeleteProject project={project} onCancel={() => setProjectAction(null)}
        onSessionExpired={onSessionExpired} onDeleted={onProjectDeleted} />}
      <a className="theme-button board-back board-route-link" href={projectsUrl}>‹ Projekti</a>
      <header className="projects-hero board-hero">
        <div className="login-intro-label">
          <span className="icon icon--diamond" aria-hidden="true" />
          Tabla projekta
        </div>
        <h1 id="board-title">{project.name}</h1>
        {project.description && <p>{project.description}</p>}
      </header>
      <div className="board-tools">
        <h2 className="board-heading">Zadaci po statusu</h2>
        <div className="new-project-actions">
          <a className="theme-button board-back board-route-link" href={membersUrl(project.id)}>Članovi projekta</a>
          <button className="theme-button board-back" type="button" disabled={isMoving}
            onClick={() => setProjectAction('edit')}>Uredi</button>
          <button className="theme-button task-danger" type="button" disabled={isMoving}
            onClick={() => setProjectAction('delete')}>Obriši</button>
          {data && !isMoving && <a className="login-submit board-route-link"
            href={taskUrl(project.id, 'novi')} onClick={() => setMoveError('')}>+ Novi zadatak</a>}
        </div>
      </div>
      {moveError && <p className="login-error projects-notice" role="alert">{moveError}</p>}
      {error && (
        <div className="projects-card projects-state">
          <p role="alert">{error}</p>
          <button className="theme-button" type="button" onClick={retryLoading}>Pokušaj ponovo</button>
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
                data-drop-target={dropTarget === value}
                onDragOver={(event) => allowDrop(event, value)}
                onDragLeave={(event) => {
                  if (!(event.relatedTarget instanceof Node) || !event.currentTarget.contains(event.relatedTarget)) {
                    setDropTarget((target) => target === value ? null : target)
                  }
                }}
                onDrop={(event) => dropTask(event, value)}
                aria-labelledby={`column-${value}`} key={value}>
                <div className="board-column-heading">
                  <h3 id={`column-${value}`} className={`board-status board-status--${icon}`}>
                    <span className={`icon icon--${icon}`} aria-hidden="true" />
                    {label}
                  </h3>
                  <span>{tasks.length}</span>
                </div>
                <ul className="board-tasks" tabIndex={tasks.length > 5 ? 0 : undefined}
                  aria-label={`Zadaci: ${label}`}>
                  {tasks.map((task) => (
                    <li className="projects-card board-task" key={task.id}
                      draggable={canDrag && !isMoving} data-dragging={draggedTask?.id === task.id}
                      onDragStart={(event) => startDrag(event, task)} onDragEnd={endDrag}>
                      <h4>{isMoving ? task.title : (
                        <a className="board-task-link" href={taskUrl(project.id, task.id)} draggable={false}
                          onClick={() => setMoveError('')}>{task.title}</a>
                      )}</h4>
                      <div className="board-task-meta">
                        <time dateTime={task.dueDate}>◷ {shortDate.format(new Date(task.dueDate))}</time>
                        <span>{data.names.get(task.assigneeId) ?? 'Nepoznat član'}</span>
                      </div>
                    </li>
                  ))}
                  {Array.from({ length: Math.max(0, 5 - tasks.length) }, (_, index) => (
                    <li className="board-empty-slot" key={`empty-${index}`}
                      aria-hidden={tasks.length > 0 || index > 0 ? true : undefined}>
                      {tasks.length === 0 && index === 0 ? 'Nema zadataka' : null}
                    </li>
                  ))}
                </ul>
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
