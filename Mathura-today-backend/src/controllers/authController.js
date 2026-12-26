const bcrypt = require('bcryptjs');
const asyncHandler = require('../middleware/asyncHandler');
const { AppError } = require('../middleware/errorHandler');
const { withTransaction } = require('../config/database');
const userModel = require('../models/userModel');
const notificationModel = require('../models/notificationModel');
const { createToken } = require('../middleware/auth');

const register = (role) => asyncHandler(async (req, res) => {
  const data = req.validatedBody;
  const email = data.email.toLowerCase();
  const passwordHash = await bcrypt.hash(data.password, 12);
  const user = await withTransaction(async (client) => {
    const createdUser = await userModel.create({ ...data, email, role }, passwordHash, client);
    await notificationModel.create(client, {
      targetRole: 'super_admin',
      message: `New ${role} registration application: ${createdUser.fullName}.`,
    });
    return createdUser;
  });
  res.status(201).json({ user });
});

const login = asyncHandler(async (req, res) => {
  const { email, phone, identifier, password, rememberMe } = req.validatedBody;
  const loginIdentifier = (identifier || email || phone || '').trim();
  const row = loginIdentifier.includes('@')
    ? await userModel.findByEmail(loginIdentifier.toLowerCase())
    : await userModel.findByPhone(loginIdentifier);
  if (!row || !(await bcrypt.compare(password, row.password_hash))) {
    throw new AppError(401, 'Email or password is incorrect.', 'INVALID_CREDENTIALS');
  }

  const user = userModel.toUser(row);
  if (user.status === 'pending') {
    throw new AppError(403, 'Your registration is awaiting administrator approval.', 'PENDING_APPROVAL');
  }
  if (user.status === 'rejected') {
    const error = new AppError(403, user.rejectionReason || 'Your registration was rejected.', 'REGISTRATION_REJECTED');
    error.details = { user };
    throw error;
  }

  res.json({ token: createToken(user.id, rememberMe), user });
});

const me = asyncHandler(async (req, res) => {
  res.json({ user: req.user });
});

module.exports = { register, login, me };
