import { asyncHandler } from '../utils/asyncHandler.js';
import User from '../models/User.js';
import { getWalletOverview } from '../services/walletService.js';
import AppError from '../utils/AppError.js';

export const getProfile = asyncHandler(async (req, res) => {
  const data = await getWalletOverview(req.user._id);
  res.json({ success: true, user: data.account, wallet: data.wallet });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const fullName = String(req.body.fullName || '').trim();
  if (fullName.length < 2 || fullName.length > 80) throw new AppError('Name must be 2 to 80 characters.', 400, 'INVALID_NAME');
  const user = await User.findByIdAndUpdate(req.user._id, { fullName }, { new: true, runValidators: true });
  res.json({ success: true, user: user.toSafeObject(), message: 'Profile updated.' });
});
