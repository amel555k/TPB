import pool from '../db/pool.js';

const User = {
  /**
   * Returns all team members with public fields only.
   */
  async findAll() {
    const { rows } = await pool.query(
      'SELECT id, name, email FROM users ORDER BY id ASC'
    );
    return rows;
  },

  /**
   * Finds a user by ID with public fields only.
   */
  async findById(id) {
    const { rows } = await pool.query(
      'SELECT id, name, email FROM users WHERE id = $1',
      [id]
    );
    return rows[0] ?? null;
  },

  /**
   * Finds a user by email including passwordHash for login verification.
   */
  async findByEmail(email) {
    const { rows } = await pool.query(
      `SELECT id, name, email, password_hash AS "passwordHash"
       FROM users
       WHERE LOWER(email) = LOWER($1)`,
      [email]
    );
    return rows[0] ?? null;
  },
};

export default User;
