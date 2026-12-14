import { navigation } from '../data/dashboardData.jsx'
import BrandMark from './BrandMark.jsx'
import Icon from './Icon.jsx'

export default function Sidebar({ activePage, setActivePage, open, closeMenu, onAction, onHome, onPlatformAdmin, tenant }) {
  const organizationName = tenant?.name || 'Greenfield Cooperative'
  const ownerName = tenant?.ownerName || 'Alex Okoro'
  const ownerInitials = ownerName.split(/\s+/).slice(0, 2).map((part) => part.charAt(0)).join('').toUpperCase()

  return (
    <>
      {open && <button className="sidebar-backdrop" aria-label="Close navigation" onClick={closeMenu} />}
      <aside className={`sidebar${open ? ' sidebar-open' : ''}`}>
        <button className="sidebar-brand-button" onClick={onHome} aria-label="Back to Coop home"><BrandMark /></button>
        <button className="organization-switcher" onClick={() => setActivePage('System settings')}>
          <BrandMark organization name={organizationName} />
          <span className="org-copy"><strong>{organizationName}</strong><small>Organization</small></span>
          <Icon name="chevron" size={15} />
        </button>
        <div className="sidebar-scroll">
          {navigation.map((group) => (
            <div className="nav-group" key={group.label}>
              <p className="nav-label">{group.label}</p>
              {group.items.map((item) => (
                <button className={`nav-item${activePage === item.name ? ' nav-item-active' : ''}`} key={item.name} onClick={() => { setActivePage(item.name); closeMenu() }}>
                  <Icon name={item.icon} size={18} />
                  <span>{item.name}</span>
                  {item.count && <span className="nav-count">{item.count}</span>}
                </button>
              ))}
            </div>
          ))}
        </div>
        <div className="sidebar-bottom">
          <div className="help-card">
            <span className="help-icon"><Icon name="sparkle" size={16} /></span>
            <strong>Need a hand?</strong>
            <p>Our team is here to help you get started.</p>
            <button onClick={() => onAction('Support center is coming soon.')}>Visit help center <span>→</span></button>
          </div>
          <button className="platform-console-link" onClick={onPlatformAdmin}>Platform owner console <span>DEMO</span></button>
          <button className="profile-button" onClick={() => setActivePage('Team & roles')}>
            <span className="avatar avatar-navy">{ownerInitials || 'CO'}</span>
            <span className="profile-copy"><strong>{ownerName}</strong><small>Tenant admin</small></span>
            <Icon name="more" size={18} />
          </button>
        </div>
      </aside>
    </>
  )
}
