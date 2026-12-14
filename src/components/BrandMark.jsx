export default function BrandMark({ organization = false, name = 'Coop' }) {
  if (organization) {
    return <span className="org-monogram">{name.trim().charAt(0).toUpperCase() || 'C'}</span>
  }

  return (
    <span className="brand" aria-label="Coop">
      <span className="brand-mark"><span /><span /><span /><span /></span>
      <span className="brand-name">coop<span>.</span></span>
    </span>
  )
}
