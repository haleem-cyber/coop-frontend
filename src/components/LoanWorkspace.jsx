import { useMemo, useState } from 'react'
import { loanApplications } from '../data/dashboardData.jsx'
import { downloadCsv } from '../utils/csv.js'
import Icon from './Icon.jsx'

const stages = ['Submitted', 'Guarantors', 'Credit review', 'Approval', 'Disbursement', 'Repayment']

export default function LoanWorkspace({ onAction, search, tenant, onUpdateTenant }) {
  const [loans, setLoans] = useState(tenant?.loans || loanApplications.map((loan, index) => ({ ...loan, stage: loan.status === 'Approved' ? 4 : index % 2 === 0 ? 2 : 3, guarantors: index % 2 === 0 ? '2 of 2 confirmed' : '1 of 2 confirmed' })))
  const [selectedLoanId, setSelectedLoanId] = useState(loans[0]?.id)
  const [tab, setTab] = useState('Applications')
  const selectedLoan = loans.find((loan) => loan.id === selectedLoanId) || loans[0]
  const visibleLoans = useMemo(() => loans.filter((loan) => `${loan.name} ${loan.id} ${loan.product}`.toLowerCase().includes(search.trim().toLowerCase())), [loans, search])
  const annualRate = 18
  const months = Number.parseInt(selectedLoan?.term, 10) || 12
  const monthlyRate = annualRate / 1200
  const estimatedRepayment = selectedLoan ? (selectedLoan.amount * monthlyRate) / (1 - ((1 + monthlyRate) ** -months)) : 0
  const updateSelected = (status, stage) => {
    const nextLoans = loans.map((loan) => loan.id === selectedLoan?.id ? { ...loan, status, stage } : loan)
    const audit = { id: crypto.randomUUID(), action: `Loan ${selectedLoan?.id} moved to ${status}`, at: new Date().toISOString() }
    if (!onUpdateTenant({ ...tenant, loans: nextLoans, audit: [audit, ...(tenant?.audit || [])] })) {
      onAction('Could not save the loan status in browser storage.')
      return
    }
    setLoans(nextLoans)
  }

  if (!selectedLoan) return null

  return (
    <div className="page-content workspace-page">
      <div className="workspace-toolbar"><div><p className="welcome-subtitle">Review applications, guarantors, approvals, and repayment estimates.</p><span className="data-demo-label">SAMPLE LOANS · ESTIMATES ARE ILLUSTRATIVE</span></div><button className="button button-secondary" onClick={() => downloadCsv('coop-loan-pipeline-sample.csv', [['Application ID', 'Member', 'Product', 'Amount', 'Term', 'Status'], ...loans.map((loan) => [loan.id, loan.name, loan.product, loan.amount, loan.term, loan.status])])}><Icon name="download" size={15} />Export pipeline</button></div>
      <div className="loan-summary-grid"><article><span>Open applications</span><strong>{loans.filter((loan) => loan.stage < 4).length}</strong></article><article><span>Awaiting approval</span><strong>{loans.filter((loan) => loan.status === 'Awaiting approval').length}</strong></article><article><span>Applications approved</span><strong>{loans.filter((loan) => loan.stage >= 4).length}</strong></article><article><span>Sample pipeline value</span><strong>₦11.85m</strong></article></div>
      <div className="loan-workspace-grid">
        <section className="panel loan-queue"><div className="panel-heading"><div><h2>Applications</h2><p>Select an application to review.</p></div></div><div className="loan-queue-list">{visibleLoans.map((loan) => <button className={`loan-queue-item${loan.id === selectedLoan.id ? ' loan-queue-active' : ''}`} key={loan.id} onClick={() => setSelectedLoanId(loan.id)}><span><strong>{loan.name}</strong><small>{loan.id} · {loan.product}</small></span><b>₦{(loan.amount / 1000000).toFixed(2)}m</b><i>{loan.status}</i></button>)}</div></section>
        <section className="panel loan-detail"><div className="panel-heading"><div><span className="data-demo-label">{selectedLoan.id}</span><h2>{selectedLoan.name}</h2><p>{selectedLoan.product} · Requested {`₦${selectedLoan.amount.toLocaleString('en-NG')}`}</p></div><span className={`status-badge ${selectedLoan.status === 'Approved' ? 'status-approved' : selectedLoan.status === 'Under review' ? 'status-under-review' : 'status-awaiting-approval'}`}><i />{selectedLoan.status}</span></div>
          <div className="loan-stage-track">{stages.map((stage, index) => <div className={`loan-stage${index < selectedLoan.stage ? ' loan-stage-done' : ''}${index === selectedLoan.stage ? ' loan-stage-current' : ''}`} key={stage}><i>{index < selectedLoan.stage ? '✓' : index + 1}</i><span>{stage}</span></div>)}</div>
          <div className="loan-detail-tabs">{['Applications', 'Repayment schedule'].map((name) => <button className={tab === name ? 'selected' : ''} key={name} onClick={() => setTab(name)}>{name}</button>)}</div>
          {tab === 'Applications' ? <div className="loan-facts"><div><span>Loan term</span><strong>{selectedLoan.term}</strong></div><div><span>Submitted</span><strong>{selectedLoan.date}</strong></div><div><span>Guarantors</span><strong>{selectedLoan.guarantors}</strong></div><div><span>Current stage</span><strong>{stages[selectedLoan.stage]}</strong></div></div> : <div className="schedule-panel"><div className="schedule-summary"><span>Illustrative monthly installment</span><strong>₦{Math.round(estimatedRepayment).toLocaleString('en-NG')}</strong><small>{months} months · {annualRate}% annual reducing-balance rate</small></div><div className="schedule-table"><span>Payment 1 <b>₦{Math.round(estimatedRepayment).toLocaleString('en-NG')}</b></span><span>Payment 2 <b>₦{Math.round(estimatedRepayment).toLocaleString('en-NG')}</b></span><span>Final payment <b>₦{Math.round(estimatedRepayment).toLocaleString('en-NG')}</b></span></div></div>}
          <div className="loan-detail-actions"><button className="button button-secondary" onClick={() => { updateSelected('Under review', Math.min(selectedLoan.stage + 1, 3)); onAction('Loan moved to credit review (demo).') }}>Move to review</button><button className="button button-primary" onClick={() => { updateSelected('Approved', 4); onAction('Loan marked approved in this demo.') }}>Approve sample loan</button></div>
        </section>
      </div>
      <div className="module-notice"><Icon name="shield" size={17} /><p><strong>Financial safety</strong><br />These are demo actions and approximate estimates, not credit decisions. Production interest, fees, schedules, approvals, and disbursements need reviewed cooperative rules and auditable server-side validation.</p></div>
    </div>
  )
}
