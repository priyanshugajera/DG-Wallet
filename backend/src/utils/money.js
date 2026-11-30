import AppError from './AppError.js';

/** Convert a user-entered INR amount into integer paise without floating-point math. */
export function toPaise(value) {
  const text = String(value ?? '').trim();
  if (!/^\d{1,9}(\.\d{1,2})?$/.test(text)) {
    throw new AppError('Enter a valid amount with up to two decimal places.', 400, 'INVALID_AMOUNT');
  }
  const [rupees, paise = ''] = text.split('.');
  const amount = Number(rupees) * 100 + Number(paise.padEnd(2, '0'));
  if (!Number.isSafeInteger(amount) || amount <= 0) {
    throw new AppError('Transfer amount must be greater than zero.', 400, 'INVALID_AMOUNT');
  }
  if (amount > 100000000) {
    throw new AppError('The transfer amount is above the demo limit.', 400, 'AMOUNT_LIMIT');
  }
  return amount;
}

/** Convert integer paise to a readable INR string for API responses. */
export function fromPaise(paise) {
  const safeValue = Number(paise || 0);
  return (safeValue / 100).toFixed(2);
}

/** Validate a public username/account lookup value before database use. */
export function normalizeIdentifier(value) {
  const normalized = String(value ?? '').trim();
  if (normalized.length < 3 || normalized.length > 40) {
    throw new AppError('Enter a valid username or DG account number.', 400, 'INVALID_RECIPIENT');
  }
  return normalized;
}
