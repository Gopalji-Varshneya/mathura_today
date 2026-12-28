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

async function hasArticles(id) {
  const result = await query('SELECT 1 FROM articles WHERE category_id = $1 LIMIT 1', [id]);
  return result.rowCount > 0;
}

async function remove(id) {
  const result = await query('DELETE FROM categories WHERE id = $1 RETURNING *', [id]);
  return result.rows[0] ? toCategory(result.rows[0]) : null;
}

module.exports = { list, create, hasArticles, remove, toCategory };
