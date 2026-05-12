/* Props: data ({ GHG, Recyclability, 'Material Risk', Energy, Water }) */
const METRICS = [
  { key: 'GHG',           label: 'GHG',      color: '#743014' },
  { key: 'Recyclability', label: 'Recyclab.', color: '#84592B' },
  { key: 'Material Risk', label: 'Mat. Risk', color: '#9D9167' },
  { key: 'Energy',        label: 'Energy',    color: '#84592B' },
  { key: 'Water',         label: 'Water',     color: '#9D9167' },
]

export default function RadarStrip({ data = {} }) {
  return (
    <div className="flex rounded-[12px] overflow-hidden border border-olive/20 bg-white shadow-card">
      {METRICS.map((m, idx) => (
        <div
          key={m.key}
          className={`flex-1 flex flex-col items-center justify-center py-4 px-1 ${
            idx < METRICS.length - 1 ? 'border-r border-olive/15' : ''
          }`}
        >
          <span className="font-mono text-lg font-bold" style={{ color: m.color }}>
            {typeof data[m.key] === 'number' ? data[m.key].toFixed(1) : '—'}
          </span>
          <span className="text-[9px] text-olive/70 font-semibold mt-1 text-center uppercase tracking-wider">
            {m.label}
          </span>
        </div>
      ))}
    </div>
  )
}
