import { projectUrl } from '../workspaceRoutes.js'

export default function ProjectMembers({ project, members, hasError, onRetry }) {
  return (
    <section className="new-project project-members" aria-labelledby="members-title">
      <a className="theme-button board-back board-route-link" href={projectUrl(project.id)}>‹ Tabla</a>
      <h1 id="members-title">Članovi projekta</h1>
      <p>Članovi tima imaju pristup svim zajedničkim projektima.</p>
      <section className="projects-card new-project-form" aria-labelledby="members-project">
        <h2 id="members-project">{project.name}</h2>
        {hasError ? (
          <div className="projects-state">
            <p role="alert">Članovi se trenutno ne mogu učitati.</p>
            <button className="theme-button" type="button" onClick={onRetry}>Pokušaj ponovo</button>
          </div>
        ) : !members ? (
          <p role="status">Učitavanje članova…</p>
        ) : members.length ? (
          <ul className="project-members-list">
            {members.map(({ id, name, email }) => (
              <li key={id}>
                <strong>{name}</strong>
                <span>{email}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p>Još nema članova tima.</p>
        )}
      </section>
    </section>
  )
}
