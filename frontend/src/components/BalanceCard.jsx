import { ArrowUpRight, Copy, Eye, EyeOff, Wallet } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { formatINR } from '../utils/format';

export default function BalanceCard({ balance, accountNumber, onTransfer }) {
  const [visible, setVisible] = useState(true);
  async function copyAccount() {
    try { await navigator.clipboard.writeText(accountNumber || ''); toast.success('Account number copied'); }
    catch { toast.error('Could not copy account number'); }
  }
  return <section className="balance-card">
    <div className="balance-orb orb-one" /><div className="balance-orb orb-two" />
    <div className="balance-card-top">
      <div className="balance-label"><span className="balance-icon"><Wallet size={17} /></span> Total wallet balance</div>
      <button className="icon-button translucent" onClick={() => setVisible((value) => !value)} aria-label={visible ? 'Hide balance' : 'Show balance'}>
        {visible ? <Eye size={17} /> : <EyeOff size={17} />}
      </button>
    </div>
    <div className="balance-amount">{visible ? formatINR(balance) : '₹ ••••••'}</div>
    <div className="balance-card-bottom">
      <div><span className="overline">DG WALLET ACCOUNT</span><button className="account-number" onClick={copyAccount}>{accountNumber || '—'} <Copy size={13} /></button></div>
      <button className="balance-cta" onClick={onTransfer}>Transfer money <ArrowUpRight size={16} /></button>
    </div>
    <div className="balance-card-shine" />
  </section>;
}
