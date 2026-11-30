import { ArrowDownLeft, ArrowUpRight, MoreHorizontal } from 'lucide-react';
import { formatDate, formatINR } from '../utils/format';

export default function TransactionRow({ item, onOpen }) {
  const isCredit = item.direction === 'CREDIT' || item.direction === 'DEMO_CREDIT';
  const person = item.counterparty?.fullName || (isCredit ? 'Wallet credit' : 'Wallet transfer');
  return <button className="transaction-row" onClick={onOpen}>
    <span className={`transaction-avatar ${isCredit ? 'credit' : 'debit'}`}>{isCredit ? <ArrowDownLeft size={18} /> : <ArrowUpRight size={18} />}</span>
    <span className="transaction-main"><strong>{person}</strong><small>{item.description || (isCredit ? 'Money received' : 'Money sent')} · {formatDate(item.occurredAt)}</small></span>
    <span className={`transaction-amount ${isCredit ? 'amount-credit' : 'amount-debit'}`}>{isCredit ? '+' : '−'}{formatINR(item.amount)}</span>
    <span className="transaction-more"><MoreHorizontal size={17} /></span>
  </button>;
}
