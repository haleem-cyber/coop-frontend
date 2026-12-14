import { moduleCopy, navigation } from '../data/dashboardData.jsx'
import Icon from './Icon.jsx'

export default function ModulePage({ page, onAction }) {
  const [title, description, features] = moduleCopy[page] || moduleCopy['System settings']
  const pageIcon = navigation.flatMap((group) => group.items).find((item) => item.name === page)?.icon || 'grid'

  return (
    <div className="page-content module-page">
      <p className="welcome-subtitle">{description}</p>
      <section className="panel module-intro">
        <span className="module-icon"><Icon name={pageIcon} size={22} /></span>
        <div><span className="eyebrow">COOPERATIVE WORKSPACE</span><h2>{title}</h2><p>This area is ready to be connected to your cooperative’s data and configured to match your policies.</p></div>
      </section>
      <h2 className="module-section-heading">What you can do</h2>
      <div className="module-feature-grid">{features.map((feature, index) => <button className="panel module-feature" key={feature} onClick={() => onAction(`${feature} is available when this module is configured.`)}><span className={`feature-number feature-${index + 1}`}>0{index + 1}</span><strong>{feature}</strong><span className="feature-arrow">↗</span></button>)}</div>
      <div className="module-notice"><Icon name="activity" size={17} /><p><strong>Prototype workspace</strong><br />This dashboard currently uses sample information. Member records, financial transactions, permissions, and audit logs need a secure backend before they can be used with real cooperative data.</p></div>
    </div>
  )
}
