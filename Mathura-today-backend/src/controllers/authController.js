const bcrypt = require('bcryptjs');
const asyncHandler = require('../middleware/asyncHandler');
const { AppError } = require('../middleware/errorHandler');
const { withTransaction } = require('../config/database');
const userModel = require('../models/userModel');
const notificationModel = require('../models/notificationModel');
const { createToken } = require('../middleware/auth');
const { getMediaBaseUrl } = require('../utils/mediaUrl');
const crypto = require('node:crypto');
const { query } = require('../config/database');
const emailService = require('../services/emailService');

const sendRegistrationOtp = asyncHandler(async (req, res) => {
  const email = req.validatedBody.email.toLowerCase();
  if (await userModel.findByEmail(email)) {
    throw new AppError(409, 'An account with this email already exists.', 'DUPLICATE_RESOURCE');
  }
  const otp = crypto.randomInt(0, 1_000_000).toString().padStart(6, '0');
  const otpHash = crypto.createHash('sha256').update(otp).digest('hex');
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
  await emailService.sendRegistrationOtp(email, otp);
  await query(
    `INSERT INTO email_otps (email, otp_hash, expires_at, attempts)
     VALUES ($1, $2, $3, 0)
     ON CONFLICT (email) DO UPDATE SET otp_hash = EXCLUDED.otp_hash,
       expires_at = EXCLUDED.expires_at, attempts = 0, created_at = NOW()`,
    [email, otpHash, expiresAt],
  );
  res.json({ message: 'A verification code was sent to your email. It expires in 10 minutes.' });
});

const register = (role) => asyncHandler(async (req, res) => {
  const data = req.validatedBody;
  const email = data.email.toLowerCase();
  const passwordHash = await bcrypt.hash(data.password, 12);
  const otpHash = crypto.createHash('sha256').update(data.otp).digest('hex');
  const result = await withTransaction(async (client) => {
    const otpResult = await client.query('SELECT * FROM email_otps WHERE email = $1 FOR UPDATE', [email]);
    const savedOtp = otpResult.rows[0];
    if (!savedOtp || savedOtp.expires_at <= new Date() || savedOtp.attempts >= 5) {
      throw new AppError(400, 'Verification code is invalid or expired. Request a new code.', 'INVALID_OTP');
    }
    if (savedOtp.otp_hash !== otpHash) {
      await client.query('UPDATE email_otps SET attempts = attempts + 1 WHERE email = $1', [email]);
      return { invalidOtp: true };
    }
    const createdUser = await userModel.create({ ...data, email, role }, passwordHash, client);
    await notificationModel.create(client, {
      targetRole: 'super_admin',
      message: `New ${role} registration application: ${createdUser.fullName}.`,
    });
    await client.query('DELETE FROM email_otps WHERE email = $1', [email]);
    return { user: createdUser };
  });
  if (result.invalidOtp) {
    throw new AppError(400, 'Verification code is incorrect.', 'INVALID_OTP');
  }
  res.status(201).json({ user: result.user });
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

  const user = userModel.toUser(row, { mediaBaseUrl: getMediaBaseUrl(req) });
  if (user.status === 'pending') {
    const error = new AppError(403, 'Your registration is awaiting administrator approval.', 'PENDING_APPROVAL');
    error.details = { user };
    throw error;
  }
  if (user.status === 'rejected') {
    const error = new AppError(403, user.rejectionReason || 'Your registration was rejected.', 'REGISTRATION_REJECTED');
    error.details = { user };
    throw error;
  }

  res.json({ token: createToken(user.id, rememberMe), user });
});

const me = asyncHandler(async (req, res) => {
  res.json({ user: userModel.resolveUserMedia(req.user, getMediaBaseUrl(req)) });
});

module.exports = { register, sendRegistrationOtp, login, me };
