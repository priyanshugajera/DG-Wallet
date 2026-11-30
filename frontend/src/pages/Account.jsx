import { Copy, CreditCard, ShieldCheck, UserRound, WalletCards } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { api, getErrorMessage } from '../api/client';
import { formatDate, formatINR } from '../utils/format';

export default function Account() {
  const [data, setData] = useState(null); const [loading, setLoading] = useState(true);
  useEffect(() => { api.get('/users/me').then((res) => setData(res.data)).catch((error) => toast.error(getErrorMessage(error))).finally(() => setLoading(false)); }, []);
  async function copy() { try { await navigator.clipboard.writeText(data.user.walletAccountNumber); toast.success('Account number copied'); } catch { toast.error('Could not copy'); } }
  if (loading) return <div className="page-loading">Loading your account…</div>;
  const user = data?.user; const wallet = data?.wallet;
  return <div className="page-stack"><div className="page-heading-row"><div><div className="eyebrow">YOUR DG WALLET IDENTITY</div><h1>My account<span className="wave">✦</span></h1><p>Your account details and wallet status.</p></div></div>
    <div className="account-grid"><section className="surface-card account-primary"><div className="account-card-top"><div className="account-icon"><WalletCards size={22} /></div><span className="active-status"><i /> Active account</span></div><span className="eyebrow">DG WALLET ACCOUNT NUMBER</span><div className="account-number-large">{user?.walletAccountNumber}</div><button className="copy-account" onClick={copy}><Copy size={15} /> Copy account number</button><div className="account-balance"><small>AVAILABLE VIRTUAL BALANCE</small><strong>{formatINR(wallet?.balance)}</strong></div><div className="account-watermark">DG</div></section>
      <section className="surface-card details-card"><div className="section-card-heading"><div><span className="eyebrow">ACCOUNT PROFILE</span><h3>Member details</h3></div><div className="detail-icon"><UserRound size={18} /></div></div><div className="detail-list"><div><span>Full name</span><b>{user?.fullName}</b></div><div><span>Username</span><b>@{user?.username}</b></div><div><span>Email address</span><b>{user?.email}</b></div><div><span>Member since</span><b>{formatDate(user?.createdAt)}</b></div><div><span>Account status</span><b className="text-success">{user?.accountStatus}</b></div><div><span>Currency</span><b>INR · Virtual</b></div></div></section></div>
    <div className="security-note wide"><ShieldCheck size={17} /><span>Your account number identifies your DG Wallet profile. Never share your password, OTP, or sensitive login details. DG Wallet does not link to a real bank account.</span></div>
  </div>;
}
