import { ArrowLeft, ArrowRight, Eye, EyeOff, LockKeyhole, Mail } from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../api/client';
import Logo from '../components/Logo';

export default function Login() {
  const { login } = useAuth(); const navigate = useNavigate(); const location = useLocation();
  const [form, setForm] = useState({ identifier: '', password: '' }); const [show, setShow] = useState(false); const [busy, setBusy] = useState(false);
  async function submit(event) {
    event.preventDefault(); setBusy(true);
    try { await login(form.identifier, form.password); toast.success('Welcome back!'); navigate(location.state?.from || '/dashboard', { replace: true }); }
    catch (error) { toast.error(getErrorMessage(error, 'Unable to sign in.')); }
    finally { setBusy(false); }
  }
  return <AuthFrame title="Welcome back." subtitle="Your wallet is ready when you are." aside="A calmer way to keep your virtual wallet activity in view.">
    <form className="auth-form" onSubmit={submit}>
      <label>Email or username<div className="field-wrap"><Mail size={17} /><input autoComplete="username" value={form.identifier} onChange={(event) => setForm({ ...form, identifier: event.target.value })} placeholder="you@example.com" required /></div></label>
      <label>Password<div className="field-wrap"><LockKeyhole size={17} /><input autoComplete="current-password" type={show ? 'text' : 'password'} value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} placeholder="Enter your password" required /><button type="button" className="field-action" onClick={() => setShow(!show)}>{show ? <EyeOff size={17} /> : <Eye size={17} />}</button></div></label>
      <button className="button button-primary full" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'} <ArrowRight size={17} /></button>
    </form>
    <div className="auth-bottom">New to DG Wallet? <Link to="/register">Create an account</Link></div>
    <p className="auth-disclaimer">This is a virtual wallet simulation. No real bank funds are handled.</p>
  </AuthFrame>;
}

function AuthFrame({ children, title, subtitle, aside }) {
  return <div className="auth-page"><div className="auth-left"><Link to="/" className="auth-back"><ArrowLeft size={16} /> Back to home</Link><div className="auth-form-area"><Logo /><div className="auth-heading"><div className="eyebrow">DG WALLET MEMBER</div><h1>{title}</h1><p>{subtitle}</p></div>{children}</div><div className="auth-copyright">© DG Wallet · Educational project</div></div><div className="auth-right"><div className="auth-orbit orbit-a" /><div className="auth-orbit orbit-b" /><div className="auth-aside-card"><div className="aside-wallet-mark"><LockKeyhole size={24} /></div><div className="eyebrow">YOUR WALLET, YOUR SPACE</div><h2>{aside}</h2><p>Clear balances. Thoughtful details. Every virtual transfer recorded.</p><div className="aside-points"><span><i /> Secure account access</span><span><i /> Simple transaction history</span></div></div><span className="auth-vertical-label">DG WALLET · MOVE WITH CLARITY</span></div></div>;
}
