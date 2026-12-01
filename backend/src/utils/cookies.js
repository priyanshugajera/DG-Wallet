
const isProduction = process.env.NODE_ENV === 'production';

const cookieSameSite = isProduction ? 'none' : 'lax';

export const authCookieOptions = {
  httpOnly: true,
  secure: isProduction || process.env.COOKIE_SECURE === 'true',
  sameSite: cookieSameSite,
  path: '/',
  maxAge: 24 * 60 * 60 * 1000
};

export const csrfCookieOptions = {
  httpOnly: false,
  secure: isProduction || process.env.COOKIE_SECURE === 'true',
  sameSite: cookieSameSite,
  path: '/',
  maxAge: 24 * 60 * 60 * 1000
};
