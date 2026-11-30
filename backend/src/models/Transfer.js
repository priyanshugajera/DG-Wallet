import mongoose from 'mongoose';

const transferSchema = new mongoose.Schema({
  reference: { type: String, required: true, unique: true },
  senderWallet: { type: mongoose.Schema.Types.ObjectId, ref: 'Wallet', required: true, index: true },
  receiverWallet: { type: mongoose.Schema.Types.ObjectId, ref: 'Wallet', required: true, index: true },
  amountPaise: { type: Number, required: true, min: 1, validate: Number.isSafeInteger },
  description: { type: String, trim: true, maxlength: 120, default: 'Wallet transfer' },
  status: { type: String, enum: ['COMPLETED'], default: 'COMPLETED' },
  idempotencyKey: { type: String, required: true }
}, { timestamps: true });

// A retried request from the same sender cannot create a second transfer.
transferSchema.index({ senderWallet: 1, idempotencyKey: 1 }, { unique: true });
export default mongoose.model('Transfer', transferSchema);
