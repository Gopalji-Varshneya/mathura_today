require('dotenv').config();

const fs = require('node:fs/promises');
const path = require('node:path');
const { pool } = require('../config/database');

async function migrate() {
  if (!process.env.DATABASE_URL) {
    throw new Error('Set DATABASE_URL in .env before running database migrations.');
  }

  const migrationsPath = path.join(__dirname, '..', '..', 'prisma', 'migrations');
  const migrationFiles = (await fs.readdir(migrationsPath))
    .filter((file) => file.endsWith('.sql'))
    .sort();
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    for (const file of migrationFiles) {
      const migration = await fs.readFile(path.join(migrationsPath, file), 'utf8');
      await client.query(migration);
    }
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
