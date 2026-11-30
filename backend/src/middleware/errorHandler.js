import AppError from '../utils/AppError.js';

export function notFound(_req, _res, next) {
  next(new AppError('The requested API route was not found.', 404, 'ROUTE_NOT_FOUND'));
}

/** Convert all errors into a consistent safe JSON response. */
export function errorHandler(error, _req, res, _next) {
  let statusCode = error.statusCode || 500;
  let message = error.message || 'Something went wrong.';
  let code = error.code || 'SERVER_ERROR';

  if (error.name === 'ValidationError') {
    statusCode = 400; message = 'Please check the submitted information.'; code = 'VALIDATION_ERROR';
  }
  if (error.code === 11000) {
    statusCode = 409; message = 'That email, username, account number, or request already exists.'; code = 'DUPLICATE_RECORD';
  }
  if (error.name === 'CastError') {
    statusCode = 400; message = 'The supplied identifier is invalid.'; code = 'INVALID_ID';
  }
  // MongoDB transaction errors must never trigger a non-atomic fallback.
  if (error.code === 20 || /Transaction numbers are only allowed|replica set/i.test(error.message || '')) {
    statusCode = 503; message = 'Wallet transfers need MongoDB replica set support. Follow the MongoDB setup guide.'; code = 'TRANSACTIONS_UNAVAILABLE';
  }

  if (statusCode >= 500) console.error('[DG Wallet API error]', error);
  res.status(statusCode).json({ success: false, message: statusCode >= 500 && process.env.NODE_ENV === 'production' ? 'A server error occurred.' : message, code });
}
