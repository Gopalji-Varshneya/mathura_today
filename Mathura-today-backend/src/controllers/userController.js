const asyncHandler = require('../middleware/asyncHandler');
const { AppError } = require('../middleware/errorHandler');
const { withTransaction } = require('../config/database');
const userModel = require('../models/userModel');
const notificationModel = require('../models/notificationModel');
const emailService = require('../services/emailService');

const list = asyncHandler(async (req, res) => {
  const users = await userModel.list({
    role: req.query.role,
    status: req.query.status,
  });
  res.json({ users });
});

const updateStatus = asyncHandler(async (req, res) => {
  if (req.params.id === req.user.id) {
    throw new AppError(400, 'You cannot change your own account status.', 'SELF_STATUS_CHANGE');
  }
  const { status, rejectionReason } = req.validatedBody;
  let sendAcceptanceEmail = false;
  const user = await withTransaction(async (client) => {
    const existing = await userModel.findById(req.params.id, client);
    if (!existing) throw new AppError(404, 'User not found.', 'USER_NOT_FOUND');
    const updated = await userModel.updateStatus(req.params.id, status, rejectionReason, client);
    sendAcceptanceEmail = status === 'approved' && existing.status !== 'approved';
    if (status !== existing.status) {
      await notificationModel.create(client, {
        targetRole: existing.role,
        targetUserId: existing.id,
        message: status === 'approved'
          ? 'Your newsroom account has been approved.'
          : status === 'rejected'
            ? `Your newsroom account application was rejected: ${updated.rejectionReason}`
            : 'Your newsroom account status has changed.',
      });
    }
    return updated;
  });
  if (sendAcceptanceEmail) {
    try {
      await emailService.sendRoleAcceptedEmail(user);
    } catch (error) {
      console.error(`Acceptance email failed for ${user.email}:`, error.message);
    }
  }
  res.json({ user });
});

module.exports = { list, updateStatus };
