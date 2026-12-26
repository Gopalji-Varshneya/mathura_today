class AppError extends Error {
  constructor(statusCode, message, code) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
  }
}

function notFound(req, _res, next) {
  next(new AppError(404, `Route not found: ${req.method} ${req.originalUrl}`, 'NOT_FOUND'));
}

function errorHandler(error, _req, res, _next) {
  if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
    return res.status(400).json({
      error: { code: 'INVALID_JSON', message: 'Request body must be valid JSON.' },
    });
  }

  if (error.code === '23505') {
    return res.status(409).json({
      error: { code: 'DUPLICATE_RESOURCE', message: 'A record with those details already exists.' },
    });
  }

  if (error.code === '23503') {
    return res.status(400).json({
      error: { code: 'INVALID_REFERENCE', message: 'A referenced record does not exist.' },
    });
  }

  const statusCode = error.statusCode || 500;
  if (statusCode >= 500) console.error(error);
  return res.status(statusCode).json({
    error: {
      code: error.code || 'INTERNAL_SERVER_ERROR',
      message: statusCode >= 500 ? 'An unexpected server error occurred.' : error.message,
      ...(error.details ? { details: error.details } : {}),
    },
  });
}

module.exports = { AppError, notFound, errorHandler };
