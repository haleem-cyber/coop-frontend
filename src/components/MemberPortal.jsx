import { useState } from 'react'
import { loanApplications, sampleMembers } from '../data/dashboardData.jsx'
import BrandMark from './BrandMark.jsx'
import Icon from './Icon.jsx'
import './MemberPortal.css'

const sampleTransactions = [
  { id: 'TX-9015', member: 'Ifeoma Nwosu', type: 'Savings deposit', account: 'Regular savings', amount: 50000, date: 'Today, 9:32 AM', direction: 'Credit' },
  { id: 'TX-9014', member: 'Sani Musa', type: 'Loan repayment', account: 'Business loan', amount: 120000, date: 'Today, 8:15 AM', direction: 'Credit' },
  { id: 'TX-9013', member: 'Amara Eze', type: 'Share purchase', account: 'Share capital', amount: 25000, date: 'Yesterday', direction: 'Credit' },
  { id: 'TX-9012', member: 'Tunde Adebayo', type: 'Savings withdrawal', account: 'Regular savings', amount: 40000, date: 'Yesterday', direction: 'Debit' },
  { id: 'TX-9011', member: 'Chidi Okafor', type: 'Savings deposit', account: 'Regular savings', amount: 75000, date: 'Oct 18, 2026', direction: 'Credit' },
]

const portalNavigation = [
  { name: 'Overview', icon: 'grid' },
  { name: 'Savings & shares', icon: 'wallet' },
  { name: 'My loans', icon: 'file' },
  { name: 'Transactions', icon: 'arrows' },
  { name: 'My profile', icon: 'users' },
]

function money(value) {
  return `₦${Number(value || 0).toLocaleString('en-NG')}`
}

function initials(name = '') {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase() || 'M'
}

function getMemberData(tenant) {
  const members = Array.isArray(tenant?.members) && tenant.members.length ? tenant.members : sampleMembers
  return members
}

function MemberPicker({ tenant, members, onBack, onSelect }) {
  const [memberId, setMemberId] = useState('')
  return <main className="member-portal member-entry">
    <header className="member-entry-header"><button className="member-brand-button" onClick={onBack} aria-label="Back to Coop home"><BrandMark /></button><span className="member-demo-pill">MEMBER PORTAL · DEMO</span></header>
    <section className="member-entry-card panel">
      <span className="member-entry-icon"><Icon name="users" size={21} /></span>
      <span className="member-eyebrow">WELCOME TO YOUR COOPERATIVE</span>
      <h1>Member access</h1>
      <p>Choose a sample member to preview the member dashboard for {tenant?.name || 'Greenfield Cooperative'}.</p>
      <label className="member-picker-label">Select a demo member
        <select onChange={(event) => setMemberId(event.target.value)} value={memberId}>
          <option value="">Choose a member</option>
          {members.map((member) => <option key={member.id} value={member.id}>{member.name} · {member.branch || 'No branch'}</option>)}
        </select>
      </label>
      <button className="button button-primary" disabled={!memberId} onClick={() => onSelect(members.find((member) => member.id === memberId))}>Open member dashboard <span>→</span></button>
      <div className="member-demo-warning"><Icon name="shield" size={16} /><p><strong>Demo access only.</strong> This picker is not identity verification. Never use it to access real member information.</p></div>
      <button className="member-back-link" onClick={onBack}>Back to Coop home</button>
    </section>
    <footer className="member-entry-footer">Coop member portal preview · No login, payments, or real account access.</footer>
  </main>
}

function StatCard({ title, value, note, icon, tone = '' }) {
  return <article className="member-stat-card"><span className={`member-stat-icon ${tone}`}><Icon name={icon} size={16} /></span><span className="member-stat-label">{title}</span><strong>{value}</strong><small>{note}</small></article>
}

