import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import AppShell from './components/AppShell';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Transfer from './pages/Transfer';
import AddMoney from './pages/AddMoney';
import Transactions from './pages/Transactions';
import Statement from './pages/Statement';
import Account from './pages/Account';
import Profile from './pages/Profile';
import NotFound from './pages/NotFound';
import './styles/global.css';

export default function App() {
  return <BrowserRouter><AuthProvider><Toaster position="top-right" toastOptions={{ duration: 3500, style: { borderRadius: '14px', background: '#fff', color: '#243536', boxShadow: '0 12px 35px rgba(35,55,49,.12)' } }} /><Routes>
    <Route path="/" element={<Landing />} />
    <Route path="/login" element={<Login />} />
    <Route path="/register" element={<Register />} />
    <Route element={<ProtectedRoute />}><Route element={<AppShell />}>
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/transfer" element={<Transfer />} />
      <Route path="/add-money" element={<AddMoney />} />
      <Route path="/transactions" element={<Transactions />} />
      <Route path="/statement" element={<Statement />} />
      <Route path="/account" element={<Account />} />
      <Route path="/profile" element={<Profile />} />
    </Route></Route>
    <Route path="/app" element={<Navigate to="/dashboard" replace />} />
    <Route path="*" element={<NotFound />} />
  </Routes></AuthProvider></BrowserRouter>;
}
