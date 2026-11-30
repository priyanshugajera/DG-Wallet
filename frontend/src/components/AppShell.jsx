import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Activity, ArrowLeftRight, ChevronDown, CircleHelp, CirclePlus, FileText, LayoutDashboard, LogOut, Menu, Settings, UserRound, WalletCards, X } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { initials } from '../utils/format';
import Logo from './Logo';
import AssistantWidget from './AssistantWidget';

const navItems = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { to: '/add-money', label: 'Add money', icon: CirclePlus },
  { to: '/transfer', label: 'Transfer', icon: ArrowLeftRight },
  { to: '/transactions', label: 'Transactions', icon: Activity },
  { to: '/statement', label: 'Mini statement', icon: FileText },
  { to: '/account', label: 'My account', icon: WalletCards }
];

export default function AppShell() {
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const navigate = useNavigate();
  async function handleLogout() { await logout(); navigate('/login'); }
  return <div className="app-shell">
    <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
      <div className="sidebar-brand"><Logo /></div>
      <div className="workspace-label">WORKSPACE</div>
      <nav className="side-nav">
        {navItems.map(({ to, label, icon: Icon }) => <NavLink key={to} to={to} onClick={() => setMobileOpen(false)} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}><Icon size={18} /><span>{label}</span></NavLink>)}
      </nav>
      <div className="sidebar-bottom">
        <div className="sidebar-help"><div className="help-icon"><CircleHelp size={18} /></div><strong>Need a hand?</strong><p>DG Assistant can help with your wallet.</p><span>Available anytime</span></div>
        <button className="nav-link" onClick={() => navigate('/profile')}><Settings size={18} /><span>Settings</span></button>
        <div className="sidebar-disclaimer">Educational virtual wallet · Not a bank</div>
      </div>
    </aside>
    {mobileOpen && <button className="sidebar-backdrop" onClick={() => setMobileOpen(false)} aria-label="Close menu" />}
    <main className="main-shell">
      <header className="topbar">
        <button className="mobile-menu icon-button" onClick={() => setMobileOpen((open) => !open)} aria-label="Toggle navigation">{mobileOpen ? <X /> : <Menu />}</button>
        <div className="topbar-context"><span className="live-dot" /> Your personal wallet space</div>
        <div className="topbar-actions">
          <span className="demo-pill">VIRTUAL WALLET</span>
          <div className="profile-wrap">
            <button className="profile-trigger" onClick={() => setProfileOpen((open) => !open)}>
              <span className="avatar">{initials(user?.fullName)}</span><span className="profile-name">{user?.fullName?.split(' ')[0] || 'Member'}</span><ChevronDown size={15} />
            </button>
            {profileOpen && <div className="profile-menu"><button onClick={() => { navigate('/profile'); setProfileOpen(false); }}><UserRound size={16} /> Profile settings</button><button onClick={handleLogout}><LogOut size={16} /> Sign out</button></div>}
          </div>
        </div>
      </header>
      <div className="page-content"><Outlet /></div>
    </main>
    <AssistantWidget />
  </div>;
}