function PortalHome({ member, transactions, loans, shares }) {
  const savings = Number(member.savings || 0)
  const recentTransactions = transactions.slice(0, 4)
  return <>
    <div className="member-welcome"><div><span className="member-eyebrow">MEMBER OVERVIEW</span><h1>Welcome back, {member.name.split(/\s+/)[0]}.</h1><p>Here is a summary of your cooperative accounts and activity.</p></div><span className="member-branch-pill"><span />{member.branch || 'Branch not assigned'}</span></div>
    <div className="member-stat-grid">
      <StatCard title="Savings balance" value={money(savings)} note="Demo balance" icon="wallet" />
      <StatCard title="Share capital" value={money(shares)} note="Calculated from sample share entries" icon="building" tone="violet" />
      <StatCard title="My loan applications" value={loans.length} note={`${loans.filter((loan) => loan.status !== 'Approved').length} in progress`} icon="file" tone="amber" />
      <StatCard title="Recent activity" value={transactions.length} note="Visible sample entries" icon="activity" tone="blue" />
    </div>
    <section className="panel member-home-panel"><div className="member-panel-heading"><div><h2>My accounts</h2><p>Balances shown here are sample/demo values.</p></div><span className="member-subtle-link">Savings & shares</span></div><div className="member-account-grid"><article><span className="member-account-mark"><Icon name="wallet" size={16} /></span><div><strong>Regular savings</strong><small>Member savings account</small></div><b>{money(savings)}</b></article><article><span className="member-account-mark share"><Icon name="building" size={16} /></span><div><strong>Share capital</strong><small>Cooperative shares</small></div><b>{money(shares)}</b></article></div></section>
    <section className="panel member-home-panel"><div className="member-panel-heading"><div><h2>Recent transactions</h2><p>Your latest sample ledger entries.</p></div><span className="member-subtle-link">Transactions</span></div><TransactionList transactions={recentTransactions} /></section>
    <section className="panel member-home-panel"><div className="member-panel-heading"><div><h2>Loan applications</h2><p>Track your current requests and their review status.</p></div><span className="member-subtle-link">My loans</span></div><LoanList loans={loans.slice(0, 3)} /></section>
  </>
}

function TransactionList({ transactions }) {
  if (!transactions.length) return <p className="member-empty">No transactions are available in this demo account.</p>
  return <div className="member-transaction-list">{transactions.map((item) => <article className="member-transaction" key={item.id}><span className={`member-transaction-icon ${item.direction === 'Debit' ? 'debit' : ''}`}><Icon name={item.type.toLowerCase().includes('loan') ? 'file' : item.type.toLowerCase().includes('share') ? 'building' : 'wallet'} size={15} /></span><span className="member-transaction-copy"><strong>{item.type}</strong><small>{item.account} · {item.date}</small></span><b className={item.direction === 'Debit' ? 'member-debit' : 'member-credit'}>{item.direction === 'Debit' ? '−' : '+'}{money(item.amount)}</b></article>)}</div>
}

function LoanList({ loans }) {
  if (!loans.length) return <p className="member-empty">No loan applications are linked to this sample profile.</p>
  return <div className="member-loan-list">{loans.map((loan) => <article className="member-loan-row" key={loan.id}><span className="member-loan-icon"><Icon name="file" size={16} /></span><span><strong>{loan.product || 'Loan application'}</strong><small>{loan.id} · {loan.term || 'Term not recorded'}</small></span><b>{money(loan.amount)}</b><span className={`member-loan-status ${loan.status === 'Approved' ? 'approved' : ''}`}>{loan.status}</span></article>)}</div>
}

