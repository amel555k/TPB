import pool from '../db/pool.js';

const Project = {
  /**
   * Returns all projects ordered by ID.
   */
  async findAll() {
    const { rows } = await pool.query(
      'SELECT id, name, description FROM projects ORDER BY id ASC'
    );
    return rows;
  },

  /**
   * Finds a single project by ID.
   */
  async findById(id) {
    const { rows } = await pool.query(
      'SELECT id, name, description FROM projects WHERE id = $1',
      [id]
    );
    return rows[0] ?? null;
  },

  /**
   * Creates a new project.
   */
  async create({ name, description }) {
    const { rows } = await pool.query(
      `INSERT INTO projects (name, description)
       VALUES ($1, $2)
       RETURNING id, name, description`,
      [name, description]
    );
    return rows[0];
  },

  /**
   * Updates an existing project by ID.
   */
  async update(id, { name, description }) {
    const { rows } = await pool.query(
      `UPDATE projects
       SET name = $1,
           description = $2,
           updated_at = NOW()
       WHERE id = $3
       RETURNING id, name, description`,
      [name, description, id]
    );
    return rows[0] ?? null;
  },

  /**
   * Deletes a project by ID. Related tasks are deleted via ON DELETE CASCADE.
   */
  async delete(id) {
    const { rowCount } = await pool.query(
      'DELETE FROM projects WHERE id = $1',
      [id]
    );
    return rowCount > 0;
  },
};

export default Project;
