require('dotenv').config();

const fs = require('node:fs/promises');
const path = require('node:path');
const { pool } = require('../config/database');

async function migrate() {
  if (!process.env.DATABASE_URL) {
    throw new Error('Set DATABASE_URL in .env before running database migrations.');
  }

  const migrationPath = path.join(__dirname, '..', '..', 'prisma', 'migrations', '0001_initial.sql');
  const migration = await fs.readFile(migrationPath, 'utf8');
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query(migration);
    await client.query('COMMIT');
    console.log('PostgreSQL schema is up to date.');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

migrate().catch((error) => {
  console.error('Database migration failed:', error.message);
  process.exitCode = 1;
});
