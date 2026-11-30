import { Bot, ArrowUpRight, MessageCircle, Send, Sparkles, X } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, getErrorMessage } from '../api/client';
import { formatINR, formatDate } from '../utils/format';
import toast from 'react-hot-toast';

const starterPrompts = ['Show my balance', 'Show my last 5 transactions', 'What is my account number?'];

export default function AssistantWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [messages, setMessages] = useState([{ role: 'assistant', text: 'Hi! I’m DG Assistant. I can help you check your balance, account number, or recent transactions.' }]);
  const navigate = useNavigate();

  async function sendMessage(message = input) {
    const clean = message.trim();
    if (!clean || sending) return;
    setMessages((items) => [...items, { role: 'user', text: clean }]);
    setInput(''); setSending(true);
    try {
      const response = await api.post('/assistant/message', { message: clean });
      setMessages((items) => [...items, { role: 'assistant', text: response.data.reply, card: response.data.card, transactions: response.data.transactions, action: response.data.action, suggestions: response.data.suggestions }]);
    } catch (error) {
      toast.error(getErrorMessage(error));
      setMessages((items) => [...items, { role: 'assistant', text: 'I could not reach the wallet service. Please try again.' }]);
    } finally { setSending(false); }
  }

  return <>
    <button className={`assistant-launcher ${open ? 'launcher-hidden' : ''}`} onClick={() => setOpen(true)} aria-label="Open DG Assistant"><Sparkles size={18} /><span>Ask DG</span></button>
    {open && <section className="assistant-panel">
      <div className="assistant-header"><div className="assistant-avatar"><Bot size={20} /></div><div><strong>DG Assistant</strong><small><span className="live-dot" /> Your wallet helper</small></div><button className="icon-button" onClick={() => setOpen(false)} aria-label="Close assistant"><X size={18} /></button></div>
      <div className="assistant-disclaimer">Secure account-aware help · Never share your password or OTP</div>
      <div className="assistant-messages">
        {messages.map((message, index) => <div key={index} className={`chat-line ${message.role}`}>
          <div className="chat-bubble">{message.text}
            {message.card?.type === 'BALANCE' && <div className="assistant-data-card"><small>AVAILABLE VIRTUAL BALANCE</small><strong>{formatINR(message.card.balance)}</strong><span>{message.card.accountNumber}</span></div>}
            {message.card?.type === 'ACCOUNT' && <div className="assistant-data-card"><small>DG WALLET ACCOUNT</small><strong>{message.card.accountNumber}</strong><span>@{message.card.username}</span></div>}
            {message.transactions?.map((item) => <div className="assistant-tx" key={item.id}><span>{['CREDIT', 'DEMO_CREDIT'].includes(item.direction) ? '↙' : '↗'} {item.description}</span><b className={['CREDIT', 'DEMO_CREDIT'].includes(item.direction) ? 'amount-credit' : 'amount-debit'}>{['CREDIT', 'DEMO_CREDIT'].includes(item.direction) ? '+' : '−'}{formatINR(item.amount)}</b><small>{formatDate(item.occurredAt)}</small></div>)}
            {message.action && <button className="assistant-action" onClick={() => { navigate(message.action.path); setOpen(false); }}>{message.action.label} <ArrowUpRight size={14} /></button>}
            {message.suggestions && <div className="assistant-suggestions">{message.suggestions.map((item) => <button key={item} onClick={() => sendMessage(item)}>{item}</button>)}</div>}
          </div>
        </div>)}
        {sending && <div className="chat-line assistant"><div className="chat-bubble typing"><i /><i /><i /></div></div>}
      </div>
      {messages.length === 1 && <div className="assistant-quick-prompts">{starterPrompts.map((item) => <button key={item} onClick={() => sendMessage(item)}>{item}</button>)}</div>}
      <form className="assistant-input" onSubmit={(event) => { event.preventDefault(); sendMessage(); }}><input value={input} onChange={(event) => setInput(event.target.value)} placeholder="Ask about your wallet…" maxLength={500} /><button disabled={!input.trim() || sending} aria-label="Send message"><Send size={17} /></button></form>
      <div className="assistant-footnote">DG Assistant uses your signed-in wallet data. Transfers must be confirmed on the transfer page.</div>
    </section>}
  </>;
}
