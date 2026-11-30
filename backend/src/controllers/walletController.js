import crypto from 'node:crypto';
import { asyncHandler } from '../utils/asyncHandler.js';
import { addDemoFunds, getStatement, getTransactions, getTransferReceipt, getWalletOverview, getWalletSummary, lookupRecipient, transferFunds } from '../services/walletService.js';

export const overview = asyncHandler(async (req, res) => res.json({ success: true, ...(await getWalletOverview(req.user._id)) }));
export const summary = asyncHandler(async (req, res) => res.json({ success: true, summary: await getWalletSummary(req.user._id, req.query.period) }));
export const recipientLookup = asyncHandler(async (req, res) => res.json({ success: true, recipient: await lookupRecipient(req.user._id, req.body.identifier) }));

export const addMoney = asyncHandler(async (req, res) => {
  const idempotencyKey = req.get('Idempotency-Key') || crypto.randomUUID();
  const result = await addDemoFunds({ userId: req.user._id, ...req.body, idempotencyKey });
  res.status(201).json({ success: true, topUp: result, message: 'Demo virtual funds added successfully.' });
});

export const transfer = asyncHandler(async (req, res) => {
  const idempotencyKey = req.get('Idempotency-Key') || crypto.randomUUID();
  const result = await transferFunds({ senderUserId: req.user._id, ...req.body, idempotencyKey });
  res.status(201).json({ success: true, transfer: result, message: 'Virtual funds transferred successfully.' });
});

export const transactions = asyncHandler(async (req, res) => res.json({ success: true, ...(await getTransactions(req.user._id, req.query)) }));
export const statement = asyncHandler(async (req, res) => res.json({ success: true, statement: await getStatement(req.user._id, req.query) }));
export const receipt = asyncHandler(async (req, res) => res.json({ success: true, transaction: await getTransferReceipt(req.user._id, req.params.reference) }));
