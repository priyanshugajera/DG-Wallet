import crypto from 'node:crypto';
import AppError from '../utils/AppError.js';

// Signed, short-lived CSRF tokens avoid relying on a browser-readable cookie
// when the frontend and API are hosted on separate Render subdomains.
const TOKEN_TTL_MS = 2 * 60 * 60 * 1000;
const CLOCK_SKEW_MS = 60 * 1000;

function getCsrfSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error('JWT_SECRET must contain at least 32 characters to sign CSRF tokens.');
  }
  return secret;
}

function signPayload(payload) {
  return crypto.createHmac('sha256', getCsrfSecret()).update(payload).digest('hex');
}

function createCsrfToken() {
  const issuedAt = String(Date.now());
  const nonce = crypto.randomBytes(32).toString('hex');
  const payload = `${issuedAt}.${nonce}`;
  return `${payload}.${signPayload(payload)}`;
}

function isValidCsrfToken(token) {
  if (typeof token !== 'string') return false;

  const parts = token.split('.');
  if (parts.length !== 3) return false;

  const [issuedAtText, nonce, receivedSignature] = parts;
  if (!/^\d+$/.test(issuedAtText) || !/^[a-f0-9]{64}$/.test(nonce) || !/^[a-f0-9]{64}$/.test(receivedSignature)) {
    return false;
  }

  const issuedAt = Number(issuedAtText);
  const now = Date.now();
  if (!Number.isSafeInteger(issuedAt) || issuedAt > now + CLOCK_SKEW_MS || now - issuedAt > TOKEN_TTL_MS) {
    return false;
  }

  const payload = `${issuedAtText}.${nonce}`;
  const expectedSignature = signPayload(payload);
  const received = Buffer.from(receivedSignature, 'hex');
  const expected = Buffer.from(expectedSignature, 'hex');

  return received.length === expected.length && crypto.timingSafeEqual(received, expected);
}

/** Issue a signed CSRF token in JSON for the trusted frontend to keep in memory. */
export function issueCsrfToken(_req, res) {
  res.json({ success: true, csrfToken: createCsrfToken() });
}

/** Require the exact configured frontend origin and a valid signed CSRF header. */
export function protectWriteRequests(req, _res, next) {
  const safeMethods = ['GET', 'HEAD', 'OPTIONS'];
  if (safeMethods.includes(req.method)) return next();

  const allowedOrigin = process.env.CLIENT_ORIGIN || 'http://localhost:5173';
  const origin = req.get('origin');
  if (!origin || origin !== allowedOrigin) {
    return next(new AppError('Request origin is not allowed.', 403, 'ORIGIN_NOT_ALLOWED'));
  }

  const token = req.get('x-csrf-token');
  if (!isValidCsrfToken(token)) {
    return next(new AppError('Security token missing or invalid. Refresh the page and try again.', 403, 'CSRF_FAILED'));
  }

  next();
}
