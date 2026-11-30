import mongoose from 'mongoose';

const walletSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  // Integer paise: ₹100.00 is stored as 10000, never as a floating-point number.
  balancePaise: { type: Number, required: true, default: 0, min: 0, validate: Number.isSafeInteger },
  currency: { type: String, enum: ['INR'], default: 'INR' },
  status: { type: String, enum: ['ACTIVE', 'INACTIVE'], default: 'ACTIVE' }
}, { timestamps: true });

export default mongoose.model('Wallet', walletSchema);
