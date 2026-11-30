import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'node:crypto';
import User from '../models/User.js';
import Wallet from '../models/Wallet.js';
import AppError from '../utils/AppError.js';

function createWalletAccountNumber() {
  // The server creates public account numbers; users cannot choose or edit them.
  return `DG${Date.now().toString().slice(-7)}${crypto.randomInt(10000, 99999)}`;
}

export async function registerUser({ fullName, username, email, password }) {
  const normalizedEmail = email.trim().toLowerCase();
  const normalizedUsername = username.trim().toLowerCase();
  const exists = await User.findOne({ $or: [{ email: normalizedEmail }, { username: normalizedUsername }] });
  if (exists) throw new AppError('An account with that email or username already exists.', 409, 'ACCOUNT_EXISTS');

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({ fullName: fullName.trim(), username: normalizedUsername, email: normalizedEmail, passwordHash, walletAccountNumber: createWalletAccountNumber() });
  try {
    await Wallet.create({ user: user._id, balancePaise: 0 });
  } catch (error) {
    await User.deleteOne({ _id: user._id });
    throw error;
  }
  return user;
}

export async function authenticateUser({ identifier, password }) {
  const normalized = identifier.trim().toLowerCase();
  const user = await User.findOne({ $or: [{ email: normalized }, { username: normalized }] }).select('+passwordHash');
  const matches = user ? await bcrypt.compare(password, user.passwordHash) : false;
  if (!matches || user.accountStatus !== 'ACTIVE') throw new AppError('Invalid login details. Please try again.', 401, 'INVALID_CREDENTIALS');
  return user;
}

export function createSessionToken(user) {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) throw new Error('JWT_SECRET must contain at least 32 characters.');
  return jwt.sign({ sub: user._id.toString() }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '1d', issuer: 'dg-wallet' });
}

export async function updatePassword(userId, currentPassword, newPassword) {
  const user = await User.findById(userId).select('+passwordHash');
  if (!user || !(await bcrypt.compare(currentPassword, user.passwordHash))) throw new AppError('Current password is incorrect.', 400, 'CURRENT_PASSWORD_INVALID');
  user.passwordHash = await bcrypt.hash(newPassword, 12);
  await user.save();
}
