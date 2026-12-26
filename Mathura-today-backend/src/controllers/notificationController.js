const asyncHandler = require('../middleware/asyncHandler');
const { AppError } = require('../middleware/errorHandler');
const { query, withTransaction } = require('../config/database');
const notificationModel = require('../models/notificationModel');

const list = asyncHandler(async (req, res) => {
  const notifications = await notificationModel.listForUser({ query }, req.user.id, req.user.role);
  res.json({ notifications });
});

const markRead = asyncHandler(async (req, res) => {
  const changed = await withTransaction((client) =>
    notificationModel.markRead(client, req.params.id, req.user.id, req.user.role),
  );
  if (!changed) throw new AppError(404, 'Notification not found.', 'NOTIFICATION_NOT_FOUND');
  res.status(204).end();
});

const markAllRead = asyncHandler(async (req, res) => {
  await withTransaction((client) =>
    notificationModel.markAllRead(client, req.user.id, req.user.role),
  );
  res.status(204).end();
});

module.exports = { list, markRead, markAllRead };
