import { useState } from 'react'
import BrandMark from './BrandMark.jsx'
import Icon from './Icon.jsx'
import { savePricingRequest } from '../utils/tenantStorage.js'
import './PricingCallPage.css'

export default function PricingCallPage({ onBack, tenant }) {
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({ name: tenant?.ownerName || '', organization: tenant?.name || '', email: tenant?.email || '', phone: '', members: 'Under 250', note: '' })
  const updateField = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }))

  const submit = (event) => {
    event.preventDefault()
    const request = { ...form, id: `${Date.now()}`, createdAt: new Date().toISOString() }
    if (!savePricingRequest(request)) {
      setError('Could not save this demo request in your browser. Please check browser storage and try again.')
      return
    }
    setError('')
    setSubmitted(true)
  }

  return (
    <main className="pricing-call-page">
      <header className="pricing-call-header"><button onClick={onBack} aria-label="Back to Coop"><BrandMark /></button><span>PRICING & ONBOARDING</span></header>
      <div className="pricing-call-layout">
        <section className="pricing-call-copy"><span className="pricing-kicker">A CONVERSATION, NOT A CHECKOUT</span><h1>Let’s find the<br />right fit for your<br /><em>cooperative.</em></h1><p>Tell us a little about your organization. We’ll talk through your branches, member count, and the workflows you need before suggesting a plan.</p><div className="call-includes"><span><Icon name="check" size={15} />A walkthrough tailored to your cooperative</span><span><Icon name="check" size={15} />Clear pricing before any commitment</span><span><Icon name="check" size={15} />Time to discuss onboarding and data migration</span></div></section>
        <section className="panel pricing-call-form-panel">
          {submitted ? <div className="pricing-success"><span><Icon name="check" size={23} /></span><h2>Thanks for reaching out.</h2><p>Your demo request has been saved in this browser. In the production app, this form will deliver your request to the Coop team.</p><button className="button button-primary" onClick={onBack}>Back to Coop</button></div> : <form className="pricing-call-form" onSubmit={submit}><span className="form-step">REQUEST A PRICING CALL</span><h2>Tell us about your co-op.</h2><label>Your name<input autoComplete="name" maxLength="80" name="name" onChange={updateField} required value={form.name} /></label><label>Cooperative name<input autoComplete="organization" maxLength="100" name="organization" onChange={updateField} required value={form.organization} /></label><label>Work email<input autoComplete="email" maxLength="120" name="email" onChange={updateField} required type="email" value={form.email} /></label><label>Phone number <span className="optional-label">OPTIONAL</span><input autoComplete="tel" maxLength="30" name="phone" onChange={updateField} value={form.phone} /></label><label>Approximate membership<select name="members" onChange={updateField} value={form.members}><option>Under 250</option><option>250–1,000</option><option>1,001–5,000</option><option>More than 5,000</option><option>Not sure yet</option></select></label><label>What would you like to discuss? <span className="optional-label">OPTIONAL</span><textarea maxLength="500" name="note" onChange={updateField} rows="3" value={form.note} /></label>{error && <p className="onboarding-error" role="alert">{error}</p>}<button className="onboarding-submit" type="submit">Request a conversation <span>→</span></button><small className="pricing-form-note">Demo: request is stored locally and not sent to anyone.</small></form>}
        </section>
      </div>
    </main>
  )
}
