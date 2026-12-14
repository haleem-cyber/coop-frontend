import { useMemo, useRef, useState } from 'react'
import BrandMark from './BrandMark.jsx'
import Icon from './Icon.jsx'
import { downloadCsv } from '../utils/csv.js'
import { loadPlatformData, loadPricingRequests, savePlatformData } from '../utils/tenantStorage.js'
import './PlatformAdmin.css'

const exampleTenants = [
  { id: 'harvest-union', name: 'Harvest Union Cooperative', email: 'admin@harvest.example', plan: 'Growth', members: 842, loans: 126, transactions: 2841, monthlySubscription: 180000, branches: 4, status: 'Active', createdAt: '2026-10-12' },
  { id: 'unity-savings', name: 'Unity Savings Society', email: 'hello@unity.example', plan: 'Starter', members: 216, loans: 34, transactions: 910, monthlySubscription: 65000, branches: 1, status: 'Trial', createdAt: '2026-10-08' },
]

const navigation = [
  { name: 'Overview', icon: 'grid' },
  { name: 'Societies', icon: 'building' },
  { name: 'Usage monitoring', icon: 'activity' },
  { name: 'Revenue tracking', icon: 'wallet' },
  { name: 'System health', icon: 'shield' },
  { name: 'Global audit log', icon: 'file' },
  { name: 'Announcements', icon: 'bell' },
  { name: 'Backup & restore', icon: 'download' },
  { name: 'Error logs', icon: 'settings' },
]

const sampleErrors = [
  { id: 'ERR-2041', service: 'Notification queue', severity: 'Warning', message: 'Demo email provider did not acknowledge a sample delivery.', at: '2026-10-20T09:34:00.000Z', resolved: false },
  { id: 'ERR-2038', service: 'Import preview', severity: 'Info', message: 'One invalid sample row was skipped during CSV validation.', at: '2026-10-20T08:12:00.000Z', resolved: false },
  { id: 'ERR-2032', service: 'Scheduled reports', severity: 'Error', message: 'Example report job exceeded its illustrative retry threshold.', at: '2026-10-19T16:40:00.000Z', resolved: false },
]

function makeEvent(action, tenantId = 'platform') {
  return { id: crypto.randomUUID(), action, tenantId, actor: 'Platform admin (demo)', at: new Date().toISOString() }
}

function makeSlug(value) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

function formatMoney(value) {
  return `₦${Number(value || 0).toLocaleString('en-NG')}`
}

function makeTenantRecord(tenant, source = 'sample') {
  const branchCount = Array.isArray(tenant.branches)
    ? tenant.branches.length
    : Number(tenant.branches ?? tenant.branchCount ?? (tenant.defaultBranch ? 1 : 0))
  return {
    ...tenant,
    id: tenant.id,
    name: tenant.name,
    email: tenant.email || 'Not provided',
    plan: tenant.plan || 'Starter',
    members: Number(tenant.members ?? tenant.memberCount ?? 0),
    loans: Number(tenant.loans ?? tenant.loanCount ?? 0),
    transactions: Number(tenant.transactions ?? tenant.transactionCount ?? 0),
    monthlySubscription: Number(tenant.monthlySubscription ?? 65000),
    branches: branchCount,
    status: tenant.status || 'Trial',
    createdAt: tenant.createdAt || 'Not recorded',
    source,
  }
}

function Status({ value }) {
  return <span className={`platform-status platform-status-${value.toLowerCase()}`}><i />{value}</span>
}

function Metrics({ items }) {
  return <section className="platform-metrics">{items.map((item) => <article key={item.label}><span>{item.label}</span><strong>{item.value}</strong><small>{item.note}</small></article>)}</section>
}

function CreateSocietyModal({ onClose, onCreate }) {
  const [form, setForm] = useState({ name: '', email: '', plan: 'Starter', branches: '1' })
  const [error, setError] = useState('')
  const handleSubmit = (event) => {
    event.preventDefault()
    const result = onCreate({ ...form, branches: Number(form.branches), createdAt: new Date().toISOString().slice(0, 10) })
    if (!result.ok) {
      setError(result.error)
      return
    }
    onClose()
  }

  return <div className="platform-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}><section aria-labelledby="create-society-title" aria-modal="true" className="platform-modal" role="dialog"><button aria-label="Close dialog" className="platform-modal-close" onClick={onClose}>×</button><span className="platform-eyebrow">DEMO PROVISIONING</span><h2 id="create-society-title">Create a society</h2><p>This adds a cooperative record to the local demo console. It does not provision a real account or database.</p><form onSubmit={handleSubmit}><label>Society name<input autoFocus maxLength="100" onChange={(event) => setForm({ ...form, name: event.target.value })} required value={form.name} /></label><label>Admin contact email<input maxLength="120" onChange={(event) => setForm({ ...form, email: event.target.value })} required type="email" value={form.email} /></label><div className="platform-form-row"><label>Plan<select onChange={(event) => setForm({ ...form, plan: event.target.value })} value={form.plan}><option>Starter</option><option>Growth</option><option>Enterprise</option></select></label><label>Branches<input max="3" min="0" onChange={(event) => setForm({ ...form, branches: event.target.value })} type="number" value={form.branches} /></label></div>{error && <p className="onboarding-error" role="alert">{error}</p>}<div className="platform-modal-actions"><button className="button button-secondary" onClick={onClose} type="button">Cancel</button><button className="button button-primary" type="submit">Create demo society</button></div></form></section></div>
}

