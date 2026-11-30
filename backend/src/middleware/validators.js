import { validationResult } from 'express-validator';
import AppError from '../utils/AppError.js';

/** Stop a route when any express-validator rule fails. */
export function validateRequest(req, _res, next) {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    const first = result.array({ onlyFirstError: true })[0];
    return next(new AppError(first.msg || 'Please check the submitted information.', 400, 'VALIDATION_ERROR'));
  }
  next();
}
