import { useState } from 'react'
import Icon from './Icon.jsx'
import { downloadCsv } from '../utils/csv.js'

const demoEvents = [
  { id: 'EV-8401', actor: 'Alex Okoro', action: 'Loan application LN-2045 approved', time: 'Today, 10:14 AM', category: 'Loan' },
  { id: 'EV-8400', actor: 'Ifeoma Nwosu', action: 'Savings deposit recorded · TX-9015', time: 'Today, 9:32 AM', category: 'Transaction' },
  { id: 'EV-8399', actor: 'Alex Okoro', action: 'Loan multiplier policy viewed', time: 'Today, 9:02 AM', category: 'Policy' },
  { id: 'EV-8398', actor: 'Musa Bello', action: 'Member profile updated · MBR-1003', time: 'Yesterday, 4:21 PM', category: 'Member' },
]

export default function AuditWorkspace({ tenant }) {
  const [category, setCategory] = useState('All activity')
  const localEvents = (tenant?.audit || []).map((event) => ({ id: event.id, actor: tenant?.ownerName || 'Tenant admin', action: event.action, time: new Date(event.at).toLocaleString(), category: 'Workspace' }))
  const events = [...localEvents, ...demoEvents].filter((event) => category === 'All activity' || event.category === category)

  return <div className="page-content workspace-page"><div className="workspace-toolbar"><div><p className="welcome-subtitle">Review a sample record of workspace and financial activity.</p><span className="data-demo-label">LOCAL DEMO EVENTS + EXAMPLE RECORDS</span></div><button className="button button-secondary" onClick={() => downloadCsv('coop-audit-demo.csv', [['Event ID', 'Actor', 'Action', 'Time', 'Category'], ...events.map((event) => [event.id, event.actor, event.action, event.time, event.category])])}><Icon name="download" size={15} />Export audit sample</button></div><section className="panel directory-panel"><div className="panel-heading"><div><h2>Activity log</h2><p>Search and filter changes; production events should be immutable.</p></div><select aria-label="Filter audit events" className="audit-filter" onChange={(event) => setCategory(event.target.value)} value={category}><option>All activity</option><option>Loan</option><option>Transaction</option><option>Policy</option><option>Member</option><option>Workspace</option></select></div><div className="table-scroll"><table><thead><tr><th>EVENT</th><th>ACTOR</th><th>DETAIL</th><th>TIME</th><th>CATEGORY</th></tr></thead><tbody>{events.map((event) => <tr key={event.id}><td><strong>{event.id}</strong></td><td>{event.actor}</td><td>{event.action}</td><td>{event.time}</td><td><span className="audit-category"><Icon name="activity" size={12} />{event.category}</span></td></tr>)}</tbody></table></div></section><div className="module-notice"><Icon name="shield" size={17} /><p><strong>Not an immutable audit log</strong><br />Browser storage can be edited or cleared by its user. Production audit events must be written and protected by the server, with actor, tenant, action, timestamp, and before/after values.</p></div></div>
}
