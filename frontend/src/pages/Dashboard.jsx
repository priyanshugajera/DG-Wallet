import { ArrowRight, ArrowUpRight, ArrowDownLeft, CalendarDays, CircleHelp, Clock3, Plus, WalletCards } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Link } from 'react-router-dom';
import { api, getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import BalanceCard from '../components/BalanceCard';
import StatCard from '../components/StatCard';
import TransactionRow from '../components/TransactionRow';
import { formatINR } from '../utils/format';
import toast from 'react-hot-toast';

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [overview, setOverview] = useState(null); const [summary, setSummary] = useState(null); const [rows, setRows] = useState([]); const [loading, setLoading] = useState(true);
  useEffect(() => { load(); }, []);
  async function load() {
    try {
      const [walletRes, summaryRes, txRes] = await Promise.all([api.get('/wallet/me'), api.get('/wallet/summary?period=month'), api.get('/wallet/transactions?limit=5')]);
      setOverview(walletRes.data); setSummary(summaryRes.data.summary); setRows(txRes.data.items);
    } catch (error) { toast.error(getErrorMessage(error)); }
    finally { setLoading(false); }
  }
  if (loading) return <div className="page-loading"><div className="loader-ring" />Loading your wallet…</div>;
  const accountNumber = overview?.account?.walletAccountNumber || user?.walletAccountNumber;
  return <div className="page-stack">
    <div className="page-heading-row"><div><div className="eyebrow">YOUR MONEY SPACE</div><h1>Good to see you, {user?.fullName?.split(' ')[0] || 'there'}<span className="wave">✦</span></h1><p>Here’s what’s happening with your DG Wallet.</p></div><div className="heading-date"><CalendarDays size={16} /> {new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'long', year: 'numeric' }).format(new Date())}</div></div>
    <div className="dashboard-top-grid"><BalanceCard balance={summary?.balance || overview?.wallet?.balance} accountNumber={accountNumber} onTransfer={() => navigate('/transfer')} /><div className="quick-card surface-card"><div className="card-heading"><div><span className="eyebrow">QUICK ACTIONS</span><h3>Make a move</h3></div><span className="quick-spark">✦</span></div><Link to="/transfer" className="quick-action"><span className="quick-action-icon"><ArrowUpRight size={18} /></span><span><b>Send money</b><small>Transfer to a DG member</small></span><ArrowRight size={16} /></Link><Link to="/statement" className="quick-action"><span className="quick-action-icon soft"><Clock3 size={18} /></span><span><b>View statement</b><small>See your wallet activity</small></span><ArrowRight size={16} /></Link><div className="quick-note"><CircleHelp size={14} /> Need help? Ask DG Assistant below.</div></div></div>
    <div className="stats-grid"><StatCard icon={ArrowDownLeft} tone="positive" label="Money received" value={formatINR(summary?.credits)} helper="This month" /><StatCard icon={ArrowUpRight} tone="negative" label="Money sent" value={formatINR(summary?.debits)} helper="This month" /><StatCard icon={WalletCards} label="Total activity" value={summary?.transactionCount ?? 0} helper="Transactions this month" /></div>
    <section className="surface-card activity-card"><div className="section-card-heading"><div><span className="eyebrow">YOUR ACTIVITY</span><h3>Recent transactions</h3></div><Link to="/transactions" className="view-all">View all <ArrowRight size={15} /></Link></div>{rows.length ? <div className="transaction-list">{rows.map((item) => <TransactionRow key={item.id} item={item} onOpen={() => window.location.assign(`/transactions?reference=${encodeURIComponent(item.reference)}`)} />)}</div> : <div className="empty-state"><div className="empty-icon"><Clock3 size={22} /></div><strong>Your activity starts here</strong><p>When you send or receive virtual funds, they’ll appear in this list.</p><Link to="/transfer" className="button button-primary small"><Plus size={15} /> Make your first transfer</Link></div>}</section>
    <div className="demo-notice"><span className="demo-notice-icon"><CircleHelp size={17} /></span><div><b>A note about DG Wallet</b><p>This is a virtual wallet for learning and demonstration. It does not connect to banks or move real money.</p></div><Link to="/account">Account details <ArrowRight size={14} /></Link></div>
  </div>;
}
