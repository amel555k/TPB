import { useState } from 'react'
import { apiRequest } from '../api.js'

export default function ProjectForm({ project, onCancel, onSaved, onSessionExpired }) {
  const [error, setError] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  async function saveProject(event) {
    event.preventDefault()
    if (isSaving) return

    const fields = new FormData(event.currentTarget)
    const name = fields.get('name').trim()
    const description = fields.get('description').trim()
    if (!name) {
      setError('Unesite naziv projekta.')
      return
    }

    setError('')
    setIsSaving(true)
    try {
      const saved = await apiRequest(project ? `/projects/${project.id}` : '/projects', {
        method: project ? 'PUT' : 'POST', body: { name, description },
      })
      onSaved(saved)
    } catch (requestError) {
      if (requestError.status === 401) {
        onSessionExpired()
      } else {
        setError([400, 404].includes(requestError.status) && requestError.message
          ? requestError.message
          : 'Projekat nije spremljen. Pokušajte ponovo.')
      }
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <section className="new-project" aria-labelledby="new-project-title">
      <button className="theme-button" type="button" disabled={isSaving} onClick={onCancel}>‹ Nazad</button>
      <h1 id="new-project-title">{project ? 'Izmjena projekta' : 'Novi projekat'}</h1>
      <p>Unesite naziv i opcionalni opis projekta.</p>
      <form className="projects-card new-project-form" onSubmit={saveProject} aria-busy={isSaving}>
        <label className="login-field">
          <span>Naziv *</span>
          <input name="name" required maxLength={200} defaultValue={project?.name} readOnly={isSaving} autoFocus />
        </label>
        <label className="login-field">
          <span>Opis</span>
          <textarea name="description" rows={1} defaultValue={project?.description} readOnly={isSaving} />
        </label>
        {error && <p className="login-error" role="alert">{error}</p>}
        <div className="new-project-actions">
          <button className="login-submit" type="submit" disabled={isSaving}>
            {isSaving ? 'Spremanje…' : 'Spremi projekat'}
          </button>
          <button className="theme-button" type="button" disabled={isSaving} onClick={onCancel}>Odustani</button>
        </div>
      </form>
    </section>
  )
}
