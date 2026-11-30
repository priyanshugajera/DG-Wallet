import { ArrowLeft, ArrowRight, BadgeCheck, Check, ChevronRight, CircleAlert, ContactRound, LockKeyhole, Search, ShieldCheck, WalletCards } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { api, getErrorMessage } from '../api/client';
import { formatINR } from '../utils/format';

export default function Transfer() {
  const [identifier, setIdentifier] = useState(''); const [recipient, setRecipient] = useState(null); const [amount, setAmount] = useState(''); const [description, setDescription] = useState(''); const [balance, setBalance] = useState(null);
  const [step, setStep] = useState('recipient'); const [busy, setBusy] = useState(false); const [result, setResult] = useState(null); const [password, setPassword] = useState(''); const [idempotencyKey, setIdempotencyKey] = useState(() => crypto.randomUUID()); const navigate = useNavigate();

  async function findRecipient(event) {
    event.preventDefault(); setBusy(true);
    try {
      const [personRes, walletRes] = await Promise.all([api.post('/wallet/recipients/lookup', { identifier }), api.get('/wallet/me')]);
      setRecipient(personRes.data.recipient); setBalance(walletRes.data.wallet.balance); setStep('amount');
    } catch (error) { toast.error(getErrorMessage(error)); }
    finally { setBusy(false); }
  }

  function review(event) {
    event.preventDefault();
    const value = Number(amount);
    if (!Number.isFinite(value) || value <= 0 || !/^\d{1,9}(\.\d{1,2})?$/.test(amount)) return toast.error('Enter a valid amount with up to two decimal places.');
    if (value > Number(balance)) return toast.error('Your wallet balance is not enough for this transfer.');
    setStep('review');
  }

  async function confirmTransfer() {
    setBusy(true);
    try {
      const response = await api.post('/wallet/transfer', { recipientIdentifier: recipient.walletAccountNumber, amount, description, password }, { headers: { 'Idempotency-Key': idempotencyKey } });
      setResult(response.data.transfer); setBalance(response.data.transfer.balance); setPassword(''); setStep('success');
    } catch (error) { toast.error(getErrorMessage(error)); }
    finally { setBusy(false); }
  }

  const steps = [{ id: 'recipient', label: 'Recipient' }, { id: 'amount', label: 'Amount' }, { id: 'review', label: 'Review' }];
  return <div className="page-stack narrow-page">
    <div className="page-heading-row"><div><div className="eyebrow">MOVE VIRTUAL FUNDS</div><h1>Send money<span className="wave">✦</span></h1><p>Transfer to another registered DG Wallet member.</p></div><Link to="/dashboard" className="back-link"><ArrowLeft size={15} /> Dashboard</Link></div>
    <div className="transfer-layout"><section className="surface-card transfer-card">
      {step !== 'success' && <div className="stepper">{steps.map((item, index) => <div className={`step-item ${steps.findIndex((s) => s.id === step) >= index ? 'step-active' : ''}`} key={item.id}><span>{steps.findIndex((s) => s.id === step) > index ? <Check size={13} /> : index + 1}</span><small>{item.label}</small></div>)}</div>}
      {step === 'recipient' && <form onSubmit={findRecipient} className="transfer-form"><div className="transfer-step-heading"><div className="transfer-step-icon"><ContactRound size={20} /></div><h2>Who are you sending to?</h2><p>Enter their DG Wallet username or account number.</p></div><label>Recipient details<div className="field-wrap"><Search size={17} /><input value={identifier} onChange={(e) => setIdentifier(e.target.value)} placeholder="Username or DG account number" minLength={3} required autoFocus /></div></label><button className="button button-primary full" disabled={busy || !identifier.trim()}>{busy ? 'Finding member…' : 'Find recipient'} <ArrowRight size={16} /></button></form>}
      {step === 'amount' && <form onSubmit={review} className="transfer-form"><button type="button" className="inline-back" onClick={() => setStep('recipient')}><ArrowLeft size={14} /> Change recipient</button><div className="recipient-confirm"><span className="recipient-avatar">{recipient?.fullName?.split(' ').map((p) => p[0]).slice(0, 2).join('')}</span><div><b>{recipient?.fullName}</b><small>@{recipient?.username} · {recipient?.walletAccountNumber}</small></div><BadgeCheck size={18} /></div><div className="amount-entry"><label>Amount to send</label><div className="amount-field"><span>₹</span><input type="number" min="0.01" max="1000000" step="0.01" inputMode="decimal" placeholder="0.00" value={amount} onChange={(e) => setAmount(e.target.value)} required autoFocus /></div><small>Available virtual balance: {formatINR(balance)}</small></div><label>Note <span className="optional">Optional</span><div className="field-wrap no-icon"><input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What is this transfer for?" maxLength={120} /></div></label><button className="button button-primary full">Review transfer <ArrowRight size={16} /></button></form>}
      {step === 'review' && <div className="transfer-form"><button className="inline-back" onClick={() => setStep('amount')}><ArrowLeft size={14} /> Edit details</button><div className="transfer-step-heading"><div className="transfer-step-icon"><ShieldCheck size={20} /></div><h2>Review your transfer</h2><p>Make sure the recipient and amount are correct.</p></div><div className="review-card"><div className="review-person"><span className="recipient-avatar">{recipient?.fullName?.split(' ').map((p) => p[0]).slice(0, 2).join('')}</span><div><small>SENDING TO</small><b>{recipient?.fullName}</b><span>{recipient?.walletAccountNumber}</span></div></div><div className="review-amount"><small>YOU ARE SENDING</small><strong>{formatINR(amount)}</strong><span>{description || 'Wallet transfer'}</span></div><div className="review-line"><span>From your wallet</span><b>{formatINR(balance)}</b></div><div className="review-line"><span>Amount</span><b>− {formatINR(amount)}</b></div><div className="review-line total"><span>Remaining balance</span><b>{formatINR(Number(balance) - Number(amount))}</b></div></div><div className="security-note"><LockKeyhole size={16} /><span>Enter your DG Wallet password to authorize this transfer. The server verifies it before changing either balance.</span></div><label className="authorization-label">Confirm your DG Wallet password<div className="field-wrap"><LockKeyhole size={16} /><input type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter your account password" required maxLength={72} /></div></label><button className="button button-primary full" onClick={confirmTransfer} disabled={busy || !password}>{busy ? 'Processing securely…' : 'Confirm transfer'} <ArrowRight size={16} /></button></div>}
      {step === 'success' && <div className="transfer-success"><div className="success-mark"><Check size={30} /></div><div className="eyebrow">TRANSFER COMPLETED</div><h2>Money moved.<br /><em>All in sync.</em></h2><p>Your virtual transfer has been recorded successfully.</p><div className="success-receipt"><small>AMOUNT SENT</small><strong>{formatINR(result?.amount)}</strong><span>To {result?.recipient?.fullName}</span><div><small>REFERENCE</small><b>{result?.reference}</b></div><div><small>NEW BALANCE</small><b>{formatINR(result?.balance)}</b></div></div><button className="button button-primary full" onClick={() => navigate(`/transactions?reference=${encodeURIComponent(result.reference)}`)}>View transaction receipt <ArrowRight size={16} /></button><button className="button button-quiet full" onClick={() => { setIdentifier(''); setRecipient(null); setAmount(''); setDescription(''); setPassword(''); setStep('recipient'); setResult(null); setIdempotencyKey(crypto.randomUUID()); }}>Make another transfer</button></div>}
    </section><aside className="transfer-aside"><div className="aside-info-card"><div className="aside-info-icon"><ShieldCheck size={19} /></div><h3>Made to feel clear.</h3><p>We show the recipient and amount before the final confirmation, so you can check every detail.</p><ul><li><Check size={14} /> Only registered users</li><li><Check size={14} /> Server-verified balance</li><li><Check size={14} /> Debit and credit records</li></ul></div><div className="transfer-warning"><CircleAlert size={17} /><div><b>Virtual funds only</b><p>DG Wallet does not send real money or connect to any bank or payment network.</p></div></div></aside></div>
  </div>;
}
