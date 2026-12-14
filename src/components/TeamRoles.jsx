import { useMemo, useState } from 'react'
import Icon from './Icon.jsx'
import './TeamRoles.css'

const permissionGroups = [
  {
    name: 'Workspace & members',
    permissions: [
      { id: 'dashboard.view', label: 'View dashboard', detail: 'See branch-level overview and activity.' },
      { id: 'members.view', label: 'View members', detail: 'Open member profiles in assigned branches.' },
      { id: 'members.manage', label: 'Manage member records', detail: 'Add or update member contact and profile details.' },
    ],
  },
  {
    name: 'Loans',
    permissions: [
      { id: 'loans.view', label: 'View loan applications', detail: 'See applications and repayment schedules.' },
      { id: 'loans.review', label: 'Review loan applications', detail: 'Add a review or recommendation.' },
      { id: 'loans.approve', label: 'Approve assigned loan stage', detail: 'Record an approval decision; this does not disburse funds.' },
    ],
  },
  {
    name: 'Accounts & reports',
    permissions: [
      { id: 'accounts.view', label: 'View savings and shares', detail: 'See account activity for assigned branches.' },
      { id: 'transactions.view', label: 'View transactions', detail: 'Read transaction history; no money movement.' },
      { id: 'transactions.record', label: 'Draft transaction entries', detail: 'Create entries for review; not authorize or send money.' },
      { id: 'reports.view', label: 'View branch reports', detail: 'Open operational and financial reports.' },
    ],
  },
  {
    name: 'Administration',
    permissions: [
      { id: 'audit.view', label: 'View audit trail', detail: 'Read recorded workspace changes.' },
      { id: 'branches.manage', label: 'Manage branches', detail: 'Create or update branch setup.' },
      { id: 'team.manage', label: 'Manage team access', detail: 'Invite staff and change roles.' },
      { id: 'settings.manage', label: 'Manage cooperative settings', detail: 'Change workspace policies and configuration.' },
    ],
  },
]

const allPermissionIds = permissionGroups.flatMap((group) => group.permissions.map((permission) => permission.id))
const rolePresets = {
  'Tenant admin': allPermissionIds,
  'Branch administrator': ['dashboard.view', 'members.view', 'members.manage', 'loans.view', 'loans.review', 'accounts.view', 'transactions.view', 'reports.view', 'audit.view'],
  Secretary: ['dashboard.view', 'members.view', 'members.manage', 'loans.view', 'reports.view'],
  Treasurer: ['dashboard.view', 'accounts.view', 'transactions.view', 'transactions.record', 'reports.view', 'audit.view'],
  'Credit committee': ['dashboard.view', 'members.view', 'loans.view', 'loans.review', 'loans.approve', 'reports.view'],
  'Field agent': ['dashboard.view', 'members.view'],
  Custom: [],
}

const roleDescriptions = {
  'Tenant admin': 'Full cooperative administration. Only give this to a highly trusted owner-level teammate.',
  'Branch administrator': 'Leads selected branches with member and loan access, without cooperative-wide settings or team control.',
  Secretary: 'Handles member records and operational coordination in assigned branches.',
  Treasurer: 'Works with account and transaction views. Drafted entries still need the cooperative approval process.',
  'Credit committee': 'Reviews and recommends loan decisions for assigned branches.',
  'Field agent': 'Looks up members for field operations, with a narrow view-only starting point.',
  Custom: 'Start with no permissions and choose each access individually.',
}

const emptyMemberProfiles = []
const initialForm = {
  memberMode: 'invite',
  memberId: '',
  name: '',
  email: '',
  role: 'Branch administrator',
  branchIds: [],
  permissions: rolePresets['Branch administrator'],
}

function makeAudit(action) {
  return { id: crypto.randomUUID(), action, at: new Date().toISOString() }
}

function getBranches(tenant) {
  const configured = Array.isArray(tenant?.branches) ? tenant.branches : []
  const fallback = tenant?.defaultBranch && tenant.defaultBranch !== 'All branches' ? [tenant.defaultBranch] : []
  return [...new Set([...configured, ...fallback].filter(Boolean))]
}

