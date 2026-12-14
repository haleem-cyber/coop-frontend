import { activityItems } from '../data/dashboardData.jsx'
import Icon from './Icon.jsx'

export default function ActivityFeed() {
  return (
    <section className="panel activity-panel">
      <div className="panel-heading"><div><h2>Recent activity</h2><p>What’s happening in your cooperative.</p></div><button className="icon-button" aria-label="Activity options"><Icon name="more" /></button></div>
      <div className="activity-list">
        {activityItems.map((item) => <div className="activity-item" key={item.title}><span className={`activity-icon activity-${item.tone}`}><Icon name={item.icon} size={16} /></span><span className="activity-copy"><strong>{item.title}</strong><small>{item.detail}</small><time>{item.time}</time></span></div>)}
      </div>
      <button className="activity-link">View activity log <span>→</span></button>
    </section>
  )
}
