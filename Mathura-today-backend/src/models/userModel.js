const { query } = require('../config/database');

function toUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    fullName: row.full_name,
    email: row.email,
    phone: row.phone,
    role: row.role,
    status: row.status,
    ...(row.city ? { city: row.city } : {}),
    ...(row.state ? { state: row.state } : {}),
    ...(row.profile_image ? { profileImage: row.profile_image } : {}),
    ...(row.bio ? { bio: row.bio } : {}),
    registeredAt: row.created_at.toISOString().slice(0, 10),
    ...(row.rejection_reason ? { rejectionReason: row.rejection_reason } : {}),
  };
}

async function findByEmail(email, client = { query }) {
  const result = await client.query('SELECT * FROM users WHERE email = $1', [email]);
  return result.rows[0] || null;
}

async function findByPhone(phone, client = { query }) {
  const digits = phone.replace(/\D/g, '');
  if (!digits) return null;
  const local10 = digits.length === 12 && digits.startsWith('91') ? digits.slice(2) : digits;
  const digitCandidates = Array.from(
    new Set([digits, local10, local10.length === 10 ? `91${local10}` : digits]),
  );
  const result = await client.query(
    "SELECT * FROM users WHERE regexp_replace(phone, '\\D', '', 'g') = ANY($1::text[]) LIMIT 1",
    [digitCandidates],
  );
  return result.rows[0] || null;
}

async function findById(id, client = { query }) {
  const result = await client.query('SELECT * FROM users WHERE id = $1', [id]);
  return toUser(result.rows[0]);
}

async function create(data, passwordHash, client = { query }) {
  const result = await client.query(
    `INSERT INTO users
      (full_name, email, phone, password_hash, role, status, city, state, profile_image, bio)
     VALUES ($1, $2, $3, $4, $5, 'pending', $6, $7, $8, $9)
     RETURNING *`,
    [
      data.fullName,
      data.email,
      data.phone,
      passwordHash,
      data.role,
      data.city || null,
      data.state || null,
      data.profileImage || null,
      data.bio || null,
    ],
  );
  return toUser(result.rows[0]);
}

async function list(filters = {}) {
  const values = [];
  const conditions = [];
  if (filters.role) {
    values.push(filters.role);
    conditions.push(`role = $${values.length}`);
  }
  if (filters.status) {
    values.push(filters.status);
    conditions.push(`status = $${values.length}`);
  }
  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const result = await query(`SELECT * FROM users ${where} ORDER BY created_at DESC`, values);
  return result.rows.map(toUser);
}

async function updateStatus(id, status, rejectionReason, client = { query }) {
  const result = await client.query(
    `UPDATE users
     SET status = $2, rejection_reason = $3, updated_at = NOW()
     WHERE id = $1
     RETURNING *`,
    [id, status, status === 'rejected' ? rejectionReason || 'Application rejected by administrator.' : null],
  );
  return toUser(result.rows[0]);
}

module.exports = { toUser, findByEmail, findByPhone, findById, create, list, updateStatus };