function PermissionChecklist({ selected, onToggle }) {
  return <div className="team-permission-groups">{permissionGroups.map((group) => <fieldset className="team-permission-group" key={group.name}><legend>{group.name}</legend>{group.permissions.map((permission) => <label className="team-permission-option" key={permission.id}><input checked={selected.includes(permission.id)} onChange={() => onToggle(permission.id)} type="checkbox" /><span><strong>{permission.label}</strong><small>{permission.detail}</small></span></label>)}</fieldset>)}</div>
}

export default function TeamRoles({ tenant, onUpdateTenant }) {
  const branches = getBranches(tenant)
  const teamMembers = Array.isArray(tenant?.teamMembers) ? tenant.teamMembers : []
  const memberProfiles = Array.isArray(tenant?.members) ? tenant.members : emptyMemberProfiles
  const [form, setForm] = useState(() => ({ ...initialForm, branchIds: branches.length ? [branches[0]] : [] }))
  const [editingId, setEditingId] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [search, setSearch] = useState('')

  const selectedMember = memberProfiles.find((member) => member.id === form.memberId)
  const matchingMembers = useMemo(() => memberProfiles.filter((member) => {
    const query = search.trim().toLowerCase()
    return !query || `${member.name || ''} ${member.email || ''} ${member.id || ''}`.toLowerCase().includes(query)
  }), [memberProfiles, search])

  const setRole = (role) => setForm((current) => ({
    ...current,
    role,
    permissions: rolePresets[role],
    branchIds: role === 'Tenant admin' ? branches : current.branchIds,
  }))
  const togglePermission = (id) => setForm((current) => ({
    ...current,
    permissions: current.permissions.includes(id) ? current.permissions.filter((permission) => permission !== id) : [...current.permissions, id],
  }))
  const toggleBranch = (branch) => setForm((current) => ({
    ...current,
    branchIds: current.branchIds.includes(branch) ? current.branchIds.filter((item) => item !== branch) : [...current.branchIds, branch],
  }))
  const resetForm = () => {
    setForm({ ...initialForm, branchIds: branches.length ? [branches[0]] : [] })
    setEditingId('')
    setError('')
    setMessage('')
  }

  const saveAccess = (event) => {
    event.preventDefault()
    setError('')
    setMessage('')
    const name = (form.memberMode === 'existing' ? selectedMember?.name || '' : form.name || '').trim()
    const email = (form.memberMode === 'existing' ? selectedMember?.email || '' : form.email || '').trim().toLowerCase()
    if (!name || !email) {
      setError(form.memberMode === 'existing' ? 'Choose a member profile with an email address. Add their email in Members first if it is missing.' : 'Enter the teammate’s name and work email.')
      return
    }
    if (!form.branchIds.length) {
      setError('Assign at least one branch. Add branches in Branches before granting access.')
      return
    }
    if (!form.permissions.length) {
      setError('Choose at least one permission so this teammate can do their assigned work.')
      return
    }
    if (teamMembers.some((person) => person.email?.toLowerCase() === email && person.id !== editingId)) {
      setError('This email already has a team access record. Edit that record instead.')
      return
    }

    const prior = teamMembers.find((person) => person.id === editingId)
    const record = {
      ...prior,
      id: editingId || crypto.randomUUID(),
      memberId: form.memberMode === 'existing' ? selectedMember.id : '',
      name,
      email,
      role: form.role,
      branchIds: form.branchIds,
      permissions: form.permissions,
      accessStatus: 'Pending identity setup',
      invitationType: form.memberMode === 'existing' ? 'Existing member profile' : 'New teammate',
      updatedAt: new Date().toISOString(),
    }
    const nextTeam = editingId
      ? teamMembers.map((person) => person.id === editingId ? record : person)
      : [record, ...teamMembers]
    const action = editingId
      ? `Team access updated for ${name} (${form.role}; ${form.branchIds.join(', ')})`
      : `${form.role} access prepared for ${name} (${form.branchIds.join(', ')})`
    const audit = makeAudit(action)
    if (!onUpdateTenant({ ...tenant, teamMembers: nextTeam, audit: [audit, ...(tenant?.audit || [])] })) {
      setError('Could not save this team access record in browser storage. No changes were made.')
      return
    }
    resetForm()
    setMessage(editingId ? 'Role and branch access updated in this demo.' : 'Access is saved as a demo invite. No email or account has been created.')
  }

  const editPerson = (person) => {
    setForm({
      memberMode: person.memberId ? 'existing' : 'invite',
      memberId: person.memberId || '',
      name: person.name,
      email: person.email,
      role: person.role,
      branchIds: person.branchIds || [],
      permissions: person.permissions || [],
    })
    setEditingId(person.id)
    setError('')
    setMessage('')
  }

  const removePerson = (person) => {
    const nextTeam = teamMembers.filter((item) => item.id !== person.id)
    const audit = makeAudit(`Team access removed for ${person.name} (${person.role})`)
    if (!onUpdateTenant({ ...tenant, teamMembers: nextTeam, audit: [audit, ...(tenant?.audit || [])] })) {
      setError('Could not remove this team access record from browser storage.')
      return
    }
    if (editingId === person.id) resetForm()
    setMessage(`${person.name} removed from this demo team list.`)
  }

  const matchingPreset = rolePresets[form.role] || []
  const extraPermissions = form.permissions.filter((permission) => !matchingPreset.includes(permission))
  const sensitivePermissions = form.permissions.filter((permission) => ['loans.approve', 'transactions.record', 'branches.manage', 'team.manage', 'settings.manage'].includes(permission))

  return <div className="page-content workspace-page team-roles-page">
    <div className="team-roles-intro"><div><span className="eyebrow">TEAM ACCESS</span><h2>Give each teammate the right branch and permissions</h2><p>For example, assign separate branch administrators to A, B, and C—or assign one person to multiple branches.</p></div><span className="data-demo-label">LOCAL DEMO · NO REAL INVITES SENT</span></div>
    <div className="team-roles-layout">
      <form className="panel team-access-form" onSubmit={saveAccess}>
        <div className="panel-heading"><div><h2>{editingId ? 'Edit team access' : 'Invite or link a teammate'}</h2><p>Choose a member profile or prepare a new teammate invitation.</p></div>{editingId && <button className="text-button" onClick={resetForm} type="button">Cancel edit</button>}</div>
        <div className="team-invite-mode"><label className={form.memberMode === 'invite' ? 'selected' : ''}><input checked={form.memberMode === 'invite'} onChange={() => setForm((current) => ({ ...current, memberMode: 'invite', memberId: '' }))} type="radio" /><span><strong>Invite someone new</strong><small>Use their name and email.</small></span></label><label className={form.memberMode === 'existing' ? 'selected' : ''}><input checked={form.memberMode === 'existing'} onChange={() => setForm((current) => ({ ...current, memberMode: 'existing', name: '', email: '' }))} type="radio" /><span><strong>Link an existing member</strong><small>Attach staff access to a member profile.</small></span></label></div>
        {form.memberMode === 'invite' ? <div className="team-form-row"><label>Full name<input autoComplete="name" maxLength="80" onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} placeholder="e.g. Ada Okafor" required value={form.name} /></label><label>Email address<input autoComplete="email" maxLength="120" onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))} placeholder="name@cooperative.org" required type="email" value={form.email} /></label></div> : <div className="team-existing-member"><label>Find a member profile<input onChange={(event) => setSearch(event.target.value)} placeholder="Search name or email" value={search} /></label><label>Member<select onChange={(event) => setForm((current) => ({ ...current, memberId: event.target.value }))} value={form.memberId}><option value="">Select a member</option>{matchingMembers.map((member) => <option key={member.id} value={member.id}>{member.name} · {member.email || 'No email'}</option>)}</select></label>{memberProfiles.length === 0 && <p>No member profiles yet. Add the person in Members first, then return here to attach staff access.</p>}</div>}
        <label className="team-field-label">Role<select onChange={(event) => setRole(event.target.value)} value={form.role}>{Object.keys(rolePresets).map((role) => <option key={role}>{role}</option>)}</select></label>
        <div className="team-role-description"><Icon name="shield" size={16} /><span>{roleDescriptions[form.role]}</span></div>
        <fieldset className="team-branch-picker"><div className="team-branch-heading"><span>Branch access</span>{branches.length > 1 && <button className="text-button" onClick={() => setForm((current) => ({ ...current, branchIds: current.branchIds.length === branches.length ? [] : branches }))} type="button">{form.branchIds.length === branches.length ? 'Clear all' : 'Select all branches'}</button>}</div><p>They can only see the branches selected here.</p>{branches.length ? <div className="team-branch-options">{branches.map((branch) => <label key={branch}><input checked={form.branchIds.includes(branch)} onChange={() => toggleBranch(branch)} type="checkbox" /><span>{branch}</span></label>)}</div> : <div className="team-no-branches"><Icon name="building" size={15} />No branches configured. Add branches before assigning team access.</div>}</fieldset>
        <section className="team-permission-section"><div className="team-permission-heading"><div><h3>What can this person do?</h3><p>Start with the role suggestions, then adjust each permission.</p></div><span>{form.permissions.length} selected</span></div><PermissionChecklist onToggle={togglePermission} selected={form.permissions} /></section>
        <button className="button button-primary team-save-button" disabled={!branches.length} type="submit">{editingId ? 'Save access changes' : 'Save role & prepare invite'}</button>
        {error && <p className="onboarding-error" role="alert">{error}</p>}
        {message && <p className="inline-message" role="status">{message}</p>}
      </form>
      <aside className="team-assistant-column">
        <section className="panel team-assistant">
          <span className="team-assistant-icon"><Icon name="sparkle" size={17} /></span><span className="eyebrow">ROLE SETUP ASSISTANT · PREVIEW</span>
          <h2>Start with least access</h2>
          <p>{roleDescriptions[form.role]}</p>
          <div className="team-assistant-recommendation"><strong>Suggested for {form.role}</strong><span>{matchingPreset.length} starting permissions selected{extraPermissions.length ? ` · ${extraPermissions.length} extra permission${extraPermissions.length === 1 ? '' : 's'} added` : ''}</span></div>
          {sensitivePermissions.length > 0 && <div className="team-assistant-caution"><Icon name="shield" size={14} /><span>Review elevated access: {sensitivePermissions.map((permission) => permissionGroups.flatMap((group) => group.permissions).find((item) => item.id === permission)?.label).join(', ')}.</span></div>}
          <button className="button button-secondary" onClick={() => setForm((current) => ({ ...current, permissions: matchingPreset }))} type="button">Apply suggested permissions</button>
          <small>This is a built-in guidance preview, not a connected AI service. Real invitations and permission checks need secure backend identity and authorization.</small>
        </section>
        <section className="panel team-flow-card"><span className="eyebrow">HOW A TEAM MEMBER JOINS</span><ol><li><strong>Add or choose the person</strong><span>Existing member profiles can be linked; a new teammate is invited by email in production.</span></li><li><strong>Assign role and branches</strong><span>For branch heads, choose “Branch administrator” and select only their branch.</span></li><li><strong>Review permissions</strong><span>Access starts with a role template and can be adjusted permission by permission.</span></li><li><strong>They verify and sign in</strong><span>The real app emails a secure link and activates access only after identity verification.</span></li></ol></section>
      </aside>
    </div>
    <section className="panel team-directory-panel"><div className="panel-heading"><div><h2>Team access</h2><p>{teamMembers.length} teammate{teamMembers.length === 1 ? '' : 's'} in this browser’s demo registry.</p></div><span className="data-demo-label">INVITES ARE NOT SENT</span></div>{teamMembers.length ? <div className="table-scroll"><table><thead><tr><th>TEAMMATE</th><th>ROLE</th><th>BRANCHES</th><th>PERMISSIONS</th><th>STATUS</th><th>ACTIONS</th></tr></thead><tbody>{teamMembers.map((person) => <tr key={person.id}><td><div className="team-person-cell"><strong>{person.name}</strong><small>{person.email}</small></div></td><td>{person.role}</td><td>{(person.branchIds || []).join(', ')}</td><td>{person.permissions?.length || 0} permissions</td><td><span className="team-pending-status">{person.invitationType === 'Existing member profile' ? 'Member link · demo' : 'Invite draft · demo'}</span></td><td><div className="team-row-actions"><button className="platform-row-button" onClick={() => editPerson(person)}>Edit access</button><button className="platform-row-button team-remove-button" onClick={() => removePerson(person)}>Remove</button></div></td></tr>)}</tbody></table></div> : <p className="team-empty-state">No teammates assigned yet. Invite a colleague or link a member profile above.</p>}</section>
    <div className="module-notice"><Icon name="shield" size={17} /><p><strong>Security note: this prototype stores access settings in your browser only.</strong><br />It does not send invitations or enforce permissions. Production must verify user identity and check role, branch, and permission on the server for every request; account access never authorizes cash movement by itself.</p></div>
  </div>
}
