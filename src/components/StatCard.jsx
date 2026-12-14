import Icon from './Icon.jsx'

export default function StatCard({ label, value, change, icon, tone, note }) {
  return (
    <article className="stat-card">
      <div className="stat-card-top"><span>{label}</span><span className={`stat-icon stat-${tone}`}><Icon name={icon} size={18} /></span></div>
      <strong className="stat-value">{value}</strong>
      <div className="stat-foot"><span className="stat-change"><Icon name="arrowUpRight" size={13} />{change}</span><span>{note}</span></div>
    </article>
  )
}
