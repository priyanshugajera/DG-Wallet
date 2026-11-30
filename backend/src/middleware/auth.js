import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import AppError from '../utils/AppError.js';

/** Authenticate using the signed JWT stored in the HttpOnly cookie. */
export async function requireAuth(req, _res, next) {
  try {
    const token = req.cookies?.dg_session;
    if (!token) throw new AppError('Please log in to continue.', 401, 'AUTH_REQUIRED');
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.sub);
    if (!user || user.accountStatus !== 'ACTIVE') {
      throw new AppError('Your account is unavailable. Please sign in again.', 401, 'ACCOUNT_UNAVAILABLE');
    }
    req.user = user;
    next();
  } catch (error) {
    next(error instanceof AppError ? error : new AppError('Your session has expired. Please log in again.', 401, 'INVALID_SESSION'));
  }
}
