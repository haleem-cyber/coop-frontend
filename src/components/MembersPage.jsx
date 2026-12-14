import { useMemo, useRef, useState } from 'react'
import { sampleMembers } from '../data/dashboardData.jsx'
import { downloadCsv, parseCsv } from '../utils/csv.js'
import Icon from './Icon.jsx'

function formatMoney(amount) {
  return `₦${Number(amount || 0).toLocaleString('en-NG')}`
}

export default function MembersPage({ tenant, onUpdateTenant, onAction, search }) {
  const fileInput = useRef(null)
  const [members, setMembers] = useState(tenant?.members || sampleMembers)
  const [importMessage, setImportMessage] = useState('')
  const [importError, setImportError] = useState('')
  const [importPreview, setImportPreview] = useState(null)
  const [newMember, setNewMember] = useState({ name: '', email: '', phone: '' })
  const [showForm, setShowForm] = useState(false)

  const visibleMembers = useMemo(() => members.filter((member) => `${member.name} ${member.email} ${member.id} ${member.branch}`.toLowerCase().includes(search.trim().toLowerCase())), [members, search])

  const updateMembers = (nextMembers) => {
    const audit = { id: crypto.randomUUID(), action: `Member records updated (${nextMembers.length} total)`, at: new Date().toISOString() }
    if (!onUpdateTenant({ ...tenant, members: nextMembers, audit: [audit, ...(tenant?.audit || [])] })) {
      setImportError('Could not save these members in browser storage. No changes were made.')
      return false
    }
    setMembers(nextMembers)
    return true
  }

  const handleImport = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setImportError('')
    setImportMessage('')
    try {
      if (!file.name.toLowerCase().endsWith('.csv')) throw new Error('For this demo, upload a CSV file. Excel (.xlsx) import needs a backend import service.')
      const parsed = parseCsv(await file.text())
      const existingKeys = new Set(members.flatMap((member) => [member.id.toLowerCase(), member.email.toLowerCase()].filter(Boolean)))
      const uniqueRows = parsed.filter((member) => {
        const keys = [member.id.toLowerCase(), member.email.toLowerCase()].filter(Boolean)
        if (keys.some((key) => existingKeys.has(key))) return false
        keys.forEach((key) => existingKeys.add(key))
        return true
      })
      const duplicateCount = parsed.length - uniqueRows.length
      setImportPreview({ rows: uniqueRows, duplicateCount })
    } catch (error) {
      setImportError(error instanceof Error ? error.message : 'Could not read this file.')
    }
  }

  const confirmImport = () => {
    if (!importPreview) return
    if (importPreview.rows.length && !updateMembers([...members, ...importPreview.rows])) return
    setImportMessage(`Import complete: ${importPreview.rows.length} member${importPreview.rows.length === 1 ? '' : 's'} added${importPreview.duplicateCount ? `, ${importPreview.duplicateCount} duplicate${importPreview.duplicateCount === 1 ? '' : 's'} skipped` : ''}.`)
    setImportPreview(null)
  }

  const addMember = (event) => {
    event.preventDefault()
    if (!newMember.name.trim()) return
    const member = { id: `MBR-${Date.now().toString().slice(-7)}`, ...newMember, name: newMember.name.trim(), email: newMember.email.trim(), phone: newMember.phone.trim(), branch: tenant?.defaultBranch || 'Unassigned', status: 'Active', savings: 0 }
    if (member.email && members.some((current) => current.email.toLowerCase() === member.email.toLowerCase())) {
      setImportError('A member with this email already exists.')
      return
    }
    if (!updateMembers([member, ...members])) return
    setNewMember({ name: '', email: '', phone: '' })
    setShowForm(false)
    onAction('Member added to this demo workspace.')
  }

  return (
    <div className="page-content workspace-page">
      <div className="workspace-toolbar"><div><p className="welcome-subtitle">Member directory, onboarding, and branch assignments.</p><span className="data-demo-label">DEMO DATA · {members.length} members in this browser</span></div><div className="welcome-actions"><button className="button button-secondary" onClick={() => downloadCsv('coop-members-sample.csv', [['Member ID', 'Name', 'Email', 'Phone', 'Branch', 'Status', 'Savings (NGN)'], ...visibleMembers.map((member) => [member.id, member.name, member.email, member.phone, member.branch, member.status, member.savings])])}><Icon name="download" size={15} />Export CSV</button><button className="button button-secondary" onClick={() => fileInput.current?.click()}><Icon name="file" size={15} />Import CSV</button><input accept=".csv,text/csv" className="visually-hidden" onChange={handleImport} ref={fileInput} type="file" /><button className="button button-primary" onClick={() => setShowForm(!showForm)}><Icon name="plus" size={16} />Add member</button></div></div>
      {importMessage && <p className="inline-message" role="status">{importMessage}</p>}
      {importError && <p className="onboarding-error" role="alert">{importError}</p>}
      {importPreview && <section className="panel import-preview"><div><strong>Review your CSV import</strong><p>{importPreview.rows.length} new members will be added. {importPreview.duplicateCount} duplicate rows will be skipped.</p><small>Only the first 5 records are shown in this preview.</small></div><div className="import-preview-sample">{importPreview.rows.slice(0, 5).map((member) => <span key={`${member.id}-${member.email}`}>{member.name} · {member.email || 'No email'}</span>)}</div><div><button className="button button-secondary" onClick={() => setImportPreview(null)}>Cancel</button><button className="button button-primary" disabled={!importPreview.rows.length} onClick={confirmImport}>Confirm import</button></div></section>}
      {showForm && <form className="panel member-add-form" onSubmit={addMember}><label>Name<input required maxLength="80" onChange={(event) => setNewMember({ ...newMember, name: event.target.value })} value={newMember.name} /></label><label>Email<input maxLength="120" onChange={(event) => setNewMember({ ...newMember, email: event.target.value })} type="email" value={newMember.email} /></label><label>Phone<input maxLength="30" onChange={(event) => setNewMember({ ...newMember, phone: event.target.value })} value={newMember.phone} /></label><button className="button button-primary" type="submit">Save member</button></form>}
      <section className="workspace-stats"><article><span>Total members</span><strong>{members.length.toLocaleString()}</strong></article><article><span>Active</span><strong>{members.filter((member) => member.status === 'Active').length.toLocaleString()}</strong></article><article><span>Total member savings (sample)</span><strong>{formatMoney(members.reduce((total, member) => total + Number(member.savings || 0), 0))}</strong></article><article><span>Branches represented</span><strong>{new Set(members.map((member) => member.branch).filter(Boolean)).size}</strong></article></section>
      <section className="panel directory-panel"><div className="panel-heading"><div><h2>Member directory</h2><p>Possible duplicate rows are skipped by matching member ID or email during CSV import.</p></div></div><div className="table-scroll"><table><thead><tr><th>MEMBER</th><th>EMAIL & PHONE</th><th>BRANCH</th><th>SAVINGS</th><th>STATUS</th></tr></thead><tbody>{visibleMembers.map((member) => <tr key={member.id}><td><div className="member-cell"><span className="avatar avatar-mint avatar-small">{member.name.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()}</span><span><strong>{member.name}</strong><small>{member.id}</small></span></div></td><td><span>{member.email || '—'}</span><small className="cell-subtext">{member.phone || 'No phone provided'}</small></td><td>{member.branch || 'Unassigned'}</td><td className="amount-cell">{formatMoney(member.savings)}</td><td><span className="status-badge status-approved"><i />{member.status || 'Active'}</span></td></tr>)}{visibleMembers.length === 0 && <tr><td className="empty-state" colSpan="5">No members match your search.</td></tr>}</tbody></table></div><div className="table-footer">Showing {visibleMembers.length} of {members.length} members</div></section>
      <div className="module-notice"><Icon name="shield" size={17} /><p><strong>Import safety note</strong><br />The demo checks duplicate IDs/emails and supports CSV only. Production imports should validate every field, preview changes, require confirmation, and write an auditable import record.</p></div>
    </div>
  )
}
