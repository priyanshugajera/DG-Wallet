import { ArrowLeft, Home } from 'lucide-react';
import { Link } from 'react-router-dom';
export default function NotFound() { return <div className="not-found"><div className="not-found-number">404</div><h1>That page wandered off.</h1><p>We couldn’t find the wallet page you were looking for.</p><Link to="/dashboard" className="button button-primary"><Home size={16} /> Go to dashboard</Link></div>; }
