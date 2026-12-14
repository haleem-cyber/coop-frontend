import { useState } from 'react'
import Icon from './Icon.jsx'

const stages = ['Application submitted', 'Guarantor consent', 'Credit committee review', 'Executive approval', 'Disbursement authorization']

export default function WorkflowWorkspace({ tenant, onUpdateTenant, onAction }) {
  const [dualApproval, setDualApproval] = useState(tenant?.workflow?.dualApproval ?? true)
  const [minimumReviewers, setMinimumReviewers] = useState(tenant?.workflow?.minimumReviewers ?? 2)
  const [enabled, setEnabled] = useState(tenant?.workflow?.stages || stages)

  const toggleStage = (stage) => setEnabled((current) => current.includes(stage) ? current.filter((item) => item !== stage) : stages.filter((item) => item === stage || current.includes(item)))
  const save = () => {
    if (!enabled.length) {
      onAction('Keep at least one approval stage in the workflow.')
      return
    }
    const audit = { id: crypto.randomUUID(), action: 'Loan approval workflow draft updated', at: new Date().toISOString() }
    if (!onUpdateTenant({ ...tenant, workflow: { dualApproval, minimumReviewers: Number(minimumReviewers), stages: enabled }, audit: [audit, ...(tenant?.audit || [])] })) {
      onAction('Could not save the workflow draft.')
      return
    }
    onAction('Workflow draft saved locally. It is not active in production.')
  }

  return <div className="page-content workspace-page"><p className="welcome-subtitle">Set the steps a loan should pass before it can be approved and disbursed.</p><div className="workflow-layout"><section className="panel workflow-editor"><div className="panel-heading"><div><h2>Loan approval workflow</h2><p>Toggle stages and reviewer safeguards.</p></div><span className="draft-badge">DRAFT</span></div><div className="workflow-stage-list">{stages.map((stage, index) => <label className="workflow-stage-option" key={stage}><span className={`workflow-step-number${enabled.includes(stage) ? ' enabled' : ''}`}>{index + 1}</span><span><strong>{stage}</strong><small>{index === 1 ? 'Member must accept the guarantee request.' : index === 3 ? 'Authorized cooperative leaders decide.' : 'Recorded in the application history.'}</small></span><input checked={enabled.includes(stage)} onChange={() => toggleStage(stage)} type="checkbox" /></label>)}</div><label className="workflow-setting"><span><strong>Require two authorized approvers</strong><small>Use dual authorization before disbursement.</small></span><input checked={dualApproval} onChange={(event) => setDualApproval(event.target.checked)} type="checkbox" /></label><label className="workflow-reviewers">Minimum reviewers for credit committee<input max="10" min="1" onChange={(event) => setMinimumReviewers(event.target.value)} type="number" value={minimumReviewers} /></label><button className="button button-primary" onClick={save}>Save workflow draft</button></section><aside className="panel workflow-preview"><span className="data-demo-label">MEMBER JOURNEY PREVIEW</span><h2>From request to repayment</h2><p>Your selected steps, in order.</p>{stages.filter((stage) => enabled.includes(stage)).map((stage, index) => <div className="workflow-preview-step" key={stage}><span>{index + 1}</span><strong>{stage}</strong>{index < enabled.filter((item) => item).length - 1 && <i />}</div>)}<div className="module-notice"><Icon name="shield" size={16} /><p>Workflow drafts do not enforce permissions or move real loans.</p></div></aside></div></div>
}
