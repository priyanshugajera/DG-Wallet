export default function StatCard({ icon: Icon, label, value, helper, tone = 'neutral' }) {
  return <div className="stat-card surface-card">
    <div className={`stat-icon stat-${tone}`}><Icon size={19} /></div>
    <div className="stat-copy"><span>{label}</span><strong>{value}</strong><small>{helper}</small></div>
  </div>;
}