function OverviewPage({ tenants, audit, errors, requests, onNavigate, onCreate }) {
  const active = tenants.filter((tenant) => tenant.status === 'Active' || tenant.status === 'Demo').length
  const members = tenants.reduce((total, tenant) => total + Number(tenant.members || 0), 0)
  const mrr = tenants.filter((tenant) => tenant.status === 'Active' || tenant.status === 'Demo').reduce((total, tenant) => total + Number(tenant.monthlySubscription || 0), 0)

  return <>
    <div className="platform-section-heading"><div><span className="platform-eyebrow">PLATFORM OVERVIEW</span><h2>Operations at a glance</h2><p>A cross-society view of platform operations, subscription revenue, and service signals.</p></div><button className="button button-primary" onClick={onCreate}><Icon name="plus" size={15} />Create society</button></div>
    <Metrics items={[
      { label: 'Societies on platform', value: tenants.length, note: 'Includes sample records' },
      { label: 'Active societies', value: active, note: 'Demo registry status' },
      { label: 'Members represented', value: members.toLocaleString(), note: 'Usage counts, not member records' },
      { label: 'Illustrative subscription MRR', value: formatMoney(mrr), note: 'Plan estimates, not collected revenue' },
    ]} />
    <div className="platform-columns">
      <section className="panel platform-overview-panel"><div className="panel-heading"><div><h2>Society usage</h2><p>Members, loans, and transactions per cooperative.</p></div><button className="platform-inline-link" onClick={() => onNavigate('Usage monitoring')}>View usage →</button></div><div className="platform-table-scroll"><table><thead><tr><th>SOCIETY</th><th>MEMBERS</th><th>LOANS</th><th>TRANSACTIONS</th><th>STATUS</th></tr></thead><tbody>{tenants.slice(0, 5).map((tenant) => <tr key={tenant.id}><td><strong>{tenant.name}</strong></td><td>{tenant.members.toLocaleString()}</td><td>{tenant.loans.toLocaleString()}</td><td>{tenant.transactions.toLocaleString()}</td><td><Status value={tenant.status} /></td></tr>)}</tbody></table></div></section>
      <section className="panel platform-overview-panel"><div className="panel-heading"><div><h2>System health</h2><p>Example health indicators—not live telemetry.</p></div><button className="platform-inline-link" onClick={() => onNavigate('System health')}>View health →</button></div><HealthChecks compact /><div className="platform-overview-meta">{errors.filter((error) => !error.resolved).length} illustrative unresolved error logs · {requests.length} pricing requests</div></section>
    </div>
    <section className="panel platform-overview-panel platform-recent-audit"><div className="panel-heading"><div><h2>Recent global activity</h2><p>Administrative events recorded in this browser demo.</p></div><button className="platform-inline-link" onClick={() => onNavigate('Global audit log')}>View audit log →</button></div>{audit.length ? audit.slice(0, 5).map((event) => <AuditRow event={event} key={event.id} />) : <p className="platform-empty-copy">No platform events recorded yet.</p>}</section>
  </>
}

function HealthChecks({ compact = false }) {
  const checks = [
    { name: 'Application', status: 'Operational', detail: 'Demo interface responds normally' },
    { name: 'Database', status: 'Simulated', detail: 'No database connection configured' },
    { name: 'Background jobs', status: 'Simulated', detail: 'No job queue connected' },
    { name: 'Payments', status: 'Not connected', detail: 'No money movement is available' },
  ]
  return <div className={`health-checks${compact ? ' health-checks-compact' : ''}`}>{checks.map((check) => <div className="health-check" key={check.name}><span className="health-indicator" /><span><strong>{check.name}</strong><small>{check.detail}</small></span><em>{check.status}</em></div>)}</div>
}

function AuditRow({ event }) {
  return <div className="platform-audit-row"><span className="audit-row-icon"><Icon name="activity" size={14} /></span><span><strong>{event.action}</strong><small>{event.actor || 'Platform admin (demo)'} · {event.tenantId || 'platform'}</small></span><time>{new Date(event.at).toLocaleString()}</time></div>
}

