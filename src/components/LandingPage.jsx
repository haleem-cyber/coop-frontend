import BrandMark from './BrandMark.jsx'
import Icon from './Icon.jsx'
import './LandingPage.css'

const highlights = [
  { icon: 'users', title: 'One home for every member', description: 'Member records, savings, shares, and branch activity are easier to keep in order.' },
  { icon: 'file', title: 'A clearer loan journey', description: 'Move applications through review, guarantors, approvals, and repayment.' },
  { icon: 'sliders', title: 'Your rules, your way', description: 'Shape loan and savings policies around how your cooperative actually works.' },
]

export default function LandingPage({ onGetStarted, onPreview, onMemberPortal, onPricing }) {
  return (
    <main className="landing-page">
      <header className="landing-header">
        <a className="landing-logo" href="#home" aria-label="Coop home"><BrandMark /></a>
        <nav className="landing-nav" aria-label="Main navigation">
          <a href="#features">Features</a>
          <a href="#how-it-works">How it works</a>
          <a href="#pricing" onClick={(event) => { event.preventDefault(); onPricing() }}>Pricing</a>
        </nav>
        <div className="landing-header-actions">
          <button className="landing-login" onClick={onMemberPortal}>Member portal</button>
          <button className="landing-cta landing-cta-small" onClick={onGetStarted}>Create a workspace <span>→</span></button>
        </div>
      </header>

      <section className="landing-hero" id="home">
        <div className="landing-hero-copy">
          <span className="landing-kicker"><i /> COOPERATIVE FINANCE, MADE CLEARER</span>
          <h1>Your cooperative,<br />working <em>together.</em></h1>
          <p className="landing-lede">A calmer way to manage members, savings, shares, and loans — built around the way your cooperative works.</p>
          <div className="landing-hero-actions">
            <button className="landing-cta" onClick={onGetStarted}>Set up your cooperative <span>→</span></button>
            <button className="landing-demo" onClick={onPreview}><span className="play-icon">▶</span> Take a quick look</button>
          </div>
          <div className="landing-proof"><span className="proof-avatars"><i>O</i><i>A</i><i>M</i></span><span>Designed for the people who keep<br />cooperatives moving forward.</span></div>
        </div>

        <div className="landing-visual" aria-label="Illustration of a cooperative dashboard">
          <div className="visual-orbit orbit-one" /><div className="visual-orbit orbit-two" />
          <div className="visual-sun">✳</div>
          <div className="preview-dashboard">
            <div className="preview-sidebar"><BrandMark /><div className="preview-org"><span>G</span><i>Greenfield Cooperative</i></div><div className="preview-nav selected"><b>▦</b> Overview</div><div className="preview-nav"><b>♧</b> Members</div><div className="preview-nav"><b>▤</b> Loan applications</div><div className="preview-nav"><b>◉</b> Savings & shares</div><div className="preview-side-bottom"><span>AO</span><i>Alex Okoro<br /><small>Administrator</small></i></div></div>
            <div className="preview-main"><div className="preview-topline"><span>Good morning, Alex ✳</span><i>● &nbsp;All branches</i></div><div className="preview-caption">Here’s what’s happening today.</div><div className="preview-metrics"><div><small>Total members</small><strong>1,284</strong><i>↗ 8.2%</i></div><div><small>Total savings</small><strong>₦84.2m</strong><i>↗ 12.5%</i></div></div><div className="preview-chart"><div className="preview-chart-title">Portfolio overview <small>Last 12 months⌄</small></div><div className="preview-bars">{[27, 43, 35, 57, 48, 70, 61, 83, 72, 94].map((height, index) => <i key={index} style={{ height: `${height}%` }} />)}</div></div><div className="preview-loans"><strong>Loan pipeline</strong><span>Chidi Okafor <i>Under review</i></span><span>Amara Eze <i>Awaiting approval</i></span></div></div>
          </div>
          <div className="floating-note"><span>↗</span><strong>+12.5%</strong><small>savings this month</small></div>
          <div className="floating-stamp">Built around<br />your community <span>♡</span></div>
        </div>
      </section>

      <section className="landing-trust" id="how-it-works">
        <p>Everything in sync, from the first member to the next branch.</p>
        <div><span><Icon name="shield" size={15} /> Roles for your whole team</span><span><Icon name="building" size={15} /> One branch or many</span><span><Icon name="activity" size={15} /> A history you can follow</span></div>
      </section>

      <section className="landing-features" id="features">
        <div className="landing-section-heading"><span>MADE FOR HOW CO-OPS WORK</span><h2>Good systems make<br />room for good work.</h2><p>Bring the day-to-day together without asking your cooperative to work like everyone else.</p></div>
        <div className="landing-feature-grid">{highlights.map((feature) => <article className="landing-feature" key={feature.title}><span className="landing-feature-icon"><Icon name={feature.icon} size={20} /></span><h3>{feature.title}</h3><p>{feature.description}</p></article>)}</div>
      </section>

      <section className="landing-customize" id="pricing">
        <div><span>YOURS FROM THE FIRST HELLO</span><h2>Make the workspace<br />feel like <em>your own.</em></h2><p>Choose your cooperative’s name, brand color, and branch setup while creating your workspace. Pricing is tailored to your cooperative and discussed with you before you commit.</p><button className="landing-cta" onClick={onGetStarted}>Build your workspace <span>→</span></button><button className="landing-pricing-link" onClick={onPricing}>Prefer to talk first? Schedule a pricing call →</button></div>
        <div className="landing-color-card"><span className="color-card-label">A LITTLE MORE YOU</span><div className="color-palette"><i className="palette-blue" /><i className="palette-green" /><i className="palette-violet" /><i className="palette-amber" /><i className="palette-rose" /></div><div className="color-mini-dashboard"><div><b>G</b><span><strong>Greenfield Cooperative</strong><small>Your cooperative space</small></span></div><strong className="color-mini-active">Overview</strong><div className="color-mini-bars">{[44, 75, 57, 92, 67, 81].map((height, index) => <i key={index} style={{ height: `${height}%` }} />)}</div><small>Built around your community.</small></div></div>
      </section>

      <footer className="landing-footer"><a className="landing-logo" href="#home"><BrandMark /></a><span>Cooperative finance, made clearer.</span><button onClick={onPricing}>Schedule a pricing call →</button></footer>
    </main>
  )
}
