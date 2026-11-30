const isProduction = process.env.NODE_ENV === 'production';

export const authCookieOptions = {
  httpOnly: true,
  secure: isProduction || process.env.COOKIE_SECURE === 'true',
  sameSite: 'lax',
  path: '/',
  maxAge: 24 * 60 * 60 * 1000
};

export const csrfCookieOptions = {
  httpOnly: false,
  secure: isProduction || process.env.COOKIE_SECURE === 'true',
  sameSite: 'strict',
  path: '/',
  maxAge: 24 * 60 * 60 * 1000
};
