import mongoose from 'mongoose';

const ledgerEntrySchema = new mongoose.Schema({
  wallet: { type: mongoose.Schema.Types.ObjectId, ref: 'Wallet', required: true, index: true },
  direction: { type: String, enum: ['DEBIT', 'CREDIT', 'DEMO_CREDIT'], required: true },
  amountPaise: { type: Number, required: true, min: 1, validate: Number.isSafeInteger },
  transfer: { type: mongoose.Schema.Types.ObjectId, ref: 'Transfer', default: null, index: true },
  reference: { type: String, required: true, index: true },
  // Set only for idempotent demo top-ups; normal peer transfers leave it empty.
  idempotencyKey: { type: String, default: null, select: false },
  counterpartyWallet: { type: mongoose.Schema.Types.ObjectId, ref: 'Wallet', default: null },
  description: { type: String, trim: true, maxlength: 120, default: '' },
  occurredAt: { type: Date, default: Date.now, index: true }
}, { timestamps: true });

ledgerEntrySchema.index({ wallet: 1, occurredAt: -1 });
ledgerEntrySchema.index({ wallet: 1, reference: 1 });
ledgerEntrySchema.index({ wallet: 1, idempotencyKey: 1 }, { unique: true, partialFilterExpression: { idempotencyKey: { $type: 'string' } } });
export default mongoose.model('LedgerEntry', ledgerEntrySchema);
