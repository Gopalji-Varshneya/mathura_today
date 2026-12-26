const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.PGSSL === 'true' ? true : undefined,
});

pool.on('error', (error) => {
  console.error('Unexpected PostgreSQL pool error:', error);
});

function query(text, values) {
  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL is required to use the API database.');
  }
  return pool.query(text, values);
}

async function withTransaction(callback) {
  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL is required to use the API database.');
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await callback(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

module.exports = { pool, query, withTransaction };
