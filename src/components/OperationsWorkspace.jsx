import { useState } from 'react'
import TeamRoles from './TeamRoles.jsx'
import Icon from './Icon.jsx'

export default function OperationsWorkspace({ page, tenant, onUpdateTenant, onAction }) {
  const [branches, setBranches] = useState(tenant?.branches || (tenant?.defaultBranch ? [tenant.defaultBranch] : []))
  const [branchName, setBranchName] = useState('')

  if (page === 'Team & roles') return <TeamRoles tenant={tenant} onUpdateTenant={onUpdateTenant} onAction={onAction} />

  const addBranch = (event) => {
    event.preventDefault()
    const name = branchName.trim()
    if (!name || branches.some((branch) => branch.toLowerCase() === name.toLowerCase())) {
      onAction(name ? 'That branch already exists.' : 'Enter a branch name first.')
      return
    }
    const nextBranches = [...branches, name]
    const audit = { id: crypto.randomUUID(), action: `Branch added: ${name}`, at: new Date().toISOString() }
    if (!onUpdateTenant({ ...tenant, branches: nextBranches, audit: [audit, ...(tenant?.audit || [])] })) {
      onAction('Could not save this branch in browser storage.')
      return
    }
    setBranches(nextBranches)
    setBranchName('')
    onAction(`${name} added to this demo workspace.`)
  }

  return <div className="page-content workspace-page"><p className="welcome-subtitle">Start with no branches, one main branch, or add locations as you grow.</p><section className="panel directory-panel"><div className="panel-heading"><div><h2>Branches</h2><p>{branches.length} branch{branches.length === 1 ? '' : 'es'} configured in this browser.</p></div><span className="data-demo-label">DEFAULT: {tenant?.defaultBranch || 'All branches'}</span></div><form className="branch-add-form" onSubmit={addBranch}><label>New branch name<input maxLength="60" onChange={(event) => setBranchName(event.target.value)} placeholder="e.g. Ikeja branch" value={branchName} /></label><button className="button button-primary" type="submit"><Icon name="plus" size={15} />Add branch</button></form><div className="branch-cards">{branches.length ? branches.map((branch, index) => <article className="panel branch-card" key={branch}><span className="branch-card-icon"><Icon name="building" size={18} /></span><strong>{branch}</strong><small>{index === 0 ? 'Default branch · ' : ''}Demo location</small></article>) : <p className="empty-branches">No branches yet. Add one when your cooperative is ready.</p>}</div></section><div className="module-notice"><Icon name="building" size={17} /><p><strong>Branch mapping</strong><br />Imported members with an unmatched branch should be flagged for review in the production import process, rather than assigned silently.</p></div></div>
}
