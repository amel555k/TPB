import bcrypt from 'bcryptjs';

const DEFAULT_TEST_PASSWORD = 'password123';

const SEED_USERS = [
  { name: 'Samer', email: 'samer@tpb.local' },
  { name: 'Amel', email: 'amel@tpb.local' },
  { name: 'Tajra', email: 'tajra@tpb.local' },
];

const SEED_PROJECTS = [
  {
    name: 'TPB Web Aplikacija',
    description: 'Razvoj Task & Project Board aplikacije za timski rad.',
    tasks: [
      {
        title: 'Definisati PostgreSQL šemu baze',
        description: 'Kreirati tabele users, projects, tasks i sesije.',
        dueDate: '2027-01-05',
        assigneeEmail: 'samer@tpb.local',
        status: 'DONE',
      },
      {
        title: 'Pripremiti dizajn table',
        description: 'Napraviti desktop i mobilni prikaz.',
        dueDate: '2027-01-08',
        assigneeEmail: 'tajra@tpb.local',
        status: 'IN_PROGRESS',
      },
      {
        title: 'Povezati React sa Express API-jem',
        description: 'Implementirati prijavu, projekte i tablu zadataka.',
        dueDate: '2027-01-12',
        assigneeEmail: 'amel@tpb.local',
        status: 'TODO',
      },
    ],
  },
  {
    name: 'Fakultetski Seminar',
    description: 'Priprema dokumentacije i prezentacije za odbranu projekta.',
    tasks: [
      {
        title: 'Napisati upute za pokretanje',
        description: 'Dodati korake za bazu, backend i frontend.',
        dueDate: '2027-01-15',
        assigneeEmail: 'samer@tpb.local',
        status: 'TODO',
      },
    ],
  },
];

/**
 * Inserts initial test accounts and sample projects/tasks if they do not exist yet.
 */
export async function seedInitialData(client) {
  const passwordHash = await bcrypt.hash(DEFAULT_TEST_PASSWORD, 10);
  const userIdByEmail = new Map();

  for (const user of SEED_USERS) {
    const result = await client.query(
      `INSERT INTO users (name, email, password_hash)
       VALUES ($1, $2, $3)
       ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name
       RETURNING id, email`,
      [user.name, user.email, passwordHash]
    );
    userIdByEmail.set(result.rows[0].email, result.rows[0].id);
  }

  // Only seed sample projects/tasks when the projects table is empty
  // so repeated seed runs do not recreate deleted sample projects.
  const { rows: existingProjects } = await client.query(
    'SELECT COUNT(*)::int AS count FROM projects'
  );
  if (existingProjects[0].count > 0) {
    return;
  }

  for (const project of SEED_PROJECTS) {
    const projectResult = await client.query(
      `INSERT INTO projects (name, description)
       VALUES ($1, $2)
       RETURNING id`,
      [project.name, project.description]
    );
    const projectId = projectResult.rows[0].id;

    for (const task of project.tasks) {
      const assigneeId = userIdByEmail.get(task.assigneeEmail);
      await client.query(
        `INSERT INTO tasks (project_id, assignee_id, title, description, due_date, status)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [projectId, assigneeId, task.title, task.description, task.dueDate, task.status]
      );
    }
  }
}
