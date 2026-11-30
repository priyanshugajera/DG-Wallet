import { body } from 'express-validator';

export const registerRules = [
  body('fullName').trim().isLength({ min: 2, max: 80 }).withMessage('Full name must be 2 to 80 characters.'),
  body('username').trim().matches(/^[a-zA-Z0-9_]{3,24}$/).withMessage('Username must be 3–24 letters, numbers, or underscores.'),
  body('email').trim().isEmail().withMessage('Enter a valid email address.'),
  body('password').isLength({ min: 8, max: 72 }).matches(/[A-Za-z]/).matches(/[0-9]/).withMessage('Password must be at least 8 characters and include a letter and a number.')
];

export const loginRules = [
  body('identifier').trim().isLength({ min: 3, max: 120 }).withMessage('Enter your email or username.'),
  body('password').isString().isLength({ min: 1, max: 72 }).withMessage('Enter your password.')
];

export const changePasswordRules = [
  body('currentPassword').isString().notEmpty().withMessage('Enter your current password.'),
  body('newPassword').isLength({ min: 8, max: 72 }).matches(/[A-Za-z]/).matches(/[0-9]/).withMessage('New password must be at least 8 characters and include a letter and a number.')
];
