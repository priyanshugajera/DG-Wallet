import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from '../src/models/User.js';
import Wallet from '../src/models/Wallet.js';
import LedgerEntry from '../src/models/LedgerEntry.js';
import Transfer from '../src/models/Transfer.js';

if (process.env.NODE_ENV !== 'development') {
  console.error('Seed script blocked. Set NODE_ENV=development in backend/.env for local demo use only.');
  process.exit(1);
}

const demoUsers = [
  { fullName: 'Priya Shah', username: 'priya', email: 'priya@dgwallet.demo', walletAccountNumber: 'DG1000000001', balancePaise: 2500000 },
  { fullName: 'Aarav Patel', username: 'aarav', email: 'aarav@dgwallet.demo', walletAccountNumber: 'DG1000000002', balancePaise: 1250000 }
];

async function seed() {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is missing from backend/.env.');
  await mongoose.connect(process.env.MONGODB_URI);
  const passwordHash = await bcrypt.hash('Demo@12345', 12);
  const demoWallets = [];

  // Ensure the sample identities and wallets exist before we clean their demo history.
  for (const demo of demoUsers) {
    const user = await User.findOneAndUpdate(
      { email: demo.email },
      { $set: { fullName: demo.fullName, username: demo.username, passwordHash, walletAccountNumber: demo.walletAccountNumber, accountStatus: 'ACTIVE' } },
      { upsert: true, new: true, runValidators: true }
    );
    const wallet = await Wallet.findOneAndUpdate(
      { user: user._id },
      { $set: { balancePaise: demo.balancePaise, status: 'ACTIVE', currency: 'INR' } },
      { upsert: true, new: true }
    );
    demoWallets.push({ demo, wallet });
  }

  const walletIds = demoWallets.map(({ wallet }) => wallet._id);
  const relatedTransfers = await Transfer.find({ $or: [{ senderWallet: { $in: walletIds } }, { receiverWallet: { $in: walletIds } }] }).select('_id');
  const transferIds = relatedTransfers.map((item) => item._id);

  // Remove both ledger sides of every demo transfer before resetting these balances.
  await LedgerEntry.deleteMany({ $or: [{ wallet: { $in: walletIds } }, { transfer: { $in: transferIds } }] });
  await Transfer.deleteMany({ _id: { $in: transferIds } });

  for (const { demo, wallet } of demoWallets) {
    // Opening funds are visible as DEMO_CREDIT ledger rows, not hidden balance edits.
    await LedgerEntry.create({
      wallet: wallet._id,
      direction: 'DEMO_CREDIT',
      amountPaise: demo.balancePaise,
      reference: `DEMO-OPENING-${demo.walletAccountNumber}`,
      description: 'Development demo opening balance',
      occurredAt: new Date()
    });
  }

  console.log('DG Wallet demo users are ready:');
  console.log('Priya: priya@dgwallet.demo / Demo@12345');
  console.log('Aarav: aarav@dgwallet.demo / Demo@12345');
  console.log('Virtual balances: Priya ₹25,000.00 | Aarav ₹12,500.00');
  await mongoose.disconnect();
}

seed().catch(async (error) => {
  console.error('Seed failed:', error.message);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
