import { useEffect, useState } from 'react'
import { apiRequest } from '../api.js'
import { projectsUrl, projectUrl, useWorkspaceRoute } from '../workspaceRoutes.js'
import ProjectForm from './ProjectForm.jsx'
import ProjectBoard from './ProjectBoard.jsx'
import './ProjectsPage.css'

export default function ProjectsPage({ user, signOutError, onSessionExpired }) {
  const [projects, setProjects] = useState(null)
  const [hasError, setHasError] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [isCreating, setIsCreating] = useState(false)
  const [notice, setNotice] = useState(null)
  const { projectId, taskRoute, showMembers } = useWorkspaceRoute()
  const activeProject = projects?.find(({ id }) => String(id) === projectId)

  useEffect(() => {
    const closeCreateForm = () => setIsCreating(false)
    window.addEventListener('hashchange', closeCreateForm)
    return () => window.removeEventListener('hashchange', closeCreateForm)
  }, [])

  useEffect(() => {
    if (!notice) return
    const timeout = window.setTimeout(() => setNotice(null), 4000)
    return () => window.clearTimeout(timeout)
  }, [notice])

  function notify(message) {
    setNotice({ message })
  }

  useEffect(() => {
    const controller = new AbortController()

    apiRequest('/projects', { signal: controller.signal })
      .then((items) => {
        if (!controller.signal.aborted) setProjects(items)
      })
      .catch((error) => {
        if (controller.signal.aborted) return
        if (error.status === 401) {
          onSessionExpired()
        } else {
          setHasError(true)
        }
      })

    return () => controller.abort()
  }, [attempt, onSessionExpired])

  function retry() {
    setHasError(false)
    setAttempt((previous) => previous + 1)
  }

  function openCreateForm() {
    setNotice(null)
    setIsCreating(true)
  }

  function addProject(project) {
    setProjects((items) => [...items, project])
    setIsCreating(false)
    notify('Projekat je spremljen.')
  }

  function updateProject(project) {
    setProjects((items) => items.map((item) => item.id === project.id ? project : item))
    notify('Projekat je izmijenjen.')
  }

  function removeProject(id) {
    setProjects((items) => items.filter((item) => item.id !== id))
    window.location.replace(projectsUrl)
    notify('Projekat je obrisan.')
  }

  return (
    <div className="projects-layout">
      <aside className="projects-sidebar">
        <nav aria-label="Radni prostor">
          <p>Radni prostor</p>
          <a href={projectsUrl} aria-current={!projectId && !isCreating ? 'page' : undefined}
            onClick={() => setIsCreating(false)}>
            <span className="icon projects-grid-icon" aria-hidden="true" />
            Projekti
            <span className="icon projects-chevron-icon" aria-hidden="true" />
          </a>
        </nav>
        <div className="projects-account">
          <strong>{user.name}</strong>
          <p>{user.email}</p>
        </div>
      </aside>
      <main className="projects-content" id="projekti">
        {signOutError && <p className="login-error projects-signout-error" role="alert">{signOutError}</p>}
        {activeProject ? (
          <ProjectBoard
            key={activeProject.id}
            project={activeProject}
            taskRoute={taskRoute}
            showMembers={showMembers}
            onSessionExpired={onSessionExpired}
            onNotify={notify}
            onProjectUpdated={updateProject}
            onProjectDeleted={removeProject}
          />
        ) : projectId ? (
          <section className="projects-card projects-state">
            <h1>{projects ? 'Projekat nije pronađen' : 'Projekat'}</h1>
            {hasError && (
              <>
                <p role="alert">Projekat se trenutno ne može učitati.</p>
                <button className="theme-button" type="button" onClick={retry}>Pokušaj ponovo</button>
              </>
            )}
            {!projects && !hasError && <p role="status">Učitavanje projekta…</p>}
            <a className="project-open" href={projectsUrl}>‹ Svi projekti</a>
          </section>
        ) : isCreating ? (
          <ProjectForm
            onCancel={() => setIsCreating(false)}
            onSaved={addProject}
            onSessionExpired={onSessionExpired}
          />
        ) : (
          <>
            <header className="projects-hero">
              <h1>Projekti</h1>
              <p>Organizujte posao, rokove i odgovornosti tima.</p>
              <button className="login-submit" type="button" disabled={!projects} onClick={openCreateForm}>+ Novi projekat</button>
            </header>
            <section className="projects-section" aria-labelledby="projects-title">
              <h2 id="projects-title" className="projects-section-heading">Svi projekti</h2>
              {hasError && (
                <div className="projects-card projects-state">
                  <p role="alert">Projekti se trenutno ne mogu učitati.</p>
                  <button className="theme-button" type="button" onClick={retry}>Pokušaj ponovo</button>
                </div>
              )}
              {!projects && !hasError && (
                <div className="projects-card projects-state" role="status">
                  <p>Učitavanje projekata…</p>
                  <div className="projects-skeleton" aria-hidden="true">
                    <span />
                    <span />
                    <span />
                  </div>
                </div>
              )}
              {projects?.length === 0 && (
                <div className="projects-card projects-state">
                  <span className="projects-empty-icon" aria-hidden="true">
                    <span className="icon projects-grid-icon" />
                  </span>
                  <h3>Još nema projekata</h3>
                  <button className="login-submit" type="button" onClick={openCreateForm}>+ Kreiraj projekat</button>
                </div>
              )}
              {projects?.length > 0 && (
                <ul className="projects-grid">
                  {projects.map((project) => (
                    <li className="projects-card" key={project.id}>
                      <span className="icon icon--diamond" aria-hidden="true" />
                      <h3>{project.name}</h3>
                      {project.description && <p>{project.description}</p>}
                      <a className="project-open" href={projectUrl(project.id)}
                        aria-label={`Otvori tablu: ${project.name}`}>
                        Otvori tablu ↗
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </>
        )}
      </main>
      <div className="workspace-toast-region" role="status">
        {notice && <div className="workspace-toast">{notice.message}</div>}
      </div>
    </div>
  )
}
