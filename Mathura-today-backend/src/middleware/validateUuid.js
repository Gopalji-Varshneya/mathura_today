const { AppError } = require('./errorHandler');

module.exports = (parameter) => (req, _res, next) => {
  const value = req.params[parameter];
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value)) {
    return next(new AppError(400, `The ${parameter} must be a valid UUID.`, 'INVALID_ID'));
  }
  return next();
};
