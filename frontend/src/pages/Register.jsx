import { ArrowLeft, ArrowRight, Eye, EyeOff, LockKeyhole, Mail, UserRound } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../api/client';
import Logo from '../components/Logo';

export default function Register() {
  const { register } = useAuth(); const navigate = useNavigate();
  const [form, setForm] = useState({ fullName: '', username: '', email: '', password: '', confirmPassword: '' }); const [show, setShow] = useState(false); const [busy, setBusy] = useState(false);
  function change(key, value) { setForm((current) => ({ ...current, [key]: value })); }
  async function submit(event) {
    event.preventDefault();
    if (form.password !== form.confirmPassword) return toast.error('Passwords do not match.');
    setBusy(true);
    try { await register(form); toast.success('Your DG Wallet is ready!'); navigate('/dashboard'); }
    catch (error) { toast.error(getErrorMessage(error, 'Could not create account.')); }
    finally { setBusy(false); }
  }
  return <div className="auth-page"><div className="auth-left"><Link to="/" className="auth-back"><ArrowLeft size={16} /> Back to home</Link><div className="auth-form-area"><Logo /><div className="auth-heading"><div className="eyebrow">START WITH DG WALLET</div><h1>Make space for<br />simpler money moves.</h1><p>Create your member account in a few steps.</p></div>
    <form className="auth-form" onSubmit={submit}>
      <label>Full name<div className="field-wrap"><UserRound size={17} /><input autoComplete="name" value={form.fullName} onChange={(e) => change('fullName', e.target.value)} placeholder="Your full name" minLength={2} maxLength={80} required /></div></label>
      <div className="form-grid-two"><label>Username<div className="field-wrap no-icon"><span className="field-prefix">@</span><input autoComplete="username" value={form.username} onChange={(e) => change('username', e.target.value)} placeholder="yourname" minLength={3} maxLength={24} pattern="[A-Za-z0-9_]+" required /></div></label><label>Email address<div className="field-wrap"><Mail size={17} /><input type="email" autoComplete="email" value={form.email} onChange={(e) => change('email', e.target.value)} placeholder="you@email.com" required /></div></label></div>
      <label>Password<div className="field-wrap"><LockKeyhole size={17} /><input type={show ? 'text' : 'password'} autoComplete="new-password" value={form.password} onChange={(e) => change('password', e.target.value)} placeholder="At least 8 characters" minLength={8} required /><button type="button" className="field-action" onClick={() => setShow(!show)}>{show ? <EyeOff size={17} /> : <Eye size={17} />}</button></div><small className="field-hint">Use at least 8 characters with a letter and a number.</small></label>
      <label>Confirm password<div className="field-wrap"><LockKeyhole size={17} /><input type={show ? 'text' : 'password'} autoComplete="new-password" value={form.confirmPassword} onChange={(e) => change('confirmPassword', e.target.value)} placeholder="Enter your password again" minLength={8} required /></div></label>
      <button className="button button-primary full" disabled={busy}>{busy ? 'Creating account…' : 'Create account'} <ArrowRight size={17} /></button>
    </form><div className="auth-bottom">Already a member? <Link to="/login">Sign in</Link></div><p className="auth-disclaimer">New accounts start with ₹0.00 virtual balance. No real funds are deposited.</p></div><div className="auth-copyright">© DG Wallet · Educational project</div></div><div className="auth-right register-art"><div className="auth-orbit orbit-a" /><div className="auth-orbit orbit-b" /><div className="auth-aside-card"><div className="aside-wallet-mark"><UserRound size={24} /></div><div className="eyebrow">A FRESH START</div><h2>Your wallet.<br />Your own rhythm.</h2><p>Every member gets a unique DG Wallet account number and a clear activity record.</p><div className="aside-points"><span><i /> One account, one wallet</span><span><i /> Simple member-to-member transfers</span></div></div><span className="auth-vertical-label">DG WALLET · MOVE WITH CLARITY</span></div></div>;
}
