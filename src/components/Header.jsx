import { useState } from 'react'
import Icon from './Icon.jsx'

export default function Header({ activePage, branch, setBranch, onMenu, search, setSearch, tenant }) {
  const [showNotifications, setShowNotifications] = useState(false)
  const [showBranches, setShowBranches] = useState(false)
  const organizationName = tenant?.name || 'Greenfield Cooperative'
  const ownerName = tenant?.ownerName || 'Alex Okoro'
  const initials = ownerName.split(/\s+/).slice(0, 2).map((part) => part.charAt(0)).join('').toUpperCase()
  const pageTitle = activePage === 'Overview' ? `Good morning, ${ownerName.split(/\s+/)[0]}` : activePage
  const configuredBranches = tenant?.branches || (tenant?.defaultBranch ? [tenant.defaultBranch] : [])
  const branches = ['All branches', ...configuredBranches].filter((item, index, values) => values.indexOf(item) === index)

  return (
    <header className="topbar">
      <div className="topbar-title">
        <button className="mobile-menu icon-button" aria-label="Open navigation" onClick={onMenu}><Icon name="menu" /></button>
        <div>
          <div className="breadcrumb"><span>{organizationName}</span><span>/</span><span>{activePage}</span><span className="demo-pill">DEMO</span></div>
          <h1>{pageTitle}{activePage === 'Overview' && <span className="greeting-wave"> ✳</span>}</h1>
        </div>
      </div>
      <div className="topbar-actions">
        <div className="search-wrap">
          <Icon name="search" size={17} />
          <input aria-label="Search members and loans" placeholder="Search anything..." value={search} onChange={(event) => setSearch(event.target.value)} />
          <kbd>⌘ K</kbd>
        </div>
        <div className="branch-menu-wrap">
          <button className="branch-select" onClick={() => setShowBranches(!showBranches)}><span className="branch-dot" />{branch}<Icon name="chevron" size={14} /></button>
          {showBranches && <div className="popover branch-popover">{branches.map((name) => <button key={name} onClick={() => { setBranch(name); setShowBranches(false) }}>{name}{branch === name && <Icon name="check" size={14} />}</button>)}</div>}
        </div>
        <div className="notification-wrap">
          <button className="icon-button notification-button" aria-label="Notifications" onClick={() => setShowNotifications(!showNotifications)}><Icon name="bell" size={19} /><span /></button>
          {showNotifications && <div className="popover notification-popover"><strong>Notifications</strong><p>You’re all caught up. New activity will appear here.</p></div>}
        </div>
        <button className="topbar-avatar" aria-label={`${ownerName} profile`}>{initials || 'CO'}</button>
      </div>
    </header>
  )
}
