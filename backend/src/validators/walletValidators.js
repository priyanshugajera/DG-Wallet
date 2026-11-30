import { body } from 'express-validator';

export const recipientLookupRules = [
  body('identifier').trim().isLength({ min: 3, max: 40 }).withMessage('Enter a valid username or account number.')
];

export const transferRules = [
  body('recipientIdentifier').trim().isLength({ min: 3, max: 40 }).withMessage('Choose a valid recipient.'),
  body('amount').matches(/^\d{1,9}(\.\d{1,2})?$/).withMessage('Enter a valid amount with up to two decimal places.'),
  body('description').optional({ nullable: true }).isString().isLength({ max: 120 }).withMessage('Description must be under 120 characters.'),
  body('password').isString().isLength({ min: 1, max: 72 }).withMessage('Enter your DG Wallet password to confirm this transfer.')
];

export const topUpRules = [
  body('amount').matches(/^\d{1,9}(\.\d{1,2})?$/).withMessage('Enter a valid amount with up to two decimal places.'),
  body('password').isString().isLength({ min: 1, max: 72 }).withMessage('Enter your DG Wallet password to confirm this top-up.')
];

export const assistantRules = [
  body('message').isString().trim().isLength({ min: 1, max: 500 }).withMessage('Enter a message up to 500 characters.')
];
