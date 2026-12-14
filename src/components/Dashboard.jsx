import { useEffect, useRef, useState } from 'react'
import Header from './Header.jsx'
import AuditWorkspace from './AuditWorkspace.jsx'
import FinancialWorkspace from './FinancialWorkspace.jsx'
import LoanWorkspace from './LoanWorkspace.jsx'
import MembersPage from './MembersPage.jsx'
import ModulePage from './ModulePage.jsx'
import OperationsWorkspace from './OperationsWorkspace.jsx'
import Overview from './Overview.jsx'
import PolicyWorkspace from './PolicyWorkspace.jsx'
import WorkspaceSettings from './WorkspaceSettings.jsx'
import WorkflowWorkspace from './WorkflowWorkspace.jsx'
import Sidebar from './Sidebar.jsx'

export default function Dashboard({ tenant, onHome, onPlatformAdmin, onUpdateTenant }) {
  const [activePage, setActivePage] = useState('Overview')
  const [branch, setBranch] = useState(tenant?.defaultBranch || 'All branches')
  const [search, setSearch] = useState('')
  const [toast, setToast] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  const toastTimeout = useRef(null)

  useEffect(() => {
    const handleNavigate = (event) => setActivePage(event.detail)
    window.addEventListener('coop:navigate', handleNavigate)
    return () => window.removeEventListener('coop:navigate', handleNavigate)
  }, [])

  const showToast = (message) => {
    setToast(message)
    window.clearTimeout(toastTimeout.current)
    toastTimeout.current = window.setTimeout(() => setToast(''), 2600)
  }

  const brandColor = tenant?.brandColor || '#397b52'

  return (
    <div className="dashboard-theme" style={{ '--brand': brandColor, '--brand-strong': `color-mix(in srgb, ${brandColor} 84%, black)`, '--brand-soft': `color-mix(in srgb, ${brandColor} 11%, white)`, '--brand-mid': `color-mix(in srgb, ${brandColor} 67%, white)` }}>
      <div className="app-shell">
        <Sidebar activePage={activePage} setActivePage={setActivePage} open={menuOpen} closeMenu={() => setMenuOpen(false)} onAction={showToast} onHome={onHome} onPlatformAdmin={onPlatformAdmin} tenant={tenant} />
        <main className="main-area">
          <Header activePage={activePage} branch={branch} setBranch={setBranch} onMenu={() => setMenuOpen(true)} search={search} setSearch={setSearch} tenant={tenant} />
          {activePage === 'Overview' ? <Overview onAction={showToast} search={search} /> :
            activePage === 'Members' ? <MembersPage tenant={tenant} onUpdateTenant={onUpdateTenant} onAction={showToast} search={search} /> :
              activePage === 'Loan applications' ? <LoanWorkspace tenant={tenant} onUpdateTenant={onUpdateTenant} onAction={showToast} search={search} /> :
                activePage === 'Policies & rules' ? <PolicyWorkspace tenant={tenant} onUpdateTenant={onUpdateTenant} onAction={showToast} /> :
                  ['Savings & shares', 'Transactions'].includes(activePage) ? <FinancialWorkspace page={activePage} onAction={showToast} tenant={tenant} onUpdateTenant={onUpdateTenant} search={search} /> :
                    activePage === 'Audit trail' ? <AuditWorkspace tenant={tenant} /> :
                      activePage === 'Approval workflows' ? <WorkflowWorkspace tenant={tenant} onUpdateTenant={onUpdateTenant} onAction={showToast} /> :
              ['Branches', 'Team & roles'].includes(activePage) ? <OperationsWorkspace page={activePage} tenant={tenant} onUpdateTenant={onUpdateTenant} onAction={showToast} /> :
                    activePage === 'System settings' ? <WorkspaceSettings tenant={tenant} onUpdateTenant={onUpdateTenant} onBranchChanged={setBranch} onAction={showToast} /> :
                    <ModulePage page={activePage} onAction={showToast} />}
        </main>
        {toast && <div role="status" className="toast"><span className="toast-check"><span>✓</span></span>{toast}</div>}
      </div>
    </div>
  )
}
