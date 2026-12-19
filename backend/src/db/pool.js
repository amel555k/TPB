import '../config/env.js';
import pg from 'pg';

// Keep PostgreSQL DATE (OID 1082) as 'YYYY-MM-DD' strings to avoid timezone shifts.
pg.types.setTypeParser(1082, (value) => value);

const { Pool } = pg;

const connectionString = process.env.DATABASE_URL;
if (!connectionString && !process.env.PGHOST) {
  console.warn(
    'Warning: DATABASE_URL is not set. Falling back to default pg environment variables.'
  );
}

const pool = new Pool(
  connectionString
    ? { connectionString }
    : undefined
);

pool.on('error', (err) => {
  console.error('Unexpected PostgreSQL pool error:', err);
});

export default pool;
