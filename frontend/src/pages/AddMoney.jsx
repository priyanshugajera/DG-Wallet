import { ArrowLeft, ArrowRight, Check, CircleAlert, CirclePlus, LockKeyhole, ShieldCheck, WalletCards } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { api, getErrorMessage } from '../api/client';
import { formatINR } from '../utils/format';

const presetAmounts = ['1000', '5000', '10000', '25000'];

export default function AddMoney() {
  const [amount, setAmount] = useState('5000');
  const [password, setPassword] = useState('');
  const [balance, setBalance] = useState(null);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);
  const [idempotencyKey, setIdempotencyKey] = useState(() => crypto.randomUUID());
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    api.get('/wallet/me')
      .then((response) => { if (active) setBalance(response.data.wallet.balance); })
      .catch((error) => { if (active) toast.error(getErrorMessage(error)); });
    return () => { active = false; };
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    if (!/^\d{1,9}(\.\d{1,2})?$/.test(amount) || Number(amount) <= 0 || Number(amount) > 1000000) {
      toast.error('Enter an amount between ₹0.01 and ₹10,00,000.');
      return;
    }
    if (!password) {
      toast.error('Enter your DG Wallet password to continue.');
      return;
    }

    setBusy(true);
    try {
      const response = await api.post('/wallet/top-up', { amount, password }, { headers: { 'Idempotency-Key': idempotencyKey } });
      setResult(response.data.topUp);
      setBalance(response.data.topUp.balance);
      setPassword('');
      setIdempotencyKey(crypto.randomUUID());
      toast.success('Demo virtual funds added successfully.');
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  return <div className="page-stack narrow-page">
    <div className="page-heading-row">
      <div><div className="eyebrow">VIRTUAL WALLET TOP-UP</div><h1>Add money<span className="wave">✦</span></h1><p>Add demo funds to your DG Wallet for practice transfers.</p></div>
      <Link to="/dashboard" className="back-link"><ArrowLeft size={15} /> Dashboard</Link>
    </div>

    <div className="transfer-layout">
      <section className="surface-card transfer-card add-money-card">
        {!result ? <form onSubmit={handleSubmit} className="transfer-form">
          <div className="transfer-step-heading">
            <div className="transfer-step-icon"><CirclePlus size={20} /></div>
            <h2>Top up your wallet</h2>
            <p>Choose an amount to add as virtual demo funds.</p>
          </div>

          <div className="add-money-balance">
            <span><WalletCards size={16} /> Current wallet balance</span>
            <strong>{balance === null ? 'Loading…' : formatINR(balance)}</strong>
          </div>

          <div className="amount-entry">
            <label htmlFor="topup-amount">Amount to add</label>
            <div className="amount-field"><span>₹</span><input id="topup-amount" type="number" min="0.01" max="1000000" step="0.01" inputMode="decimal" placeholder="0.00" value={amount} onChange={(event) => setAmount(event.target.value)} required /></div>
            <small>Demo limit: up to ₹10,00,000 per top-up.</small>
          </div>

          <div className="preset-amounts" aria-label="Quick amount selection">
            {presetAmounts.map((value) => <button key={value} type="button" className={amount === value ? 'preset-amount active' : 'preset-amount'} onClick={() => setAmount(value)}>₹{Number(value).toLocaleString('en-IN')}</button>)}
          </div>

          <label className="authorization-label">Confirm your DG Wallet password<div className="field-wrap"><LockKeyhole size={16} /><input type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter your account password" required maxLength={72} /></div></label>

          <div className="security-note"><ShieldCheck size={16} /><span>Your password is checked securely on the server. Only a successful demo top-up creates a credit entry in your transaction history.</span></div>
          <button className="button button-primary full" disabled={busy || balance === null || !password}>{busy ? 'Adding virtual funds…' : 'Add virtual money'} <ArrowRight size={16} /></button>
        </form> : <div className="transfer-success add-money-success">
          <div className="success-mark"><Check size={30} /></div>
          <div className="eyebrow">DEMO TOP-UP COMPLETED</div>
          <h2>Funds added.<br /><em>Ready to use.</em></h2>
          <p>Virtual funds have been credited to your DG Wallet.</p>
          <div className="success-receipt">
            <small>AMOUNT ADDED</small><strong>{formatINR(result.amount)}</strong>
            <span>Demo virtual wallet top-up</span>
            <div><small>REFERENCE</small><b>{result.reference}</b></div>
            <div><small>NEW BALANCE</small><b>{formatINR(result.balance)}</b></div>
          </div>
          <button className="button button-primary full" onClick={() => navigate('/transfer')}>Send money to a member <ArrowRight size={16} /></button>
          <button className="button button-quiet full" onClick={() => { setResult(null); setAmount('5000'); setPassword(''); }}>Add more virtual money</button>
        </div>}
      </section>

      <aside className="transfer-aside">
        <div className="aside-info-card">
          <div className="aside-info-icon"><ShieldCheck size={19} /></div>
          <h3>Clear and secure.</h3>
          <p>Every top-up is checked by the server and saved in your wallet ledger.</p>
          <ul><li><Check size={14} /> Password verification</li><li><Check size={14} /> Automatic credit entry</li><li><Check size={14} /> Updated wallet balance</li></ul>
        </div>
        <div className="transfer-warning"><CircleAlert size={17} /><div><b>Virtual funds only</b><p>This is a demo top-up for project practice. No real payment is collected and no bank, UPI, card or payment gateway is connected.</p></div></div>
      </aside>
    </div>
  </div>;
}
