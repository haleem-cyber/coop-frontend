import { useMemo, useState } from 'react'
import { loanApplications } from '../data/dashboardData.jsx'
import Icon from './Icon.jsx'

function Avatar({ initials, color = 'mint' }) {
  return <span className={`avatar avatar-${color} avatar-small`}>{initials}</span>
}

function StatusBadge({ status }) {
  const statusClass = status.toLowerCase().replaceAll(' ', '-')
  return <span className={`status-badge status-${statusClass}`}><i />{status}</span>
}

function formatCurrency(amount) {
  return `₦${amount.toLocaleString('en-NG')}`
}

export default function LoanPipeline({ onAction, search }) {
  const [filter, setFilter] = useState('All applications')
  const filteredApplications = useMemo(() => loanApplications.filter((loan) => {
    const matchesFilter = filter === 'All applications' || loan.status === filter
    const needle = search.trim().toLowerCase()
    const matchesSearch = !needle || `${loan.name} ${loan.id} ${loan.product}`.toLowerCase().includes(needle)
    return matchesFilter && matchesSearch
  }), [filter, search])

  return (
    <section className="panel loan-panel">
      <div className="panel-heading"><div><h2>Loan pipeline</h2><p>Keep track of applications moving through your workflow.</p></div>      <button className="text-button" onClick={() => window.dispatchEvent(new CustomEvent('coop:navigate', { detail: 'Loan applications' }))}>View all <span>→</span></button></div>
      <div className="table-toolbar">
        <div className="filter-tabs">{['All applications', 'Under review', 'Awaiting approval'].map((tab) => <button key={tab} className={filter === tab ? 'filter-active' : ''} onClick={() => setFilter(tab)}>{tab}{tab === 'Awaiting approval' && <span className="tab-count">4</span>}</button>)}</div>
        <button className="table-more icon-button" aria-label="More loan actions" onClick={() => onAction('Loan pipeline options')}><Icon name="more" /></button>
      </div>
      <div className="table-scroll">
        <table>
          <thead><tr><th>MEMBER</th><th>LOAN PRODUCT</th><th>AMOUNT</th><th>SUBMITTED</th><th>STATUS</th><th /></tr></thead>
          <tbody>
            {filteredApplications.map((loan) => <tr key={loan.id}>
              <td><div className="member-cell"><Avatar initials={loan.initials} color={loan.color} /><span><strong>{loan.name}</strong><small>{loan.id}</small></span></div></td>
              <td><span className="product-name">{loan.product}</span><small className="cell-subtext">{loan.term}</small></td>
              <td className="amount-cell">{formatCurrency(loan.amount)}</td><td className="date-cell">{loan.date}</td><td><StatusBadge status={loan.status} /></td>
              <td><button className="row-action icon-button" aria-label={`Open ${loan.id}`} onClick={() => onAction(`Opening ${loan.id} for ${loan.name}`)}><Icon name="more" size={17} /></button></td>
            </tr>)}
            {filteredApplications.length === 0 && <tr><td className="empty-state" colSpan="6">No loan applications match your search.</td></tr>}
          </tbody>
        </table>
      </div>
      <div className="table-footer"><span>Showing <strong>{filteredApplications.length}</strong> of 28 applications</span><button onClick={() => onAction('Loan pipeline page')}>View loan pipeline <span>→</span></button></div>
    </section>
  )
}
