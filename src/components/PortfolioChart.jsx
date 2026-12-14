export default function PortfolioChart() {
  const bars = [30, 42, 37, 54, 47, 63, 51, 72, 61, 81, 70, 91]
  return (
    <div className="chart-area">
      <div className="chart-y-labels"><span>₦80m</span><span>₦60m</span><span>₦40m</span><span>₦20m</span><span>₦0</span></div>
      <div className="chart-plot">
        <div className="chart-grid"><i /><i /><i /><i /><i /></div>
        <div className="bar-chart" aria-label="Portfolio growth chart for the last 12 months">
          {bars.map((height, index) => <div className={`bar-column${index === bars.length - 1 ? ' bar-column-current' : ''}`} key={index}><span className="bar-tooltip">{`₦${Math.round(height * 0.8)}m`}</span><i className="bar-savings" style={{ height: `${height}%` }} /><i className="bar-loans" style={{ height: `${Math.max(16, Math.round(height * 0.58))}%` }} /></div>)}
        </div>
      </div>
      <div className="chart-x-labels"><span>Nov</span><span>Dec</span><span>Jan</span><span>Feb</span><span>Mar</span><span>Apr</span><span>May</span><span>Jun</span><span>Jul</span><span>Aug</span><span>Sep</span><span>Oct</span></div>
    </div>
  )
}