function SocietiesPage({ tenants, search, setSearch, onCreate, onToggle, onDetails }) {
  const filtered = tenants.filter((tenant) => `${tenant.name} ${tenant.email} ${tenant.status}`.toLowerCase().includes(search.trim().toLowerCase()))
  return <>
    <div className="platform-section-heading"><div><span className="platform-eyebrow">TENANT MANAGEMENT</span><h2>Societies</h2><p>Manage cooperative workspace access and contact details. Financial accounts are not exposed here.</p></div><button className="button button-primary" onClick={onCreate}><Icon name="plus" size={15} />Create society</button></div>
    <section className="panel platform-directory-panel"><div className="platform-table-controls"><label><Icon name="search" size={15} /><input aria-label="Search societies" onChange={(event) => setSearch(event.target.value)} placeholder="Search society or status" value={search} /></label><span>{filtered.length} societies</span></div><div className="platform-table-scroll"><table><thead><tr><th>SOCIETY</th><th>PLAN</th><th>MEMBERS</th><th>BRANCHES</th><th>STATUS</th><th>CREATED</th><th>ACTIONS</th></tr></thead><tbody>{filtered.map((tenant) => <tr key={tenant.id}><td><strong>{tenant.name}</strong><small>{tenant.email}</small></td><td>{tenant.plan}</td><td>{tenant.members.toLocaleString()}</td><td>{tenant.branches}</td><td><Status value={tenant.status} /></td><td>{tenant.createdAt}</td><td><div className="society-row-actions"><button className="platform-row-button" onClick={() => onDetails(tenant)}>Details</button><button className="platform-row-button" disabled={tenant.status === 'Demo'} onClick={() => onToggle(tenant)}>{tenant.status === 'Suspended' ? 'Activate' : 'Suspend'}</button></div></td></tr>)}</tbody></table>{filtered.length === 0 && <p className="platform-empty-copy">No societies match your search.</p>}</div></section>
  </>
}

function UsagePage({ tenants }) {
  const totals = tenants.reduce((total, tenant) => ({ members: total.members + tenant.members, loans: total.loans + tenant.loans, transactions: total.transactions + tenant.transactions }), { members: 0, loans: 0, transactions: 0 })
  return <>
    <div className="platform-section-heading"><div><span className="platform-eyebrow">CAPACITY & ADOPTION</span><h2>Usage monitoring</h2><p>Aggregate activity counts per society. No member-level financial controls.</p></div></div>
    <Metrics items={[{ label: 'Members', value: totals.members.toLocaleString(), note: 'Across demo societies' }, { label: 'Loan records', value: totals.loans.toLocaleString(), note: 'Application counts only' }, { label: 'Transactions', value: totals.transactions.toLocaleString(), note: 'Ledger entry counts only' }, { label: 'Branches', value: tenants.reduce((total, tenant) => total + tenant.branches, 0), note: 'Configured locations' }]} />
    <section className="panel platform-directory-panel"><div className="panel-heading"><div><h2>Usage by society</h2><p>Demo counters only; production values should come from tenant-isolated aggregate queries.</p></div></div><div className="platform-table-scroll"><table><thead><tr><th>SOCIETY</th><th>MEMBERS</th><th>LOAN APPLICATIONS</th><th>TRANSACTIONS</th><th>BRANCHES</th><th>PLAN</th></tr></thead><tbody>{tenants.map((tenant) => <tr key={tenant.id}><td><strong>{tenant.name}</strong></td><td>{tenant.members.toLocaleString()}</td><td>{tenant.loans.toLocaleString()}</td><td>{tenant.transactions.toLocaleString()}</td><td>{tenant.branches}</td><td>{tenant.plan}</td></tr>)}</tbody></table></div></section>
  </>
}

function RevenuePage({ tenants }) {
  const paying = tenants.filter((tenant) => tenant.status === 'Active' || tenant.status === 'Demo')
  const mrr = paying.reduce((total, tenant) => total + tenant.monthlySubscription, 0)
  return <>
    <div className="platform-section-heading"><div><span className="platform-eyebrow">SAAS SUBSCRIPTIONS</span><h2>Revenue tracking</h2><p>Track software plan estimates—not society deposits, loans, or member money.</p></div></div>
    <Metrics items={[{ label: 'Illustrative MRR', value: formatMoney(mrr), note: 'Active/demo plans only' }, { label: 'Illustrative annual run rate', value: formatMoney(mrr * 12), note: 'MRR × 12, not a forecast' }, { label: 'Paying plan records', value: paying.length, note: 'Sample statuses only' }, { label: 'Societies on trial', value: tenants.filter((tenant) => tenant.status === 'Trial').length, note: 'Sample records only' }]} />
    <section className="panel platform-directory-panel"><div className="panel-heading"><div><h2>Subscription estimates by society</h2><p>Example plan amounts are illustrative and do not represent invoiced or collected revenue.</p></div></div><div className="platform-table-scroll"><table><thead><tr><th>SOCIETY</th><th>PLAN</th><th>STATUS</th><th>MONTHLY ESTIMATE</th><th>ANNUAL RUN RATE</th></tr></thead><tbody>{tenants.map((tenant) => <tr key={tenant.id}><td><strong>{tenant.name}</strong></td><td>{tenant.plan}</td><td><Status value={tenant.status} /></td><td>{formatMoney(tenant.monthlySubscription)}</td><td>{formatMoney(tenant.monthlySubscription * 12)}</td></tr>)}</tbody></table></div></section>
    <div className="platform-notice"><Icon name="shield" size={17} /><p><strong>Revenue scope</strong><br />This view is for Coop SaaS subscriptions only. It provides no ability to transfer, withdraw, or alter cooperative or member funds.</p></div>
  </>
}

