async function create(client, { targetRole, targetUserId = null, message }) {
  const result = await client.query(
    `INSERT INTO notifications (target_role, target_user_id, message)
     VALUES ($1, $2, $3)
     RETURNING *`,
    [targetRole, targetUserId, message],
  );
  return result.rows[0];
}

async function listForUser(client, userId, role) {
  const result = await client.query(
    `SELECT n.*,
       EXISTS (
         SELECT 1 FROM notification_reads nr
         WHERE nr.notification_id = n.id AND nr.user_id = $1
       ) AS read
     FROM notifications n
     WHERE n.target_role = $2 AND (n.target_user_id IS NULL OR n.target_user_id = $1)
     ORDER BY n.created_at DESC
     LIMIT 100`,
    [userId, role],
  );
  return result.rows.map((row) => ({
    id: row.id,
    targetRole: row.target_role,
    message: row.message,
    createdAt: row.created_at.toISOString(),
    read: row.read,
  }));
}

async function markRead(client, notificationId, userId, role) {
  const result = await client.query(
    `INSERT INTO notification_reads (notification_id, user_id)
     SELECT id, $2 FROM notifications
     WHERE id = $1 AND target_role = $3 AND (target_user_id IS NULL OR target_user_id = $2)
     ON CONFLICT (notification_id, user_id) DO UPDATE SET read_at = NOW()
     RETURNING notification_id`,
    [notificationId, userId, role],
  );
  return result.rowCount > 0;
}

async function markAllRead(client, userId, role) {
  await client.query(
    `INSERT INTO notification_reads (notification_id, user_id)
     SELECT id, $1 FROM notifications
     WHERE target_role = $2 AND (target_user_id IS NULL OR target_user_id = $1)
     ON CONFLICT DO NOTHING`,
    [userId, role],
  );
}

module.exports = { create, listForUser, markRead, markAllRead };
