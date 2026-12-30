const { getMediaBaseUrl } = require('../utils/mediaUrl');
const { verifyMediaAccess } = require('../utils/mediaToken');
const { AppError } = require('../middleware/errorHandler');
const asyncHandler = require('../middleware/asyncHandler');
const { withTransaction } = require('../config/database');
const userModel = require('../models/userModel');
const notificationModel = require('../models/notificationModel');
const emailService = require('../services/emailService');

function parseDataUri(dataUri) {
  const match = typeof dataUri === 'string' && dataUri.match(/^data:([^;]+);base64,(.+)$/s);
  if (!match) return null;
  return {
    mimeType: match[1],
    buffer: Buffer.from(match[2], 'base64'),
  };
}

const list = asyncHandler(async (req, res) => {
  const users = await userModel.list(
    {
      role: req.query.role,
      status: req.query.status,
    },
    { mediaBaseUrl: getMediaBaseUrl(req) },
  );
  res.json({ users });
});

const getAvatar = asyncHandler(async (req, res) => {
  if (!verifyMediaAccess('user_avatar', req.params.id, req.query.exp, req.query.sig)) {
    throw new AppError(401, 'Invalid or expired media signature.', 'INVALID_TOKEN');
  }
  const profileImage = await userModel.findAvatarById(req.params.id);
  if (!profileImage) {
    throw new AppError(404, 'Profile image not found.', 'IMAGE_NOT_FOUND');
  }
  const parsed = parseDataUri(profileImage);
  res.set('Cross-Origin-Resource-Policy', 'cross-origin');
  res.set('Cache-Control', 'private, max-age=3600');
  if (!parsed) {
    return res.redirect(302, profileImage);
  }
  res.set('Content-Type', parsed.mimeType);
  res.set('Content-Length', String(parsed.buffer.length));
  return res.end(parsed.buffer);
});

const updateStatus = asyncHandler(async (req, res) => {
  if (req.params.id === req.user.id) {
    throw new AppError(400, 'You cannot change your own account status.', 'SELF_STATUS_CHANGE');
  }
  const { status, rejectionReason } = req.validatedBody;
  let sendAcceptanceEmail = false;
  const mediaBaseUrl = getMediaBaseUrl(req);
  const user = await withTransaction(async (client) => {
    const existing = await userModel.findById(req.params.id, client);
    if (!existing) throw new AppError(404, 'User not found.', 'USER_NOT_FOUND');
    const updated = await userModel.updateStatus(
      req.params.id,
      status,
      rejectionReason,
      client,
      { mediaBaseUrl },
    );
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

module.exports = { list, getAvatar, updateStatus };
