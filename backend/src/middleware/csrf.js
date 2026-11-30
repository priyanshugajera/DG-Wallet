import crypto from 'node:crypto';
import { csrfCookieOptions } from '../utils/cookies.js';
import AppError from '../utils/AppError.js';

/** Issue a random double-submit CSRF token. The auth cookie remains HttpOnly. */
export function issueCsrfToken(_req, res) {
  const token = crypto.randomBytes(32).toString('hex');
  res.cookie('dg_csrf', token, csrfCookieOptions);
  res.json({ success: true, csrfToken: token });
}

/** Require an allowed browser origin and matching CSRF cookie/header on writes. */
export function protectWriteRequests(req, _res, next) {
  const safeMethods = ['GET', 'HEAD', 'OPTIONS'];
  if (safeMethods.includes(req.method)) return next();

  const allowedOrigin = process.env.CLIENT_ORIGIN || 'http://localhost:5173';
  const origin = req.get('origin');
  if (origin && origin !== allowedOrigin) {
    return next(new AppError('Request origin is not allowed.', 403, 'ORIGIN_NOT_ALLOWED'));
  }
  const cookieToken = req.cookies?.dg_csrf;
  const headerToken = req.get('x-csrf-token');
  if (!cookieToken || !headerToken || cookieToken !== headerToken) {
    return next(new AppError('Security token missing or invalid. Refresh the page and try again.', 403, 'CSRF_FAILED'));
  }
  next();
}
