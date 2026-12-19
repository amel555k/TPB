import pool from '../db/pool.js';

const TASK_COLUMNS = `
  id,
  project_id AS "projectId",
  title,
  description,
  due_date AS "dueDate",
  assignee_id AS "assigneeId",
  status
`;

const Task = {
  /**
   * Returns all tasks belonging to a project.
   */
  async findByProjectId(projectId) {
    const { rows } = await pool.query(
      `SELECT ${TASK_COLUMNS}
       FROM tasks
       WHERE project_id = $1
       ORDER BY id ASC`,
      [projectId]
    );
    return rows;
  },

  /**
   * Finds a task by ID within the specified project.
   */
  async findByIdInProject(projectId, taskId) {
    const { rows } = await pool.query(
      `SELECT ${TASK_COLUMNS}
       FROM tasks
       WHERE id = $1 AND project_id = $2`,
      [taskId, projectId]
    );
    return rows[0] ?? null;
  },

  /**
   * Creates a new task inside a project.
   */
  async create({ projectId, title, description, dueDate, assigneeId, status }) {
    const { rows } = await pool.query(
      `INSERT INTO tasks (project_id, title, description, due_date, assignee_id, status)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING ${TASK_COLUMNS}`,
      [projectId, title, description, dueDate, assigneeId, status]
    );
    return rows[0];
  },

  /**
   * Updates an existing task within a project.
   */
  async update(projectId, taskId, { title, description, dueDate, assigneeId, status }) {
    const { rows } = await pool.query(
      `UPDATE tasks
       SET title = $1,
           description = $2,
           due_date = $3,
           assignee_id = $4,
           status = $5,
           updated_at = NOW()
       WHERE id = $6 AND project_id = $7
       RETURNING ${TASK_COLUMNS}`,
      [title, description, dueDate, assigneeId, status, taskId, projectId]
    );
    return rows[0] ?? null;
  },

  /**
   * Deletes a task within a project.
   */
  async delete(projectId, taskId) {
    const { rowCount } = await pool.query(
      'DELETE FROM tasks WHERE id = $1 AND project_id = $2',
      [taskId, projectId]
    );
    return rowCount > 0;
  },
};

export default Task;
