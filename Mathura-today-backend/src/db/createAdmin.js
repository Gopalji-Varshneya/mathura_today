require('dotenv').config();

const bcrypt = require('bcryptjs');
const { pool, query } = require('../config/database');

async function createAdmin() {
  const { ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME, ADMIN_PHONE } = process.env;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD || !ADMIN_NAME || !ADMIN_PHONE) {
    throw new Error('Set ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME, and ADMIN_PHONE before bootstrapping.');
  }
  if (ADMIN_PASSWORD.length < 12) {
    throw new Error('ADMIN_PASSWORD must contain at least 12 characters.');
  }

  const existingAdmin = await query("SELECT id FROM users WHERE role = 'super_admin' LIMIT 1");
  if (existingAdmin.rowCount) {
    throw new Error('A super-admin account already exists; refusing to create another.');
  }

  const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12);
  await query(
    `INSERT INTO users (full_name, email, phone, password_hash, role, status)
     VALUES ($1, $2, $3, $4, 'super_admin', 'approved')`,
    [ADMIN_NAME.trim(), ADMIN_EMAIL.trim().toLowerCase(), ADMIN_PHONE.trim(), passwordHash],
  );
  console.log(`Created the super-admin account for ${ADMIN_EMAIL.trim().toLowerCase()}.`);
}

createAdmin()
  .catch((error) => {
    console.error('Super-admin bootstrap failed:', error.message);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