function PortalContent({ section, member, transactions, loans, shares }) {
  if (section === 'Overview') return <PortalHome member={member} transactions={transactions} loans={loans} shares={shares} />
  if (section === 'Savings & shares') return <>
    <div className="member-welcome"><div><span className="member-eyebrow">MY ACCOUNTS</span><h1>Savings & shares</h1><p>View your savings and share capital at a glance.</p></div></div>
    <div className="member-account-balance-grid"><StatCard title="Regular savings" value={money(member.savings)} note="Sample balance" icon="wallet" /><StatCard title="Share capital" value={money(shares)} note="Calculated from sample share entries" icon="building" tone="violet" /></div>
    <section className="panel member-home-panel"><div className="member-panel-heading"><div><h2>Account activity</h2><p>These are demo records, not bank-confirmed balances.</p></div></div><TransactionList transactions={transactions.filter((item) => /savings|share/i.test(item.type))} /></section>
    <div className="member-demo-warning"><Icon name="shield" size={16} /><p>Balances are for product preview only and cannot be used to confirm funds, request withdrawals, or initiate transactions.</p></div>
  </>
  if (section === 'My loans') return <>
    <div className="member-welcome"><div><span className="member-eyebrow">BORROWING</span><h1>My loans</h1><p>Follow the progress of your sample loan applications.</p></div></div>
    <section className="panel member-home-panel"><div className="member-panel-heading"><div><h2>Applications and repayments</h2><p>Statuses shown are illustrative and are not credit decisions.</p></div></div><LoanList loans={loans} /></section>
    <div className="member-demo-warning"><Icon name="shield" size={16} /><p>Applications, terms, repayments, and approval status are demo-only. No loan offer or payment is being made.</p></div>
  </>
  if (section === 'Transactions') return <>
    <div className="member-welcome"><div><span className="member-eyebrow">ACCOUNT HISTORY</span><h1>Transactions</h1><p>Review the sample activity linked to your member profile.</p></div></div>
    <section className="panel member-home-panel"><div className="member-panel-heading"><div><h2>Transaction history</h2><p>Sample ledger entries only.</p></div></div><TransactionList transactions={transactions} /></section>
  </>
  return <>
    <div className="member-welcome"><div><span className="member-eyebrow">PERSONAL DETAILS</span><h1>My profile</h1><p>Your membership information in the cooperative.</p></div></div>
    <section className="panel member-profile-card"><span className="member-profile-avatar">{initials(member.name)}</span><div className="member-profile-details"><h2>{member.name}</h2><span>{member.status || 'Active member'} · {member.branch || 'No branch assigned'}</span><dl><div><dt>Member ID</dt><dd>{member.id}</dd></div><div><dt>Email address</dt><dd>{member.email || 'Not provided'}</dd></div><div><dt>Phone number</dt><dd>{member.phone || 'Not provided'}</dd></div><div><dt>Cooperative</dt><dd>{member.cooperativeName || 'Your cooperative'}</dd></div></dl></div></section>
  </>
}

function MemberDashboard({ tenant, member, onSelectAnother, onBack }) {
  const [section, setSection] = useState('Overview')
  const memberName = member.name.toLowerCase()
  const transactionSource = Array.isArray(tenant?.transactions) ? tenant.transactions : sampleTransactions
  const transactions = transactionSource.filter((item) => (item.member || '').toLowerCase() === memberName).map((item) => ({ ...item, direction: item.direction || 'Credit' }))
  const loanSource = Array.isArray(tenant?.loans) ? tenant.loans : loanApplications
  const loans = loanSource.filter((loan) => (loan.name || loan.member || '').toLowerCase() === memberName)
  const shares = transactions.filter((item) => /share/i.test(item.type)).reduce((total, item) => total + (item.direction === 'Debit' ? -Number(item.amount || 0) : Number(item.amount || 0)), 0)

  return <main className="member-portal member-dashboard">
    <header className="member-topbar"><button className="member-brand-button" onClick={onBack} aria-label="Back to Coop home"><BrandMark /></button><div className="member-topbar-separator" /><div className="member-organization"><strong>{tenant?.name || 'Greenfield Cooperative'}</strong><small>Member portal · demo</small></div><span className="member-demo-pill">DEMO ACCOUNT</span><button className="member-signout" onClick={onSelectAnother}>Switch member <span>↗</span></button></header>
    <div className="member-dashboard-layout"><aside className="member-sidebar"><span className="member-nav-heading">MY COOPERATIVE</span>{portalNavigation.map((item) => <button className={`member-nav-item${section === item.name ? ' active' : ''}`} key={item.name} onClick={() => setSection(item.name)}><Icon name={item.icon} size={16} />{item.name}</button>)}<div className="member-sidebar-profile"><span className="member-profile-avatar small">{initials(member.name)}</span><span><strong>{member.name}</strong><small>Member · demo</small></span></div></aside>
      <div className="member-main"><div className="member-demo-banner"><Icon name="shield" size={16} /><p><strong>Member portal preview.</strong> This browser demo is not a secure login. All balances, loans, and activity shown are sample data.</p></div><PortalContent section={section} member={member} transactions={transactions} loans={loans} shares={shares} /><footer className="member-dashboard-footer">Coop member portal · Demo information only · No payments or account changes are available.</footer></div>
    </div>
  </main>
}

export default function MemberPortal({ tenant, onBack }) {
  const [selectedMember, setSelectedMember] = useState(null)
  const members = getMemberData(tenant).map((member) => ({ ...member, cooperativeName: tenant?.name }))
  if (!selectedMember) return <MemberPicker tenant={tenant} members={members} onBack={onBack} onSelect={setSelectedMember} />
  return <MemberDashboard key={selectedMember.id} tenant={tenant} member={selectedMember} onBack={onBack} onSelectAnother={() => setSelectedMember(null)} />
}
