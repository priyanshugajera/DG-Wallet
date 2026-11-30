import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Wallet from '../models/Wallet.js';
import Transfer from '../models/Transfer.js';
import LedgerEntry from '../models/LedgerEntry.js';
import AppError from '../utils/AppError.js';
import { fromPaise, normalizeIdentifier, toPaise } from '../utils/money.js';

function newReference() {
  return `DGW-${new Date().toISOString().slice(0, 10).replaceAll('-', '')}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
}

export async function getWalletForUser(userId) {
  const wallet = await Wallet.findOne({ user: userId, status: 'ACTIVE' });
  if (!wallet) throw new AppError('Your wallet is unavailable.', 404, 'WALLET_NOT_FOUND');
  return wallet;
}

export async function getWalletOverview(userId) {
  const [wallet, user] = await Promise.all([
    getWalletForUser(userId),
    User.findById(userId).select('fullName username email walletAccountNumber createdAt accountStatus')
  ]);
  return {
    account: user,
    wallet: { id: wallet._id, balancePaise: wallet.balancePaise, balance: fromPaise(wallet.balancePaise), currency: wallet.currency, status: wallet.status }
  };
}

export async function lookupRecipient(userId, rawIdentifier) {
  const identifier = normalizeIdentifier(rawIdentifier);
  const isAccountNumber = /^DG\d{8,}$/i.test(identifier);
  const user = await User.findOne({
    accountStatus: 'ACTIVE',
    ...(isAccountNumber ? { walletAccountNumber: identifier.toUpperCase() } : { username: identifier.toLowerCase() })
  }).select('fullName username walletAccountNumber accountStatus');
  if (!user) throw new AppError('No active DG Wallet account was found for that recipient.', 404, 'RECIPIENT_NOT_FOUND');
  if (user._id.toString() === userId.toString()) throw new AppError('You cannot transfer money to your own wallet.', 400, 'SELF_TRANSFER');
  return { fullName: user.fullName, username: user.username, walletAccountNumber: user.walletAccountNumber };
}

/**
 * Perform one atomic virtual transfer. Both balance changes and all ledger writes
 * share the same MongoDB session, so a partial debit/credit cannot be committed.
 */
export async function transferFunds({ senderUserId, recipientIdentifier, amount, description, password, idempotencyKey }) {
  const amountPaise = toPaise(amount);
  await verifyWalletActionPassword(senderUserId, password);
  if (!idempotencyKey || idempotencyKey.length < 12 || idempotencyKey.length > 100) {
    throw new AppError('Transfer request key is missing. Please try again.', 400, 'IDEMPOTENCY_KEY_REQUIRED');
  }

  const senderWallet = await getWalletForUser(senderUserId);
  const existing = await Transfer.findOne({ senderWallet: senderWallet._id, idempotencyKey });
  if (existing) {
    const receipt = await getTransferReceipt(senderUserId, existing.reference);
    const freshWallet = await getWalletForUser(senderUserId);
    return { reference: receipt.reference, status: receipt.status, amount: receipt.amount, amountPaise: receipt.amountPaise, recipient: receipt.counterparty, balance: fromPaise(freshWallet.balancePaise), balancePaise: freshWallet.balancePaise };
  }

  const recipient = await lookupRecipient(senderUserId, recipientIdentifier);
  const recipientUser = await User.findOne({ walletAccountNumber: recipient.walletAccountNumber, accountStatus: 'ACTIVE' });
  const receiverWallet = await getWalletForUser(recipientUser._id);
  if (senderWallet._id.equals(receiverWallet._id)) throw new AppError('You cannot transfer money to your own wallet.', 400, 'SELF_TRANSFER');

  const session = await mongoose.startSession();
  const reference = newReference();
  let response;
  try {
    await session.withTransaction(async () => {
      // This conditional update prevents an overdraft even under concurrent requests.
      const debit = await Wallet.updateOne(
        { _id: senderWallet._id, status: 'ACTIVE', balancePaise: { $gte: amountPaise } },
        { $inc: { balancePaise: -amountPaise } },
        { session }
      );
      if (debit.modifiedCount !== 1) throw new AppError('Insufficient virtual balance for this transfer.', 400, 'INSUFFICIENT_BALANCE');

      const credit = await Wallet.updateOne(
        { _id: receiverWallet._id, status: 'ACTIVE' },
        { $inc: { balancePaise: amountPaise } },
        { session }
      );
      if (credit.modifiedCount !== 1) throw new AppError('Recipient wallet is not available.', 409, 'RECIPIENT_WALLET_UNAVAILABLE');

      const [transfer] = await Transfer.create([{
        reference,
        senderWallet: senderWallet._id,
        receiverWallet: receiverWallet._id,
        amountPaise,
        description: (description || '').trim() || 'Wallet transfer',
        status: 'COMPLETED',
        idempotencyKey
      }], { session });

      // Two private ledger entries let each account see its own debit/credit row.
      await LedgerEntry.create([
        { wallet: senderWallet._id, direction: 'DEBIT', amountPaise, transfer: transfer._id, reference, counterpartyWallet: receiverWallet._id, description: (description || '').trim() || `Sent to ${recipient.fullName}` },
        { wallet: receiverWallet._id, direction: 'CREDIT', amountPaise, transfer: transfer._id, reference, counterpartyWallet: senderWallet._id, description: (description || '').trim() || `Received from sender` }
      ], { session, ordered: true });

      const updatedSender = await Wallet.findById(senderWallet._id).session(session);
      response = {
        reference,
        status: 'COMPLETED',
        amount: fromPaise(amountPaise),
        amountPaise,
        recipient: { fullName: recipient.fullName, username: recipient.username, walletAccountNumber: recipient.walletAccountNumber },
        balance: fromPaise(updatedSender.balancePaise),
        balancePaise: updatedSender.balancePaise
      };
    });
  } catch (error) {
    // If another request already committed the same idempotency key, return it.
    if (error.code === 11000) {
      const duplicate = await Transfer.findOne({ senderWallet: senderWallet._id, idempotencyKey });
      if (duplicate) {
        const receipt = await getTransferReceipt(senderUserId, duplicate.reference);
        const freshWallet = await getWalletForUser(senderUserId);
        return { reference: receipt.reference, status: receipt.status, amount: receipt.amount, amountPaise: receipt.amountPaise, recipient: receipt.counterparty, balance: fromPaise(freshWallet.balancePaise), balancePaise: freshWallet.balancePaise };
      }
    }
    throw error;
  } finally {
    await session.endSession();
  }
  return response;
}

/** Verify the account password on the server before changing wallet funds. */
async function verifyWalletActionPassword(userId, password) {
  const user = await User.findById(userId).select('+passwordHash');
  const matches = user && typeof password === 'string' && await bcrypt.compare(password, user.passwordHash);
  if (!matches) throw new AppError('Your password is incorrect. No wallet changes were made.', 401, 'INVALID_ACTION_PASSWORD');
}

/**
 * Add explicitly-labelled demo funds. This is not a payment or bank deposit.
 * Wallet balance and the DEMO_CREDIT ledger row commit in one MongoDB transaction.
 */
export async function addDemoFunds({ userId, amount, password, idempotencyKey }) {
  const amountPaise = toPaise(amount);
  await verifyWalletActionPassword(userId, password);
  if (!idempotencyKey || idempotencyKey.length < 12 || idempotencyKey.length > 100) {
    throw new AppError('Top-up request key is missing. Please try again.', 400, 'IDEMPOTENCY_KEY_REQUIRED');
  }

  const wallet = await getWalletForUser(userId);
  const existing = await LedgerEntry.findOne({ wallet: wallet._id, idempotencyKey }).select('+idempotencyKey');
  if (existing) {
    const freshWallet = await getWalletForUser(userId);
    return {
      reference: existing.reference,
      direction: 'DEMO_CREDIT',
      amount: fromPaise(existing.amountPaise),
      amountPaise: existing.amountPaise,
      balance: fromPaise(freshWallet.balancePaise),
      balancePaise: freshWallet.balancePaise
    };
  }

  const session = await mongoose.startSession();
  const reference = newReference();
  let response;
  try {
    await session.withTransaction(async () => {
      const credit = await Wallet.updateOne(
        { _id: wallet._id, status: 'ACTIVE' },
        { $inc: { balancePaise: amountPaise } },
        { session }
      );
      if (credit.modifiedCount !== 1) throw new AppError('Your wallet is not available.', 409, 'WALLET_UNAVAILABLE');

      const [entry] = await LedgerEntry.create([{
        wallet: wallet._id,
        direction: 'DEMO_CREDIT',
        amountPaise,
        reference,
        idempotencyKey,
        description: 'Demo wallet top-up'
      }], { session });

      const updatedWallet = await Wallet.findById(wallet._id).session(session);
      response = {
        reference: entry.reference,
        direction: entry.direction,
        amount: fromPaise(amountPaise),
        amountPaise,
        balance: fromPaise(updatedWallet.balancePaise),
        balancePaise: updatedWallet.balancePaise
      };
    });
  } catch (error) {
    if (error.code === 11000) {
      const duplicate = await LedgerEntry.findOne({ wallet: wallet._id, idempotencyKey }).select('+idempotencyKey');
      if (duplicate) {
        const freshWallet = await getWalletForUser(userId);
        return {
          reference: duplicate.reference,
          direction: 'DEMO_CREDIT',
          amount: fromPaise(duplicate.amountPaise),
          amountPaise: duplicate.amountPaise,
          balance: fromPaise(freshWallet.balancePaise),
          balancePaise: freshWallet.balancePaise
        };
      }
    }
    throw error;
  } finally {
    await session.endSession();
  }
  return response;
}

function mapLedgerEntry(entry, currentWalletId) {
  const isDebit = entry.direction === 'DEBIT';
  return {
    id: entry._id,
    reference: entry.reference,
    direction: entry.direction,
    amountPaise: entry.amountPaise,
    amount: fromPaise(entry.amountPaise),
    signedAmount: `${isDebit ? '-' : '+'}₹${fromPaise(entry.amountPaise)}`,
    description: entry.description,
    status: 'COMPLETED',
    occurredAt: entry.occurredAt,
    counterparty: entry.counterpartyWallet?.user ? {
      fullName: entry.counterpartyWallet.user.fullName,
      username: entry.counterpartyWallet.user.username,
      walletAccountNumber: entry.counterpartyWallet.user.walletAccountNumber
    } : null
  };
}

const ledgerPopulate = { path: 'counterpartyWallet', select: 'user', populate: { path: 'user', select: 'fullName username walletAccountNumber' } };

export async function getTransactions(userId, { page = 1, limit = 10, direction = 'ALL', search = '', from, to } = {}) {
  const wallet = await getWalletForUser(userId);
  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(50, Math.max(1, Number(limit) || 10));
  const filter = { wallet: wallet._id };
  if (direction === 'DEBIT') filter.direction = 'DEBIT';
  if (direction === 'CREDIT') filter.direction = { $in: ['CREDIT', 'DEMO_CREDIT'] };
  const dateRange = {};
  if (from && !Number.isNaN(Date.parse(from))) dateRange.$gte = new Date(from);
  if (to && !Number.isNaN(Date.parse(to))) dateRange.$lte = new Date(`${to}T23:59:59.999`);
  if (Object.keys(dateRange).length) filter.occurredAt = dateRange;
  if (search.trim()) {
    const safeSearch = search.trim().slice(0, 40).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [
      { reference: { $regex: safeSearch, $options: 'i' } },
      { description: { $regex: safeSearch, $options: 'i' } }
    ];
  }
  const [rows, total] = await Promise.all([
    LedgerEntry.find(filter).sort({ occurredAt: -1 }).skip((safePage - 1) * safeLimit).limit(safeLimit).populate(ledgerPopulate),
    LedgerEntry.countDocuments(filter)
  ]);
  return { items: rows.map((row) => mapLedgerEntry(row, wallet._id)), pagination: { page: safePage, limit: safeLimit, total, pages: Math.ceil(total / safeLimit) } };
}

export async function getStatement(userId, { limit = 10, from, to } = {}) {
  const wallet = await getWalletForUser(userId);
  const filter = { wallet: wallet._id };
  const dateFilter = {};
  if (from && !Number.isNaN(Date.parse(from))) dateFilter.$gte = new Date(from);
  if (to && !Number.isNaN(Date.parse(to))) dateFilter.$lte = new Date(`${to}T23:59:59.999`);
  if (Object.keys(dateFilter).length) filter.occurredAt = dateFilter;
  const safeLimit = Math.min(100, Math.max(1, Number(limit) || 10));
  const rows = await LedgerEntry.find(filter).sort({ occurredAt: -1 }).limit(safeLimit).populate(ledgerPopulate);
  return { items: rows.map((row) => mapLedgerEntry(row, wallet._id)), currentBalance: fromPaise(wallet.balancePaise), currentBalancePaise: wallet.balancePaise };
}

export async function getTransferReceipt(userId, reference) {
  const wallet = await getWalletForUser(userId);
  const entry = await LedgerEntry.findOne({ wallet: wallet._id, reference }).populate(ledgerPopulate).populate('transfer');
  if (!entry) throw new AppError('Transaction not found in your wallet.', 404, 'TRANSACTION_NOT_FOUND');
  const transfer = entry.transfer;
  const other = entry.counterpartyWallet?.user;
  // Opening-balance/demo credit ledger entries do not belong to a peer transfer.
  return {
    reference: entry.reference,
    direction: entry.direction,
    amount: fromPaise(transfer?.amountPaise ?? entry.amountPaise),
    amountPaise: transfer?.amountPaise ?? entry.amountPaise,
    description: transfer?.description ?? entry.description,
    status: transfer?.status ?? 'COMPLETED',
    occurredAt: transfer?.createdAt ?? entry.occurredAt,
    counterparty: other ? { fullName: other.fullName, username: other.username, walletAccountNumber: other.walletAccountNumber } : null,
    receiptLabel: 'DG Wallet virtual transaction receipt'
  };
}

export async function getWalletSummary(userId, period = 'month') {
  const wallet = await getWalletForUser(userId);
  const now = new Date();
  const from = new Date(now.getFullYear(), now.getMonth(), 1);
  if (period === 'week') from.setDate(now.getDate() - 7);
  if (period === 'year') from.setMonth(0, 1);
  const [groups, count] = await Promise.all([
    LedgerEntry.aggregate([
      { $match: { wallet: wallet._id, occurredAt: { $gte: from } } },
      { $group: { _id: '$direction', totalPaise: { $sum: '$amountPaise' } } }
    ]),
    LedgerEntry.countDocuments({ wallet: wallet._id, occurredAt: { $gte: from } })
  ]);
  const totals = Object.fromEntries(groups.map((item) => [item._id, item.totalPaise]));
  const totalCredits = (totals.CREDIT || 0) + (totals.DEMO_CREDIT || 0);
  return {
    balance: fromPaise(wallet.balancePaise),
    balancePaise: wallet.balancePaise,
    credits: fromPaise(totalCredits),
    debits: fromPaise(totals.DEBIT || 0),
    creditPaise: totalCredits,
    debitPaise: totals.DEBIT || 0,
    transactionCount: count,
    period
  };
}
