import { WalletCards } from 'lucide-react';

export default function Logo({ compact = false, light = false }) {
  return <div className={`brand ${light ? 'brand-light' : ''}`}>
    <div className="brand-mark"><WalletCards size={22} strokeWidth={2.2} /></div>
    {!compact && <span>DG <b>Wallet</b></span>}
  </div>;
}
