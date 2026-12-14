import { useState } from 'react'
import ActivityFeed from './ActivityFeed.jsx'
import Icon from './Icon.jsx'
import LoanPipeline from './LoanPipeline.jsx'
import PortfolioChart from './PortfolioChart.jsx'
import StatCard from './StatCard.jsx'
import { loanApplications } from '../data/dashboardData.jsx'
import { downloadCsv } from '../utils/csv.js'

function downloadLoanReport(onAction) {
  const rows = [
    ['Application ID', 'Member', 'Loan product', 'Amount (NGN)', 'Term', 'Submitted', 'Status'],
    ...loanApplications.map((loan) => [loan.id, loan.name, loan.product, loan.amount, loan.term, loan.date, loan.status]),
  ]
  downloadCsv('coop-loan-applications-sample.csv', rows)
  onAction('Sample loan report downloaded.')
}

export default function Overview({ onAction, search }) {
  const [showQuickActions, setShowQuickActions] = useState(false)
  const [showInsight, setShowInsight] = useState(true)

  return (
    <div className="page-content">
      <div className="welcome-row"><div><p className="welcome-subtitle">Here’s what’s happening with your cooperative today.</p></div><div className="welcome-actions"><button className="button button-secondary" onClick={() => downloadLoanReport(onAction)}><Icon name="download" size={16} />Export sample report</button><div className="quick-action-wrap"><button className="button button-primary" onClick={() => setShowQuickActions(!showQuickActions)}><Icon name="plus" size={17} />Quick action<Icon name="chevron" size={14} /></button>{showQuickActions && <div className="quick-action-menu">{['Add a member', 'Start a loan application', 'Record a transaction'].map((action) => <button key={action} onClick={() => { onAction(`${action} is coming soon.`); setShowQuickActions(false) }}>{action}</button>)}</div>}</div></div></div>
      <div className="stats-grid">
        <StatCard label="Total members" value="1,284" change="+8.2%" note="vs last month" icon="users" tone="green" />
        <StatCard label="Total savings" value="₦84.2m" change="+12.5%" note="vs last month" icon="wallet" tone="purple" />
        <StatCard label="Active loans" value="₦32.8m" change="+4.3%" note="vs last month" icon="file" tone="orange" />
        <StatCard label="Pending approvals" value="12" change="4 need attention" note="" icon="clock" tone="blue" />
      </div>
      {showInsight && <div className="insight-banner"><span className="insight-mark"><Icon name="sparkle" size={17} /></span><p><strong>You’re building momentum.</strong> Member savings are up 12.5% this month. Keep it going with a consistent savings policy.</p><button onClick={() => onAction('Opening savings insights')}>See insights <span>→</span></button><button className="insight-close" aria-label="Dismiss insight" onClick={() => setShowInsight(false)}>×</button></div>}
      <div className="analytics-grid">
        <section className="panel portfolio-panel">
          <div className="panel-heading"><div><h2>Portfolio overview</h2><p>Your cooperative’s financial growth over time.</p></div><button className="period-select" onClick={() => onAction('Showing the last 12 months')}>Last 12 months <Icon name="chevron" size={14} /></button></div>
          <div className="chart-legend"><span><i className="legend-dot legend-savings" />Savings balance</span><span><i className="legend-dot legend-loans" />Active loans</span></div>
          <PortfolioChart />
        </section>
        <ActivityFeed />
      </div>
      <LoanPipeline onAction={onAction} search={search} />
      <footer className="page-footer"><span>Demo workspace · Sample cooperative data only</span><span><i className="sample-dot" />Not connected to a backend</span></footer>
    </div>
  )
}
