import { useState } from 'react'
import Icon from './Icon.jsx'

const brandColors = ['#4778c7', '#397b52', '#7959bd', '#b77a36', '#b95070', '#238795']

export default function WorkspaceSettings({ tenant, onUpdateTenant, onBranchChanged, onAction }) {
  const [name, setName] = useState(tenant?.name || 'Greenfield Cooperative')
  const [email, setEmail] = useState(tenant?.email || '')
  const [branch, setBranch] = useState(tenant?.defaultBranch || 'Main branch')
  const [brandColor, setBrandColor] = useState(tenant?.brandColor || '#397b52')
  const [error, setError] = useState('')

  const save = (event) => {
    event.preventDefault()
    const audit = { id: crypto.randomUUID(), action: 'Organization branding and settings updated', at: new Date().toISOString() }
    const branches = [...new Set([branch.trim(), ...(tenant?.branches || [])])]
    const nextTenant = { ...tenant, id: tenant?.id || name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-'), name: name.trim(), email: email.trim(), defaultBranch: branch.trim(), branches, brandColor, audit: [audit, ...(tenant?.audit || [])] }
    if (!onUpdateTenant(nextTenant)) {
      setError('Could not save these settings in browser storage.')
      return
    }
    setError('')
    onBranchChanged(branch.trim())
    onAction('Workspace name, branch, and brand updated in this browser.')
  }

  return <div className="page-content workspace-page"><p className="welcome-subtitle">Make the workspace reflect your cooperative and keep its default branch up to date.</p><form className="panel settings-form" onSubmit={save}><div className="panel-heading"><div><h2>Organization & branding</h2><p>These display settings are saved in local browser storage for this demo.</p></div><span className="data-demo-label">DEMO SETTINGS</span></div><div className="settings-fields"><label>Cooperative name<input maxLength="100" onChange={(event) => setName(event.target.value)} required value={name} /></label><label>Contact email<input maxLength="120" onChange={(event) => setEmail(event.target.value)} type="email" value={email} /></label><label>Default branch<input maxLength="60" onChange={(event) => setBranch(event.target.value)} required value={branch} /></label></div><fieldset className="settings-color-field"><legend>Workspace accent color</legend><div className="color-options">{brandColors.map((color) => <button aria-label={`Set ${color} theme`} aria-pressed={brandColor === color} className={`color-option${brandColor === color ? ' color-option-selected' : ''}`} key={color} onClick={() => setBrandColor(color)} style={{ '--swatch': color }} type="button">{brandColor === color && <Icon name="check" size={14} />}</button>)}<label className="custom-color-option" title="Choose custom color"><input aria-label="Choose custom workspace color" onChange={(event) => setBrandColor(event.target.value)} type="color" value={brandColor} /><Icon name="plus" size={15} /></label></div></fieldset>{error && <p className="onboarding-error" role="alert">{error}</p>}<button className="button button-primary" type="submit">Save workspace settings</button></form><div className="module-notice"><Icon name="shield" size={17} /><p><strong>Demo settings only</strong><br />Production branding and branch changes should be permission-checked and recorded in the tenant audit log.</p></div></div>
}
