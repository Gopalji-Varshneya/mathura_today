const { query } = require('../config/database');
const { buildSignedMediaUrl } = require('../utils/mediaToken');

const USER_SUMMARY_COLUMNS = `
  id, full_name, email, phone, role, status, city, state,
  CASE
    WHEN profile_image LIKE 'data:image/%' THEN '__STREAM_AVATAR__'
    ELSE profile_image
  END AS profile_image,
  bio, rejection_reason, created_at
`;

function resolveProfileImage(rawImage, userId, mediaBaseUrl) {
  if (!rawImage) return undefined;
  if (rawImage === '__STREAM_AVATAR__' || rawImage.startsWith('data:image/')) {
    if (!mediaBaseUrl) return undefined;
    return buildSignedMediaUrl(mediaBaseUrl, `/api/users/${userId}/avatar`, 'user_avatar', userId) || undefined;
  }
  return rawImage;
}

function toUser(row, options = {}) {
  if (!row) return null;
  const profileImage = resolveProfileImage(row.profile_image, row.id, options.mediaBaseUrl);
  return {
    id: row.id,
    fullName: row.full_name,
    email: row.email,
    phone: row.phone,
    role: row.role,
    status: row.status,
    ...(row.city ? { city: row.city } : {}),
    ...(row.state ? { state: row.state } : {}),
    ...(profileImage ? { profileImage } : {}),
    ...(row.bio ? { bio: row.bio } : {}),
    registeredAt: row.created_at.toISOString().slice(0, 10),
    ...(row.rejection_reason ? { rejectionReason: row.rejection_reason } : {}),
  };
}

function resolveUserMedia(user, mediaBaseUrl) {
  if (!user) return null;
  const profileImage = resolveProfileImage(user.profileImage, user.id, mediaBaseUrl);
  const next = { ...user };
  if (profileImage) next.profileImage = profileImage;
  else delete next.profileImage;
  return next;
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

async function findById(id, client = { query }, options = {}) {
  const result = await client.query(`SELECT ${USER_SUMMARY_COLUMNS} FROM users WHERE id = $1`, [id]);
  if (!result.rows[0]) return null;
  if (options.rawMarker) {
    const row = result.rows[0];
    const base = toUser(row);
    if (row.profile_image === '__STREAM_AVATAR__') {
      base.profileImage = '__STREAM_AVATAR__';
    }
    return base;
  }
  return toUser(result.rows[0], options);
}

async function findAvatarById(id, client = { query }) {
  const result = await client.query('SELECT profile_image FROM users WHERE id = $1', [id]);
  return result.rows[0]?.profile_image || null;
}

async function create(data, passwordHash, client = { query }, options = {}) {
  const result = await client.query(
    `INSERT INTO users
      (full_name, email, phone, password_hash, role, status, city, state, profile_image, bio)
     VALUES ($1, $2, $3, $4, $5, 'pending', $6, $7, $8, $9)
     RETURNING ${USER_SUMMARY_COLUMNS}`,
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
  return toUser(result.rows[0], options);
}

async function list(filters = {}, options = {}) {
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
  const result = await query(
    `SELECT ${USER_SUMMARY_COLUMNS} FROM users ${where} ORDER BY created_at DESC`,
    values,
  );
  return result.rows.map((row) => toUser(row, options));
}

async function updateStatus(id, status, rejectionReason, client = { query }, options = {}) {
  const result = await client.query(
    `UPDATE users
     SET status = $2, rejection_reason = $3, updated_at = NOW()
     WHERE id = $1
     RETURNING ${USER_SUMMARY_COLUMNS}`,
    [id, status, status === 'rejected' ? rejectionReason || 'Application rejected by administrator.' : null],
  );
  return toUser(result.rows[0], options);
}

module.exports = {
  toUser,
  resolveUserMedia,
  findByEmail,
  findByPhone,
  findById,
  findAvatarById,
  create,
  list,
  updateStatus,
};
