import { useState } from 'react'
import BrandMark from './BrandMark.jsx'
import Icon from './Icon.jsx'
import './OnboardingPage.css'

const colorOptions = [
  { name: 'Blue', value: '#4778c7' },
  { name: 'Green', value: '#397b52' },
  { name: 'Violet', value: '#7959bd' },
  { name: 'Amber', value: '#b77a36' },
  { name: 'Rose', value: '#b95070' },
  { name: 'Ocean', value: '#238795' },
]

function createSlug(value) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

export default function OnboardingPage({ onBack, onCreateWorkspace }) {
  const [organizationName, setOrganizationName] = useState('')
  const [ownerName, setOwnerName] = useState('')
  const [email, setEmail] = useState('')
  const [branchSetup, setBranchSetup] = useState('single')
  const [branchName, setBranchName] = useState('Main branch')
  const [brandColor, setBrandColor] = useState(colorOptions[0].value)
  const [error, setError] = useState('')

  const handleSubmit = (event) => {
    event.preventDefault()
    if (!organizationName.trim() || !ownerName.trim() || !email.trim()) {
      setError('Please complete your cooperative name, your name, and email address.')
      return
    }
    if (branchSetup === 'single' && !branchName.trim()) {
      setError('Add a name for your main branch, or choose to set up branches later.')
      return
    }

    const tenant = {
      id: createSlug(organizationName) || 'my-cooperative',
      name: organizationName.trim(),
      ownerName: ownerName.trim(),
      email: email.trim(),
      branchSetup,
      defaultBranch: branchSetup === 'single' ? branchName.trim() : 'All branches',
      brandColor,
      createdAt: new Date().toISOString(),
    }
    if (!onCreateWorkspace(tenant)) {
      setError('We could not save this workspace in your browser. Check your browser storage settings and try again.')
      return
    }
    setError('')
  }

  return (
    <main className="onboarding-page">
      <header className="onboarding-header">
        <button className="onboarding-back" onClick={onBack}><span>←</span> Back to home</button>
        <BrandMark />
        <span className="onboarding-progress-label">WORKSPACE SETUP <i>1 OF 1</i></span>
      </header>
      <div className="onboarding-layout">
        <section className="onboarding-form-column">
          <div className="onboarding-heading"><span className="onboarding-kicker">LET’S MAKE IT YOURS</span><h1>Start with your<br />cooperative.</h1><p>Set up your organization and give your workspace a look that feels like home.</p></div>
          <form className="onboarding-form" onSubmit={handleSubmit}>
            <label className="onboarding-field"><span>Cooperative name</span><input autoComplete="organization" maxLength="80" onChange={(event) => setOrganizationName(event.target.value)} placeholder="e.g. Greenfield Cooperative" value={organizationName} /></label>
            <div className="onboarding-field-row">
              <label className="onboarding-field"><span>Your name</span><input autoComplete="name" maxLength="80" onChange={(event) => setOwnerName(event.target.value)} placeholder="e.g. Alex Okoro" value={ownerName} /></label>
              <label className="onboarding-field"><span>Work email</span><input autoComplete="email" maxLength="120" onChange={(event) => setEmail(event.target.value)} placeholder="you@cooperative.org" type="email" value={email} /></label>
            </div>
            <div className="onboarding-field">
              <span>How do you want to set up branches?</span>
              <div className="branch-choice-group">
                <button className={`branch-choice${branchSetup === 'single' ? ' branch-choice-selected' : ''}`} onClick={() => setBranchSetup('single')} type="button"><Icon name="building" size={17} /><span><strong>One branch</strong><small>Start with your main location</small></span><i /></button>
                <button className={`branch-choice${branchSetup === 'later' ? ' branch-choice-selected' : ''}`} onClick={() => setBranchSetup('later')} type="button"><Icon name="plus" size={17} /><span><strong>Set up later</strong><small>You can add branches anytime</small></span><i /></button>
              </div>
              {branchSetup === 'single' && <label className="onboarding-field branch-name-field"><span>Main branch name</span><input maxLength="60" onChange={(event) => setBranchName(event.target.value)} placeholder="e.g. Main branch" value={branchName} /></label>}
            </div>
            <fieldset className="onboarding-colors">
              <legend>Choose your workspace color</legend>
              <p>This will be used for your buttons, highlights, and dashboard accents.</p>
              <div className="color-options">
                {colorOptions.map((color) => <button aria-label={`${color.name} theme`} aria-pressed={brandColor.toLowerCase() === color.value} className={`color-option${brandColor.toLowerCase() === color.value ? ' color-option-selected' : ''}`} key={color.name} onClick={() => setBrandColor(color.value)} style={{ '--swatch': color.value }} title={color.name} type="button"><i />{brandColor.toLowerCase() === color.value && <Icon name="check" size={14} />}</button>)}
                <label className={`custom-color-option${!colorOptions.some((color) => color.value === brandColor.toLowerCase()) ? ' custom-color-selected' : ''}`} title="Choose a custom color"><input aria-label="Choose custom workspace color" onChange={(event) => setBrandColor(event.target.value)} type="color" value={brandColor} /><span><Icon name="plus" size={15} /></span></label>
                <span className="selected-color-name">{colorOptions.find((color) => color.value === brandColor.toLowerCase())?.name || 'Custom color'}</span>
              </div>
            </fieldset>
            {error && <p className="onboarding-error" role="alert">{error}</p>}
            <button className="onboarding-submit" type="submit">Create my workspace <span>→</span></button>
            <p className="onboarding-note">This creates a local demo workspace in your browser with the details and color you selected.</p>
          </form>
        </section>

        <aside className="onboarding-preview-column">
          <div className="preview-heading"><span>YOUR WORKSPACE, YOUR WAY</span><p>A little preview of the space you’re creating.</p></div>
          <div className="onboarding-live-preview" style={{ '--brand': brandColor, '--brand-soft': `color-mix(in srgb, ${brandColor} 12%, white)` }}>
            <div className="live-preview-top"><BrandMark /><span className="preview-avatar">{ownerName.trim().charAt(0).toUpperCase() || 'Y'}</span></div>
            <div className="live-preview-org"><span className="live-org-mark">{organizationName.trim().charAt(0).toUpperCase() || 'C'}</span><span><strong>{organizationName.trim() || 'Your Cooperative'}</strong><small>Organization workspace</small></span><Icon name="chevron" size={15} /></div>
            <span className="live-preview-greeting">YOUR COOPERATIVE DASHBOARD</span><h2>Everything in<br />one place.</h2>
            <p>Members, savings, shares, and loans — ready to work together.</p>
            <div className="live-preview-shortcuts"><span className="live-shortcut-active"><Icon name="grid" size={16} /> Overview</span><span><Icon name="users" size={16} /> Members</span><span><Icon name="file" size={16} /> Loan pipeline</span></div>
            <div className="live-preview-card"><span><i /> SAVINGS OVERVIEW</span><strong>₦84.2m</strong><small>Sample dashboard preview</small><div>{[27, 43, 35, 59, 48, 74, 65, 89].map((height, index) => <i key={index} style={{ height: `${height}%` }} />)}</div></div>
            <span className="preview-branch-tag"><Icon name="building" size={13} /> {branchSetup === 'later' ? 'Branches can be added later' : branchName.trim() || 'Main branch'}</span>
          </div>
          <div className="preview-privacy-note"><Icon name="shield" size={16} /><p><strong>Your look, your rules.</strong><br />Your selected workspace color and branch setup will carry through to your dashboard.</p></div>
        </aside>
      </div>
    </main>
  )
}
