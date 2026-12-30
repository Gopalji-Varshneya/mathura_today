const jwt = require('jsonwebtoken');
const asyncHandler = require('./asyncHandler');
const { AppError } = require('./errorHandler');
const userModel = require('../models/userModel');

function getSecret() {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error('JWT_SECRET must be set to a random value of at least 32 characters.');
  }
  return process.env.JWT_SECRET;
}

function createToken(userId, rememberMe = false) {
  return jwt.sign({ sub: userId }, getSecret(), {
    expiresIn: rememberMe ? '30d' : '8h',
  });
}

const authenticate = asyncHandler(async (req, _res, next) => {
  const authorization = req.get('authorization') || '';
  const [scheme, token] = authorization.split(' ');
  if (scheme !== 'Bearer' || !token) {
    throw new AppError(401, 'Authentication is required.', 'UNAUTHENTICATED');
  }

  const secret = getSecret();
  let claims;
  try {
    claims = jwt.verify(token, secret);
  } catch {
    throw new AppError(401, 'The access token is invalid or expired.', 'INVALID_TOKEN');
  }

  const user = await userModel.findById(claims.sub, undefined, { rawMarker: true });
  if (!user || user.status !== 'approved') {
    throw new AppError(401, 'This account is not active.', 'ACCOUNT_INACTIVE');
  }

  req.user = user;
  next();
});

function authorize(...roles) {
  return (req, _res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(new AppError(403, 'You do not have permission to perform this action.', 'FORBIDDEN'));
    }
    return next();
  };
}

module.exports = { authenticate, authorize, createToken };
