import { asyncHandler } from '../utils/asyncHandler.js';
import { authenticateUser, createSessionToken, registerUser, updatePassword } from '../services/authService.js';
import { authCookieOptions } from '../utils/cookies.js';

export const register = asyncHandler(async (req, res) => {
  const user = await registerUser(req.body);
  res.cookie('dg_session', createSessionToken(user), authCookieOptions);
  res.status(201).json({ success: true, user: user.toSafeObject(), message: 'Your DG Wallet account is ready.' });
});

export const login = asyncHandler(async (req, res) => {
  const user = await authenticateUser(req.body);
  res.cookie('dg_session', createSessionToken(user), authCookieOptions);
  res.json({ success: true, user: user.toSafeObject(), message: 'Welcome back to DG Wallet.' });
});

export const logout = asyncHandler(async (_req, res) => {
  res.clearCookie('dg_session', { ...authCookieOptions, maxAge: 0 });
  res.json({ success: true, message: 'You have been logged out.' });
});

export const me = asyncHandler(async (req, res) => {
  res.json({ success: true, user: req.user.toSafeObject() });
});

export const changePassword = asyncHandler(async (req, res) => {
  await updatePassword(req.user._id, req.body.currentPassword, req.body.newPassword);
  res.json({ success: true, message: 'Password updated successfully.' });
});
