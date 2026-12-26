const { query } = require('../config/database');

function toCategory(row) {
  return { id: row.id, label: row.label, slug: row.slug };
}

async function list(client = { query }) {
  const result = await client.query('SELECT * FROM categories ORDER BY sort_order, id');
  return result.rows.map(toCategory);
}

async function create(id, label) {
  const result = await query(
    `INSERT INTO categories (id, slug, label)
     VALUES ($1, $1, $2)
     RETURNING *`,
    [id, JSON.stringify(label)],
  );
  return toCategory(result.rows[0]);
}

module.exports = { list, create, toCategory };