function HealthPage() {
  return <>
    <div className="platform-section-heading"><div><span className="platform-eyebrow">RELIABILITY</span><h2>System health & performance</h2><p>Production health checks require server-side metrics and monitoring integrations.</p></div><span className="platform-demo-badge">SIMULATED SIGNALS</span></div>
    <Metrics items={[{ label: 'App response', value: '200 ms', note: 'Illustrative only' }, { label: 'Availability', value: '99.9%', note: 'Placeholder—not measured' }, { label: 'Error rate', value: '0.2%', note: 'Sample window' }, { label: 'Background queue', value: '3 pending', note: 'Not a live queue' }]} />
    <section className="panel platform-directory-panel"><div className="panel-heading"><div><h2>Service checks</h2><p>Current integration state in this prototype.</p></div></div><HealthChecks /></section>
    <div className="platform-notice"><Icon name="activity" size={17} /><p><strong>Connect real monitoring before relying on health indicators.</strong><br />Use server telemetry, uptime probes, database metrics, queue depth, and alert routing. These demo values must not be used for operational decisions.</p></div>
  </>
}

function AuditPage({ audit }) {
  const [filter, setFilter] = useState('')
  const rows = audit.filter((event) => `${event.action} ${event.actor} ${event.tenantId}`.toLowerCase().includes(filter.trim().toLowerCase()))
  return <>
    <div className="platform-section-heading"><div><span className="platform-eyebrow">PLATFORM GOVERNANCE</span><h2>Global audit log</h2><p>Search platform-level demo administration events across societies.</p></div><button className="button button-secondary" onClick={() => downloadCsv('coop-global-audit-demo.csv', [['Event ID', 'Actor', 'Action', 'Society ID', 'Timestamp'], ...rows.map((event) => [event.id, event.actor, event.action, event.tenantId, event.at])])}><Icon name="download" size={15} />Export log</button></div>
    <section className="panel platform-directory-panel"><div className="platform-table-controls"><label><Icon name="search" size={15} /><input aria-label="Search global audit" onChange={(event) => setFilter(event.target.value)} placeholder="Search action, actor, or society" value={filter} /></label><span>{rows.length} events</span></div>{rows.length ? rows.map((event) => <AuditRow event={event} key={event.id} />) : <p className="platform-empty-copy">No matching platform events.</p>}</section>
    <div className="platform-notice"><Icon name="shield" size={17} /><p><strong>Audit guarantees</strong><br />Browser events can be edited or deleted by a user. A production audit log must be append-only, server-authored, access-controlled, and retained according to policy.</p></div>
  </>
}

function AnnouncementsPage({ tenants, announcements, onPublish }) {
  const [audience, setAudience] = useState('all')
  const [tenantId, setTenantId] = useState(tenants[0]?.id || '')
  const [title, setTitle] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const handleSubmit = (event) => {
    event.preventDefault()
    if (audience === 'one' && !tenantId) {
      setError('Choose a society to receive this announcement.')
      return
    }
    const tenant = tenants.find((item) => item.id === tenantId)
    const result = onPublish({ id: crypto.randomUUID(), title: title.trim(), message: message.trim(), audience: audience === 'all' ? 'All societies' : tenant?.name || 'Selected society', tenantId: audience === 'all' ? 'all' : tenantId, at: new Date().toISOString() })
    if (!result) {
      setError('Could not save this announcement in browser storage.')
      return
    }
    setTitle('')
    setMessage('')
    setError('')
  }

  return <>
    <div className="platform-section-heading"><div><span className="platform-eyebrow">COMMUNICATIONS</span><h2>Announcements</h2><p>Compose an update for every society or target one cooperative.</p></div></div>
    <div className="platform-communications-grid"><form className="panel platform-form-panel" onSubmit={handleSubmit}><span className="platform-eyebrow">NEW ANNOUNCEMENT · DEMO</span><label>Audience<select onChange={(event) => setAudience(event.target.value)} value={audience}><option value="all">All societies</option><option value="one">One society</option></select></label>{audience === 'one' && <label>Society<select onChange={(event) => setTenantId(event.target.value)} value={tenantId}>{tenants.map((tenant) => <option key={tenant.id} value={tenant.id}>{tenant.name}</option>)}</select></label>}<label>Subject<input maxLength="120" onChange={(event) => setTitle(event.target.value)} required value={title} /></label><label>Message<textarea maxLength="1500" onChange={(event) => setMessage(event.target.value)} required rows="5" value={message} /></label>{error && <p className="onboarding-error" role="alert">{error}</p>}<button className="button button-primary" type="submit"><Icon name="bell" size={15} />Publish demo announcement</button><small>Saved locally only; nothing is sent to members.</small></form><section className="panel platform-announcements-panel"><div className="panel-heading"><div><h2>Announcement history</h2><p>Locally stored demo messages.</p></div></div>{announcements?.length ? announcements.map((item) => <article className="announcement-item" key={item.id}><span><Icon name="bell" size={15} /></span><strong>{item.title}</strong><small>To: {item.audience} · {new Date(item.at).toLocaleString()}</small><p>{item.message}</p></article>) : <p className="platform-empty-copy">No announcements published in this browser.</p>}</section></div>
  </>
}

