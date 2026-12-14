import { useState } from 'react'
import Icon from './Icon.jsx'

const exampleTransactions = [
  { id: 'TX-9015', member: 'Ifeoma Nwosu', type: 'Savings deposit', account: 'Regular savings', amount: 50000, date: 'Today, 9:32 AM', direction: 'Credit' },
  { id: 'TX-9014', member: 'Sani Musa', type: 'Loan repayment', account: 'Business loan', amount: 120000, date: 'Today, 8:15 AM', direction: 'Credit' },
  { id: 'TX-9013', member: 'Amara Eze', type: 'Share purchase', account: 'Share capital', amount: 25000, date: 'Yesterday', direction: 'Credit' },
  { id: 'TX-9012', member: 'Tunde Adebayo', type: 'Savings withdrawal', account: 'Regular savings', amount: 40000, date: 'Yesterday', direction: 'Debit' },
]

export default function FinancialWorkspace({ page, onAction, tenant, onUpdateTenant, search }) {
  const [transactions, setTransactions] = useState(tenant?.transactions || exampleTransactions)
  const isTransactions = page === 'Transactions'
  const filtered = transactions.filter((transaction) => `${transaction.member} ${transaction.id} ${transaction.type} ${transaction.account}`.toLowerCase().includes(search.trim().toLowerCase()))

  const addSampleTransaction = () => {
    const nextItem = { id: `TX-${Date.now().toString().slice(-6)}`, member: 'Demo member', type: isTransactions ? 'Savings contribution' : 'Savings deposit', account: 'Regular savings', amount: 25000, date: 'Just now', direction: 'Credit' }
    const nextTransactions = [nextItem, ...transactions]
    const audit = { id: crypto.randomUUID(), action: `${nextItem.type} sample created for ${nextItem.member}`, at: new Date().toISOString() }
    if (!onUpdateTenant({ ...tenant, transactions: nextTransactions, audit: [audit, ...(tenant?.audit || [])] })) {
      onAction('Could not save this demo transaction.')
      return
    }
    setTransactions(nextTransactions)
    onAction('Sample transaction added. This did not move real money.')
  }

  return <div className="page-content workspace-page"><div className="workspace-toolbar"><div><p className="welcome-subtitle">{isTransactions ? 'Review a traceable sample ledger of savings, shares, and loan activity.' : 'Review member savings and share account activity.'}</p><span className="data-demo-label">SAMPLE LEDGER · NO REAL MONEY MOVES</span></div><button className="button button-primary" onClick={addSampleTransaction}><Icon name="plus" size={15} />Record sample transaction</button></div><div className="workspace-stats"><article><span>Ledger entries</span><strong>{transactions.length}</strong></article><article><span>Sample savings deposits</span><strong>{transactions.filter((item) => item.type.toLowerCase().includes('savings')).length}</strong></article><article><span>Share transactions</span><strong>{transactions.filter((item) => item.type.toLowerCase().includes('share')).length}</strong></article><article><span>Pending reconciliation</span><strong>2</strong></article></div><section className="panel directory-panel"><div className="panel-heading"><div><h2>{isTransactions ? 'Transaction ledger' : 'Savings & share activity'}</h2><p>Entries are append-only in this demo; corrections should be posted as new adjustments.</p></div></div><div className="table-scroll"><table><thead><tr><th>REFERENCE</th><th>MEMBER</th><th>TYPE</th><th>ACCOUNT</th><th>DATE</th><th>DIRECTION</th><th>AMOUNT</th></tr></thead><tbody>{filtered.map((item) => <tr key={item.id}><td><strong>{item.id}</strong></td><td>{item.member}</td><td>{item.type}</td><td>{item.account}</td><td>{item.date}</td><td><span className={`ledger-direction ledger-${item.direction.toLowerCase()}`}><i />{item.direction}</span></td><td className="amount-cell">{item.direction === 'Debit' ? '−' : '+'}₦{item.amount.toLocaleString('en-NG')}</td></tr>)}{filtered.length === 0 && <tr><td className="empty-state" colSpan="7">No transactions match your search.</td></tr>}</tbody></table></div></section><div className="module-notice"><Icon name="shield" size={17} /><p><strong>Ledger integrity</strong><br />This is a sample view only. Production financial records need server-side authorization, idempotent posting, immutable corrections, reconciliation, and an audit trail.</p></div></div>
}
