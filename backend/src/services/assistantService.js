import User from '../models/User.js';
import { getWalletForUser, getTransactions } from './walletService.js';
import { fromPaise } from '../utils/money.js';

/**
 * A predictable, no-external-API assistant. All database reads are scoped to
 * the authenticated user ID supplied by the auth middleware, never by chat text.
 */
export async function answerAssistant(userId, message) {
  const text = String(message || '').toLowerCase().trim();
  const user = await User.findById(userId).select('fullName username walletAccountNumber');
  if (!user) return { reply: 'I could not load your account. Please sign in again.' };

  if (/\b(balance|how much|available amount|wallet amount|ketla|ketlu)\b/.test(text)) {
    const wallet = await getWalletForUser(userId);
    return { reply: `Your current DG Wallet virtual balance is ₹${fromPaise(wallet.balancePaise)}.`, card: { type: 'BALANCE', balance: fromPaise(wallet.balancePaise), accountNumber: user.walletAccountNumber } };
  }

  if (/\b(account number|wallet number|my account|account details|account id)\b/.test(text)) {
    return { reply: `Your DG Wallet account number is ${user.walletAccountNumber}. Keep it private and share it only with people who need to send you virtual funds.`, card: { type: 'ACCOUNT', accountNumber: user.walletAccountNumber, username: user.username } };
  }

  if (/\b(last|recent|transaction|statement|history|debit|credit)\b/.test(text)) {
    const match = text.match(/last\s+(\d{1,2})/);
    const limit = Math.min(10, Math.max(1, Number(match?.[1] || 5)));
    const result = await getTransactions(userId, { page: 1, limit });
    if (!result.items.length) return { reply: 'There are no transactions in your DG Wallet yet. Your history will appear here after a transfer.' };
    return { reply: `Here are your ${result.items.length} most recent wallet entries.`, transactions: result.items };
  }

  if (/\b(send|transfer|pay|money to)\b/.test(text)) {
    return {
      reply: 'I can guide you to the transfer page. Choose a registered DG Wallet recipient, review the recipient and amount, then confirm the transfer on the secure transfer screen.',
      action: { label: 'Open Transfer', path: '/transfer' }
    };
  }

  if (/\b(hello|hi|hey|kem cho|namaste)\b/.test(text)) {
    return { reply: `Hello ${user.fullName.split(' ')[0]}! I am DG Assistant. Ask me about your balance, account number, or recent transactions.` };
  }

  return {
    reply: 'I can help with your DG Wallet balance, account number, recent transactions, and transfer navigation. Try “Show my balance” or “Show my last 5 transactions”.',
    suggestions: ['Show my balance', 'Show my last 5 transactions', 'What is my account number?', 'I want to transfer money']
  };
}
