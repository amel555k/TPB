import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pool from './pool.js';
import { seedInitialData } from './seeds/001_initial_data.js';

/**
 * Runs database seeders inside a transaction.
 */
export async function runSeeds() {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');
    await seedInitialData(client);
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

const isMain =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMain) {
  runSeeds()
    .then(() => {
      console.log('Seed completed.');
      return pool.end();
    })
    .catch((error) => {
      console.error('Seed failed:', error);
      process.exitCode = 1;
      return pool.end();
    });
}
