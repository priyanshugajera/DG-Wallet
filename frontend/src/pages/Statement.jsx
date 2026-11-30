import { Download, Printer, FileText, ArrowUpRight, ArrowDownLeft } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { api, getErrorMessage } from '../api/client';
import { formatDate, formatINR } from '../utils/format';

export default function Statement() {
  const [data, setData] = useState(null); const [loading, setLoading] = useState(true);
  useEffect(() => { api.get('/wallet/statement?limit=10').then((res) => setData(res.data.statement)).catch((error) => toast.error(getErrorMessage(error))).finally(() => setLoading(false)); }, []);
  return <div className="page-stack">
    <div className="page-heading-row"><div><div className="eyebrow">A QUICK WALLET SUMMARY</div><h1>Mini statement<span className="wave">✦</span></h1><p>Your latest 10 wallet entries, in one simple view.</p></div><div className="statement-actions"><button className="button button-quiet small" onClick={() => window.print()}><Printer size={15} /> Print</button></div></div>
    <section className="surface-card statement-card"><div className="statement-header"><div className="statement-brand"><div className="statement-brand-mark"><FileText size={19} /></div><div><b>DG Wallet</b><small>VIRTUAL ACCOUNT STATEMENT</small></div></div><div className="statement-balance"><small>CURRENT VIRTUAL BALANCE</small><strong>{loading ? '—' : formatINR(data?.currentBalance)}</strong></div></div><div className="statement-table"><div className="statement-row statement-head"><span>DATE & PARTICULARS</span><span>DEBIT</span><span>CREDIT</span></div>{loading ? <div className="table-loading">Loading statement…</div> : data?.items?.length ? data.items.map((item) => <div className="statement-row" key={item.id}><div><b>{item.description || 'Wallet transfer'}</b><small>{formatDate(item.occurredAt, { hour: '2-digit', minute: '2-digit' })} · {item.reference}</small></div><span className={item.direction === 'DEBIT' ? 'amount-debit' : ''}>{item.direction === 'DEBIT' ? formatINR(item.amount) : '—'}</span><span className={['CREDIT', 'DEMO_CREDIT'].includes(item.direction) ? 'amount-credit' : ''}>{['CREDIT', 'DEMO_CREDIT'].includes(item.direction) ? formatINR(item.amount) : '—'}</span></div>) : <div className="empty-state"><strong>No statement entries yet</strong><p>Your wallet activity will appear here.</p></div>}</div><div className="statement-footer"><span>Showing latest {data?.items?.length || 0} entries</span><b>DG Wallet · Virtual funds only</b></div></section>
    <div className="demo-notice"><span className="demo-notice-icon"><FileText size={17} /></span><div><b>Need a complete activity log?</b><p>Open Transactions to search and filter all available wallet records.</p></div><button className="text-action" onClick={() => window.location.assign('/transactions')}>View transactions</button></div>
  </div>;
}
