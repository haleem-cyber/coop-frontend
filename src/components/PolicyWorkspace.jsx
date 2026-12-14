import { useState } from 'react'
import Icon from './Icon.jsx'

export default function PolicyWorkspace({ onAction, tenant, onUpdateTenant }) {
  const [principal, setPrincipal] = useState(1000000)
  const [eligibleSavings, setEligibleSavings] = useState(500000)
  const [annualRate, setAnnualRate] = useState(tenant?.policy?.annualRate ?? 18)
  const [months, setMonths] = useState(12)
  const [savingsMultiplier, setSavingsMultiplier] = useState(tenant?.policy?.savingsMultiplier ?? 3)
  const [guarantorThreshold, setGuarantorThreshold] = useState(tenant?.policy?.guarantorThreshold ?? 1000000)
  const [minimumGuarantors, setMinimumGuarantors] = useState(tenant?.policy?.minimumGuarantors ?? 2)
  const safePrincipal = Math.max(0, Number(principal) || 0)
  const safeMonths = Math.max(1, Number(months) || 1)
  const rate = Math.max(0, Number(annualRate) || 0) / 1200
  const monthlyPayment = rate > 0 ? (safePrincipal * rate) / (1 - ((1 + rate) ** -safeMonths)) : safePrincipal / safeMonths
  const totalRepayment = monthlyPayment * safeMonths
  const savePolicy = () => {
    const policy = { annualRate: Number(annualRate), savingsMultiplier: Number(savingsMultiplier), guarantorThreshold: Number(guarantorThreshold), minimumGuarantors: Number(minimumGuarantors) }
    const audit = { id: crypto.randomUUID(), action: `Loan policy draft saved (${annualRate}% annual rate, ${savingsMultiplier}× savings multiple)`, at: new Date().toISOString() }
    if (!onUpdateTenant({ ...tenant, policy, audit: [audit, ...(tenant?.audit || [])] })) {
      onAction('Could not save the policy draft in browser storage.')
      return
    }
    onAction('Policy draft saved locally. It is not active in production.')
  }

  return (
    <div className="page-content workspace-page">
      <p className="welcome-subtitle">Configure a policy and test sample numbers before proposing it to your cooperative.</p>
      <div className="policy-workspace-grid">
        <section className="panel policy-editor"><div className="panel-heading"><div><h2>Loan policy simulator</h2><p>Changes are a local draft only; no real product is updated.</p></div><span className="draft-badge">DRAFT</span></div><div className="policy-fields"><label>Annual reducing-balance interest (%)<input min="0" max="100" onChange={(event) => setAnnualRate(event.target.value)} type="number" value={annualRate} /></label><label>Maximum loan as savings multiple<input min="0.1" max="20" onChange={(event) => setSavingsMultiplier(event.target.value)} step="0.1" type="number" value={savingsMultiplier} /></label><label>Guarantors required above (₦)<input min="0" onChange={(event) => setGuarantorThreshold(event.target.value)} type="number" value={guarantorThreshold} /></label><label>Minimum guarantors<input min="0" max="10" onChange={(event) => setMinimumGuarantors(event.target.value)} type="number" value={minimumGuarantors} /></label></div><button className="button button-secondary" onClick={savePolicy}>Save policy draft</button></section>
        <section className="panel policy-simulator"><span className="data-demo-label">TRY AN EXAMPLE</span><h2>What might a loan cost?</h2><label>Requested loan amount (₦)<input min="1000" onChange={(event) => setPrincipal(event.target.value)} step="10000" type="number" value={principal} /></label><label>Member eligible savings (₦)<input min="0" onChange={(event) => setEligibleSavings(event.target.value)} step="10000" type="number" value={eligibleSavings} /></label><label>Repayment period (months)<input min="1" max="120" onChange={(event) => setMonths(event.target.value)} type="number" value={months} /></label><div className="simulation-result"><span>Estimated monthly installment</span><strong>₦{Math.round(monthlyPayment).toLocaleString('en-NG')}</strong><small>Total repayment ₦{Math.round(totalRepayment).toLocaleString('en-NG')} · illustrative formula only</small></div><div className="simulation-result simulation-secondary"><span>Borrowing limit at {savingsMultiplier}× savings</span><strong>₦{Math.round(Math.max(0, Number(eligibleSavings) || 0) * Math.max(0, Number(savingsMultiplier) || 0)).toLocaleString('en-NG')}</strong><small>Estimated from member eligible savings. This does not decide loan eligibility.</small></div></section>
      </div>
      <div className="module-notice"><Icon name="activity" size={17} /><p><strong>Policy change history</strong><br />Production should store published versions, effective dates, approvers, and the before/after values in an immutable audit record.</p></div>
    </div>
  )
}
