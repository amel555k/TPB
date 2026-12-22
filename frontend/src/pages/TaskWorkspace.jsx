import { useState } from 'react'
import { apiRequest } from '../api.js'
import { taskWithStatus } from './taskStatus.js'

const fullDate = new Intl.DateTimeFormat('bs-BA', {
  day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
})

export default function TaskWorkspace({
  projectId, initialTask, names, statuses, onBack, onSaved, onDeleted, onSessionExpired, onNotify,
}) {
  const [task, setTask] = useState(initialTask)
  const [view, setView] = useState(initialTask ? 'details' : 'create')
  const [isBusy, setIsBusy] = useState(false)
  const [error, setError] = useState('')
  const endpoint = `/projects/${projectId}/tasks`

  function open(viewName) {
    setError('')
    setView(viewName)
  }

  async function mutate(method, body, success, failure) {
    if (isBusy) return
    setIsBusy(true)
    setError('')
    try {
      const result = await apiRequest(task ? `${endpoint}/${task.id}` : endpoint, { method, body })
      success(result)
    } catch (requestError) {
      if (requestError.status === 401) {
        onSessionExpired()
      } else {
        setError([400, 404].includes(requestError.status) && requestError.message
          ? requestError.message : failure)
      }
    } finally {
      setIsBusy(false)
    }
  }

  function save(body, message) {
    return mutate(task ? 'PUT' : 'POST', body, (saved) => {
      setTask(saved)
      onSaved(saved)
      setView('details')
      onNotify(message)
    }, 'Zadatak nije spremljen. Pokušajte ponovo.')
  }

  function submitForm(event) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const title = fields.get('title').trim()
    if (!title) {
      setError('Unesite naziv zadatka.')
      return
    }
    save({
      title,
      description: fields.get('description').trim(),
      dueDate: fields.get('dueDate'),
      assigneeId: Number(fields.get('assigneeId')),
      status: fields.get('status'),
    }, 'Zadatak je spremljen.')
  }

  function changeStatus(event) {
    const status = event.target.value
    save(taskWithStatus(task, status), 'Status zadatka je promijenjen.')
  }

  const statusOptions = statuses.map(({ value, label }) => <option key={value} value={value}>{label}</option>)
  const currentStatus = statuses.find(({ value }) => value === task?.status)
  const errorMessage = error && <p className="login-error" role="alert">{error}</p>

  if (view === 'delete') {
    return (
      <section className="new-project task-workspace" aria-labelledby="task-title">
        <h1 id="task-title">Obrisati zadatak?</h1>
        <div className="projects-card new-project-form" aria-busy={isBusy}>
          <div className="task-delete-warning">
            <strong>{task.title}</strong>
            <p>Zadatak će biti trajno uklonjen s table.</p>
          </div>
          {errorMessage}
          <div className="new-project-actions">
            <button className="theme-button" disabled={isBusy} type="button" onClick={() => open('details')}>Odustani</button>
            <button className="theme-button task-danger" disabled={isBusy} type="button"
              onClick={() => mutate('DELETE', undefined, () => onDeleted(task.id), 'Brisanje nije uspjelo. Pokušajte ponovo.')}>
              {isBusy ? 'Brisanje…' : 'Obriši zadatak'}
            </button>
          </div>
        </div>
      </section>
    )
  }

  if (view === 'details') {
    return (
      <section className="new-project task-workspace" aria-labelledby="task-title">
        <button className="theme-button" disabled={isBusy} type="button" onClick={onBack}>‹ Tabla</button>
        <h1 id="task-title">{task.title}</h1>
        <div className="projects-card new-project-form" aria-busy={isBusy}>
          <div>
            <span className={`board-status board-status--${currentStatus.icon}`}>{currentStatus.label}</span>
            {task.description && <p className="task-description">{task.description}</p>}
          </div>
          <dl className="task-facts">
            <div className="login-field">
              <dt>Rok</dt>
              <dd><time dateTime={task.dueDate}>{fullDate.format(new Date(task.dueDate))}</time></dd>
            </div>
            <div className="login-field">
              <dt>Dodijeljeno</dt>
              <dd>{names.get(task.assigneeId) ?? 'Nepoznat član'}</dd>
            </div>
          </dl>
          <label className="login-field">
            <span>Promijeni status</span>
            <select value={task.status} disabled={isBusy} onChange={changeStatus}>{statusOptions}</select>
          </label>
          {errorMessage}
          <div className="new-project-actions">
            <button className="theme-button" disabled={isBusy} type="button" onClick={() => open('edit')}>Uredi zadatak</button>
            <button className="theme-button task-danger" disabled={isBusy} type="button" onClick={() => open('delete')}>Obriši</button>
          </div>
        </div>
      </section>
    )
  }

  function cancelEdit() {
    if (task) open('details')
    else onBack()
  }

  return (
    <section className="new-project task-workspace" aria-labelledby="task-title">
      <button className="theme-button" disabled={isBusy} type="button" onClick={cancelEdit}>‹ Nazad</button>
      <h1 id="task-title">{task ? 'Izmjena zadatka' : 'Novi zadatak'}</h1>
      <form className="projects-card new-project-form" onSubmit={submitForm} aria-busy={isBusy}>
        <label className="login-field">
          <span>Naziv *</span>
          <input name="title" required maxLength={200} defaultValue={task?.title} readOnly={isBusy} autoFocus />
        </label>
        <label className="login-field">
          <span>Opis</span>
          <textarea name="description" rows={2} defaultValue={task?.description} readOnly={isBusy} />
        </label>
        <label className="login-field">
          <span>Rok *</span>
          <input name="dueDate" type="date" required defaultValue={task?.dueDate} readOnly={isBusy} />
        </label>
        <label className="login-field">
          <span>Dodijeljeno *</span>
          <select name="assigneeId" required defaultValue={task?.assigneeId ?? ''} disabled={isBusy}>
            <option value="" disabled>Odaberi člana</option>
            {[...names].map(([id, name]) => <option key={id} value={id}>{name}</option>)}
          </select>
        </label>
        <label className="login-field">
          <span>Status</span>
          <select name="status" defaultValue={task?.status ?? 'TODO'} disabled={isBusy}>{statusOptions}</select>
        </label>
        {errorMessage}
        <div className="new-project-actions">
          <button className="login-submit" disabled={isBusy} type="submit">{isBusy ? 'Spremanje…' : 'Spremi'}</button>
          <button className="theme-button" disabled={isBusy} type="button" onClick={cancelEdit}>Odustani</button>
        </div>
      </form>
    </section>
  )
}