function BackupPage({ tenants, localTenant, onRestore, onBackup }) {
  const fileInput = useRef(null)
  const [selectedId, setSelectedId] = useState(tenants[0]?.id || '')
  const [restoreCandidate, setRestoreCandidate] = useState(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const selected = tenants.find((tenant) => tenant.id === selectedId)
  const backup = () => {
    if (!selected) return
    const fullWorkspace = localTenant?.id === selected.id ? localTenant : null
    const snapshot = { product: 'Coop', backupVersion: 1, exportedAt: new Date().toISOString(), scope: fullWorkspace ? 'local-demo-workspace' : 'society-demo-metadata', society: selected, workspace: fullWorkspace }
    const url = URL.createObjectURL(new Blob([JSON.stringify(snapshot, null, 2)], { type: 'application/json' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `coop-backup-${selected.id}-${new Date().toISOString().slice(0, 10)}.json`
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    onBackup(selected)
    setError('')
    setMessage(fullWorkspace ? 'Local demo workspace backup downloaded. It contains browser demo records only.' : 'Society metadata backup downloaded. No remote database records are connected in this demo.')
  }
  const restore = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setError('')
    setMessage('')
    try {
      if (file.size > 2_000_000) throw new Error('Backup file exceeds the 2 MB demo limit.')
      const payload = JSON.parse(await file.text())
      if (payload.product !== 'Coop' || payload.backupVersion !== 1 || !payload.society?.id || !payload.society?.name) throw new Error('This is not a supported Coop demo backup.')
      const society = payload.society
      if (typeof society.id !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(society.id) || typeof society.name !== 'string' || society.name.length > 100) throw new Error('The backup has invalid society details.')
      if (['email', 'plan'].some((key) => society[key] !== undefined && typeof society[key] !== 'string')) throw new Error('The backup has invalid society details.')
      if (['members', 'loans', 'transactions', 'branches', 'monthlySubscription'].some((key) => society[key] !== undefined && (!Number.isFinite(Number(society[key])) || Number(society[key]) < 0))) throw new Error('The backup has invalid usage values.')
      if (society.status !== undefined && !['Active', 'Trial', 'Suspended'].includes(society.status)) throw new Error('The backup has an unsupported society status.')
      if (payload.society.id !== selectedId) throw new Error('Choose the same society that this backup belongs to.')
      if (payload.workspace && (typeof payload.workspace !== 'object' || Array.isArray(payload.workspace) || payload.workspace.id !== society.id || typeof payload.workspace.name !== 'string')) throw new Error('The backup workspace does not match its society record.')
      if (payload.workspace && ['members', 'loans', 'transactions', 'branches', 'audit'].some((key) => payload.workspace[key] !== undefined && (!Array.isArray(payload.workspace[key]) || payload.workspace[key].length > 10000 || payload.workspace[key].some((record) => !record || typeof record !== 'object' || Array.isArray(record))))) throw new Error('The backup workspace contains invalid demo records.')
      setRestoreCandidate(payload)
    } catch (restoreError) {
      setRestoreCandidate(null)
      setError(restoreError instanceof Error ? restoreError.message : 'Could not restore this backup.')
    }
  }
  const confirmRestore = () => {
    if (!restoreCandidate) return
    const result = onRestore(restoreCandidate)
    if (!result) {
      setError('The restore could not be saved. Check browser storage and try again.')
      return
    }
    setMessage(restoreCandidate.workspace ? 'Local demo workspace settings restored. Production databases and member funds were not touched.' : 'Society demo metadata restored. There is no remote tenant database connected.')
    setRestoreCandidate(null)
    setError('')
  }

  return <>
    <div className="platform-section-heading"><div><span className="platform-eyebrow">RECOVERY TOOLS</span><h2>Backup & restore</h2><p>Export and restore one selected society’s demo data package.</p></div></div>
    <section className="panel platform-backup-panel"><span className="backup-icon"><Icon name="download" size={19} /></span><div><h3>Choose a society</h3><p>The local workspace can include its demo settings and sample records. Other society entries only have metadata in this browser.</p></div><label>Society<select onChange={(event) => { setSelectedId(event.target.value); setMessage(''); setError(''); setRestoreCandidate(null) }} value={selectedId}>{tenants.map((tenant) => <option key={tenant.id} value={tenant.id}>{tenant.name}</option>)}</select></label><div className="backup-actions"><button className="button button-primary" disabled={!selected} onClick={backup}><Icon name="download" size={15} />Download backup</button><button className="button button-secondary" disabled={!selected} onClick={() => fileInput.current?.click()}><Icon name="activity" size={15} />Choose restore file</button><input accept=".json,application/json" className="visually-hidden" onChange={restore} ref={fileInput} type="file" /></div>{restoreCandidate && <div className="restore-preview"><strong>Restore preview</strong><span>{restoreCandidate.society.name} · backup from {new Date(restoreCandidate.exportedAt).toLocaleString()}</span><small>{restoreCandidate.workspace ? 'Includes this demo workspace snapshot.' : 'Includes society metadata only.'} This will replace the matching local demo record.</small><div><button className="platform-row-button" onClick={() => setRestoreCandidate(null)}>Cancel restore</button><button className="button button-primary" onClick={confirmRestore}>Confirm restore</button></div></div>}{message && <p className="inline-message" role="status">{message}</p>}{error && <p className="onboarding-error" role="alert">{error}</p>}</section>
    <div className="platform-notice"><Icon name="shield" size={17} /><p><strong>Production recovery must be server-side.</strong><br />This demo can export the current local browser workspace or sample metadata. It is not a database backup service and cannot restore money, remote member records, or transactions.</p></div>
  </>
}

function ErrorLogsPage({ errors, onResolve }) {
  const [filter, setFilter] = useState('All')
  const rows = errors.filter((error) => filter === 'All' || (filter === 'Open' ? !error.resolved : error.resolved))
  return <>
    <div className="platform-section-heading"><div><span className="platform-eyebrow">DIAGNOSTICS</span><h2>Error logs & debugging</h2><p>Review redacted example events and mark demo items resolved.</p></div><select aria-label="Filter error logs" className="audit-filter" onChange={(event) => setFilter(event.target.value)} value={filter}><option>All</option><option>Open</option><option>Resolved</option></select></div>
    <section className="platform-error-list">{rows.map((error) => <article className="panel platform-error-card" key={error.id}><span className={`error-severity error-${error.severity.toLowerCase()}`}>{error.severity}</span><div><strong>{error.id} · {error.service}</strong><p>{error.message}</p><small>{new Date(error.at).toLocaleString()}</small></div><button className="platform-row-button" disabled={error.resolved} onClick={() => onResolve(error)}>{error.resolved ? 'Resolved' : 'Mark resolved'}</button></article>)}{rows.length === 0 && <p className="platform-empty-copy">No logs in this filter.</p>}</section>
    <div className="platform-notice"><Icon name="shield" size={17} /><p><strong>Debug safely</strong><br />Production logs should redact personal data, credentials, tokens, and financial details. Do not expose raw stack traces or tenant secrets in the browser.</p></div>
  </>
}

function SocietyDetails({ society, onClose }) {
  if (!society) return null
  return <div className="platform-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}><section aria-labelledby="society-detail-title" aria-modal="true" className="platform-modal" role="dialog"><button aria-label="Close dialog" className="platform-modal-close" onClick={onClose}>×</button><span className="platform-eyebrow">SOCIETY DETAILS · READ ONLY</span><h2 id="society-detail-title">{society.name}</h2><p>Support-level workspace metadata only. This view has no controls for member or cooperative funds.</p><dl className="society-detail-list"><div><dt>Status</dt><dd><Status value={society.status} /></dd></div><div><dt>Society ID</dt><dd>{society.id}</dd></div><div><dt>Admin contact</dt><dd>{society.email}</dd></div><div><dt>Plan</dt><dd>{society.plan}</dd></div><div><dt>Members / loans / transactions</dt><dd>{society.members.toLocaleString()} / {society.loans.toLocaleString()} / {society.transactions.toLocaleString()}</dd></div><div><dt>Branches</dt><dd>{society.branches}</dd></div></dl><div className="platform-modal-actions"><button className="button button-secondary" onClick={onClose}>Close</button></div></section></div>
}

export default function PlatformAdmin({ tenant, onBack, onUpdateTenant }) {
  const [platformData, setPlatformData] = useState(loadPlatformData)
  const [pricingRequests] = useState(loadPricingRequests)
  const [section, setSection] = useState('Overview')
  const [search, setSearch] = useState('')
  const [createOpen, setCreateOpen] = useState(false)
  const [details, setDetails] = useState(null)
  const [toast, setToast] = useState('')
  const toastTimer = useRef(null)

  const showToast = (message) => {
    setToast(message)
    window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast(''), 3000)
  }

  const tenants = useMemo(() => {
    const local = tenant ? makeTenantRecord({ ...tenant, plan: tenant.plan || 'Call scheduled', members: tenant.members?.length || 0, loans: tenant.loans?.length || 0, transactions: tenant.transactions?.length || 0, monthlySubscription: tenant.monthlySubscription || 0, status: 'Active' }, 'current-browser') : null
    const merged = new Map(exampleTenants.map((item) => [item.id, makeTenantRecord(item)]))
    if (local) merged.set(local.id, local)
    for (const item of platformData.tenants || []) {
      const defaults = merged.get(item.id) || {}
      merged.set(item.id, makeTenantRecord({ ...defaults, ...item }, item.source || defaults.source || 'local-demo'))
    }
    return [...merged.values()]
  }, [tenant, platformData.tenants])

  const audit = useMemo(() => {
    const tenantEvents = (tenant?.audit || []).map((event) => ({ ...event, actor: tenant?.ownerName || 'Tenant admin', tenantId: tenant.id }))
    return [...(platformData.audit || []), ...tenantEvents].sort((a, b) => new Date(b.at) - new Date(a.at))
  }, [platformData.audit, tenant])

  const persist = (nextData, successMessage) => {
    if (!savePlatformData(nextData)) {
      showToast('Could not save the change in browser storage.')
      return false
    }
    setPlatformData(nextData)
    if (successMessage) showToast(successMessage)
    return true
  }

  const createSociety = (form) => {
    const id = makeSlug(form.name)
    if (!id) return { ok: false, error: 'Enter a valid society name.' }
    if (tenants.some((item) => item.id === id || item.name.toLowerCase() === form.name.trim().toLowerCase())) return { ok: false, error: 'A society with this name already exists.' }
    const created = makeTenantRecord({ id, name: form.name.trim(), email: form.email.trim(), plan: form.plan, branches: form.branches, monthlySubscription: form.plan === 'Growth' ? 180000 : form.plan === 'Enterprise' ? 350000 : 65000, status: 'Trial', members: 0, loans: 0, transactions: 0, createdAt: form.createdAt, source: 'created-demo' })
    const nextData = { ...platformData, tenants: [...(platformData.tenants || []), created], audit: [makeEvent(`Demo society created: ${created.name}`, id), ...(platformData.audit || [])] }
    if (!persist(nextData, `${created.name} added to the demo registry.`)) return { ok: false, error: 'Could not save this society in browser storage.' }
    return { ok: true }
  }

  const toggleSociety = (society) => {
    const status = society.status === 'Suspended' ? 'Active' : 'Suspended'
    const updated = { ...society, status }
    const nextTenants = (platformData.tenants || []).filter((item) => item.id !== society.id).concat(updated)
    const nextData = { ...platformData, tenants: nextTenants, audit: [makeEvent(`${society.name} marked ${status.toLowerCase()}`, society.id), ...(platformData.audit || [])] }
    persist(nextData, `${society.name} ${status.toLowerCase()} in the local demo registry.`)
  }

  const publishAnnouncement = (announcement) => {
    const nextData = { ...platformData, announcements: [announcement, ...(platformData.announcements || [])], audit: [makeEvent(`Announcement published to ${announcement.audience}: ${announcement.title}`, announcement.tenantId), ...(platformData.audit || [])] }
    return persist(nextData, `Demo announcement saved for ${announcement.audience}.`)
  }

  const handleBackup = (society) => {
    const event = makeEvent(`Demo backup exported for ${society.name}`, society.id)
    const nextData = { ...platformData, backups: [{ id: event.id, societyId: society.id, name: society.name, at: event.at }, ...(platformData.backups || [])].slice(0, 50), audit: [event, ...(platformData.audit || [])] }
    persist(nextData, 'Backup download started.')
  }

  const restoreBackup = (payload) => {
    if (payload.workspace && payload.workspace.id !== payload.society.id) return false
    const restoreWorkspace = Boolean(payload.workspace && tenant?.id === payload.society.id)
    if (restoreWorkspace) {
      if (!onUpdateTenant || !onUpdateTenant(payload.workspace)) return false
    }
    const nextTenants = [...(platformData.tenants || []).filter((item) => item.id !== payload.society.id), makeTenantRecord(payload.society, 'restored-demo')]
    const nextData = { ...platformData, tenants: nextTenants, audit: [makeEvent(`Demo backup restored for ${payload.society.name}`, payload.society.id), ...(platformData.audit || [])] }
    if (!persist(nextData, `Restore completed for ${payload.society.name} in this browser.`)) {
      if (restoreWorkspace && !onUpdateTenant(tenant)) showToast('Platform save failed and the workspace rollback failed. Review local data before continuing.')
      return false
    }
    return true
  }

  const resolveError = (error) => {
    const updatedErrors = allErrors.map((item) => item.id === error.id ? { ...item, resolved: true } : item)
    const event = makeEvent(`Illustrative error ${error.id} marked resolved`, 'platform')
    const nextData = { ...platformData, errors: updatedErrors, audit: [event, ...(platformData.audit || [])] }
    persist(nextData, `${error.id} marked resolved in this browser demo.`)
  }

  const allErrors = platformData.errors || sampleErrors
  const renderSection = () => {
    if (section === 'Societies') return <SocietiesPage tenants={tenants} search={search} setSearch={setSearch} onCreate={() => setCreateOpen(true)} onToggle={toggleSociety} onDetails={setDetails} />
    if (section === 'Usage monitoring') return <UsagePage tenants={tenants} />
    if (section === 'Revenue tracking') return <RevenuePage tenants={tenants} />
    if (section === 'System health') return <HealthPage />
    if (section === 'Global audit log') return <AuditPage audit={audit} />
    if (section === 'Announcements') return <AnnouncementsPage tenants={tenants} announcements={platformData.announcements || []} onPublish={publishAnnouncement} />
    if (section === 'Backup & restore') return <BackupPage tenants={tenants} localTenant={tenant} onBackup={handleBackup} onRestore={restoreBackup} />
    if (section === 'Error logs') return <ErrorLogsPage errors={allErrors} onResolve={resolveError} />
    return <OverviewPage tenants={tenants} audit={audit} errors={allErrors} requests={pricingRequests} onNavigate={setSection} onCreate={() => setCreateOpen(true)} />
  }

  return (
    <main className="platform-admin">
      <header className="platform-topbar"><button className="platform-logo-button" onClick={onBack} aria-label="Return to cooperative dashboard"><BrandMark /></button><div className="platform-topbar-label"><span>PLATFORM OPERATIONS</span><small>Developer / superadmin console</small></div><span className="platform-demo-badge">DEMO · NOT AUTHENTICATED</span><button className="platform-return" onClick={onBack}>Tenant workspace <span>→</span></button></header>
      <div className="platform-layout">
        <aside className="platform-sidebar"><div className="platform-sidebar-heading">PLATFORM MENU</div>{navigation.map((item) => <button className={`platform-nav-item${section === item.name ? ' platform-nav-active' : ''}`} key={item.name} onClick={() => { setSection(item.name); setSearch('') }}><Icon name={item.icon} size={16} /><span>{item.name}</span>{item.name === 'Error logs' && <i className="platform-nav-count">{allErrors.filter((error) => !error.resolved).length}</i>}</button>)}<div className="platform-sidebar-bottom"><Icon name="shield" size={15} /><span>Platform access is demo-only</span></div></aside>
        <div className="platform-main"><div className="platform-welcome"><div><span className="platform-eyebrow">COOP PLATFORM · {section.toUpperCase()}</span><h1>Good morning, Alex.</h1><p>Platform operations are separate from cooperative money and member accounts.</p></div><span className="platform-avatar">AO</span></div>
          <div className="platform-warning"><Icon name="shield" size={17} /><p><strong>Preview console only.</strong> Not protected by superadmin authentication. Society actions modify demo metadata in this browser; you cannot access or move cooperative or member money here.</p></div>
          {renderSection()}
          {section === 'Overview' && <section className="panel platform-pricing-panel"><div className="panel-heading"><div><h2>Pricing call requests</h2><p>Requests saved locally by the public demo form.</p></div><span className="data-demo-label">{pricingRequests.length} requests</span></div>{pricingRequests.length ? <div className="platform-table-scroll"><table><thead><tr><th>CONTACT</th><th>SOCIETY</th><th>EMAIL</th><th>MEMBERS</th><th>REQUESTED</th></tr></thead><tbody>{pricingRequests.map((request) => <tr key={request.id}><td>{request.name}</td><td>{request.organization}</td><td>{request.email}</td><td>{request.members}</td><td>{new Date(request.createdAt).toLocaleDateString()}</td></tr>)}</tbody></table></div> : <p className="platform-empty-copy">No pricing inquiries recorded in this browser.</p>}</section>}
          <footer className="platform-footer">Coop platform operations · Local demo only. No production database, monitoring, or billing system is connected.</footer>
        </div>
      </div>
      {createOpen && <CreateSocietyModal onClose={() => setCreateOpen(false)} onCreate={createSociety} />}
      {details && <SocietyDetails society={details} onClose={() => setDetails(null)} />}
      {toast && <div role="status" className="toast"><span className="toast-check"><span>✓</span></span>{toast}</div>}
    </main>
  )
}
